import { API_BASE } from './shared';

export function createConfigurationApi() {
  return {
    async requestRoomConfig(path, { method = 'GET', body, csrf = false, credentials } = {}) {
      const response = await fetch(API_BASE + path, {
        method,
        headers: { ...this.getHeaders(), ...(csrf ? { 'X-CSRF-Protection': '1' } : {}) },
        ...(credentials ? { credentials } : {}),
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      if (response.status === 401) { this.handleAuthError(); throw new Error('Unauthorized'); }
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        if (response.status === 404) throw new Error('Backend chưa nhận API cấu hình mới. Hãy khởi động lại backend rồi tải lại trang.');
        throw new Error('Backend trả về phản hồi không hợp lệ (HTTP ' + response.status + ').');
      }
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Failed to update room configuration');
      return result;
    },
    async getRoomsConfig() { return this.requestRoomConfig('/config/rooms'); },
    async createRoom(room) { return this.requestRoomConfig('/config/rooms', { method: 'POST', body: room }); },
    async updateRoom(roomNumber, room) {
      return this.requestRoomConfig('/config/rooms/' + encodeURIComponent(roomNumber), { method: 'PUT', body: room });
    },
    async deleteRoom(roomNumber) { return this.requestRoomConfig('/config/rooms/' + encodeURIComponent(roomNumber), { method: 'DELETE' }); },
    async getPlcsConfig() { return this.requestRoomConfig('/config/plcs'); },
    async createPlc(plc) { return this.requestRoomConfig('/config/plcs', { method: 'POST', body: plc }); },
    async updatePlc(floor, plc) { return this.requestRoomConfig('/config/plcs', { method: 'PUT', body: { ...plc, floor } }); },
    async deletePlc(floor) { return this.requestRoomConfig('/config/plcs/' + encodeURIComponent(floor), { method: 'DELETE' }); },
    async getSystemSettings() { return this.requestRoomConfig('/config/settings'); },
    async updateSystemSettings(settings) { return this.requestRoomConfig('/config/settings', { method: 'PUT', body: settings }); },
    async testTelegram() { return this.requestRoomConfig('/config/test-telegram', { method: 'POST' }); },
    async getUsers() { return this.requestRoomConfig('/users'); },
    async createUser(user) { return this.requestRoomConfig('/users', { method: 'POST', body: user }); },
    async updateUser(id, user) { return this.requestRoomConfig('/users/' + encodeURIComponent(id), { method: 'PUT', body: user }); },
    async deleteUser(id) { return this.requestRoomConfig('/users/' + encodeURIComponent(id), { method: 'DELETE' }); },
    async changePassword(passwords) {
      return this.requestRoomConfig('/auth/change-password', { method: 'POST', body: passwords, csrf: true, credentials: 'include' });
    },
  };
}
