import { describe, expect, it } from '@jest/globals';
import { recipeImageMode } from '../src/features/recipes/services/recipeImagePolicy';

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
