export type ReconnectRefreshTarget = {
  key: string;
  isStale: boolean;
  isFetching: boolean;
  refetch: () => void;
};

export function staleReconnectTargets(targets: ReconnectRefreshTarget[]): ReconnectRefreshTarget[] {
  const seen = new Set<string>();
  return targets.filter(target => {
    if (!target.isStale || target.isFetching || seen.has(target.key)) return false;
    seen.add(target.key);
    return true;
  });
}
