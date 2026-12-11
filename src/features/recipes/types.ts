export type MealSummary = {
  id: string;
  name: string;
  thumbnailUrl: string;
  category: string;
};

export type FavouriteMeal = MealSummary & {
  note?: string;
  photoUri?: string;
};

export type MealCategory = string;

export type MealIngredient = {
  name: string;
  measure: string;
};

export type MealDetails = MealSummary & {
  instructions: string;
  ingredients: MealIngredient[];
};
