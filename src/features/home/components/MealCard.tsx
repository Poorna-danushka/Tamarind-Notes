import { Pressable, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles } from '../../../theme/AppTheme';
import { editorial, spacing } from '../../../theme/tokens';
import type { MealSummary } from '../../recipes/types';
import type { ImageQuality } from '../../network/networkQualityPolicy';
import { mealImageVariantUrl } from '../../recipes/services/mealImageUrl';
import { RecipeImage } from '../../../components/RecipeImage';
import { FavouriteToggleButton } from '../../favourites/components/FavouriteToggleButton';

type MealCardProps = {
  meal: MealSummary;
  featured?: boolean;
  showCategory?: boolean;
  imageQuality: ImageQuality;
  onPress: () => void;
};

export function MealCard({ meal, imageQuality, onPress, featured = false, showCategory = true }: MealCardProps) {
  const styles = useStyles();
  return (
    <View style={[styles.card, featured && styles.feature]}>
      <Pressable
        accessibilityHint="Opens recipe details"
        accessibilityLabel={`Open ${meal.name}`}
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
  card: { position: 'relative', flexDirection: 'row', alignItems: 'center', gap: spacing.small, padding: spacing.small, borderRadius: 22, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.medium, minWidth: 0 },
  details: { flexShrink: 1, gap: 4 },
  image: { width: 88, height: 88, borderRadius: 17, backgroundColor: colors.wash },
  category: { color: colors.accent, fontWeight: '800', fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase' },
  name: { color: colors.ink, fontFamily: editorial, fontSize: 19, fontWeight: '700', flexShrink: 1, minWidth: 0 },
  favouriteButton: { width: 48, borderRadius: 17, paddingHorizontal: 0, backgroundColor: colors.wash, borderColor: colors.wash },
  feature: { flexDirection: 'column', alignItems: 'stretch', padding: spacing.small },
  featureMain: { flex: 0, flexDirection: 'column', alignItems: 'stretch' },
  cover: { width: '100%', aspectRatio: 1.62, borderRadius: 17, backgroundColor: colors.wash },
  featureName: { fontSize: 24, lineHeight: 30 },
  coverHeart: { position: 'absolute', top: spacing.small, right: spacing.small, borderRadius: 17, width: 48, height: 48, paddingHorizontal: 0, borderWidth: 0, backgroundColor: colors.highlight },
  pressed: { opacity: 0.8 },
}));
