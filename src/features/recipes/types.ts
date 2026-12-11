export type SriLankanRecipeImageKey = 'kottuRoti' | 'parippu' | 'kiribath' | 'hoppers' | 'watalappam';

export type MealSummary = {
  id: string;
  name: string;
  thumbnailUrl: string;
  category: string;
  localImageKey?: SriLankanRecipeImageKey;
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
