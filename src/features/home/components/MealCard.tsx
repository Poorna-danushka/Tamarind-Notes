import { GlassPanel } from '../../../components/GlassPanel';
import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles, useAppTheme } from '../../../theme/AppTheme';
import { boldFont, editorial, spacing } from '../../../theme/tokens';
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
  const { colors } = useAppTheme();
  const styles = useStyles();
  if (featured) {
    return (
      <View style={styles.featureCard}>
        <Pressable
          accessibilityHint="Opens recipe details"
          accessibilityLabel={`Open ${meal.name}`}
          accessibilityRole="button"
          onPress={onPress}
          style={({ pressed }) => [styles.featureMain, pressed && styles.pressed]}>
          <View style={styles.coverFrame}>
            <RecipeImage
              accessible={false}
              accessibilityLabel={`${meal.name} image`}
              uri={mealImageVariantUrl(meal.thumbnailUrl, imageQuality)}
              style={styles.cover}
            />
          </View>
          <GlassPanel style={styles.caption}>
            <View style={styles.featureMeta}>
              <Text style={styles.category}>{meal.category}</Text>
              <Text style={styles.featureName}>{meal.name}</Text>
            </View>
            <Feather accessible={false} name="arrow-up-right" size={21} color={colors.accent} />
          </GlassPanel>
        </Pressable>
        <FavouriteToggleButton recipe={meal} style={styles.coverHeart} />
      </View>
    );
  }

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
          {showCategory ? <Text style={styles.category}>{meal.category}</Text> : null}
          <Text style={styles.name}>{meal.name}</Text>
        </View>
      </Pressable>
      <FavouriteToggleButton recipe={meal} style={styles.favouriteButton} />
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  featureCard: { position: 'relative', marginBottom: 4 },
  featureMain: { minWidth: 0 },
  coverFrame: { overflow: 'hidden', width: '100%', aspectRatio: 1.68, borderRadius: 24, backgroundColor: colors.wash },
  cover: { width: '100%', height: '100%' },
  caption: { marginTop: -44, marginHorizontal: 12, padding: spacing.medium, flexDirection: 'row', alignItems: 'center', gap: spacing.medium },
  featureMeta: { flex: 1, gap: 4 },
  featureName: { color: colors.ink, fontFamily: editorial, fontSize: 27, lineHeight: 33 },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.small, paddingVertical: spacing.small,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.rule },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.medium, minWidth: 0 },
  details: { flex: 1, minWidth: 0, gap: 5 },
  image: { width: 83, height: 88, borderRadius: 15, backgroundColor: colors.wash },
  category: { color: colors.accent, fontFamily: boldFont, fontSize: 12, letterSpacing: 0.7 },
  name: { color: colors.ink, fontFamily: editorial, fontSize: 21, lineHeight: 26 },
  favouriteButton: { width: 48, borderRadius: 24, paddingHorizontal: 0, backgroundColor: colors.surface },
  coverHeart: { position: 'absolute', top: 12, right: 12, width: 48, borderRadius: 24, paddingHorizontal: 0, backgroundColor: colors.surface },
  pressed: { opacity: 0.8 },
}));
