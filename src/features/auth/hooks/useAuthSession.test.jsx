import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import useAuthSession from './useAuthSession';

describe('useAuthSession activity lifecycle', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('ignores an activity response that arrives after the effect is cleaned up', async () => {
    let resolveActivity;
    const api = {
      refreshSession: vi.fn().mockResolvedValue({ user: { id: 'u1' } }),
      recordActivity: vi.fn(() => new Promise((resolve) => {
        resolveActivity = resolve;
      })),
      getAccessToken: vi.fn(() => 'token'),
      verifyToken: vi.fn(),
      clearAccessToken: vi.fn(),
    };
    const setUser = vi.fn();
    const props = {
      api,
      user: { id: 'u1' },
      setUser,
      authRetry: 0,
      authInitialized: false,
      authChecking: false,
      authCheckFailed: false,
      setAuthInitialized: vi.fn(),
      setAuthChecking: vi.fn(),
      setAuthCheckFailed: vi.fn(),
      setAuthCheckError: vi.fn(),
      wsRef: { current: null },
      lastActivitySignalRef: { current: 0 },
      setRooms: vi.fn(),
      setRoomsLoadError: vi.fn(),
      setConnected: vi.fn(),
      setReconnecting: vi.fn(),
      socketRoomStatesRef: { current: new Map() },
      setNotifications: vi.fn(),
    };

    const { unmount } = renderHook(() => useAuthSession(props));

    await act(async () => {
      await Promise.resolve();
    });
    setUser.mockClear();

    act(() => {
      window.dispatchEvent(new Event('pointerdown'));
    });
    expect(api.recordActivity).toHaveBeenCalledTimes(1);

    unmount();

    await act(async () => {
      resolveActivity(false);
      await Promise.resolve();
    });

    expect(setUser).not.toHaveBeenCalled();
    expect(api.clearAccessToken).not.toHaveBeenCalled();
    expect(props.setRooms).not.toHaveBeenCalled();
    expect(props.setNotifications).not.toHaveBeenCalled();
  });
});
