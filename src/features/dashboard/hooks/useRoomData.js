import { useCallback, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { normalizeRoomList } from '../utils/roomState';
import { translateErrorMessage } from '../../../utils/translateErrorMessage';

/**
 * Owns REST room loading while the socket-state ref remains the realtime
 * source used to reconcile snapshots that arrive during a request.
 */
export default function useRoomData({
  api,
  roomsRef,
  socketRoomStatesRef,
  setRooms,
  setLoading,
  setRoomsLoadError,
  enabled = false,
}) {
  const normalizeRooms = useCallback(
    (data) => normalizeRoomList(data, socketRoomStatesRef.current),
    [socketRoomStatesRef]
  );

  const loadRooms = useCallback(async () => {
    if (roomsRef.current.length === 0) setLoading(true);
    try {
      const data = await api.getRoomStates();
      setRooms(normalizeRooms(data));
      setRoomsLoadError('');
      return true;
    } catch (error) {
      console.error('Lỗi tải dữ liệu:', error);
      setRoomsLoadError(translateErrorMessage(error, 'Không thể tải dữ liệu phòng.'));
      toast.error('Không thể tải dữ liệu phòng.');
      return false;
    } finally {
      setLoading(false);
    }
  }, [api, roomsRef, normalizeRooms, setRooms, setLoading, setRoomsLoadError]);

  useEffect(() => {
    if (enabled) void loadRooms();
  }, [enabled, loadRooms]);

  const refreshRooms = useCallback(async () => {
    try {
      const data = await api.getRoomStates();
      const nextRooms = normalizeRooms(data);
      setRooms(nextRooms);
      setRoomsLoadError('');
      return nextRooms;
    } catch (error) {
      setRoomsLoadError(error.message || 'Không thể tải dữ liệu phòng.');
      throw error;
    }
  }, [api, normalizeRooms, setRooms, setRoomsLoadError]);

  return { loadRooms, refreshRooms };
}
