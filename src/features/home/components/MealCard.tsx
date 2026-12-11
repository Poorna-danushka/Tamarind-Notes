import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles, useAppTheme } from '../../../theme/AppTheme';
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
              localImageKey={meal.localImageKey}
              uri={mealImageVariantUrl(meal.thumbnailUrl, imageQuality)}
              style={styles.cover}
            />
            <View pointerEvents="none" style={styles.coverShade} />
            <View pointerEvents="none" style={styles.featureCopy}>
              <Text style={styles.featureEyebrow}>TODAY’S INSPIRATION</Text>
              <Text numberOfLines={2} style={styles.featureName}>{meal.name}</Text>
            </View>
          </View>
          <View style={styles.featureFooter}>
            <View style={styles.featureMeta}>
              <Text style={styles.featureCategory}>{meal.category}</Text>
              <Text numberOfLines={1} style={styles.featureHint}>A new idea for your kitchen</Text>
            </View>
            <View style={styles.openMark}><Feather accessible={false} name="arrow-up-right" size={18} color={colors.ink} /></View>
          </View>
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
          localImageKey={meal.localImageKey}
          uri={mealImageVariantUrl(meal.thumbnailUrl, imageQuality)}
          style={styles.image}
        />
        <View style={styles.details}>
          {showCategory ? <Text style={styles.category}>{meal.category.toUpperCase()} · RECIPE</Text> : null}
          <Text numberOfLines={2} style={styles.name}>{meal.name}</Text>
          <View style={styles.rowHintWrap}><Text style={styles.rowHint}>View recipe</Text><Feather accessible={false} name="arrow-up-right" size={13} color={colors.accent} /></View>
        </View>
      </Pressable>
      <FavouriteToggleButton recipe={meal} style={styles.favouriteButton} />
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  featureCard: { position: 'relative', overflow: 'hidden', borderRadius: 25, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  featureMain: { minWidth: 0 },
  coverFrame: { position: 'relative', overflow: 'hidden', width: '100%', aspectRatio: 1.52, backgroundColor: colors.wash },
  cover: { width: '100%', height: '100%', backgroundColor: colors.wash },
  coverShade: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(13,32,24,0.32)' },
  featureCopy: { position: 'absolute', left: spacing.medium, right: 64, bottom: spacing.medium, gap: 6 },
  featureEyebrow: { color: '#E3F3A5', fontSize: 10, fontWeight: '800', letterSpacing: 1.3 },
  featureName: { color: '#FFFFFF', fontFamily: editorial, fontSize: 26, lineHeight: 32, fontWeight: '700' },
  featureFooter: { minHeight: 74, paddingHorizontal: spacing.medium, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.small },
  featureMeta: { flex: 1, gap: 3 },
  featureCategory: { color: colors.accent, fontSize: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  featureHint: { color: colors.muted, fontSize: 13 },
  openMark: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.wash },
  card: { position: 'relative', flexDirection: 'row', alignItems: 'center', gap: spacing.small, minHeight: 124, padding: spacing.small, borderRadius: 21, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.medium, minWidth: 0 },
  details: { flex: 1, minWidth: 0, gap: 5, paddingVertical: 2 },
  image: { width: 100, height: 104, borderRadius: 15, backgroundColor: colors.wash },
  category: { color: colors.accent, fontWeight: '800', fontSize: 10, letterSpacing: 0.8 },
  name: { color: colors.ink, fontFamily: editorial, fontSize: 18, lineHeight: 23, fontWeight: '700', flexShrink: 1, minWidth: 0 },
  rowHintWrap: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  rowHint: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  favouriteButton: { width: 48, minWidth: 48, minHeight: 48, borderRadius: 15, paddingHorizontal: 0, backgroundColor: colors.wash, borderColor: colors.wash },
  coverHeart: { position: 'absolute', top: spacing.medium, right: spacing.medium, width: 46, minWidth: 46, minHeight: 46, borderRadius: 16, paddingHorizontal: 0, borderColor: 'rgba(255,255,255,0.35)', backgroundColor: 'rgba(255,255,255,0.94)' },
  pressed: { opacity: 0.8 },
}));
