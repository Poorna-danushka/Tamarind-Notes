import { Pressable, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles } from '../../../theme/AppTheme';
import { spacing, type } from '../../../theme/tokens';
import type { MealSummary } from '../../recipes/types';
import type { ImageQuality } from '../../network/networkQualityPolicy';
import { mealImageVariantUrl } from '../../recipes/services/mealImageUrl';
import { RecipeImage } from '../../../components/RecipeImage';
import { FavouriteToggleButton } from '../../favourites/components/FavouriteToggleButton';

type MealCardProps = {
  meal: MealSummary;
  imageQuality: ImageQuality;
  onPress: () => void;
};

export function MealCard({ meal, imageQuality, onPress }: MealCardProps) {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityHint="Opens recipe details"
        accessibilityLabel={`Open ${meal.name}`}
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
        <RecipeImage
          accessible={false}
          accessibilityLabel={`${meal.name} image`}
          uri={mealImageVariantUrl(meal.thumbnailUrl, imageQuality)}
          style={styles.image}
        />
        <View style={styles.details}>
          <Text style={styles.name}>{meal.name}</Text>
          <Text style={styles.category}>{meal.category}</Text>
        </View>
      </Pressable>
      <FavouriteToggleButton
        recipe={meal}
        style={[styles.favouriteButton, styles.favouriteButtonAppearance]}
      />
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  card: {
    flexDirection: 'row',
    overflow: 'hidden',
    minHeight: 112,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  main: { flex: 1, flexDirection: 'row', minWidth: 0 },
  pressed: { opacity: 0.85 },
  image: { width: 112, minHeight: 112, backgroundColor: colors.rule },
  details: { flex: 1, justifyContent: 'center', gap: spacing.small, padding: spacing.medium },
  favouriteButton: { width: 48, minHeight: 48, alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center', borderLeftWidth: 1, borderLeftColor: colors.rule },
  favouriteButtonAppearance: { minWidth: 48, paddingHorizontal: 0, borderRadius: 0, borderWidth: 0, backgroundColor: 'transparent' },
  name: { color: colors.ink, fontSize: type.body, fontWeight: '700' },
  category: { color: colors.muted, fontSize: type.caption },
}));
