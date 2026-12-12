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

const recipe: MealSummary = {
  id: '52772',
  name: 'Teriyaki Chicken Casserole',
  thumbnailUrl: 'https://example.com/meal.jpg',
  category: 'Chicken',
};

function makeStore() {
  const store = configureStore({ reducer: { favourites: favouritesReducer } });
  store.dispatch(favouritesOwnerChanged(1));
  store.dispatch(favouritesHydrated({ ownerId: 1, recipes: [] }));
  return store;
}

describe('persistFavouriteChange', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.mocked(AsyncStorage.setItem).mockClear();
  });

  it('serializes a rapid save and remove and leaves Redux aligned with storage', async () => {
    const store = makeStore();
    const save = store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'save' }));
    const remove = store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'remove' }));

    await Promise.all([save.unwrap(), remove.unwrap()]);

    expect(favouritesSelectors.selectAll(store.getState())).toEqual([]);
    await expect(loadFavouriteRecipes(1)).resolves.toEqual([]);
    expect(store.getState().favourites.pendingWritesById[recipe.id]).toBeUndefined();
  });

  it('deduplicates rapid saves for the same recipe', async () => {
    const store = makeStore();
    const first = store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'save' }));
    const second = store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'save' }));

    await Promise.all([first.unwrap(), second.unwrap()]);

    expect(favouritesSelectors.selectAll(store.getState())).toEqual([recipe]);
    await expect(loadFavouriteRecipes(1)).resolves.toEqual([recipe]);
    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
  });

  it('keeps Redux unchanged and reports a failed write, then allows a later retry', async () => {
    const store = makeStore();
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));

    const failedWrite = store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'save' }));
    const failedAction = await failedWrite;
    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
    expect(persistFavouriteChange.rejected.match(failedAction)).toBe(true);
    if (persistFavouriteChange.rejected.match(failedAction)) {
      expect(failedAction.error.message).toBe('Could not save this favourite on this device. Try again.');
    }
    expect(favouritesSelectors.selectAll(store.getState())).toEqual([]);
    expect(store.getState().favourites.writeError?.recipeId).toBe(recipe.id);

    await store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'save' })).unwrap();
    expect(favouritesSelectors.selectAll(store.getState())).toEqual([recipe]);
    expect(store.getState().favourites.writeError).toBeNull();
  });

  it('persists a personal note with its favourite so it can be reopened', async () => {
    const store = makeStore();
    await store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'save' })).unwrap();
    await store.dispatch(persistFavouriteChange({
      ownerId: 1,
      recipe,
      operation: 'updateNote',
      note: 'Toast the spices before adding the lentils.',
    })).unwrap();

    await expect(loadFavouriteRecipes(1)).resolves.toEqual([{
      ...recipe,
      note: 'Toast the spices before adding the lentils.',
    }]);
  });

  it('clears only the note when an empty note is saved', async () => {
    const store = makeStore();
    await store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'save' })).unwrap();
    await store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'updateNote', note: 'Keep the sauce warm.' })).unwrap();
    await store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'updateNote', note: '   ' })).unwrap();

    expect(favouritesSelectors.selectAll(store.getState())).toEqual([recipe]);
    await expect(loadFavouriteRecipes(1)).resolves.toEqual([recipe]);
  });

  it('replaces and removes a photo without changing the personal note', async () => {
    const store = makeStore();
    await store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'save' })).unwrap();
    await store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'updateNote', note: 'Keep the sauce warm.' })).unwrap();
    await store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'updatePhoto', photoUri: 'file:///documents/first.jpg' })).unwrap();
    await store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'updatePhoto', photoUri: 'file:///documents/second.jpg' })).unwrap();
    await store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation: 'updatePhoto' })).unwrap();

    await expect(loadFavouriteRecipes(1)).resolves.toEqual([{
      ...recipe,
      note: 'Keep the sauce warm.',
    }]);
  });
});

it('rejects a note or photo update if the recipe has already been removed', async () => {
  const store = makeStore();
  for (const operation of ['updateNote', 'updatePhoto'] as const) {
    await expect(store.dispatch(persistFavouriteChange({ ownerId: 1, recipe, operation })).unwrap())
      .rejects.toMatchObject({ message: 'This recipe is no longer in your cookbook.' });
  }
  expect(favouritesSelectors.selectAll(store.getState())).toEqual([]);
});
