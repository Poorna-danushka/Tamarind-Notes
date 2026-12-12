import Feather from '@expo/vector-icons/Feather';
import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { ActionButton } from '../../components/ActionButton';
import { GlassPanel } from '../../components/GlassPanel';
import { OperationFeedback, type FeedbackMessage } from '../../components/OperationFeedback';
import { AuthLayout } from '../auth/components/AuthLayout';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { createThemedStyles, useAppTheme } from '../../theme/AppTheme';
import { bodyFont, editorial, spacing, type } from '../../theme/tokens';
import type { SignedInStackParamList } from '../../navigation/signedInTypes';
import type { FavouriteMeal } from '../recipes/types';
import { persistFavouriteChange } from './favouritesSlice';
import { deleteFavouritePhotoFromDocuments, replaceFavouritePhoto } from './services/personalPhotoStorage';

const NOTE_MAX_LENGTH = 500;
type Props = NativeStackScreenProps<SignedInStackParamList, 'CookingJournal'>;
type PhotoAction = 'gallery' | 'camera' | 'remove';

export function CookingJournalScreen({ route }: Pick<Props, 'route'>) {
  const id = route.params.recipeId;
  const recipe = useAppSelector(state => state.favourites.entities[id]);
  const ownerId = useAppSelector(state => state.favourites.ownerId);
  const pending = useAppSelector(state => Boolean(state.favourites.pendingWritesById[id]));
  if (!recipe || ownerId === null) {
    return <AuthLayout hasNativeHeader title="Recipe unavailable" description="Return to your cookbook and open a saved recipe." />;
  }
  return (
    <AuthLayout hasNativeHeader title={recipe.name} description="Your private cooking journal">
      <JournalEditor key={`${ownerId}-${id}`} recipe={recipe} ownerId={ownerId} pending={pending} />
    </AuthLayout>
  );
}

