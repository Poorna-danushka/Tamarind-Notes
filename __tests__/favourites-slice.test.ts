import { describe, expect, it } from '@jest/globals';
import favouritesReducer, {
  favouriteRemoved,
  favouriteSaved,
  favouritesOwnerChanged,
  favouritesSelectors,
} from '../src/features/favourites/favouritesSlice';
import type { MealSummary } from '../src/features/recipes/types';

const recipe: MealSummary = {
  id: '52772',
  name: 'Teriyaki Chicken Casserole',
  thumbnailUrl: 'https://example.com/meal.jpg',
  category: 'Chicken',
};

describe('favourites reducer', () => {
  it('stores a recipe once when it is saved more than once', () => {
    let state = favouritesReducer(undefined, favouritesOwnerChanged(234095));
    state = favouritesReducer(state, favouriteSaved({ ownerId: 234095, recipe }));
    state = favouritesReducer(state, favouriteSaved({ ownerId: 234095, recipe }));

    expect(favouritesSelectors.selectAll({ favourites: state })).toEqual([recipe]);
    expect(favouritesSelectors.selectIds({ favourites: state })).toEqual(['52772']);
  });

  it('clears the active collection on account change and ignores stale owner actions', () => {
    let state = favouritesReducer(undefined, favouritesOwnerChanged(1));
    state = favouritesReducer(state, favouriteSaved({ ownerId: 1, recipe }));
    state = favouritesReducer(state, favouritesOwnerChanged(2));
    state = favouritesReducer(state, favouriteSaved({ ownerId: 1, recipe }));

    expect(state.ownerId).toBe(2);
    expect(favouritesSelectors.selectAll({ favourites: state })).toEqual([]);

    state = favouritesReducer(state, favouriteSaved({ ownerId: 2, recipe }));
    state = favouritesReducer(state, favouriteRemoved({ ownerId: 1, recipeId: recipe.id }));
    expect(favouritesSelectors.selectAll({ favourites: state })).toEqual([recipe]);
  });

  it('preserves the collection when the same owner is confirmed again', () => {
    let state = favouritesReducer(undefined, favouritesOwnerChanged(1));
    state = favouritesReducer(state, favouriteSaved({ ownerId: 1, recipe }));
    state = favouritesReducer(state, favouritesOwnerChanged(1));

    expect(favouritesSelectors.selectAll({ favourites: state })).toEqual([recipe]);
  });
});
