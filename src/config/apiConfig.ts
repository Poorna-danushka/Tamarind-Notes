const AUTH_API_FALLBACK = 'https://dummyjson.com';
const RECIPE_API_FALLBACK = 'https://www.themealdb.com/api/json/v1/1';

export const AUTH_API_BASE_URL = normalizeBaseUrl(
  process.env.EXPO_PUBLIC_AUTH_API_BASE_URL,
  AUTH_API_FALLBACK,
);

export const AUTH_LOGIN_PATH = process.env.EXPO_PUBLIC_AUTH_LOGIN_PATH?.trim() || '/auth/login';
export const AUTH_CURRENT_USER_PATH = process.env.EXPO_PUBLIC_AUTH_CURRENT_USER_PATH?.trim() || '/auth/me';

export function getAuthRegisterPath(): string {
  return process.env.EXPO_PUBLIC_AUTH_REGISTER_PATH?.trim() ?? '';
}

export const RECIPE_API_BASE_URL = normalizeBaseUrl(
  process.env.EXPO_PUBLIC_RECIPE_API_BASE_URL,
  RECIPE_API_FALLBACK,
);

function normalizeBaseUrl(value: string | undefined, fallback: string): string {
  const candidate = (value?.trim() || fallback).replace(/\/+$/, '');
  return isHttpsApiUrl(candidate) ? candidate : fallback;
}

export function isHttpsApiUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

export function getAuthApiEndpoint(path: string): string | null {
  if (!/^\/[a-zA-Z0-9/_-]+$/.test(path) || !isHttpsApiUrl(AUTH_API_BASE_URL)) return null;
  try {
    const endpoint = new URL(path, `${AUTH_API_BASE_URL}/`);
    const baseOrigin = new URL(AUTH_API_BASE_URL).origin;
    return endpoint.origin === baseOrigin ? endpoint.toString() : null;
  } catch {
    return null;
  }
}
