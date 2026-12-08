import { useId } from 'react';
import { StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';
import { createThemedStyles, useAppTheme } from '../theme/AppTheme';
import { spacing, type } from '../theme/tokens';

type FormFieldProps = Pick<
  TextInputProps,
  'autoCapitalize' | 'autoComplete' | 'editable' | 'keyboardType' | 'onBlur' | 'onChangeText' | 'onSubmitEditing' | 'returnKeyType' | 'secureTextEntry' | 'textContentType' | 'value'
> & {
  label: string;
  error?: string;
  placeholder?: string;
};

export function FormField({ label, error, placeholder, ...inputProps }: FormFieldProps) {
  const { colors, mode } = useAppTheme();
  const styles = useStyles();
  const inputId = useId();

  return (
    <View style={styles.container}>
      <Text nativeID={`${inputId}-label`} style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        accessibilityLabel={label}
        accessibilityHint={error ? `Error: ${error}` : undefined}
        accessibilityState={{ disabled: inputProps.editable === false }}
        aria-invalid={Boolean(error)}
        aria-labelledby={`${inputId}-label`}
        placeholder={placeholder}
        keyboardAppearance={mode}
        selectionColor={colors.accent}
        placeholderTextColor={colors.muted}
        style={[styles.input, error && styles.invalid]}
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>
      ) : null}
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  container: { width: '100%', gap: spacing.small },
  label: { color: colors.ink, fontSize: type.body, fontWeight: '600' },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: 8,
    paddingHorizontal: spacing.medium,
    color: colors.ink,
    fontSize: type.body,
    backgroundColor: colors.surface,
  },
  invalid: { borderColor: colors.error },
  error: { color: colors.error, fontSize: type.caption },
}));
