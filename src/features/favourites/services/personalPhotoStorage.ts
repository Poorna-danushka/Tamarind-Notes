import { Directory, File, Paths } from 'expo-file-system';
import { replaceOwnedPhoto } from './photoReplacement';

const photoDirectory = new Directory(Paths.document, 'favourite-photos');

export async function copyFavouritePhotoToDocuments(sourceUri: string, recipeId: string): Promise<string> {
  if (!photoDirectory.exists) photoDirectory.create({ intermediates: true, idempotent: true });
  const source = new File(sourceUri);
  const extension = source.extension || '.jpg';
  const destination = new File(photoDirectory, `${recipeId}-${Date.now()}${extension}`);
  await source.copy(destination);
  return destination.uri;
}

export async function deleteFavouritePhotoFromDocuments(uri: string): Promise<void> {
  if (!uri.startsWith(photoDirectory.uri)) return;
  const file = new File(uri);
  if (file.exists) await file.delete();
}

export const replaceFavouritePhoto = (
  sourceUri: string,
  recipeId: string,
  previousUri: string | undefined,
  persist: (ownedUri: string) => Promise<void>,
) => replaceOwnedPhoto(sourceUri, recipeId, previousUri, persist, {
  copy: copyFavouritePhotoToDocuments,
  remove: deleteFavouritePhotoFromDocuments,
});
