import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { ActionButton } from '../../../components/ActionButton';
import { createThemedStyles, useAppTheme } from '../../../theme/AppTheme';
import { spacing, type } from '../../../theme/tokens';
import { AuthLayout } from '../../auth/components/AuthLayout';
import type { SignedInStackParamList } from '../../../navigation/signedInTypes';
import { useGetMealDetailsQuery } from '../services/recipesApi';
import { isSnapshotStale, MEAL_DETAILS_MAX_AGE_MS } from '../services/recipeCachePolicy';
import { useAppDispatch, useAppSelector } from '../../../state/hooks';
import { useReconnectRefresh } from '../../network/useReconnectRefresh';
import { deriveImageQuality } from '../../network/networkQualityPolicy';
import { mealImageVariantUrl } from '../services/mealImageUrl';
import { RecipeImage } from '../../../components/RecipeImage';
import { FavouriteToggleButton } from '../../favourites/components/FavouriteToggleButton';
import { persistFavouriteChange } from '../../favourites/favouritesSlice';
import { deleteFavouritePhotoFromDocuments, replaceFavouritePhoto } from '../../favourites/services/personalPhotoStorage';
import type { MealSummary } from '../types';

type Props = NativeStackScreenProps<SignedInStackParamList, 'RecipeDetails'>;
const NOTE_MAX_LENGTH = 500;

