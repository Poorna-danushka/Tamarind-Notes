import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors, spacing, type } from '../../../theme/tokens';
import type { MealSummary } from '../../recipes/types';
import type { ImageQuality } from '../../network/networkQualityPolicy';
import { mealImageVariantUrl } from '../../recipes/services/mealImageUrl';
import { RecipeImage } from '../../../components/RecipeImage';
import { useAppDispatch, useAppSelector } from '../../../state/hooks';
import { favouriteRemoved, favouriteSaved } from '../../favourites/favouritesSlice';

type MealCardProps = {
  meal: MealSummary;
  imageQuality: ImageQuality;
  onPress: () => void;
};

export function MealCard({ meal, imageQuality, onPress }: MealCardProps) {
  const dispatch = useAppDispatch();
  const ownerId = useAppSelector(state => state.favourites.ownerId);
  const isFavourite = useAppSelector(state => Boolean(state.favourites.entities[meal.id]));

  const toggleFavourite = () => {
    if (ownerId === null) return;
    if (isFavourite) {
      dispatch(favouriteRemoved({ ownerId, recipeId: meal.id }));
    } else {
      dispatch(favouriteSaved({ ownerId, recipe: meal }));
    }
  };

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
      <Pressable
        accessibilityHint={isFavourite ? 'Removes this recipe from your favourites' : 'Saves this recipe to your favourites'}
        accessibilityLabel={isFavourite ? `Remove ${meal.name} from favourites` : `Save ${meal.name} to favourites`}
        accessibilityRole="button"
        accessibilityState={{ disabled: ownerId === null, selected: isFavourite }}
        disabled={ownerId === null}
        onPress={toggleFavourite}
        style={({ pressed }) => [styles.favouriteButton, pressed && styles.pressed, ownerId === null && styles.disabled]}>
        <Feather
          accessible={false}
          name="heart"
          size={22}
          color={isFavourite ? colors.accent : colors.muted}
          fill={isFavourite ? colors.accent : 'transparent'}
        />
      </Pressable>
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
  main: { flex: 1, flexDirection: 'row', minWidth: 0 },
  pressed: { opacity: 0.85 },
  image: { width: 112, minHeight: 112, backgroundColor: colors.rule },
  details: { flex: 1, justifyContent: 'center', gap: spacing.small, padding: spacing.medium },
  favouriteButton: { width: 48, minHeight: 48, alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center', borderLeftWidth: 1, borderLeftColor: colors.rule },
  disabled: { opacity: 0.5 },
  name: { color: colors.ink, fontSize: type.body, fontWeight: '700' },
  category: { color: colors.muted, fontSize: type.caption },
});
