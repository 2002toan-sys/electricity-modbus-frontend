import React from 'react';
import { Menu, Building2 } from 'lucide-react';
import { Toaster } from 'react-hot-toast';

import Sidebar from '../components/Sidebar';
import DashboardPage from '../components/DashboardPage';
import HistoryPage from '../components/HistoryPage';
import GuidePage from '../components/GuidePage';
import SettingsPage from '../components/SettingsPage';
import ChangePasswordPage from '../components/ChangePasswordPage';
import NotificationPanel from '../components/NotificationPanel';

/**
 * Authenticated application shell.
 * Receives domain state and actions from App; does not own data fetching,
 * authentication, realtime connections, or business rules.
 */
export default function AuthenticatedAppLayout({
  user,
  activePage,
  onNavigate,
  connected,
  reconnecting,
  onRefresh,
  onLogout,
  sidebarCollapsed,
  onToggleSidebarCollapsed,
  mobileSidebarOpen,
  onOpenMobileSidebar,
  onCloseMobileSidebar,
  unreadCount,
  rooms,
  floors,
  roomsLoadError,
  onToggleMain,
  onToggleSub,
  notifications,
  onMarkNotificationRead,
  onClearNotifications,
  onRoomsChanged,
  plcStatuses,
  allPlcsConnected,
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-white">
      <Toaster position="top-right" toastOptions={{ style: { fontSize: '14px', borderRadius: '10px' } }} />

      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        connected={connected}
        onRefresh={onRefresh}
        onLogout={onLogout}
        user={user}
        collapsed={sidebarCollapsed}
        onToggleCollapse={onToggleSidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={onCloseMobileSidebar}
        unreadCount={unreadCount}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="lg:hidden flex items-center gap-3 bg-white border-b border-slate-200 px-4 py-3 flex-shrink-0 shadow-sm">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Mở menu"
            className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Menu className="w-5 h-5 text-slate-600" />
          </button>
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0 shadow">
            <Building2 className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xs font-bold text-slate-800 leading-tight uppercase tracking-wide whitespace-nowrap">Viet Phuong Center Hotel</h1>
            <p className="text-[11px] text-slate-400 whitespace-nowrap">Hệ thống điều khiển điện</p>
          </div>
          <span
            className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${connected ? 'bg-green-500 animate-pulse' : 'bg-red-400'}`}
            title={connected ? 'Đã kết nối' : reconnecting ? 'Đang thử kết nối lại' : 'Mất kết nối'}
          />
        </header>

        <main className="flex-1 overflow-hidden">
          {!connected && (
            <div role="status" aria-live="polite" className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">
              {reconnecting
                ? 'Đang kết nối lại dữ liệu thời gian thực...'
                : 'Kết nối thời gian thực đã mất.'}
            </div>
          )}

          {activePage === 'dashboard' && (
            <DashboardPage
              rooms={rooms}
              floors={floors}
              roomsLoadError={roomsLoadError}
              canControlMainRelay={user?.role === 'admin'}
              onToggleMain={onToggleMain}
              onToggleSub={onToggleSub}
              onRefresh={onRefresh}
            />
          )}
          {activePage === 'history' && <HistoryPage />}
          {activePage === 'guide' && <GuidePage />}
          {activePage === 'notifications' && (
            <div className="flex flex-col h-full overflow-hidden">
              <div className="flex-1 overflow-hidden p-3 sm:p-4">
                <NotificationPanel
                  notifications={notifications}
                  onMarkAsRead={onMarkNotificationRead}
                  onClearAll={user?.role === 'admin' ? onClearNotifications : undefined}
                />
              </div>
            </div>
          )}
          {activePage === 'changePassword' && <ChangePasswordPage />}
          {activePage === 'settings' && user?.role === 'admin' && (
            <SettingsPage
              onRoomsChanged={onRoomsChanged}
              plcStatuses={plcStatuses}
              allPlcsConnected={allPlcsConnected}
            />
          )}
        </main>
      </div>
    </div>
  );
}
