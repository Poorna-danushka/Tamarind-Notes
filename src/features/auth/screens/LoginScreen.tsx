import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActionButton } from '../../../components/ActionButton';
import { AuthLayout } from '../components/AuthLayout';
import type { AuthStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  return (
    <AuthLayout
      title="Tamarind Notes"
      description="Save your favourite recipes and keep the changes you want to remember.">
      <ActionButton
        accessibilityHint="Opens the account registration screen"
        icon="user-plus"
        label="Create an account"
        onPress={() => navigation.navigate('Register')}
      />
    </AuthLayout>
  );
}
