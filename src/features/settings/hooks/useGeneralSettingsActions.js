import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { EMPTY_SETTINGS } from '../constants';
import { buildSystemSettingsPayload } from '../utils/settingsPayload';
import { translateErrorMessage } from '../../../utils/translateErrorMessage';
import { translateErrorMessage } from '../../../utils/translateErrorMessage';

const useGeneralSettingsActions = ({ api, settings, setSettings }) => {
  const [savingSettings, setSavingSettings] = useState(false);
  const [testingTelegram, setTestingTelegram] = useState(false);
  const [restoringRelays, setRestoringRelays] = useState(false);

  const handleSaveSettings = useCallback(async (event) => {
    event.preventDefault();
    setSavingSettings(true);
    try {
      const payload = buildSystemSettingsPayload(settings);
      const result = await api.updateSystemSettings(payload);
      setSettings({
        ...EMPTY_SETTINGS,
        ...result.settings,
        cors_origins: (result.settings.cors_origins || []).join('\n'),
        telegram_bot_token: '',
        email_password: '',
      });
      toast.success(result.restartRequired
        ? 'Đã lưu cấu hình. Cần khởi động lại backend để áp dụng cổng, keep-alive hoặc rate limit mới.'
        : 'Đã lưu cấu hình hệ thống');
    } catch (saveError) {
      toast.error(translateErrorMessage(saveError, 'Không thể lưu cấu hình hệ thống'));
    } finally {
      setSavingSettings(false);
    }
  }, [api, settings, setSettings]);

  const handleTestTelegram = useCallback(async () => {
    setTestingTelegram(true);
    try {
      const result = await api.testTelegram();
      toast.success(result.message || 'Đã gửi tin nhắn kiểm tra Telegram');
    } catch (testError) {
      toast.error(translateErrorMessage(testError, 'Không thể gửi tin nhắn kiểm tra Telegram'));
    } finally {
      setTestingTelegram(false);
    }
  }, [api]);

  const handleRestoreSavedRelays = useCallback(async () => {
    if (!window.confirm('Khôi phục ngay relay A (Main) và B (Sub) theo trạng thái đã lưu của từng phòng?')) {
      return;
    }

    setRestoringRelays(true);
    try {
      const result = await api.restoreSavedRelays();
      const message =
        `Đã khôi phục ${result.restored.length} relay; bỏ qua ${result.skipped.length} relay`;
      if (result.skipped.length > 0) toast.error(message);
      else toast.success(message);
    } catch (restoreError) {
      toast.error(translateErrorMessage(restoreError, 'Không thể khôi phục trạng thái relay đã lưu'));
    } finally {
      setRestoringRelays(false);
    }
  }, [api]);

  return {
    savingSettings,
    testingTelegram,
    restoringRelays,
    handleSaveSettings,
    handleTestTelegram,
    handleRestoreSavedRelays,
  };
};

export default useGeneralSettingsActions;
