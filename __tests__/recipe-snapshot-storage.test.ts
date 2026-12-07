import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { loadRecipeSnapshots, saveMealDetailsSnapshot, saveMealListSnapshot } from '../src/features/recipes/services/recipeSnapshotStorage';

jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

describe('recipe snapshot storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('restores normalized list and details snapshots after storage is reopened', async () => {
    const meals = [{
      id: '52772',
      name: 'Teriyaki Chicken Casserole',
      thumbnailUrl: 'https://example.com/meal.jpg',
      category: 'Chicken',
    }];
    const details = {
      ...meals[0],
      instructions: 'Bake until cooked through.',
      ingredients: [{ name: 'Chicken', measure: '2 pounds' }],
    };

    await saveMealListSnapshot('Chicken & Beef', meals, 1234);
    await saveMealDetailsSnapshot('52772', details, 2345);
    await saveMealDetailsSnapshot('missing', null, 3456);

    await expect(loadRecipeSnapshots()).resolves.toEqual({
      lists: [{ category: 'Chicken & Beef', fetchedAt: 1234, data: meals }],
      details: [
        { recipeId: '52772', fetchedAt: 2345, data: details },
        { recipeId: 'missing', fetchedAt: 3456, data: null },
      ],
    });
  });

  it('ignores snapshots with an unsupported version or malformed recipe data', async () => {
    await AsyncStorage.setItem('@tamarind-notes/public-recipes/v1/list:Chicken', JSON.stringify({
      version: 99,
      fetchedAt: Date.now(),
      data: [],
    }));
    await AsyncStorage.setItem('@tamarind-notes/public-recipes/v1/details:1', JSON.stringify({
      version: 1,
      fetchedAt: Date.now(),
      data: { id: '1' },
    }));

    await expect(loadRecipeSnapshots()).resolves.toEqual({ lists: [], details: [] });
  });

  it('keeps only the five newest lists and fifty newest details without touching favourites', async () => {
    const meal = {
      id: '1',
      name: 'Recipe',
      thumbnailUrl: 'https://example.com/meal.jpg',
      category: 'Chicken',
    };
    const favouriteKey = '@tamarind-notes/favourites/user-1/recipe-1';
    await AsyncStorage.setItem(favouriteKey, 'saved-favourite');

    for (let index = 0; index < 6; index += 1) {
      await saveMealListSnapshot(`category-${index}`, [meal], index + 1);
    }
    for (let index = 0; index < 51; index += 1) {
      await saveMealDetailsSnapshot(`recipe-${index}`, null, index + 1);
    }

    const keys = await AsyncStorage.getAllKeys();
    expect(keys.filter(key => key.startsWith('@tamarind-notes/public-recipes/v1/list:'))).toHaveLength(5);
    expect(keys.filter(key => key.startsWith('@tamarind-notes/public-recipes/v1/details:'))).toHaveLength(50);
    await expect(AsyncStorage.getItem('@tamarind-notes/public-recipes/v1/list:category-0')).resolves.toBeNull();
    await expect(AsyncStorage.getItem('@tamarind-notes/public-recipes/v1/details:recipe-0')).resolves.toBeNull();
    await expect(AsyncStorage.getItem(favouriteKey)).resolves.toBe('saved-favourite');
  });

  it('reports storage failures to the caller so callers can keep the recipe experience usable', async () => {
    jest.mocked(AsyncStorage.getAllKeys).mockRejectedValueOnce(new Error('storage unavailable'));
    await expect(loadRecipeSnapshots()).rejects.toThrow('storage unavailable');

    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));
    await expect(saveMealListSnapshot('Chicken', [])).rejects.toThrow('disk full');
  });
});
