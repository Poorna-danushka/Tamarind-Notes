import { configureStore } from '@reduxjs/toolkit';
import { expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { FavouritesScreen } from '../src/features/favourites/FavouritesScreen';
import authReducer from '../src/features/auth/authSlice';
import favouritesReducer, { favouritesHydrated, favouritesOwnerChanged } from '../src/features/favourites/favouritesSlice';
import networkReducer from '../src/features/network/networkSlice';
import recipeCacheReducer from '../src/features/recipes/recipeCacheSlice';
import type { FavouriteMeal } from '../src/features/recipes/types';
import { AppThemeProvider } from '../src/theme/AppTheme';

jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('../src/components/RecipeImage', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return {
    RecipeImage: ({ accessibilityLabel }: { accessibilityLabel: string }) =>
      React.createElement(View, { accessible: true, accessibilityLabel }),
  };
});
jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

function createStore(recipes: FavouriteMeal[] = []) {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      favourites: favouritesReducer,
      network: networkReducer,
      recipeCache: recipeCacheReducer,
    },
  });
  store.dispatch(favouritesOwnerChanged(42));
  store.dispatch(favouritesHydrated({ ownerId: 42, recipes }));
  return store;
}

async function renderFavourites(store: ReturnType<typeof createStore>, navigation = { navigate: jest.fn() }) {
  await render(
    <Provider store={store}>
      <AppThemeProvider>
        <FavouritesScreen navigation={navigation as never} route={{ key: 'favourites', name: 'Favourites' } as never} />
      </AppThemeProvider>
    </Provider>,
  );
  return navigation;
}

test('Favourites shows a note and local photo beside the journal action', async () => {
  const savedRecipe: FavouriteMeal = {
    id: '401',
    name: 'Lamprais',
    category: 'Sri Lankan',
    thumbnailUrl: 'https://example.com/401.jpg',
    note: 'Add roasted cashews before serving.',
    photoUri: 'file:///documents/lamprais.jpg',
  };
  const navigation = await renderFavourites(createStore([savedRecipe]));

  expect(screen.getByText('Add roasted cashews before serving.')).toBeTruthy();
  expect(screen.getByLabelText('Personal photo for Lamprais').props.source).toEqual({ uri: 'file:///documents/lamprais.jpg' });
  await fireEvent.press(screen.getByRole('button', { name: 'Edit note & photo' }));

  expect(navigation.navigate).toHaveBeenCalledWith('CookingJournal', { recipeId: '401' });
});

test('the empty cookbook presents one Browse action', async () => {
  const navigation = await renderFavourites(createStore());

  expect(screen.getAllByRole('button', { name: 'Browse recipes' })).toHaveLength(1);
  await fireEvent.press(screen.getByRole('button', { name: 'Browse recipes' }));
  expect(navigation.navigate).toHaveBeenCalledWith('Home');
});
