export async function replaceOwnedPhoto(
  sourceUri: string,
  recipeId: string,
  previousUri: string | undefined,
  persist: (ownedUri: string) => Promise<void>,
  storage: {
    copy: (source: string, recipe: string) => Promise<string>;
    remove: (uri: string) => Promise<void>;
  },
): Promise<void> {
  const ownedUri = await storage.copy(sourceUri, recipeId);
  try {
    await persist(ownedUri);
  } catch (error) {
    await storage.remove(ownedUri).catch(() => undefined);
    throw error;
  }
  if (previousUri) await storage.remove(previousUri).catch(() => undefined);
}
