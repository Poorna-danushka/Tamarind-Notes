import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, type PressableProps, View } from 'react-native';
import { createThemedStyles, useAppTheme } from '../theme/AppTheme';
import { spacing, type } from '../theme/tokens';

type ActionButtonProps = Pick<PressableProps, 'disabled' | 'onPress' | 'accessibilityHint'> & {
  label: string;
  icon: ComponentProps<typeof Feather>['name'];
};

export function ActionButton({ label, icon, disabled, onPress, accessibilityHint }: ActionButtonProps) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, disabled && styles.disabled]}>
      <View style={styles.content}>
        <Feather accessible={false} name={icon} size={20} color={colors.paper} />
        <Text style={styles.label}>{label}</Text>
      </View>
    </Pressable>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  button: {
    minHeight: 48,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    paddingHorizontal: spacing.medium,
    borderRadius: 8,
    backgroundColor: colors.accent,
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.small },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
  label: { color: colors.paper, fontSize: type.body, fontWeight: '600' },
}));

