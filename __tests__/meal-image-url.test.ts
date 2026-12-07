import { describe, expect, it } from '@jest/globals';
import { mealImageVariantUrl } from '../src/features/recipes/services/mealImageUrl';

describe('mealImageVariantUrl', () => {
  it('selects the requested server-sized meal thumbnail variant', () => {
    expect(mealImageVariantUrl('https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg', 'small'))
      .toBe('https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg/small');
    expect(mealImageVariantUrl('https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg', 'medium'))
      .toBe('https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg/medium');
    expect(mealImageVariantUrl('https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg', 'large'))
      .toBe('https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg/large');
  });

  it('replaces an existing size and keeps URL query parameters intact', () => {
    expect(mealImageVariantUrl('https://example.com/meal.jpg/large?token=123', 'small'))
      .toBe('https://example.com/meal.jpg/small?token=123');
  });

  it('leaves local image sources unchanged', () => {
    expect(mealImageVariantUrl('file:///photos/meal.jpg', 'small')).toBe('file:///photos/meal.jpg');
  });
});
