const RECIPE_API_FALLBACK = 'https://www.themealdb.com/api/json/v1/1';

// The auth service must be explicitly configured. The URL is public client
// configuration; any private auth credentials belong on the server.
export const AUTH_API_BASE_URL = normalizeBaseUrl(process.env.EXPO_PUBLIC_AUTH_API_BASE_URL);

export const AUTH_LOGIN_PATH = process.env.EXPO_PUBLIC_AUTH_LOGIN_PATH?.trim() || '';
export const AUTH_CURRENT_USER_PATH = process.env.EXPO_PUBLIC_AUTH_CURRENT_USER_PATH?.trim() || '';
export const AUTH_REGISTRATION_MODE = process.env.EXPO_PUBLIC_AUTH_REGISTRATION_MODE?.trim().toLowerCase() === 'simulated'
  ? 'simulated'
  : 'persistent';

export function getAuthRegisterPath(): string {
  return process.env.EXPO_PUBLIC_AUTH_REGISTER_PATH?.trim() || '';
}

export const RECIPE_API_BASE_URL = normalizeBaseUrl(
  process.env.EXPO_PUBLIC_RECIPE_API_BASE_URL,
  RECIPE_API_FALLBACK,
);

const SRI_LANKAN_RECIPE_IMAGE_FALLBACKS = {
  kottuRoti: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Kottu_Roti.jpg/1280px-Kottu_Roti.jpg',
  parippu: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Parippu_Curry.jpg/1280px-Parippu_Curry.jpg',
  kiribath: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Kiribath.jpg/1280px-Kiribath.jpg',
  hoppers: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Sri_Kanka_egg_hoppers.jpg/1280px-Sri_Kanka_egg_hoppers.jpg',
  watalappam: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Watalappan-Sri_Lanka.jpg/1280px-Watalappan-Sri_Lanka.jpg',
};

export const SRI_LANKAN_RECIPE_IMAGE_URLS = {
  kottuRoti: getPublicImageUrl(process.env.EXPO_PUBLIC_SRI_LANKAN_KOTTU_IMAGE_URL, SRI_LANKAN_RECIPE_IMAGE_FALLBACKS.kottuRoti),
  parippu: getPublicImageUrl(process.env.EXPO_PUBLIC_SRI_LANKAN_PARIPPU_IMAGE_URL, SRI_LANKAN_RECIPE_IMAGE_FALLBACKS.parippu),
  kiribath: getPublicImageUrl(process.env.EXPO_PUBLIC_SRI_LANKAN_KIRIBATH_IMAGE_URL, SRI_LANKAN_RECIPE_IMAGE_FALLBACKS.kiribath),
  hoppers: getPublicImageUrl(process.env.EXPO_PUBLIC_SRI_LANKAN_HOPPERS_IMAGE_URL, SRI_LANKAN_RECIPE_IMAGE_FALLBACKS.hoppers),
  watalappam: getPublicImageUrl(process.env.EXPO_PUBLIC_SRI_LANKAN_WATALAPPAM_IMAGE_URL, SRI_LANKAN_RECIPE_IMAGE_FALLBACKS.watalappam),
};

export const SRI_LANKAN_IMAGE_SOURCE = process.env.EXPO_PUBLIC_SRI_LANKAN_IMAGE_SOURCE?.trim().toLowerCase() === 'remote'
  ? 'remote'
  : 'local';

function getPublicImageUrl(value: string | undefined, fallback: string): string {
  const candidate = value?.trim();
  if (!candidate) return fallback;
  try {
    return new URL(candidate).protocol === 'https:' ? candidate : fallback;
  } catch {
    return fallback;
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
