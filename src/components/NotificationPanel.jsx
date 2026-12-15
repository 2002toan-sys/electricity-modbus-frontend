import React, { useState, useMemo } from 'react';
import { Bell, Check, Search, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { getStateColor } from '../utils/constants';

const PAGE_SIZE = 10;

const NotificationPanel = ({ notifications, onMarkAsRead, onClearAll }) => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Filter
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notifications;
    return notifications.filter(
      (n) =>
        n.message?.toLowerCase().includes(q) ||
        n.room?.toString().includes(q) ||
        n.stateName?.toLowerCase().includes(q)
    );
  }, [notifications, search]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  return (
    <div className="ops-card flex flex-col h-full bg-white rounded-xl border p-4">
      {/* Header */}
      <div className="ops-panel-header flex justify-between items-center mb-3 border-b border-slate-100 pb-3">
        <div>
          <h1 className="text-base font-bold flex items-center gap-2 text-slate-800">
            <Bell className="w-5 h-5 text-blue-500" />
            Thông báo
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
          </h1>
          <p className="mt-1 text-xs text-slate-500">Theo dõi sự kiện và thay đổi trạng thái phòng</p>
        </div>
        {onClearAll && notifications.length > 0 && (
          <button
            onClick={() => {
              if (!window.confirm('Xóa tất cả thông báo hiện có?')) return;
              onClearAll();
              setPage(1);
            }}
            className="ops-header-action flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-medium"
            title="Xóa tất cả"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Xóa tất cả
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <label htmlFor="notification-search" className="mb-1 block text-xs font-semibold text-slate-600">
          Tìm kiếm
        </label>
        <Search aria-hidden="true" className="absolute bottom-2.5 left-3 w-4 h-4 text-slate-400" />
        <input
          id="notification-search"
          name="notification-search"
          type="text"
          autoComplete="off"
          value={search}
          onChange={handleSearch}
          placeholder="Tìm kiếm phòng, trạng thái..."
          className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 bg-slate-50"
        />
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
        {paginated.length === 0 ? (
          <p className="text-slate-400 text-center py-10 text-sm">
            {search ? 'Không tìm thấy thông báo phù hợp' : 'Chưa có thông báo'}
          </p>
        ) : (
          paginated.map((notif) => {
            const colors = getStateColor(notif.stateName).notif;
            const isRead = notif.read;
            return (
              <button
                key={notif.id}
                type="button"
                onClick={() => onMarkAsRead(notif.id)}
                disabled={isRead}
                aria-label={`${isRead ? 'Thông báo đã đọc' : 'Đánh dấu đã đọc'}: ${notif.message}`}
                className={`w-full p-3 rounded-lg border-l-4 transition-all text-left select-none ${
                  isRead
                    ? 'bg-gray-50 border-gray-300 cursor-default'
                    : `${colors.bg} ${colors.border} shadow-sm hover:shadow-md cursor-pointer`
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm break-words ${isRead ? 'text-gray-600' : `${colors.text} font-medium`}`}>
                      {notif.message}
                      {!isRead && (
                        <span className={`ml-2 inline-block w-2 h-2 rounded-full ${colors.dot}`} />
                      )}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(notif.timestamp).toLocaleString('vi-VN')}
                    </p>
                  </div>
                  {!isRead && (
                    <div className="flex-shrink-0 mt-0.5">
                      <Check className="w-4 h-4" style={{ color: getStateColor(notif.stateName).hex }} />
                    </div>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
          <span className="text-xs text-slate-500">
            {filtered.length} thông báo &middot; Trang {safePage}/{totalPages}
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              aria-label="Trang trước"
              className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-slate-600" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              aria-label="Trang sau"
              className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-slate-600" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;
