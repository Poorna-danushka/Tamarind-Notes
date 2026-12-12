import { useRef } from 'react';
import { useCookbookFeedback } from './CookbookFeedbackArea';
import Feather from '@expo/vector-icons/Feather';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { createThemedStyles, useAppTheme } from '../../../theme/AppTheme';
import { boldFont, spacing, type } from '../../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../../state/hooks';
import type { MealSummary } from '../../recipes/types';
import { persistFavouriteChange } from '../favouritesSlice';
import { deleteFavouritePhotoFromDocuments } from '../services/personalPhotoStorage';

type FavouriteToggleButtonProps = {
  recipe: MealSummary;
  style?: StyleProp<ViewStyle>;
  showLabel?: boolean;
};

export function FavouriteToggleButton({ recipe, style, showLabel = false }: FavouriteToggleButtonProps) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const ownerId = useAppSelector(state => state.favourites.ownerId);
  const isReady = useAppSelector(state => state.favourites.hydrationStatus === 'ready');
  const isFavourite = useAppSelector(state => Boolean(state.favourites.entities[recipe.id]));
  const savedFavourite = useAppSelector(state => state.favourites.entities[recipe.id]);
  const isPending = useAppSelector(state => (state.favourites.pendingWritesById[recipe.id] ?? 0) > 0);

  const report = useCookbookFeedback();
  const writing = useRef(false);

  const toggleFavourite = () => {
    if (ownerId === null) return;
    const updateCookbook = async () => {
      if (writing.current) return;
      writing.current = true;
      report(null);
      try {
        await dispatch(persistFavouriteChange({ ownerId, recipe, operation: isFavourite ? 'remove' : 'save' })).unwrap();
        if (isFavourite && savedFavourite?.photoUri) {
          try {
            await deleteFavouritePhotoFromDocuments(savedFavourite.photoUri);
          } catch {
            report({ tone: 'info', title: 'Recipe removed', detail: `${recipe.name} left your cookbook. Its photo file could not be deleted from this device.` });
            return;
          }
        }
        report({ tone: 'success', title: isFavourite ? 'Removed from cookbook' : 'Saved to cookbook', detail: recipe.name });
      } catch {
        report({ tone: 'error', title: isFavourite ? 'Recipe couldn’t be removed' : 'Recipe couldn’t be saved',
          detail: `Try the ${isFavourite ? 'remove' : 'save'} button for ${recipe.name} again.` });
      } finally {
        writing.current = false;
      }
    };

    if (isFavourite && (savedFavourite?.note || savedFavourite?.photoUri)) {
      Alert.alert(
        'Remove saved recipe?',
        'This recipe has a personal note or photo. Removing it will delete both from this device.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Remove', style: 'destructive', onPress: updateCookbook },
        ],
      );
      return;
    }

    void updateCookbook();
  };

  return (
    <Pressable
      accessibilityHint={isPending ? 'Wait for the favourite update to finish' : isFavourite ? 'Removes this recipe from your favourites' : 'Saves this recipe to your favourites'}
      accessibilityLabel={isPending ? `Updating ${recipe.name} in favourites` : isFavourite ? `Remove ${recipe.name} from favourites` : `Save ${recipe.name} to favourites`}
      accessibilityRole="button"
      accessibilityState={{ disabled: ownerId === null || !isReady || isPending, selected: isFavourite }}
      disabled={ownerId === null || !isReady || isPending}
      onPress={toggleFavourite}
      style={({ pressed }) => [styles.button, style, pressed && styles.pressed, (ownerId === null || !isReady) && styles.disabled]}>
      {isPending ? <ActivityIndicator accessible={false} color={colors.accent} size="small" /> : (
        <Feather
          accessible={false}
          name={isFavourite ? 'check' : 'heart'}
          size={22}
          color={isFavourite ? colors.accent : colors.muted}
        />
      )}
      {showLabel ? <Text style={styles.label}>{isFavourite ? 'Saved' : 'Save recipe'}</Text> : null}
    </Pressable>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  button: {
    minWidth: 48,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.small,
    paddingHorizontal: spacing.medium,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.5 },
  label: { color: colors.ink, fontFamily: boldFont, fontSize: type.body },
}));
