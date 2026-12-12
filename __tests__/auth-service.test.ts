import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { getAuthenticatedUser, loginWithAuthApi } from '../src/features/auth/services/authService';

jest.mock('../src/config/classroomAccount', () => ({
  matchesConfiguredAccount: async (name: string) => name.trim().toLowerCase() === 'test_user',
  isConfiguredUsername: async (name: string) => name === 'test_user',
}));

describe('loginWithAuthApi', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('posts credentials and returns a normalized user profile', async () => {
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        id: 1,
        username: 'test_user',
        firstName: 'Test',
        lastName: 'Cook',
        email: 'test@example.com',
        image: 'https://example.com/test-avatar.png',
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      }),
    } as Response);

    const result = await loginWithAuthApi(' test_user ', 'not-a-real-password');

    expect(fetchMock).toHaveBeenCalledWith('https://dummyjson.com/auth/login', expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'test_user', password: 'not-a-real-password' }),
    }));
    expect(result).toEqual({
      profile: {
        id: 1,
        username: 'test_user',
        firstName: 'Test',
        lastName: 'Cook',
        email: 'test@example.com',
        image: 'https://example.com/test-avatar.png',
      },
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });
  });

  it('classifies rejected credentials', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 400 } as Response);

    await expect(loginWithAuthApi('unknown', 'wrong')).rejects.toMatchObject({
      code: 'invalid-credentials',
    });
  });

  it('classifies network failures', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    await expect(loginWithAuthApi('test_user', 'not-a-real-password')).rejects.toMatchObject({ code: 'network' });
  });

  it('loads and normalizes the current user using a bearer token', async () => {
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 1,
        username: 'test_user',
        firstName: 'Test',
        lastName: 'Cook',
        email: 'test@example.com',
      }),
    } as Response);

    await expect(getAuthenticatedUser('access-token')).resolves.toEqual({
      id: 1,
      username: 'test_user',
      firstName: 'Test',
      lastName: 'Cook',
      email: 'test@example.com',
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
