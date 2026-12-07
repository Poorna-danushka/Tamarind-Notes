export type RecipeImageMode = 'remote' | 'cached' | 'placeholder';

export function recipeImageMode(isOnline: boolean, hasCachedImage: boolean): RecipeImageMode {
  if (isOnline) return 'remote';
  return hasCachedImage ? 'cached' : 'placeholder';
}
