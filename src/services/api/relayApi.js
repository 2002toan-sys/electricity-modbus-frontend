import { API_BASE, readJsonResponse } from './shared';

export function createRelayApi({ getHeaders, handleAuthError, requestRoomConfig }) {
  return {
    async setMainRelay(roomData) {
      const response = await fetch(API_BASE + '/relay/main/set', {
        method: 'POST', headers: getHeaders(), body: JSON.stringify(roomData),
      });
      if (response.status === 401) { handleAuthError(); throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'); }
      return readJsonResponse(response, 'Không thể điều khiển nguồn điện chính. Vui lòng thử lại.');
    },
    async setSubRelay(roomData) {
      const response = await fetch(API_BASE + '/relay/sub/set', {
        method: 'POST', headers: getHeaders(), body: JSON.stringify(roomData),
      });
      if (response.status === 401) { handleAuthError(); throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'); }
      return readJsonResponse(response, 'Không thể điều khiển nguồn điện phụ. Vui lòng thử lại.');
    },
    async restoreSavedRelays() { return requestRoomConfig('/relay/restore-saved', { method: 'POST' }); },
  };
}
