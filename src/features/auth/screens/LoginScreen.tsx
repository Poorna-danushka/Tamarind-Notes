import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text } from 'react-native';
import { ActionButton } from '../../../components/ActionButton';
import { FormField } from '../../../components/FormField';
import { AuthLayout } from '../components/AuthLayout';
import type { AuthStackParamList } from '../../../navigation/types';
import { colors, spacing, type } from '../../../theme/tokens';
import { AuthServiceError } from '../services/authService';
import { SecureSessionError, signInAndStoreSession } from '../services/authSessionService';
import type { UserProfile } from '../types';
import { validateLogin, type LoginErrors, type LoginValues } from '../validation/login';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation, route }: Props) {
  const [values, setValues] = useState<LoginValues>({ username: '', password: '' });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string>();
  const [profile, setProfile] = useState<UserProfile>();

  const updateField = (field: keyof LoginValues, value: string) => {
    setValues(current => ({ ...current, [field]: value }));
    setErrors(current => ({ ...current, [field]: undefined }));
    setAuthError(undefined);
    setProfile(undefined);
  };

  const signIn = async () => {
    const nextErrors = validateLogin(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setAuthError(undefined);
    setProfile(undefined);
    try {
      setProfile(await signInAndStoreSession(values.username, values.password));
    } catch (error) {
      if (error instanceof AuthServiceError && error.code === 'invalid-credentials') {
        setAuthError('Username or password is incorrect.');
      } else if (error instanceof AuthServiceError && error.code === 'network') {
        setAuthError('Could not connect. Check your connection and try again.');
      } else if (error instanceof SecureSessionError) {
        setAuthError('Sign-in succeeded, but this device could not securely save your session. Please try again.');
      } else {
        setAuthError('Sign-in is temporarily unavailable. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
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
      {authError ? <Text accessibilityLiveRegion="assertive" style={styles.error}>{authError}</Text> : null}
      {profile ? (
        <Text accessibilityLiveRegion="polite" style={styles.success}>Signed in as {profile.firstName} {profile.lastName}.</Text>
      ) : null}
      <ActionButton
        accessibilityHint="Signs in with your DummyJSON demo account"
        disabled={isSubmitting}
        icon="log-in"
        label={isSubmitting ? 'Signing in…' : 'Sign in'}
        onPress={signIn}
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
  error: { color: colors.error, fontSize: type.body },
});
