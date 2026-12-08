import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import authReducer, { sessionMissing, sessionRestored } from '../features/auth/authSlice';
import favouritesReducer, {
  favouritesHydrated,
  favouritesHydrationFailed,
  favouritesHydrationRequested,
  favouritesOwnerChanged,
} from '../features/favourites/favouritesSlice';
import { loadFavouriteRecipes } from '../features/favourites/services/favouriteStorage';
import networkReducer from '../features/network/networkSlice';
import recipeCacheReducer, {
  recipeDetailsSnapshotFetched,
  recipeListSnapshotFetched,
} from '../features/recipes/recipeCacheSlice';
import { recipesApi } from '../features/recipes/services/recipesApi';
import { saveMealDetailsSnapshot, saveMealListSnapshot } from '../features/recipes/services/recipeSnapshotStorage';
import welcomeReducer from '../features/welcome/welcomeSlice';

const recipeSnapshotListener = createListenerMiddleware();

recipeSnapshotListener.startListening({
  actionCreator: sessionRestored,
  effect: (action, listenerApi) => {
    listenerApi.dispatch(favouritesOwnerChanged(action.payload.id));
    listenerApi.dispatch(favouritesHydrationRequested(action.payload.id));
  },
});

recipeSnapshotListener.startListening({
  actionCreator: favouritesHydrationRequested,
  effect: async (action, listenerApi) => {
    const ownerId = action.payload;
    try {
      const recipes = await loadFavouriteRecipes(ownerId);
      listenerApi.dispatch(favouritesHydrated({ ownerId, recipes }));
    } catch {
      listenerApi.dispatch(favouritesHydrationFailed(ownerId));
    }
  },
});

recipeSnapshotListener.startListening({
  actionCreator: sessionMissing,
  effect: (_action, listenerApi) => {
    listenerApi.dispatch(favouritesOwnerChanged(null));
  },
});

recipeSnapshotListener.startListening({
  matcher: recipesApi.endpoints.getMealsByCategory.matchFulfilled,
  effect: async (action, listenerApi) => {
    const fetchedAt = Date.now();
    const category = action.meta.arg.originalArgs;
    listenerApi.dispatch(recipeListSnapshotFetched({ key: category, fetchedAt }));
    try {
      await saveMealListSnapshot(category, action.payload, fetchedAt);
    } catch {
      // A public cache write must not turn a successful network response into a failed query.
    }
  },
});

recipeSnapshotListener.startListening({
  matcher: recipesApi.endpoints.getMealDetails.matchFulfilled,
  effect: async (action, listenerApi) => {
    const fetchedAt = Date.now();
    const recipeId = action.meta.arg.originalArgs;
    listenerApi.dispatch(recipeDetailsSnapshotFetched({ key: recipeId, fetchedAt }));
    try {
      await saveMealDetailsSnapshot(recipeId, action.payload, fetchedAt);
    } catch {
      // A public cache write must not turn a successful network response into a failed query.
    }
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    network: networkReducer,
    recipeCache: recipeCacheReducer,
    welcome: welcomeReducer,
    [recipesApi.reducerPath]: recipesApi.reducer,
  },
  middleware: getDefaultMiddleware => getDefaultMiddleware()
    .concat(recipesApi.middleware, recipeSnapshotListener.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
