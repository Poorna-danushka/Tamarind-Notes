import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { NetInfoStateType } from '@react-native-community/netinfo';
import { INITIAL_READ_PERFORMANCE, observeRecipeRead, performanceForTransport, type ReadPerformance } from './networkQualityPolicy';

export type NetworkStatus = ReadPerformance & {
  type: NetInfoStateType;
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
  isConnectionExpensive: boolean | null;
  cellularGeneration: string | null;
};

const initialState: NetworkStatus = {
  type: NetInfoStateType.unknown,
  isConnected: null,
  isInternetReachable: null,
  isConnectionExpensive: null,
  cellularGeneration: null,
  ...INITIAL_READ_PERFORMANCE,
};

const networkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: {
    networkStatusChanged(state, action: PayloadAction<Omit<NetworkStatus, keyof ReadPerformance>>) {
      const performance = performanceForTransport(state.type, action.payload.type, state);
      return { ...action.payload, ...performance };
    },
    recipeReadObserved(state, action: PayloadAction<{ durationMs: number; failed: boolean }>) {
      Object.assign(state, observeRecipeRead(state, action.payload.durationMs, action.payload.failed));
    },
  },
});

export const { networkStatusChanged, recipeReadObserved } = networkSlice.actions;
export default networkSlice.reducer;
