import { isConfiguredUsername, matchesConfiguredAccount } from '../../../config/classroomAccount';
import type { AuthSession, UserProfile } from '../types';
import { AUTH_CURRENT_USER_PATH, AUTH_LOGIN_PATH, getAuthApiEndpoint } from '../../../config/apiConfig';

const REQUEST_TIMEOUT_MS = 10_000;

export type AuthServiceErrorCode = 'invalid-credentials' | 'expired-session' | 'network' | 'service';

export class AuthServiceError extends Error {
  constructor(readonly code: AuthServiceErrorCode) {
    super(code);
    this.name = 'AuthServiceError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, credentials: 'omit', signal: controller.signal });
  } catch {
    throw new AuthServiceError('network');
  } finally {
    clearTimeout(timeoutId);
  }
}

function parseProfile(value: unknown): UserProfile {
  if (!isRecord(value)) throw new AuthServiceError('service');

  if (
    typeof value.id !== 'number' || !Number.isSafeInteger(value.id) || value.id <= 0 ||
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
  if (!isRecord(value) || typeof value.accessToken !== 'string' || typeof value.refreshToken !== 'string' || !value.accessToken || !value.refreshToken) {
    throw new AuthServiceError('service');
  }

  return {
    profile: parseProfile(value),
    accessToken: value.accessToken,
    refreshToken: value.refreshToken,
  };
}

export async function loginWithAuthApi(username: string, password: string): Promise<AuthSession> {
  const endpoint = getAuthApiEndpoint(AUTH_LOGIN_PATH);
  if (!endpoint) throw new AuthServiceError('service');
  if (!await matchesConfiguredAccount(username, password)) throw new AuthServiceError('invalid-credentials');
  const response = await fetchWithTimeout(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: username.trim().toLowerCase(), password }),
  });

  if (response.status === 400 || response.status === 401 || response.status === 403) {
    throw new AuthServiceError('invalid-credentials');
  }
  if (!response.ok) throw new AuthServiceError('service');

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new AuthServiceError('service');
  }

  const session = parseSession(payload);
  if (!await isConfiguredUsername(session.profile.username)) throw new AuthServiceError('invalid-credentials');
  return session;
}

export async function getAuthenticatedUser(accessToken: string): Promise<UserProfile> {
  const endpoint = getAuthApiEndpoint(AUTH_CURRENT_USER_PATH);
  if (!endpoint) throw new AuthServiceError('service');
  const response = await fetchWithTimeout(endpoint, {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (response.status === 401 || response.status === 403) throw new AuthServiceError('expired-session');
  if (!response.ok) throw new AuthServiceError('service');

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new AuthServiceError('service');
  }

  const profile = parseProfile(payload);
  if (!await isConfiguredUsername(profile.username)) throw new AuthServiceError('expired-session');
  return profile;
}
