import { Directory, File, Paths } from 'expo-file-system';

const photoDirectory = new Directory(Paths.document, 'favourite-photos');

export async function copyFavouritePhotoToDocuments(sourceUri: string, recipeId: string): Promise<string> {
  if (!photoDirectory.exists) photoDirectory.create({ intermediates: true, idempotent: true });
  const source = new File(sourceUri);
  const extension = source.extension || '.jpg';
  const destination = new File(photoDirectory, `${recipeId}-${Date.now()}${extension}`);
  await source.copy(destination);
  return destination.uri;
}
