/**
 * Read the cached user snapshot used to render the authentication shell.
 * The backend remains the source of truth; this value is only a startup hint.
 */
export function getSavedUser(storage = window.localStorage, logger = console) {
  try {
    const savedUser = storage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  } catch (error) {
    logger.error('Unable to read saved user:', error);
    storage.removeItem('user');
    return null;
  }
}
