import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Feather from '@expo/vector-icons/Feather';
import { ActivityIndicator, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { ActionButton } from '../../../components/ActionButton';
import { createThemedStyles, useAppTheme } from '../../../theme/AppTheme';
import { editorial, spacing, type } from '../../../theme/tokens';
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
import { shouldStackIngredients } from '../services/ingredientLayoutPolicy';

type Props = NativeStackScreenProps<SignedInStackParamList, 'RecipeDetails'>;

export function RecipeDetailsScreen({ navigation, route }: Props) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const { fontScale } = useWindowDimensions();
  const stackIngredients = shouldStackIngredients(fontScale);
  const { currentData: meal, error, isFetching, refetch } = useGetMealDetailsQuery(route.params.recipeId);
  const fetchedAt = useAppSelector(state => state.recipeCache.detailsFetchedAt[route.params.recipeId]);
  const imageQuality = useAppSelector(state => deriveImageQuality(state.network));
  const favouriteWriteError = useAppSelector(state => state.favourites.writeError?.message);
  const favourite = useAppSelector(state => state.favourites.entities[route.params.recipeId]);
  useReconnectRefresh([{
    key: `meal-details:${route.params.recipeId}`,
    isStale: isSnapshotStale(fetchedAt, MEAL_DETAILS_MAX_AGE_MS),
    isFetching,
    refetch: () => { void refetch(); },
  }]);

  if (isFetching && !meal) {
    return (
      <AuthLayout hasNativeHeader title="Recipe details" description="Loading this recipe...">
        <ActivityIndicator color={colors.accent} size="large" />
      </AuthLayout>
    );
  }

  if (error && !meal) {
    return (
      <AuthLayout hasNativeHeader title="Recipe details" description="We couldn't load this recipe right now.">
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
    return <AuthLayout hasNativeHeader title="Recipe not found" description="This recipe is no longer available." />;
  }

  return (
    <AuthLayout hasNativeHeader
      cover={(
        <RecipeImage
          accessibilityLabel={`${meal.name} recipe`}
          localImageKey={meal.localImageKey}
          uri={mealImageVariantUrl(meal.thumbnailUrl, imageQuality)}
          style={styles.image}
        />
      )}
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
      <View style={styles.actionShelf}>
        <View style={styles.sectionEyebrow}>
          <Feather accessible={false} name="clock" size={15} color={colors.accent} />
          <Text style={styles.eyebrowText}>YOUR NEXT KITCHEN PROJECT</Text>
        </View>
        <FavouriteToggleButton recipe={meal} showLabel />
      </View>
      {favourite ? (
        <View style={styles.noteEditor}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>My cooking journal</Text>
          {favourite.note ? <Text selectable style={styles.body}>{favourite.note}</Text> : null}
          {favourite.photoUri ? <Image accessibilityLabel={`Personal photo for ${meal.name}`}
            source={{ uri: favourite.photoUri }} contentFit="cover" style={styles.personalPhoto} /> : null}
          <ActionButton icon="edit-3" label={favourite.note || favourite.photoUri ? 'Edit note & photo' : 'Add note & photo'}
            onPress={() => navigation.navigate('CookingJournal', { recipeId: meal.id })} />
        </View>
      ) : <Text style={styles.hint}>Save this recipe to add your own note and photo.</Text>}
      {meal.ingredients.length > 0 ? (
        <View style={styles.ingredients}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Ingredients</Text>
          {meal.ingredients.map((ingredient, index) => (
            <View key={`${meal.id}-${ingredient.name}-${index}`} style={[styles.ingredientRow, stackIngredients && styles.stackedIngredientRow]}>
              <Text style={[styles.body, styles.ingredientName]}>{ingredient.name}</Text>
              {ingredient.measure ? <Text style={[styles.measure, stackIngredients && styles.stackedMeasure]}>{ingredient.measure}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}
      <View style={styles.instructions}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Instructions</Text>
        {meal.instructions.split(/(?:\r?\n){2,}/).filter(Boolean).map((paragraph, index) => (
          <Text key={index} selectable style={styles.body}>{paragraph.trim()}</Text>
        ))}
      </View>
    </AuthLayout>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  image: { width: '100%', aspectRatio: 1.52, borderRadius: 24, backgroundColor: colors.rule },
  actionShelf: { gap: spacing.small, padding: spacing.medium, borderRadius: 22, backgroundColor: colors.highlight },
  sectionEyebrow: { flexDirection: 'row', alignItems: 'center', gap: spacing.small },
  eyebrowText: { color: colors.accent, fontSize: 11, letterSpacing: 1, fontWeight: '800' },
  refreshError: { gap: spacing.small },
  refreshErrorText: { color: colors.error, fontSize: type.body },
  hint: { color: colors.muted, fontSize: type.caption, lineHeight: 20 },
  ingredients: { gap: spacing.small, padding: spacing.medium, borderRadius: 24, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  ingredientName: { flex: 1, minWidth: 0 },
  ingredientRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.medium, paddingVertical: spacing.small, borderBottomWidth: 1, borderBottomColor: colors.rule },
  stackedIngredientRow: { flexDirection: 'column', gap: spacing.small },
  measure: { color: colors.muted, fontSize: type.body, flexShrink: 1, maxWidth: '45%', textAlign: 'right' },
  stackedMeasure: { maxWidth: '100%', textAlign: 'left' },
  instructions: { gap: spacing.small },
  noteEditor: { gap: spacing.medium, backgroundColor: colors.wash, borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule, padding: spacing.medium },
  personalPhoto: { width: '100%', height: 220, borderRadius: 18, backgroundColor: colors.rule },
  sectionTitle: { color: colors.ink, fontFamily: editorial, fontSize: 23, fontWeight: '800', letterSpacing: -0.3 },
  body: { color: colors.ink, fontSize: type.body, lineHeight: 25 },
}));
