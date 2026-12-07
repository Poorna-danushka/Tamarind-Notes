import { describe, expect, it, jest } from '@jest/globals';
import { NetInfoStateType, type NetInfoState } from '@react-native-community/netinfo';
import { subscribeToNetworkStatus } from '../src/features/network/services/networkStatus';

describe('subscribeToNetworkStatus', () => {
  it('reports connection type and reachability then returns the listener cleanup', () => {
    let listener: ((state: NetInfoState) => void) | undefined;
    const cleanup = jest.fn();
    const addListener = jest.fn((callback: (state: NetInfoState) => void) => {
      listener = callback;
      return cleanup;
    });
    const onStatus = jest.fn();

    const unsubscribe = subscribeToNetworkStatus(onStatus, addListener);
    listener?.({
      type: NetInfoStateType.wifi,
      isConnected: true,
      isInternetReachable: false,
      details: { isConnectionExpensive: false, ssid: null, bssid: null, strength: 80, ipAddress: null, subnet: null, frequency: null, linkSpeed: null, rxLinkSpeed: null, txLinkSpeed: null },
    });

    expect(addListener).toHaveBeenCalledTimes(1);
    expect(onStatus).toHaveBeenCalledWith({
      type: NetInfoStateType.wifi,
      isConnected: true,
      isInternetReachable: false,
      isConnectionExpensive: false,
      cellularGeneration: null,
    });
    unsubscribe();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('preserves unknown reachability instead of treating it as online', () => {
    let listener: ((state: NetInfoState) => void) | undefined;
    const addListener = (callback: (state: NetInfoState) => void) => {
      listener = callback;
      return () => undefined;
    };
    const onStatus = jest.fn();

    subscribeToNetworkStatus(onStatus, addListener);
    listener?.({
      type: NetInfoStateType.unknown,
      isConnected: null,
      isInternetReachable: null,
      details: null,
    });

    expect(onStatus).toHaveBeenCalledWith({
      type: NetInfoStateType.unknown,
      isConnected: null,
      isInternetReachable: null,
      isConnectionExpensive: null,
      cellularGeneration: null,
    });
  });
});
