import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError, FetchBaseQueryMeta } from '@reduxjs/toolkit/query';
import { normalizeMealCategories, normalizeMealDetails, normalizeMealSummaries } from './mealNormalizer';
import { isSnapshotStale, MEAL_DETAILS_MAX_AGE_MS, MEAL_LIST_MAX_AGE_MS } from './recipeCachePolicy';
import { recipeReadObserved } from '../../network/networkSlice';
import type { MealCategory, MealDetails, MealSummary } from '../types';
import { RECIPE_API_BASE_URL } from '../../../config/apiConfig';

type RecipeCacheRootState = {
  recipeCache?: {
    listFetchedAt?: Record<string, number>;
    detailsFetchedAt?: Record<string, number>;
  };
};

const fetchRecipes = fetchBaseQuery({ baseUrl: `${RECIPE_API_BASE_URL}/` });

const measuredRecipeQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError, object, FetchBaseQueryMeta> =
  async (args, api, extraOptions) => {
    const startedAt = Date.now();
    const result = await fetchRecipes(args, api, extraOptions);
    const failedNetworkRead = 'error' in result && result.error !== undefined
      && (result.error.status === 'FETCH_ERROR' || result.error.status === 'TIMEOUT_ERROR');
    api.dispatch(recipeReadObserved({ durationMs: Date.now() - startedAt, failed: failedNetworkRead }));
    return result;
  };

export const recipesApi = createApi({
  reducerPath: 'recipesApi',
  baseQuery: measuredRecipeQuery,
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
