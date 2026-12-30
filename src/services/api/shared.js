import { apiBase } from '../../config/runtime';

export const API_BASE = apiBase;
export const AUTH_BASE = API_BASE.replace(/\\/api\\/?$/, '') + '/api/auth';
export const CSRF_HEADERS = {
  'Content-Type': 'application/json',
  'X-CSRF-Protection': '1',
};

const ERROR_TRANSLATIONS = [
  [/\\bunauthorized\\b|\\bunauthenticated\\b|\\btoken expired\\b/i, 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'],
  [/\\bforbidden\\b|\\baccess denied\\b/i, 'Bạn không có quyền thực hiện thao tác này.'],
  [/\\bnetwork error\\b|\\bfailed to fetch\\b|\\bnetwork request failed\\b/i, 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.'],
  [/\\btimeout\\b|\\btimed out\\b/i, 'Máy chủ phản hồi quá lâu. Vui lòng thử lại.'],
  [/\\binvalid credentials\\b|\\bwrong password\\b|\\bincorrect password\\b/i, 'Tên đăng nhập hoặc mật khẩu không chính xác.'],
  [/\\buser not found\\b/i, 'Không tìm thấy tài khoản người dùng.'],
  [/\\baccount disabled\\b|\\buser disabled\\b/i, 'Tài khoản đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên.'],
  [/\\bvalidation failed\\b|\\binvalid input\\b|\\bbad request\\b/i, 'Thông tin gửi lên không hợp lệ. Vui lòng kiểm tra lại.'],
  [/\\bnot found\\b/i, 'Không tìm thấy dữ liệu được yêu cầu.'],
  [/\\binternal server error\\b|\\bserver error\\b/i, 'Máy chủ đang gặp sự cố. Vui lòng thử lại sau.'],
  [/\\bservice unavailable\\b/i, 'Dịch vụ hiện không khả dụng. Vui lòng thử lại sau.'],
];

export function toVietnameseErrorMessage(error, fallback = 'Đã xảy ra lỗi. Vui lòng thử lại.') {
  const rawMessage = typeof error === 'string' ? error : error?.message;
  if (!rawMessage) return fallback;
  const message = String(rawMessage).trim();
  if (!message) return fallback;

  // Keep messages that are already written in Vietnamese.
  if (/[À-ỹ]/.test(message)) return message;

  for (const [pattern, translation] of ERROR_TRANSLATIONS) {
    if (pattern.test(message)) return translation;
  }

  const statusMatch = message.match(/\\bHTTP\\s*(\\d{3})\\b/i);
  if (statusMatch) {
    const status = Number(statusMatch[1]);
    if (status === 400) return 'Yêu cầu không hợp lệ. Vui lòng kiểm tra lại thông tin.';
    if (status === 401) return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
    if (status === 403) return 'Bạn không có quyền thực hiện thao tác này.';
    if (status === 404) return 'Không tìm thấy dữ liệu hoặc API được yêu cầu.';
    if (status === 408 || status === 504) return 'Yêu cầu đã hết thời gian chờ. Vui lòng thử lại.';
    if (status >= 500) return 'Máy chủ đang gặp sự cố. Vui lòng thử lại sau.';
  }

  // Do not expose raw English backend/runtime messages to end users.
  return fallback;
}

export async function readJsonResponse(response, fallbackMessage) {
  let result;
  try {
    result = await response.json();
  } catch (error) {
    throw new Error(toVietnameseErrorMessage(error, fallbackMessage));
  }
  if (!response.ok) {
    throw new Error(toVietnameseErrorMessage(result?.error, fallbackMessage));
  }
  return result;
}
