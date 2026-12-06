import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { createSimulatedAccount } from '../src/features/auth/services/registrationService';

describe('createSimulatedAccount', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('posts normalized registration fields to the simulated users endpoint', async () => {
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true } as Response);

    await createSimulatedAccount({
      name: '  Ada Lovelace Byron ',
      username: 'ada_lovelace',
      email: ' ada@example.com ',
      password: 'Cooking123',
    });

    expect(fetchMock).toHaveBeenCalledWith('https://dummyjson.com/users/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'Ada',
        lastName: 'Lovelace Byron',
        username: 'ada_lovelace',
        email: 'ada@example.com',
        password: 'Cooking123',
      }),
    });
  });

  it('rejects a non-success response', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false } as Response);

    await expect(createSimulatedAccount({
      name: 'Ada Lovelace',
      username: 'ada_lovelace',
      email: 'ada@example.com',
      password: 'Cooking123',
    })).rejects.toThrow('The registration request was not accepted. Please try again.');
  });
});
