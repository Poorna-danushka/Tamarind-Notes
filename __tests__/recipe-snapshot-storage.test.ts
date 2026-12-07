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

    await saveMealListSnapshot('Chicken & Beef', meals);
    await saveMealDetailsSnapshot('52772', details);
    await saveMealDetailsSnapshot('missing', null);

    await expect(loadRecipeSnapshots()).resolves.toEqual({
      lists: [{ category: 'Chicken & Beef', data: meals }],
      details: [
        { recipeId: '52772', data: details },
        { recipeId: 'missing', data: null },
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
});
