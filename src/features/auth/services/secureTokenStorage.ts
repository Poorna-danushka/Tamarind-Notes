import * as SecureStore from 'expo-secure-store';
import type { AuthSession, UserProfile } from '../types';

const SESSION_KEY = 'tamarind-notes.auth.tokens.v1';
const options = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };
export type AuthTokens = Pick<AuthSession, 'accessToken' | 'refreshToken'>;
type TemporarySession = { kind: 'registration'; profile: UserProfile };

export function saveAuthTokens(tokens: AuthTokens): Promise<void> {
  return SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(tokens), options);
}

export function saveRegistrationSession(profile: UserProfile): Promise<void> {
  const session: TemporarySession = { kind: 'registration', profile };
  return SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session), options);
}

export async function readStoredSession(): Promise<AuthTokens | TemporarySession | null> {
  const raw = await SecureStore.getItemAsync(SESSION_KEY);
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    if (value?.kind === 'registration') {
      const profile = value.profile;
      if (Number.isSafeInteger(profile?.id) && profile.id < 0 &&
          [profile.firstName, profile.lastName, profile.email, profile.username].every(s => typeof s === 'string')) {
        return { kind: 'registration', profile };
      }
    } else if (typeof value?.accessToken === 'string' && value.accessToken &&
               typeof value.refreshToken === 'string' && value.refreshToken) {
      return { accessToken: value.accessToken, refreshToken: value.refreshToken };
    }
  } catch {
    // Older or incomplete records must never open a signed-in screen.
  }
  await clearAuthTokens();
  return null;
}

export async function readAuthTokens(): Promise<AuthTokens | null> {
  const session = await readStoredSession();
  return session && 'accessToken' in session ? session : null;
}

export function clearAuthTokens(): Promise<void> {
  return SecureStore.deleteItemAsync(SESSION_KEY);
}
