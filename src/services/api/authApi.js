import { AUTH_BASE, CSRF_HEADERS } from './shared';

let refreshRequest = null;

export function createAuthApi() {
  let accessToken = null;

  const getAccessToken = () => accessToken;
  const setAccessToken = (token) => { accessToken = token; };
  const clearAccessToken = () => { accessToken = null; };
  const getHeaders = () => ({
    'Content-Type': 'application/json',
    ...(accessToken ? { Authorization: 'Bearer ' + accessToken } : {}),
  });
  const handleAuthError = () => {
    clearAccessToken();
    localStorage.removeItem('user');
    window.location.reload();
  };
  const getAccessTokenExpirationTime = () => {
    const encodedPayload = accessToken?.split('.')[1];
    if (!encodedPayload) return null;
    try {
      const base64 = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(window.atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')));
      return Number.isInteger(payload.exp) ? payload.exp * 1000 : null;
    } catch { return null; }
  };

  const refreshSession = async () => {
    if (refreshRequest) return refreshRequest;
    refreshRequest = (async () => {
      try {
        const response = await fetch(AUTH_BASE + '/refresh', {
          method: 'POST', headers: CSRF_HEADERS, credentials: 'include',
        });
        if (response.status === 401) { clearAccessToken(); return null; }
        const result = await response.json();
        if (!response.ok || !result.accessToken || !result.user?.username) {
          throw new Error(result.error || 'Không thể khôi phục phiên đăng nhập.');
        }
        setAccessToken(result.accessToken);
        return result;
      } finally { refreshRequest = null; }
    })();
    return refreshRequest;
  };

  return {
    getAccessToken,
    setAccessToken,
    clearAccessToken,
    getHeaders,
    handleAuthError,
    getAccessTokenExpirationTime,
    refreshSession,
    async logout() {
      try {
        await fetch(AUTH_BASE + '/logout', {
          method: 'POST',
          headers: { ...getHeaders(), 'X-CSRF-Protection': '1' },
          credentials: 'include',
        });
      } catch (error) { console.error('Logout error:', error); }
      finally { clearAccessToken(); }
    },
    async verifyToken() {
      const expiresAt = getAccessTokenExpirationTime();
      if (expiresAt && expiresAt - Date.now() <= 2 * 60 * 1000) {
        const session = await refreshSession();
        if (!session) return { authenticated: false };
      }
      let response = await fetch(AUTH_BASE + '/me', { headers: getHeaders(), credentials: 'include' });
      if (response.status === 401) {
        const session = await refreshSession();
        if (!session) return { authenticated: false };
        response = await fetch(AUTH_BASE + '/me', { headers: getHeaders(), credentials: 'include' });
        if (response.status === 401) return { authenticated: false };
      }
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('Backend trả về phản hồi không hợp lệ (HTTP ' + response.status + ').');
      }
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || ('Không thể xác thực token (HTTP ' + response.status + ').'));
      if (!result.user?.username || !result.user?.role) throw new Error('Backend trả về thông tin người dùng không hợp lệ.');
      return { authenticated: true, user: result.user };
    },
    async recordActivity() {
      const expiresAt = getAccessTokenExpirationTime();
      if (expiresAt && expiresAt - Date.now() > 2 * 60 * 1000) return true;
      return Boolean(await refreshSession());
    },
    async logoutAll() {
      try {
        await fetch(AUTH_BASE + '/logout-all', {
          method: 'POST',
          headers: { ...getHeaders(), 'X-CSRF-Protection': '1' },
          credentials: 'include',
        });
      } finally { clearAccessToken(); }
    },
  };
}
