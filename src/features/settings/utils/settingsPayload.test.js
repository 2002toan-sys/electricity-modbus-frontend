import { describe, expect, test } from 'vitest';
import {
  buildPlcPayload,
  buildRoomPayload,
  buildSystemSettingsPayload,
} from './settingsPayload';

describe('buildRoomPayload', () => {
  test('normalizes numeric room and PLC mapping fields without changing their values', () => {
    expect(buildRoomPayload({
      room_number: '201',
      floor: '2',
      y_main_coil: '501',
      y_sub_coil: '509',
      x_input: '10',
      y_output_main: '20',
      y_output_sub: '21',
      is_active: '1',
      show_in_ui: '0',
    })).toEqual({
      room_number: '201',
      floor: 2,
      y_main_coil: 501,
      y_sub_coil: 509,
      x_input: 10,
      y_output_main: 20,
      y_output_sub: 21,
      is_active: 1,
      show_in_ui: 0,
    });
  });
});

describe('buildPlcPayload', () => {
  test('normalizes numeric PLC connection and register fields', () => {
    expect(buildPlcPayload({
      floor: '2',
      ip: '192.168.10.10',
      port: '502',
      slave_id: '1',
      timeout: '1000',
      start_address: '0',
      register_count: '16',
    })).toEqual({
      floor: 2,
      ip: '192.168.10.10',
      port: 502,
      slave_id: 1,
      timeout: 1000,
      start_address: 0,
      register_count: 16,
    });
  });
});

describe('buildSystemSettingsPayload', () => {
  test('normalizes settings and omits blank secrets so saved credentials are preserved', () => {
    const payload = buildSystemSettingsPayload({
      port: '3000',
      polling_interval: '500',
      http_keep_alive_timeout: '5000',
      cors_origins: ' https://hotel.example \n\nhttps://admin.example ',
      rate_limit_window_ms: '60000',
      rate_limit_max_requests: '100',
      reconnect_initial_delay: '1000',
      reconnect_max_delay: '30000',
      reconnect_backoff_multiplier: '2',
      interlock_enabled: 1,
      write_relay_enabled: 1,
      auto_restore_relays: 0,
      telegram_enabled: true,
      telegram_chat_id: 'chat-id',
      telegram_bot_token: '   ',
      email_enabled: false,
      email_service: 'smtp',
      email_user: 'hotel@example.com',
      email_to: 'admin@example.com',
      email_password: '',
      state_transitions: { '000': ['010'] },
    });

    expect(payload).toMatchObject({
      port: 3000,
      polling_interval: 500,
      cors_origins: ['https://hotel.example', 'https://admin.example'],
      interlock_enabled: true,
      write_relay_enabled: true,
      auto_restore_relays: false,
      telegram_enabled: true,
      state_transitions: { '000': ['010'] },
    });
    expect(payload).not.toHaveProperty('telegram_bot_token');
    expect(payload).not.toHaveProperty('email_password');
  });

  test('includes trimmed secrets only when the operator enters replacements', () => {
    const payload = buildSystemSettingsPayload({
      port: 3000,
      polling_interval: 500,
      http_keep_alive_timeout: 5000,
      cors_origins: '',
      rate_limit_window_ms: 60000,
      rate_limit_max_requests: 100,
      reconnect_initial_delay: 1000,
      reconnect_max_delay: 30000,
      reconnect_backoff_multiplier: 2,
      interlock_enabled: true,
      write_relay_enabled: true,
      auto_restore_relays: false,
      telegram_enabled: true,
      telegram_chat_id: 'chat-id',
      telegram_bot_token: ' new-bot-token ',
      email_enabled: true,
      email_service: 'smtp',
      email_user: 'hotel@example.com',
      email_to: 'admin@example.com',
      email_password: ' new-password ',
      state_transitions: {},
    });

    expect(payload.telegram_bot_token).toBe('new-bot-token');
    expect(payload.email_password).toBe('new-password');
  });
});
