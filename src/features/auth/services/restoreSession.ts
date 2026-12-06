import { getAuthenticatedUser } from './authService';
import { readAuthTokens } from './secureTokenStorage';
import type { UserProfile } from '../types';

export async function restoreSession(): Promise<UserProfile | null> {
  const tokens = await readAuthTokens();
  if (!tokens) return null;
  return getAuthenticatedUser(tokens.accessToken);
}
