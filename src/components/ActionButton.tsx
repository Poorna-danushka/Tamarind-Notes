import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';
import { createThemedStyles, useAppTheme } from '../theme/AppTheme';
import { spacing, type } from '../theme/tokens';

type ActionButtonProps = Pick<PressableProps, 'disabled' | 'onPress' | 'accessibilityHint'> & {
  label: string;
  icon: ComponentProps<typeof Feather>['name'];
  variant?: 'primary' | 'secondary' | 'danger';
};
export function ActionButton({ label, icon, disabled, onPress, accessibilityHint, variant = 'primary' }: ActionButtonProps) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const foreground = variant === 'primary' ? colors.paper : variant === 'danger' ? colors.error : colors.ink;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, styles[variant], (pressed || disabled) && styles.muted]}>
      <Feather accessible={false} name={icon} size={18} color={foreground} />
      <Text style={[styles.label, { color: foreground }]}>{label}</Text>
    </Pressable>
  );
}
const useStyles = createThemedStyles(colors => StyleSheet.create({
  button: { minHeight: 52, paddingVertical: spacing.small, paddingHorizontal: spacing.medium, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.small },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.rule },
  danger: { alignSelf: 'flex-start', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.error },
  muted: { opacity: 0.65 },
  label: { fontSize: type.body, fontWeight: '600', flexShrink: 1 },
}));
