import { describe, expect, it } from '@jest/globals';
import { MealDataError, normalizeMealCategories, normalizeMealDetails, normalizeMealSummaries } from '../src/features/recipes/services/mealNormalizer';

describe('normalizeMealSummaries', () => {
  it('normalizes meals and supplies their requested category', () => {
    expect(normalizeMealSummaries({
      meals: [{
        idMeal: '52772',
        strMeal: 'Teriyaki Chicken Casserole',
        strMealThumb: 'https://www.themealdb.com/images/media/meals/example.jpg',
      }],
    }, 'Chicken')).toEqual([{
      id: '52772',
      name: 'Teriyaki Chicken Casserole',
      thumbnailUrl: 'https://www.themealdb.com/images/media/meals/example.jpg',
      category: 'Chicken',
    }]);
  });

  it('removes duplicate meal IDs while preserving the first result', () => {
    const first = { idMeal: '52772', strMeal: 'First name', strMealThumb: 'https://example.com/first.jpg' };
    const duplicate = { idMeal: '52772', strMeal: 'Duplicate name', strMealThumb: 'https://example.com/second.jpg' };

    expect(normalizeMealSummaries({ meals: [first, duplicate] }, 'Chicken')).toEqual([{
      id: '52772',
      name: 'First name',
      thumbnailUrl: 'https://example.com/first.jpg',
      category: 'Chicken',
    }]);
  });

  it('treats a null meals result as a valid empty list', () => {
    expect(normalizeMealSummaries({ meals: null }, 'Chicken')).toEqual([]);
  });

  it('throws a controlled error for malformed payloads or meal rows', () => {
    expect(() => normalizeMealSummaries({ meals: 'not a list' }, 'Chicken')).toThrow(MealDataError);
    expect(() => normalizeMealSummaries({ meals: [{ idMeal: '1', strMeal: '', strMealThumb: null }] }, 'Chicken')).toThrow(MealDataError);
  });

  it('normalizes and deduplicates category names', () => {
    expect(normalizeMealCategories({ meals: [
      { strCategory: 'Beef' },
      { strCategory: 'Chicken' },
      { strCategory: 'beef' },
    ] })).toEqual(['Beef', 'Chicken']);
  });

  it('normalizes full recipe details and preserves the selected ID', () => {
    expect(normalizeMealDetails({ meals: [{
      idMeal: '52772',
      strMeal: 'Teriyaki Chicken Casserole',
      strMealThumb: 'https://example.com/meal.jpg',
      strCategory: 'Chicken',
      strInstructions: 'Bake until cooked through.',
      strIngredient2: 'Chicken',
      strMeasure2: '2 pounds',
      strIngredient20: 'Lime',
      strMeasure20: '1',
    }] })).toEqual({
      id: '52772',
      name: 'Teriyaki Chicken Casserole',
      thumbnailUrl: 'https://example.com/meal.jpg',
      category: 'Chicken',
      instructions: 'Bake until cooked through.',
      ingredients: [
        { name: 'Chicken', measure: '2 pounds' },
        { name: 'Lime', measure: '1' },
      ],
    });
  });

  it('keeps measures paired when ingredient slots are blank', () => {
    expect(normalizeMealDetails({ meals: [{
      idMeal: '1',
      strMeal: 'Soup',
      strMealThumb: 'https://example.com/soup.jpg',
      strCategory: 'Chicken',
      strInstructions: 'Cook gently.',
      strIngredient1: '',
      strMeasure1: '1 tsp',
      strIngredient2: 'Chicken',
      strMeasure2: '2 pounds',
      strIngredient4: 'Salt',
      strMeasure4: '',
    }] })?.ingredients).toEqual([
      { name: 'Chicken', measure: '2 pounds' },
      { name: 'Salt', measure: '' },
    ]);
  });

  it('normalizes ingredient whitespace and ignores whitespace-only slots', () => {
    expect(normalizeMealDetails({ meals: [{
      idMeal: '2',
      strMeal: 'Curry',
      strMealThumb: 'https://example.com/curry.jpg',
      strCategory: 'Vegetarian',
      strInstructions: 'Simmer gently.',
      strIngredient1: '  Lentils  ',
      strMeasure1: '  1 cup  ',
      strIngredient2: '   ',
      strMeasure2: '2 cups',
    }] })?.ingredients).toEqual([{ name: 'Lentils', measure: '1 cup' }]);
  });

  it('returns null for an empty details response and rejects malformed detail rows', () => {
    expect(normalizeMealDetails({ meals: [] })).toBeNull();
    expect(() => normalizeMealDetails({ meals: 'not a list' })).toThrow(MealDataError);
    expect(() => normalizeMealDetails({ meals: [{ idMeal: '1' }, { idMeal: '2' }] })).toThrow(MealDataError);
  });

  it('returns null when Details has no matching recipe', () => {
    expect(normalizeMealDetails({ meals: null })).toBeNull();
  });
});