export function RecipeDetailsScreen({ route }: Props) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const { currentData: meal, error, isFetching, refetch } = useGetMealDetailsQuery(route.params.recipeId);
  const fetchedAt = useAppSelector(state => state.recipeCache.detailsFetchedAt[route.params.recipeId]);
  const imageQuality = useAppSelector(state => deriveImageQuality(state.network));
  const favouriteWriteError = useAppSelector(state => state.favourites.writeError?.message);
  const favourite = useAppSelector(state => state.favourites.entities[route.params.recipeId]);
  const ownerId = useAppSelector(state => state.favourites.ownerId);
  const isFavouriteWritePending = useAppSelector(state => (state.favourites.pendingWritesById[route.params.recipeId] ?? 0) > 0);
  useReconnectRefresh([{
    key: `meal-details:${route.params.recipeId}`,
    isStale: isSnapshotStale(fetchedAt, MEAL_DETAILS_MAX_AGE_MS),
    isFetching,
    refetch: () => { void refetch(); },
  }]);

  if (isFetching && !meal) {
    return (
      <AuthLayout title="Recipe details" description="Loading this recipe...">
        <ActivityIndicator color={colors.accent} size="large" />
      </AuthLayout>
    );
  }

  if (error && !meal) {
    return (
      <AuthLayout title="Recipe details" description="We couldn't load this recipe right now.">
        <ActionButton
          accessibilityHint="Retries loading this recipe"
          icon="refresh-cw"
          label="Retry"
          onPress={() => { void refetch(); }}
        />
      </AuthLayout>
    );
  }

  if (!meal) {
    return <AuthLayout title="Recipe not found" description="This recipe is no longer available." />;
  }

  return (
    <AuthLayout
      title={meal.name}
      description={meal.category}>
      {error ? (
        <View style={styles.refreshError}>
          <Text accessibilityLiveRegion="polite" style={styles.refreshErrorText}>Showing the saved recipe. We couldn&apos;t refresh it.</Text>
          <ActionButton
            accessibilityHint="Retries refreshing this saved recipe"
            icon="refresh-cw"
            label="Retry"
            onPress={() => { void refetch(); }}
          />
        </View>
      ) : null}
      {favouriteWriteError ? <Text accessibilityLiveRegion="assertive" style={styles.refreshErrorText}>{favouriteWriteError}</Text> : null}
      <FavouriteToggleButton recipe={meal} showLabel />
      {favourite ? (
        <FavouriteNoteEditor
          key={meal.id}
          ownerId={ownerId}
          pending={isFavouriteWritePending}
          recipe={meal}
          savedNote={favourite.note ?? ''}
          savedPhotoUri={favourite.photoUri}
        />
      ) : null}
      <RecipeImage
        accessibilityLabel={`${meal.name} recipe`}
        uri={mealImageVariantUrl(meal.thumbnailUrl, imageQuality)}
        style={styles.image}
      />
      {meal.ingredients.length > 0 ? (
        <View style={styles.ingredients}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Ingredients</Text>
          {meal.ingredients.map((ingredient, index) => (
            <View key={`${meal.id}-${ingredient.name}-${index}`} style={styles.ingredientRow}>
              <Text style={styles.body}>{ingredient.name}</Text>
              {ingredient.measure ? <Text style={styles.measure}>{ingredient.measure}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}
      <View style={styles.instructions}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Instructions</Text>
        <Text style={styles.body}>{meal.instructions}</Text>
      </View>
    </AuthLayout>
  );
}

type FavouriteNoteEditorProps = {
  ownerId: number | null;
  pending: boolean;
  recipe: MealSummary;
  savedNote: string;
  savedPhotoUri?: string;
};

function FavouriteNoteEditor({ ownerId, pending, recipe, savedNote, savedPhotoUri }: FavouriteNoteEditorProps) {
  const { colors, mode } = useAppTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const [noteDraft, setNoteDraft] = useState(savedNote);
  const [pickerError, setPickerError] = useState<string | null>(null);

  return (
    <View style={styles.noteEditor}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>My cooking note</Text>
      {savedPhotoUri ? (
        <Image
          accessibilityLabel={`Personal photo for ${recipe.name}`}
          contentFit="cover"
          source={{ uri: savedPhotoUri }}
          style={styles.personalPhoto}
        />
      ) : null}
      <TextInput
        accessibilityLabel="My cooking note"
        accessibilityHint="Add a personal cooking note to this saved recipe"
        maxLength={NOTE_MAX_LENGTH}
        multiline
        onChangeText={setNoteDraft}
        placeholder="Add a note about how you made this dish"
        keyboardAppearance={mode}
        selectionColor={colors.accent}
        placeholderTextColor={colors.muted}
        style={styles.noteInput}
        textAlignVertical="top"
        value={noteDraft}
      />
      <Text style={styles.noteCounter}>{noteDraft.length}/{NOTE_MAX_LENGTH} characters</Text>
      <ActionButton
        accessibilityHint="Saves this note with your favourite recipe"
        disabled={ownerId === null || pending}
        icon="save"
        label={pending ? 'Saving note...' : 'Save note'}
        onPress={() => {
          if (ownerId !== null) {
            dispatch(persistFavouriteChange({ ownerId, recipe, operation: 'updateNote', note: noteDraft }));
          }
        }}
      />
      <ActionButton
        accessibilityHint="Opens your photo library to choose an image for this favourite"
        disabled={ownerId === null || pending}
        icon="image"
        label={savedPhotoUri ? 'Replace gallery image' : 'Choose gallery image'}
        onPress={async () => {
          setPickerError(null);
          try {
            const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!permission.granted) {
              setPickerError(permission.canAskAgain
                ? 'Photo library access is needed to choose an image.'
                : 'Allow photo library access in Settings to choose an image.');
              return;
            }
            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              allowsEditing: true,
              quality: 0.85,
            });
            const uri = result.canceled ? undefined : result.assets[0]?.uri;
            if (!uri || ownerId === null) return;
            await replaceFavouritePhoto(uri, recipe.id, savedPhotoUri, async ownedUri => {
              await dispatch(persistFavouriteChange({ ownerId, recipe, operation: 'updatePhoto', photoUri: ownedUri })).unwrap();
            });
          } catch {
            setPickerError('Could not select image. Try again.');
          }
        }}
      />
      <ActionButton
        accessibilityHint="Opens the camera so you can take a photo for this favourite"
        disabled={ownerId === null || pending}
        icon="camera"
        label={savedPhotoUri ? 'Replace with camera photo' : 'Take a photo'}
        onPress={async () => {
          setPickerError(null);
          try {
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (!permission.granted) {
              setPickerError('Camera permission is required to take a photo.');
              return;
            }
            const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.85 });
            const uri = result.canceled ? undefined : result.assets[0]?.uri;
            if (!uri || ownerId === null) return;
            await replaceFavouritePhoto(uri, recipe.id, savedPhotoUri, async ownedUri => {
              await dispatch(persistFavouriteChange({ ownerId, recipe, operation: 'updatePhoto', photoUri: ownedUri })).unwrap();
            });
          } catch {
            setPickerError('Could not take photo. Try again.');
          }
        }}
      />
      {savedPhotoUri ? (
        <ActionButton
          accessibilityHint="Removes the personal photo while keeping your cooking note"
          disabled={ownerId === null || pending}
          icon="trash-2"
          label="Remove personal photo"
          onPress={async () => {
            if (ownerId === null) return;
            try {
              await dispatch(persistFavouriteChange({ ownerId, recipe, operation: 'updatePhoto' })).unwrap();
              await deleteFavouritePhotoFromDocuments(savedPhotoUri);
            } catch {
              setPickerError('Could not remove photo. Try again.');
            }
          }}
        />
      ) : null}
      {pickerError ? <Text accessibilityLiveRegion="polite" style={styles.refreshErrorText}>{pickerError}</Text> : null}
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  image: { width: '100%', height: 240, borderRadius: 12, backgroundColor: colors.rule },
  refreshError: { gap: spacing.small },
  refreshErrorText: { color: colors.error, fontSize: type.body },
  ingredients: { gap: spacing.small },
  ingredientRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.medium, paddingVertical: spacing.small, borderBottomWidth: 1, borderBottomColor: colors.rule },
  measure: { color: colors.muted, fontSize: type.body, flexShrink: 0 },
  instructions: { gap: spacing.small },
  noteEditor: { gap: spacing.small },
  personalPhoto: { width: '100%', height: 220, borderRadius: 12, backgroundColor: colors.rule },
  noteCounter: { color: colors.muted, fontSize: type.caption, textAlign: 'right' },
  noteInput: { minHeight: 120, padding: spacing.medium, borderWidth: 1, borderColor: colors.rule, borderRadius: 8, backgroundColor: colors.surface, color: colors.ink, fontSize: type.body, lineHeight: 24 },
  sectionTitle: { color: colors.ink, fontSize: type.lead, fontWeight: '700' },
  body: { color: colors.ink, fontSize: type.body, lineHeight: 25 },
}));
