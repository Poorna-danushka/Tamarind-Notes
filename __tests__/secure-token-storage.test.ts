import { afterEach, describe, expect, it, jest } from '@jest/globals';
import * as SecureStore from 'expo-secure-store';
import { clearAuthTokens, readAuthTokens, saveAuthTokens } from '../src/features/auth/services/secureTokenStorage';

jest.mock('expo-secure-store', () => ({
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'AfterFirstUnlockThisDeviceOnly',
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe('secureTokenStorage', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('writes both session tokens as one SecureStore value', async () => {
    jest.mocked(SecureStore.setItemAsync).mockResolvedValue(undefined);
    const tokens = { accessToken: 'access-token', refreshToken: 'refresh-token' };

    await saveAuthTokens(tokens);

    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      'tamarind-notes.auth.tokens.v1',
      JSON.stringify(tokens),
      { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY },
    );
  });

  it('returns null when no token value is stored', async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(null);
    await expect(readAuthTokens()).resolves.toBeNull();
  });

  it('deletes the token key through SecureStore', async () => {
    jest.mocked(SecureStore.deleteItemAsync).mockResolvedValue(undefined);
    await clearAuthTokens();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('tamarind-notes.auth.tokens.v1');
  });
});
