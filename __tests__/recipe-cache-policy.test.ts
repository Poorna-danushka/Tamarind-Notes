import { describe, expect, it } from '@jest/globals';
import { isSnapshotStale, MEAL_DETAILS_MAX_AGE_MS, MEAL_LIST_MAX_AGE_MS } from '../src/features/recipes/services/recipeCachePolicy';

describe('recipe snapshot freshness policy', () => {
  it('uses a 15-minute freshness window for meal lists', () => {
    const now = 1_000_000;

    expect(isSnapshotStale(now - MEAL_LIST_MAX_AGE_MS + 1, MEAL_LIST_MAX_AGE_MS, now)).toBe(false);
    expect(isSnapshotStale(now - MEAL_LIST_MAX_AGE_MS, MEAL_LIST_MAX_AGE_MS, now)).toBe(true);
  });

  it('uses a 24-hour freshness window for meal details', () => {
    const now = 10_000_000;

    expect(isSnapshotStale(now - MEAL_DETAILS_MAX_AGE_MS + 1, MEAL_DETAILS_MAX_AGE_MS, now)).toBe(false);
    expect(isSnapshotStale(now - MEAL_DETAILS_MAX_AGE_MS, MEAL_DETAILS_MAX_AGE_MS, now)).toBe(true);
  });

  it('refreshes a missing, invalid or future timestamp', () => {
    expect(isSnapshotStale(undefined, MEAL_LIST_MAX_AGE_MS, 1_000)).toBe(true);
    expect(isSnapshotStale(Number.NaN, MEAL_LIST_MAX_AGE_MS, 1_000)).toBe(true);
    expect(isSnapshotStale(1_001, MEAL_LIST_MAX_AGE_MS, 1_000)).toBe(true);
  });
});
