export function buildRoomPayload(form) {
  return {
    ...form,
    floor: Number(form.floor),
    y_main_coil: Number(form.y_main_coil),
    y_sub_coil: Number(form.y_sub_coil),
    x_input: Number(form.x_input),
    y_output_main: Number(form.y_output_main),
    y_output_sub: Number(form.y_output_sub),
    is_active: Number(form.is_active),
    show_in_ui: Number(form.show_in_ui),
  };
}

export function buildPlcPayload(plcForm) {
  return {
    ...plcForm,
    floor: Number(plcForm.floor),
    port: Number(plcForm.port),
    slave_id: Number(plcForm.slave_id),
    timeout: Number(plcForm.timeout),
    start_address: Number(plcForm.start_address),
    register_count: Number(plcForm.register_count),
  };
}

export function buildSystemSettingsPayload(settings) {
  const payload = {
    port: Number(settings.port),
    polling_interval: Number(settings.polling_interval),
    http_keep_alive_timeout: Number(settings.http_keep_alive_timeout),
    cors_origins: settings.cors_origins.split(/\r?\n/).map((origin) => origin.trim()).filter(Boolean),
    rate_limit_window_ms: Number(settings.rate_limit_window_ms),
    rate_limit_max_requests: Number(settings.rate_limit_max_requests),
    reconnect_initial_delay: Number(settings.reconnect_initial_delay),
    reconnect_max_delay: Number(settings.reconnect_max_delay),
    reconnect_backoff_multiplier: Number(settings.reconnect_backoff_multiplier),
    interlock_enabled: Boolean(settings.interlock_enabled),
    write_relay_enabled: Boolean(settings.write_relay_enabled),
    auto_restore_relays: Boolean(settings.auto_restore_relays),
    telegram_enabled: Boolean(settings.telegram_enabled),
    telegram_chat_id: settings.telegram_chat_id,
    email_enabled: Boolean(settings.email_enabled),
    email_service: settings.email_service,
    email_user: settings.email_user,
    email_to: settings.email_to,
    state_transitions: settings.state_transitions,
  };

  if (settings.telegram_bot_token.trim()) {
    payload.telegram_bot_token = settings.telegram_bot_token.trim();
  }
  if (settings.email_password.trim()) {
    payload.email_password = settings.email_password.trim();
  }

  return payload;
}
