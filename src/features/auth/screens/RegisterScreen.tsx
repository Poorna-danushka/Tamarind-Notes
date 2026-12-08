import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActionButton } from '../../../components/ActionButton';
import { FormField } from '../../../components/FormField';
import type { AuthStackParamList } from '../../../navigation/types';
import { createThemedStyles } from '../../../theme/AppTheme';
import { type } from '../../../theme/tokens';
import { AuthLayout } from '../components/AuthLayout';
import { createSimulatedAccount } from '../services/registrationService';
import { validateRegistration, type RegistrationErrors, type RegistrationValues } from '../validation/registration';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const styles = useStyles();
  const [values, setValues] = useState<RegistrationValues>({ name: '', username: '', email: '', password: '' });
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [isValid, setIsValid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string>();

  const updateField = (field: keyof RegistrationValues, value: string) => {
    setValues(current => ({ ...current, [field]: value }));
    setErrors(current => ({ ...current, [field]: undefined }));
    setIsValid(false);
    setSubmissionError(undefined);
  };

  const validate = () => {
    const nextErrors = validateRegistration(values);
    setErrors(nextErrors);
    const valid = Object.keys(nextErrors).length === 0;
    setIsValid(valid);
    return valid;
  };

  const submitRegistration = async () => {
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmissionError(undefined);
    try {
      await createSimulatedAccount(values);
      navigation.navigate('Login', {
        registrationNotice: 'Registration is simulated and was not saved as a real account. Use the DummyJSON demo login: username emilys, password emilyspass.',
      });
    } catch {
      setSubmissionError('We could not reach the registration service. Check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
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
      {submissionError ? <Text accessibilityLiveRegion="assertive" style={styles.error}>{submissionError}</Text> : null}
      <ActionButton
        accessibilityHint="Submits your details to the simulated registration service"
        disabled={isSubmitting}
        icon={isSubmitting ? 'loader' : 'check'}
        label={isSubmitting ? 'Creating account…' : 'Create account'}
        onPress={submitRegistration}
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

const useStyles = createThemedStyles(colors => StyleSheet.create({
  success: { color: colors.accent, fontSize: type.body, fontWeight: '600' },
  error: { color: colors.error, fontSize: type.body },
}));
