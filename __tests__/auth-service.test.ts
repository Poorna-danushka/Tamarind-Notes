import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { AuthServiceError, getAuthenticatedUser, loginWithDummyJson } from '../src/features/auth/services/authService';

describe('loginWithDummyJson', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('posts credentials and returns a normalized user profile', async () => {
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        id: 1,
        username: 'emilys',
        firstName: 'Emily',
        lastName: 'Johnson',
        email: 'emily@example.com',
        image: 'https://example.com/emily.png',
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      }),
    } as Response);

    const result = await loginWithDummyJson(' emilys ', 'emilyspass');

    expect(fetchMock).toHaveBeenCalledWith('https://dummyjson.com/auth/login', expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'emilys', password: 'emilyspass' }),
    }));
    expect(result).toEqual({
      profile: {
        id: 1,
        username: 'emilys',
        firstName: 'Emily',
        lastName: 'Johnson',
        email: 'emily@example.com',
        image: 'https://example.com/emily.png',
      },
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });
  });

  it('classifies rejected credentials', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 400 } as Response);

    await expect(loginWithDummyJson('unknown', 'wrong')).rejects.toMatchObject({
      code: 'invalid-credentials',
    });
  });

  it('classifies network failures', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    await expect(loginWithDummyJson('emilys', 'emilyspass')).rejects.toBeInstanceOf(AuthServiceError);
  });

  it('loads and normalizes the current user using a bearer token', async () => {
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

    await expect(getAuthenticatedUser('access-token')).resolves.toEqual({
      id: 1,
      username: 'emilys',
      firstName: 'Emily',
      lastName: 'Johnson',
      email: 'emily@example.com',
    });
    expect(fetchMock).toHaveBeenCalledWith('https://dummyjson.com/auth/me', expect.objectContaining({
      method: 'GET',
      headers: { Authorization: 'Bearer access-token' },
    }));
  });

  it('classifies an unauthorized saved token as expired', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 401 } as Response);

    await expect(getAuthenticatedUser('expired-token')).rejects.toMatchObject({ code: 'expired-session' });
  });
});
