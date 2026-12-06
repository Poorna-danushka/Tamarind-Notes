import { useEffect } from 'react';
import { useAppDispatch } from '../../state/hooks';
import { networkStatusChanged } from './networkSlice';
import { subscribeToNetworkStatus } from './services/networkStatus';

export function NetworkStatusObserver() {
  const dispatch = useAppDispatch();

  useEffect(() => subscribeToNetworkStatus(status => {
    dispatch(networkStatusChanged(status));
  }), [dispatch]);

  return null;
}
