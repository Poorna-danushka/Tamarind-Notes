import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text } from 'react-native';
import { ActionButton } from '../../../components/ActionButton';
import { AuthLayout } from '../components/AuthLayout';
import type { AuthStackParamList } from '../../../navigation/types';
import { colors, spacing, type } from '../../../theme/tokens';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation, route }: Props) {
  return (
    <AuthLayout
      title="Tamarind Notes"
      description="Save your favourite recipes and keep the changes you want to remember.">
      {route.params?.registrationNotice ? (
        <Text accessibilityLiveRegion="polite" style={styles.notice}>{route.params.registrationNotice}</Text>
      ) : null}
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
});
