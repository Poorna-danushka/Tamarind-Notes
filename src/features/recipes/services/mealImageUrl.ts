import type { ImageQuality } from '../../network/networkQualityPolicy';

const wikimediaWidths = { small: 250, medium: 500, large: 960 };
const wikimediaThumbnail = /^https:\/\/(?:thumb|upload)\.wikimedia\.org\/wikipedia\/commons\/thumb\/[^?#]+\/\d+px-[^/?#]+(?:[?#].*)?$/i;

export function isWikimediaThumbnail(uri: string): boolean {
  return wikimediaThumbnail.test(uri);
}

export function mealImageVariantUrl(sourceUrl: string, quality: ImageQuality): string {
  const suffixStart = sourceUrl.search(/[?#]/);
  const path = suffixStart < 0 ? sourceUrl : sourceUrl.slice(0, suffixStart);
  const suffix = suffixStart < 0 ? '' : sourceUrl.slice(suffixStart);

  if (isWikimediaThumbnail(sourceUrl)) {
    return path.replace(/\/\d+px-([^/]+)$/, '/' + wikimediaWidths[quality] + 'px-$1') + suffix;
  }
  if (!/^https?:\/\/(?:www\.)?themealdb\.com\//i.test(sourceUrl)) return sourceUrl;
  const basePath = path.replace(/\/(?:small|medium|large)\/?$/i, '').replace(/\/+$/, '');
  return `${basePath}/${quality}${suffix}`;
}
