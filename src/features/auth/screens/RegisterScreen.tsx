import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActionButton } from '../../../components/ActionButton';
import { FormField, type FormFieldInput } from '../../../components/FormField';
import type { AuthStackParamList } from '../../../navigation/types';
import { createThemedStyles } from '../../../theme/AppTheme';
import { spacing, type } from '../../../theme/tokens';
import { AccountPage } from '../components/AccountPage';
import { createSimulatedAccount } from '../services/registrationService';
import { firstRegistrationErrorField, validateRegistration, type RegistrationErrors, type RegistrationValues } from '../validation/registration';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const styles = useStyles();
  const nameRef = useRef<FormFieldInput>(null);
  const usernameRef = useRef<FormFieldInput>(null);
  const emailRef = useRef<FormFieldInput>(null);
  const passwordRef = useRef<FormFieldInput>(null);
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
    const firstInvalid = firstRegistrationErrorField(nextErrors);
    if (firstInvalid) {
      requestAnimationFrame(() => {
        if (firstInvalid === 'name') nameRef.current?.focus();
        else if (firstInvalid === 'username') usernameRef.current?.focus();
        else if (firstInvalid === 'email') emailRef.current?.focus();
        else passwordRef.current?.focus();
      });
    }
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
    <AccountPage register onChangePage={() => navigation.goBack()}>
      <FormField
        autoCapitalize="words"
        autoComplete="name"
        error={errors.name}
        inputRef={nameRef}
        onSubmitEditing={() => usernameRef.current?.focus()}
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
        inputRef={usernameRef}
        onSubmitEditing={() => emailRef.current?.focus()}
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
        inputRef={emailRef}
        onSubmitEditing={() => passwordRef.current?.focus()}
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
        inputRef={passwordRef}
        label="Password"
        onChangeText={value => updateField('password', value)}
        placeholder="At least 8 characters"
        returnKeyType="done"
        onSubmitEditing={() => { if (!isSubmitting) void submitRegistration(); }}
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
      <View style={styles.demoGuidance}>
        <Text style={styles.demoText}>Registration is a practice flow. To sign in, use the demo account:</Text>
        <Text selectable style={styles.credentials}>Username: emilys  ·  Password: emilyspass</Text>
      </View>
    </AccountPage>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  success: { color: colors.accent, fontSize: type.body, fontWeight: '600' },
  error: { color: colors.error, fontSize: type.body },
  demoGuidance: { gap: spacing.small, padding: spacing.medium, borderRadius: 12, backgroundColor: colors.wash },
  demoText: { color: colors.muted, fontSize: type.caption, lineHeight: 21 },
  credentials: { color: colors.ink, fontSize: type.caption, fontWeight: '600' },
}));
