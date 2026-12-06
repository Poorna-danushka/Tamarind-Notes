import { afterEach, describe, expect, it, jest } from '@jest/globals';
import * as SecureStore from 'expo-secure-store';
import { restoreSession } from '../src/features/auth/services/restoreSession';

jest.mock('expo-secure-store', () => ({
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'AfterFirstUnlockThisDeviceOnly',
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe('restoreSession', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it('returns no profile and makes no request when there is no saved session', async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(null);
    const fetchMock = jest.spyOn(globalThis, 'fetch');

    await expect(restoreSession()).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('uses a saved access token to verify and restore the user profile', async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify({
      accessToken: 'saved-access-token',
      refreshToken: 'saved-refresh-token',
    }));
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 1,
        username: 'emilys',
        firstName: 'Emily',
        lastName: 'Johnson',
        email: 'emily@example.com',
      }),
    } as Response);

    await expect(restoreSession()).resolves.toEqual({
      id: 1,
      username: 'emilys',
      firstName: 'Emily',
      lastName: 'Johnson',
      email: 'emily@example.com',
    });
    expect(fetchMock).toHaveBeenCalledWith('https://dummyjson.com/auth/me', expect.objectContaining({
      method: 'GET',
      headers: { Authorization: 'Bearer saved-access-token' },
    }));
  });

  it('preserves the saved session when verification fails because the network is unavailable', async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify({
      accessToken: 'saved-access-token',
      refreshToken: 'saved-refresh-token',
    }));
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    await expect(restoreSession()).rejects.toMatchObject({
      code: 'network',
    });
    expect(SecureStore.deleteItemAsync).not.toHaveBeenCalled();
  });
});
