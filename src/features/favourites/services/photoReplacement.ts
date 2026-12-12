export async function replaceOwnedPhoto(
  sourceUri: string,
  recipeId: string,
  previousUri: string | undefined,
  persist: (ownedUri: string) => Promise<void>,
  storage: {
    copy: (source: string, recipe: string) => Promise<string>;
    remove: (uri: string) => Promise<void>;
  },
): Promise<'saved' | 'saved-with-old-file'> {
  const ownedUri = await storage.copy(sourceUri, recipeId);
  try {
    await persist(ownedUri);
  } catch (error) {
    await storage.remove(ownedUri).catch(() => undefined);
    throw error;
  }
  if (previousUri) {
    try {
      await storage.remove(previousUri);
    } catch {
      return 'saved-with-old-file';
    }
  }
  return 'saved';
}
