import { API_BASE, toVietnameseErrorMessage } from './shared';

export function createConfigurationApi({ getHeaders, handleAuthError }) {
  const requestRoomConfig = async (path, { method = 'GET', body, csrf = false, credentials } = {}) => {
    let response;
    try {
      response = await fetch(API_BASE + path, {
        method,
        headers: { ...getHeaders(), ...(csrf ? { 'X-CSRF-Protection': '1' } : {}) },
        ...(credentials ? { credentials } : {}),
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
    } catch (error) {
      throw new Error(toVietnameseErrorMessage(error, 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.'));
    }
    if (response.status === 401) { handleAuthError(); throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'); }
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (response.status === 404) throw new Error('Máy chủ chưa hỗ trợ API cấu hình này. Vui lòng khởi động lại backend rồi tải lại trang.');
      throw new Error(toVietnameseErrorMessage('HTTP ' + response.status, 'Máy chủ trả về phản hồi không hợp lệ.'));
    }
    const result = await response.json();
    if (!response.ok) throw new Error(toVietnameseErrorMessage(result.error, 'Không thể cập nhật cấu hình. Vui lòng thử lại.'));
    return result;
  };

  return {
    requestRoomConfig,
    async getRoomsConfig() { return requestRoomConfig('/config/rooms'); },
    async createRoom(room) { return requestRoomConfig('/config/rooms', { method: 'POST', body: room }); },
    async updateRoom(roomNumber, room) { return requestRoomConfig('/config/rooms/' + encodeURIComponent(roomNumber), { method: 'PUT', body: room }); },
    async deleteRoom(roomNumber) { return requestRoomConfig('/config/rooms/' + encodeURIComponent(roomNumber), { method: 'DELETE' }); },
    async getPlcsConfig() { return requestRoomConfig('/config/plcs'); },
    async createPlc(plc) { return requestRoomConfig('/config/plcs', { method: 'POST', body: plc }); },
    async updatePlc(floor, plc) { return requestRoomConfig('/config/plcs', { method: 'PUT', body: { ...plc, floor } }); },
    async deletePlc(floor) { return requestRoomConfig('/config/plcs/' + encodeURIComponent(floor), { method: 'DELETE' }); },
    async getSystemSettings() { return requestRoomConfig('/config/settings'); },
    async updateSystemSettings(settings) { return requestRoomConfig('/config/settings', { method: 'PUT', body: settings }); },
    async testTelegram() { return requestRoomConfig('/config/test-telegram', { method: 'POST' }); },
    async getUsers() { return requestRoomConfig('/users'); },
    async createUser(user) { return requestRoomConfig('/users', { method: 'POST', body: user }); },
    async updateUser(id, user) { return requestRoomConfig('/users/' + encodeURIComponent(id), { method: 'PUT', body: user }); },
    async deleteUser(id) { return requestRoomConfig('/users/' + encodeURIComponent(id), { method: 'DELETE' }); },
    async changePassword(passwords) { return requestRoomConfig('/auth/change-password', { method: 'POST', body: passwords, csrf: true, credentials: 'include' }); },
  };
}
