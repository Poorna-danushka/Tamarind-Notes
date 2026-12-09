import Feather from '@expo/vector-icons/Feather';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAppTheme } from '../theme/AppTheme';
import { FavouritesScreen } from '../features/favourites/FavouritesScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import type { SignedInTabParamList } from './signedInTypes';

const Tabs = createBottomTabNavigator<SignedInTabParamList>();

export function SignedInTabs() {
  const { colors } = useAppTheme();
  return (
    <Tabs.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          minHeight: 60,
          paddingTop: 6,
          backgroundColor: colors.surface,
          borderTopColor: colors.rule,
        },
        tabBarItemStyle: { minHeight: 48 },
      }}>
      <Tabs.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarAccessibilityLabel: 'Home tab',
          tabBarIcon: ({ color, size }) => <Feather accessible={false} name="home" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{
          tabBarAccessibilityLabel: 'Favourites tab',
          tabBarIcon: ({ color, size }) => <Feather accessible={false} name="heart" color={color} size={size} />,
        }}
      />
    </Tabs.Navigator>
  );
}
