import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import useSocketConnection from './useSocketConnection';

const socketMocks = vi.hoisted(() => ({
  socket: null,
  io: vi.fn(),
}));

vi.mock('socket.io-client', () => ({ io: socketMocks.io }));
vi.mock('react-hot-toast', () => ({ toast: vi.fn() }));

function createSocket() {
  const handlers = new Map();
  const managerHandlers = new Map();
  const socket = {
    connected: false,
    on: vi.fn((event, handler) => {
      handlers.set(event, handler);
      return socket;
    }),
    off: vi.fn((event, handler) => {
      if (handlers.get(event) === handler) handlers.delete(event);
      return socket;
    }),
    connect: vi.fn(() => socket),
    disconnect: vi.fn(() => socket),
    io: {
      on: vi.fn((event, handler) => {
        managerHandlers.set(event, handler);
        return socket.io;
      }),
      off: vi.fn((event, handler) => {
        if (managerHandlers.get(event) === handler) managerHandlers.delete(event);
        return socket.io;
      }),
    },
    emit(event, payload) {
      handlers.get(event)?.(payload);
    },
    emitManager(event, payload) {
      managerHandlers.get(event)?.(payload);
    },
    handlers,
    managerHandlers,
  };
  return socket;
}

function createProps(overrides = {}) {
  return {
    api: {
      getAccessToken: vi.fn(() => 'access-token'),
      refreshSession: vi.fn().mockResolvedValue({ user: { id: 'u1' } }),
      clearAccessToken: vi.fn(),
    },
    socketUrl: 'https://example.test',
    user: { id: 'u1' },
    authChecking: false,
    authCheckFailed: false,
    wsRef: { current: null },
    roomsRef: { current: [] },
    socketRoomStatesRef: { current: new Map() },
    activePageRef: { current: 'dashboard' },
    setConnected: vi.fn(),
    setReconnecting: vi.fn(),
    setUser: vi.fn(),
    setRooms: vi.fn(),
    setRoomsLoadError: vi.fn(),
    setNotifications: vi.fn(),
    updatePlcStatuses: vi.fn(),
    loadRooms: vi.fn().mockResolvedValue(true),
    mergeSocketState: vi.fn((room) => room),
    ...overrides,
  };
}

describe('useSocketConnection lifecycle', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    socketMocks.socket = createSocket();
    socketMocks.io.mockReturnValue(socketMocks.socket);
  });

  it('does not create a socket before authentication is ready', () => {
    const props = createProps({ authChecking: true });
    renderHook(() => useSocketConnection(props));

    expect(socketMocks.io).not.toHaveBeenCalled();
    expect(props.wsRef.current).toBeNull();
  });

  it('creates an authenticated socket with the existing transport contract', () => {
    const props = createProps();
    renderHook(() => useSocketConnection(props));

    expect(socketMocks.io).toHaveBeenCalledWith(props.socketUrl, expect.objectContaining({
      path: '/socket.io/',
      reconnection: true,
      reconnectionAttempts: Infinity,
    }));
    const auth = socketMocks.io.mock.calls[0][1].auth;
    const callback = vi.fn();
    auth(callback);
    expect(callback).toHaveBeenCalledWith({ token: 'access-token' });
    expect(props.wsRef.current).toBe(socketMocks.socket);
  });

  it('updates connection state and refreshes room data after reconnect', () => {
    const props = createProps();
    renderHook(() => useSocketConnection(props));

    act(() => socketMocks.socket.emit('connect'));
    expect(props.setConnected).toHaveBeenCalledWith(true);
    expect(props.setReconnecting).toHaveBeenCalledWith(false);

    act(() => socketMocks.socket.emitManager('reconnect'));
    expect(props.loadRooms).toHaveBeenCalledTimes(1);
  });

  it('cleans up socket and manager listeners and clears the shared ref', () => {
    const props = createProps();
    const { unmount } = renderHook(() => useSocketConnection(props));
    const socket = socketMocks.socket;

    unmount();

    expect(socket.disconnect).toHaveBeenCalledTimes(1);
    expect(socket.handlers.size).toBe(0);
    expect(socket.managerHandlers.size).toBe(0);
    expect(props.wsRef.current).toBeNull();
  });

  it('clears the session when the server disconnects and refresh returns no session', async () => {
    const props = createProps({
      api: {
        getAccessToken: vi.fn(() => 'access-token'),
        refreshSession: vi.fn().mockResolvedValue(null),
        clearAccessToken: vi.fn(),
      },
    });
    renderHook(() => useSocketConnection(props));

    await act(async () => {
      socketMocks.socket.emit('disconnect', 'io server disconnect');
      await Promise.resolve();
    });

    expect(props.api.clearAccessToken).toHaveBeenCalledTimes(1);
    expect(props.setUser).toHaveBeenCalledWith(null);
    expect(props.setRooms).toHaveBeenCalledWith([]);
    expect(props.socketRoomStatesRef.current.size).toBe(0);
  });

  it('does not reconnect or update state after unmount during session recovery', async () => {
    let resolveSession;
    const props = createProps({
      api: {
        getAccessToken: vi.fn(() => 'access-token'),
        refreshSession: vi.fn(() => new Promise((resolve) => { resolveSession = resolve; })),
        clearAccessToken: vi.fn(),
      },
    });
    const { unmount } = renderHook(() => useSocketConnection(props));
    const socket = socketMocks.socket;

    await act(async () => {
      socket.emit('disconnect', 'io server disconnect');
      await Promise.resolve();
    });
    expect(props.api.refreshSession).toHaveBeenCalledTimes(1);
    unmount();

    await act(async () => {
      resolveSession({ user: { id: 'u2' } });
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(socket.connect).not.toHaveBeenCalled();
    expect(props.setUser).not.toHaveBeenCalled();
  });
});
