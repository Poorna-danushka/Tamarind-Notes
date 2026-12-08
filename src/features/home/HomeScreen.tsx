import { AppearanceSwitch } from '../../components/AppearanceSwitch';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton } from '../../components/ActionButton';
import { sessionMissing } from '../auth/authSlice';
import { clearAuthTokens } from '../auth/services/secureTokenStorage';
import { createThemedStyles, useAppTheme } from '../../theme/AppTheme';
import { spacing, type } from '../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { useGetMealCategoriesQuery, useGetMealsByCategoryQuery } from '../recipes/services/recipesApi';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { SignedInStackParamList, SignedInTabParamList } from '../../navigation/signedInTypes';
import { MealCard } from './components/MealCard';
import { useReconnectRefresh } from '../network/useReconnectRefresh';
import { isSnapshotStale, MEAL_LIST_MAX_AGE_MS } from '../recipes/services/recipeCachePolicy';
import { deriveImageQuality } from '../network/networkQualityPolicy';

const DEFAULT_CATEGORY = 'Chicken';

type Props = CompositeScreenProps<
  BottomTabScreenProps<SignedInTabParamList, 'Home'>,
  NativeStackScreenProps<SignedInStackParamList>
>;

export function HomeScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const profile = useAppSelector(state => state.auth.profile);
  const favouriteWriteError = useAppSelector(state => state.favourites.writeError?.message);
  const [selectedCategory, setSelectedCategory] = useState(DEFAULT_CATEGORY);
  const {
    currentData: categories,
    error: categoriesError,
    isFetching: isFetchingCategories,
    fulfilledTimeStamp: categoriesFulfilledAt,
    refetch: refetchCategories,
  } = useGetMealCategoriesQuery();
  const {
    currentData: meals,
    error: mealsError,
    isFetching: isFetchingMeals,
    isSuccess: mealsRequestSucceeded,
    refetch: refetchMeals,
  } = useGetMealsByCategoryQuery(selectedCategory);
  const recipeFreshness = useAppSelector(state => state.recipeCache);
  const imageQuality = useAppSelector(state => deriveImageQuality(state.network));
  useReconnectRefresh([
    {
      key: 'meal-categories',
      isStale: isSnapshotStale(categoriesFulfilledAt, MEAL_LIST_MAX_AGE_MS),
      isFetching: isFetchingCategories,
      refetch: () => { void refetchCategories(); },
    },
    {
      key: `meal-list:${selectedCategory}`,
      isStale: isSnapshotStale(recipeFreshness.listFetchedAt[selectedCategory], MEAL_LIST_MAX_AGE_MS),
      isFetching: isFetchingMeals,
      refetch: () => { void refetchMeals(); },
    },
  ]);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string>();

  const signOut = async () => {
    setIsSigningOut(true);
    setSignOutError(undefined);
    try {
      await clearAuthTokens();
      dispatch(sessionMissing());
    } catch {
      setSignOutError('Could not securely sign you out. Please try again.');
      setIsSigningOut(false);
    }
  };

  const emptyComponent = isFetchingMeals && !meals ? (
    <View accessibilityLiveRegion="polite" style={styles.feedback}>
      <ActivityIndicator color={colors.accent} />
      <Text style={styles.feedbackText}>Loading {selectedCategory} recipes...</Text>
    </View>
  ) : mealsRequestSucceeded ? (
    <Text accessibilityLiveRegion="polite" style={styles.emptyMessage}>
      No recipes found in {selectedCategory}. Choose another category to browse.
    </Text>
  ) : undefined;

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={meals ?? []}
        keyExtractor={meal => meal.id}
        renderItem={({ item }) => (
          <MealCard imageQuality={imageQuality} meal={item} onPress={() => navigation.navigate('RecipeDetails', { recipeId: item.id })} />
        )}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={Separator}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        ListHeaderComponent={(
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>
              Welcome back{profile ? `, ${[profile.firstName, profile.lastName].filter(Boolean).join(' ')}` : ''}
            </Text>
            <Text style={styles.description}>Discover recipes to cook and save your favourites with personal notes.</Text>
            <AppearanceSwitch />
            {signOutError ? <Text accessibilityLiveRegion="assertive" style={styles.error}>{signOutError}</Text> : null}
            {favouriteWriteError ? <Text accessibilityLiveRegion="assertive" style={styles.error}>{favouriteWriteError}</Text> : null}
            <ActionButton
              accessibilityHint="Clears your saved sign-in session and returns to Login"
              disabled={isSigningOut}
              icon="log-out"
              label={isSigningOut ? 'Signing out...' : 'Sign out'}
              onPress={signOut}
            />
            <Text accessibilityRole="header" style={styles.sectionTitle}>Browse by category</Text>
            {categoriesError ? (
              <RequestFailure
                message="Could not load recipe categories."
                isRetrying={isFetchingCategories}
                onRetry={() => { void refetchCategories(); }}
              />
            ) : null}
            {isFetchingCategories && !categories ? (
              <View accessibilityLiveRegion="polite" style={styles.categoryLoading}>
                <ActivityIndicator color={colors.accent} />
                <Text style={styles.feedbackText}>Loading categories...</Text>
              </View>
            ) : categories ? (
              <FlatList
                horizontal
                data={categories}
                keyExtractor={category => category}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryList}
                renderItem={({ item: category }) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: category === selectedCategory }}
                    onPress={() => setSelectedCategory(category)}
                    style={[styles.categoryChip, category === selectedCategory && styles.selectedCategoryChip]}>
                    <Text style={[styles.categoryLabel, category === selectedCategory && styles.selectedCategoryLabel]}>
                      {category}
                    </Text>
                  </Pressable>
                )}
              />
            ) : null}
            {mealsError ? (
              <RequestFailure
                message={`Could not load ${selectedCategory} recipes.`}
                isRetrying={isFetchingMeals}
                onRetry={() => { void refetchMeals(); }}
              />
            ) : null}
            <Text accessibilityRole="header" style={styles.sectionTitle}>{selectedCategory} recipes</Text>
          </View>
        )}
        ListEmptyComponent={emptyComponent}
      />
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  list: { flexGrow: 1, padding: spacing.page, paddingBottom: spacing.section },
  header: { gap: spacing.medium, marginBottom: spacing.medium },
  title: { color: colors.ink, fontSize: type.title, fontWeight: '700' },
  description: { color: colors.ink, fontSize: type.lead, lineHeight: 28 },
  sectionTitle: { color: colors.ink, fontSize: type.lead, fontWeight: '700', marginTop: spacing.small },
  error: { color: colors.error, fontSize: type.body },
  separator: { height: spacing.medium },
  categoryLoading: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.small },
  categoryList: { gap: spacing.small, paddingRight: spacing.page },
  categoryChip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.medium,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.surface,
  },
  selectedCategoryChip: { backgroundColor: colors.accent, borderColor: colors.accent },
  categoryLabel: { color: colors.ink, fontSize: type.caption, fontWeight: '600' },
  selectedCategoryLabel: { color: colors.paper },
  feedback: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.medium, padding: spacing.section },
  requestFailure: { gap: spacing.small, paddingVertical: spacing.small },
  feedbackText: { color: colors.ink, fontSize: type.body },
  emptyMessage: { color: colors.muted, fontSize: type.body, lineHeight: 24, paddingVertical: spacing.section, textAlign: 'center' },
}));

function Separator() {
  const styles = useStyles();
  return <View style={styles.separator} />;
}

type RequestFailureProps = {
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
};

function RequestFailure({ message, isRetrying, onRetry }: RequestFailureProps) {
  const styles = useStyles();
  return (
    <View style={styles.requestFailure}>
      <Text accessibilityLiveRegion="assertive" style={styles.error}>{message}</Text>
      <ActionButton
        accessibilityHint="Repeats the failed recipe request"
        disabled={isRetrying}
        icon="refresh-cw"
        label={isRetrying ? 'Retrying...' : 'Retry'}
        onPress={onRetry}
      />
    </View>
  );
}
