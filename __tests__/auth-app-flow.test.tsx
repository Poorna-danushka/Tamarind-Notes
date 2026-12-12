import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import App from '../App';
import { store } from '../src/state/store';
import { sessionRestoreStarted } from '../src/features/auth/authSlice';
import { recipesApi } from '../src/features/recipes/services/recipesApi';
import { favouritesOwnerChanged } from '../src/features/favourites/favouritesSlice';
import { loadFavouriteRecipes, saveFavouriteRecipes } from '../src/features/favourites/services/favouriteStorage';
import { restoreSession } from '../src/features/auth/services/restoreSession';
import { endSession } from '../src/features/auth/services/signOut';
import { deleteFavouritePhotoFromDocuments } from '../src/features/favourites/services/personalPhotoStorage';

jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('expo-font', () => ({ useFonts: () => [true, null] }));
jest.mock('expo-constants', () => ({ expoConfig: { extra: {} }, executionEnvironment: 'storeClient' }));
jest.mock('expo-crypto', () => ({
  getRandomBytes: () => new Uint8Array([2, 1, 4, 3, 6, 5]),
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  digestStringAsync: async (_algorithm: string, text: string) =>
    jest.requireActual<{ hash: (algorithm: string, value: string) => string }>('node:crypto').hash('sha256', text),
}));
jest.mock('expo-secure-store', () => ({
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'ThisDeviceOnly',
  setItemAsync: jest.fn(), getItemAsync: jest.fn(), deleteItemAsync: jest.fn(),
}));
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/features/network/NetworkStatusObserver', () => ({ NetworkStatusObserver: () => null }));
jest.mock('../src/features/favourites/services/personalPhotoStorage', () => ({ deleteFavouritePhotoFromDocuments: jest.fn() }));

const username = 'fixture_owner';
const password = 'fixture-password-42';
const remoteProfile = { id: 15, firstName: 'Asha', lastName: 'Dean', email: 'owner@example.com', username };
const config = jest.requireActual<(v: { config: object }) => { extra: object }>('../app.config.js');
let secure: string | null;
let loginCalls: number;
const oldEnv = process.env;
beforeEach(async () => {
  secure = null;
  loginCalls = 0;
  await AsyncStorage.clear();
  store.dispatch(recipesApi.util.resetApiState());
  store.dispatch(sessionRestoreStarted());
  process.env = { ...oldEnv, CLOVELEAF_CLASSROOM_USERNAME: username, CLOVELEAF_CLASSROOM_PASSWORD: password };
  Constants.expoConfig!.extra = config({ config: {} }).extra;
  jest.mocked(SecureStore.setItemAsync).mockImplementation(async (_key, value) => { secure = value; });
  jest.mocked(SecureStore.getItemAsync).mockImplementation(async () => secure);
  jest.mocked(SecureStore.deleteItemAsync).mockImplementation(async () => { secure = null; });
  jest.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = typeof input === 'string' ? input : 'url' in input ? input.url : String(input);
    let payload: unknown;
    if (url.endsWith('/auth/login')) {
      loginCalls++;
      expect(JSON.parse(String(init?.body))).toEqual({ username, password });
      payload = { ...remoteProfile, accessToken: 'service-access', refreshToken: 'service-refresh' };
    } else if (url.endsWith('/auth/me')) {
      expect(init?.headers).toEqual({ Authorization: 'Bearer service-access' });
      payload = remoteProfile;
    } else if (url.endsWith('/users/add')) {
      expect(JSON.parse(String(init?.body))).not.toHaveProperty('password');
      payload = { id: 209 };
    } else {
      payload = { meals: [] };
    }
    return new Response(JSON.stringify(payload), { status: 200, headers: { 'Content-Type': 'application/json' } });
  });
});
afterEach(() => { process.env = oldEnv; jest.restoreAllMocks(); });

async function waitForLogin() {
  return screen.findByRole('button', { name: 'Sign in' }, { timeout: 6000 });
}

