import { useEffect, useMemo, useRef } from 'react';
import { useAppSelector } from '../../state/hooks';
import { createReconnectDebouncer, isNetworkReachable, staleReconnectTargets, type ReconnectRefreshTarget } from './networkReconnectPolicy';

const RECONNECT_DEBOUNCE_MS = 500;
const RECONNECT_COOLDOWN_MS = 2_000;

export function useReconnectRefresh(targets: ReconnectRefreshTarget[]) {
  const isOnline = useAppSelector(state => isNetworkReachable(
    state.network.isConnected,
    state.network.isInternetReachable,
  ));
  const latestTargets = useRef(targets);
  const lastRefreshAt = useRef(0);
  const debouncer = useMemo(() => createReconnectDebouncer(RECONNECT_DEBOUNCE_MS), []);

  useEffect(() => {
    latestTargets.current = targets;
  }, [targets]);

  useEffect(() => {
    if (!isOnline) return;
    if (Date.now() - lastRefreshAt.current < RECONNECT_COOLDOWN_MS) return;

    debouncer.schedule(() => {
      const staleTargets = staleReconnectTargets(latestTargets.current);
      if (staleTargets.length === 0) return;

      lastRefreshAt.current = Date.now();
      staleTargets.forEach(target => target.refetch());
    });

    return () => debouncer.cancel();
  }, [debouncer, isOnline]);
}
