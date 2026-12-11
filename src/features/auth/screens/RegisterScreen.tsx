import { useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActionButton } from '../../../components/ActionButton';
import { FormField, type FormFieldInput } from '../../../components/FormField';
import type { AuthStackParamList } from '../../../navigation/types';
import { createThemedStyles } from '../../../theme/AppTheme';
import { type } from '../../../theme/tokens';
import { AccountPage } from '../components/AccountPage';
import { createAccount, RegistrationServiceError } from '../services/registrationService';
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
      const result = await createAccount(values);
      navigation.navigate('Login', { notice: result === 'simulated'
        ? 'Demo sign-up succeeded, but the sample service does not save accounts. Sign in with a supported demo account.'
        : 'Your account has been created. Sign in to continue.' });
    } catch (error) {
      if (error instanceof RegistrationServiceError && error.code === 'unavailable') {
        setSubmissionError('Account creation is currently unavailable. Please try again later.');
      } else if (error instanceof RegistrationServiceError && error.code === 'network') {
        setSubmissionError('We could not connect. Check your connection and try again.');
      } else {
        setSubmissionError('We could not create your account. Check your details and try again.');
      }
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
        accessibilityHint="Creates your account"
        disabled={isSubmitting}
        icon={isSubmitting ? 'loader' : 'check'}
        label={isSubmitting ? 'Creating account…' : 'Create account'}
        onPress={submitRegistration}
      />
    </AccountPage>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  success: { color: colors.accent, fontSize: type.body, fontWeight: '600' },
  error: { color: colors.error, fontSize: type.body },
}));
