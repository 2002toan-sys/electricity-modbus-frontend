import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';

import Login from './Login';
import realApi from './services/api';
import { mergeLatestSocketState } from './features/dashboard/utils/roomState';
import useRoomData from './features/dashboard/hooks/useRoomData';
import useSocketConnection from './features/dashboard/hooks/useSocketConnection';
import useAuthSession from './features/auth/hooks/useAuthSession';
import useRelayControls from './features/dashboard/hooks/useRelayControls';
import useNotifications from './features/notifications/hooks/useNotifications';
import usePlcStatuses from './features/dashboard/hooks/usePlcStatuses';
import useAppNavigation from './features/navigation/hooks/useAppNavigation';
import AuthenticatedAppLayout from './layouts/AuthenticatedAppLayout';
import { getSavedUser } from './features/auth/utils/session';
import { socketUrl } from './config/runtime';

const api = realApi;

// ========================= Component chính =========================
function App() {
  const [user, setUser] = useState(getSavedUser);
  const [authChecking, setAuthChecking] = useState(true);
  const [authInitialized, setAuthInitialized] = useState(false);
  const [authCheckFailed, setAuthCheckFailed] = useState(false);
  const [authCheckError, setAuthCheckError] = useState('');
  const [authRetry, setAuthRetry] = useState(0);
  const [rooms, setRooms] = useState([]);
  const [roomsLoadError, setRoomsLoadError] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [reconnecting, setReconnecting] = useState(true);
  const [plcStatuses, setPlcStatuses] = useState({});

  const {
    activePage,
    setActivePage,
    activePageRef,
    sidebarCollapsed,
    toggleSidebarCollapsed,
    mobileSidebarOpen,
    openMobileSidebar,
    closeMobileSidebar,
  } = useAppNavigation();

  const wsRef = useRef(null);
  const roomsRef = useRef([]);
  const socketRoomStatesRef = useRef(new Map());
  const lastActivitySignalRef = useRef(0);

  // Keep the latest REST room snapshot available to async socket handlers.
  useEffect(() => { roomsRef.current = rooms; }, [rooms]);

  useAuthSession({
    api,
    user,
    setUser,
    authRetry,
    authInitialized,
    authChecking,
    authCheckFailed,
    setAuthInitialized,
    setAuthChecking,
    setAuthCheckFailed,
    setAuthCheckError,
    wsRef,
    lastActivitySignalRef,
    setRooms,
    setRoomsLoadError,
    setConnected,
    setReconnecting,
    socketRoomStatesRef,
    setNotifications,
  });

  const mergeSocketState = useCallback(
    (room) => mergeLatestSocketState(room, socketRoomStatesRef.current),
    []
  );

  const { updatePlcStatuses } = usePlcStatuses({
    api,
    user,
    authChecking,
    authCheckFailed,
    setPlcStatuses,
  });

  const { loadRooms, refreshRooms } = useRoomData({
    api,
    roomsRef,
    socketRoomStatesRef,
    setRooms,
    setLoading,
    setRoomsLoadError,
  });

  // Login / Logout
  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setAuthChecking(true);
    setAuthCheckFailed(false);
    setAuthCheckError('');
  };

  const handleLogout = async () => {
    await api.logout();
    localStorage.removeItem('user');
    api.clearAccessToken();
    setUser(null);
    setRooms([]);
    setRoomsLoadError('');
    setConnected(false);
    setReconnecting(true);
    socketRoomStatesRef.current.clear();
    setNotifications([]);
  };

  useSocketConnection({
    api,
    socketUrl,
    user,
    authChecking,
    authCheckFailed,
    wsRef,
    roomsRef,
    socketRoomStatesRef,
    activePageRef,
    setConnected,
    setReconnecting,
    setUser,
    setRooms,
    setRoomsLoadError,
    setNotifications,
    updatePlcStatuses,
    loadRooms,
    mergeSocketState,
  });

  // ===== Load danh sách phòng =====
  useEffect(() => {
    if (user && !authChecking && !authCheckFailed) loadRooms();
  }, [user, authChecking, authCheckFailed, loadRooms]);

  const { toggleMainRelay, toggleSubRelay } = useRelayControls({
    api,
    socketRoomStatesRef,
    setRooms,
    refreshRooms,
  });

  const { markAsRead, clearAllNotifications } = useNotifications({
    api,
    user,
    authChecking,
    authCheckFailed,
    setNotifications,
  });

  // Request browser notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // ===== Nhóm phòng theo tầng =====
  const floors = useMemo(() => {
    const result = {};
    rooms.forEach((room) => {
      const floorNum = room.floor;
      if (floorNum == null) return;
      if (!result[floorNum]) result[floorNum] = [];
      result[floorNum].push(room);
    });
    Object.values(result).forEach((list) =>
      list.sort((a, b) => parseInt(a.room) - parseInt(b.room))
    );
    return result;
  }, [rooms]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );
  const allPlcsConnected = Object.values(plcStatuses).length > 0 &&
    Object.values(plcStatuses).every(Boolean);

  if (authChecking || authCheckFailed) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          {authChecking ? (
            <>
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
              <p role="status" className="text-sm text-slate-600">Đang xác thực token đăng nhập...</p>
            </>
          ) : (
            <>
              <h2 className="text-lg font-bold text-slate-800">Không thể xác thực phiên</h2>
              <p role="alert" className="mt-2 text-sm text-red-600">
                {authCheckError}
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setAuthRetry((retry) => retry + 1)}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Thử lại
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Đăng xuất
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // ===== Chưa đăng nhập =====
  if (!user) return <Login onLoginSuccess={handleLoginSuccess} />;

  // ===== Loading =====
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500 border-solid mb-4" />
        <div className="text-lg font-medium text-slate-600 animate-pulse">Đang tải dữ liệu phòng...</div>
      </div>
    );
  }

  return (
    <AuthenticatedAppLayout
      user={user}
      activePage={activePage}
      onNavigate={setActivePage}
      connected={connected}
      reconnecting={reconnecting}
      onRefresh={loadRooms}
      onLogout={handleLogout}
      sidebarCollapsed={sidebarCollapsed}
      onToggleSidebarCollapsed={toggleSidebarCollapsed}
      mobileSidebarOpen={mobileSidebarOpen}
      onOpenMobileSidebar={openMobileSidebar}
      onCloseMobileSidebar={closeMobileSidebar}
      unreadCount={unreadCount}
      rooms={rooms}
      floors={floors}
      roomsLoadError={roomsLoadError}
      onToggleMain={toggleMainRelay}
      onToggleSub={toggleSubRelay}
      notifications={notifications}
      onMarkNotificationRead={markAsRead}
      onClearNotifications={clearAllNotifications}
      onRoomsChanged={refreshRooms}
      plcStatuses={plcStatuses}
      allPlcsConnected={allPlcsConnected}
    />
  );
}

export default App;
