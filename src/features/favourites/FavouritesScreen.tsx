import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FlatList, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton } from '../../components/ActionButton';
import { useAppSelector } from '../../state/hooks';
import { colors, spacing, type } from '../../theme/tokens';
import { deriveImageQuality } from '../network/networkQualityPolicy';
import type { SignedInStackParamList, SignedInTabParamList } from '../../navigation/signedInTypes';
import { favouritesSelectors } from './favouritesSlice';
import { MealCard } from '../home/components/MealCard';

type Props = CompositeScreenProps<
  BottomTabScreenProps<SignedInTabParamList, 'Favourites'>,
  NativeStackScreenProps<SignedInStackParamList>
>;

export function FavouritesScreen({ navigation }: Props) {
  const favourites = useAppSelector(favouritesSelectors.selectAll);
  const imageQuality = useAppSelector(state => deriveImageQuality(state.network));

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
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
            <Text accessibilityRole="header" style={styles.title}>Favourites</Text>
            <Text style={styles.description}>Recipes you have saved for another day.</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <MealCard
            imageQuality={imageQuality}
            meal={item}
            onPress={() => navigation.navigate('RecipeDetails', { recipeId: item.id })}
          />
        )}
        ListEmptyComponent={(
          <View style={styles.emptyState}>
            <Text accessibilityRole="header" style={styles.emptyTitle}>No favourites yet</Text>
            <Text style={styles.emptyDescription}>Browse recipes and tap the heart to save one here.</Text>
            <ActionButton
              accessibilityHint="Returns to Home to browse recipes"
              icon="search"
              label="Browse recipes"
              onPress={() => navigation.navigate('Home')}
            />
          </View>
        )}
      />
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  list: { flexGrow: 1, padding: spacing.page, paddingBottom: spacing.section },
  header: { gap: spacing.medium, marginBottom: spacing.medium },
  title: { color: colors.ink, fontSize: type.title, fontWeight: '700' },
  description: { color: colors.ink, fontSize: type.lead, lineHeight: 28 },
  separator: { height: spacing.medium },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.medium, paddingVertical: spacing.section },
  emptyTitle: { color: colors.ink, fontSize: type.lead, fontWeight: '700', textAlign: 'center' },
  emptyDescription: { color: colors.muted, fontSize: type.body, lineHeight: 24, textAlign: 'center' },
});