test('launch → restricted sign-in → save journal → restart → restored cookbook → sign-out', async () => {
  const view = await render(<App />);
  expect(screen.getByRole('header', { name: 'Cloveleaf' })).toBeTruthy();
  const login = await waitForLogin();
  await fireEvent.changeText(screen.getByLabelText('Username'), 'unconfigured');
  await fireEvent.changeText(screen.getByLabelText('Password'), password);
  await fireEvent.press(login);
  expect(await screen.findByText('Username or password is incorrect.')).toBeTruthy();
  expect(loginCalls).toBe(0);
  await fireEvent.changeText(screen.getByLabelText('Username'), ' FIXTURE_OWNER ');
  await fireEvent.press(login);
  expect(await screen.findByText('Hi, Asha')).toBeTruthy();
  expect(loginCalls).toBe(1);
  expect(JSON.parse(secure!)).toEqual({ accessToken: 'service-access', refreshToken: 'service-refresh' });
  expect(await restoreSession()).toEqual(remoteProfile);
  await fireEvent.press(await screen.findByRole('button', { name: 'Open Chicken Kottu Roti' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Save Chicken Kottu Roti to favourites' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Add note & photo' }));
  await fireEvent.changeText(await screen.findByLabelText('My cooking note'), 'Use more curry leaves.');
  await fireEvent.press(screen.getByRole('button', { name: 'Save note' }));
  expect(await screen.findByText('Cooking note saved')).toBeTruthy();
  await view.unmount();
  // Restart the session gate and clear in-memory favourite state. Disk mocks survive.
  await act(() => { store.dispatch(sessionRestoreStarted()); store.dispatch(favouritesOwnerChanged(null)); });
  await render(<App />);
  expect(await screen.findByText('Hi, Asha', {}, { timeout: 6000 })).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Cookbook tab'));
  expect(await screen.findByText('Use more curry leaves.')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Profile tab'));
  await fireEvent.press(await screen.findByRole('button', { name: 'Sign out' }));
  expect(await waitForLogin()).toBeTruthy();
  expect(secure).toBeNull();
  expect(store.getState().auth.profile).toBeNull();
}, 20000);

test('registration opens Home directly, restores its active journal, and forgets it on sign-out', async () => {
  await render(<App />);
  await waitForLogin();
  await fireEvent.press(screen.getByRole('button', { name: 'Create an account' }));
  await fireEvent.changeText(await screen.findByLabelText('Name'), 'Nila Silva');
  const suggestions = screen.getAllByRole('radio');
  expect(suggestions).toHaveLength(2);
  const handle = suggestions[1].props.accessibilityLabel;
  await fireEvent.press(suggestions[1]);
  await fireEvent.changeText(screen.getByLabelText('Email'), 'nila@example.com');
  await fireEvent.changeText(screen.getByLabelText('Password'), 'test-registration-password');
  await fireEvent.press(screen.getByRole('button', { name: 'Create account' }));
  expect(await screen.findByText('Hi, Nila')).toBeTruthy();
  const profile = store.getState().auth.profile!;
  expect(profile.id).toBeLessThan(0);
  expect(profile.username).toBe(handle);
  expect(secure).not.toContain('test-registration-password');
  expect(secure).not.toContain('accessToken');
  expect(await restoreSession()).toEqual(profile);
  const dish = { id: '1', category: 'Seafood', name: 'Curry', thumbnailUrl: '', photoUri: 'file:///owned/photo.jpg' };
  await saveFavouriteRecipes(profile.id, [dish]);
  await saveFavouriteRecipes(15, [{ ...dish, name: 'Another account’s dish' }]);
  await fireEvent.press(screen.getByLabelText('Profile tab'));
  await fireEvent.press(await screen.findByRole('button', { name: 'Sign out' }));
  const login = await waitForLogin();
  expect(await restoreSession()).toBeNull();
  expect(await loadFavouriteRecipes(profile.id)).toEqual([]);
  expect(await loadFavouriteRecipes(15)).toHaveLength(1);
  expect(deleteFavouritePhotoFromDocuments).toHaveBeenCalledWith(dish.photoUri);
  expect(screen.getByLabelText('Username').props.value).toBe('');
  await fireEvent.changeText(screen.getByLabelText('Username'), handle);
  await fireEvent.changeText(screen.getByLabelText('Password'), 'test-registration-password');
  await fireEvent.press(login);
  await waitFor(() => expect(screen.getByText('Username or password is incorrect.')).toBeTruthy());
  expect(loginCalls).toBe(0);
}, 20000);

test('failure to clear SecureStore is reported by the sign-out service', async () => {
  jest.mocked(SecureStore.deleteItemAsync).mockRejectedValueOnce(new Error('keystore busy'));
  await expect(endSession(15)).rejects.toThrow('keystore busy');
});
