import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import { ImageBackground, Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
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
          <ImageBackground source={require('../../../../assets/journal-cover.jpg')} resizeMode="cover">
            <View style={[styles.hero, compact && styles.compactHero, register && styles.shortHero]}>
              <View style={styles.tools}>
                {register ? (
                  <Pressable onPress={onChangePage} accessibilityRole="button" accessibilityLabel="Back to sign in"
                    style={styles.round}><Feather name="arrow-left" size={20} color={colors.ink} /></Pressable>
                ) : null}
                <View style={styles.theme}><AppearanceSwitch /></View>
              </View>
              <Text style={[styles.brand, (register || compact) && styles.smallBrand]}>Tamarind Notes</Text>
            </View>
          </ImageBackground>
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
  page: { width: '100%', maxWidth: 620, alignSelf: 'center', flexGrow: 1 },
  hero: { minHeight: 212, padding: spacing.page, paddingTop: 12, paddingBottom: 44,
    backgroundColor: coverScrim, justifyContent: 'space-between', gap: spacing.medium },
  shortHero: { minHeight: 150, paddingBottom: 38 },
  compactHero: { minHeight: 128, paddingBottom: 34, gap: spacing.small },
  tools: { flexDirection: 'row', alignItems: 'center' },
  round: { backgroundColor: colors.paper, width: 48, height: 48, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center' },
  theme: { marginLeft: 'auto', backgroundColor: colors.paper, borderRadius: 24 },
  brand: { color: coverInk, fontSize: 46, fontFamily: editorial, letterSpacing: -1.4 },
  smallBrand: { fontSize: 30, letterSpacing: -0.6 },
  sheet: { flexGrow: 1, marginTop: -24, borderTopLeftRadius: 26, borderTopRightRadius: 26,
    backgroundColor: colors.paper, padding: spacing.page, gap: spacing.medium },
  titleBlock: { gap: 5, paddingBottom: 4 },
  heading: { color: colors.ink, fontSize: 32, fontFamily: editorial },
  subtitle: { color: colors.muted, fontSize: type.body, lineHeight: 23 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap',
    gap: 4, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.rule },
  footerText: { color: colors.muted, fontSize: type.caption },
  link: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 6 },
  linkLabel: { color: colors.accent, fontSize: type.caption, fontWeight: '700' },
}));
