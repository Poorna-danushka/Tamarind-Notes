import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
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

  if (!favourite || ownerId === null) {
    return <AuthLayout hasNativeHeader title="Recipe unavailable" description="Return to your cookbook and open a saved recipe." />;
  }
  const writeErrorMessage = writeError?.recipeId === id && writeError.operation === 'updateNote' ? writeError.message : undefined;
  return (
    <AuthLayout hasNativeHeader title={favourite.name} description="Your private cooking journal">
      <FavouriteNoteEditor key={`${ownerId}-${id}`} recipe={favourite} ownerId={ownerId}
        pending={pending} savedNote={favourite.note ?? ''} savedPhotoUri={favourite.photoUri} writeError={writeErrorMessage} />
    </AuthLayout>
  );
}

type FavouriteNoteEditorProps = {
  ownerId: number | null;
  pending: boolean;
  recipe: MealSummary;
  savedNote: string;
  savedPhotoUri?: string;
  writeError?: string;
};

type PhotoFeedback = {
  action: 'gallery' | 'camera' | 'remove';
  tone: 'error' | 'info' | 'success';
  message: string;
};

function FavouriteNoteEditor({ ownerId, pending, recipe, savedNote, savedPhotoUri, writeError }: FavouriteNoteEditorProps) {
  const { colors, mode } = useAppTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const [noteDraft, setNoteDraft] = useState(savedNote);
  const [photoFeedback, setPhotoFeedback] = useState<PhotoFeedback | null>(null);
  const noteStatus = pending ? 'Saving…' : noteDraft.trim() !== savedNote ? 'Unsaved changes' : savedNote ? 'Saved on this device' : '';
  const lastNoteStatus = useRef(noteStatus);

  useEffect(() => {
    if (Platform.OS === 'ios' && noteStatus && lastNoteStatus.current !== noteStatus) {
      AccessibilityInfo.announceForAccessibility(noteStatus);
    }
    lastNoteStatus.current = noteStatus;
  }, [noteStatus]);

  useEffect(() => {
    if (Platform.OS === 'ios' && photoFeedback) AccessibilityInfo.announceForAccessibility(photoFeedback.message);
  }, [photoFeedback]);

  useEffect(() => {
    if (Platform.OS === 'ios' && writeError) AccessibilityInfo.announceForAccessibility(writeError);
  }, [writeError]);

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
        <Text accessibilityLiveRegion="polite" style={styles.noteCounter}>{noteStatus}</Text>
        <Text accessibilityLabel={`Note length ${noteDraft.length} of ${NOTE_MAX_LENGTH} characters`} style={styles.noteCounter}>
          {noteDraft.length}/{NOTE_MAX_LENGTH}
        </Text>
      </View>
      <View style={styles.actionFeedback}>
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
        {writeError ? <Text accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.refreshErrorText}>{writeError}</Text> : null}
      </View>
      <Text accessibilityRole="header" style={styles.sectionTitle}>Kitchen photo</Text>
      {savedPhotoUri ? (
        <Image
          accessibilityLabel={`Personal photo for ${recipe.name}`}
          contentFit="cover"
          source={{ uri: savedPhotoUri }}
          style={styles.personalPhoto}
        />
      ) : null}
      <View style={styles.actionFeedback}>
        <ActionButton
          accessibilityHint="Opens your photo library to choose an image for this favourite"
          disabled={ownerId === null || pending}
          variant="secondary"
          icon="image"
          label={savedPhotoUri ? 'Replace from gallery' : 'Choose from gallery'}
          onPress={async () => {
            setPhotoFeedback(null);
            try {
              const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
              if (!permission.granted) {
                setPhotoFeedback({ action: 'gallery', tone: 'error', message: permission.canAskAgain
                  ? 'Photo library access is needed to choose an image.'
                  : 'Allow photo library access in Settings to choose an image.' });
                return;
              }
              const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                quality: 0.85,
              });
              if (result.canceled) {
                setPhotoFeedback({ action: 'gallery', tone: 'info', message: 'Photo selection cancelled. Your note is unchanged.' });
                return;
              }
              const uri = result.assets[0]?.uri;
              if (!uri || ownerId === null) {
                setPhotoFeedback({ action: 'gallery', tone: 'info', message: 'No photo was selected. Your note is unchanged.' });
                return;
              }
              await replaceFavouritePhoto(uri, recipe.id, savedPhotoUri, async ownedUri => {
                await dispatch(persistFavouriteChange({ ownerId, recipe, operation: 'updatePhoto', photoUri: ownedUri })).unwrap();
              });
              setPhotoFeedback({ action: 'gallery', tone: 'success', message: 'Photo saved on this device. Your note is unchanged.' });
            } catch {
              setPhotoFeedback({ action: 'gallery', tone: 'error', message: 'Could not save this photo. Your note is unchanged; try again.' });
            }
          }}
        />
        {photoFeedback?.action === 'gallery' ? (
          <Text accessibilityRole={photoFeedback.tone === 'error' ? 'alert' : undefined}
            accessibilityLiveRegion={photoFeedback.tone === 'error' ? 'assertive' : 'polite'}
            style={photoFeedbackStyle(styles, photoFeedback.tone)}>{photoFeedback.message}</Text>
        ) : null}
      </View>
      <View style={styles.actionFeedback}>
        <ActionButton
          accessibilityHint="Opens the camera so you can take a photo for this favourite"
          disabled={ownerId === null || pending}
          variant="secondary"
          icon="camera"
          label={savedPhotoUri ? 'Replace with camera photo' : 'Take a photo'}
          onPress={async () => {
            setPhotoFeedback(null);
            try {
              const permission = await ImagePicker.requestCameraPermissionsAsync();
              if (!permission.granted) {
                setPhotoFeedback({ action: 'camera', tone: 'error', message: permission.canAskAgain
                  ? 'Camera permission is required to take a photo.'
                  : 'Allow camera access in Settings to take a photo.' });
                return;
              }
              const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.85 });
              if (result.canceled) {
                setPhotoFeedback({ action: 'camera', tone: 'info', message: 'Photo capture cancelled. Your note is unchanged.' });
                return;
              }
              const uri = result.assets[0]?.uri;
              if (!uri || ownerId === null) {
                setPhotoFeedback({ action: 'camera', tone: 'info', message: 'No photo was captured. Your note is unchanged.' });
                return;
              }
              await replaceFavouritePhoto(uri, recipe.id, savedPhotoUri, async ownedUri => {
                await dispatch(persistFavouriteChange({ ownerId, recipe, operation: 'updatePhoto', photoUri: ownedUri })).unwrap();
              });
              setPhotoFeedback({ action: 'camera', tone: 'success', message: 'Photo saved on this device. Your note is unchanged.' });
            } catch {
              setPhotoFeedback({ action: 'camera', tone: 'error', message: 'Could not save this photo. Your note is unchanged; try again.' });
            }
          }}
        />
        {photoFeedback?.action === 'camera' ? (
          <Text accessibilityRole={photoFeedback.tone === 'error' ? 'alert' : undefined}
            accessibilityLiveRegion={photoFeedback.tone === 'error' ? 'assertive' : 'polite'}
            style={photoFeedbackStyle(styles, photoFeedback.tone)}>{photoFeedback.message}</Text>
        ) : null}
      </View>
      {savedPhotoUri ? (
        <ActionButton
          accessibilityHint="Removes the personal photo while keeping your cooking note"
          disabled={ownerId === null || pending}
          variant="danger"
          icon="trash-2"
          label="Remove personal photo"
          onPress={async () => {
            if (ownerId === null) return;
            setPhotoFeedback(null);
            try {
              await dispatch(persistFavouriteChange({ ownerId, recipe, operation: 'updatePhoto' })).unwrap();
              await deleteFavouritePhotoFromDocuments(savedPhotoUri);
              setPhotoFeedback({ action: 'remove', tone: 'success', message: 'Photo removed. Your cooking note is unchanged.' });
            } catch {
              setPhotoFeedback({ action: 'remove', tone: 'error', message: 'Could not finish removing the photo. Your note is unchanged; check the saved entry and try again.' });
            }
          }}
        />
      ) : null}
      {photoFeedback?.action === 'remove' ? (
        <Text accessibilityRole={photoFeedback.tone === 'error' ? 'alert' : undefined}
          accessibilityLiveRegion={photoFeedback.tone === 'error' ? 'assertive' : 'polite'}
          style={photoFeedbackStyle(styles, photoFeedback.tone)}>{photoFeedback.message}</Text>
      ) : null}
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  refreshErrorText: { color: colors.error, fontSize: type.body },
  photoInfoText: { color: colors.muted, fontSize: type.caption, lineHeight: 20 },
  photoSuccessText: { color: colors.accent, fontSize: type.caption, lineHeight: 20 },
  actionFeedback: { gap: spacing.small },
  noteEditor: { gap: spacing.medium, backgroundColor: colors.wash, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule, padding: spacing.medium },
  personalPhoto: { width: '100%', height: 220, borderRadius: 12, backgroundColor: colors.rule },
  noteStatus: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.small },
  noteCounter: { color: colors.muted, fontSize: type.caption, textAlign: 'right' },
  noteInput: { minHeight: 120, padding: spacing.medium, borderWidth: 1, borderColor: colors.rule, borderRadius: 8, backgroundColor: colors.surface, color: colors.ink, fontSize: type.body, lineHeight: 24 },
  sectionTitle: { color: colors.ink, fontFamily: editorial, fontSize: 26 },
}));

function photoFeedbackStyle(styles: ReturnType<typeof useStyles>, tone: PhotoFeedback['tone']) {
  if (tone === 'error') return styles.refreshErrorText;
  return tone === 'success' ? styles.photoSuccessText : styles.photoInfoText;
}
