import { describe, expect, it, jest } from '@jest/globals';
import favouritesReducer, {
  favouritesCollectionCommitted,
  favouritesHydrated,
  favouritesOwnerChanged,
  favouritesSelectors,
} from '../src/features/favourites/favouritesSlice';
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

describe('favourites reducer', () => {
  it('stores a recipe once when it is saved more than once', () => {
    let state = favouritesReducer(undefined, favouritesOwnerChanged(234095));
    state = favouritesReducer(state, favouritesHydrated({ ownerId: 234095, recipes: [] }));
    state = favouritesReducer(state, favouritesCollectionCommitted({ ownerId: 234095, recipes: [recipe, recipe] }));

    expect(favouritesSelectors.selectAll({ favourites: state })).toEqual([recipe]);
    expect(favouritesSelectors.selectIds({ favourites: state })).toEqual(['52772']);
  });

  it('clears the active collection on account change and ignores stale owner actions', () => {
    let state = favouritesReducer(undefined, favouritesOwnerChanged(1));
    state = favouritesReducer(state, favouritesHydrated({ ownerId: 1, recipes: [] }));
    state = favouritesReducer(state, favouritesCollectionCommitted({ ownerId: 1, recipes: [recipe] }));
    state = favouritesReducer(state, favouritesOwnerChanged(2));
    state = favouritesReducer(state, favouritesCollectionCommitted({ ownerId: 1, recipes: [recipe] }));

    expect(state.ownerId).toBe(2);
    expect(favouritesSelectors.selectAll({ favourites: state })).toEqual([]);

    state = favouritesReducer(state, favouritesHydrated({ ownerId: 2, recipes: [] }));
    state = favouritesReducer(state, favouritesCollectionCommitted({ ownerId: 2, recipes: [recipe] }));
    state = favouritesReducer(state, favouritesCollectionCommitted({ ownerId: 1, recipes: [] }));
    expect(favouritesSelectors.selectAll({ favourites: state })).toEqual([recipe]);
  });

  it('preserves the collection when the same owner is confirmed again', () => {
    let state = favouritesReducer(undefined, favouritesOwnerChanged(1));
    state = favouritesReducer(state, favouritesHydrated({ ownerId: 1, recipes: [] }));
    state = favouritesReducer(state, favouritesCollectionCommitted({ ownerId: 1, recipes: [recipe] }));
    state = favouritesReducer(state, favouritesOwnerChanged(1));

    expect(favouritesSelectors.selectAll({ favourites: state })).toEqual([recipe]);
  });

  it('ignores a late storage result after the active account changes', () => {
    let state = favouritesReducer(undefined, favouritesOwnerChanged(1));
    state = favouritesReducer(state, favouritesOwnerChanged(2));
    state = favouritesReducer(state, favouritesHydrated({ ownerId: 1, recipes: [recipe] }));

    expect(state.ownerId).toBe(2);
    expect(state.hydrationStatus).toBe('loading');
    expect(favouritesSelectors.selectAll({ favourites: state })).toEqual([]);
  });
});
