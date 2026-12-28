import { apiBase } from '../../config/runtime';

export const API_BASE = apiBase;
export const AUTH_BASE = API_BASE.replace(/\/api\/?$/, '') + '/api/auth';
export const CSRF_HEADERS = {
  'Content-Type': 'application/json',
  'X-CSRF-Protection': '1',
};

import { translateErrorMessage } from '../../utils/translateErrorMessage';

import { translateErrorMessage } from '../../utils/translateErrorMessage';

export async function readJsonResponse(response, fallbackMessage) {
  let result;
  try { result = await response.json(); }
  catch (error) {
    throw new Error(fallbackMessage + ' (HTTP ' + response.status + ': invalid JSON)', { cause: error });
  }
  if (!response.ok) throw new Error(translateErrorMessage(result?.error, fallbackMessage + ' (HTTP ' + response.status + ')'));
  return result;
}
