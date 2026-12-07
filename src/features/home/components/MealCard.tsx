import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, type } from '../../../theme/tokens';
import type { MealSummary } from '../../recipes/types';
import type { ImageQuality } from '../../network/networkQualityPolicy';
import { mealImageVariantUrl } from '../../recipes/services/mealImageUrl';
import { RecipeImage } from '../../../components/RecipeImage';

type MealCardProps = {
  meal: MealSummary;
  imageQuality: ImageQuality;
  onPress: () => void;
};

export function MealCard({ meal, imageQuality, onPress }: MealCardProps) {
  return (
    <Pressable
      accessibilityHint="Opens recipe details"
      accessibilityLabel={`Open ${meal.name}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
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
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    overflow: 'hidden',
    minHeight: 112,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  pressed: { opacity: 0.85 },
  image: { width: 112, minHeight: 112, backgroundColor: colors.rule },
  details: { flex: 1, justifyContent: 'center', gap: spacing.small, padding: spacing.medium },
  name: { color: colors.ink, fontSize: type.body, fontWeight: '700' },
  category: { color: colors.muted, fontSize: type.caption },
});
