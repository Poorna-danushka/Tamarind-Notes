import { StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '../../../components/ActionButton';
import { createThemedStyles } from '../../../theme/AppTheme';
import { editorial, spacing, type } from '../../../theme/tokens';
import type { RestoreErrorKind } from '../authSlice';

type SessionRestoreErrorScreenProps = {
  kind: RestoreErrorKind;
  onRetry: () => void;
};

export function SessionRestoreErrorScreen({ kind, onRetry }: SessionRestoreErrorScreenProps) {
  const styles = useStyles();
  const message = kind === 'network'
    ? 'We could not reach the account service. Your saved session is still on this device.'
    : 'We could not verify your account right now. Your saved session is still on this device.';

  return (
    <View style={styles.screen}>
      <Text accessibilityRole="header" style={styles.title}>Can’t verify your account</Text>
      <Text style={styles.message}>{message}</Text>
      <ActionButton
        accessibilityHint="Tries to verify your saved session again"
        icon="refresh-cw"
        label="Retry"
        onPress={onRetry}
      />
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: spacing.medium, padding: spacing.page, backgroundColor: colors.paper },
  title: { color: colors.ink, fontSize: type.title, fontFamily: editorial },
  message: { color: colors.ink, fontSize: type.body, lineHeight: 24, marginBottom: spacing.small },
}));
