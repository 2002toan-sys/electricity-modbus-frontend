import { useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { translateErrorMessage } from '../../../utils/translateErrorMessage';

/**
 * Executes relay commands and only applies a state returned as VERIFIED by
 * the backend. Socket snapshots newer than the verification result win.
 */
export default function useRelayControls({ api, socketRoomStatesRef, setRooms, refreshRooms }) {
  const applyVerifiedRelayResult = useCallback((results, roomNumber, relayType) => {
    const roomKey = String(roomNumber);
    const result = Array.isArray(results)
      ? results.find((entry) => (
        String(entry.room) === roomKey && entry.type === relayType
      ))
      : null;
    if (
      result?.verificationStatus !== 'VERIFIED' ||
      !['on', 'off'].includes(result.status)
    ) {
      throw new Error('Backend chưa xác minh được trạng thái relay.');
    }

    const socketState = socketRoomStatesRef.current.get(roomKey);
    const socketTimestamp = Date.parse(socketState?.timestamp);
    const verifiedTimestamp = Date.parse(result.timestamp);
    const newerSocketState = Number.isFinite(socketTimestamp) &&
      Number.isFinite(verifiedTimestamp) &&
      socketTimestamp > verifiedTimestamp;
    if (!newerSocketState) {
      const verifiedStatus = result.status === 'on';
      setRooms((previousRooms) => previousRooms.map((room) => (
        String(room.room) === roomKey
          ? {
            ...room,
            [relayType === 'main' ? 'mainStatus' : 'subStatus']: verifiedStatus
          }
          : room
      )));
    }
  }, [socketRoomStatesRef, setRooms]);

  const syncRoomsAfterRelayFailure = useCallback(async (error) => {
    try {
      await refreshRooms();
    } catch (refreshError) {
      console.error('Unable to refresh room state after relay failure:', refreshError);
    }
    toast.error(translateErrorMessage(error, 'Không thể cập nhật relay.'));
  }, [refreshRooms]);

  const toggleMainRelay = useCallback(async (roomNumber, newStatus) => {
    const roomKey = String(roomNumber);
    try {
      const result = await api.setMainRelay([{
        room: roomKey,
        set: newStatus ? 'on' : 'off'
      }]);
      applyVerifiedRelayResult(result, roomKey, 'main');
    } catch (error) {
      await syncRoomsAfterRelayFailure(error);
    }
  }, [api, applyVerifiedRelayResult, syncRoomsAfterRelayFailure]);

  const toggleSubRelay = useCallback(async (roomNumber, newStatus) => {
    const roomKey = String(roomNumber);
    try {
      const result = await api.setSubRelay([{
        room: roomKey,
        set: newStatus ? 'on' : 'off'
      }]);
      applyVerifiedRelayResult(result, roomKey, 'sub');
    } catch (error) {
      await syncRoomsAfterRelayFailure(error);
    }
  }, [api, applyVerifiedRelayResult, syncRoomsAfterRelayFailure]);

  return { toggleMainRelay, toggleSubRelay };
}
