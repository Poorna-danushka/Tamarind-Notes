import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { createAccount, RegistrationServiceError } from '../src/features/auth/services/registrationService';

const registerPathBeforeTests = process.env.EXPO_PUBLIC_AUTH_REGISTER_PATH;

describe('createAccount', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    if (registerPathBeforeTests === undefined) delete process.env.EXPO_PUBLIC_AUTH_REGISTER_PATH;
    else process.env.EXPO_PUBLIC_AUTH_REGISTER_PATH = registerPathBeforeTests;
  });

  it('uses the configured simulated account endpoint and identifies its non-persistent result', async () => {
    process.env.EXPO_PUBLIC_AUTH_REGISTER_PATH = '/users/add';
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 201 } as Response);

    await expect(createAccount({
      name: 'Ada Lovelace', username: 'ada_lovelace', email: 'ada@example.com', password: 'Cooking123',
    })).resolves.toBe('simulated');
    expect(fetchMock).toHaveBeenCalledWith('https://dummyjson.com/users/add', expect.objectContaining({ method: 'POST' }));
  });

  it('keeps registration unavailable when its endpoint is not configured', async () => {
    delete process.env.EXPO_PUBLIC_AUTH_REGISTER_PATH;
    const request = jest.spyOn(globalThis, 'fetch');
    await expect(createAccount({
      name: 'Sample Cook', username: 'test_cook', email: 'sample@example.com', password: 'test-only-value',
    })).rejects.toMatchObject({ code: 'unavailable' });
    expect(request).not.toHaveBeenCalled();
  });

  it('posts normalized fields to the configured HTTPS account endpoint', async () => {
    process.env.EXPO_PUBLIC_AUTH_REGISTER_PATH = '/auth/register';
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 201 } as Response);

    await createAccount({
      name: '  Ada Lovelace Byron ',
      username: 'ada_lovelace',
      email: ' ada@example.com ',
      password: 'Cooking123',
    });

    expect(fetchMock).toHaveBeenCalledWith('https://dummyjson.com/auth/register', expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'Ada',
        lastName: 'Lovelace Byron',
        username: 'ada_lovelace',
        email: 'ada@example.com',
        password: 'Cooking123',
      }),
    }));
  });

  it('rejects absolute or malformed registration paths', async () => {
    process.env.EXPO_PUBLIC_AUTH_REGISTER_PATH = 'http://example.com/register';

    await expect(createAccount({
      name: 'Ada Lovelace', username: 'ada_lovelace', email: 'ada@example.com', password: 'Cooking123',
    })).rejects.toBeInstanceOf(RegistrationServiceError);
  });

  it('reports a rejected account request without exposing response details', async () => {
    process.env.EXPO_PUBLIC_AUTH_REGISTER_PATH = '/auth/register';
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 500 } as Response);

    await expect(createAccount({
      name: 'Ada Lovelace', username: 'ada_lovelace', email: 'ada@example.com', password: 'Cooking123',
    })).rejects.toMatchObject({ code: 'service' });
  });
});
