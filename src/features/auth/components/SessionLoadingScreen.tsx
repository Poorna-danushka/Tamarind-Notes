import { PageWash } from '../../../components/PageWash';
import { BrandMark } from '../../../components/BrandMark';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles, useAppTheme } from '../../../theme/AppTheme';
import { bodyFont, editorial, spacing, type } from '../../../theme/tokens';

export function SessionLoadingScreen({ fontsReady = true }: { fontsReady?: boolean }) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  return (
    <View accessibilityLabel="Restoring your session" style={styles.screen}>
      <PageWash />
      <BrandMark decorative size={88} />
      <Text accessibilityRole="header" style={[styles.brand, !fontsReady && styles.systemFont]}>Cloveleaf</Text>
      <Text style={[styles.subtitle, !fontsReady && styles.systemFont]}>Your personal cookbook</Text>
      <ActivityIndicator accessibilityLabel="Loading" color={colors.accent} size="small" />
      <Text style={[styles.label, !fontsReady && styles.systemFont]}>Checking your account…</Text>
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.medium, backgroundColor: colors.paper },
  systemFont: { fontFamily: undefined },
  subtitle: { fontFamily: bodyFont, fontSize: 16, color: colors.muted, marginBottom: 16 },
  brand: { fontFamily: editorial, color: colors.ink, fontSize: type.title },
  label: { color: colors.ink, fontFamily: bodyFont, fontSize: type.body },
}));
