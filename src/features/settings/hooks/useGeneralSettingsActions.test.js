import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import toast from 'react-hot-toast';
import useGeneralSettingsActions from './useGeneralSettingsActions';
import { EMPTY_SETTINGS } from '../constants';

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

describe('useGeneralSettingsActions', () => {
  let api;
  let settings;
  let setSettings;

  beforeEach(() => {
    vi.clearAllMocks();
    api = {
      updateSystemSettings: vi.fn(),
      testTelegram: vi.fn(),
      restoreSavedRelays: vi.fn(),
    };
    settings = {
      ...EMPTY_SETTINGS,
      port: '3001',
      polling_interval: '500',
      cors_origins: 'https://hotel.example',
    };
    setSettings = vi.fn();
  });

  it('saves normalized system settings and clears secret inputs', async () => {
    api.updateSystemSettings.mockResolvedValue({
      settings: { ...EMPTY_SETTINGS, port: 3001, cors_origins: ['https://hotel.example'] },
      restartRequired: true,
    });
    const { result } = renderHook(() => useGeneralSettingsActions({ api, settings, setSettings }));
    const event = { preventDefault: vi.fn() };

    await act(async () => {
      await result.current.handleSaveSettings(event);
    });

    expect(event.preventDefault).toHaveBeenCalled();
    expect(api.updateSystemSettings).toHaveBeenCalledWith(expect.objectContaining({
      port: 3001,
      polling_interval: 500,
      cors_origins: ['https://hotel.example'],
    }));
    expect(setSettings).toHaveBeenCalledWith(expect.objectContaining({
      cors_origins: 'https://hotel.example',
      telegram_bot_token: '',
      email_password: '',
    }));
    expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('Cần khởi động lại backend'));
    expect(result.current.savingSettings).toBe(false);
  });

  it('delegates Telegram test and reports the API result', async () => {
    api.testTelegram.mockResolvedValue({ message: 'Telegram OK' });
    const { result } = renderHook(() => useGeneralSettingsActions({ api, settings, setSettings }));

    await act(async () => {
      await result.current.handleTestTelegram();
    });

    expect(api.testTelegram).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledWith('Telegram OK');
    expect(result.current.testingTelegram).toBe(false);
  });

  it('requires confirmation before restoring saved relays', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const { result } = renderHook(() => useGeneralSettingsActions({ api, settings, setSettings }));

    await act(async () => {
      await result.current.handleRestoreSavedRelays();
    });

    expect(api.restoreSavedRelays).not.toHaveBeenCalled();
  });

  it('reports partial relay restoration as an error', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    api.restoreSavedRelays.mockResolvedValue({ restored: ['201'], skipped: ['202'] });
    const { result } = renderHook(() => useGeneralSettingsActions({ api, settings, setSettings }));

    await act(async () => {
      await result.current.handleRestoreSavedRelays();
    });

    expect(api.restoreSavedRelays).toHaveBeenCalledTimes(1);
    expect(toast.error).toHaveBeenCalledWith('Đã khôi phục 1 relay; bỏ qua 1 relay');
    expect(result.current.restoringRelays).toBe(false);
  });
});
