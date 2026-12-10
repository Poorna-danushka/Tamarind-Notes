import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import { Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppearanceSwitch } from '../../../components/AppearanceSwitch';
import { createThemedStyles, useAppTheme } from '../../../theme/AppTheme';
import { coverInk, coverScrim, editorial, spacing, type } from '../../../theme/tokens';
import { BrandMark } from '../../../components/BrandMark';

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
  const compact = height < 760 || keyboardVisible;
  const { colors } = useAppTheme();
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}>
        <View style={styles.page}>
          <View style={styles.topBar}>
            <View style={styles.identity}>
              {register ? (
                <Pressable onPress={onChangePage} accessibilityRole="button" accessibilityLabel="Back to sign in" style={styles.backButton}>
                  <Feather name="arrow-left" size={19} color={colors.ink} />
                </Pressable>
              ) : null}
              <BrandMark size={44} />
              <View style={styles.identityCopy}>
                <Text numberOfLines={1} style={styles.brand}>Tamarind Notes</Text>
                <Text numberOfLines={1} style={styles.brandCaption}>YOUR RECIPE JOURNAL</Text>
              </View>
            </View>
            <View style={styles.theme}><AppearanceSwitch /></View>
          </View>
          <View style={[styles.hero, compact && styles.compactHero]}>
            <View accessible={false} style={styles.decor} />
            <Text style={styles.eyebrow}>{register ? 'A PLACE FOR YOUR FAVOURITES' : 'COOK · KEEP · MAKE IT YOURS'}</Text>
            <Text style={[styles.heroTitle, compact && styles.compactHeroTitle]}>{register ? 'Start your recipe journal.' : 'Good food deserves a story.'}</Text>
            {!compact ? <Text style={styles.heroSubtitle}>{register
              ? 'Save the recipes and little kitchen discoveries you want to remember.'
              : 'Pick up where you left off and find something lovely to cook.'}</Text> : null}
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
  page: { width: '100%', maxWidth: 620, alignSelf: 'center', flexGrow: 1, paddingHorizontal: spacing.medium, paddingTop: spacing.small, paddingBottom: spacing.section, gap: spacing.medium },
  topBar: { minHeight: 56, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.small },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.small, flexShrink: 1 },
  identityCopy: { gap: 2, flexShrink: 1 },
  brand: { color: colors.ink, fontSize: type.body, fontFamily: editorial, fontWeight: '700' },
  brandCaption: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  backButton: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.rule },
  hero: { position: 'relative', overflow: 'hidden', minHeight: 170, padding: spacing.page,
    borderRadius: 24, backgroundColor: coverScrim, justifyContent: 'center', gap: spacing.small },
  compactHero: { minHeight: 116, padding: spacing.medium },
  decor: { position: 'absolute', width: 150, height: 150, borderRadius: 75, right: -42, top: -65, backgroundColor: 'rgba(217,239,122,0.13)' },
  eyebrow: { color: colors.highlight, fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  heroTitle: { maxWidth: 440, color: coverInk, fontSize: 30, lineHeight: 36, fontFamily: editorial, fontWeight: '700', letterSpacing: -0.5 },
  compactHeroTitle: { fontSize: 25, lineHeight: 30 },
  heroSubtitle: { maxWidth: 430, color: '#D5E2D7', fontSize: type.caption, lineHeight: 21 },
  theme: { borderRadius: 15, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.rule },
  sheet: { flexGrow: 1, borderRadius: 24,
    backgroundColor: colors.surface, padding: spacing.page, gap: spacing.medium, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  titleBlock: { gap: spacing.small, paddingBottom: 4 },
  heading: { color: colors.ink, fontSize: 28, lineHeight: 35, fontFamily: editorial, fontWeight: '700' },
  subtitle: { color: colors.muted, fontSize: type.body, lineHeight: 23 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap',
    gap: 4, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  footerText: { color: colors.muted, fontSize: type.caption },
  link: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 6 },
  linkLabel: { color: colors.accent, fontSize: type.caption, fontWeight: '700' },
}));
