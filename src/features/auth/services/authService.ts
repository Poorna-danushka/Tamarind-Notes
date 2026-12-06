import type { AuthSession, UserProfile } from '../types';

const LOGIN_URL = 'https://dummyjson.com/auth/login';
const CURRENT_USER_URL = 'https://dummyjson.com/auth/me';

export type AuthServiceErrorCode = 'invalid-credentials' | 'network' | 'service';

export class AuthServiceError extends Error {
  constructor(readonly code: AuthServiceErrorCode) {
    super(code);
    this.name = 'AuthServiceError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseProfile(value: unknown): UserProfile {
  if (!isRecord(value)) throw new AuthServiceError('service');

  if (
    typeof value.id !== 'number' ||
    typeof value.username !== 'string' ||
    typeof value.firstName !== 'string' ||
    typeof value.lastName !== 'string' ||
    typeof value.email !== 'string'
  ) {
    throw new AuthServiceError('service');
  }

  const profile: UserProfile = {
    id: value.id,
    username: value.username,
    firstName: value.firstName,
    lastName: value.lastName,
    email: value.email,
  };
  if (typeof value.image === 'string') profile.image = value.image;

  return profile;
}

function parseSession(value: unknown): AuthSession {
  if (!isRecord(value) || typeof value.accessToken !== 'string' || typeof value.refreshToken !== 'string') {
    throw new AuthServiceError('service');
  }

  return {
    profile: parseProfile(value),
    accessToken: value.accessToken,
    refreshToken: value.refreshToken,
  };
}

export async function loginWithDummyJson(username: string, password: string): Promise<AuthSession> {
  let response: Response;
  try {
    response = await fetch(LOGIN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username.trim(), password }),
    });
  } catch {
    throw new AuthServiceError('network');
  }

  if (response.status === 400 || response.status === 401) {
    throw new AuthServiceError('invalid-credentials');
  }
  if (!response.ok) throw new AuthServiceError('service');

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new AuthServiceError('service');
  }

  return parseSession(payload);
}

export async function getAuthenticatedUser(accessToken: string): Promise<UserProfile> {
  let response: Response;
  try {
    response = await fetch(CURRENT_USER_URL, {
      method: 'GET',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch {
    throw new AuthServiceError('network');
  }

  if (!response.ok) throw new AuthServiceError('service');

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new AuthServiceError('service');
  }

  return parseProfile(payload);
}
