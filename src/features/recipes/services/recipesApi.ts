import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { normalizeMealCategories, normalizeMealDetails, normalizeMealSummaries } from './mealNormalizer';
import { isSnapshotStale, MEAL_DETAILS_MAX_AGE_MS, MEAL_LIST_MAX_AGE_MS } from './recipeCachePolicy';
import type { MealCategory, MealDetails, MealSummary } from '../types';

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1/';

type RecipeCacheRootState = {
  recipeCache?: {
    listFetchedAt?: Record<string, number>;
    detailsFetchedAt?: Record<string, number>;
  };
};

export const recipesApi = createApi({
  reducerPath: 'recipesApi',
  baseQuery: fetchBaseQuery({ baseUrl: BASE_URL }),
  endpoints: builder => ({
    getMealCategories: builder.query<MealCategory[], void>({
      query: () => 'list.php?c=list',
      transformResponse: normalizeMealCategories,
    }),
    getMealsByCategory: builder.query<MealSummary[], string>({
      query: category => ({ url: 'filter.php', params: { c: category } }),
      transformResponse: (payload, _meta, category) => normalizeMealSummaries(payload, category),
      forceRefetch: ({ currentArg, state }) => {
        const fetchedAt = currentArg === undefined
          ? undefined
          : (state as RecipeCacheRootState).recipeCache?.listFetchedAt?.[currentArg];
        return isSnapshotStale(fetchedAt, MEAL_LIST_MAX_AGE_MS);
      },
    }),
    getMealDetails: builder.query<MealDetails | null, string>({
      query: recipeId => ({ url: 'lookup.php', params: { i: recipeId } }),
      transformResponse: normalizeMealDetails,
      forceRefetch: ({ currentArg, state }) => {
        const fetchedAt = currentArg === undefined
          ? undefined
          : (state as RecipeCacheRootState).recipeCache?.detailsFetchedAt?.[currentArg];
        return isSnapshotStale(fetchedAt, MEAL_DETAILS_MAX_AGE_MS);
      },
    }),
  }),
});

export const { useGetMealCategoriesQuery, useGetMealsByCategoryQuery, useGetMealDetailsQuery } = recipesApi;
