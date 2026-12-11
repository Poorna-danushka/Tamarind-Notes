import { configureStore } from '@reduxjs/toolkit';
import { expect, jest, test } from '@jest/globals';
import { act, render, screen } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { HomeScreen } from '../src/features/home/HomeScreen';
import authReducer from '../src/features/auth/authSlice';
import favouritesReducer, { favouritesHydrated, favouritesOwnerChanged } from '../src/features/favourites/favouritesSlice';
import networkReducer, { networkStatusChanged, recipeReadObserved } from '../src/features/network/networkSlice';
import recipeCacheReducer from '../src/features/recipes/recipeCacheSlice';
import { AppThemeProvider } from '../src/theme/AppTheme';
import { NetInfoStateType } from '@react-native-community/netinfo';

jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/features/network/useReconnectRefresh', () => ({ useReconnectRefresh: () => undefined }));
jest.mock('../src/components/RecipeImage', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Text } = require('react-native');
  return {
    RecipeImage: ({ uri }: { uri: string }) => React.createElement(Text, { testID: 'recipe-image-uri' }, uri),
  };
});
jest.mock('../src/features/recipes/services/recipesApi', () => ({
  SRI_LANKAN_AREA: 'Sri Lankan',
  useGetMealCategoriesQuery: () => ({
    currentData: ['Chicken'], error: undefined, isFetching: false,
    fulfilledTimeStamp: Date.now(), refetch: () => Promise.resolve(),
  }),
  useGetMealsByFilterQuery: () => ({
    currentData: [{
      id: '100', name: 'Chicken curry', category: 'Chicken',
      thumbnailUrl: 'https://www.themealdb.com/images/media/meals/100.jpg',
    }],
    error: undefined, isFetching: false, isSuccess: true, refetch: () => Promise.resolve(),
  }),
}));

function createStore() {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      favourites: favouritesReducer,
      network: networkReducer,
      recipeCache: recipeCacheReducer,
    },
  });
  store.dispatch(favouritesOwnerChanged(42));
  store.dispatch(favouritesHydrated({ ownerId: 42, recipes: [] }));
  return store;
}

test('Home sends the network-selected thumbnail URL to the image component', async () => {
  const store = createStore();
  await render(
    <Provider store={store}>
      <AppThemeProvider>
        <HomeScreen navigation={{ navigate: jest.fn() } as never} route={{ key: 'home', name: 'Home' } as never} />
      </AppThemeProvider>
    </Provider>,
  );

  const expectImageVariant = (variant: 'small' | 'medium' | 'large') => {
    expect(screen.getByTestId('recipe-image-uri').props.children).toBe(`https://www.themealdb.com/images/media/meals/100.jpg/${variant}`);
  };

  expectImageVariant('small');
  await act(async () => {
    store.dispatch(networkStatusChanged({
      type: NetInfoStateType.wifi,
      isConnected: true,
      isInternetReachable: true,
      isConnectionExpensive: false,
      cellularGeneration: null,
    }));
  });
  expectImageVariant('medium');

  await act(async () => {
    store.dispatch(recipeReadObserved({ durationMs: 1_200, failed: false }));
    store.dispatch(recipeReadObserved({ durationMs: 1_100, failed: false }));
  });
  expectImageVariant('large');

  await act(async () => {
    store.dispatch(recipeReadObserved({ durationMs: 2_700, failed: false }));
    store.dispatch(recipeReadObserved({ durationMs: 2_800, failed: false }));
  });
  expectImageVariant('small');
});
