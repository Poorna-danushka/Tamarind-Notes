import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { normalizeMealCategories, normalizeMealDetails, normalizeMealSummaries } from './mealNormalizer';
import type { MealCategory, MealDetails, MealSummary } from '../types';

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1/';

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
    }),
    getMealDetails: builder.query<MealDetails | null, string>({
      query: recipeId => ({ url: 'lookup.php', params: { i: recipeId } }),
      transformResponse: normalizeMealDetails,
    }),
  }),
});

export const { useGetMealCategoriesQuery, useGetMealsByCategoryQuery, useGetMealDetailsQuery } = recipesApi;
