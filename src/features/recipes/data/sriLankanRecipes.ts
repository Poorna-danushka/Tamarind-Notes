import type { MealDetails, MealSummary } from '../types';
import { SRI_LANKAN_IMAGE_SOURCE, SRI_LANKAN_RECIPE_IMAGE_URLS } from '../../../config/apiConfig';

export const SRI_LANKAN_RECIPES: MealDetails[] = [
  {
    id: 'lk-kottu-roti',
    name: 'Chicken Kottu Roti',
    thumbnailUrl: SRI_LANKAN_RECIPE_IMAGE_URLS.kottuRoti,
    localImageKey: SRI_LANKAN_IMAGE_SOURCE === 'local' ? 'kottuRoti' : undefined,
    category: 'Sri Lankan',
    ingredients: [
      { name: 'Cooked godhamba roti, sliced', measure: '4' },
      { name: 'Cooked chicken, shredded', measure: '1 cup' },
      { name: 'Cabbage, finely sliced', measure: '1 cup' },
      { name: 'Carrot, grated', measure: '1' },
      { name: 'Leek, sliced', measure: '1' },
      { name: 'Eggs', measure: '2' },
      { name: 'Chicken curry gravy', measure: '1/2 cup' },
      { name: 'Curry powder', measure: '1 tsp' },
      { name: 'Oil', measure: '1 tbsp' },
    ],
    instructions: `Slice the cooked roti into thin strips and set it aside.

Heat the oil in a wide pan. Add the leek, carrot and cabbage and stir-fry until just tender. Add the chicken and curry powder.

Push the mixture to one side, scramble the eggs in the pan, then fold them through the vegetables. Add the roti and curry gravy. Toss over high heat until hot and evenly coated. Serve straight away.`,
  },
  {
    id: 'lk-parippu',
    name: 'Parippu (Sri Lankan Dhal Curry)',
    thumbnailUrl: SRI_LANKAN_RECIPE_IMAGE_URLS.parippu,
    localImageKey: SRI_LANKAN_IMAGE_SOURCE === 'local' ? 'parippu' : undefined,
    category: 'Sri Lankan',
    ingredients: [
      { name: 'Red lentils, rinsed', measure: '1 cup' },
      { name: 'Water', measure: '2 cups' },
      { name: 'Turmeric', measure: '1/2 tsp' },
      { name: 'Coconut milk', measure: '1 cup' },
      { name: 'Onion, sliced', measure: '1 small' },
      { name: 'Green chilli, split', measure: '1' },
      { name: 'Curry leaves', measure: '1 sprig' },
      { name: 'Mustard seeds', measure: '1/2 tsp' },
      { name: 'Salt', measure: 'to taste' },
    ],
    instructions: `Place the lentils, water, turmeric and a little salt in a saucepan. Simmer until the lentils are soft, adding a splash of water if the pan becomes dry.

Stir in the coconut milk and cook gently until creamy. In a small pan, heat a little oil and fry the mustard seeds, onion, chilli and curry leaves until fragrant.

Pour the tempered mixture over the dhal, stir, and serve with rice, string hoppers or pol roti.`,
  },
  {
    id: 'lk-kiribath',
    name: 'Kiribath (Coconut Milk Rice)',
    thumbnailUrl: SRI_LANKAN_RECIPE_IMAGE_URLS.kiribath,
    localImageKey: SRI_LANKAN_IMAGE_SOURCE === 'local' ? 'kiribath' : undefined,
    category: 'Sri Lankan',
    ingredients: [
      { name: 'White rice', measure: '2 cups' },
      { name: 'Water', measure: '4 cups' },
      { name: 'Thick coconut milk', measure: '1 cup' },
      { name: 'Salt', measure: '1 tsp, or to taste' },
    ],
    instructions: `Rinse the rice and place it in a saucepan with the water and salt. Cover and cook over low heat until the grains are very soft and most of the water is absorbed.

Stir in the coconut milk. Cook uncovered, stirring gently, until the rice is thick and creamy.

Spread the rice onto a lightly greased plate or tray. Smooth the top, let it settle for a few minutes, then cut it into diamond shapes. Serve with lunu miris or a curry.`,
  },
  {
    id: 'lk-hoppers',
    name: 'Biththara Appa (Sri Lankan Egg Hoppers)',
    thumbnailUrl: SRI_LANKAN_RECIPE_IMAGE_URLS.hoppers,
    localImageKey: SRI_LANKAN_IMAGE_SOURCE === 'local' ? 'hoppers' : undefined,
    category: 'Sri Lankan',
    ingredients: [
      { name: 'Rice flour', measure: '2 cups' },
      { name: 'Coconut milk', measure: '1 1/2 cups' },
      { name: 'Warm water', measure: '1/2 cup' },
      { name: 'Dry yeast', measure: '1/2 tsp' },
      { name: 'Sugar', measure: '1 tsp' },
      { name: 'Salt', measure: '1/2 tsp' },
      { name: 'Eggs', measure: '1 per hopper' },
    ],
    instructions: `Dissolve the yeast and sugar in the warm water. Leave for about 10 minutes, until foamy.

Whisk the rice flour with the yeast mixture and enough coconut milk to make a smooth, pourable batter. Cover and leave in a warm place until bubbly, about 2 hours. Stir in the salt and remaining coconut milk.

Warm a small curved pan and lightly oil it. Pour in a small ladle of batter and swirl the pan so the batter coats the sides. Crack an egg into the centre, cover and cook until the edges are crisp and the egg is set. Repeat with the remaining batter and eggs.`,
  },
  {
    id: 'lk-watalappam',
    name: 'Watalappam (Jaggery Coconut Custard)',
    thumbnailUrl: SRI_LANKAN_RECIPE_IMAGE_URLS.watalappam,
    localImageKey: SRI_LANKAN_IMAGE_SOURCE === 'local' ? 'watalappam' : undefined,
    category: 'Sri Lankan',
    ingredients: [
      { name: 'Kithul or dark palm jaggery, grated', measure: '200 g' },
      { name: 'Eggs', measure: '4' },
      { name: 'Thick coconut milk', measure: '400 ml' },
      { name: 'Ground cardamom', measure: '1/2 tsp' },
      { name: 'Ground nutmeg', measure: '1/4 tsp' },
      { name: 'Cashews, chopped', measure: '2 tbsp' },
    ],
    instructions: `Warm the jaggery with a spoonful of water until dissolved. Let it cool until just warm.

Whisk the eggs gently. Stir in the coconut milk, cooled jaggery, cardamom and nutmeg. Strain into a heatproof dish and scatter the cashews over the top.

Cover the dish and steam gently until the custard is just set, about 35 to 45 minutes. Cool, then chill before serving.`,
  },
];

export function getSriLankanRecipeSummaries(): MealSummary[] {
  return SRI_LANKAN_RECIPES.map(({ id, name, thumbnailUrl, category, localImageKey }) => ({
    id, name, thumbnailUrl, category, localImageKey,
  }));
}

export function getSriLankanRecipeById(id: string): MealDetails | undefined {
  return SRI_LANKAN_RECIPES.find(recipe => recipe.id === id);
}

export function refreshSriLankanRecipeImage<T extends MealSummary>(recipe: T): T {
  const currentRecipe = getSriLankanRecipeById(recipe.id);
  return currentRecipe
    ? { ...recipe, thumbnailUrl: currentRecipe.thumbnailUrl, localImageKey: currentRecipe.localImageKey }
    : recipe;
}
