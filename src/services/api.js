import { createAuthApi } from './api/authApi';
import { createMonitorApi } from './api/monitorApi';
import { createRelayApi } from './api/relayApi';
import { createNotificationsApi } from './api/notificationsApi';
import { createConfigurationApi } from './api/configurationApi';

// Compose domain APIs through explicit dependencies instead of relying on method-bound this.
const authApi = createAuthApi();
const configurationApi = createConfigurationApi(authApi);
const api = {
  ...authApi,
  ...configurationApi,
  ...createMonitorApi({ ...authApi, requestRoomConfig: configurationApi.requestRoomConfig }),
  ...createRelayApi({ ...authApi, requestRoomConfig: configurationApi.requestRoomConfig }),
  ...createNotificationsApi(authApi),
};

export default api;
