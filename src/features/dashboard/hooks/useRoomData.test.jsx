import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import useRoomData from './useRoomData';

vi.mock('react-hot-toast', () => ({ toast: { error: vi.fn() } }));

describe('useRoomData', () => {
  let api;
  let roomsRef;
  let socketRoomStatesRef;
  let setRooms;
  let setLoading;
  let setRoomsLoadError;

  beforeEach(() => {
    api = { getRoomStates: vi.fn() };
    roomsRef = { current: [] };
    socketRoomStatesRef = { current: new Map() };
    setRooms = vi.fn();
    setLoading = vi.fn();
    setRoomsLoadError = vi.fn();
  });

  it('loads the initial room snapshot when the authenticated feature becomes enabled', async () => {
    api.getRoomStates.mockResolvedValue([{ room: '201', floor: 2, state: '000' }]);
    const options = {
      api, roomsRef, socketRoomStatesRef, setRooms, setLoading, setRoomsLoadError,
    };
    const { rerender } = renderHook(
      ({ enabled }) => useRoomData({ ...options, enabled }),
      { initialProps: { enabled: false } }
    );

    expect(api.getRoomStates).not.toHaveBeenCalled();

    rerender({ enabled: true });

    await waitFor(() => expect(api.getRoomStates).toHaveBeenCalledTimes(1));
    expect(setRooms).toHaveBeenCalled();
  });

  it('normalizes REST snapshots against the latest socket state', async () => {
    const snapshot = [{ room: '201', floor: 2, state: '000' }];
    socketRoomStatesRef.current.set('201', { state: '010' });
    api.getRoomStates.mockResolvedValue(snapshot);

    const { result } = renderHook(() => useRoomData({
      api, roomsRef, socketRoomStatesRef, setRooms, setLoading, setRoomsLoadError,
    }));

    await act(async () => {
      await result.current.loadRooms();
    });

    expect(setRooms).toHaveBeenCalledWith(expect.arrayContaining([
      expect.objectContaining({ room: '201', state: '010' }),
    ]));
    expect(setRoomsLoadError).toHaveBeenCalledWith('');
    expect(setLoading).toHaveBeenLastCalledWith(false);
  });

  it('returns false and clears loading when the REST request fails', async () => {
    api.getRoomStates.mockRejectedValue(new Error('network unavailable'));
    const { result } = renderHook(() => useRoomData({
      api, roomsRef, socketRoomStatesRef, setRooms, setLoading, setRoomsLoadError,
    }));

    let loaded;
    await act(async () => {
      loaded = await result.current.loadRooms();
    });

    expect(loaded).toBe(false);
    expect(setRoomsLoadError).toHaveBeenCalledWith('network unavailable');
    expect(setLoading).toHaveBeenLastCalledWith(false);
  });

  it('rethrows refresh errors so relay failure handling can report them', async () => {
    api.getRoomStates.mockRejectedValue(new Error('refresh failed'));
    const { result } = renderHook(() => useRoomData({
      api, roomsRef, socketRoomStatesRef, setRooms, setLoading, setRoomsLoadError,
    }));

    await expect(result.current.refreshRooms()).rejects.toThrow('refresh failed');
  });
});
