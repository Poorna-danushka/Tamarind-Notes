import { isWikimediaThumbnail, mealImageVariantUrl } from './mealImageUrl';

export type RecipeImageMode = 'remote' | 'cached' | 'placeholder';

export function canFetchRecipeImage(isConnected: boolean | null, isInternetReachable: boolean | null): boolean {
  return isConnected !== false && isInternetReachable !== false;
}

export function recipeImageCacheCandidates(uri: string): string[] {
  if (isWikimediaThumbnail(uri)) {
    return [...new Set([uri, ...(['small', 'medium', 'large'] as const).map(size => mealImageVariantUrl(uri, size)),
      uri.replace(/\/\d+px-([^/?#]+)([?#].*)?$/, '/1280px-$1$2')])];
  }
  const suffixStart = uri.search(/[?#]/);
  const path = suffixStart < 0 ? uri : uri.slice(0, suffixStart);
  const suffix = suffixStart < 0 ? '' : uri.slice(suffixStart);
  if (!/^https?:\/\/(?:www\.)?themealdb\.com\/images\/media\/meals\//i.test(path)) return [uri];

  const basePath = path.replace(/\/(?:small|medium|large)$/i, '');
  if (basePath === path) return [uri];

  return [...new Set([
    uri,
    `${basePath}/small${suffix}`,
    `${basePath}/medium${suffix}`,
    `${basePath}/large${suffix}`,
    `${basePath}${suffix}`,
  ])];
}

export function recipeImageMode(isOnline: boolean, hasCachedImage: boolean): RecipeImageMode {
  if (isOnline) return 'remote';
  return hasCachedImage ? 'cached' : 'placeholder';
}
