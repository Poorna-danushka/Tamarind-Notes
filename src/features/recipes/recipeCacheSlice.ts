import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type RecipeCacheState = {
  listFetchedAt: Record<string, number>;
  detailsFetchedAt: Record<string, number>;
};

type SnapshotTimestamp = { key: string; fetchedAt: number };

const initialState: RecipeCacheState = { listFetchedAt: {}, detailsFetchedAt: {} };

const recipeCacheSlice = createSlice({
  name: 'recipeCache',
  initialState,
  reducers: {
    recipeListSnapshotsRestored(state, action: PayloadAction<SnapshotTimestamp[]>) {
      for (const snapshot of action.payload) state.listFetchedAt[snapshot.key] = snapshot.fetchedAt;
    },
    recipeDetailsSnapshotsRestored(state, action: PayloadAction<SnapshotTimestamp[]>) {
      for (const snapshot of action.payload) state.detailsFetchedAt[snapshot.key] = snapshot.fetchedAt;
    },
    recipeListSnapshotFetched(state, action: PayloadAction<SnapshotTimestamp>) {
      state.listFetchedAt[action.payload.key] = action.payload.fetchedAt;
    },
    recipeDetailsSnapshotFetched(state, action: PayloadAction<SnapshotTimestamp>) {
      state.detailsFetchedAt[action.payload.key] = action.payload.fetchedAt;
    },
  },
});

export const {
  recipeDetailsSnapshotFetched,
  recipeDetailsSnapshotsRestored,
  recipeListSnapshotFetched,
  recipeListSnapshotsRestored,
} = recipeCacheSlice.actions;

export default recipeCacheSlice.reducer;
