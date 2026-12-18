/**
 * Pure room-state normalization helpers used by REST and realtime data flows.
 * The newest timestamp wins when reconciling API snapshots with Socket.IO data.
 */
export function mergeLatestSocketState(room, socketRoomStates) {
  const socketState = socketRoomStates.get(String(room.room));
  if (!socketState) return room;

  const socketTimestamp = Date.parse(socketState.timestamp);
  const roomTimestamp = Date.parse(room.timestamp);
  if (
    Number.isFinite(socketTimestamp) &&
    Number.isFinite(roomTimestamp) &&
    socketTimestamp < roomTimestamp
  ) {
    return room;
  }

  return { ...room, ...socketState };
}

export function normalizeRoomList(data, socketRoomStates = new Map()) {
  if (!Array.isArray(data)) {
    throw new Error('Backend trả về danh sách phòng không hợp lệ.');
  }

  return data
    .filter((room) => Number(room.show_in_ui ?? 1) === 1)
    .sort((a, b) => (
      Number(a.floor) - Number(b.floor) || Number(a.room) - Number(b.room)
    ))
    .map((room) => mergeLatestSocketState(room, socketRoomStates));
}
