import { CookingJournalScreen } from '../features/favourites/CookingJournalScreen';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RecipeDetailsScreen } from '../features/recipes/screens/RecipeDetailsScreen';
import type { SignedInStackParamList } from './signedInTypes';
import { SignedInTabs } from './SignedInTabs';

const Stack = createNativeStackNavigator<SignedInStackParamList>();

export function SignedInNavigator({ ownerId }: { ownerId: number }) {
  return (
    <Stack.Navigator initialRouteName="Tabs">
      <Stack.Screen name="Tabs" options={{ headerShown: false }}>
        {() => <SignedInTabs ownerId={ownerId} />}
      </Stack.Screen>
      <Stack.Screen name="RecipeDetails" component={RecipeDetailsScreen} options={{ title: 'Recipe details', headerShadowVisible: false }} />
      <Stack.Screen name="CookingJournal" component={CookingJournalScreen}
        options={{ title: 'Note & photo', headerShadowVisible: false }} />
    </Stack.Navigator>
  );
}
