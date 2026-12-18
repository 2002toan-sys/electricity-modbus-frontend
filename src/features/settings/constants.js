const EMPTY_ROOM = {
  room_number: '',
  floor: '',
  y_main_coil: '',
  y_sub_coil: '',
  x_input: '',
  y_output_main: '',
  y_output_sub: '',
  description: '',
  is_active: 1,
  show_in_ui: 1,
};

const FIELD_CONFIG = [
  { name: 'floor', label: 'Tầng', min: 1, max: 99 },
  { name: 'y_main_coil', label: 'Y Main (coil)', min: 0, max: 65535 },
  { name: 'y_sub_coil', label: 'Y Sub (coil)', min: 0, max: 65535 },
  { name: 'x_input', label: 'X Input (bit)', min: 0, max: 15 },
  { name: 'y_output_main', label: 'Y Output Main (bit)', min: 0, max: 15 },
  { name: 'y_output_sub', label: 'Y Output Sub (bit)', min: 0, max: 15 },
];

const PLC_FIELDS = [
  { name: 'ip', label: 'Địa chỉ IP', type: 'text' },
  { name: 'port', label: 'Cổng kết nối', type: 'number', min: 1, max: 65535 },
  { name: 'slave_id', label: 'Mã thiết bị (Slave ID)', type: 'number', min: 1, max: 247 },
  { name: 'timeout', label: 'Thời gian chờ (ms)', type: 'number', min: 100, max: 60000 },
  { name: 'start_address', label: 'Địa chỉ bắt đầu', type: 'number', min: 0, max: 65535 },
  { name: 'register_count', label: 'Số thanh ghi', type: 'number', min: 1, max: 125 },
];

const EMPTY_PLC = {
  floor: '',
  ip: '',
  port: 502,
  slave_id: 1,
  timeout: 3000,
  start_address: 100,
  register_count: 2,
};

const EMPTY_SETTINGS = {
  port: '',
  polling_interval: '',
  interlock_enabled: false,
  write_relay_enabled: false,
  auto_restore_relays: false,
  http_keep_alive_timeout: '',
  cors_origins: '',
  rate_limit_window_ms: '',
  rate_limit_max_requests: '',
  reconnect_initial_delay: '',
  reconnect_max_delay: '',
  reconnect_backoff_multiplier: '',
  telegram_enabled: false,
  telegram_bot_token: '',
  telegram_token_configured: false,
  telegram_chat_id: '',
  email_enabled: false,
  email_service: '',
  email_user: '',
  email_password: '',
  email_password_configured: false,
  email_to: '',
  state_transitions: {},
};

export { EMPTY_ROOM, FIELD_CONFIG, PLC_FIELDS, EMPTY_PLC, EMPTY_SETTINGS };
