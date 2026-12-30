import { apiBase } from '../../config/runtime';

export const API_BASE = apiBase;
export const AUTH_BASE = API_BASE.replace(/\/api\/?$/, '') + '/api/auth';
export const CSRF_HEADERS = {
  'Content-Type': 'application/json',
  'X-CSRF-Protection': '1',
};

export async function readJsonResponse(response, fallbackMessage) {
  let result;
  try { result = await response.json(); }
  catch (error) {
    throw new Error(fallbackMessage + ' (HTTP ' + response.status + ': invalid JSON)', { cause: error });
  }
  if (!response.ok) {
    const message = result?.error || (fallbackMessage + ' (HTTP ' + response.status + ')');
    if (/user can only control sub relay when main relay is on/i.test(message)) {
      throw new Error('Bạn phải nhận phòng trước khi thực hiện thao tác này.');
    }
    throw new Error(message);
  }
  return result;
}
