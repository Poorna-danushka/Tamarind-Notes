import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { FavouriteStorageError, loadFavouriteRecipes, saveFavouriteRecipes } from '../src/features/favourites/services/favouriteStorage';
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

describe('favourite storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('restores each account collection independently after reopening storage', async () => {
    await saveFavouriteRecipes(1, [recipeA]);
    await saveFavouriteRecipes(2, [recipeB]);

    await expect(loadFavouriteRecipes(1)).resolves.toEqual([recipeA]);
    await expect(loadFavouriteRecipes(2)).resolves.toEqual([recipeB]);
  });

  it('returns an empty collection for a first-time account', async () => {
    await expect(loadFavouriteRecipes(3)).resolves.toEqual([]);
  });

  it('rejects malformed persisted collections instead of replacing them with empty data', async () => {
    await AsyncStorage.setItem('@tamarind-notes/favourites/v1/1', JSON.stringify({ version: 99, recipes: [] }));

    await expect(loadFavouriteRecipes(1)).rejects.toBeInstanceOf(FavouriteStorageError);
  });
});
