import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import { recipesApi } from '../features/recipes/services/recipesApi';
import welcomeReducer from '../features/welcome/welcomeSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    welcome: welcomeReducer,
    [recipesApi.reducerPath]: recipesApi.reducer,
  },
  middleware: getDefaultMiddleware => getDefaultMiddleware().concat(recipesApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
