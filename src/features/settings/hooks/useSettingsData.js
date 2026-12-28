import { useCallback } from 'react';
import { EMPTY_SETTINGS } from '../constants';
import { translateErrorMessage } from '../../../utils/translateErrorMessage';
import { translateErrorMessage } from '../../../utils/translateErrorMessage';

export default function useSettingsData({ api, setRooms, setSelectedRooms, setPlcs, setSettings, setSettingsLoaded, setLoading, setPlcLoading, setSettingsLoading, setError, setPlcError, setSettingsError }) {
  const loadRooms = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getRoomsConfig();
      setRooms(data);
      setSelectedRooms((current) => current.filter((roomNumber) => (
        data.some((room) => room.room_number === roomNumber && Number(room.is_active))
      )));
    } catch (loadError) {
      setError(translateErrorMessage(loadError, 'Không thể tải cấu hình phòng'));
    } finally {
      setLoading(false);
    }
  }, [api, setLoading, setError, setRooms, setSelectedRooms]);

  const loadPlcs = useCallback(async () => {
    setPlcLoading(true);
    setPlcError('');
    try {
      setPlcs(await api.getPlcsConfig());
    } catch (loadError) {
      setPlcError(translateErrorMessage(loadError, 'Không thể tải cấu hình PLC'));
    } finally {
      setPlcLoading(false);
    }
  }, [api, setPlcLoading, setPlcError, setPlcs]);

  const loadSettings = useCallback(async () => {
    setSettingsLoading(true);
    setSettingsError('');
    try {
      const currentSettings = await api.getSystemSettings();
      setSettings({
        ...EMPTY_SETTINGS,
        ...currentSettings,
        cors_origins: (currentSettings.cors_origins || []).join('\n'),
        telegram_bot_token: '',
        email_password: '',
      });
      setSettingsLoaded(true);
    } catch (loadError) {
      setSettingsError(translateErrorMessage(loadError, 'Không thể tải cấu hình hệ thống'));
    } finally {
      setSettingsLoading(false);
    }
  }, [api, setSettingsLoading, setSettingsError, setSettings, setSettingsLoaded]);

  return { loadRooms, loadPlcs, loadSettings };
}
