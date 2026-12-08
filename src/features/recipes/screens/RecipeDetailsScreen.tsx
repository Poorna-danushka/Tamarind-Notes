import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '../../../components/ActionButton';
import { colors, spacing, type } from '../../../theme/tokens';
import { AuthLayout } from '../../auth/components/AuthLayout';
import type { SignedInStackParamList } from '../../../navigation/signedInTypes';
import { useGetMealDetailsQuery } from '../services/recipesApi';
import { isSnapshotStale, MEAL_DETAILS_MAX_AGE_MS } from '../services/recipeCachePolicy';
import { useAppSelector } from '../../../state/hooks';
import { useReconnectRefresh } from '../../network/useReconnectRefresh';
import { deriveImageQuality } from '../../network/networkQualityPolicy';
import { mealImageVariantUrl } from '../services/mealImageUrl';
import { RecipeImage } from '../../../components/RecipeImage';
import { FavouriteToggleButton } from '../../favourites/components/FavouriteToggleButton';

type Props = NativeStackScreenProps<SignedInStackParamList, 'RecipeDetails'>;

export function RecipeDetailsScreen({ route }: Props) {
  const { currentData: meal, error, isFetching, refetch } = useGetMealDetailsQuery(route.params.recipeId);
  const fetchedAt = useAppSelector(state => state.recipeCache.detailsFetchedAt[route.params.recipeId]);
  const imageQuality = useAppSelector(state => deriveImageQuality(state.network));
  const favouriteWriteError = useAppSelector(state => state.favourites.writeError?.message);
  useReconnectRefresh([{
    key: `meal-details:${route.params.recipeId}`,
    isStale: isSnapshotStale(fetchedAt, MEAL_DETAILS_MAX_AGE_MS),
    isFetching,
    refetch: () => { void refetch(); },
  }]);

  if (isFetching && !meal) {
    return (
      <AuthLayout title="Recipe details" description="Loading this recipe...">
        <ActivityIndicator color={colors.accent} size="large" />
      </AuthLayout>
    );
  }

  if (error && !meal) {
    return (
      <AuthLayout title="Recipe details" description="We couldn't load this recipe right now.">
        <ActionButton
          accessibilityHint="Retries loading this recipe"
          icon="refresh-cw"
          label="Retry"
          onPress={() => { void refetch(); }}
        />
      </AuthLayout>
    );
  }

  if (!meal) {
    return <AuthLayout title="Recipe not found" description="This recipe is no longer available." />;
  }

  return (
    <AuthLayout
      title={meal.name}
      description={meal.category}>
      {error ? (
        <View style={styles.refreshError}>
          <Text accessibilityLiveRegion="polite" style={styles.refreshErrorText}>Showing the saved recipe. We couldn&apos;t refresh it.</Text>
          <ActionButton
            accessibilityHint="Retries refreshing this saved recipe"
            icon="refresh-cw"
            label="Retry"
            onPress={() => { void refetch(); }}
          />
        </View>
      ) : null}
      {favouriteWriteError ? <Text accessibilityLiveRegion="assertive" style={styles.refreshErrorText}>{favouriteWriteError}</Text> : null}
      <FavouriteToggleButton recipe={meal} showLabel />
      <RecipeImage
        accessibilityLabel={`${meal.name} recipe`}
        uri={mealImageVariantUrl(meal.thumbnailUrl, imageQuality)}
        style={styles.image}
      />
      {meal.ingredients.length > 0 ? (
        <View style={styles.ingredients}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Ingredients</Text>
          {meal.ingredients.map((ingredient, index) => (
            <View key={`${meal.id}-${ingredient.name}-${index}`} style={styles.ingredientRow}>
              <Text style={styles.body}>{ingredient.name}</Text>
              {ingredient.measure ? <Text style={styles.measure}>{ingredient.measure}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}
      <View style={styles.instructions}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Instructions</Text>
        <Text style={styles.body}>{meal.instructions}</Text>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 240, borderRadius: 12, backgroundColor: colors.rule },
  refreshError: { gap: spacing.small },
  refreshErrorText: { color: colors.error, fontSize: type.body },
  ingredients: { gap: spacing.small },
  ingredientRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.medium, paddingVertical: spacing.small, borderBottomWidth: 1, borderBottomColor: colors.rule },
  measure: { color: colors.muted, fontSize: type.body, flexShrink: 0 },
  instructions: { gap: spacing.small },
  sectionTitle: { color: colors.ink, fontSize: type.lead, fontWeight: '700' },
  body: { color: colors.ink, fontSize: type.body, lineHeight: 25 },
});
