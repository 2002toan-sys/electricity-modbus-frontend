import { API_BASE, toVietnameseErrorMessage } from './shared';

export function createNotificationsApi({ getHeaders, handleAuthError }) {
  const ensureSuccess = async (response, fallback) => {
    if (response.status === 401) {
      handleAuthError();
      throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    }
    if (!response.ok) {
      let payload;
      try { payload = await response.json(); } catch { payload = null; }
      throw new Error(toVietnameseErrorMessage(payload?.error, fallback));
    }
    return response.json();
  };

  return {
    async getNotifications() {
      try {
        const response = await fetch(API_BASE + '/notifications', { headers: getHeaders() });
        return await ensureSuccess(response, 'Không thể tải thông báo.');
      } catch (error) {
        console.error('Lỗi API thông báo:', error);
        return [];
      }
    },
    async saveNotification(notification) {
      try {
        const response = await fetch(API_BASE + '/notifications/save', {
          method: 'POST', headers: getHeaders(), body: JSON.stringify(notification),
        });
        return await ensureSuccess(response, 'Không thể lưu thông báo.');
      } catch (error) {
        console.error('Lỗi API thông báo:', error);
        throw error;
      }
    },
    async updateNotificationReadStatus(id, read) {
      try {
        const response = await fetch(API_BASE + '/notifications/update-read', {
          method: 'POST', headers: getHeaders(), body: JSON.stringify({ id, read }),
        });
        return await ensureSuccess(response, 'Không thể cập nhật trạng thái thông báo.');
      } catch (error) {
        console.error('Lỗi API thông báo:', error);
        throw error;
      }
    },
    async clearAllNotifications() {
      try {
        const response = await fetch(API_BASE + '/notifications/clear-all', { method: 'POST', headers: getHeaders() });
        return await ensureSuccess(response, 'Không thể xóa thông báo.');
      } catch (error) {
        console.error('Lỗi API thông báo:', error);
        throw error;
      }
    },
  };
}
