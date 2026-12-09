import { configureStore } from '@reduxjs/toolkit';
import { expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { RecipeImage } from '../src/components/RecipeImage';
import networkReducer, { networkStatusChanged } from '../src/features/network/networkSlice';
import { AppThemeProvider } from '../src/theme/AppTheme';
import { NetInfoStateType } from '@react-native-community/netinfo';

jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

jest.mock('expo-image', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Pressable, Text } = require('react-native');
  const MockImage = Object.assign(({ source, onError }: { source: { uri?: string; cacheKey?: string } | object; onError?: () => void }) => (
    <Pressable accessibilityLabel={('uri' in source && source.uri) || 'cached image'} onPress={onError} testID="remote-recipe-image">
      <Text>Mock recipe image</Text>
    </Pressable>
  ), { readFromCacheAsync: () => Promise.reject(new Error('cache miss')) });
  return { Image: MockImage };
});

function createStore() {
  return configureStore({ reducer: { network: networkReducer } });
}

function renderRecipeImage(store: ReturnType<typeof createStore>) {
  return render(
    <Provider store={store}>
      <AppThemeProvider>
        <RecipeImage uri="https://www.themealdb.com/images/media/meals/example.jpg/small"
          style={{ width: 120, height: 90 }} accessibilityLabel="Chicken curry image" />
      </AppThemeProvider>
    </Provider>,
  );
}

test('allows remote thumbnails while reachability is unknown', async () => {
  const store = createStore();
  await renderRecipeImage(store);

  expect(await screen.findByTestId('remote-recipe-image')).toBeTruthy();
  expect(screen.getByLabelText('https://www.themealdb.com/images/media/meals/example.jpg/small')).toBeTruthy();
});

test('retries a failed thumbnail once the device reconnects', async () => {
  const store = createStore();
  store.dispatch(networkStatusChanged({
    type: NetInfoStateType.wifi,
    isConnected: true,
    isInternetReachable: true,
    isConnectionExpensive: false,
    cellularGeneration: null,
  }));
  await renderRecipeImage(store);
  const image = await screen.findByTestId('remote-recipe-image');

  await fireEvent.press(image);
  expect(await screen.findByText('Image unavailable')).toBeTruthy();

  store.dispatch(networkStatusChanged({
    type: NetInfoStateType.none,
    isConnected: false,
    isInternetReachable: false,
    isConnectionExpensive: null,
    cellularGeneration: null,
  }));
  await waitFor(() => expect(screen.getByText('Image unavailable')).toBeTruthy());
  store.dispatch(networkStatusChanged({
    type: NetInfoStateType.wifi,
    isConnected: true,
    isInternetReachable: true,
    isConnectionExpensive: false,
    cellularGeneration: null,
  }));

  expect(await screen.findByTestId('remote-recipe-image')).toBeTruthy();
});

test('uses a readable placeholder while the device is confirmed offline', async () => {
  const store = createStore();
  store.dispatch(networkStatusChanged({
    type: NetInfoStateType.none,
    isConnected: false,
    isInternetReachable: false,
    isConnectionExpensive: null,
    cellularGeneration: null,
  }));
  await renderRecipeImage(store);

  expect(await screen.findByText('Image unavailable')).toBeTruthy();
  expect(screen.queryByTestId('remote-recipe-image')).toBeNull();
});
