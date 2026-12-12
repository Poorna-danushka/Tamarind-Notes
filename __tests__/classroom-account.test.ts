import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import Constants from 'expo-constants';
import { loginWithAuthApi } from '../src/features/auth/services/authService';

jest.mock('expo-constants', () => ({ expoConfig: { extra: {} } }));
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  digestStringAsync: async (_algorithm: string, text: string) =>
    jest.requireActual<{ hash: (algorithm: string, value: string) => string }>('node:crypto').hash('sha256', text),
}));

const buildConfig = jest.requireActual<(input: { config: object }) => { extra: Record<string, unknown> }>('../app.config.js');
const originalEnv = process.env;
beforeEach(() => {
  process.env = { ...originalEnv, CLOVELEAF_CLASSROOM_USERNAME: 'fixture-user', CLOVELEAF_CLASSROOM_PASSWORD: ' example only ' };
  Constants.expoConfig!.extra = buildConfig({ config: {} }).extra;
});
afterEach(() => { process.env = originalEnv; jest.restoreAllMocks(); });

test('config publishes only digests and rejects an incomplete pair', () => {
  const serialised = JSON.stringify(Constants.expoConfig?.extra);
  expect(serialised).not.toContain('fixture-user');
  expect(serialised).not.toContain('example only');
  process.env.CLOVELEAF_CLASSROOM_PASSWORD = '';
  expect(() => buildConfig({ config: {} })).toThrow('Set both');
  process.env.CLOVELEAF_CLASSROOM_USERNAME = '';
  expect(buildConfig({ config: {} }).extra).toEqual({});
});

test('a wrong password for the configured username is rejected locally', async () => {
  const fetch = jest.spyOn(globalThis, 'fetch');
  await expect(loginWithAuthApi(' Fixture-User ', 'example only')).rejects.toMatchObject({ code: 'invalid-credentials' });
  expect(fetch).not.toHaveBeenCalled();
});

test('a local match still requires a valid server session', async () => {
  const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue({ status: 401, ok: false } as Response);
  await expect(loginWithAuthApi('fixture-user', ' example only ')).rejects.toMatchObject({ code: 'invalid-credentials' });
  expect(fetch).toHaveBeenCalledTimes(1);
});

test('another account never reaches the server', async () => {
  const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue({ status: 401, ok: false } as Response);
  await expect(loginWithAuthApi('another-fixture', 'another input')).rejects.toMatchObject({ code: 'invalid-credentials' });
  expect(fetch).not.toHaveBeenCalled();
});


test('a missing classroom reference fails closed and does not send credentials', async () => {
  Constants.expoConfig!.extra = {};
  const request = jest.spyOn(globalThis, 'fetch');
  await expect(loginWithAuthApi('any-account', 'any input')).rejects.toThrow('missing');
  expect(request).not.toHaveBeenCalled();
});
