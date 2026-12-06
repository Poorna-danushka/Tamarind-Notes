import type { MealCategory, MealDetails, MealSummary } from '../types';

export class MealDataError extends Error {
  constructor(message = 'The recipe service returned data in an unexpected format.') {
    super(message);
    this.name = 'MealDataError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredText(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

export function normalizeMealSummaries(payload: unknown, requestedCategory: string): MealSummary[] {
  if (!isRecord(payload) || !('meals' in payload)) throw new MealDataError();
  if (payload.meals === null) return [];
  if (!Array.isArray(payload.meals)) throw new MealDataError();

  const categoryFallback = requiredText(requestedCategory);
  const summaries: MealSummary[] = [];
  const seenIds = new Set<string>();

  for (const meal of payload.meals) {
    if (!isRecord(meal)) throw new MealDataError();

    const id = requiredText(meal.idMeal);
    const name = requiredText(meal.strMeal);
    const thumbnailUrl = requiredText(meal.strMealThumb);
    const category = requiredText(meal.strCategory) ?? categoryFallback;
    if (!id || !name || !thumbnailUrl || !category) throw new MealDataError();
    if (seenIds.has(id)) continue;

    seenIds.add(id);
    summaries.push({ id, name, thumbnailUrl, category });
  }

  return summaries;
}

export function normalizeMealCategories(payload: unknown): MealCategory[] {
  if (!isRecord(payload) || !('meals' in payload)) throw new MealDataError();
  if (payload.meals === null) return [];
  if (!Array.isArray(payload.meals)) throw new MealDataError();

  const categories: MealCategory[] = [];
  const seen = new Set<string>();
  for (const value of payload.meals) {
    if (!isRecord(value)) throw new MealDataError();
    const category = requiredText(value.strCategory);
    if (!category) throw new MealDataError();
    const normalizedCategory = category.toLocaleLowerCase();
    if (seen.has(normalizedCategory)) continue;
    seen.add(normalizedCategory);
    categories.push(category);
  }

  return categories;
}

export function normalizeMealDetails(payload: unknown): MealDetails | null {
  if (!isRecord(payload) || !('meals' in payload)) throw new MealDataError();
  if (payload.meals === null) return null;
  if (!Array.isArray(payload.meals)) throw new MealDataError();
  if (payload.meals.length === 0) return null;
  if (payload.meals.length !== 1 || !isRecord(payload.meals[0])) throw new MealDataError();

  const meal = payload.meals[0];
  const id = requiredText(meal.idMeal);
  const name = requiredText(meal.strMeal);
  const thumbnailUrl = requiredText(meal.strMealThumb);
  const category = requiredText(meal.strCategory);
  const instructions = requiredText(meal.strInstructions);
  if (!id || !name || !thumbnailUrl || !category || !instructions) throw new MealDataError();

  const ingredients = Array.from({ length: 20 }, (_, index) => index + 1).flatMap(slot => {
    const rawName = meal[`strIngredient${slot}`];
    if (rawName === null || rawName === undefined || rawName === '') return [];
    if (typeof rawName !== 'string') throw new MealDataError();
    const ingredientName = rawName.trim();
    if (!ingredientName) return [];

    const rawMeasure = meal[`strMeasure${slot}`];
    if (rawMeasure !== null && rawMeasure !== undefined && typeof rawMeasure !== 'string') {
      throw new MealDataError();
    }

    return [{ name: ingredientName, measure: typeof rawMeasure === 'string' ? rawMeasure.trim() : '' }];
  });

  return { id, name, thumbnailUrl, category, instructions, ingredients };
}
