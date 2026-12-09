import { CookingJournalScreen } from '../features/favourites/CookingJournalScreen';
import { AppearanceSwitch } from '../components/AppearanceSwitch';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RecipeDetailsScreen } from '../features/recipes/screens/RecipeDetailsScreen';
import type { SignedInStackParamList } from './signedInTypes';
import { SignedInTabs } from './SignedInTabs';

const Stack = createNativeStackNavigator<SignedInStackParamList>();

export function SignedInNavigator() {
  return (
    <Stack.Navigator initialRouteName="Tabs">
      <Stack.Screen name="Tabs" component={SignedInTabs} options={{ headerShown: false }} />
      <Stack.Screen name="RecipeDetails" component={RecipeDetailsScreen} options={{ title: 'Recipe details', headerShadowVisible: false, headerRight: () => <AppearanceSwitch /> }} />
      <Stack.Screen name="CookingJournal" component={CookingJournalScreen}
        options={{ title: 'Note & photo', headerShadowVisible: false, headerRight: () => <AppearanceSwitch /> }} />
    </Stack.Navigator>
  );
}
