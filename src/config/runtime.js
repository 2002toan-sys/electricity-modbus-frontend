const configuredApiBase = import.meta.env.REACT_APP_API_BASE?.trim();
const configuredSocketUrl = import.meta.env.REACT_APP_SOCKET_URL?.trim();

export const apiBase = configuredApiBase || '/api';
export const socketUrl = configuredSocketUrl || window.location.origin;
