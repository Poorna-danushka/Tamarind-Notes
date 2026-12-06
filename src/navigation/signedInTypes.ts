import type { NavigatorScreenParams } from '@react-navigation/native';

export type SignedInTabParamList = {
  Home: undefined;
  Favourites: undefined;
};

export type SignedInStackParamList = {
  Tabs: NavigatorScreenParams<SignedInTabParamList> | undefined;
  RecipeDetails: { recipeId: string };
};
