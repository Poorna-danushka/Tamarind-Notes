import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActionButton } from '../../../components/ActionButton';
import { FormField } from '../../../components/FormField';
import type { AuthStackParamList } from '../../../navigation/types';
import { colors, type } from '../../../theme/tokens';
import { AuthLayout } from '../components/AuthLayout';
import { validateRegistration, type RegistrationErrors, type RegistrationValues } from '../validation/registration';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const [values, setValues] = useState<RegistrationValues>({ name: '', username: '', email: '', password: '' });
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [isValid, setIsValid] = useState(false);

  const updateField = (field: keyof RegistrationValues, value: string) => {
    setValues(current => ({ ...current, [field]: value }));
    setErrors(current => ({ ...current, [field]: undefined }));
    setIsValid(false);
  };

  const validate = () => {
    const nextErrors = validateRegistration(values);
    setErrors(nextErrors);
    setIsValid(Object.keys(nextErrors).length === 0);
  };

  return (
    <AuthLayout
      title="Create your account"
      description="Start a personal collection of recipes and cooking notes.">
      <FormField
        autoCapitalize="words"
        autoComplete="name"
        error={errors.name}
        label="Name"
        onChangeText={value => updateField('name', value)}
        placeholder="Your name"
        returnKeyType="next"
        textContentType="name"
        value={values.name}
      />
      <FormField
        autoCapitalize="none"
        autoComplete="username"
        error={errors.username}
        label="Username"
        onChangeText={value => updateField('username', value)}
        placeholder="Choose a username"
        returnKeyType="next"
        textContentType="username"
        value={values.username}
      />
      <FormField
        autoCapitalize="none"
        autoComplete="email"
        error={errors.email}
        keyboardType="email-address"
        label="Email"
        onChangeText={value => updateField('email', value)}
        placeholder="you@example.com"
        returnKeyType="next"
        textContentType="emailAddress"
        value={values.email}
      />
      <FormField
        autoCapitalize="none"
        autoComplete="new-password"
        error={errors.password}
        label="Password"
        onChangeText={value => updateField('password', value)}
        placeholder="At least 8 characters"
        returnKeyType="done"
        secureTextEntry
        textContentType="newPassword"
        value={values.password}
      />
      {isValid ? <Text accessibilityLiveRegion="polite" style={styles.success}>Your details look good.</Text> : null}
      <ActionButton
        accessibilityHint="Checks each registration field and shows any errors"
        icon="check"
        label="Check details"
        onPress={validate}
      />
      <ActionButton
        accessibilityHint="Returns to the sign-in screen"
        icon="arrow-left"
        label="Back to sign in"
        onPress={() => navigation.goBack()}
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  success: { color: colors.accent, fontSize: type.body, fontWeight: '600' },
});
