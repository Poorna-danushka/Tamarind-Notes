import Feather from '@expo/vector-icons/Feather';
import { useId, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';
import { createThemedStyles, useAppTheme } from '../theme/AppTheme';
import { bodyFont, boldFont, spacing, type } from '../theme/tokens';

import type { ComponentRef, Ref } from 'react';

export type FormFieldInput = ComponentRef<typeof TextInput>;

type FormFieldProps = Pick<
  TextInputProps,
  'autoCapitalize' | 'autoComplete' | 'editable' | 'keyboardType' | 'onBlur' | 'onChangeText' | 'onSubmitEditing' | 'returnKeyType' | 'secureTextEntry' | 'textContentType' | 'value'
> & {
  inputRef?: Ref<FormFieldInput>;
  label: string;
  error?: string;
  placeholder?: string;
};

export function FormField({ inputRef, label, error, placeholder, ...inputProps }: FormFieldProps) {
  const { colors, mode } = useAppTheme();
  const styles = useStyles();
  const [reveal, setReveal] = useState(false);
  const inputId = useId();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.container}>
      <Text nativeID={`${inputId}-label`} style={styles.label}>{label}</Text>
      <View style={styles.field}>
        <TextInput
          {...inputProps}
          ref={inputRef}
          secureTextEntry={inputProps.secureTextEntry && !reveal}
          onFocus={() => setFocused(true)}
          onBlur={event => { setFocused(false); inputProps.onBlur?.(event); }}
          accessibilityLabel={label}
          accessibilityHint={error ? `Error: ${error}` : undefined}
          accessibilityState={{ disabled: inputProps.editable === false }}
          aria-invalid={Boolean(error)}
          aria-labelledby={`${inputId}-label`}
          placeholder={placeholder}
          keyboardAppearance={mode}
          selectionColor={colors.accent}
          placeholderTextColor={colors.muted}
          style={[styles.input, inputProps.secureTextEntry && styles.password, focused && styles.focused, error && styles.invalid]}
        />
        {inputProps.secureTextEntry ? (
          <Pressable disabled={inputProps.editable === false} accessibilityState={{ disabled: inputProps.editable === false }}
            accessibilityRole="button" accessibilityLabel={reveal ? 'Hide password' : 'Show password'}
            onPress={() => setReveal(value => !value)} style={styles.eye}>
            <Feather accessible={false} name={reveal ? 'eye-off' : 'eye'} size={19} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>
      ) : null}
    </View>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  container: { width: '100%', gap: spacing.small },
  label: { color: colors.ink, fontFamily: boldFont, fontSize: type.caption },
  input: {
    minHeight: 54,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: 15,
    paddingHorizontal: spacing.medium,
    color: colors.ink,
    fontFamily: bodyFont, fontSize: type.body,
    backgroundColor: colors.surface,
  },
  field: { justifyContent: 'center' },
  password: { paddingRight: 54 },
  eye: { position: 'absolute', right: 2, minHeight: 48, width: 48, alignItems: 'center', justifyContent: 'center' },
  focused: { borderColor: colors.accent, borderWidth: 2 },
  invalid: { borderColor: colors.error },
  error: { color: colors.error, fontFamily: bodyFont, fontSize: type.caption },
}));
