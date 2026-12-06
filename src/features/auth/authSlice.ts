import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { UserProfile } from './types';

export type AuthStatus = 'restoring' | 'signedOut' | 'signedIn' | 'restoreError';
export type RestoreErrorKind = 'network' | 'service';

type AuthState = {
  status: AuthStatus;
  profile: UserProfile | null;
  restoreError: RestoreErrorKind | null;
};

const initialState: AuthState = { status: 'restoring', profile: null, restoreError: null };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionRestored(state, action: PayloadAction<UserProfile>) {
      state.status = 'signedIn';
      state.profile = action.payload;
      state.restoreError = null;
    },
    sessionMissing(state) {
      state.status = 'signedOut';
      state.profile = null;
      state.restoreError = null;
    },
    sessionRestoreStarted(state) {
      state.status = 'restoring';
      state.profile = null;
      state.restoreError = null;
    },
    sessionRestoreFailed(state, action: PayloadAction<RestoreErrorKind>) {
      state.status = 'restoreError';
      state.profile = null;
      state.restoreError = action.payload;
    },
  },
});

export const { sessionMissing, sessionRestoreFailed, sessionRestoreStarted, sessionRestored } = authSlice.actions;
export default authSlice.reducer;
