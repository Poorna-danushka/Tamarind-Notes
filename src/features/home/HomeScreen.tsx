import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { ActionButton } from '../../components/ActionButton';
import { sessionMissing } from '../auth/authSlice';
import { AuthLayout } from '../auth/components/AuthLayout';
import { clearAuthTokens } from '../auth/services/secureTokenStorage';
import { colors, type } from '../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../state/hooks';

export function HomeScreen() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector(state => state.auth.profile);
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
    <AuthLayout
      title={`Welcome back${profile ? `, ${[profile.firstName, profile.lastName].filter(Boolean).join(' ')}` : ''}`}
      description="Discover recipes to cook and save your favourites with personal notes.">
      {signOutError ? <Text accessibilityLiveRegion="assertive" style={styles.error}>{signOutError}</Text> : null}
      <ActionButton
        accessibilityHint="Clears your saved sign-in session and returns to Login"
        disabled={isSigningOut}
        icon="log-out"
        label={isSigningOut ? 'Signing out…' : 'Sign out'}
        onPress={signOut}
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  error: { color: colors.error, fontSize: type.body },
});
