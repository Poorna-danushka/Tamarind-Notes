import { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { StatusBar } from 'react-native';
import { useFonts } from 'expo-font';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { Lora_600SemiBold } from '@expo-google-fonts/lora/600SemiBold';
import { AppThemeProvider, useAppTheme } from './src/theme/AppTheme';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { SessionLoadingScreen } from './src/features/auth/components/SessionLoadingScreen';
import { SessionRestoreErrorScreen } from './src/features/auth/components/SessionRestoreErrorScreen';
import { sessionMissing, sessionRestoreFailed, sessionRestoreStarted, sessionRestored } from './src/features/auth/authSlice';
import type { RestoreErrorKind } from './src/features/auth/authSlice';
import { AuthServiceError } from './src/features/auth/services/authService';
import { restoreSession } from './src/features/auth/services/restoreSession';
import { clearAuthTokens } from './src/features/auth/services/secureTokenStorage';
import { useAppDispatch, useAppSelector } from './src/state/hooks';
import { store } from './src/state/store';
import { SignedOutNavigator } from './src/navigation/SignedOutNavigator';
import { SignedInNavigator } from './src/navigation/SignedInNavigator';
import { NetworkStatusObserver } from './src/features/network/NetworkStatusObserver';
import { recipesApi } from './src/features/recipes/services/recipesApi';
import { recipeDetailsSnapshotsRestored, recipeListSnapshotsRestored } from './src/features/recipes/recipeCacheSlice';
import { loadRecipeSnapshots } from './src/features/recipes/services/recipeSnapshotStorage';
import { refreshSriLankanRecipeImage } from './src/features/recipes/data/sriLankanRecipes';

export default function App() {
  const [fontsReady, fontError] = useFonts({
    CloveLora: Lora_600SemiBold, CloveSans: DMSans_400Regular, CloveSansSemibold: DMSans_600SemiBold,
  });
  return (
    <Provider store={store}>
      <NetworkStatusObserver />
      <AppThemeProvider>
        <ThemedApp fontsReady={Boolean(fontsReady || fontError)} />
      </AppThemeProvider>
    </Provider>
  );
}

function ThemedApp({ fontsReady }: { fontsReady: boolean }) {
  const { mode } = useAppTheme();
  return (
    <>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
      <SessionGate fontsReady={fontsReady} />
    </>
  );
}

function SessionGate({ fontsReady }: { fontsReady: boolean }) {
  const { colors, mode } = useAppTheme();
  const base = mode === 'dark' ? DarkTheme : DefaultTheme;
  const dispatch = useAppDispatch();
  const status = useAppSelector(state => state.auth.status);
  const profile = useAppSelector(state => state.auth.profile);
  const restoreError = useAppSelector(state => state.auth.restoreError);
  const [retryCount, setRetryCount] = useState(0);
  const [recipeCacheReady, setRecipeCacheReady] = useState(false);

  useEffect(() => {
    let active = true;
    loadRecipeSnapshots()
      .then(snapshots => {
        if (!active) return;
        if (snapshots.lists.length > 0) {
          dispatch(recipesApi.util.upsertQueryEntries(snapshots.lists.map(snapshot => ({
            endpointName: 'getMealsByFilter',
            arg: snapshot.category,
            value: snapshot.data.map(refreshSriLankanRecipeImage),
          }))));
        }
        if (snapshots.details.length > 0) {
          dispatch(recipesApi.util.upsertQueryEntries(snapshots.details.map(snapshot => ({
            endpointName: 'getMealDetails',
            arg: snapshot.recipeId,
            value: snapshot.data ? refreshSriLankanRecipeImage(snapshot.data) : null,
          }))));
        }
        dispatch(recipeListSnapshotsRestored(snapshots.lists.map(({ category, fetchedAt }) => ({
          key: category,
          fetchedAt,
        }))));
        dispatch(recipeDetailsSnapshotsRestored(snapshots.details.map(({ recipeId, fetchedAt }) => ({
          key: recipeId,
          fetchedAt,
        }))));
      })
      .catch(() => {
        // Continue startup if local public recipe storage is unavailable.
      })
      .finally(() => {
        if (active) setRecipeCacheReady(true);
      });

    return () => {
      active = false;
    };
  }, [dispatch]);

  useEffect(() => {
    let active = true;
    restoreSession()
      .then(restoredProfile => {
        if (!active) return;
        if (restoredProfile) dispatch(sessionRestored(restoredProfile));
        else dispatch(sessionMissing());
      })
      .catch(async error => {
        if (!active) return;
        if (error instanceof AuthServiceError && error.code === 'expired-session') {
          try {
            await clearAuthTokens();
            if (active) dispatch(sessionMissing());
          } catch {
            if (active) dispatch(sessionRestoreFailed('service'));
          }
          return;
        }

        const kind: RestoreErrorKind = error instanceof AuthServiceError && error.code === 'network'
          ? 'network'
          : 'service';
        dispatch(sessionRestoreFailed(kind));
      });

    return () => {
      active = false;
    };
  }, [dispatch, retryCount]);

  const [launchVisible, setLaunchVisible] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLaunchVisible(false), 650);
    return () => clearTimeout(timer);
  }, []);

  const retryRestore = () => {
    dispatch(sessionRestoreStarted());
    setRetryCount(count => count + 1);
  };

  if (launchVisible || !fontsReady || status === 'restoring' || !recipeCacheReady) return <SessionLoadingScreen fontsReady={fontsReady} />;
  if (status === 'restoreError' && restoreError) {
    return <SessionRestoreErrorScreen kind={restoreError} onRetry={retryRestore} />;
  }

  return (
    <NavigationContainer theme={{
      ...base,
      colors: {
        primary: colors.accent,
        background: colors.paper,
        card: colors.surface,
        text: colors.ink,
        border: colors.rule,
        notification: colors.error,
      },
    }}>
      {status === 'signedIn' && profile ? <SignedInNavigator key={profile.id} ownerId={profile.id} /> : <SignedOutNavigator />}
    </NavigationContainer>
  );
}
