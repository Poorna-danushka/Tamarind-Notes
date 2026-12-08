import { useAppTheme } from '../theme/AppTheme';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RecipeDetailsScreen } from '../features/recipes/screens/RecipeDetailsScreen';
import type { SignedInStackParamList } from './signedInTypes';
import { SignedInTabs } from './SignedInTabs';

const Stack = createNativeStackNavigator<SignedInStackParamList>();

export function SignedInNavigator() {
  const { mode } = useAppTheme();
  return (
    <Stack.Navigator initialRouteName="Tabs" screenOptions={{ statusBarStyle: mode === 'dark' ? 'light' : 'dark' }}>
      <Stack.Screen name="Tabs" component={SignedInTabs} options={{ headerShown: false }} />
      <Stack.Screen name="RecipeDetails" component={RecipeDetailsScreen} options={{ title: 'Recipe details' }} />
    </Stack.Navigator>
  );
}
