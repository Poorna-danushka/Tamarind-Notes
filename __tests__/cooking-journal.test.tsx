import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { beforeEach, expect, jest, test } from '@jest/globals';
import { AccessibilityInfo } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { AppThemeProvider } from '../src/theme/AppTheme';
import { CookingJournalScreen } from '../src/features/favourites/CookingJournalScreen';
import reducer, { favouritesHydrated, favouritesOwnerChanged } from '../src/features/favourites/favouritesSlice';
import { deleteFavouritePhotoFromDocuments } from '../src/features/favourites/services/personalPhotoStorage';
import { loadFavouriteRecipes } from '../src/features/favourites/services/favouriteStorage';

jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('../src/features/favourites/services/personalPhotoStorage', () => ({
  replaceFavouritePhoto: async (
    _sourceUri: string,
    recipeId: string,
    _previousUri: string | undefined,
    persist: (ownedUri: string) => Promise<void>,
  ) => persist(`file:///owned/${recipeId}.jpg`),
  deleteFavouritePhotoFromDocuments: jest.fn<() => Promise<void>>(),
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
  jest.mocked(deleteFavouritePhotoFromDocuments).mockReset().mockResolvedValue(undefined);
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
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
  expect(screen.getByText('Dhal')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Save note' })).toBeDisabled();
  expect(screen.queryByText('Cooking note saved')).toBeNull();
  await fireEvent.changeText(screen.getByLabelText('My cooking note'), 'Add lime.');
  expect(screen.getByText('Unsaved changes')).toBeTruthy();
  expect(announce).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Save note' }));
  await waitFor(() => expect(screen.getByText('Cooking note saved')).toBeTruthy());
  expect(await loadFavouriteRecipes(5)).toEqual([{ ...dish, note: 'Add lime.' }]);
  await fireEvent.changeText(screen.getByLabelText('My cooking note'), '');
  await fireEvent.press(screen.getByRole('button', { name: 'Clear note' }));
  expect(await screen.findByText('Cooking note cleared')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Note cleared' })).toBeDisabled();
  expect(announce.mock.calls.map(([message]) => message)).toEqual([
    'Cooking note saved. Available offline in your cookbook.',
    'Cooking note cleared. The recipe stays in your cookbook.',
  ]);
  announce.mockRestore();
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

  expect(await screen.findByText('Photo selection cancelled')).toBeTruthy();
  expect(screen.getByDisplayValue('Add curry leaves at the end.')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Choose from gallery' }));
  expect(await screen.findByText('Allow photo library access in Settings, then try again.')).toBeTruthy();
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

  expect(await screen.findByText('Kitchen photo added')).toBeTruthy();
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

  expect(await screen.findByRole('alert')).toHaveTextContent(/Couldn’t save your note/);
  expect(screen.queryByText('Cooking note saved')).toBeNull();
  expect(screen.getByDisplayValue('Mix the coconut in last.')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Retry save' }));

  await waitFor(() => expect(screen.getByText('Cooking note saved')).toBeTruthy());
  expect(await loadFavouriteRecipes(5)).toEqual([{ ...dish, note: 'Mix the coconut in last.' }]);
});

test('a delayed save never marks newer edits as saved or submits a duplicate write', async () => {
  const store = configureStore({ reducer: { favourites: reducer } });
  const dish = { id: '11', name: 'Hoppers', category: 'Sri Lankan', thumbnailUrl: 'thumb.jpg' };
  store.dispatch(favouritesOwnerChanged(5));
  store.dispatch(favouritesHydrated({ ownerId: 5, recipes: [dish] }));
  await render(<Provider store={store}><AppThemeProvider>
    <CookingJournalScreen route={{ name: 'CookingJournal', key: 'note11', params: { recipeId: '11' } }} />
  </AppThemeProvider></Provider>);
  let complete!: () => void;
  jest.mocked(AsyncStorage.setItem).mockImplementationOnce(() => new Promise<void>(resolve => { complete = resolve; }));
  const input = screen.getByLabelText('My cooking note');
  await fireEvent.changeText(input, 'Try lime.');
  await fireEvent.press(screen.getByRole('button', { name: 'Save note' }));
  const pending = screen.getByRole('button', { name: 'Saving…' });
  expect(pending).toBeDisabled();
  await fireEvent.press(pending);
  expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Cooking note saved')).toBeNull();
  await fireEvent.changeText(input, 'Try lime and salt.');
  await act(async () => { complete(); });
  expect(screen.getByText('Unsaved changes')).toBeTruthy();
  expect(screen.queryByText('Cooking note saved')).toBeNull();
  expect(screen.getByDisplayValue('Try lime and salt.')).toBeTruthy();
  expect(store.getState().favourites.entities['11']?.note).toBe('Try lime.');
  await fireEvent.press(screen.getByRole('button', { name: 'Save note' }));
  expect(await screen.findByText('Cooking note saved')).toBeTruthy();
  expect(await loadFavouriteRecipes(5)).toEqual([{ ...dish, note: 'Try lime and salt.' }]);
});

test('camera replacement and removal report the committed outcome and preserve a typed draft', async () => {
  const store = configureStore({ reducer: { favourites: reducer } });
  const dish = { id: '12', name: 'Pol roti', category: 'Sri Lankan', thumbnailUrl: 'thumb.jpg', photoUri: 'file:///owned/old.jpg', note: 'Use fresh coconut.' };
  store.dispatch(favouritesOwnerChanged(5));
  store.dispatch(favouritesHydrated({ ownerId: 5, recipes: [dish] }));
  await render(<Provider store={store}><AppThemeProvider>
    <CookingJournalScreen route={{ name: 'CookingJournal', key: 'note12', params: { recipeId: '12' } }} />
  </AppThemeProvider></Provider>);
  await fireEvent.changeText(screen.getByLabelText('My cooking note'), 'Try a thinner roti.');
  jest.mocked(ImagePicker.requestCameraPermissionsAsync).mockResolvedValue({ granted: true } as never);
  jest.mocked(ImagePicker.launchCameraAsync).mockResolvedValue({ canceled: false, assets: [{ uri: 'camera.jpg' }] } as never);
  await fireEvent.press(screen.getByRole('button', { name: 'Replace with camera photo' }));
  expect(await screen.findByText('Kitchen photo replaced')).toBeTruthy();
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));
  await fireEvent.press(screen.getByRole('button', { name: 'Remove personal photo' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/Couldn’t remove the photo/);
  expect(deleteFavouritePhotoFromDocuments).not.toHaveBeenCalled();
  jest.mocked(deleteFavouritePhotoFromDocuments).mockRejectedValueOnce(new Error('file busy'));
  await fireEvent.press(screen.getByRole('button', { name: 'Remove personal photo' }));
  expect(await screen.findByText('Photo removed from your journal')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Remove personal photo' })).toBeNull();
  expect(screen.getByDisplayValue('Try a thinner roti.')).toBeTruthy();
  expect(store.getState().favourites.entities['12']?.note).toBe('Use fresh coconut.');
});
