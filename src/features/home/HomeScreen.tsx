import { CookbookFeedbackArea } from '../favourites/components/CookbookFeedbackArea';
import { BrandMark } from '../../components/BrandMark';
import { PageWash } from '../../components/PageWash';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton } from '../../components/ActionButton';
import { createThemedStyles, useAppTheme } from '../../theme/AppTheme';
import { bodyFont, boldFont, editorial, spacing, type } from '../../theme/tokens';
import { useAppSelector } from '../../state/hooks';
import { SRI_LANKAN_AREA, useGetMealCategoriesQuery, useGetMealsByFilterQuery } from '../recipes/services/recipesApi';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { SignedInStackParamList, SignedInTabParamList } from '../../navigation/signedInTypes';
import { MealCard } from './components/MealCard';
import { useReconnectRefresh } from '../network/useReconnectRefresh';
import { isSnapshotStale, MEAL_LIST_MAX_AGE_MS } from '../recipes/services/recipeCachePolicy';
import { deriveImageQuality } from '../network/networkQualityPolicy';

const DEFAULT_FILTER = SRI_LANKAN_AREA;

type Props = CompositeScreenProps<
  BottomTabScreenProps<SignedInTabParamList, 'Home'>,
  NativeStackScreenProps<SignedInStackParamList>
>;

export function HomeScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const offline = useAppSelector(state => state.network.isConnected === false || state.network.isInternetReachable === false);
  const profile = useAppSelector(state => state.auth.profile);
  const [selectedFilter, setSelectedFilter] = useState(DEFAULT_FILTER);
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
  } = useGetMealsByFilterQuery(selectedFilter);
  const recipeFreshness = useAppSelector(state => state.recipeCache);
  const filterOptions = [...new Set([SRI_LANKAN_AREA, ...(categories ?? []), ...Object.keys(recipeFreshness.listFetchedAt)])];
  const imageQuality = useAppSelector(state => deriveImageQuality(state.network));
  useReconnectRefresh([
    {
      key: 'meal-categories',
      isStale: isSnapshotStale(categoriesFulfilledAt, MEAL_LIST_MAX_AGE_MS),
      isFetching: isFetchingCategories,
      refetch: () => { void refetchCategories(); },
    },
    {
      key: `meal-list:${selectedFilter}`,
      isStale: isSnapshotStale(recipeFreshness.listFetchedAt[selectedFilter], MEAL_LIST_MAX_AGE_MS),
      isFetching: isFetchingMeals,
      refetch: () => { void refetchMeals(); },
    },
  ]);
  const emptyComponent = isFetchingMeals && !meals ? (
    <View accessibilityLiveRegion="polite" style={styles.feedback}>
      <ActivityIndicator color={colors.accent} />
      <Text style={styles.feedbackText}>Loading {selectedFilter} recipes...</Text>
    </View>
  ) : mealsRequestSucceeded ? (
    <Text accessibilityLiveRegion="polite" style={styles.emptyMessage}>
      No recipes found for {selectedFilter}. Choose another filter to browse.
    </Text>
  ) : undefined;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <PageWash />
      <CookbookFeedbackArea fill>
        <FlatList
          data={meals ?? []}
          keyExtractor={meal => meal.id}
          renderItem={({ item, index }) => (
            <MealCard featured={index === 0} imageQuality={imageQuality} meal={item} showCategory={false} onPress={() => navigation.navigate('RecipeDetails', { recipeId: item.id })} />
          )}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={Separator}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          ListHeaderComponent={(
            <View style={styles.header}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Hi, ${profile?.firstName || 'cook'}. Open profile`}
                accessibilityHint="Opens your profile"
                onPress={() => navigation.navigate('Profile')} style={({ pressed }) => [styles.greeting, pressed && styles.pressed]}>
                <BrandMark decorative size={38} /><Text style={styles.greetingText}>Hi, {profile?.firstName || 'cook'}</Text>
              </Pressable>
              <Text accessibilityRole="header" style={styles.title}>Discover recipes</Text>
              {offline ? <Text accessibilityLiveRegion="polite" style={styles.offline}>Offline · Previously opened recipes may be available.</Text> : null}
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
              ) : null}
              <FlatList
                horizontal
                data={filterOptions}
                keyExtractor={category => category}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryList}
                renderItem={({ item: category }) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: category === selectedFilter }}
                    onPress={() => setSelectedFilter(category)}
                    style={[styles.categoryChip, category === selectedFilter && styles.selectedCategoryChip]}>
                    <Text style={[styles.categoryLabel, category === selectedFilter && styles.selectedCategoryLabel]}>
                      {category}
                    </Text>
                  </Pressable>
                )}
              />
              {mealsError ? (
                <RequestFailure
                  message={`Could not load ${selectedFilter} recipes.`}
                  isRetrying={isFetchingMeals}
                  onRetry={() => { void refetchMeals(); }}
                />
              ) : null}
              <Text accessibilityRole="header" style={styles.resultsTitle}>{selectedFilter} recipes</Text>
            </View>
          )}
          ListEmptyComponent={emptyComponent}
        />
      </CookbookFeedbackArea>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  offline: { color: colors.ink, backgroundColor: colors.wash, borderRadius: 12, paddingHorizontal: spacing.medium, paddingVertical: spacing.small, fontFamily: bodyFont, fontSize: type.caption, lineHeight: 19 },
  greeting: { alignSelf: 'flex-start', minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10 },
  greetingText: { color: colors.accent, fontFamily: boldFont, fontSize: 17 },
  pressed: { opacity: 0.68 },
  screen: { flex: 1, backgroundColor: colors.paper },
  list: { flexGrow: 1, paddingHorizontal: spacing.medium, paddingTop: spacing.small, paddingBottom: spacing.section, width: '100%', maxWidth: 740, alignSelf: 'center' },
  header: { gap: spacing.medium, marginBottom: spacing.medium },
  title: { color: colors.ink, fontSize: type.title, fontFamily: editorial, letterSpacing: -1.3 },
  resultsTitle: { color: colors.ink, fontSize: type.lead, fontFamily: editorial, marginTop: 2 },
  error: { color: colors.error, fontFamily: bodyFont, fontSize: type.body },
  separator: { height: spacing.medium },
  categoryLoading: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.small },
  categoryList: { gap: spacing.small, paddingRight: spacing.page },
  categoryChip: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: spacing.medium,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.surface,
  },
  selectedCategoryChip: { backgroundColor: colors.accent, borderColor: colors.accent },
  categoryLabel: { color: colors.ink, fontFamily: boldFont, fontSize: type.caption },
  selectedCategoryLabel: { color: colors.paper },
  feedback: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.medium, padding: spacing.section },
  requestFailure: { gap: spacing.small, paddingVertical: spacing.small },
  feedbackText: { color: colors.ink, fontFamily: bodyFont, fontSize: type.body },
  emptyMessage: { color: colors.muted, fontFamily: bodyFont, fontSize: type.body, lineHeight: 24, paddingVertical: spacing.section, textAlign: 'center' },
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