function JournalEditor({ ownerId, recipe, pending }: { ownerId: number; recipe: FavouriteMeal; pending: boolean }) {
  const { colors, mode } = useAppTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const savedNote = recipe.note ?? '';
  const [draft, setDraft] = useState(savedNote);
  const latestDraft = useRef(savedNote);
  const [noteResult, setNoteResult] = useState<FeedbackMessage | null>(null);
  const [photoResult, setPhotoResult] = useState<(FeedbackMessage & { action: PhotoAction }) | null>(null);
  const [active, setActive] = useState<PhotoAction | 'note' | null>(null);
  const locked = useRef(false);
  const busy = pending || active !== null;
  const dirty = draft.trim() !== savedNote;

  function begin(action: PhotoAction | 'note') {
    if (locked.current || pending) return false;
    locked.current = true;
    setActive(action);
    if (action === 'note') setNoteResult(null);
    else setPhotoResult(null);
    return true;
  }

  function finish() {
    locked.current = false;
    setActive(null);
  }

  async function saveNote() {
    if (!dirty || !begin('note')) return;
    const submittedDraft = draft;
    const note = draft.trim();
    Keyboard.dismiss();
    try {
      await dispatch(persistFavouriteChange({ ownerId, recipe, operation: 'updateNote', note })).unwrap();
      if (submittedDraft === latestDraft.current) {
        latestDraft.current = note;
        setDraft(note);
        setNoteResult(note
          ? { tone: 'success', title: 'Cooking note saved', detail: 'Available offline in your cookbook.' }
          : { tone: 'success', title: 'Cooking note cleared', detail: 'The recipe stays in your cookbook.' });
      }
    } catch {
      if (latestDraft.current.trim() !== savedNote) {
        setNoteResult({ tone: 'error', title: 'Couldn’t save your note', detail: 'Your draft is still here. Tap Retry save to try again.' });
      }
    } finally {
      finish();
    }
  }

  async function choosePhoto(action: 'gallery' | 'camera') {
    if (!begin(action)) return;
    const gallery = action === 'gallery';
    try {
      const permission = gallery ? await ImagePicker.requestMediaLibraryPermissionsAsync() : await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        const access = gallery ? 'photo library' : 'camera';
        setPhotoResult({ action, tone: 'error', title: gallery ? 'Photo library access needed' : 'Camera access needed',
          detail: permission.canAskAgain ? `Try again and allow ${access} access.` : `Allow ${access} access in Settings, then try again.` });
        return;
      }
      const result = gallery
        ? await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.85 })
        : await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.85 });
      if (result.canceled || !result.assets[0]?.uri) {
        setPhotoResult({ action, tone: 'info', title: result.canceled ? (gallery ? 'Photo selection cancelled' : 'Camera cancelled') : 'No photo received',
          detail: 'Your journal is unchanged.' });
        return;
      }
      const outcome = await replaceFavouritePhoto(result.assets[0].uri, recipe.id, recipe.photoUri, async photoUri => {
        await dispatch(persistFavouriteChange({ ownerId, recipe, operation: 'updatePhoto', photoUri })).unwrap();
      });
      setPhotoResult({ action, title: recipe.photoUri ? 'Kitchen photo replaced' : 'Kitchen photo added',
        tone: outcome === 'saved-with-old-file' ? 'info' : 'success',
        detail: outcome === 'saved-with-old-file' ? 'The new photo is saved. The old file could not be deleted.' : 'Saved on this device. Your note is unchanged.' });
    } catch {
      setPhotoResult({ action, tone: 'error', title: 'Couldn’t save the photo',
        detail: gallery ? 'Choose from your gallery again. Your note is unchanged.' : 'Try taking the photo again. Your note is unchanged.' });
    } finally {
      finish();
    }
  }

  async function removePhoto() {
    const oldUri = recipe.photoUri;
    if (!oldUri || !begin('remove')) return;
    try {
      await dispatch(persistFavouriteChange({ ownerId, recipe, operation: 'updatePhoto' })).unwrap();
      try {
        await deleteFavouritePhotoFromDocuments(oldUri);
        setPhotoResult({ action: 'remove', tone: 'success', title: 'Kitchen photo removed', detail: 'Your cooking note is unchanged.' });
      } catch {
        setPhotoResult({ action: 'remove', tone: 'info', title: 'Photo removed from your journal', detail: 'The image file could not be deleted from this device.' });
      }
    } catch {
      setPhotoResult({ action: 'remove', tone: 'error', title: 'Couldn’t remove the photo', detail: 'The photo is still attached. Try Remove personal photo again.' });
    } finally {
      finish();
    }
  }

  let saveLabel = savedNote && !draft.trim() ? 'Clear note' : 'Save note';
  if (active === 'note') saveLabel = 'Saving…';
  else if (noteResult?.tone === 'error') saveLabel = 'Retry save';
  else if (noteResult?.tone === 'success') saveLabel = savedNote ? 'Note saved' : 'Note cleared';

  return (
    <View style={styles.noteEditor}>
      <GlassPanel style={styles.notePage}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Cooking note</Text>
        <TextInput accessibilityLabel="My cooking note" accessibilityHint="Add a personal cooking note to this saved recipe"
          maxLength={NOTE_MAX_LENGTH} multiline onChangeText={value => {
            latestDraft.current = value;
            setDraft(value);
            setNoteResult(null);
          }}
          placeholder="Add a note about how you made this dish" keyboardAppearance={mode}
          selectionColor={colors.accent} placeholderTextColor={colors.muted}
          style={styles.noteInput} textAlignVertical="top" value={draft} />
        <View style={styles.noteStatus}>
          <Text style={styles.draftStatus}>{dirty ? 'Unsaved changes' : savedNote && !noteResult ? 'Saved on this device' : ''}</Text>
          <Text accessibilityLabel={`Note length ${draft.length} of ${NOTE_MAX_LENGTH} characters`} style={styles.noteCounter}>
            {draft.length}/{NOTE_MAX_LENGTH}
          </Text>
        </View>
        <ActionButton disabled={busy || !dirty} busy={active === 'note'}
          icon={noteResult?.tone === 'success' ? 'check' : 'save'}
          label={saveLabel}
          onPress={() => { void saveNote(); }} />
        {noteResult ? <OperationFeedback {...noteResult} /> : null}
      </GlassPanel>
      <GlassPanel style={styles.photoPage}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Kitchen photo</Text>
        {recipe.photoUri ? (
          <Image accessibilityLabel={`Personal photo for ${recipe.name}`} contentFit="cover" source={{ uri: recipe.photoUri }} style={styles.personalPhoto} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Feather name="camera" accessible={false} color={colors.accent} size={28} />
            <Text style={styles.placeholderTitle}>Add your dish photo</Text>
            <Text style={styles.photoInfoText}>Choose a photo or take one in your kitchen.</Text>
          </View>
        )}
        <ActionButton accessibilityHint="Opens your photo library" disabled={busy}
          variant={recipe.photoUri ? 'secondary' : 'primary'} busy={active === 'gallery'} icon="image"
          label={recipe.photoUri ? 'Replace from gallery' : 'Choose from gallery'} onPress={() => choosePhoto('gallery')} />
        {photoResult?.action === 'gallery' ? <OperationFeedback {...photoResult} /> : null}
        <ActionButton accessibilityHint="Opens the camera" disabled={busy} variant="secondary"
          busy={active === 'camera'} icon="camera" label={recipe.photoUri ? 'Replace with camera photo' : 'Take a photo'}
          onPress={() => choosePhoto('camera')} />
        {photoResult?.action === 'camera' ? <OperationFeedback {...photoResult} /> : null}
        {recipe.photoUri ? <ActionButton accessibilityHint="Removes the personal photo while keeping your cooking note"
          disabled={busy} variant="danger" busy={active === 'remove'} icon="trash-2" label="Remove personal photo" onPress={removePhoto} /> : null}
        {photoResult?.action === 'remove' ? <OperationFeedback {...photoResult} /> : null}
      </GlassPanel>
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  photoInfoText: { color: colors.muted, fontFamily: bodyFont, fontSize: type.caption, lineHeight: 20 },
  noteEditor: { gap: spacing.medium },
  notePage: { gap: 12, padding: 18 },
  photoPage: { gap: 12, padding: 18 },
  photoPlaceholder: { minHeight: 136, backgroundColor: colors.wash, borderRadius: 18, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.rule, padding: 12, gap: 5, justifyContent: 'center', alignItems: 'center' },
  placeholderTitle: { color: colors.ink, fontFamily: editorial, fontSize: 19 },
  personalPhoto: { width: '100%', height: 220, borderRadius: 12, backgroundColor: colors.rule },
  noteStatus: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.small },
  draftStatus: { flex: 1, color: colors.muted, fontFamily: bodyFont, fontSize: type.caption },
  noteCounter: { color: colors.muted, fontFamily: bodyFont, fontSize: type.caption, textAlign: 'right' },
  noteInput: { position: 'relative', minHeight: 120, padding: spacing.medium, borderWidth: 1, borderColor: colors.rule, borderRadius: 16, backgroundColor: colors.surface, color: colors.ink, fontFamily: bodyFont, fontSize: type.body, lineHeight: 24 },
  sectionTitle: { color: colors.ink, fontFamily: editorial, fontSize: 26 },
}));
