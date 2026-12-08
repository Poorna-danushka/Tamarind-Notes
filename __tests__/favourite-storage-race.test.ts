import { configureStore } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import favouritesReducer, {
  favouritesHydrated,
  favouritesOwnerChanged,
  favouritesSelectors,
  persistFavouriteChange,
} from '../src/features/favourites/favouritesSlice';
import { loadFavouriteRecipes } from '../src/features/favourites/services/favouriteStorage';
import type { MealSummary } from '../src/features/recipes/types';

jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const recipeA: MealSummary = {
  id: '52772',
  name: 'Teriyaki Chicken Casserole',
  thumbnailUrl: 'https://example.com/chicken.jpg',
  category: 'Chicken',
};

const recipeB: MealSummary = {
  id: '52804',
  name: 'Poutine',
  thumbnailUrl: 'https://example.com/poutine.jpg',
  category: 'Miscellaneous',
};

function makeStore() {
  return configureStore({ reducer: { favourites: favouritesReducer } });
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(complete => { resolve = complete; });
  return { promise, resolve };
}

describe('favourite storage account races', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.mocked(AsyncStorage.getItem).mockClear();
    jest.mocked(AsyncStorage.setItem).mockClear();
  });

  it('ignores a delayed account A read after the active owner has changed to B', async () => {
    const store = makeStore();
    const delayedRead = deferred<string | null>();
    jest.mocked(AsyncStorage.getItem).mockReturnValueOnce(delayedRead.promise);

    store.dispatch(favouritesOwnerChanged(1));
    const hydration = loadFavouriteRecipes(1).then(recipes => {
      store.dispatch(favouritesHydrated({ ownerId: 1, recipes }));
    });

    expect(AsyncStorage.getItem).toHaveBeenCalledWith('@tamarind-notes/favourites/v1/1');
    store.dispatch(favouritesOwnerChanged(2));
    store.dispatch(favouritesHydrated({ ownerId: 2, recipes: [recipeB] }));

    delayedRead.resolve(JSON.stringify({ version: 1, recipes: [recipeA] }));
    await hydration;

    expect(store.getState().favourites.ownerId).toBe(2);
    expect(favouritesSelectors.selectAll(store.getState())).toEqual([recipeB]);
  });

  it('keeps concurrent account writes in separate keys and blocks a late A commit from B state', async () => {
    const store = makeStore();
    const ownerAWrite = deferred<void>();
    const ownerAWriteStarted = deferred<void>();
    const writes = new Map<string, string>();
    jest.mocked(AsyncStorage.setItem).mockImplementation(async (key, value) => {
      if (key === '@tamarind-notes/favourites/v1/1') {
        ownerAWriteStarted.resolve();
        await ownerAWrite.promise;
      }
      writes.set(key, value);
    });

    store.dispatch(favouritesOwnerChanged(1));
    store.dispatch(favouritesHydrated({ ownerId: 1, recipes: [] }));
    const saveA = store.dispatch(persistFavouriteChange({ ownerId: 1, recipe: recipeA, operation: 'save' }));
    await ownerAWriteStarted.promise;

    store.dispatch(favouritesOwnerChanged(2));
    store.dispatch(favouritesHydrated({ ownerId: 2, recipes: [] }));
    await store.dispatch(persistFavouriteChange({ ownerId: 2, recipe: recipeB, operation: 'save' })).unwrap();
    expect(favouritesSelectors.selectAll(store.getState())).toEqual([recipeB]);

    ownerAWrite.resolve();
    await saveA.unwrap();

    expect(favouritesSelectors.selectAll(store.getState())).toEqual([recipeB]);
    expect(JSON.parse(writes.get('@tamarind-notes/favourites/v1/1') ?? 'null').recipes).toEqual([recipeA]);
    expect(JSON.parse(writes.get('@tamarind-notes/favourites/v1/2') ?? 'null').recipes).toEqual([recipeB]);
  });
});
