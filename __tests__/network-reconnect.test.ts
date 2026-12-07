import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { createReconnectDebouncer, isNetworkReachable, staleReconnectTargets } from '../src/features/network/networkReconnectPolicy';

afterEach(() => {
  jest.useRealTimers();
});

describe('isNetworkReachable', () => {
  it('waits for both connection and internet reachability to be confirmed', () => {
    expect(isNetworkReachable(null, null)).toBe(false);
    expect(isNetworkReachable(true, null)).toBe(false);
    expect(isNetworkReachable(true, false)).toBe(false);
    expect(isNetworkReachable(true, true)).toBe(true);
  });
});

describe('createReconnectDebouncer', () => {
  it('coalesces repeated connectivity events into one refresh', () => {
    jest.useFakeTimers();
    const debouncer = createReconnectDebouncer(500);
    const refresh = jest.fn();

    debouncer.schedule(refresh);
    jest.advanceTimersByTime(300);
    debouncer.schedule(refresh);
    jest.advanceTimersByTime(499);
    expect(refresh).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);

    expect(refresh).toHaveBeenCalledTimes(1);
  });
});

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
