import { CookbookFeedbackArea } from './components/CookbookFeedbackArea';
import { GlassPanel } from '../../components/GlassPanel';
import { PageWash } from '../../components/PageWash';
import { RecipeImage } from '../../components/RecipeImage';
import { mealImageVariantUrl } from '../recipes/services/mealImageUrl';
import { FavouriteToggleButton } from './components/FavouriteToggleButton';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Feather from '@expo/vector-icons/Feather';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton } from '../../components/ActionButton';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { createThemedStyles, useAppTheme } from '../../theme/AppTheme';
import { bodyFont, boldFont, editorial, spacing, type } from '../../theme/tokens';
import { deriveImageQuality } from '../network/networkQualityPolicy';
import type { SignedInStackParamList, SignedInTabParamList } from '../../navigation/signedInTypes';
import { favouritesHydrationRequested, favouritesSelectors } from './favouritesSlice';

type Props = CompositeScreenProps<
  BottomTabScreenProps<SignedInTabParamList, 'Favourites'>,
  NativeStackScreenProps<SignedInStackParamList>
>;

export function FavouritesScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const favourites = useAppSelector(favouritesSelectors.selectAll);
  const ownerId = useAppSelector(state => state.favourites.ownerId);
  const hydrationStatus = useAppSelector(state => state.favourites.hydrationStatus);
  const imageQuality = useAppSelector(state => deriveImageQuality(state.network));
  const dispatch = useAppDispatch();

  const emptyState = hydrationStatus === 'loading' ? (
    <View accessibilityLiveRegion="polite" style={styles.emptyState}>
      <ActivityIndicator color={colors.accent} />
      <Text style={styles.emptyDescription}>Loading your saved recipes...</Text>
    </View>
  ) : hydrationStatus === 'error' ? (
    <View style={styles.emptyState}>
      <Text accessibilityRole="header" style={styles.emptyTitle}>Could not load favourites</Text>
      <Text style={styles.emptyDescription}>Your saved recipes are still on this device. Try loading them again.</Text>
      {ownerId !== null ? (
        <ActionButton
          accessibilityHint="Tries to restore your saved recipes again"
          icon="refresh-cw"
          label="Retry"
          onPress={() => dispatch(favouritesHydrationRequested(ownerId))}
        />
      ) : null}
    </View>
  ) : (
    <View style={styles.emptyState}>
      <View style={styles.emptyMark}><Feather accessible={false} name="bookmark" size={23} color={colors.accent} /></View>
      <Text accessibilityRole="header" style={styles.emptyTitle}>No favourites yet</Text>
      <Text style={styles.emptyDescription}>Browse recipes and tap the heart to save one here.</Text>
      <ActionButton
        accessibilityHint="Returns to Home to browse recipes"
        icon="search"
        label="Browse recipes"
        onPress={() => navigation.navigate('Home')}
      />
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <PageWash />
      <CookbookFeedbackArea fill>
        <FlatList
          data={favourites}
          keyExtractor={recipe => recipe.id}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={Separator}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          ListHeaderComponent={(
            <View style={styles.header}>
              <View style={styles.headingRow}>
                <View style={styles.headingCopy}>
                  <Text accessibilityRole="header" style={styles.title}>My cookbook</Text>
                </View>
                <View style={styles.countPill}>
                  <Text style={styles.count}>{hydrationStatus === 'ready' ? favourites.length : '—'}</Text>
                  <Text style={styles.countLabel}>saved</Text>
                </View>
              </View>
            </View>
          )}
          renderItem={({ item }) => (
            <GlassPanel style={styles.entry}>
              <View style={styles.recipeRow}>
                <Pressable accessibilityRole="button" accessibilityLabel={`Open ${item.name}`}
                  onPress={() => navigation.navigate('RecipeDetails', { recipeId: item.id })}
                  style={({ pressed }) => [styles.recipeLink, pressed && styles.pressed]}>
                  <RecipeImage accessible={false} accessibilityLabel={`${item.name} image`}
                    uri={mealImageVariantUrl(item.thumbnailUrl, imageQuality)} style={styles.recipeImage} />
                  <View style={styles.recipeCopy}>
                    <Text style={styles.category}>{item.category}</Text>
                    <Text style={styles.recipeName}>{item.name}</Text>
                  </View>
                </Pressable>
                <FavouriteToggleButton recipe={item} />
              </View>
              <View style={styles.journalPreview}>
                <View style={styles.journalContent}>
                  <Feather accessible={false} name="edit-3" size={17} color={colors.accent} />
                  <Text numberOfLines={3} style={styles.notePreview}>
                    {item.note || (item.photoUri ? 'Photo saved in your journal' : 'No note or photo yet')}
                  </Text>
                  {item.photoUri ? (
                    <Image accessibilityLabel={`Personal photo for ${item.name}`} source={{ uri: item.photoUri }} style={styles.personalPhoto} />
                  ) : null}
                </View>
                <ActionButton variant="secondary" icon="book-open" label={item.note || item.photoUri ? 'Edit note & photo' : 'Add note & photo'}
                  accessibilityHint={`Opens your journal for ${item.name}`}
                  onPress={() => navigation.navigate('CookingJournal', { recipeId: item.id })} />
              </View>
            </GlassPanel>
          )}
          ListEmptyComponent={emptyState}
        />
      </CookbookFeedbackArea>
    </SafeAreaView>
  );
}

function Separator() {
  const styles = useStyles();
  return <View style={styles.separator} />;
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  entry: { padding: 14, gap: 14 },
  recipeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  recipeLink: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  recipeCopy: { flex: 1, minWidth: 0, gap: 4 },
  recipeImage: { width: 82, height: 100, borderRadius: 16, backgroundColor: colors.wash },
  recipeName: { color: colors.ink, fontFamily: editorial, fontSize: 21, lineHeight: 28 },
  category: { color: colors.accent, fontFamily: boldFont, fontSize: 13 },
  journalPreview: { gap: 9, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.rule },
  journalContent: { minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 10 },
  pressed: { opacity: 0.75 },
  notePreview: { flex: 1, minWidth: 0, color: colors.muted, fontFamily: bodyFont, fontSize: type.caption, lineHeight: 20 },
  personalPhoto: { width: 66, height: 66, borderRadius: 17, backgroundColor: colors.wash },
  screen: { flex: 1, backgroundColor: colors.paper },
  list: { flexGrow: 1, paddingHorizontal: spacing.medium, paddingTop: spacing.small, paddingBottom: spacing.section, width: '100%', maxWidth: 740, alignSelf: 'center' },
  header: { gap: spacing.medium, marginBottom: spacing.medium },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.medium },
  headingCopy: { flex: 1, gap: 4 },
  title: { color: colors.ink, fontSize: type.title, letterSpacing: -1.3, fontFamily: editorial },
  countPill: { minWidth: 54, minHeight: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.highlight },
  count: { color: colors.ink, fontFamily: boldFont, fontSize: 24 },
  countLabel: { color: colors.ink, fontFamily: boldFont, fontSize: 11 },
  separator: { height: spacing.medium },
  emptyState: { backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule, borderRadius: 24, paddingHorizontal: spacing.page, alignItems: 'center', justifyContent: 'center', gap: spacing.medium, paddingVertical: spacing.section },
  emptyMark: { width: 64, height: 64, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.highlight },
  emptyTitle: { color: colors.ink, fontFamily: boldFont, fontSize: type.lead, textAlign: 'center' },
  emptyDescription: { color: colors.muted, fontFamily: bodyFont, fontSize: type.body, lineHeight: 24, textAlign: 'center' },
}));
