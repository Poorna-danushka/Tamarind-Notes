import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { ActionButton } from '../../components/ActionButton';
import { AuthLayout } from '../auth/components/AuthLayout';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { createThemedStyles, useAppTheme } from '../../theme/AppTheme';
import { editorial, spacing, type } from '../../theme/tokens';
import type { SignedInStackParamList } from '../../navigation/signedInTypes';
import type { MealSummary } from '../recipes/types';
import { persistFavouriteChange } from './favouritesSlice';
import { deleteFavouritePhotoFromDocuments, replaceFavouritePhoto } from './services/personalPhotoStorage';

const NOTE_MAX_LENGTH = 500;
type Props = NativeStackScreenProps<SignedInStackParamList, 'CookingJournal'>;

export function CookingJournalScreen({ route }: Pick<Props, 'route'>) {
  const id = route.params.recipeId;
  const favourite = useAppSelector(state => state.favourites.entities[id]);
  const ownerId = useAppSelector(state => state.favourites.ownerId);
  const pending = useAppSelector(state => Boolean(state.favourites.pendingWritesById[id]));
  const writeError = useAppSelector(state => state.favourites.writeError);
  const styles = useStyles();

  if (!favourite || ownerId === null) {
    return <AuthLayout hasNativeHeader title="Recipe unavailable" description="Return to your cookbook and open a saved recipe." />;
  }
  return (
    <AuthLayout hasNativeHeader title={favourite.name} description="Your private cooking journal">
      {writeError?.recipeId === id ? <Text accessibilityRole="alert" style={styles.refreshErrorText}>{writeError.message}</Text> : null}
      <FavouriteNoteEditor key={`${ownerId}-${id}`} recipe={favourite} ownerId={ownerId}
        pending={pending} savedNote={favourite.note ?? ''} savedPhotoUri={favourite.photoUri} />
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
      <Text accessibilityRole="header" style={styles.sectionTitle}>Cooking note</Text>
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
      <View style={styles.noteStatus}>
        <Text accessibilityLiveRegion="polite" style={styles.noteCounter}>{pending ? 'Saving…' : noteDraft.trim() !== savedNote ? 'Unsaved changes' : savedNote ? 'Saved on this device' : ''}</Text>
        <Text style={styles.noteCounter}>{noteDraft.length}/{NOTE_MAX_LENGTH}</Text>
      </View>
      <ActionButton
        accessibilityHint="Saves this note with your favourite recipe"
        disabled={ownerId === null || pending}
        icon="save"
        label={pending ? 'Saving…' : 'Save note'}
        onPress={() => {
          if (ownerId !== null) {
            dispatch(persistFavouriteChange({ ownerId, recipe, operation: 'updateNote', note: noteDraft }));
          }
        }}
      />
      <Text accessibilityRole="header" style={styles.sectionTitle}>Kitchen photo</Text>
      {savedPhotoUri ? (
        <Image
          accessibilityLabel={`Personal photo for ${recipe.name}`}
          contentFit="cover"
          source={{ uri: savedPhotoUri }}
          style={styles.personalPhoto}
        />
      ) : null}
      <ActionButton
        accessibilityHint="Opens your photo library to choose an image for this favourite"
        disabled={ownerId === null || pending}
        variant="secondary"
        icon="image"
        label={savedPhotoUri ? 'Replace from gallery' : 'Choose from gallery'}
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
        variant="secondary"
        icon="camera"
        label={savedPhotoUri ? 'Replace with camera photo' : 'Take a photo'}
        onPress={async () => {
          setPickerError(null);
          try {
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (!permission.granted) {
              setPickerError(permission.canAskAgain ? 'Camera permission is required to take a photo.' : 'Allow camera access in Settings to take a photo.');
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
          variant="danger"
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
  refreshErrorText: { color: colors.error, fontSize: type.body },
  noteEditor: { gap: spacing.medium, backgroundColor: colors.wash, borderRadius: 16, padding: spacing.medium },
  personalPhoto: { width: '100%', height: 220, borderRadius: 12, backgroundColor: colors.rule },
  noteStatus: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.small },
  noteCounter: { color: colors.muted, fontSize: type.caption, textAlign: 'right' },
  noteInput: { minHeight: 120, padding: spacing.medium, borderWidth: 1, borderColor: colors.rule, borderRadius: 8, backgroundColor: colors.surface, color: colors.ink, fontSize: type.body, lineHeight: 24 },
  sectionTitle: { color: colors.ink, fontFamily: editorial, fontSize: 26 },
}));
