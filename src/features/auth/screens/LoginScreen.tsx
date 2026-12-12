import { ClassroomConfigurationError } from '../../../config/classroomAccount';
import { OperationFeedback } from '../../../components/OperationFeedback';
import { useRef, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActionButton } from '../../../components/ActionButton';
import { FormField, type FormFieldInput } from '../../../components/FormField';
import { AccountPage } from '../components/AccountPage';
import type { AuthStackParamList } from '../../../navigation/types';
import { AuthServiceError } from '../services/authService';
import { SecureSessionError, signInAndStoreSession } from '../services/authSessionService';
import { validateLogin, type LoginErrors, type LoginValues } from '../validation/login';
import { useAppDispatch } from '../../../state/hooks';
import { sessionRestored } from '../authSlice';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const usernameRef = useRef<FormFieldInput>(null);
  const passwordRef = useRef<FormFieldInput>(null);
  const dispatch = useAppDispatch();
  const [values, setValues] = useState<LoginValues>({ username: '', password: '' });
  const [errors, setErrors] = useState<LoginErrors>({});
  const submissionInFlight = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string>();

  const updateField = (field: keyof LoginValues, value: string) => {
    setValues(current => ({ ...current, [field]: value }));
    setErrors(current => ({ ...current, [field]: undefined }));
    setAuthError(undefined);
  };

  const signIn = async () => {
    if (submissionInFlight.current) return;
    const nextErrors = validateLogin(values);
    setErrors(nextErrors);
    if (nextErrors.username || nextErrors.password) {
      (nextErrors.username ? usernameRef : passwordRef).current?.focus();
      return;
    }

    submissionInFlight.current = true;
    setIsSubmitting(true);
    setAuthError(undefined);
    try {
      const profile = await signInAndStoreSession(values.username, values.password);
      dispatch(sessionRestored(profile));
    } catch (error) {
      if (error instanceof ClassroomConfigurationError) {
        setAuthError('Sign-in is not configured. Set both classroom account values in .env and restart Expo.');
      } else if (error instanceof AuthServiceError && error.code === 'invalid-credentials') {
        setAuthError('Username or password is incorrect.');
      } else if (error instanceof AuthServiceError && error.code === 'network') {
        setAuthError('Could not connect. Check your connection and try again.');
      } else if (error instanceof SecureSessionError) {
        setAuthError('Sign-in succeeded, but this device could not securely save your session. Please try again.');
      } else {
        setAuthError('Sign-in is temporarily unavailable. Please try again.');
      }
    } finally {
      submissionInFlight.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <AccountPage busy={isSubmitting} onChangePage={() => navigation.navigate('Register')}>
      <FormField
        editable={!isSubmitting}
        autoCapitalize="none"
        inputRef={usernameRef}
        autoComplete="username"
        error={errors.username}
        onSubmitEditing={() => passwordRef.current?.focus()}
        label="Username"
        onChangeText={value => updateField('username', value)}
        placeholder="Your username"
        returnKeyType="next"
        textContentType="username"
        value={values.username}
      />
      <FormField
        editable={!isSubmitting}
        autoCapitalize="none"
        autoComplete="current-password"
        error={errors.password}
        inputRef={passwordRef}
        label="Password"
        onChangeText={value => updateField('password', value)}
        placeholder="Your password"
        returnKeyType="done"
        onSubmitEditing={() => { if (!isSubmitting) void signIn(); }}
        secureTextEntry
        textContentType="password"
        value={values.password}
      />
      {authError ? <OperationFeedback tone="error" title="Couldn’t sign in" detail={authError} /> : null}
      <ActionButton
        accessibilityHint="Signs in to your account"
        disabled={isSubmitting}
        busy={isSubmitting}
        icon="log-in"
        label={isSubmitting ? 'Signing in…' : 'Sign in'}
        onPress={signIn}
      />

    </AccountPage>
  );
}
