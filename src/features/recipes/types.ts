export type MealSummary = {
  id: string;
  name: string;
  thumbnailUrl: string;
  category: string;
};

export type MealCategory = string;

export type MealDetails = MealSummary & {
  instructions: string;
};
