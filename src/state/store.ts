import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import welcomeReducer from '../features/welcome/welcomeSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    welcome: welcomeReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
