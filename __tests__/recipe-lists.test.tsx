import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import { expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { HomeScreen } from '../src/features/home/HomeScreen';
import { FavouritesScreen } from '../src/features/favourites/FavouritesScreen';
import authReducer, { sessionRestored } from '../src/features/auth/authSlice';
import favouritesReducer, { favouritesHydrated, favouritesOwnerChanged } from '../src/features/favourites/favouritesSlice';
import networkReducer from '../src/features/network/networkSlice';
import recipeCacheReducer, { recipeListSnapshotsRestored } from '../src/features/recipes/recipeCacheSlice';
import { useGetMealCategoriesQuery } from '../src/features/recipes/services/recipesApi';
import type { FavouriteMeal } from '../src/features/recipes/types';
import { AppThemeProvider } from '../src/theme/AppTheme';

jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('../src/features/network/useReconnectRefresh', () => ({ useReconnectRefresh: () => undefined }));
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
jest.mock('../src/features/recipes/services/recipesApi', () => {
  const chicken = [
    { id: '100', name: 'Chicken curry', category: 'Chicken', thumbnailUrl: 'https://example.com/100.jpg' },
    { id: '101', name: 'Chicken biryani', category: 'Chicken', thumbnailUrl: 'https://example.com/101.jpg' },
    { id: '102', name: 'Chicken roast', category: 'Chicken', thumbnailUrl: 'https://example.com/102.jpg' },
    ...Array.from({ length: 30 }, (_, index) => ({
      id: String(103 + index),
      name: `Chicken recipe ${index + 1}`,
      category: 'Chicken',
      thumbnailUrl: `https://example.com/${103 + index}.jpg`,
    })),
  ];
  const desserts = [
    { id: '200', name: 'Watalappan', category: 'Dessert', thumbnailUrl: 'https://example.com/200.jpg' },
    { id: '201', name: 'Milk toffee', category: 'Dessert', thumbnailUrl: 'https://example.com/201.jpg' },
  ];
  return {
    SRI_LANKAN_AREA: 'Sri Lankan',
    useGetMealCategoriesQuery: jest.fn(() => ({
      currentData: ['Chicken', 'Dessert'], error: undefined, isFetching: false,
      fulfilledTimeStamp: Date.now(), refetch: () => Promise.resolve(),
    })),
    useGetMealsByFilterQuery: (category: string) => ({
      currentData: category === 'Dessert' ? desserts : chicken,
      error: undefined, isFetching: false, isSuccess: true, refetch: () => Promise.resolve(),
    }),
  };
});
jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

function createTestStore(recipes: FavouriteMeal[] = []) {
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

function meal(id: string, name: string, category: string): FavouriteMeal {
  return { id, name, category, thumbnailUrl: `https://example.com/${id}.jpg` };
}

function renderScreen(store: ReturnType<typeof createTestStore>, screenContent: React.ReactNode) {
  return render(<Provider store={store}><AppThemeProvider>{screenContent}</AppThemeProvider></Provider>);
}

test('Home switches to the selected category and opens the recipe ID from that result', async () => {
  const store = createTestStore();
  const navigation = { navigate: jest.fn() };
  await renderScreen(store, <HomeScreen navigation={navigation as never} route={{ key: 'home', name: 'Home' } as never} />);

  expect(screen.getByRole('button', { name: 'Open Chicken curry' })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Dessert' }));
  expect(screen.getByText('Dessert recipes')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Open Watalappan' }));

  expect(navigation.navigate).toHaveBeenCalledWith('RecipeDetails', { recipeId: '200' });
  expect(screen.queryByRole('button', { name: 'Open Chicken curry' })).toBeNull();
});

test('saving a Home row keeps that row attached to its recipe ID', async () => {
  const store = createTestStore();
  const navigation = { navigate: jest.fn() };
  await renderScreen(store, <HomeScreen navigation={navigation as never} route={{ key: 'home', name: 'Home' } as never} />);

  await fireEvent.press(screen.getByRole('button', { name: 'Save Chicken biryani to favourites' }));
  expect(await screen.findByRole('button', { name: 'Remove Chicken biryani from favourites' })).toBeTruthy();
  expect(await screen.findByLabelText('Saved to cookbook. Chicken biryani')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Open Chicken biryani' }));

  expect(navigation.navigate).toHaveBeenCalledWith('RecipeDetails', { recipeId: '101' });
  expect(screen.getByRole('button', { name: 'Open Chicken curry' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Open Chicken roast' })).toBeTruthy();
});

test('keeps a long Home list virtualized to its initial render batch', async () => {
  const store = createTestStore();
  await renderScreen(store, <HomeScreen navigation={{ navigate: jest.fn() } as never} route={{ key: 'home', name: 'Home' } as never} />);

  expect(screen.getByRole('button', { name: 'Open Chicken recipe 3' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Open Chicken recipe 4' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Open Chicken recipe 30' })).toBeNull();
});

test('Favourites keeps the remaining recipe and opens each row by its ID after one is removed', async () => {
  const store = createTestStore([meal('301', 'Lamprais', 'Sri Lankan'), meal('302', 'Kiribath', 'Sri Lankan')]);
  const navigation = { navigate: jest.fn() };
  await renderScreen(store, <FavouritesScreen navigation={navigation as never} route={{ key: 'favourites', name: 'Favourites' } as never} />);

  await fireEvent.press(screen.getByRole('button', { name: 'Open Kiribath' }));
  expect(navigation.navigate).toHaveBeenCalledWith('RecipeDetails', { recipeId: '302' });
  await fireEvent.press(screen.getByRole('button', { name: 'Remove Lamprais from favourites' }));

  await waitFor(() => expect(screen.queryByRole('button', { name: 'Open Lamprais' })).toBeNull());
  expect(screen.getByRole('button', { name: 'Open Kiribath' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Add note & photo' })).toBeTruthy();
  expect(await screen.findByLabelText('Removed from cookbook. Lamprais')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Dismiss feedback' }));
  expect(screen.queryByText('Removed from cookbook')).toBeNull();
});


test('the personalised Home greeting is the only profile action in the header', async () => {
  const store = createTestStore();
  store.dispatch(sessionRestored({ id: 42, firstName: 'Danu', lastName: 'Silva', username: 'sample-cook', email: 'cook@example.com' }));
  const navigation = { navigate: jest.fn() };
  await renderScreen(store, <HomeScreen navigation={navigation as never} route={{ key: 'home', name: 'Home' } as never} />);
  const links = screen.getAllByRole('button', { name: /profile/i });
  expect(links).toHaveLength(1);
  expect(screen.getByText('Hi, Danu')).toBeTruthy();
  await fireEvent.press(links[0]);
  expect(navigation.navigate).toHaveBeenCalledWith('Profile');
});

test('a saved category remains reachable while the category service is unavailable', async () => {
  jest.mocked(useGetMealCategoriesQuery).mockReturnValueOnce({
    currentData: undefined, isFetching: false, error: { status: 'FETCH_ERROR', error: 'unreachable' }, refetch: jest.fn(),
  } as never);
  const store = createTestStore();
  store.dispatch(recipeListSnapshotsRestored([{ key: 'Seafood', fetchedAt: Date.now() }]));
  await renderScreen(store, <HomeScreen navigation={{ navigate: jest.fn() } as never} route={{ key: 'home', name: 'Home' } as never} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Seafood' }));
  expect(screen.getByRole('header', { name: 'Seafood recipes' })).toBeTruthy();
});

test('a failed recipe save identifies the dish and a successful retry replaces the error', async () => {
  const store = createTestStore();
  await renderScreen(store, <HomeScreen navigation={{ navigate: jest.fn() } as never} route={{ key: 'home', name: 'Home' } as never} />);
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));
  const save = () => fireEvent.press(screen.getByRole('button', { name: 'Save Chicken curry to favourites' }));
  await save();
  expect(await screen.findByRole('alert')).toHaveTextContent(/Try the save button for Chicken curry again/);
  expect(screen.queryByText('Saved to cookbook')).toBeNull();
  await save();
  expect(await screen.findByLabelText('Saved to cookbook. Chicken curry')).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
});
