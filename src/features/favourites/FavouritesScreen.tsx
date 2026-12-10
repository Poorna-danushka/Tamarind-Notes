import { JournalHeader } from '../../components/JournalHeader';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Feather from '@expo/vector-icons/Feather';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton } from '../../components/ActionButton';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { createThemedStyles, useAppTheme } from '../../theme/AppTheme';
import { editorial, spacing, type } from '../../theme/tokens';
import { deriveImageQuality } from '../network/networkQualityPolicy';
import type { SignedInStackParamList, SignedInTabParamList } from '../../navigation/signedInTypes';
import { favouritesHydrationRequested, favouritesSelectors } from './favouritesSlice';
import { MealCard } from '../home/components/MealCard';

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
  const favouriteWriteError = useAppSelector(state => state.favourites.writeError?.message);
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
            <JournalHeader />
            <View style={styles.headingRow}>
              <View style={styles.headingCopy}>
                <Text style={styles.kicker}>YOUR COLLECTION</Text>
                <Text accessibilityRole="header" style={styles.title}>My cookbook</Text>
              </View>
              <View style={styles.countPill}>
                <Text style={styles.count}>{hydrationStatus === 'ready' ? favourites.length : '—'}</Text>
                <Text style={styles.countLabel}>saved</Text>
              </View>
            </View>
            {favouriteWriteError ? <Text accessibilityLiveRegion="assertive" style={styles.writeError}>{favouriteWriteError}</Text> : null}
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.entry}>
            <MealCard
              imageQuality={imageQuality}
              meal={item}
              onPress={() => navigation.navigate('RecipeDetails', { recipeId: item.id })}
            />
            <View style={styles.journalPreview}>
              <View style={styles.journalContent}>
                <Text numberOfLines={2} style={styles.notePreview}>
                  {item.note || (item.photoUri ? 'Photo saved in your journal' : 'No note or photo yet')}
                </Text>
                {item.photoUri ? (
                  <Image accessibilityLabel={`Personal photo for ${item.name}`} source={{ uri: item.photoUri }} style={styles.personalPhoto} />
                ) : null}
              </View>
              <ActionButton variant="secondary" icon="edit-3" label={item.note || item.photoUri ? 'Edit note & photo' : 'Add note & photo'}
                accessibilityHint={`Opens your journal for ${item.name}`}
                onPress={() => navigation.navigate('CookingJournal', { recipeId: item.id })} />
            </View>
          </View>
        )}
        ListEmptyComponent={emptyState}
      />
    </SafeAreaView>
  );
}

function Separator() {
  const styles = useStyles();
  return <View style={styles.separator} />;
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  entry: { gap: spacing.medium, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule, borderRadius: 24, padding: spacing.medium },
  journalPreview: { flexDirection: 'row', alignItems: 'center', gap: spacing.small },
  journalContent: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: spacing.small },
  notePreview: { flex: 1, minWidth: 0, color: colors.muted, fontSize: type.caption, lineHeight: 20 },
  personalPhoto: { width: 66, height: 66, borderRadius: 17, backgroundColor: colors.wash },
  screen: { flex: 1, backgroundColor: colors.paper },
  list: { flexGrow: 1, paddingHorizontal: spacing.medium, paddingTop: spacing.small, paddingBottom: spacing.section, width: '100%', maxWidth: 740, alignSelf: 'center' },
  header: { gap: spacing.medium, marginBottom: spacing.medium },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.medium },
  headingCopy: { flex: 1, gap: 4 },
  kicker: { color: colors.accent, fontSize: 11, fontWeight: '800', letterSpacing: 1.3 },
  title: { color: colors.ink, fontSize: 32, fontWeight: '800', letterSpacing: -0.8, fontFamily: editorial },
  description: { color: colors.muted, fontSize: type.body },
  countPill: { minWidth: 68, minHeight: 68, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.highlight },
  count: { color: colors.ink, fontSize: 24, fontWeight: '800' },
  countLabel: { color: colors.ink, fontSize: 11, fontWeight: '700' },
  separator: { height: spacing.medium },
  emptyState: { backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule, borderRadius: 24, paddingHorizontal: spacing.page, alignItems: 'center', justifyContent: 'center', gap: spacing.medium, paddingVertical: spacing.section },
  emptyMark: { width: 64, height: 64, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.highlight },
  emptyTitle: { color: colors.ink, fontSize: type.lead, fontWeight: '700', textAlign: 'center' },
  emptyDescription: { color: colors.muted, fontSize: type.body, lineHeight: 24, textAlign: 'center' },
  writeError: { color: colors.error, fontSize: type.body },
}));
