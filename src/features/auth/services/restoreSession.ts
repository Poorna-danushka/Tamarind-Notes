import { getAuthenticatedUser } from './authService';
import { readStoredSession } from './secureTokenStorage';
import type { UserProfile } from '../types';

export async function restoreSession(): Promise<UserProfile | null> {
  const session = await readStoredSession();
  if (!session) return null;
  if ('kind' in session) return session.profile;
  return getAuthenticatedUser(session.accessToken);
}
