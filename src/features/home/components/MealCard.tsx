import { Pressable, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles } from '../../../theme/AppTheme';
import { editorial, spacing, type } from '../../../theme/tokens';
import type { MealSummary } from '../../recipes/types';
import type { ImageQuality } from '../../network/networkQualityPolicy';
import { mealImageVariantUrl } from '../../recipes/services/mealImageUrl';
import { RecipeImage } from '../../../components/RecipeImage';
import { FavouriteToggleButton } from '../../favourites/components/FavouriteToggleButton';

type MealCardProps = {
  meal: MealSummary;
  featured?: boolean;
  showCategory?: boolean;
  cookingNote?: string;
  imageQuality: ImageQuality;
  onPress: () => void;
};

export function MealCard({ meal, imageQuality, onPress, cookingNote, featured = false, showCategory = true }: MealCardProps) {
  const styles = useStyles();
  return (
    <View style={[styles.card, featured && styles.feature]}>
      <Pressable
        accessibilityHint="Opens recipe details"
        accessibilityLabel={cookingNote ? `Open ${meal.name}. Your note: ${cookingNote}` : `Open ${meal.name}`}
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.main, featured && styles.featureMain, pressed && styles.pressed]}>
        <RecipeImage
          accessible={false}
          accessibilityLabel={`${meal.name} image`}
          uri={mealImageVariantUrl(meal.thumbnailUrl, imageQuality)}
          style={featured ? styles.cover : styles.image}
        />
        <View style={styles.details}>
          {showCategory ? <Text style={styles.category}>{meal.category}</Text> : null}
          <Text style={[styles.name, featured && styles.featureName]}>{meal.name}</Text>
          {cookingNote ? <Text numberOfLines={2} style={styles.note}>{cookingNote}</Text> : null}
        </View>
      </Pressable>
      <FavouriteToggleButton
        recipe={meal}
        style={featured ? styles.coverHeart : styles.favouriteButton}
      />
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.small, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.rule, paddingBottom: spacing.medium },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.medium, minWidth: 0 },
  details: { flexShrink: 1, gap: 4 },
  image: { width: 88, height: 88, borderRadius: 12, backgroundColor: colors.wash },
  note: { color: colors.muted, fontSize: type.caption, lineHeight: 20 },
  category: { color: colors.muted, fontWeight: '600', fontSize: type.caption },
  name: { color: colors.ink, fontFamily: editorial, fontSize: 22, flexShrink: 1, minWidth: 0 },
  favouriteButton: { width: 48, borderRadius: 24, paddingHorizontal: 0, backgroundColor: colors.surface },
  feature: { display: 'flex', flexDirection: 'column', alignItems: 'stretch', paddingBottom: spacing.medium },
  featureMain: { flex: 0, flexDirection: 'column', alignItems: 'stretch' },
  cover: { width: '100%', aspectRatio: 1.9, borderRadius: 16, backgroundColor: colors.wash },
  featureName: { fontSize: 30 },
  coverHeart: { position: 'absolute', top: spacing.small, right: spacing.small, borderRadius: 24, width: 48, height: 48, paddingHorizontal: 0, borderWidth: 0, backgroundColor: colors.surface },
  pressed: { opacity: 0.8 },
}));
