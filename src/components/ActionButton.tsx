import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type PressableProps } from 'react-native';
import { createThemedStyles, useAppTheme } from '../theme/AppTheme';
import { boldFont, spacing, type } from '../theme/tokens';

type ActionButtonProps = Pick<PressableProps, 'disabled' | 'onPress' | 'accessibilityHint'> & {
  label: string;
  icon: ComponentProps<typeof Feather>['name'];
  busy?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
};
export function ActionButton({ label, icon, disabled, onPress, accessibilityHint, busy = false, variant = 'primary' }: ActionButtonProps) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const foreground = variant === 'primary' ? colors.paper : variant === 'danger' ? colors.error : colors.ink;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || busy, busy }} disabled={disabled || busy} onPress={onPress}
      style={({ pressed }) => [styles.button, styles[variant], pressed && styles.pressed, disabled && !busy && styles.muted]}>
      {busy ? <ActivityIndicator color={foreground} size="small" /> : <Feather accessible={false} name={icon} size={18} color={foreground} />}
      <Text style={[styles.label, { color: foreground }]}>{label}</Text>
    </Pressable>
  );
}
const useStyles = createThemedStyles(colors => StyleSheet.create({
  button: { minHeight: 52, paddingVertical: spacing.small, paddingHorizontal: spacing.medium, borderRadius: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.small },
  primary: { backgroundColor: colors.accent, boxShadow: '0 2px 5px rgba(16,57,42,0.18)' },
  secondary: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.rule },
  danger: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.rule },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  muted: { opacity: 0.65 },
  label: { fontFamily: boldFont, fontSize: type.body, flexShrink: 1 },
}));
