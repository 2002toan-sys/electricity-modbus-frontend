const ERROR_TRANSLATIONS = [
  [/^unauthorized$/i, 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'],
  [/^forbidden$/i, 'Bạn không có quyền thực hiện thao tác này.'],
  [/failed to fetch|networkerror|network request failed/i, 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng và thử lại.'],
  [/timeout|timed out/i, 'Máy chủ phản hồi quá lâu. Vui lòng thử lại.'],
  [/plc offline|plc.*offline/i, 'PLC hiện không kết nối. Vui lòng kiểm tra kết nối PLC.'],
  [/invalid credentials|invalid username or password|incorrect password|wrong password/i, 'Tên đăng nhập hoặc mật khẩu không chính xác.'],
  [/user not found/i, 'Không tìm thấy tài khoản người dùng.'],
  [/already exists|duplicate/i, 'Dữ liệu đã tồn tại. Vui lòng kiểm tra lại.'],
  [/validation failed|invalid input|bad request/i, 'Thông tin gửi lên không hợp lệ. Vui lòng kiểm tra lại.'],
  [/internal server error|internal error/i, 'Máy chủ gặp lỗi. Vui lòng thử lại sau.'],
  [/service unavailable|server unavailable/i, 'Dịch vụ hiện không khả dụng. Vui lòng thử lại sau.'],
  [/failed to control main relay|failed to control sub relay/i, 'Không thể điều khiển relay. Vui lòng kiểm tra kết nối và thử lại.'],
  [/failed to fetch rooms|failed to fetch history/i, 'Không thể tải dữ liệu. Vui lòng thử lại.'],
  [/failed to (save|update|clear|fetch) notification/i, 'Không thể xử lý thông báo. Vui lòng thử lại.'],
];

export function translateErrorMessage(error, fallback = 'Đã xảy ra lỗi. Vui lòng thử lại.') {
  const message = typeof error === 'string' ? error : error?.message;
  if (!message || typeof message !== 'string') return fallback;

  const normalized = message.trim();
  if (!normalized) return fallback;

  // Keep messages that are already written in Vietnamese.
  if (/[À-ỹ]/.test(normalized)) return normalized;

  const translation = ERROR_TRANSLATIONS.find(([pattern]) => pattern.test(normalized));
  if (translation) return translation[1];

  // Never expose an untranslated English/server implementation message in the UI.
  return fallback;
}
