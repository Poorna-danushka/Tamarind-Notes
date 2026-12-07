import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import networkReducer from '../features/network/networkSlice';
import { recipesApi } from '../features/recipes/services/recipesApi';
import { saveMealDetailsSnapshot, saveMealListSnapshot } from '../features/recipes/services/recipeSnapshotStorage';
import welcomeReducer from '../features/welcome/welcomeSlice';

const recipeSnapshotListener = createListenerMiddleware();

recipeSnapshotListener.startListening({
  matcher: recipesApi.endpoints.getMealsByCategory.matchFulfilled,
  effect: async action => {
    try {
      await saveMealListSnapshot(action.meta.arg.originalArgs, action.payload);
    } catch {
      // A public cache write must not turn a successful network response into a failed query.
    }
  },
});

recipeSnapshotListener.startListening({
  matcher: recipesApi.endpoints.getMealDetails.matchFulfilled,
  effect: async action => {
    try {
      await saveMealDetailsSnapshot(action.meta.arg.originalArgs, action.payload);
    } catch {
      // A public cache write must not turn a successful network response into a failed query.
    }
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    network: networkReducer,
    welcome: welcomeReducer,
    [recipesApi.reducerPath]: recipesApi.reducer,
  },
  middleware: getDefaultMiddleware => getDefaultMiddleware()
    .concat(recipesApi.middleware, recipeSnapshotListener.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
