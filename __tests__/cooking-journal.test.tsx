import { expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { AppThemeProvider } from '../src/theme/AppTheme';
import { CookingJournalScreen } from '../src/features/favourites/CookingJournalScreen';
import reducer, { favouritesHydrated, favouritesOwnerChanged } from '../src/features/favourites/favouritesSlice';
import { loadFavouriteRecipes } from '../src/features/favourites/services/favouriteStorage';

jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('../src/features/favourites/services/personalPhotoStorage', () => ({}));
jest.mock('expo-image-picker', () => ({}));
jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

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
