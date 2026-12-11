import type { NavigatorScreenParams } from '@react-navigation/native';

export type SignedInTabParamList = {
  Home: undefined;
  Favourites: undefined;
  Profile: undefined;
};

export type SignedInStackParamList = {
  Tabs: NavigatorScreenParams<SignedInTabParamList> | undefined;
  CookingJournal: { recipeId: string };
  RecipeDetails: { recipeId: string };
};
