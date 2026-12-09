import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { NetInfoStateType } from '@react-native-community/netinfo';
import { INITIAL_READ_PERFORMANCE, observeRecipeRead, performanceForTransport, type ReadPerformance } from './networkQualityPolicy';

export type NetworkStatus = ReadPerformance & {
  connectionRevision: number;
  type: NetInfoStateType;
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
  isConnectionExpensive: boolean | null;
  cellularGeneration: string | null;
};

const initialState: NetworkStatus = {
  connectionRevision: 0,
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
    networkStatusChanged(state, action: PayloadAction<Omit<NetworkStatus, keyof ReadPerformance | 'connectionRevision'>>) {
      const performance = performanceForTransport(state.type, action.payload.type, state);
      const connectionChanged = state.type !== action.payload.type
        || state.isConnected !== action.payload.isConnected
        || state.isInternetReachable !== action.payload.isInternetReachable
        || state.isConnectionExpensive !== action.payload.isConnectionExpensive
        || state.cellularGeneration !== action.payload.cellularGeneration;
      return {
        ...action.payload,
        ...performance,
        connectionRevision: state.connectionRevision + Number(connectionChanged),
      };
    },
    recipeReadObserved(state, action: PayloadAction<{ durationMs: number; failed: boolean }>) {
      Object.assign(state, observeRecipeRead(state, action.payload.durationMs, action.payload.failed));
    },
  },
});

export const { networkStatusChanged, recipeReadObserved } = networkSlice.actions;
export default networkSlice.reducer;
