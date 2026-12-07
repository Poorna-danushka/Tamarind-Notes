import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MealDetails, MealSummary } from '../types';

const SNAPSHOT_VERSION = 1;
const STORAGE_PREFIX = '@tamarind-notes/public-recipes/v1/';

type Snapshot<T> = { version: number; fetchedAt: number; data: T };
type ListSnapshot = { category: string; data: MealSummary[] };
type DetailsSnapshot = { recipeId: string; data: MealDetails | null };

export type RecipeSnapshots = { lists: ListSnapshot[]; details: DetailsSnapshot[] };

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
    && isText(value.category);
}

function isMealDetails(value: unknown): value is MealDetails {
  return isRecord(value)
    && isText(value.id)
    && isText(value.name)
    && isText(value.thumbnailUrl)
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

export async function saveMealListSnapshot(category: string, data: MealSummary[]): Promise<void> {
  const snapshot: Snapshot<MealSummary[]> = { version: SNAPSHOT_VERSION, fetchedAt: Date.now(), data };
  await AsyncStorage.setItem(listKey(category), JSON.stringify(snapshot));
}

export async function saveMealDetailsSnapshot(recipeId: string, data: MealDetails | null): Promise<void> {
  const snapshot: Snapshot<MealDetails | null> = { version: SNAPSHOT_VERSION, fetchedAt: Date.now(), data };
  await AsyncStorage.setItem(detailsKey(recipeId), JSON.stringify(snapshot));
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
      if (snapshot) snapshots.lists.push({ category: identifier, data: snapshot.data });
    } else if (kind === 'details') {
      const snapshot = readSnapshot(raw, (value): value is MealDetails | null => value === null || isMealDetails(value));
      if (snapshot) snapshots.details.push({ recipeId: identifier, data: snapshot.data });
    }
  }

  return snapshots;
}
