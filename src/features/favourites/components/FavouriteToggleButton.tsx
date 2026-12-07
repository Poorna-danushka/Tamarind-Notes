import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { colors, spacing, type } from '../../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../../state/hooks';
import type { MealSummary } from '../../recipes/types';
import { favouriteRemoved, favouriteSaved } from '../favouritesSlice';

type FavouriteToggleButtonProps = {
  recipe: MealSummary;
  style?: StyleProp<ViewStyle>;
  showLabel?: boolean;
};

export function FavouriteToggleButton({ recipe, style, showLabel = false }: FavouriteToggleButtonProps) {
  const dispatch = useAppDispatch();
  const ownerId = useAppSelector(state => state.favourites.ownerId);
  const isFavourite = useAppSelector(state => Boolean(state.favourites.entities[recipe.id]));

  const toggleFavourite = () => {
    if (ownerId === null) return;
    if (isFavourite) {
      dispatch(favouriteRemoved({ ownerId, recipeId: recipe.id }));
    } else {
      dispatch(favouriteSaved({ ownerId, recipe }));
    }
  };

  return (
    <Pressable
      accessibilityHint={isFavourite ? 'Removes this recipe from your favourites' : 'Saves this recipe to your favourites'}
      accessibilityLabel={isFavourite ? `Remove ${recipe.name} from favourites` : `Save ${recipe.name} to favourites`}
      accessibilityRole="button"
      accessibilityState={{ disabled: ownerId === null, selected: isFavourite }}
      disabled={ownerId === null}
      onPress={toggleFavourite}
      style={({ pressed }) => [styles.button, style, pressed && styles.pressed, ownerId === null && styles.disabled]}>
      <Feather
        accessible={false}
        name="heart"
        size={22}
        color={isFavourite ? colors.accent : colors.muted}
        fill={isFavourite ? colors.accent : 'transparent'}
      />
      {showLabel ? <Text style={styles.label}>{isFavourite ? 'Saved' : 'Save recipe'}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 48,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.small,
    paddingHorizontal: spacing.medium,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.5 },
  label: { color: colors.ink, fontSize: type.body, fontWeight: '600' },
});
