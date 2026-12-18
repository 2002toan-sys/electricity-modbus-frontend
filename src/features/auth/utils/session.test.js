import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getSavedUser } from './session';

describe('getSavedUser', () => {
  let storage;
  let logger;

  beforeEach(() => {
    storage = {
      getItem: vi.fn(),
      removeItem: vi.fn(),
    };
    logger = { error: vi.fn() };
  });

  it('returns the cached user when valid JSON is stored', () => {
    storage.getItem.mockReturnValue('{"username":"reception","role":"staff"}');
    expect(getSavedUser(storage, logger)).toEqual({
      username: 'reception',
      role: 'staff',
    });
    expect(storage.removeItem).not.toHaveBeenCalled();
  });

  it('returns null when no cached user exists', () => {
    storage.getItem.mockReturnValue(null);
    expect(getSavedUser(storage, logger)).toBeNull();
  });

  it('clears malformed cached data and returns null', () => {
    storage.getItem.mockReturnValue('{invalid');
    expect(getSavedUser(storage, logger)).toBeNull();
    expect(storage.removeItem).toHaveBeenCalledWith('user');
    expect(logger.error).toHaveBeenCalled();
  });
});
