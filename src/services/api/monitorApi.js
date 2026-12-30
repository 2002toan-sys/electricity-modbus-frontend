import { API_BASE, readJsonResponse } from './shared';

export function createMonitorApi({ getHeaders, handleAuthError, requestRoomConfig }) {
  return {
    async getRoomStates() {
      const response = await fetch(API_BASE + '/monitor/rooms', { headers: getHeaders() });
      if (response.status === 401) { handleAuthError(); throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'); }
      const rooms = await readJsonResponse(response, 'Không thể tải dữ liệu phòng. Vui lòng thử lại.');
      if (!Array.isArray(rooms)) throw new Error('Dữ liệu danh sách phòng từ máy chủ không hợp lệ.');
      return rooms;
    },
    async getStateHistory(params = {}) {
      try {
        const query = new URLSearchParams();
        if (params.room && params.room !== 'all') query.append('room', params.room);
        if (params.search) query.append('search', params.search);
        if (params.startDate) query.append('startDate', params.startDate);
        if (params.endDate) query.append('endDate', params.endDate);
        if (params.state && params.state !== 'all') query.append('state', params.state);
        if (params.page) query.append('page', params.page);
        if (params.limit) query.append('limit', params.limit);
        const response = await fetch(API_BASE + '/monitor/history?' + query.toString(), { headers: getHeaders() });
        if (response.status === 401) {
          handleAuthError();
          return { data: [], pagination: { total: 0, page: 1, totalPages: 1 } };
        }
        if (!response.ok) throw new Error('Không thể tải lịch sử trạng thái phòng.');
        return await response.json();
      } catch (error) {
        console.error('Lỗi API (getStateHistory):', error);
        return { data: [], pagination: { total: 0, page: 1, totalPages: 1 } };
      }
    },
    async getPlcStatus() { return requestRoomConfig('/monitor/plc-status'); },
  };
}
