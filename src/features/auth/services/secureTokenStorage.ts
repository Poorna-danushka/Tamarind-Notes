import * as SecureStore from 'expo-secure-store';
import type { AuthSession } from '../types';

const TOKEN_KEY = 'tamarind-notes.auth.tokens.v1';

export type AuthTokens = Pick<AuthSession, 'accessToken' | 'refreshToken'>;

function isAuthTokens(value: unknown): value is AuthTokens {
  if (typeof value !== 'object' || value === null) return false;
  const tokens = value as Record<string, unknown>;
  return typeof tokens.accessToken === 'string' && typeof tokens.refreshToken === 'string';
}

export async function saveAuthTokens(tokens: AuthTokens): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, JSON.stringify(tokens), {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  });
}

export async function readAuthTokens(): Promise<AuthTokens | null> {
  const serializedTokens = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!serializedTokens) return null;

  try {
    const tokens: unknown = JSON.parse(serializedTokens);
    return isAuthTokens(tokens) ? tokens : null;
  } catch {
    return null;
  }
}

export async function clearAuthTokens(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
