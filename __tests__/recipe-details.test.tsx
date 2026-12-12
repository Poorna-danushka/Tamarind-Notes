import { configureStore } from '@reduxjs/toolkit';
import { expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { RecipeDetailsScreen } from '../src/features/recipes/screens/RecipeDetailsScreen';
import favouritesReducer, { favouritesHydrated, favouritesOwnerChanged } from '../src/features/favourites/favouritesSlice';
import networkReducer from '../src/features/network/networkSlice';
import recipeCacheReducer from '../src/features/recipes/recipeCacheSlice';
import { AppThemeProvider } from '../src/theme/AppTheme';

jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('../src/features/network/useReconnectRefresh', () => ({ useReconnectRefresh: () => undefined }));
jest.mock('../src/features/recipes/services/recipesApi', () => ({
  useGetMealDetailsQuery: () => ({
    currentData: {
      id: '456',
      name: 'Sri Lankan lentil curry',
      category: 'Vegetarian',
      thumbnailUrl: 'https://example.com/lentils.jpg',
      instructions: 'Simmer until tender.',
      ingredients: [
        { name: 'Red lentils', measure: '1 cup' },
        { name: 'A long ingredient name with many words', measure: '1/4 cup plus 2 tablespoons' },
      ],
    },
    error: undefined,
    isFetching: false,
    refetch: () => Promise.resolve(),
  }),
}));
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
jest.mock('expo-image', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return {
    Image: ({ accessibilityLabel, source }: { accessibilityLabel: string; source: { uri: string } }) =>
      React.createElement(View, { accessible: true, accessibilityLabel, accessibilityHint: source.uri }),
  };
});
jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

test('Details shows the saved journal before ingredients and routes back to its recipe editor', async () => {
  const store = configureStore({
    reducer: {
      favourites: favouritesReducer,
      network: networkReducer,
      recipeCache: recipeCacheReducer,
    },
  });
  store.dispatch(favouritesOwnerChanged(42));
  store.dispatch(favouritesHydrated({
    ownerId: 42,
    recipes: [{
      id: '456',
      name: 'Sri Lankan lentil curry',
      category: 'Vegetarian',
      thumbnailUrl: 'https://example.com/lentils.jpg',
      note: 'Finish with lime.',
      photoUri: 'file:///documents/lentil-curry.jpg',
    }],
  }));
  const navigation = { navigate: jest.fn() };

  await render(
    <Provider store={store}>
      <AppThemeProvider>
        <RecipeDetailsScreen
          navigation={navigation as never}
          route={{ key: 'recipe-456', name: 'RecipeDetails', params: { recipeId: '456' } } as never}
        />
      </AppThemeProvider>
    </Provider>,
  );

  expect(screen.getByRole('header', { name: 'My cooking journal' })).toBeTruthy();
  expect(screen.getByText('Finish with lime.')).toBeTruthy();
  expect(screen.getByLabelText('Personal photo for Sri Lankan lentil curry').props.accessibilityHint)
    .toBe('file:///documents/lentil-curry.jpg');
  expect(screen.getByRole('header', { name: 'Ingredients' })).toBeTruthy();
  expect(screen.getByText('A long ingredient name with many words')).toBeTruthy();
  expect(screen.getByText('1/4 cup plus 2 tablespoons')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Edit note & photo' }));

  expect(navigation.navigate).toHaveBeenCalledWith('CookingJournal', { recipeId: '456' });
});
