import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import usePlcStatuses from './usePlcStatuses';

describe('usePlcStatuses', () => {
  let api;
  let setPlcStatuses;

  beforeEach(() => {
    api = { getPlcStatus: vi.fn() };
    setPlcStatuses = vi.fn();
  });

  it('normalizes PLC status payloads into floor-keyed connectivity flags', async () => {
    api.getPlcStatus.mockResolvedValue({
      data: {
        floor_2: { connected: true },
        floor_3: { tcpConnected: false },
        floor_4: true,
        custom: { floor: 5, connected: true },
      },
    });

    renderHook(() => usePlcStatuses({
      api,
      user: { username: 'admin' },
      authChecking: false,
      authCheckFailed: false,
      setPlcStatuses,
    }));

    await waitFor(() => expect(setPlcStatuses).toHaveBeenCalledWith({
      2: true,
      3: false,
      4: true,
      5: true,
    }));
  });

  it('clears PLC statuses while the user is unauthenticated or auth is unresolved', () => {
    const { rerender } = renderHook((props) => usePlcStatuses(props), {
      initialProps: {
        api,
        user: { username: 'admin' },
        authChecking: true,
        authCheckFailed: false,
        setPlcStatuses,
      },
    });

    expect(setPlcStatuses).toHaveBeenCalledWith({});
    expect(api.getPlcStatus).not.toHaveBeenCalled();

    rerender({
      api,
      user: null,
      authChecking: false,
      authCheckFailed: false,
      setPlcStatuses,
    });

    expect(setPlcStatuses).toHaveBeenLastCalledWith({});
    expect(api.getPlcStatus).not.toHaveBeenCalled();
  });

  it('ignores a late PLC response after the hook unmounts', async () => {
    let resolveRequest;
    api.getPlcStatus.mockReturnValue(new Promise((resolve) => {
      resolveRequest = resolve;
    }));

    const { unmount } = renderHook(() => usePlcStatuses({
      api,
      user: { username: 'admin' },
      authChecking: false,
      authCheckFailed: false,
      setPlcStatuses,
    }));

    unmount();
    await act(async () => {
      resolveRequest({ data: { floor_2: true } });
    });

    expect(setPlcStatuses).not.toHaveBeenCalled();
  });
});
