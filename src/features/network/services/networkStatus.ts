import NetInfo, { NetInfoStateType, type NetInfoState } from '@react-native-community/netinfo';

export type NetworkSnapshot = {
  type: NetInfoStateType;
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
  isConnectionExpensive: boolean | null;
  cellularGeneration: string | null;
};

type AddNetworkListener = (listener: (state: NetInfoState) => void) => () => void;

export function subscribeToNetworkStatus(
  onStatus: (status: NetworkSnapshot) => void,
  addListener: AddNetworkListener = NetInfo.addEventListener,
): () => void {
  return addListener(state => {
    const isConnectionExpensive = state.isConnected === true && state.details !== null
      ? state.details.isConnectionExpensive
      : null;
    const cellularGeneration = state.type === NetInfoStateType.cellular
      && state.isConnected === true
      && state.details !== null
      && 'cellularGeneration' in state.details
      ? state.details.cellularGeneration
      : null;
    onStatus({
      type: state.type,
      isConnected: state.isConnected,
      isInternetReachable: state.isInternetReachable,
      isConnectionExpensive,
      cellularGeneration,
    });
  });
}
