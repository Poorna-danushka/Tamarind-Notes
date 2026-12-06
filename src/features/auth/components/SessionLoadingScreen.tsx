import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, type } from '../../../theme/tokens';

export function SessionLoadingScreen() {
  return (
    <View accessibilityLabel="Restoring your session" style={styles.screen}>
      <ActivityIndicator accessibilityLabel="Loading" color={colors.accent} size="large" />
      <Text style={styles.label}>Checking your account…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.medium, backgroundColor: colors.paper },
  label: { color: colors.ink, fontSize: type.body },
});
