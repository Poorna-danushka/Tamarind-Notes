import { createAsyncThunk, createEntityAdapter, createSlice, type EntityState, type PayloadAction } from '@reduxjs/toolkit';
import { enqueueFavouriteWrite, saveFavouriteRecipes } from './services/favouriteStorage';
import type { FavouriteMeal, MealSummary } from '../recipes/types';

export type FavouritesState = EntityState<FavouriteMeal, string> & {
  ownerId: number | null;
  hydrationStatus: 'idle' | 'loading' | 'ready' | 'error';
  pendingWritesById: Record<string, number>;
  writeError: { recipeId: string; operation: FavouriteWriteRequest['operation']; message: string } | null;
};

export type FavouriteWriteRequest = {
  ownerId: number;
  recipe: MealSummary;
  operation: 'save' | 'remove' | 'updateNote' | 'updatePhoto';
  note?: string;
  photoUri?: string;
};

export const favouritesAdapter = createEntityAdapter<FavouriteMeal>();

const initialState: FavouritesState = favouritesAdapter.getInitialState({
  ownerId: null,
  hydrationStatus: 'idle',
  pendingWritesById: {},
  writeError: null,
});

export const persistFavouriteChange = createAsyncThunk<
  { ownerId: number; recipeId: string },
  FavouriteWriteRequest,
  { state: { favourites: FavouritesState } }
>(
  'favourites/persistChange',
  async ({ ownerId, recipe, operation, note, photoUri }, thunkApi) => enqueueFavouriteWrite(ownerId, async () => {
    const favouritesState = thunkApi.getState().favourites;
    if (favouritesState.ownerId !== ownerId || favouritesState.hydrationStatus !== 'ready') {
      throw new Error('The active favourites collection changed before this update was saved.');
    }

    const currentRecipes = favouritesSelectors.selectAll({ favourites: favouritesState });
    const alreadySaved = Boolean(favouritesState.entities[recipe.id]);
    if (!alreadySaved && (operation === 'updateNote' || operation === 'updatePhoto')) {
      throw new Error('This recipe is no longer in your cookbook.');
    }
    if ((operation === 'save' && alreadySaved) || (operation === 'remove' && !alreadySaved)) {
      return { ownerId, recipeId: recipe.id };
    }

    const nextRecipes = operation === 'save'
      ? [...currentRecipes, recipe]
      : operation === 'remove'
        ? currentRecipes.filter(current => current.id !== recipe.id)
        : currentRecipes.map(current => {
          if (current.id !== recipe.id) return current;
          if (operation === 'updatePhoto') {
            if (!photoUri) {
              const { photoUri: _photoUri, ...withoutPhoto } = current;
              return withoutPhoto;
            }
            return { ...current, photoUri };
          }
          const savedNote = note?.trim() ?? '';
          if (savedNote.length === 0) {
            const { note: _note, ...withoutNote } = current;
            return withoutNote;
          }
          return { ...current, note: savedNote };
        });

    try {
      await saveFavouriteRecipes(ownerId, nextRecipes);
    } catch {
      throw new Error('Could not save this favourite on this device. Try again.');
    }

    thunkApi.dispatch(favouritesCollectionCommitted({ ownerId, recipes: nextRecipes }));
    return { ownerId, recipeId: recipe.id };
  }),
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    favouritesOwnerChanged(state, action: PayloadAction<number | null>) {
      if (state.ownerId === action.payload) return;
      favouritesAdapter.removeAll(state);
      state.ownerId = action.payload;
      state.hydrationStatus = action.payload === null ? 'idle' : 'loading';
      state.pendingWritesById = {};
      state.writeError = null;
    },
    favouritesHydrationRequested(state, action: PayloadAction<number>) {
      if (state.ownerId !== action.payload) return;
      state.hydrationStatus = 'loading';
    },
    favouritesHydrated(state, action: PayloadAction<{ ownerId: number; recipes: FavouriteMeal[] }>) {
      if (state.ownerId !== action.payload.ownerId || state.hydrationStatus !== 'loading') return;
      favouritesAdapter.setAll(state, action.payload.recipes);
      state.hydrationStatus = 'ready';
    },
    favouritesHydrationFailed(state, action: PayloadAction<number>) {
      if (state.ownerId !== action.payload) return;
      state.hydrationStatus = 'error';
    },
    favouritesCollectionCommitted(state, action: PayloadAction<{ ownerId: number; recipes: FavouriteMeal[] }>) {
      if (state.ownerId !== action.payload.ownerId || state.hydrationStatus !== 'ready') return;
      favouritesAdapter.setAll(state, action.payload.recipes);
      state.writeError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(persistFavouriteChange.pending, (state, action) => {
        if (state.ownerId !== action.meta.arg.ownerId || state.hydrationStatus !== 'ready') return;
        const recipeId = action.meta.arg.recipe.id;
        state.pendingWritesById[recipeId] = (state.pendingWritesById[recipeId] ?? 0) + 1;
        state.writeError = null;
      })
      .addCase(persistFavouriteChange.fulfilled, (state, action) => {
        if (state.ownerId !== action.meta.arg.ownerId) return;
        decrementPendingWrite(state, action.meta.arg.recipe.id);
      })
      .addCase(persistFavouriteChange.rejected, (state, action) => {
        if (state.ownerId !== action.meta.arg.ownerId) return;
        const recipeId = action.meta.arg.recipe.id;
        decrementPendingWrite(state, recipeId);
        state.writeError = {
          recipeId,
          operation: action.meta.arg.operation,
          message: action.error.message ?? 'Could not save this favourite on this device. Try again.',
        };
      });
  },
});

function decrementPendingWrite(state: FavouritesState, recipeId: string) {
  const count = state.pendingWritesById[recipeId] ?? 0;
  if (count <= 1) delete state.pendingWritesById[recipeId];
  else state.pendingWritesById[recipeId] = count - 1;
}

export const {
  favouritesCollectionCommitted,
  favouritesHydrated,
  favouritesHydrationFailed,
  favouritesHydrationRequested,
  favouritesOwnerChanged,
} = favouritesSlice.actions;

export const favouritesSelectors = favouritesAdapter.getSelectors(
  (state: { favourites: FavouritesState }) => state.favourites,
);

export default favouritesSlice.reducer;
