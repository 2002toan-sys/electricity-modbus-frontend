import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { toast } from 'react-hot-toast';
import { buildRoomStatePatches, isIncomingSocketPatchNewer } from '../utils/socketState';

/**
 * Owns the authenticated Socket.IO connection and translates backend events
 * into the existing application state. Event names and payload contracts
 * intentionally remain unchanged.
 */
export default function useSocketConnection({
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
}) {
  useEffect(() => {
    if (!user || authChecking || authCheckFailed) return;

    let active = true;
    let serverDisconnectRetryTimer;
    // ---- Real Socket.IO ----
    const socket = io(socketUrl, {
      path: '/socket.io/',
      auth: (callback) => callback({ token: api.getAccessToken() }),
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 30000,
      reconnectionAttempts: Infinity,
    });

    socket.on('connect', () => {
      if (serverDisconnectRetryTimer) {
        window.clearTimeout(serverDisconnectRetryTimer);
        serverDisconnectRetryTimer = undefined;
      }
      console.log('✓ Socket.IO connected');
      setConnected(true);
      setReconnecting(false);
    });

    socket.on('roomStateUpdate', (data) => {
      buildRoomStatePatches(data).forEach((patch, roomKey) => {
        const previous = socketRoomStatesRef.current.get(roomKey) || {};
        if (!isIncomingSocketPatchNewer(previous, patch)) return;
        socketRoomStatesRef.current.set(roomKey, { ...previous, ...patch });
      });

      setRooms((previousRooms) => previousRooms.map(mergeSocketState));
    });

    socket.on('plcStatus', (data) => {
      updatePlcStatuses(data?.statuses);
    });

    socket.on('state-changed', (notification) => {
      const displayMessage = notification.message || `Phòng ${notification.room}`;
      const room = roomsRef.current.find((r) => r.room === notification.room);
      const stateName = room?.stateName || notification.stateName || 'Không xác định';

      const newNotification = {
        id: notification.id ? notification.id.toString() : Date.now().toString(),
        room: notification.room,
        message: displayMessage,
        stateName,
        timestamp: notification.timestamp || new Date().toISOString(),
        read: false,
      };

      // Backend đã tự động lưu thông báo vào SQLite Database,
      // Frontend không gọi api.saveNotification để tránh nhân bản dữ liệu khi nhiều tab mở.

      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('🏨 Thông báo trạng thái phòng', {
          body: displayMessage,
          icon: '🔔',
          tag: `room-${notification.room}`,
          requireInteraction: false,
        });
      }

      if (activePageRef.current === 'dashboard') {
        toast(displayMessage, { icon: '🔔', duration: 4000 });
      }

      setNotifications((prev) => {
        const filtered = prev.filter((n) => n.id !== newNotification.id);
        const updated = [newNotification, ...filtered];
        return updated.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 100);
      });
    });

    socket.on('disconnect', (reason) => {
      console.log('Socket.IO disconnected');
      setConnected(false);
      setReconnecting(true);

      if (reason !== 'io server disconnect') return;

      api.refreshSession().then((session) => {
        if (!active) return;
        if (!session) {
          api.clearAccessToken();
          localStorage.removeItem('user');
          setUser(null);
          setRooms([]);
          setRoomsLoadError('');
          setConnected(false);
          setReconnecting(true);
          socketRoomStatesRef.current.clear();
          setNotifications([]);
          return;
        }
        localStorage.setItem('user', JSON.stringify(session.user));
        setUser(session.user);
        socket.connect();
      }).catch((error) => {
        console.error('Unable to restore the WebSocket session:', error);
        if (serverDisconnectRetryTimer) {
          window.clearTimeout(serverDisconnectRetryTimer);
        }
        serverDisconnectRetryTimer = window.setTimeout(() => {
          if (active) socket.connect();
        }, 5000);
      });
    });

    socket.on('connect_error', (error) => {
      console.error('Socket.IO connection failed:', error);
      setConnected(false);
      setReconnecting(true);
    });

    socket.on('error', (error) => {
      console.error('Socket.IO error:', error);
    });

    const manager = socket.io;
    const onReconnectAttempt = () => {
      if (!active) return;
      setConnected(false);
      setReconnecting(true);
    };
    const onReconnectError = (error) => {
      if (!active) return;
      console.error('Socket.IO reconnect failed:', error);
      setConnected(false);
      setReconnecting(true);
    };
    const onReconnect = () => {
      if (!active) return;
      console.log('✓ Socket.IO reconnected');
      setConnected(true);
      setReconnecting(false);
      loadRooms();
    };
    manager.on('reconnect_attempt', onReconnectAttempt);
    manager.on('reconnect_error', onReconnectError);
    manager.on('reconnect', onReconnect);

    wsRef.current = socket;
    return () => {
      active = false;
      manager.off('reconnect_attempt', onReconnectAttempt);
      manager.off('reconnect_error', onReconnectError);
      manager.off('reconnect', onReconnect);
      if (serverDisconnectRetryTimer) window.clearTimeout(serverDisconnectRetryTimer);
      socket.close();
      if (wsRef.current === socket) wsRef.current = null;
    };
  }, [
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
  ]);
}
