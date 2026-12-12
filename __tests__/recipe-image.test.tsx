import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, expect, jest, test } from '@jest/globals';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { Image } from 'expo-image';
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
  const MockImage = Object.assign(({ source, onError, placeholder, cachePolicy }: {
    source: { uri?: string; cacheKey?: string } | object;
    onError?: () => void;
    placeholder?: object;
    cachePolicy?: string;
  }) => {
    if (onError) imageErrorCallbacks.push(onError);
    const isCachedSource = !('uri' in source);
    return (
      <Pressable accessibilityLabel={('uri' in source && source.uri) || 'cached image'} onPress={onError}
        testID={isCachedSource ? 'cached-image-source' : placeholder ? 'remote-with-cache-placeholder' : 'remote-recipe-image'}>
        <Text>{placeholder ? 'Cached image while refreshing' : 'Mock recipe image'}</Text>
        <Text testID="cache-policy">{cachePolicy ?? 'none'}</Text>
      </Pressable>
    );
  }, { readFromCacheAsync: jest.fn(async () => null) });
  const imageErrorCallbacks: (() => void)[] = [];
  return { Image: MockImage, imageErrorCallbacks };
});

const imageErrorCallbacks = (jest.requireMock('expo-image') as { imageErrorCallbacks: (() => void)[] }).imageErrorCallbacks;

beforeEach(() => {
  imageErrorCallbacks.length = 0;
  jest.mocked(Image.readFromCacheAsync).mockReset().mockResolvedValue(null);
});

function createStore() {
  return configureStore({ reducer: { network: networkReducer } });
}

const firstUri = 'https://www.themealdb.com/images/media/meals/example.jpg/small';

function recipeImageTree(store: ReturnType<typeof createStore>, uri: string) {
  return (
    <Provider store={store}>
      <AppThemeProvider>
        <RecipeImage uri={uri}
          style={{ width: 120, height: 90 }} accessibilityLabel="Chicken curry image" />
      </AppThemeProvider>
    </Provider>
  );
}

function renderRecipeImage(store: ReturnType<typeof createStore>, uri = firstUri) {
  return render(recipeImageTree(store, uri));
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

  await act(async () => {
    store.dispatch(networkStatusChanged({
      type: NetInfoStateType.none,
      isConnected: false,
      isInternetReachable: false,
      isConnectionExpensive: null,
      cellularGeneration: null,
    }));
  });
  await waitFor(() => expect(screen.getByText('Image unavailable')).toBeTruthy());
  await act(async () => {
    store.dispatch(networkStatusChanged({
      type: NetInfoStateType.wifi,
      isConnected: true,
      isInternetReachable: true,
      isConnectionExpensive: false,
      cellularGeneration: null,
    }));
  });

  expect(await screen.findByTestId('remote-recipe-image')).toBeTruthy();
});

test('ignores a late image error after the row changes to another recipe', async () => {
  const store = createStore();
  const nextUri = 'https://www.themealdb.com/images/media/meals/next.jpg/small';
  const view = await renderRecipeImage(store, firstUri);
  const staleError = imageErrorCallbacks.at(-1);
  expect(staleError).toEqual(expect.any(Function));

  await view.rerender(recipeImageTree(store, nextUri));
  await act(async () => staleError?.());
  await view.rerender(recipeImageTree(store, firstUri));

  expect(await screen.findByTestId('remote-recipe-image')).toBeTruthy();
  expect(screen.queryByText('Image unavailable')).toBeNull();
});

test('shows a cached image while the online image request refreshes it', async () => {
  const store = createStore();
  store.dispatch(networkStatusChanged({
    type: NetInfoStateType.wifi,
    isConnected: true,
    isInternetReachable: true,
    isConnectionExpensive: false,
    cellularGeneration: null,
  }));
  jest.mocked(Image.readFromCacheAsync).mockResolvedValue({} as never);
  await renderRecipeImage(store);

  expect(await screen.findByTestId('remote-with-cache-placeholder')).toBeTruthy();
  expect(screen.getByText('Cached image while refreshing')).toBeTruthy();
  expect(screen.getByText('disk')).toBeTruthy();
  expect(Image.readFromCacheAsync).toHaveBeenCalledWith('https://www.themealdb.com/images/media/meals/example.jpg/small');

  await fireEvent.press(screen.getByTestId('remote-with-cache-placeholder'));
  expect(await screen.findByTestId('cached-image-source')).toBeTruthy();
});

test('shows cached images offline without requesting the remote image', async () => {
  const store = createStore();
  store.dispatch(networkStatusChanged({
    type: NetInfoStateType.none,
    isConnected: false,
    isInternetReachable: false,
    isConnectionExpensive: null,
    cellularGeneration: null,
  }));
  jest.mocked(Image.readFromCacheAsync).mockResolvedValue({} as never);
  await renderRecipeImage(store);

  expect(await screen.findByTestId('cached-image-source')).toBeTruthy();
  expect(screen.queryByTestId('remote-recipe-image')).toBeNull();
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

test('finds a newly downloaded image on disconnect with the same visible URI', async () => {
  const store = createStore();
  await renderRecipeImage(store);
  expect(await screen.findByTestId('remote-recipe-image')).toBeTruthy();

  jest.mocked(Image.readFromCacheAsync).mockResolvedValue({} as never);
  await act(async () => {
    store.dispatch(networkStatusChanged({
      type: NetInfoStateType.none,
      isConnected: false,
      isInternetReachable: false,
      isConnectionExpensive: null,
      cellularGeneration: null,
    }));
  });

  expect(await screen.findByTestId('cached-image-source')).toBeTruthy();
  expect(screen.queryByTestId('remote-recipe-image')).toBeNull();
});
