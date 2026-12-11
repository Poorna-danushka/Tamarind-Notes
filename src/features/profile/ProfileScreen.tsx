import Feather from '@expo/vector-icons/Feather';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton } from '../../components/ActionButton';
import { JournalHeader } from '../../components/JournalHeader';
import { sessionMissing } from '../auth/authSlice';
import { clearAuthTokens } from '../auth/services/secureTokenStorage';
import { favouritesSelectors } from '../favourites/favouritesSlice';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { createThemedStyles, useAppTheme } from '../../theme/AppTheme';
import { editorial, spacing, type } from '../../theme/tokens';
import type { SignedInTabParamList } from '../../navigation/signedInTypes';

type Props = BottomTabScreenProps<SignedInTabParamList, 'Profile'>;

export function ProfileScreen({ navigation }: Props) {
  const { colors, mode } = useAppTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const profile = useAppSelector(state => state.auth.profile);
  const favourites = useAppSelector(favouritesSelectors.selectAll);
  const hydrationStatus = useAppSelector(state => state.favourites.hydrationStatus);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string>();
  const initials = `${profile?.firstName?.[0] ?? ''}${profile?.lastName?.[0] ?? ''}`.toUpperCase() || '?';
  const savedCount = hydrationStatus === 'ready' ? String(favourites.length) : '—';
  const notesCount = hydrationStatus === 'ready' ? favourites.filter(recipe => recipe.note?.trim()).length : '—';
  const photosCount = hydrationStatus === 'ready' ? favourites.filter(recipe => recipe.photoUri).length : '—';

  const signOut = async () => {
    setIsSigningOut(true);
    setSignOutError(undefined);
    try {
      await clearAuthTokens();
      dispatch(sessionMissing());
    } catch {
      setSignOutError('Could not securely sign you out. Please try again.');
      setIsSigningOut(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <JournalHeader />

        <View style={styles.heading}>
          <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
          <Text accessibilityRole="header" style={styles.title}>Profile</Text>
        </View>

        <View style={styles.identityCard}>
          <View style={styles.avatarFrame}>
            {profile?.image ? (
              <Image accessibilityLabel={`${profile.firstName}'s profile photo`} cachePolicy="disk"
                contentFit="cover" source={{ uri: profile.image }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarInitials}>{initials}</Text>
            )}
          </View>
          <View style={styles.identityCopy}>
            <Text style={styles.name}>{[profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || 'Recipe journal'}</Text>
            <Text style={styles.username}>@{profile?.username ?? 'cook'}</Text>
          </View>
          <View style={styles.memberMark}>
            <Feather accessible={false} name="check" size={16} color={colors.ink} />
          </View>
        </View>

        <View style={styles.statsRow}>
          <Stat label="Saved recipes" value={savedCount} />
          <Stat label="Cooking notes" value={notesCount} />
          <Stat label="Photos" value={photosCount} />
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Account details</Text>
          <View style={styles.detailsCard}>
            <DetailRow icon="mail" label="Email" value={profile?.email || 'Not available'} />
            <View style={styles.divider} />
            <DetailRow icon="user" label="Username" value={profile?.username || 'Not available'} />
            <View style={styles.divider} />
            <DetailRow icon="hash" label="Member ID" value={profile ? String(profile.id) : 'Not available'} />
          </View>
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Your cookbook</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Open saved recipes"
            onPress={() => navigation.navigate('Favourites')} style={({ pressed }) => [styles.collectionCard, pressed && styles.pressed]}>
            <View style={styles.collectionIcon}>
              <Feather accessible={false} name="bookmark" size={19} color={colors.accent} />
            </View>
            <View style={styles.collectionCopy}>
              <Text style={styles.collectionTitle}>Saved recipes</Text>
              <Text style={styles.collectionSubtitle}>Your favourites, notes and kitchen photos</Text>
            </View>
            <Feather accessible={false} name="chevron-right" size={19} color={colors.muted} />
          </Pressable>
        </View>

        <View style={styles.appearanceCard}>
          <View style={styles.appearanceIcon}>
            <Feather accessible={false} name={mode === 'dark' ? 'moon' : 'sun'} size={18} color={colors.accent} />
          </View>
          <View style={styles.collectionCopy}>
            <Text style={styles.collectionTitle}>Appearance</Text>
            <Text style={styles.collectionSubtitle}>Follows your device&apos;s {mode} theme</Text>
          </View>
        </View>

        {signOutError ? <Text accessibilityLiveRegion="assertive" style={styles.error}>{signOutError}</Text> : null}
        <ActionButton accessibilityHint="Ends this session and returns to sign in" disabled={isSigningOut}
          icon="log-out" label={isSigningOut ? 'Signing out…' : 'Sign out'} onPress={signOut} variant="danger" />
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  const styles = useStyles();
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text numberOfLines={1} style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function DetailRow({ icon, label, value }: { icon: 'mail' | 'user' | 'hash'; label: string; value: string }) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  return (
    <View style={styles.detailRow}>
      <Feather accessible={false} name={icon} size={17} color={colors.muted} />
      <View style={styles.detailCopy}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text numberOfLines={1} style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, gap: spacing.medium, paddingHorizontal: spacing.medium, paddingTop: spacing.small, paddingBottom: spacing.section, width: '100%', maxWidth: 740, alignSelf: 'center' },
  heading: { gap: 4, paddingTop: spacing.small },
  eyebrow: { color: colors.accent, fontSize: 11, fontWeight: '800', letterSpacing: 1.3 },
  title: { color: colors.ink, fontSize: 32, lineHeight: 39, fontWeight: '800', letterSpacing: -0.7, fontFamily: editorial },
  identityCard: { minHeight: 110, flexDirection: 'row', alignItems: 'center', gap: spacing.medium, padding: spacing.medium, borderRadius: 23, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  avatarFrame: { width: 68, height: 68, borderRadius: 23, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.highlight },
  avatarImage: { width: '100%', height: '100%' },
  avatarInitials: { color: colors.ink, fontFamily: editorial, fontSize: 24, fontWeight: '800' },
  identityCopy: { flex: 1, minWidth: 0, gap: 4 },
  name: { color: colors.ink, fontFamily: editorial, fontSize: 22, lineHeight: 27, fontWeight: '800' },
  username: { color: colors.muted, fontSize: type.caption },
  memberMark: { width: 30, height: 30, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.highlight },
  statsRow: { flexDirection: 'row', gap: spacing.small },
  stat: { flex: 1, minWidth: 0, minHeight: 78, justifyContent: 'center', gap: 3, paddingHorizontal: spacing.small, paddingVertical: spacing.small, borderRadius: 18, backgroundColor: colors.wash },
  statValue: { color: colors.ink, fontFamily: editorial, fontSize: 22, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: 10, fontWeight: '700' },
  section: { gap: spacing.small },
  sectionTitle: { color: colors.ink, fontFamily: editorial, fontSize: type.lead, fontWeight: '800' },
  detailsCard: { paddingHorizontal: spacing.medium, borderRadius: 21, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  detailRow: { minHeight: 65, flexDirection: 'row', alignItems: 'center', gap: spacing.medium },
  detailCopy: { flex: 1, minWidth: 0, gap: 3 },
  detailLabel: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  detailValue: { color: colors.ink, fontSize: type.caption, fontWeight: '600' },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.rule },
  collectionCard: { minHeight: 80, flexDirection: 'row', alignItems: 'center', gap: spacing.medium, padding: spacing.medium, borderRadius: 21, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  appearanceCard: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: spacing.medium, padding: spacing.medium, borderRadius: 21, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  collectionIcon: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.wash },
  appearanceIcon: { width: 38, height: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.wash },
  collectionCopy: { flex: 1, minWidth: 0, gap: 4 },
  collectionTitle: { color: colors.ink, fontSize: type.caption, fontWeight: '700' },
  collectionSubtitle: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  error: { color: colors.error, fontSize: type.caption },
  pressed: { opacity: 0.78 },
}));
