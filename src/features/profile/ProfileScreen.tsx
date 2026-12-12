import { OperationFeedback } from '../../components/OperationFeedback';
import { GlassPanel } from '../../components/GlassPanel';
import Feather from '@expo/vector-icons/Feather';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Image } from 'expo-image';
import { BrandMark } from '../../components/BrandMark';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton } from '../../components/ActionButton';
import { PageWash } from '../../components/PageWash';
import { sessionMissing } from '../auth/authSlice';
import { endSession } from '../auth/services/signOut';
import { favouritesSelectors } from '../favourites/favouritesSlice';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { createThemedStyles, useAppTheme } from '../../theme/AppTheme';
import { bodyFont, boldFont, editorial, spacing, type } from '../../theme/tokens';
import type { SignedInTabParamList } from '../../navigation/signedInTypes';

type Props = BottomTabScreenProps<SignedInTabParamList, 'Profile'>;

export function ProfileScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const profile = useAppSelector(state => state.auth.profile);
  const favourites = useAppSelector(favouritesSelectors.selectAll);
  const totalsReady = useAppSelector(state =>
    state.favourites.hydrationStatus === 'ready' && state.favourites.ownerId === profile?.id);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string>();
  const [failedAvatar, setFailedAvatar] = useState<string>();
  const image = profile?.image;
  const showPersonalAvatar = image && image !== failedAvatar && !/^https:\/\/(?:www\.)?dummyjson\.com\/icon\//i.test(image);
  const savedCount = totalsReady ? favourites.length : '—';
  const notesCount = totalsReady ? favourites.filter(recipe => recipe.note?.trim()).length : '—';
  const photosCount = totalsReady ? favourites.filter(recipe => recipe.photoUri).length : '—';

  const signOut = async () => {
    if (!profile || isSigningOut) return;
    setIsSigningOut(true);
    setSignOutError(undefined);
    try {
      await endSession(profile.id);
      dispatch(sessionMissing());
    } catch {
      setSignOutError('Could not securely sign you out. Please try again.');
      setIsSigningOut(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <PageWash />
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>Profile</Text>
        <GlassPanel style={styles.identityCard}>
          <View style={styles.identityRow}>
            {showPersonalAvatar ? <Image source={{ uri: image }} accessibilityLabel="Profile photo"
              contentFit="cover" cachePolicy="disk" style={styles.avatar} onError={() => setFailedAvatar(image)} />
              : <BrandMark size={80} />}
            <View style={styles.identityCopy}>
              <Text style={styles.name}>{[profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || 'Your cookbook'}</Text>
              <Text style={styles.username}>@{profile?.username ?? 'cook'}</Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <Stat label="Saved recipes" value={savedCount} />
            <Stat label="Cooking notes" value={notesCount} />
            <Stat label="Photos" value={photosCount} />
          </View>
        </GlassPanel>
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Account details</Text>
          <GlassPanel style={styles.detailsCard}>
            <DetailRow icon="mail" label="Email" value={profile?.email || 'Not available'} />
            <View style={styles.divider} />
            <DetailRow icon="user" label="Username" value={profile?.username || 'Not available'} />
            <View style={styles.divider} />
            <DetailRow icon="hash" label={profile && profile.id < 0 ? 'Account type' : 'Member ID'}
              value={profile && profile.id < 0 ? 'Temporary session' : profile ? String(profile.id) : 'Not available'} />
          </GlassPanel>
        </View>

        <GlassPanel style={styles.appearanceCard}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Appearance</Text>
          <View style={styles.appearanceRow}>
            <Feather accessible={false} name="smartphone" size={20} color={colors.accent} />
            <View style={styles.appearanceCopy}>
              <Text style={styles.choiceLabel}>Use device settings</Text>
              <Text style={styles.appearanceHint}>Cloveleaf changes between light and dark mode with your phone.</Text>
            </View>
          </View>
        </GlassPanel>
        <ActionButton variant="secondary" icon="book-open" label="Open cookbook" onPress={() => navigation.navigate('Favourites')} />
        {profile && profile.id < 0 ? <Text style={styles.detailLabel}>Signing out removes this temporary profile, its notes and its photos from this device.</Text> : null}
        {signOutError ? <OperationFeedback tone="error" title="Still signed in" detail={signOutError} /> : null}
        <ActionButton accessibilityHint="Ends this session and returns to sign in" disabled={isSigningOut} busy={isSigningOut}
          icon="log-out" label={isSigningOut ? 'Signing out…' : 'Sign out'} onPress={signOut} variant="danger" />
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  const styles = useStyles();
  return (
    <View accessible accessibilityLabel={`${label}, ${value === '—' ? 'unavailable' : value}`} style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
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
        <Text selectable style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, gap: spacing.medium, paddingHorizontal: spacing.medium, paddingTop: spacing.small, paddingBottom: spacing.section, width: '100%', maxWidth: 740, alignSelf: 'center' },
  title: { color: colors.ink, fontSize: type.title, letterSpacing: -1, fontFamily: editorial },
  avatar: { width: 80, height: 80, borderRadius: 22 },
  identityCard: { padding: 18, gap: 18 },
  identityRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  identityCopy: { flex: 1, minWidth: 0, gap: 4 },
  name: { color: colors.ink, fontFamily: editorial, fontSize: 26, lineHeight: 32 },
  username: { color: colors.muted, fontFamily: bodyFont, fontSize: type.caption },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.rule, paddingTop: 12 },
  stat: { flex: 1, minWidth: 70, justifyContent: 'center', gap: 4 },
  statValue: { color: colors.accent, fontFamily: editorial, fontSize: 26 },
  statLabel: { color: colors.muted, fontFamily: bodyFont, fontSize: 12 },
  section: { gap: spacing.small }, sectionTitle: { color: colors.ink, fontFamily: editorial, fontSize: type.lead },
  detailsCard: { paddingHorizontal: 18 },
  detailRow: { minHeight: 65, flexDirection: 'row', alignItems: 'center', gap: spacing.medium },
  detailCopy: { flex: 1, minWidth: 0, gap: 3 },
  detailLabel: { color: colors.muted, fontFamily: boldFont, fontSize: 11 },
  detailValue: { color: colors.ink, fontFamily: boldFont, fontSize: type.caption },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.rule },
  appearanceCard: { gap: 12, padding: 16 },
  appearanceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.small, backgroundColor: colors.wash, padding: 14, borderRadius: 18 },
  appearanceCopy: { flex: 1, gap: 3 },
  choiceLabel: { color: colors.ink, fontFamily: boldFont, fontSize: type.caption },
  appearanceHint: { color: colors.muted, fontFamily: bodyFont, fontSize: 12, lineHeight: 17 },
}));
