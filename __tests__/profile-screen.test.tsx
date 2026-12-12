import { configureStore } from '@reduxjs/toolkit';
import { expect, jest, test } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import authReducer, { sessionRestored } from '../src/features/auth/authSlice';
import { clearAuthTokens } from '../src/features/auth/services/secureTokenStorage';
import favouritesReducer, { favouritesHydrated, favouritesOwnerChanged } from '../src/features/favourites/favouritesSlice';
import { ProfileScreen } from '../src/features/profile/ProfileScreen';
import { AppThemeProvider } from '../src/theme/AppTheme';

jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('../src/features/auth/services/secureTokenStorage', () => ({ clearAuthTokens: jest.fn() }));
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const profile = { id: 42, firstName: 'Test', lastName: 'Cook', username: 'test_cook', email: 'cook@example.com' };

async function renderProfile() {
  const store = configureStore({ reducer: { auth: authReducer, favourites: favouritesReducer } });
  store.dispatch(sessionRestored(profile));
  await render(<Provider store={store}><AppThemeProvider>
    <ProfileScreen navigation={{ navigate: jest.fn() } as never} route={{ name: 'Profile', key: 'profile' }} />
  </AppThemeProvider></Provider>);
  return store;
}

test('shows totals only when the signed-in account owns the hydrated cookbook', async () => {
  const store = await renderProfile();
  expect(screen.getByLabelText('Saved recipes, unavailable')).toBeTruthy();
  await act(async () => {
    store.dispatch(favouritesOwnerChanged(profile.id));
    store.dispatch(favouritesHydrated({ ownerId: profile.id, recipes: [
      { id: '1', name: 'Dhal', category: 'Vegetarian', thumbnailUrl: 'dhal.jpg', note: 'Add lime.' },
      { id: '2', name: 'Hoppers', category: 'Sri Lankan', thumbnailUrl: 'hoppers.jpg', note: ' ', photoUri: 'file:///photo.jpg' },
    ] }));
  });
  expect(screen.getByLabelText('Saved recipes, 2')).toBeTruthy();
  expect(screen.getByLabelText('Cooking notes, 1')).toBeTruthy();
  expect(screen.getByLabelText('Photos, 1')).toBeTruthy();
  expect(screen.getByText('Use device settings')).toBeTruthy();

  await act(async () => { store.dispatch(sessionRestored({ ...profile, id: 43 })); });
  expect(screen.getByLabelText('Saved recipes, unavailable')).toBeTruthy();
  expect(screen.getByLabelText('Cooking notes, unavailable')).toBeTruthy();
  expect(screen.getByLabelText('Photos, unavailable')).toBeTruthy();
});

test('keeps the session active on sign-out failure and allows retry', async () => {
  jest.mocked(clearAuthTokens).mockRejectedValueOnce(new Error('SecureStore unavailable')).mockResolvedValueOnce(undefined);
  const store = await renderProfile();
  const signOut = () => fireEvent.press(screen.getByRole('button', { name: 'Sign out' }));
  await signOut();
  expect(await screen.findByRole('alert')).toHaveTextContent(/Still signed in/);
  expect(store.getState().auth.profile).toEqual(profile);
  expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled();

  await signOut();
  expect(store.getState().auth.status).toBe('signedOut');
  expect(screen.queryByRole('alert')).toBeNull();
});
