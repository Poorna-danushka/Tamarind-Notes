import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { UserProfile } from './types';

export type AuthStatus = 'restoring' | 'signedOut' | 'signedIn';

type AuthState = {
  status: AuthStatus;
  profile: UserProfile | null;
};

const initialState: AuthState = { status: 'restoring', profile: null };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionRestored(state, action: PayloadAction<UserProfile>) {
      state.status = 'signedIn';
      state.profile = action.payload;
    },
    sessionMissing(state) {
      state.status = 'signedOut';
      state.profile = null;
    },
  },
});

export const { sessionMissing, sessionRestored } = authSlice.actions;
export default authSlice.reducer;
