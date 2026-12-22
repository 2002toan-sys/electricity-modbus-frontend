import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import useRelayControls from './useRelayControls';

vi.mock('react-hot-toast', () => ({ toast: { error: vi.fn() } }));

describe('useRelayControls', () => {
  let api;
  let socketRoomStatesRef;
  let setRooms;
  let refreshRooms;

  beforeEach(() => {
    api = {
      setMainRelay: vi.fn(),
      setSubRelay: vi.fn(),
    };
    socketRoomStatesRef = { current: new Map() };
    setRooms = vi.fn();
    refreshRooms = vi.fn().mockResolvedValue([]);
  });

  it('applies only a backend-verified relay result', async () => {
    api.setMainRelay.mockResolvedValue([{
      room: '201',
      type: 'main',
      status: 'on',
      verificationStatus: 'VERIFIED',
      timestamp: '2026-12-18T10:00:00Z',
    }]);
    const { result } = renderHook(() => useRelayControls({
      api, socketRoomStatesRef, setRooms, refreshRooms,
    }));

    await act(async () => result.current.toggleMainRelay(201, true));

    expect(api.setMainRelay).toHaveBeenCalledWith([{ room: '201', set: 'on' }]);
    expect(setRooms).toHaveBeenCalledOnce();
    const updater = setRooms.mock.calls[0][0];
    expect(updater([{ room: '201', mainStatus: false }])).toEqual([
      { room: '201', mainStatus: true },
    ]);
    expect(refreshRooms).not.toHaveBeenCalled();
  });

  it('keeps a newer socket snapshot instead of overwriting it with an older verify result', async () => {
    socketRoomStatesRef.current.set('201', { timestamp: '2026-12-18T10:01:00Z' });
    api.setSubRelay.mockResolvedValue([{
      room: '201',
      type: 'sub',
      status: 'on',
      verificationStatus: 'VERIFIED',
      timestamp: '2026-12-18T10:00:00Z',
    }]);
    const { result } = renderHook(() => useRelayControls({
      api, socketRoomStatesRef, setRooms, refreshRooms,
    }));

    await act(async () => result.current.toggleSubRelay(201, true));

    expect(setRooms).not.toHaveBeenCalled();
    expect(refreshRooms).not.toHaveBeenCalled();
  });

  it('refreshes room state when backend verification is missing', async () => {
    api.setMainRelay.mockResolvedValue([{
      room: '201',
      type: 'main',
      status: 'on',
      verificationStatus: 'PENDING',
    }]);
    const { result } = renderHook(() => useRelayControls({
      api, socketRoomStatesRef, setRooms, refreshRooms,
    }));

    await act(async () => result.current.toggleMainRelay(201, true));

    expect(setRooms).not.toHaveBeenCalled();
    expect(refreshRooms).toHaveBeenCalledOnce();
  });
});
