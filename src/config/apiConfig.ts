const RECIPE_API_FALLBACK = 'https://www.themealdb.com/api/json/v1/1';

// The auth service must be explicitly configured. The URL is public client
// configuration; any private auth credentials belong on the server.
export const AUTH_API_BASE_URL = normalizeBaseUrl(process.env.EXPO_PUBLIC_AUTH_API_BASE_URL);

export const AUTH_LOGIN_PATH = process.env.EXPO_PUBLIC_AUTH_LOGIN_PATH?.trim() || '';
export const AUTH_CURRENT_USER_PATH = process.env.EXPO_PUBLIC_AUTH_CURRENT_USER_PATH?.trim() || '';
export const AUTH_REGISTRATION_MODE = process.env.EXPO_PUBLIC_AUTH_REGISTRATION_MODE?.trim().toLowerCase() === 'simulated'
  ? 'simulated'
  : 'created';

export function getAuthRegisterPath(): string {
  return process.env.EXPO_PUBLIC_AUTH_REGISTER_PATH?.trim() || '';
}

export const RECIPE_API_BASE_URL = normalizeBaseUrl(
  process.env.EXPO_PUBLIC_RECIPE_API_BASE_URL,
  RECIPE_API_FALLBACK,
);

export const SRI_LANKAN_RECIPE_IMAGE_URLS = {
  kottuRoti: getPublicImageUrl(process.env.EXPO_PUBLIC_SRI_LANKAN_KOTTU_IMAGE_URL),
  parippu: getPublicImageUrl(process.env.EXPO_PUBLIC_SRI_LANKAN_PARIPPU_IMAGE_URL),
  kiribath: getPublicImageUrl(process.env.EXPO_PUBLIC_SRI_LANKAN_KIRIBATH_IMAGE_URL),
  hoppers: getPublicImageUrl(process.env.EXPO_PUBLIC_SRI_LANKAN_HOPPERS_IMAGE_URL),
  watalappam: getPublicImageUrl(process.env.EXPO_PUBLIC_SRI_LANKAN_WATALAPPAM_IMAGE_URL),
};

function getPublicImageUrl(value: string | undefined): string {
  const candidate = value?.trim();
  if (!candidate) return '';
  try {
    return new URL(candidate).protocol === 'https:' ? candidate : '';
  } catch {
    return '';
  }
}

function normalizeBaseUrl(value: string | undefined, fallback = ''): string {
  const candidate = (value?.trim() || '').replace(/\/+$/, '');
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
