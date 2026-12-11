import type { ImageQuality } from '../../network/networkQualityPolicy';

export function mealImageVariantUrl(sourceUrl: string, quality: ImageQuality): string {
  if (!/^https?:\/\/(?:www\.)?themealdb\.com\//i.test(sourceUrl)) return sourceUrl;

  const suffixStart = sourceUrl.search(/[?#]/);
  const path = suffixStart < 0 ? sourceUrl : sourceUrl.slice(0, suffixStart);
  const suffix = suffixStart < 0 ? '' : sourceUrl.slice(suffixStart);
  const basePath = path.replace(/\/(?:small|medium|large)\/?$/i, '').replace(/\/+$/, '');

  return `${basePath}/${quality}${suffix}`;
}
