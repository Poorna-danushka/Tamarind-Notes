import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch } from '../../../state/hooks';
import { sessionRestored } from '../authSlice';
import { usernameSuggestions } from '../validation/usernameSuggestions';
import { createThemedStyles, useAppTheme } from '../../../theme/AppTheme';
import { bodyFont, boldFont } from '../../../theme/tokens';
import { OperationFeedback } from '../../../components/OperationFeedback';
import { useRef, useState, type ComponentRef } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActionButton } from '../../../components/ActionButton';
import { FormField, type FormFieldInput } from '../../../components/FormField';
import type { AuthStackParamList } from '../../../navigation/types';
import { AccountPage } from '../components/AccountPage';
import { createAccount, RegistrationServiceError } from '../services/registrationService';
import { firstRegistrationErrorField, validateRegistration, type RegistrationErrors, type RegistrationValues } from '../validation/registration';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const styles = useStyles();
  const { colors } = useAppTheme();
  const nameRef = useRef<FormFieldInput>(null);
  const usernameRef = useRef<ComponentRef<typeof View>>(null);
  const emailRef = useRef<FormFieldInput>(null);
  const passwordRef = useRef<FormFieldInput>(null);
  const [values, setValues] = useState<RegistrationValues>({ name: '', username: '', email: '', password: '' });
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const submissionInFlight = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string>();

  const suggestions = usernameSuggestions(values.name);
  const updateField = (field: keyof RegistrationValues, value: string) => {
    setValues(current => {
      if (field === 'name' && !usernameSuggestions(value).includes(current.username)) {
        return { ...current, name: value, username: '' };
      }
      return { ...current, [field]: value };
    });
    setErrors(current => ({ ...current, [field]: undefined }));
    setSubmissionError(undefined);
  };

  const validate = () => {
    const nextErrors = validateRegistration(values);
    setErrors(nextErrors);
    const valid = Object.keys(nextErrors).length === 0;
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
    if (submissionInFlight.current) return;
    if (!validate()) return;

    submissionInFlight.current = true;
    setIsSubmitting(true);
    setSubmissionError(undefined);
    try {
      const profile = await createAccount(values);
      dispatch(sessionRestored(profile));
    } catch (error) {
      if (error instanceof RegistrationServiceError && error.code === 'unavailable') {
        setSubmissionError('Account creation is currently unavailable. Please try again later.');
      } else if (error instanceof RegistrationServiceError && error.code === 'network') {
        setSubmissionError('We could not connect. Check your connection and try again.');
      } else if (error instanceof RegistrationServiceError && error.code === 'storage') {
        setSubmissionError('Your session could not be saved securely. Please try again.');
      } else {
        setSubmissionError('We could not create your account. Check your details and try again.');
      }
    } finally {
      submissionInFlight.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <AccountPage busy={isSubmitting} register onChangePage={() => navigation.goBack()}>
      <FormField
        editable={!isSubmitting}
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
      <View style={styles.usernames}>
        <Text style={styles.label}>Choose a username</Text>
        {suggestions.length === 0 ? <Text style={styles.help}>Enter your name above to see two suggestions.</Text> : (
          <View accessibilityRole="radiogroup" accessibilityLabel="Username suggestions" style={styles.options}>
            {suggestions.map((name, i) => {
              const selected = values.username === name;
              return <Pressable key={name} ref={i === 0 ? usernameRef : undefined}
                accessibilityRole="radio" aria-checked={selected} accessibilityLabel={name} accessibilityState={{ checked: selected, disabled: isSubmitting }}
                disabled={isSubmitting} onPress={() => updateField('username', name)}
                style={({ pressed }) => [styles.option, selected && styles.selected, pressed && styles.pressed]}>
                <Feather accessible={false} name={selected ? 'check-circle' : 'at-sign'} size={16} color={colors.accent} />
                <Text style={styles.optionText}>{name}</Text>
              </Pressable>;
            })}
          </View>
        )}
        {errors.username ? <Text accessibilityRole="alert" style={styles.error}>Select a suggested username.</Text> : null}
      </View>
      <FormField
        editable={!isSubmitting}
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
        editable={!isSubmitting}
        autoCapitalize="none"
        autoComplete="off"
        error={errors.password}
        inputRef={passwordRef}
        label="Password"
        onChangeText={value => updateField('password', value)}
        placeholder="At least 8 characters"
        returnKeyType="done"
        onSubmitEditing={() => { if (!isSubmitting) void submitRegistration(); }}
        secureTextEntry
        textContentType="none"
        value={values.password}
      />
      {submissionError ? <OperationFeedback tone="error" title="Couldn’t create your account" detail={submissionError} /> : null}
      <ActionButton
        accessibilityHint="Creates your account"
        disabled={isSubmitting}
        busy={isSubmitting}
        icon={isSubmitting ? 'loader' : 'check'}
        label={isSubmitting ? 'Creating account…' : 'Create account'}
        onPress={submitRegistration}
      />
    </AccountPage>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  usernames: { gap: 7 },
  label: { fontFamily: boldFont, fontSize: 15, color: colors.ink },
  help: { fontFamily: bodyFont, fontSize: 14, color: colors.muted },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { minHeight: 48, maxWidth: '100%', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16,
    borderWidth: 1, borderColor: colors.rule, backgroundColor: colors.surface, flexDirection: 'row', gap: 6, alignItems: 'center' },
  selected: { borderColor: colors.accent, backgroundColor: colors.selected }, pressed: { opacity: 0.8 },
  optionText: { fontFamily: boldFont, fontSize: 14, color: colors.ink, flexShrink: 1 },
  error: { fontFamily: bodyFont, fontSize: 14, color: colors.error },
}));
