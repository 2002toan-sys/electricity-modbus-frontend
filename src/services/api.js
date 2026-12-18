import { createAuthApi } from './api/authApi';
import { createMonitorApi } from './api/monitorApi';
import { createRelayApi } from './api/relayApi';
import { createNotificationsApi } from './api/notificationsApi';
import { createConfigurationApi } from './api/configurationApi';

// Backward-compatible singleton facade; domain methods retain the existing this-based API.
const api = {
  _accessToken: null,
  ...createAuthApi(),
  ...createMonitorApi(),
  ...createRelayApi(),
  ...createNotificationsApi(),
  ...createConfigurationApi(),
};

export default api;
