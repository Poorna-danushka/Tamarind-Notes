import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { beforeEach, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { AppThemeProvider } from '../src/theme/AppTheme';
import { CookingJournalScreen } from '../src/features/favourites/CookingJournalScreen';
import reducer, { favouritesHydrated, favouritesOwnerChanged } from '../src/features/favourites/favouritesSlice';
import { loadFavouriteRecipes } from '../src/features/favourites/services/favouriteStorage';

jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('../src/features/favourites/services/personalPhotoStorage', () => ({
  replaceFavouritePhoto: async (
    _sourceUri: string,
    recipeId: string,
    _previousUri: string | undefined,
    persist: (ownedUri: string) => Promise<void>,
  ) => persist(`file:///owned/${recipeId}.jpg`),
  deleteFavouritePhotoFromDocuments: async () => undefined,
}));
jest.mock('expo-image-picker', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mockJest = require('@jest/globals').jest as typeof jest;
  return {
    requestMediaLibraryPermissionsAsync: mockJest.fn(),
    launchImageLibraryAsync: mockJest.fn(),
    requestCameraPermissionsAsync: mockJest.fn(),
    launchCameraAsync: mockJest.fn(),
  };
});
jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.mocked(AsyncStorage.setItem).mockClear();
  jest.mocked(ImagePicker.requestMediaLibraryPermissionsAsync).mockReset();
  jest.mocked(ImagePicker.launchImageLibraryAsync).mockReset();
});

test('opening a saved dish by ID can edit and clear its note without changing its photo', async () => {
  const store = configureStore({ reducer: { favourites: reducer } });
  const dish = { id: '7', name: 'Dhal', category: 'Vegetarian', thumbnailUrl: 'thumb.jpg', photoUri: 'file:///photo.jpg' };
  store.dispatch(favouritesOwnerChanged(5));
  store.dispatch(favouritesHydrated({ ownerId: 5, recipes: [dish] }));
  await render(
    <Provider store={store}><AppThemeProvider>
      <CookingJournalScreen route={{ name: 'CookingJournal', key: 'note7', params: { recipeId: '7' } }} />
    </AppThemeProvider></Provider>
  );
  expect(screen.getByText('Dhal')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('My cooking note'), 'Add lime.');
  expect(screen.getByText('Unsaved changes')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Save note' }));
  await waitFor(() => expect(screen.getByText('Saved on this device')).toBeTruthy());
  expect(await loadFavouriteRecipes(5)).toEqual([{ ...dish, note: 'Add lime.' }]);
  await fireEvent.changeText(screen.getByLabelText('My cooking note'), '');
  await fireEvent.press(screen.getByRole('button', { name: 'Save note' }));
  await waitFor(async () => expect(await loadFavouriteRecipes(5)).toEqual([dish]));
});

test('a cancelled gallery picker keeps the typed note and reports cancellation beside the gallery action', async () => {
  const store = configureStore({ reducer: { favourites: reducer } });
  const dish = { id: '8', name: 'Parippu', category: 'Sri Lankan', thumbnailUrl: 'thumb.jpg' };
  store.dispatch(favouritesOwnerChanged(5));
  store.dispatch(favouritesHydrated({ ownerId: 5, recipes: [dish] }));
  jest.mocked(ImagePicker.requestMediaLibraryPermissionsAsync)
    .mockResolvedValueOnce({ granted: true, canAskAgain: true } as never)
    .mockResolvedValueOnce({ granted: false, canAskAgain: false } as never);
  jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue({ canceled: true, assets: [] } as never);

  await render(
    <Provider store={store}><AppThemeProvider>
      <CookingJournalScreen route={{ name: 'CookingJournal', key: 'note8', params: { recipeId: '8' } }} />
    </AppThemeProvider></Provider>
  );
  await fireEvent.changeText(screen.getByLabelText('My cooking note'), 'Add curry leaves at the end.');
  await fireEvent.press(screen.getByRole('button', { name: 'Choose from gallery' }));

  expect(await screen.findByText('Photo selection cancelled. Your note is unchanged.')).toBeTruthy();
  expect(screen.getByDisplayValue('Add curry leaves at the end.')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Choose from gallery' }));
  expect(await screen.findByText('Allow photo library access in Settings to choose an image.')).toBeTruthy();
  expect(screen.getByDisplayValue('Add curry leaves at the end.')).toBeTruthy();
});

test('a selected photo is reported as saved immediately and leaves the cooking note intact', async () => {
  const store = configureStore({ reducer: { favourites: reducer } });
  const dish = { id: '9', name: 'Kukul Mas Curry', category: 'Sri Lankan', thumbnailUrl: 'thumb.jpg', note: 'Toast the spices.' };
  store.dispatch(favouritesOwnerChanged(5));
  store.dispatch(favouritesHydrated({ ownerId: 5, recipes: [dish] }));
  jest.mocked(ImagePicker.requestMediaLibraryPermissionsAsync).mockResolvedValue({ granted: true, canAskAgain: true } as never);
  jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file:///picker/new.jpg' }],
  } as never);

  await render(
    <Provider store={store}><AppThemeProvider>
      <CookingJournalScreen route={{ name: 'CookingJournal', key: 'note9', params: { recipeId: '9' } }} />
    </AppThemeProvider></Provider>
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Choose from gallery' }));

  expect(await screen.findByText('Photo saved on this device. Your note is unchanged.')).toBeTruthy();
  expect(screen.getByDisplayValue('Toast the spices.')).toBeTruthy();
  expect(await loadFavouriteRecipes(5)).toEqual([{ ...dish, photoUri: 'file:///owned/9.jpg' }]);
});

test('a failed note save keeps the draft available for retry', async () => {
  const store = configureStore({ reducer: { favourites: reducer } });
  const dish = { id: '10', name: 'Coconut Sambol', category: 'Sri Lankan', thumbnailUrl: 'thumb.jpg' };
  store.dispatch(favouritesOwnerChanged(5));
  store.dispatch(favouritesHydrated({ ownerId: 5, recipes: [dish] }));
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));

  await render(
    <Provider store={store}><AppThemeProvider>
      <CookingJournalScreen route={{ name: 'CookingJournal', key: 'note10', params: { recipeId: '10' } }} />
    </AppThemeProvider></Provider>
  );
  await fireEvent.changeText(screen.getByLabelText('My cooking note'), 'Mix the coconut in last.');
  await fireEvent.press(screen.getByRole('button', { name: 'Save note' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not save this favourite on this device. Try again.');
  expect(screen.getByDisplayValue('Mix the coconut in last.')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Save note' }));

  await waitFor(() => expect(screen.getByText('Saved on this device')).toBeTruthy());
  expect(await loadFavouriteRecipes(5)).toEqual([{ ...dish, note: 'Mix the coconut in last.' }]);
});
