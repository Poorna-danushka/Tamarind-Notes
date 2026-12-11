import { AUTH_API_BASE_URL, getAuthApiEndpoint, getAuthRegisterPath } from '../../../config/apiConfig';
import type { RegistrationValues } from '../validation/registration';

const REQUEST_TIMEOUT_MS = 10_000;

export type RegistrationServiceErrorCode = 'unavailable' | 'network' | 'service';

export class RegistrationServiceError extends Error {
  constructor(readonly code: RegistrationServiceErrorCode) {
    super(code);
    this.name = 'RegistrationServiceError';
  }
}

export type RegistrationResult = 'created' | 'simulated';

export async function createAccount(values: RegistrationValues): Promise<RegistrationResult> {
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
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName,
        lastName: lastNameParts.join(' '),
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
      }),
      signal: controller.signal,
    });
  } catch {
    throw new RegistrationServiceError('network');
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) throw new RegistrationServiceError('service');

  return AUTH_API_BASE_URL === 'https://dummyjson.com' && registerPath === '/users/add'
    ? 'simulated'
    : 'created';
}
