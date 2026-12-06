import { useState } from 'react';
import { FlatList, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton } from '../../components/ActionButton';
import { sessionMissing } from '../auth/authSlice';
import { clearAuthTokens } from '../auth/services/secureTokenStorage';
import { colors, spacing, type } from '../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { useGetMealsByCategoryQuery } from '../recipes/services/recipesApi';
import { MealCard } from './components/MealCard';

const DEFAULT_CATEGORY = 'Chicken';

export function HomeScreen() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector(state => state.auth.profile);
  const { data: meals } = useGetMealsByCategoryQuery(DEFAULT_CATEGORY);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string>();

  const signOut = async () => {
    setIsSigningOut(true);
    setSignOutError(undefined);
    try {
      await clearAuthTokens();
      dispatch(sessionMissing());
    } catch {
      setSignOutError('Could not securely sign you out. Please try again.');
      setIsSigningOut(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <FlatList
        data={meals ?? []}
        keyExtractor={meal => meal.id}
        renderItem={({ item }) => <MealCard meal={item} />}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={Separator}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        ListHeaderComponent={(
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>
              Welcome back{profile ? `, ${[profile.firstName, profile.lastName].filter(Boolean).join(' ')}` : ''}
            </Text>
            <Text style={styles.description}>Discover recipes to cook and save your favourites with personal notes.</Text>
            {signOutError ? <Text accessibilityLiveRegion="assertive" style={styles.error}>{signOutError}</Text> : null}
            <ActionButton
              accessibilityHint="Clears your saved sign-in session and returns to Login"
              disabled={isSigningOut}
              icon="log-out"
              label={isSigningOut ? 'Signing out…' : 'Sign out'}
              onPress={signOut}
            />
            <Text accessibilityRole="header" style={styles.sectionTitle}>{DEFAULT_CATEGORY} recipes</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  list: { flexGrow: 1, padding: spacing.page, paddingBottom: spacing.section },
  header: { gap: spacing.medium, marginBottom: spacing.medium },
  title: { color: colors.ink, fontSize: type.title, fontWeight: '700' },
  description: { color: colors.ink, fontSize: type.lead, lineHeight: 28 },
  sectionTitle: { color: colors.ink, fontSize: type.lead, fontWeight: '700', marginTop: spacing.small },
  error: { color: colors.error, fontSize: type.body },
  separator: { height: spacing.medium },
});

function Separator() {
  return <View style={styles.separator} />;
}
