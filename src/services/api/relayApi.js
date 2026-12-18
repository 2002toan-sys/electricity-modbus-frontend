import { API_BASE, readJsonResponse } from './shared';

export function createRelayApi() {
  return {
    async setMainRelay(roomData) {
      const response = await fetch(API_BASE + '/relay/main/set', {
        method: 'POST', headers: this.getHeaders(), body: JSON.stringify(roomData),
      });
      if (response.status === 401) { this.handleAuthError(); throw new Error('Unauthorized'); }
      return readJsonResponse(response, 'Failed to control main relay');
    },
    async setSubRelay(roomData) {
      const response = await fetch(API_BASE + '/relay/sub/set', {
        method: 'POST', headers: this.getHeaders(), body: JSON.stringify(roomData),
      });
      if (response.status === 401) { this.handleAuthError(); throw new Error('Unauthorized'); }
      return readJsonResponse(response, 'Failed to control sub relay');
    },
    async restoreSavedRelays() { return this.requestRoomConfig('/relay/restore-saved', { method: 'POST' }); },
  };
}
