import { createEntityAdapter, createSlice, type EntityState, type PayloadAction } from '@reduxjs/toolkit';
import type { MealSummary } from '../recipes/types';

export type FavouritesState = EntityState<MealSummary, string> & {
  ownerId: number | null;
};

export const favouritesAdapter = createEntityAdapter<MealSummary>();

const initialState: FavouritesState = favouritesAdapter.getInitialState({ ownerId: null });

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    favouritesOwnerChanged(state, action: PayloadAction<number | null>) {
      if (state.ownerId === action.payload) return;
      favouritesAdapter.removeAll(state);
      state.ownerId = action.payload;
    },
    favouriteSaved(state, action: PayloadAction<{ ownerId: number; recipe: MealSummary }>) {
      if (state.ownerId !== action.payload.ownerId) return;
      favouritesAdapter.addOne(state, action.payload.recipe);
    },
    favouriteRemoved(state, action: PayloadAction<{ ownerId: number; recipeId: string }>) {
      if (state.ownerId !== action.payload.ownerId) return;
      favouritesAdapter.removeOne(state, action.payload.recipeId);
    },
  },
});

export const { favouriteRemoved, favouriteSaved, favouritesOwnerChanged } = favouritesSlice.actions;

export const favouritesSelectors = favouritesAdapter.getSelectors(
  (state: { favourites: FavouritesState }) => state.favourites,
);

export default favouritesSlice.reducer;
