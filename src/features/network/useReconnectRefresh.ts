import { useEffect, useRef } from 'react';
import { useAppSelector } from '../../state/hooks';
import { staleReconnectTargets, type ReconnectRefreshTarget } from './networkReconnectPolicy';

const RECONNECT_DEBOUNCE_MS = 500;
const RECONNECT_COOLDOWN_MS = 2_000;

export function useReconnectRefresh(targets: ReconnectRefreshTarget[]) {
  const isOnline = useAppSelector(state =>
    state.network.isConnected === true && state.network.isInternetReachable === true);
  const latestTargets = useRef(targets);
  const lastRefreshAt = useRef(0);

  useEffect(() => {
    latestTargets.current = targets;
  }, [targets]);

  useEffect(() => {
    if (!isOnline) return;
    if (Date.now() - lastRefreshAt.current < RECONNECT_COOLDOWN_MS) return;

    const timeout = setTimeout(() => {
      const staleTargets = staleReconnectTargets(latestTargets.current);
      if (staleTargets.length === 0) return;

      lastRefreshAt.current = Date.now();
      staleTargets.forEach(target => target.refetch());
    }, RECONNECT_DEBOUNCE_MS);

    return () => clearTimeout(timeout);
  }, [isOnline]);
}
