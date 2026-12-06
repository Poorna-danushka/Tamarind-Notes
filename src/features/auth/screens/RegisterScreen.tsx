import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActionButton } from '../../../components/ActionButton';
import type { AuthStackParamList } from '../../../navigation/types';
import { AuthLayout } from '../components/AuthLayout';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  return (
    <AuthLayout
      title="Create your account"
      description="Start a personal collection of recipes and cooking notes.">
      <ActionButton
        accessibilityHint="Returns to the sign-in screen"
        icon="arrow-left"
        label="Back to sign in"
        onPress={() => navigation.goBack()}
      />
    </AuthLayout>
  );
}
