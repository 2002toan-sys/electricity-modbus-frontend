import { vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { io } from 'socket.io-client';
import App from './App';
import api from './services/api';

let socketHandlers;
let socketManagerHandlers;
let socket;

vi.mock('./services/api', () => ({
  __esModule: true,
  default: {
    verifyToken: vi.fn(),
    refreshSession: vi.fn(),
    getAccessToken: vi.fn(),
    setAccessToken: vi.fn(),
    clearAccessToken: vi.fn(),
    recordActivity: vi.fn(),
    getPlcStatus: vi.fn(),
    getNotifications: vi.fn(),
    getRoomStates: vi.fn(),
    setMainRelay: vi.fn(),
    setSubRelay: vi.fn(),
  },
}));

vi.mock('./Login', () => ({
  __esModule: true,
  default: () => <div>Login screen</div>,
}));

vi.mock('./components/Sidebar', () => ({ __esModule: true, default: () => null }));
vi.mock('./components/DashboardPage', () => ({
  __esModule: true,
  default: ({ rooms = [], onToggleMain, roomsLoadError }) => (
    <>
      {roomsLoadError && <div role="alert">{roomsLoadError}</div>}
      <div data-testid="dashboard-rooms">
        {rooms.map(({ room, mainStatus }) => (
          <span key={room}>{room}:{mainStatus ? 'on' : 'off'}</span>
        ))}
        {rooms[0] && (
          <button onClick={() => onToggleMain(rooms[0].room, !rooms[0].mainStatus)}>
            Toggle main
          </button>
        )}
      </div>
    </>
  ),
}));
vi.mock('./components/HistoryPage', () => ({ __esModule: true, default: () => null }));
vi.mock('./components/SettingsPage', () => ({ __esModule: true, default: () => null }));
vi.mock('./components/NotificationPanel', () => ({ __esModule: true, default: () => null }));
vi.mock('./components/ChangePasswordPage', () => ({ __esModule: true, default: () => null }));
vi.mock('socket.io-client', () => ({
  io: vi.fn(),
}));
vi.mock('react-hot-toast', () => ({
  Toaster: () => null,
  toast: Object.assign(vi.fn(), { error: vi.fn() }),
}));

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  socketHandlers = {};
  socketManagerHandlers = {};
  const socketManager = {
    on: vi.fn((event, handler) => {
      socketManagerHandlers[event] = handler;
    }),
    off: vi.fn(),
  };
  socket = {
    connected: true,
    io: socketManager,
    on: vi.fn((event, handler) => {
      socketHandlers[event] = handler;
    }),
    off: vi.fn((event, handler) => {
      if (socketHandlers[event] === handler) {
        delete socketHandlers[event];
      }
    }),
    emit: vi.fn(),
    connect: vi.fn(),
    disconnect: vi.fn(),
  };
  api.getAccessToken.mockReturnValue(null);
  api.refreshSession.mockResolvedValue({
    accessToken: 'restored-token',
    user: { username: 'admin', role: 'admin' },
  });
  api.getRoomStates.mockResolvedValue([]);
  api.getNotifications.mockResolvedValue([]);
  api.getPlcStatus.mockResolvedValue({ data: {} });
  io.mockReturnValue(socket);
});

test('does not open protected pages before checking and logs out on an expired token', async () => {
  localStorage.setItem('user', JSON.stringify({ username: 'admin', role: 'admin' }));
  let resolveVerification;
  api.verifyToken.mockReturnValue(new Promise((resolve) => {
    resolveVerification = resolve;
  }));

  render(<App />);

  expect(screen.getByRole('status')).toHaveTextContent('Đang xác thực token đăng nhập');
  expect(api.getRoomStates).not.toHaveBeenCalled();
  expect(api.getNotifications).not.toHaveBeenCalled();
  resolveVerification({ authenticated: false });

  expect(await screen.findByText('Login screen')).toBeVisible();
  await waitFor(() => expect(localStorage.getItem('user')).toBeNull());
  expect(api.clearAccessToken).toHaveBeenCalled();
  expect(api.getRoomStates).not.toHaveBeenCalled();
  expect(api.getNotifications).not.toHaveBeenCalled();
});

test('logs out immediately when activity reports an expired idle token', async () => {
  localStorage.setItem('user', JSON.stringify({ username: 'admin', role: 'admin' }));
  api.verifyToken.mockResolvedValue({
    authenticated: true,
    user: { username: 'admin', role: 'admin' },
  });
  api.recordActivity.mockResolvedValue(false);

  render(<App />);
  await waitFor(() => expect(api.getRoomStates).toHaveBeenCalled());

  fireEvent.pointerDown(window);

  expect(await screen.findByText('Login screen')).toBeVisible();
  expect(localStorage.getItem('user')).toBeNull();
});

test('refreshes auth and reconnects when the server disconnects an expired socket', async () => {
  localStorage.setItem('user', JSON.stringify({ username: 'admin', role: 'admin' }));
  api.verifyToken.mockResolvedValue({
    authenticated: true,
    user: { username: 'admin', role: 'admin' },
  });

  render(<App />);
  await waitFor(() => expect(io).toHaveBeenCalled());
  await waitFor(() => expect(socketHandlers.disconnect).toBeDefined());

  await act(async () => {
    socketHandlers.disconnect('io server disconnect');
  });

  await waitFor(() => expect(socket.connect).toHaveBeenCalledTimes(1));
  expect(api.refreshSession).toHaveBeenCalledTimes(2);
});

