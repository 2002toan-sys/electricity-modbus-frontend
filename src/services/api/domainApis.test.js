import { afterEach, describe, expect, test, vi } from 'vitest';
import { createRelayApi } from './relayApi';
import { createConfigurationApi } from './configurationApi';
import { createMonitorApi } from './monitorApi';
import { createNotificationsApi } from './notificationsApi';

const jsonResponse = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: vi.fn().mockResolvedValue(body),
  headers: { get: vi.fn().mockReturnValue('application/json') },
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('relay API module', () => {
  test('sends main relay commands using the existing endpoint and payload', async () => {
    const getHeaders = vi.fn(() => ({ Authorization: 'Bearer token' }));
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(jsonResponse({ success: true }));
    const api = createRelayApi({
      getHeaders,
      handleAuthError: vi.fn(),
      requestRoomConfig: vi.fn(),
    });
    const command = { room_number: '201', state: 1 };

    await expect(api.setMainRelay(command)).resolves.toEqual({ success: true });
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/relay/main/set'),
      expect.objectContaining({
        method: 'POST',
        headers: { Authorization: 'Bearer token' },
        body: JSON.stringify(command),
      })
    );
  });

  test('handles unauthorized sub-relay commands without changing the API contract', async () => {
    const handleAuthError = vi.fn();
    vi.spyOn(global, 'fetch').mockResolvedValue(jsonResponse({ error: 'Unauthorized' }, 401));
    const api = createRelayApi({
      getHeaders: () => ({}),
      handleAuthError,
      requestRoomConfig: vi.fn(),
    });

    await expect(api.setSubRelay({ room_number: '201', state: 1 })).rejects.toThrow('Unauthorized');
    expect(handleAuthError).toHaveBeenCalledTimes(1);
  });
});

describe('configuration API module', () => {
  test('encodes room identifiers and preserves the update request shape', async () => {
    const getHeaders = vi.fn(() => ({ Authorization: 'Bearer token' }));
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(jsonResponse({ success: true }));
    const api = createConfigurationApi({ getHeaders, handleAuthError: vi.fn() });

    await api.updateRoom('201/A', { name: 'Room 201/A' });
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/config/rooms/201%2FA'),
      expect.objectContaining({
        method: 'PUT',
        headers: { Authorization: 'Bearer token' },
        body: JSON.stringify({ name: 'Room 201/A' }),
      })
    );
  });

  test('includes CSRF protection and cookies for password changes', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(jsonResponse({ success: true }));
    const api = createConfigurationApi({
      getHeaders: () => ({ 'Content-Type': 'application/json' }),
      handleAuthError: vi.fn(),
    });
    const passwords = { currentPassword: 'old', newPassword: 'new' };

    await api.changePassword(passwords);
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/auth/change-password'),
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Protection': '1',
        },
        body: JSON.stringify(passwords),
      })
    );
  });
});

describe('monitor API module', () => {
  test('validates room list responses and rejects malformed payloads', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(jsonResponse({ rooms: [] }));
    const api = createMonitorApi({
      getHeaders: () => ({}),
      handleAuthError: vi.fn(),
      requestRoomConfig: vi.fn(),
    });

    await expect(api.getRoomStates()).rejects.toThrow(
      'Invalid room list response: expected an array.'
    );
  });
});

describe('notifications API module', () => {
  test('preserves the notification save endpoint and request body', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(jsonResponse({ success: true }));
    const api = createNotificationsApi({
      getHeaders: () => ({ 'Content-Type': 'application/json' }),
      handleAuthError: vi.fn(),
    });
    const notification = { title: 'PLC disconnected', room: '201' };

    await expect(api.saveNotification(notification)).resolves.toEqual({ success: true });
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/notifications/save'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(notification),
      })
    );
  });
});
