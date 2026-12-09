import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles, useAppTheme } from '../../../theme/AppTheme';
import { editorial, spacing, type } from '../../../theme/tokens';

export function SessionLoadingScreen() {
  const { colors } = useAppTheme();
  const styles = useStyles();
  return (
    <View accessibilityLabel="Restoring your session" style={styles.screen}>
      <Text style={styles.brand}>Tamarind Notes</Text>
      <ActivityIndicator accessibilityLabel="Loading" color={colors.accent} size="large" />
      <Text style={styles.label}>Checking your account…</Text>
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.medium, backgroundColor: colors.paper },
  brand: { fontFamily: editorial, color: colors.ink, fontSize: type.title },
  label: { color: colors.ink, fontSize: type.body },
}));
