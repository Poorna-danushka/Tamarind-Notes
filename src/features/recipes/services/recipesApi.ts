import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError, FetchBaseQueryMeta } from '@reduxjs/toolkit/query';
import { normalizeMealCategories, normalizeMealDetails, normalizeMealSummaries } from './mealNormalizer';
import { isSnapshotStale, MEAL_DETAILS_MAX_AGE_MS, MEAL_LIST_MAX_AGE_MS } from './recipeCachePolicy';
import { recipeReadObserved } from '../../network/networkSlice';
import type { MealCategory, MealDetails, MealSummary } from '../types';
import { getSriLankanRecipeById, getSriLankanRecipeSummaries } from '../data/sriLankanRecipes';
import { RECIPE_API_BASE_URL } from '../../../config/apiConfig';

type RecipeCacheRootState = {
  recipeCache?: {
    listFetchedAt?: Record<string, number>;
    detailsFetchedAt?: Record<string, number>;
  };
};

const fetchRecipes = fetchBaseQuery({ baseUrl: `${RECIPE_API_BASE_URL}/` });
export const SRI_LANKAN_AREA = 'Sri Lankan';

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
    getMealsByFilter: builder.query<MealSummary[], string>({
      query: category => category === SRI_LANKAN_AREA
        ? ({ url: 'filter.php', params: { a: category } })
        : ({ url: 'filter.php', params: { c: category } }),
      transformResponse: (payload, _meta, category) => {
        const meals = normalizeMealSummaries(payload, category);
        if (category !== SRI_LANKAN_AREA) return meals;

        const knownIds = new Set(meals.map(meal => meal.id));
        const knownNames = new Set(meals.map(meal => meal.name.toLocaleLowerCase()));
        const localPicks = getSriLankanRecipeSummaries().filter(meal =>
          !knownIds.has(meal.id) && !knownNames.has(meal.name.toLocaleLowerCase()));
        return [...localPicks, ...meals];
      },
      forceRefetch: ({ currentArg, state }) => {
        const fetchedAt = currentArg === undefined
          ? undefined
          : (state as RecipeCacheRootState).recipeCache?.listFetchedAt?.[currentArg];
        return isSnapshotStale(fetchedAt, MEAL_LIST_MAX_AGE_MS);
      },
    }),
    getMealDetails: builder.query<MealDetails | null, string>({
      async queryFn(recipeId, _queryApi, _extraOptions, baseQuery) {
        const localRecipe = getSriLankanRecipeById(recipeId);
        if (localRecipe) return { data: localRecipe };

        const response = await baseQuery({ url: 'lookup.php', params: { i: recipeId } });
        if (response.error !== undefined) return { error: response.error };
        if (!('data' in response)) {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: 'The recipe service returned an empty response.',
            },
          };
        }
        try {
          return { data: normalizeMealDetails(response.data) };
        } catch (error) {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: error instanceof Error ? error.message : 'The recipe service returned invalid data.',
            },
          };
        }
      },
      forceRefetch: ({ currentArg, state }) => {
        const fetchedAt = currentArg === undefined
          ? undefined
          : (state as RecipeCacheRootState).recipeCache?.detailsFetchedAt?.[currentArg];
        return isSnapshotStale(fetchedAt, MEAL_DETAILS_MAX_AGE_MS);
      },
    }),
  }),
});

export const { useGetMealCategoriesQuery, useGetMealsByFilterQuery, useGetMealDetailsQuery } = recipesApi;
