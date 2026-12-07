import { describe, expect, it, jest } from '@jest/globals';
import { staleReconnectTargets } from '../src/features/network/networkReconnectPolicy';

describe('staleReconnectTargets', () => {
  it('returns each stale, idle active query once', () => {
    const staleListRefetch = jest.fn();
    const staleDetailsRefetch = jest.fn();
    const targets = staleReconnectTargets([
      { key: 'list:Chicken', isStale: true, isFetching: false, refetch: staleListRefetch },
      { key: 'list:Chicken', isStale: true, isFetching: false, refetch: staleListRefetch },
      { key: 'details:1', isStale: true, isFetching: false, refetch: staleDetailsRefetch },
      { key: 'list:Beef', isStale: false, isFetching: false, refetch: jest.fn() },
      { key: 'list:Fish', isStale: true, isFetching: true, refetch: jest.fn() },
    ]);

    targets.forEach(target => target.refetch());

    expect(targets.map(target => target.key)).toEqual(['list:Chicken', 'details:1']);
    expect(staleListRefetch).toHaveBeenCalledTimes(1);
    expect(staleDetailsRefetch).toHaveBeenCalledTimes(1);
  });
});
