import React from 'react';
import { Loader2, Power, Save, Send } from 'lucide-react';
import { ROOM_STATES, STATE_TRANSITION_DESCRIPTIONS } from '../../../utils/constants';

const GeneralSettingsPanel = ({
  activeTab,
  settingsError,
  loadSettings,
  settingsLoading,
  handleSaveSettings,
  settingsLoaded,
  settings,
  setSettings,
  restoringRelays,
  handleRestoreSavedRelays,
  testingTelegram,
  handleTestTelegram,
  savingSettings,
}) => (
  <>
    {activeTab === 'general' && (
          <div className="w-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  {settingsError && (
                    <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                      {settingsError}
                      <button
                        type="button"
                        onClick={loadSettings}
                        disabled={settingsLoading}
                        className="font-semibold underline disabled:opacity-50"
                      >
                        Thử tải lại
                      </button>
                    </div>
                  )}
                  {settingsLoading && (
                    <div role="status" className="mb-5 flex items-center gap-2 text-sm text-slate-500">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Đang tải cấu hình hệ thống...
                    </div>
                  )}
                  <form onSubmit={handleSaveSettings} className="space-y-7">
                    <fieldset disabled={!settingsLoaded || settingsLoading} className="w-full space-y-7 disabled:opacity-60">
                      <section>
                        <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700">Hệ thống</h3>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <label className="text-sm font-medium text-slate-700">
                            Cổng backend
                            <input
                              type="number"
                              required
                              min="1"
                              max="65535"
                              value={settings.port}
                              onChange={(event) => setSettings({ ...settings, port: event.target.value })}
                              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                            <span className="mt-1 block text-xs font-normal text-slate-500">
                              Thay đổi cổng cần khởi động lại backend.
                            </span>
                          </label>
                          <label className="text-sm font-medium text-slate-700">
                            Chu kỳ đọc PLC (ms)
                            <input
                              type="number"
                              required
                              min="50"
                              max="60000"
                              value={settings.polling_interval}
                              onChange={(event) => setSettings({ ...settings, polling_interval: event.target.value })}
                              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                          </label>
                        </div>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          <label className="text-sm font-medium text-slate-700">
                            HTTP keep-alive (ms)
                            <input
                              type="number"
                              required
                              min="1000"
                              max="300000"
                              value={settings.http_keep_alive_timeout}
                              onChange={(event) => setSettings({ ...settings, http_keep_alive_timeout: event.target.value })}
                              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                            <span className="mt-1 block text-xs font-normal text-slate-500">Cần khởi động lại backend để áp dụng.</span>
                          </label>
                          <label className="text-sm font-medium text-slate-700">
                            Cửa sổ giới hạn request (ms)
                            <input
                              type="number"
                              required
                              min="1000"
                              max="3600000"
                              value={settings.rate_limit_window_ms}
                              onChange={(event) => setSettings({ ...settings, rate_limit_window_ms: event.target.value })}
                              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                            <span className="mt-1 block text-xs font-normal text-slate-500">Cần khởi động lại backend để áp dụng.</span>
                          </label>
                          <label className="text-sm font-medium text-slate-700">
                            Request tối đa / cửa sổ
                            <input
                              type="number"
                              required
                              min="1"
                              max="100000"
                              value={settings.rate_limit_max_requests}
                              onChange={(event) => setSettings({ ...settings, rate_limit_max_requests: event.target.value })}
                              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                            <span className="mt-1 block text-xs font-normal text-slate-500">Cần khởi động lại backend để áp dụng.</span>
                          </label>
                          <label className="text-sm font-medium text-slate-700">
                            Reconnect ban đầu (ms)
                            <input
                              type="number"
                              required
                              min="100"
                              max="300000"
                              value={settings.reconnect_initial_delay}
                              onChange={(event) => setSettings({ ...settings, reconnect_initial_delay: event.target.value })}
                              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                          </label>
                          <label className="text-sm font-medium text-slate-700">
                            Reconnect tối đa (ms)
                            <input
                              type="number"
                              required
                              min="100"
                              max="3600000"
                              value={settings.reconnect_max_delay}
                              onChange={(event) => setSettings({ ...settings, reconnect_max_delay: event.target.value })}
                              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                          </label>
                          <label className="text-sm font-medium text-slate-700">
                            Hệ số tăng reconnect
                            <input
                              type="number"
                              required
                              min="1"
                              max="10"
                              step="0.1"
                              value={settings.reconnect_backoff_multiplier}
                              onChange={(event) => setSettings({ ...settings, reconnect_backoff_multiplier: event.target.value })}
                              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                          </label>
                        </div>
                        <label className="mt-4 block text-sm font-medium text-slate-700">
                          CORS origins (mỗi dòng một origin)
                          <textarea
                            rows="3"
                            value={settings.cors_origins}
                            onChange={(event) => setSettings({ ...settings, cors_origins: event.target.value })}
                            placeholder="https://example.com"
                            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          />
                          <span className="mt-1 block text-xs font-normal text-slate-500">Chỉ nhập scheme + hostname + port, không gồm path.</span>
                        </label>
                        <div className="mt-4 grid gap-3 sm:grid-cols-3">
                          <label className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm text-slate-700">
                            <input
                              type="checkbox"
                              checked={Boolean(settings.interlock_enabled)}
                              onChange={(event) => setSettings({ ...settings, interlock_enabled: event.target.checked })}
                              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                            Tự động tắt relay phụ khi relay chính tắt
                          </label>
                          <label className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm text-slate-700">
                            <input
                              type="checkbox"
                              checked={Boolean(settings.write_relay_enabled)}
                              onChange={(event) => setSettings({ ...settings, write_relay_enabled: event.target.checked })}
                              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                            Cho phép ghi relay
                          </label>
                          <label className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm text-slate-700">
                            <input
                              type="checkbox"
                              checked={Boolean(settings.auto_restore_relays)}
                              onChange={(event) => setSettings({ ...settings, auto_restore_relays: event.target.checked })}
                              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                            Tự khôi phục relay A/B khi backend/PLC khởi động lại
                          </label>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
                          <p className="text-sm text-amber-900">
                            A = Main, B = Sub. Hệ thống ghi lần lượt trạng thái đã lưu của từng phòng.
                          </p>
                          <button
                            type="button"
                            onClick={handleRestoreSavedRelays}
                            disabled={restoringRelays || !settingsLoaded || settingsLoading}
                            className="flex items-center gap-2 rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {restoringRelays
                              ? <Loader2 className="h-4 w-4 animate-spin" />
                              : <Power className="h-4 w-4" />}
                            Khôi phục relay đã lưu ngay
                          </button>
                        </div>
                      </section>

                      <section className="border-t border-slate-100 pt-6">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">Thông báo Telegram</h3>
                            <p className="mt-1 text-xs text-slate-500">Bot token được ẩn khi tải cấu hình.</p>
                          </div>
                          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                            <input
                              type="checkbox"
                              checked={Boolean(settings.telegram_enabled)}
                              onChange={(event) => setSettings({ ...settings, telegram_enabled: event.target.checked })}
                              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                            Bật Telegram
                          </label>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <label className="text-sm font-medium text-slate-700">
                            Bot Token
                            <input
                              type="password"
                              autoComplete="new-password"
                              required={Boolean(settings.telegram_enabled && !settings.telegram_token_configured)}
                              disabled={!settings.telegram_enabled}
                              value={settings.telegram_bot_token}
                              placeholder={settings.telegram_token_configured ? 'Đã cấu hình (để trống để giữ nguyên)' : 'Nhập token bot'}
                              onChange={(event) => setSettings({ ...settings, telegram_bot_token: event.target.value })}
                              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                          </label>
                          <label className="text-sm font-medium text-slate-700">
                            Chat ID
                            <input
                              type="text"
                              required={Boolean(settings.telegram_enabled)}
                              disabled={!settings.telegram_enabled}
                              value={settings.telegram_chat_id}
                              onChange={(event) => setSettings({ ...settings, telegram_chat_id: event.target.value })}
                              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                          </label>
                        </div>
                      </section>

                      <section className="border-t border-slate-100 pt-6">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">Thông báo Email</h3>
                            <p className="mt-1 text-xs text-slate-500">Mật khẩu ứng dụng được ẩn khi tải cấu hình.</p>
                          </div>
                          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                            <input
                              type="checkbox"
                              checked={Boolean(settings.email_enabled)}
                              onChange={(event) => setSettings({ ...settings, email_enabled: event.target.checked })}
                              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                            Bật Email
                          </label>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <label className="text-sm font-medium text-slate-700">
                            Dịch vụ
                            <input
                              type="text"
                              required={Boolean(settings.email_enabled)}
                              disabled={!settings.email_enabled}
                              value={settings.email_service}
                              onChange={(event) => setSettings({ ...settings, email_service: event.target.value })}
                              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                          </label>
                          <label className="text-sm font-medium text-slate-700">
                            Email gửi
                            <input
                              type="email"
                              required={Boolean(settings.email_enabled)}
                              disabled={!settings.email_enabled}
                              value={settings.email_user}
                              onChange={(event) => setSettings({ ...settings, email_user: event.target.value })}
                              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                          </label>
                          <label className="text-sm font-medium text-slate-700">
                            Mật khẩu ứng dụng
                            <input
                              type="password"
                              autoComplete="new-password"
                              required={Boolean(settings.email_enabled && !settings.email_password_configured)}
                              disabled={!settings.email_enabled}
                              value={settings.email_password}
                              placeholder={settings.email_password_configured ? 'Đã cấu hình (để trống để giữ nguyên)' : 'Nhập mật khẩu ứng dụng'}
                              onChange={(event) => setSettings({ ...settings, email_password: event.target.value })}
                              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                          </label>
                          <label className="text-sm font-medium text-slate-700">
                            Email nhận
                            <input
                              type="email"
                              required={Boolean(settings.email_enabled)}
                              disabled={!settings.email_enabled}
                              value={settings.email_to}
                              onChange={(event) => setSettings({ ...settings, email_to: event.target.value })}
                              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                          </label>
                        </div>
                      </section>

                      <section className="border-t border-slate-100 pt-6">
                        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-700">Các trạng thái phòng</h3>
                        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {ROOM_STATES.map(({ name, description }) => (
                            <div key={name} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                              <p className="text-sm font-semibold text-slate-800">{name}</p>
                              <p className="mt-1 text-xs leading-relaxed text-slate-500">{description}</p>
                            </div>
                          ))}
                        </div>
                        <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-700">Mô tả chuyển trạng thái</h3>
                        <p className="mb-4 text-xs text-slate-500">Mô tả giúp nhận biết sự kiện; có thể chỉnh nội dung thông báo gửi đi bên dưới.</p>
                        <div className="grid gap-4 sm:grid-cols-2">
                          {Object.entries(settings.state_transitions || {}).map(([transition, message]) => (
                            <div key={transition} className="rounded-lg border border-slate-200 p-3">
                              <label className="block text-sm font-semibold text-slate-700" htmlFor={`transition-${encodeURIComponent(transition)}`}>
                                {transition.replace('-', ' → ')}
                              </label>
                              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                {STATE_TRANSITION_DESCRIPTIONS[transition] || 'Thay đổi tín hiệu làm phòng chuyển sang trạng thái mới.'}
                              </p>
                              <label className="mt-3 block text-xs font-medium text-slate-600" htmlFor={`transition-${encodeURIComponent(transition)}`}>
                                Nội dung thông báo
                              </label>
                              <textarea
                                id={`transition-${encodeURIComponent(transition)}`}
                                rows="2"
                                maxLength="500"
                                value={message}
                                onChange={(event) => setSettings({
                                  ...settings,
                                  state_transitions: {
                                    ...settings.state_transitions,
                                    [transition]: event.target.value,
                                  },
                                })}
                                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                              />
                            </div>
                          ))}
                        </div>
                      </section>

                      <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5">
                        <button
                          type="button"
                          onClick={handleTestTelegram}
                          disabled={testingTelegram || !settings.telegram_token_configured}
                          className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {testingTelegram ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                          Kiểm tra Telegram đã lưu
                        </button>
                        <button
                          type="submit"
                          disabled={savingSettings || !settingsLoaded || settingsLoading}
                          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                          {savingSettings ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                          Lưu cấu hình
                        </button>
                      </div>
                    </fieldset>
                  </form>
          </div>
    )}
  </>
);

export default GeneralSettingsPanel;
