import { useEffect, useState, useRef, useContext, type ComponentRef, type ReactNode } from 'react';
import { Image, Keyboard, Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { BlurTargetView } from 'expo-blur';
import { SafeAreaInsetsContext, SafeAreaView } from 'react-native-safe-area-context';
import { BrandMark } from '../../../components/BrandMark';
import { GlassPanel } from '../../../components/GlassPanel';
import { ActionButton } from '../../../components/ActionButton';
import { createThemedStyles } from '../../../theme/AppTheme';
import { bodyFont, coverInk, coverScrim, editorial, spacing } from '../../../theme/tokens';

type Props = { register?: boolean; busy?: boolean; onChangePage: () => void; children: ReactNode };

export function AccountPage({ register = false, busy = false, onChangePage, children }: Props) {
  const styles = useStyles();
  const insets = useContext(SafeAreaInsetsContext);
  const { height, fontScale } = useWindowDimensions();
  const [keyboard, setKeyboard] = useState(false);
  const photoTarget = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboard(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboard(false));
    return () => { show.remove(); hide.remove(); };
  }, []);
  const compact = keyboard || height < 620 || fontScale > 1.4;
  const heroHeight = compact ? 72 : Math.round(height * (register ? 0.18 : 0.29));
  return (
    <View style={styles.screen}>
      <BlurTargetView ref={photoTarget} pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image accessible={false} source={require('../../../../assets/breakfast-cover.jpg')} resizeMode="cover" style={styles.backgroundPhoto} />
      </BlurTargetView>
      <SafeAreaView style={styles.safe}>
        <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <View style={styles.page}>
            <View style={[styles.hero, { minHeight: heroHeight }]}>
              <View style={styles.brand}><BrandMark decorative size={38} /><Text style={styles.wordmark}>Cloveleaf</Text></View>
            </View>
            <GlassPanel style={styles.sheet} target={Platform.OS === 'android' ? photoTarget : undefined}>
              <View style={styles.heading}>
                <Text accessibilityRole="header" style={styles.title}>{register ? 'Create an account' : 'Welcome back'}</Text>
                <Text style={styles.subtitle}>{register ? 'Choose a username to open your cookbook. This account lasts until you sign out.' : 'Sign in to your personal cookbook.'}</Text>
              </View>
              <View style={styles.fields}>{children}</View>
              <View style={styles.footer}>
                <ActionButton disabled={busy} variant="secondary" icon={register ? 'arrow-left' : 'user-plus'}
                  label={register ? 'Back to sign in' : 'Create an account'} onPress={onChangePage} />
              </View>
            </GlassPanel>
          </View>
        </ScrollView>
      </SafeAreaView>
      <View pointerEvents="none" style={[styles.statusBackdrop, { height: insets?.top ?? 0 }]} />
    </View>
  );
}
const useStyles = createThemedStyles(colors => StyleSheet.create({
  backgroundPhoto: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  screen: { flex: 1, backgroundColor: coverScrim }, safe: { flex: 1 },
  statusBackdrop: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: colors.paper },
  scroll: { flexGrow: 1, padding: 12 }, page: { width: '100%', maxWidth: 570, alignSelf: 'center', flexGrow: 1, justifyContent: 'flex-end' },
  hero: { flexGrow: 1, justifyContent: 'flex-start', alignItems: 'flex-start', padding: 6 },
  brand: { flexDirection: 'row', alignItems: 'center', padding: 5, paddingRight: 14, backgroundColor: 'rgba(12,45,37,0.84)', borderRadius: 40, gap: 9 },
  wordmark: { color: coverInk, fontSize: 23, fontFamily: editorial },
  sheet: { padding: spacing.page, gap: 18, borderRadius: 30 },
  heading: { gap: 4 }, title: { color: colors.ink, fontFamily: editorial, fontSize: 34, letterSpacing: -1.2 },
  subtitle: { color: colors.muted, fontFamily: bodyFont, fontSize: 15, lineHeight: 21 },
  fields: { gap: 12 }, footer: { borderTopColor: colors.rule, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 13 },
}));
