export type ReconnectRefreshTarget = {
  key: string;
  isStale: boolean;
  isFetching: boolean;
  refetch: () => void;
};

export function isNetworkReachable(isConnected: boolean | null, isInternetReachable: boolean | null): boolean {
  return isConnected === true && isInternetReachable === true;
}

export function createReconnectDebouncer(delayMs: number) {
  let timeout: ReturnType<typeof setTimeout> | undefined;

  return {
    schedule(callback: () => void) {
      if (timeout !== undefined) clearTimeout(timeout);
      timeout = setTimeout(() => {
        timeout = undefined;
        callback();
      }, delayMs);
    },
    cancel() {
      if (timeout !== undefined) clearTimeout(timeout);
      timeout = undefined;
    },
  };
}

export function staleReconnectTargets(targets: ReconnectRefreshTarget[]): ReconnectRefreshTarget[] {
  const seen = new Set<string>();
  return targets.filter(target => {
    if (!target.isStale || target.isFetching || seen.has(target.key)) return false;
    seen.add(target.key);
    return true;
  });
}
