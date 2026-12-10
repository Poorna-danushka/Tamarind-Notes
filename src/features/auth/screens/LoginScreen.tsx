import { useRef, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '../../../components/ActionButton';
import { FormField, type FormFieldInput } from '../../../components/FormField';
import { AccountPage } from '../components/AccountPage';
import type { AuthStackParamList } from '../../../navigation/types';
import { createThemedStyles, useAppTheme } from '../../../theme/AppTheme';
import { spacing, type } from '../../../theme/tokens';
import { AuthServiceError } from '../services/authService';
import { SecureSessionError, signInAndStoreSession } from '../services/authSessionService';
import { validateLogin, type LoginErrors, type LoginValues } from '../validation/login';
import { useAppDispatch } from '../../../state/hooks';
import { sessionRestored } from '../authSlice';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation, route }: Props) {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const passwordRef = useRef<FormFieldInput>(null);
  const dispatch = useAppDispatch();
  const [values, setValues] = useState<LoginValues>({ username: '', password: '' });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string>();

  const updateField = (field: keyof LoginValues, value: string) => {
    setValues(current => ({ ...current, [field]: value }));
    setErrors(current => ({ ...current, [field]: undefined }));
    setAuthError(undefined);
  };

  const signIn = async () => {
    const nextErrors = validateLogin(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setAuthError(undefined);
    try {
      const profile = await signInAndStoreSession(values.username, values.password);
      dispatch(sessionRestored(profile));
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
    <AccountPage onChangePage={() => navigation.navigate('Register')}>
      {route.params?.registrationNotice ? (
        <Text accessibilityLiveRegion="polite" style={styles.notice}>{route.params.registrationNotice}</Text>
      ) : null}
      <FormField
        autoCapitalize="none"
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
      {authError ? <Text accessibilityLiveRegion="assertive" style={styles.error}>{authError}</Text> : null}
      <ActionButton
        accessibilityHint="Signs in with your DummyJSON demo account"
        disabled={isSubmitting}
        icon="log-in"
        label={isSubmitting ? 'Signing in…' : 'Sign in'}
        onPress={signIn}
      />
      <Pressable accessibilityRole="button" accessibilityLabel="Fill demo sign-in details"
        accessibilityHint="Fills the username and password fields with the demo account" disabled={isSubmitting} style={styles.demo}
        onPress={() => {
          setValues({ username: 'emilys', password: 'emilyspass' });
          setErrors({});
          setAuthError(undefined);
        }}>
        <View style={styles.demoIcon}><Feather accessible={false} name="key" size={17} color={colors.accent} /></View>
        <View style={styles.demoCopy}>
          <Text style={styles.demoLabel}>Try the demo account</Text>
          <Text style={styles.demoCaption}>Fill in sample sign-in details</Text>
        </View>
        <Feather accessible={false} name="arrow-right" size={17} color={colors.accent} />
      </Pressable>
    </AccountPage>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  demo: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: spacing.small, padding: spacing.small, paddingHorizontal: spacing.medium, borderRadius: 17, backgroundColor: colors.wash },
  demoIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  demoCopy: { flex: 1, gap: 2 },
  demoLabel: { color: colors.ink, fontSize: type.caption, fontWeight: '700' },
  demoCaption: { color: colors.muted, fontSize: 12 },
  notice: {
    color: colors.ink,
    backgroundColor: colors.surface,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    padding: spacing.medium,
    fontSize: type.body,
    lineHeight: 23,
  },
  error: { color: colors.error, fontSize: type.body },
}));
