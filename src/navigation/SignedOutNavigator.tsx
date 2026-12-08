import { useAppTheme } from '../theme/AppTheme';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../features/auth/screens/LoginScreen';
import { RegisterScreen } from '../features/auth/screens/RegisterScreen';
import type { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function SignedOutNavigator() {
  const { mode } = useAppTheme();
  return (
    <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false, statusBarStyle: mode === 'dark' ? 'light' : 'dark' }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}
