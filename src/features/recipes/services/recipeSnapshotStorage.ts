import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MealDetails, MealSummary } from '../types';

const SNAPSHOT_VERSION = 1;
const STORAGE_PREFIX = '@tamarind-notes/public-recipes/v1/';
const MAX_LIST_SNAPSHOTS = 5;
const MAX_DETAILS_SNAPSHOTS = 50;

type Snapshot<T> = { version: number; fetchedAt: number; data: T };
type ListSnapshot = { category: string; fetchedAt: number; data: MealSummary[] };
type DetailsSnapshot = { recipeId: string; fetchedAt: number; data: MealDetails | null };

export type RecipeSnapshots = { lists: ListSnapshot[]; details: DetailsSnapshot[] };

let pendingSnapshotWrite: Promise<void> = Promise.resolve();

function serializeSnapshotWrite(write: () => Promise<void>): Promise<void> {
  const result = pendingSnapshotWrite.then(write, write);
  pendingSnapshotWrite = result.catch(() => undefined);
  return result;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === 'string';
}

function isMealSummary(value: unknown): value is MealSummary {
  return isRecord(value)
    && isText(value.id)
    && isText(value.name)
    && isText(value.thumbnailUrl)
    && (value.localImageKey === undefined || isText(value.localImageKey))
    && isText(value.category);
}

function isMealDetails(value: unknown): value is MealDetails {
  return isRecord(value)
    && isText(value.id)
    && isText(value.name)
    && isText(value.thumbnailUrl)
    && (value.localImageKey === undefined || isText(value.localImageKey))
    && isText(value.category)
    && isText(value.instructions)
    && Array.isArray(value.ingredients)
    && value.ingredients.every(ingredient => isRecord(ingredient)
      && isText(ingredient.name)
      && isText(ingredient.measure));
}

function readSnapshot<T>(raw: string | null, isData: (value: unknown) => value is T): Snapshot<T> | null {
  if (!raw) return null;

  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value)
      || value.version !== SNAPSHOT_VERSION
      || typeof value.fetchedAt !== 'number'
      || !Number.isFinite(value.fetchedAt)
      || !isData(value.data)) return null;
    return { version: SNAPSHOT_VERSION, fetchedAt: value.fetchedAt, data: value.data };
  } catch {
    return null;
  }
}

function listKey(category: string) {
  return `${STORAGE_PREFIX}list:${encodeURIComponent(category)}`;
}

function detailsKey(recipeId: string) {
  return `${STORAGE_PREFIX}details:${encodeURIComponent(recipeId)}`;
}

function getFetchedAt(raw: string | null): number | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return isRecord(value)
      && value.version === SNAPSHOT_VERSION
      && typeof value.fetchedAt === 'number'
      && Number.isFinite(value.fetchedAt)
      ? value.fetchedAt
      : null;
  } catch {
    return null;
  }
}

async function pruneOldestSnapshots(kind: 'list' | 'details', limit: number): Promise<void> {
  const prefix = `${STORAGE_PREFIX}${kind}:`;
  const keys = (await AsyncStorage.getAllKeys()).filter(key => key.startsWith(prefix));
  if (keys.length <= limit) return;

  const values = await AsyncStorage.multiGet(keys);
  const oldestFirst = values
    .map(([key, raw]) => ({ key, fetchedAt: getFetchedAt(raw) }))
    .sort((a, b) => (a.fetchedAt ?? Number.NEGATIVE_INFINITY) - (b.fetchedAt ?? Number.NEGATIVE_INFINITY)
      || a.key.localeCompare(b.key));

  await AsyncStorage.multiRemove(oldestFirst.slice(0, keys.length - limit).map(entry => entry.key));
}

export async function saveMealListSnapshot(category: string, data: MealSummary[], fetchedAt = Date.now()): Promise<void> {
  const snapshot: Snapshot<MealSummary[]> = { version: SNAPSHOT_VERSION, fetchedAt, data };
  await serializeSnapshotWrite(async () => {
    await AsyncStorage.setItem(listKey(category), JSON.stringify(snapshot));
    await pruneOldestSnapshots('list', MAX_LIST_SNAPSHOTS);
  });
}

export async function saveMealDetailsSnapshot(recipeId: string, data: MealDetails | null, fetchedAt = Date.now()): Promise<void> {
  const snapshot: Snapshot<MealDetails | null> = { version: SNAPSHOT_VERSION, fetchedAt, data };
  await serializeSnapshotWrite(async () => {
    await AsyncStorage.setItem(detailsKey(recipeId), JSON.stringify(snapshot));
    await pruneOldestSnapshots('details', MAX_DETAILS_SNAPSHOTS);
  });
}

export async function loadRecipeSnapshots(): Promise<RecipeSnapshots> {
  const keys = await AsyncStorage.getAllKeys();
  const recipeKeys = keys.filter(key => key.startsWith(STORAGE_PREFIX));
  const storedEntries = await AsyncStorage.multiGet(recipeKeys);
  const snapshots: RecipeSnapshots = { lists: [], details: [] };

  for (const [key, raw] of storedEntries) {
    const separatorIndex = key.indexOf(':', STORAGE_PREFIX.length);
    if (separatorIndex < 0) continue;

    const kind = key.slice(STORAGE_PREFIX.length, separatorIndex);
    let identifier: string;
    try {
      identifier = decodeURIComponent(key.slice(separatorIndex + 1));
    } catch {
      continue;
    }
    if (!identifier) continue;

    if (kind === 'list') {
      const snapshot = readSnapshot(raw, (value): value is MealSummary[] => Array.isArray(value) && value.every(isMealSummary));
      if (snapshot) snapshots.lists.push({ category: identifier, fetchedAt: snapshot.fetchedAt, data: snapshot.data });
    } else if (kind === 'details') {
      const snapshot = readSnapshot(raw, (value): value is MealDetails | null => value === null || isMealDetails(value));
      if (snapshot) snapshots.details.push({ recipeId: identifier, fetchedAt: snapshot.fetchedAt, data: snapshot.data });
    }
  }

  return snapshots;
}
