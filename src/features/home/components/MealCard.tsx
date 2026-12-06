import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, type } from '../../../theme/tokens';
import type { MealSummary } from '../../recipes/types';

type MealCardProps = {
  meal: MealSummary;
};

export function MealCard({ meal }: MealCardProps) {
  return (
    <View accessible accessibilityLabel={`${meal.name}, ${meal.category}`} style={styles.card}>
      <Image accessible={false} resizeMode="cover" source={{ uri: meal.thumbnailUrl }} style={styles.image} />
      <View style={styles.details}>
        <Text style={styles.name}>{meal.name}</Text>
        <Text style={styles.category}>{meal.category}</Text>
      </View>
    </View>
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
  image: { width: 112, minHeight: 112, backgroundColor: colors.rule },
  details: { flex: 1, justifyContent: 'center', gap: spacing.small, padding: spacing.medium },
  name: { color: colors.ink, fontSize: type.body, fontWeight: '700' },
  category: { color: colors.muted, fontSize: type.caption },
});
