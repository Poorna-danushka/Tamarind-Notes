import { describe, expect, it } from '@jest/globals';
import { canFetchRecipeImage, recipeImageCacheCandidates, recipeImageMode } from '../src/features/recipes/services/recipeImagePolicy';

describe('canFetchRecipeImage', () => {
  it('allows a low-quality remote image while reachability is unknown', () => {
    expect(canFetchRecipeImage(null, null)).toBe(true);
    expect(canFetchRecipeImage(true, null)).toBe(true);
  });

  it('blocks remote images when either network signal confirms offline', () => {
    expect(canFetchRecipeImage(false, null)).toBe(false);
    expect(canFetchRecipeImage(true, false)).toBe(false);
  });
});

describe('recipeImageCacheCandidates', () => {
  it('checks the selected thumbnail size, alternate sizes and original URL', () => {
    expect(recipeImageCacheCandidates('https://www.themealdb.com/images/media/meals/dish.jpg/medium?key=1')).toEqual([
      'https://www.themealdb.com/images/media/meals/dish.jpg/medium?key=1',
      'https://www.themealdb.com/images/media/meals/dish.jpg/small?key=1',
      'https://www.themealdb.com/images/media/meals/dish.jpg/large?key=1',
      'https://www.themealdb.com/images/media/meals/dish.jpg?key=1',
    ]);
    expect(recipeImageCacheCandidates('https://images.example/dish.jpg/medium?key=1'))
      .toEqual(['https://images.example/dish.jpg/medium?key=1']);
  });

  it('leaves non-variant sources unchanged', () => {
    expect(recipeImageCacheCandidates('file:///photos/dish.jpg')).toEqual(['file:///photos/dish.jpg']);
  });
});

describe('recipeImageMode', () => {
  it('uses the disk-cached image when offline and it exists', () => {
    expect(recipeImageMode(false, true)).toBe('cached');
  });

  it('uses a placeholder offline when the image cache misses', () => {
    expect(recipeImageMode(false, false)).toBe('placeholder');
  });

  it('loads the URL online so expo-image can cache it to disk', () => {
    expect(recipeImageMode(true, false)).toBe('remote');
    expect(recipeImageMode(true, true)).toBe('remote');
  });
});

it('can reuse a different Wikimedia size or the previous 1280px public image offline', () => {
  const base = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Kottu.jpg/';
  expect(recipeImageCacheCandidates(base + '500px-Kottu.jpg')).toEqual(
    [500, 250, 960, 1280].map(width => base + width + 'px-Kottu.jpg'));
});
