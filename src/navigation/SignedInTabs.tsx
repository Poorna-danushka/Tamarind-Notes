import { FirstUseGuide } from '../features/guide/FirstUseGuide';
import Feather from '@expo/vector-icons/Feather';
import { BottomTabBar, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useContext, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { PageWash } from '../components/PageWash';
import { GlassPanel } from '../components/GlassPanel';
import { useAppTheme } from '../theme/AppTheme';
import { bodyFont, boldFont } from '../theme/tokens';
import { FavouritesScreen } from '../features/favourites/FavouritesScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { ProfileScreen } from '../features/profile/ProfileScreen';
import type { SignedInTabParamList } from './signedInTypes';

const Tabs = createBottomTabNavigator<SignedInTabParamList>();
const destinations = {
  Home: { label: 'Discover', icon: 'compass' },
  Favourites: { label: 'Cookbook', icon: 'book-open' },
  Profile: { label: 'Profile', icon: 'user' },
} as const;

export function SignedInTabs({ ownerId }: { ownerId: number }) {
  const { colors } = useAppTheme();
  const insets = useContext(SafeAreaInsetsContext);
  const { width, fontScale } = useWindowDimensions();
  const [barHeight, setBarHeight] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const stacked = width < 370 || fontScale > 1.2;
  const bottom = Math.max(8, insets?.bottom ?? 0);
  const height = (stacked ? 48 : 40) + Math.ceil(18 * fontScale) + bottom;
  return (
    <View style={styles.root} onLayout={event => setContainerWidth(event.nativeEvent.layout.width)}>
      <Tabs.Navigator initialRouteName="Home" tabBar={props => (
        <View onLayout={event => setBarHeight(event.nativeEvent.layout.height)}><BottomTabBar {...props} /></View>
      )}
        screenOptions={({ route }) => ({
          headerShown: false, tabBarHideOnKeyboard: true,
          tabBarAccessibilityLabel: destinations[route.name].label + ' tab',
          tabBarLabelPosition: stacked ? 'below-icon' : 'beside-icon',
          tabBarAllowFontScaling: true,
          tabBarLabel: ({ focused }) => (
            <Text style={[styles.label, { color: focused ? colors.ink : colors.muted, fontFamily: focused ? boldFont : bodyFont }]}>
              {destinations[route.name].label}
            </Text>
          ),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.symbol, { backgroundColor: focused ? colors.accent : 'transparent' }]}>
              <Feather accessible={false} name={destinations[route.name].icon} size={20} color={focused ? colors.paper : colors.muted} />
            </View>
          ),
          tabBarIconStyle: styles.iconSlot, tabBarItemStyle: styles.item,
          tabBarStyle: { height, paddingTop: 5, paddingBottom: bottom, backgroundColor: colors.paper,
            borderTopColor: colors.rule, borderTopWidth: StyleSheet.hairlineWidth, elevation: 0 },
          tabBarBackground: () => <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <PageWash />
            <GlassPanel material="dock" style={[StyleSheet.absoluteFill, styles.shelf]} />
          </View>,
        })}>
        <Tabs.Screen name="Home" component={HomeScreen} />
        <Tabs.Screen name="Favourites" component={FavouritesScreen} />
        <Tabs.Screen name="Profile" component={ProfileScreen} />
      </Tabs.Navigator>
      <FirstUseGuide key={ownerId} ownerId={ownerId} barHeight={barHeight} width={containerWidth || width}
        leftInset={insets?.left ?? 0} rightInset={insets?.right ?? 0} />
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1 },
  shelf: { borderRadius: 0, borderWidth: 0 },
  item: { minHeight: 48 },
  iconSlot: { width: 34, height: 29 },
  symbol: { width: 34, height: 29, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 13, flexShrink: 1, textAlign: 'center' },
});
