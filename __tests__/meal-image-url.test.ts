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

  it('leaves non-TheMealDB photo URLs unchanged', () => {
    expect(mealImageVariantUrl('https://example.com/meal.jpg/large?token=123', 'small'))
      .toBe('https://example.com/meal.jpg/large?token=123');
  });

  it('leaves local image sources unchanged', () => {
    expect(mealImageVariantUrl('file:///photos/meal.jpg', 'small')).toBe('file:///photos/meal.jpg');
  });
});

it('selects Wikimedia thumbnail widths without rewriting the filename or query', () => {
  const base = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Kottu.jpg/';
  for (const [quality, width] of [['small', 250], ['medium', 500], ['large', 960]] as const) {
    expect(mealImageVariantUrl(base + '1280px-Kottu.jpg?version=1', quality))
      .toBe(base + width + 'px-Kottu.jpg?version=1');
  }
});
