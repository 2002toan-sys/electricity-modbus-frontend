import { API_BASE } from './shared';

export function createNotificationsApi() {
  return {
    async getNotifications() {
      try {
        const response = await fetch(API_BASE + '/notifications', { headers: this.getHeaders() });
        if (response.status === 401) { this.handleAuthError(); return []; }
        if (!response.ok) throw new Error('Failed to fetch notifications');
        return await response.json();
      } catch (error) { console.error('API Error:', error); return []; }
    },
    async saveNotification(notification) {
      try {
        const response = await fetch(API_BASE + '/notifications/save', {
          method: 'POST', headers: this.getHeaders(), body: JSON.stringify(notification),
        });
        if (response.status === 401) { this.handleAuthError(); throw new Error('Unauthorized'); }
        if (!response.ok) throw new Error('Failed to save notification');
        return await response.json();
      } catch (error) { console.error('API Error:', error); throw error; }
    },
    async updateNotificationReadStatus(id, read) {
      try {
        const response = await fetch(API_BASE + '/notifications/update-read', {
          method: 'POST', headers: this.getHeaders(), body: JSON.stringify({ id, read }),
        });
        if (response.status === 401) { this.handleAuthError(); throw new Error('Unauthorized'); }
        if (!response.ok) throw new Error('Failed to update notification');
        return await response.json();
      } catch (error) { console.error('API Error:', error); throw error; }
    },
    async clearAllNotifications() {
      try {
        const response = await fetch(API_BASE + '/notifications/clear-all', {
          method: 'POST', headers: this.getHeaders(),
        });
        if (response.status === 401) { this.handleAuthError(); throw new Error('Unauthorized'); }
        if (!response.ok) throw new Error('Failed to clear notifications');
        return await response.json();
      } catch (error) { console.error('API Error:', error); throw error; }
    },
  };
}
