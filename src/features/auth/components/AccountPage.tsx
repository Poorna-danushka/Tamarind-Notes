import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import { Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppearanceSwitch } from '../../../components/AppearanceSwitch';
import { createThemedStyles, useAppTheme } from '../../../theme/AppTheme';
import { coverInk, coverScrim, editorial, spacing, type } from '../../../theme/tokens';

type Props = {
  register?: boolean;
  onChangePage: () => void;
  children: ReactNode;
};

export function AccountPage({ register = false, onChangePage, children }: Props) {
  const styles = useStyles();
  const { height } = useWindowDimensions();
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hide = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  const compact = height < 720 || (!register && keyboardVisible);
  const { colors } = useAppTheme();
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}>
        <View style={styles.page}>
          <View style={[styles.hero, compact && styles.compactHero, register && styles.shortHero]}>
            <View accessible={false} style={styles.decorOne} />
            <View accessible={false} style={styles.decorTwo} />
            <View style={styles.tools}>
              {register ? (
                <Pressable onPress={onChangePage} accessibilityRole="button" accessibilityLabel="Back to sign in"
                  style={styles.round}><Feather name="arrow-left" size={20} color={coverInk} /></Pressable>
              ) : <View style={styles.brandMark}><Feather accessible={false} name="book-open" size={19} color={colors.ink} /></View>}
              <View style={styles.theme}><AppearanceSwitch /></View>
            </View>
            <View style={styles.heroCopy}>
              <Text style={styles.eyebrow}>YOUR PERSONAL RECIPE STUDIO</Text>
              <Text style={[styles.brand, (register || compact) && styles.smallBrand]}>Tamarind Notes</Text>
              {!compact && !register ? <Text style={styles.heroSubtitle}>Cook, keep notes, make it yours.</Text> : null}
            </View>
          </View>
          <View style={styles.sheet}>
            <View style={styles.titleBlock}>
              <Text accessibilityRole="header" style={styles.heading}>{register ? 'Create an account' : 'Welcome back'}</Text>
              <Text style={styles.subtitle}>{register
                ? 'Practice registration here, then sign in with the demo account.'
                : 'Sign in to your personal cookbook.'}</Text>
            </View>
            {children}
            {!register ? (
              <View style={styles.footer}>
                <Text style={styles.footerText}>New here?</Text>
                <Pressable accessibilityRole="button" onPress={onChangePage} style={styles.link}>
                  <Text style={styles.linkLabel}>Create an account</Text>
                  <Feather name="arrow-right" size={16} color={colors.accent} />
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1 },
  page: { width: '100%', maxWidth: 620, alignSelf: 'center', flexGrow: 1, padding: spacing.medium },
  hero: { position: 'relative', overflow: 'hidden', minHeight: 230, padding: spacing.page,
    borderRadius: 28, backgroundColor: coverScrim, justifyContent: 'space-between', gap: spacing.medium },
  shortHero: { minHeight: 176 },
  compactHero: { minHeight: 152, gap: spacing.small },
  decorOne: { position: 'absolute', width: 180, height: 180, borderRadius: 90, right: -54, top: -72, backgroundColor: 'rgba(217,239,122,0.13)' },
  decorTwo: { position: 'absolute', width: 90, height: 90, borderRadius: 45, right: 42, bottom: -54, backgroundColor: 'rgba(217,239,122,0.10)' },
  tools: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandMark: { backgroundColor: colors.highlight, width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  round: { backgroundColor: 'rgba(255,255,255,0.12)', width: 48, height: 48, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center' },
  theme: { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 16 },
  heroCopy: { gap: spacing.small },
  eyebrow: { color: colors.highlight, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  brand: { color: coverInk, fontSize: 40, fontFamily: editorial, letterSpacing: -1.2 },
  smallBrand: { fontSize: 30, letterSpacing: -0.6 },
  heroSubtitle: { color: '#D5E2D7', fontSize: type.body },
  sheet: { flexGrow: 1, marginTop: spacing.medium, borderRadius: 24,
    backgroundColor: colors.surface, padding: spacing.page, gap: spacing.medium, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  titleBlock: { gap: spacing.small, paddingBottom: 4 },
  heading: { color: colors.ink, fontSize: 30, lineHeight: 38, fontFamily: editorial },
  subtitle: { color: colors.muted, fontSize: type.body, lineHeight: 23 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap',
    gap: 4, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  footerText: { color: colors.muted, fontSize: type.caption },
  link: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 6 },
  linkLabel: { color: colors.accent, fontSize: type.caption, fontWeight: '700' },
}));
