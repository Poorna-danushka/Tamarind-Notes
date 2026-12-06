import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text } from 'react-native';
import { ActionButton } from '../../../components/ActionButton';
import { FormField } from '../../../components/FormField';
import { AuthLayout } from '../components/AuthLayout';
import type { AuthStackParamList } from '../../../navigation/types';
import { colors, spacing, type } from '../../../theme/tokens';
import { validateLogin, type LoginErrors, type LoginValues } from '../validation/login';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation, route }: Props) {
  const [values, setValues] = useState<LoginValues>({ username: '', password: '' });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [isValid, setIsValid] = useState(false);

  const updateField = (field: keyof LoginValues, value: string) => {
    setValues(current => ({ ...current, [field]: value }));
    setErrors(current => ({ ...current, [field]: undefined }));
    setIsValid(false);
  };

  const validate = () => {
    const nextErrors = validateLogin(values);
    setErrors(nextErrors);
    setIsValid(Object.keys(nextErrors).length === 0);
  };

  return (
    <AuthLayout
      title="Tamarind Notes"
      description="Save your favourite recipes and keep the changes you want to remember.">
      {route.params?.registrationNotice ? (
        <Text accessibilityLiveRegion="polite" style={styles.notice}>{route.params.registrationNotice}</Text>
      ) : null}
      <FormField
        autoCapitalize="none"
        autoComplete="username"
        error={errors.username}
        label="Username"
        onChangeText={value => updateField('username', value)}
        placeholder="Your username"
        returnKeyType="next"
        textContentType="username"
        value={values.username}
      />
      <FormField
        autoCapitalize="none"
        autoComplete="current-password"
        error={errors.password}
        label="Password"
        onChangeText={value => updateField('password', value)}
        placeholder="Your password"
        returnKeyType="done"
        secureTextEntry
        textContentType="password"
        value={values.password}
      />
      {isValid ? <Text accessibilityLiveRegion="polite" style={styles.success}>Both sign-in fields are complete.</Text> : null}
      <ActionButton
        accessibilityHint="Checks that username and password are entered"
        icon="log-in"
        label="Check sign-in details"
        onPress={validate}
      />
      <ActionButton
        accessibilityHint="Opens the account registration screen"
        icon="user-plus"
        label="Create an account"
        onPress={() => navigation.navigate('Register')}
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  notice: {
    color: colors.ink,
    backgroundColor: colors.surface,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    padding: spacing.medium,
    fontSize: type.body,
    lineHeight: 23,
  },
  success: { color: colors.accent, fontSize: type.body, fontWeight: '600' },
});
