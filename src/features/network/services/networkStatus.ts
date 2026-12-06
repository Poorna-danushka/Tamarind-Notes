import NetInfo, { type NetInfoState, type NetInfoStateType } from '@react-native-community/netinfo';

export type NetworkSnapshot = {
  type: NetInfoStateType;
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
};

type AddNetworkListener = (listener: (state: NetInfoState) => void) => () => void;

export function subscribeToNetworkStatus(
  onStatus: (status: NetworkSnapshot) => void,
  addListener: AddNetworkListener = NetInfo.addEventListener,
): () => void {
  return addListener(state => {
    onStatus({
      type: state.type,
      isConnected: state.isConnected,
      isInternetReachable: state.isInternetReachable,
    });
  });
}