test('keeps API rooms hidden from the frontend while showing configured rooms', async () => {
  localStorage.setItem('user', JSON.stringify({ username: 'admin', role: 'admin' }));
  api.verifyToken.mockResolvedValue({
    authenticated: true,
    user: { username: 'admin', role: 'admin' },
  });
  api.getRoomStates.mockResolvedValue([
    { room: 801, floor: 8, show_in_ui: 0 },
    { room: 802, floor: 8, show_in_ui: 1 },
  ]);

  render(<App />);

  expect(await screen.findByTestId('dashboard-rooms')).toHaveTextContent('802');
  expect(screen.getByTestId('dashboard-rooms')).not.toHaveTextContent('801');
});

test('shows room-load failures instead of treating them as an empty hotel', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  localStorage.setItem('user', JSON.stringify({ username: 'admin', role: 'admin' }));
  api.verifyToken.mockResolvedValue({
    authenticated: true,
    user: { username: 'admin', role: 'admin' },
  });
  api.getRoomStates.mockRejectedValue(new Error('Backend unavailable'));

  render(<App />);

  expect(await screen.findByRole('alert')).toHaveTextContent('Backend unavailable');
  expect(screen.getByTestId('dashboard-rooms')).toBeEmptyDOMElement();
  vi.restoreAllMocks();
});

test('uses Manager reconnect events with unlimited retries and reloads the room snapshot', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  localStorage.setItem('user', JSON.stringify({ username: 'admin', role: 'admin' }));
  api.verifyToken.mockResolvedValue({
    authenticated: true,
    user: { username: 'admin', role: 'admin' },
  });
  api.getRoomStates
    .mockResolvedValueOnce([{ room: '201', floor: 2, stateName: 'Trống', mainStatus: false }])
    .mockResolvedValueOnce([{ room: '201', floor: 2, stateName: 'Trống', mainStatus: true }]);

  render(<App />);

  expect(await screen.findByText('201:off')).toBeVisible();
  expect(io.mock.calls[0][1].reconnectionAttempts).toBe(Infinity);
  expect(io.mock.calls[0][1].reconnectionDelayMax).toBe(30000);
  expect(socketHandlers.reconnect).toBeUndefined();
  expect(typeof socketManagerHandlers.reconnect).toBe('function');

  await act(async () => {
    socketHandlers.connect();
  });
  expect(screen.queryByRole('status')).not.toBeInTheDocument();

  await act(async () => {
    socketHandlers.connect_error(new Error('network unavailable'));
  });
  expect(screen.getByRole('status')).toHaveTextContent('Đang kết nối lại');

  await act(async () => {
    socketManagerHandlers.reconnect();
  });

  expect(await screen.findByText('201:on')).toBeVisible();
  expect(api.getRoomStates).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  consoleError.mockRestore();
});

test('applies only verified relay results when no newer socket snapshot exists', async () => {
  localStorage.setItem('user', JSON.stringify({ username: 'admin', role: 'admin' }));
  api.verifyToken.mockResolvedValue({
    authenticated: true,
    user: { username: 'admin', role: 'admin' },
  });
  api.getRoomStates.mockResolvedValue([{
    room: '201',
    floor: 2,
    stateName: 'Trống',
    mainStatus: false,
  }]);
  api.setMainRelay.mockResolvedValue([{
    room: '201',
    status: 'on',
    type: 'main',
    verificationStatus: 'VERIFIED',
  }]);

  render(<App />);

  await screen.findByText('201:off');
  fireEvent.click(screen.getByRole('button', { name: 'Toggle main' }));

  expect(await screen.findByText('201:on')).toBeVisible();
  expect(api.setMainRelay).toHaveBeenCalledWith([{ room: '201', set: 'on' }]);
});

test('keeps a newer socket snapshot over an older relay API response', async () => {
  localStorage.setItem('user', JSON.stringify({ username: 'admin', role: 'admin' }));
  api.verifyToken.mockResolvedValue({
    authenticated: true,
    user: { username: 'admin', role: 'admin' },
  });
  api.getRoomStates.mockResolvedValue([{
    room: '201',
    floor: 2,
    stateName: 'Trống',
    mainStatus: false,
    timestamp: '2026-12-15T00:00:00.000Z',
  }]);
  let resolveRelay;
  api.setMainRelay.mockReturnValue(new Promise((resolve) => {
    resolveRelay = resolve;
  }));

  render(<App />);

  await screen.findByText('201:off');
  fireEvent.click(screen.getByRole('button', { name: 'Toggle main' }));
  await waitFor(() => expect(api.setMainRelay).toHaveBeenCalled());

  await act(async () => {
    socketHandlers.roomStateUpdate({
      roomStates: {
        201: { y_output_main: false, timestamp: '2026-12-15T00:00:02.000Z' },
      },
      coilStates: {},
    });
    resolveRelay([{
      room: '201',
      status: 'on',
      type: 'main',
      verificationStatus: 'VERIFIED',
      timestamp: '2026-12-15T00:00:01.000Z',
    }]);
  });

  expect(screen.getByText('201:off')).toBeVisible();
});

test('refreshes room state after a failed relay API request', async () => {
  localStorage.setItem('user', JSON.stringify({ username: 'admin', role: 'admin' }));
  api.verifyToken.mockResolvedValue({
    authenticated: true,
    user: { username: 'admin', role: 'admin' },
  });
  api.getRoomStates
    .mockResolvedValueOnce([{ room: '201', floor: 2, stateName: 'Trống', mainStatus: false }])
    .mockResolvedValueOnce([{ room: '201', floor: 2, stateName: 'Trống', mainStatus: true }]);
  api.setMainRelay.mockRejectedValue(new Error('PLC command failed'));

  render(<App />);

  await screen.findByText('201:off');
  fireEvent.click(screen.getByRole('button', { name: 'Toggle main' }));

  expect(await screen.findByText('201:on')).toBeVisible();
  expect(api.getRoomStates).toHaveBeenCalledTimes(2);
});
