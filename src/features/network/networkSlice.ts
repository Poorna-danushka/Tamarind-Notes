import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { NetInfoStateType } from '@react-native-community/netinfo';

export type NetworkStatus = {
  type: NetInfoStateType;
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
};

const initialState: NetworkStatus = {
  type: NetInfoStateType.unknown,
  isConnected: null,
  isInternetReachable: null,
};

const networkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: {
    networkStatusChanged(_state, action: PayloadAction<NetworkStatus>) {
      return action.payload;
    },
  },
});

export const { networkStatusChanged } = networkSlice.actions;
export default networkSlice.reducer;
