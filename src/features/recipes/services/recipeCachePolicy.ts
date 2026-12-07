export const MEAL_LIST_MAX_AGE_MS = 15 * 60 * 1000;
export const MEAL_DETAILS_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function isSnapshotStale(fetchedAt: number | undefined, maxAgeMs: number, now = Date.now()): boolean {
  return fetchedAt === undefined
    || !Number.isFinite(fetchedAt)
    || fetchedAt > now
    || now - fetchedAt >= maxAgeMs;
}
