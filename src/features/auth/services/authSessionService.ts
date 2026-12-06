import { loginWithDummyJson } from './authService';
import { saveAuthTokens } from './secureTokenStorage';
import type { UserProfile } from '../types';

export class SecureSessionError extends Error {
  constructor() {
    super('The authenticated session could not be stored securely.');
    this.name = 'SecureSessionError';
  }
}

export async function signInAndStoreSession(username: string, password: string): Promise<UserProfile> {
  const session = await loginWithDummyJson(username, password);
  try {
    await saveAuthTokens({ accessToken: session.accessToken, refreshToken: session.refreshToken });
  } catch {
    throw new SecureSessionError();
  }
  return session.profile;
}
