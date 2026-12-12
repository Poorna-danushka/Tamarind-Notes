import { getRandomBytes } from 'expo-crypto';
import type { UserProfile } from '../types';
import { saveRegistrationSession } from './secureTokenStorage';
import { AUTH_REGISTRATION_MODE, getAuthApiEndpoint, getAuthRegisterPath } from '../../../config/apiConfig';
import type { RegistrationValues } from '../validation/registration';

const REQUEST_TIMEOUT_MS = 10_000;

export type RegistrationServiceErrorCode = 'unavailable' | 'network' | 'service' | 'storage';

export class RegistrationServiceError extends Error {
  constructor(readonly code: RegistrationServiceErrorCode) {
    super(code);
    this.name = 'RegistrationServiceError';
  }
}

export async function createAccount(values: RegistrationValues): Promise<UserProfile> {
  if (AUTH_REGISTRATION_MODE !== 'simulated') throw new RegistrationServiceError('unavailable');
  const registerPath = getAuthRegisterPath();
  if (!registerPath || !/^\/[a-zA-Z0-9/_-]+$/.test(registerPath)) {
    throw new RegistrationServiceError('unavailable');
  }

  const endpoint = getAuthApiEndpoint(registerPath);
  if (!endpoint) throw new RegistrationServiceError('unavailable');

  const [firstName = '', ...lastNameParts] = values.name.trim().split(/\s+/);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName,
        lastName: lastNameParts.join(' '),
        username: values.username.trim(),
        email: values.email.trim(),
      }),
      signal: controller.signal,
    });
  } catch {
    throw new RegistrationServiceError('network');
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) throw new RegistrationServiceError('service');

  // DummyJSON reuses simulated IDs. A separate local owner keeps journals isolated.
  const ownerId = -1 - getRandomBytes(6).reduce((value, byte) => value * 256 + byte, 0);
  const profile = { id: ownerId, firstName, lastName: lastNameParts.join(' '),
    username: values.username.trim(), email: values.email.trim() };
  try {
    await saveRegistrationSession(profile);
  } catch {
    throw new RegistrationServiceError('storage');
  }
  return profile;
}
