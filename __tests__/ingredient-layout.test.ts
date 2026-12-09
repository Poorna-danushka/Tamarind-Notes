import { describe, expect, it } from '@jest/globals';
import { shouldStackIngredients } from '../src/features/recipes/services/ingredientLayoutPolicy';

describe('shouldStackIngredients', () => {
  it('keeps ingredient names and measures in columns at regular text scale', () => {
    expect(shouldStackIngredients(1)).toBe(false);
    expect(shouldStackIngredients(1.2)).toBe(false);
  });

  it('stacks ingredient names and measures at large text scale', () => {
    expect(shouldStackIngredients(1.25)).toBe(true);
    expect(shouldStackIngredients(1.5)).toBe(true);
  });
});
