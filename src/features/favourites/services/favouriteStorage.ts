import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FavouriteMeal } from '../../recipes/types';
import { refreshSriLankanRecipeImage } from '../../recipes/data/sriLankanRecipes';

const STORAGE_PREFIX = '@tamarind-notes/favourites/v1/';
const SCHEMA_VERSION = 1;
const ownerWriteQueues = new Map<number, Promise<void>>();

type FavouriteCollectionSnapshot = {
  version: number;
  recipes: FavouriteMeal[];
};

export class FavouriteStorageError extends Error {
  constructor(message = 'Saved favourites are stored in an unsupported or invalid format.') {
    super(message);
    this.name = 'FavouriteStorageError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFavouriteMeal(value: unknown): value is FavouriteMeal {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.name === 'string'
    && typeof value.thumbnailUrl === 'string'
    && typeof value.category === 'string'
    && (value.note === undefined || typeof value.note === 'string')
    && (value.photoUri === undefined || typeof value.photoUri === 'string');
}

function storageKey(ownerId: number) {
  return `${STORAGE_PREFIX}${ownerId}`;
}

export async function loadFavouriteRecipes(ownerId: number): Promise<FavouriteMeal[]> {
  const raw = await AsyncStorage.getItem(storageKey(ownerId));
  if (raw === null) return [];

  let snapshot: unknown;
  try {
    snapshot = JSON.parse(raw);
  } catch {
    throw new FavouriteStorageError('Saved favourites could not be read because the data is malformed.');
  }

  if (!isRecord(snapshot)
    || snapshot.version !== SCHEMA_VERSION
    || !Array.isArray(snapshot.recipes)
    || !snapshot.recipes.every(isFavouriteMeal)) {
    throw new FavouriteStorageError();
  }

  const seenIds = new Set<string>();
  return snapshot.recipes.filter(recipe => {
    if (seenIds.has(recipe.id)) return false;
    seenIds.add(recipe.id);
    return true;
  }).map(refreshSriLankanRecipeImage);
}

export async function saveFavouriteRecipes(ownerId: number, recipes: FavouriteMeal[]): Promise<void> {
  const snapshot: FavouriteCollectionSnapshot = { version: SCHEMA_VERSION, recipes };
  await AsyncStorage.setItem(storageKey(ownerId), JSON.stringify(snapshot));
}

export function enqueueFavouriteWrite<T>(ownerId: number, write: () => Promise<T>): Promise<T> {
  const previous = ownerWriteQueues.get(ownerId) ?? Promise.resolve();
  const current = previous.then(write, write);
  const settled = current.then(() => undefined, () => undefined);
  ownerWriteQueues.set(ownerId, settled);
  void settled.finally(() => {
    if (ownerWriteQueues.get(ownerId) === settled) ownerWriteQueues.delete(ownerId);
  });
  return current;
}

export async function clearTemporaryCookbook(ownerId: number, removePhoto: (uri: string) => Promise<void>) {
  if (ownerId >= 0) throw new Error('Only a temporary cookbook can be cleared at sign-out.');
  await enqueueFavouriteWrite(ownerId, async () => {
    const records = await loadFavouriteRecipes(ownerId);
    const photos = new Set(records.flatMap(recipe => recipe.photoUri ? [recipe.photoUri] : []));
    for (const uri of photos) await removePhoto(uri);
    await AsyncStorage.removeItem(storageKey(ownerId));
  });
}
