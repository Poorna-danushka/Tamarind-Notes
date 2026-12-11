import Feather from '@expo/vector-icons/Feather';
import { JournalHeader } from '../../components/JournalHeader';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton } from '../../components/ActionButton';
import { sessionMissing } from '../auth/authSlice';
import { clearAuthTokens } from '../auth/services/secureTokenStorage';
import { createThemedStyles, useAppTheme } from '../../theme/AppTheme';
import { editorial, spacing, type } from '../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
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
  const dispatch = useAppDispatch();
  const offline = useAppSelector(state => state.network.isConnected === false || state.network.isInternetReachable === false);
  const profile = useAppSelector(state => state.auth.profile);
  const favouriteWriteError = useAppSelector(state => state.favourites.writeError?.message);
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
      <Text style={styles.feedbackText}>Loading {selectedFilter} recipes...</Text>
    </View>
  ) : mealsRequestSucceeded ? (
    <Text accessibilityLiveRegion="polite" style={styles.emptyMessage}>
      No recipes found for {selectedFilter}. Choose another filter to browse.
    </Text>
  ) : undefined;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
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
            <JournalHeader>
              <Pressable accessibilityRole="button" accessibilityLabel="Sign out" disabled={isSigningOut}
                accessibilityState={{ disabled: isSigningOut }} onPress={signOut} style={styles.accountButton}>
                <View style={styles.avatar}><Text style={styles.avatarText}>{profile?.firstName?.slice(0, 1).toUpperCase() ?? '?'}</Text></View>
                {profile ? <Text numberOfLines={1} style={styles.accountName}>{profile.firstName}</Text> : null}
                <Feather name="log-out" accessible={false} color={colors.muted} size={17} />
              </Pressable>
            </JournalHeader>
            <View style={styles.welcome}>
              <Text style={styles.eyebrow}>WELCOME{profile?.firstName ? `, ${profile.firstName.toUpperCase()}` : ''}</Text>
              <Text accessibilityRole="header" style={styles.title}>Find something delicious.</Text>
              <Text style={styles.intro}>Browse recipes and save the ones you want to make again.</Text>
            </View>
            {offline ? <Text accessibilityLiveRegion="polite" style={styles.offline}>Offline · Showing cached recipes.</Text> : null}
            {signOutError ? <Text accessibilityLiveRegion="assertive" style={styles.error}>{signOutError}</Text> : null}
            {favouriteWriteError ? <Text accessibilityLiveRegion="assertive" style={styles.error}>{favouriteWriteError}</Text> : null}
            <View style={styles.sectionHeading}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Explore cuisines and categories</Text>
            </View>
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
                data={[SRI_LANKAN_AREA, ...categories.filter(category => category !== SRI_LANKAN_AREA)]}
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
            ) : null}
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
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  offline: { color: colors.ink, backgroundColor: colors.wash, borderRadius: 12, paddingHorizontal: spacing.medium, paddingVertical: spacing.small, fontSize: type.caption, lineHeight: 19 },
  accountButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.small, paddingHorizontal: spacing.small, borderRadius: 16, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  avatar: { width: 32, height: 32, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.highlight },
  avatarText: { color: colors.ink, fontSize: type.caption, fontWeight: '800' },
  accountName: { maxWidth: 92, color: colors.ink, fontSize: type.caption, fontWeight: '700' },
  screen: { flex: 1, backgroundColor: colors.paper },
  list: { flexGrow: 1, paddingHorizontal: spacing.medium, paddingTop: spacing.small, paddingBottom: spacing.section, width: '100%', maxWidth: 740, alignSelf: 'center' },
  header: { gap: spacing.medium, marginBottom: spacing.medium },
  welcome: { gap: 6, paddingTop: spacing.small },
  eyebrow: { color: colors.accent, fontSize: 10, fontWeight: '800', letterSpacing: 1.25 },
  title: { color: colors.ink, fontSize: 34, lineHeight: 41, fontFamily: editorial, fontWeight: '800', letterSpacing: -0.8 },
  intro: { color: colors.muted, fontSize: type.caption, lineHeight: 21, maxWidth: 520 },
  sectionHeading: { marginTop: 2 },
  sectionTitle: { color: colors.ink, fontSize: type.lead, fontFamily: editorial, fontWeight: '700' },
  resultsTitle: { color: colors.ink, fontSize: type.lead, fontFamily: editorial, fontWeight: '700', marginTop: 2 },
  error: { color: colors.error, fontSize: type.body },
  separator: { height: spacing.medium },
  categoryLoading: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.small },
  categoryList: { gap: spacing.small, paddingRight: spacing.page },
  categoryChip: {
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: spacing.medium,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.surface,
  },
  selectedCategoryChip: { backgroundColor: colors.highlight, borderColor: colors.highlight },
  categoryLabel: { color: colors.ink, fontSize: type.caption, fontWeight: '600' },
  selectedCategoryLabel: { color: colors.ink },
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
