import { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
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

export default function App() {
  return (
    <Provider store={store}>
      <NetworkStatusObserver />
      <SessionGate />
    </Provider>
  );
}

function SessionGate() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(state => state.auth.status);
  const profile = useAppSelector(state => state.auth.profile);
  const restoreError = useAppSelector(state => state.auth.restoreError);
  const [retryCount, setRetryCount] = useState(0);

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

  const retryRestore = () => {
    dispatch(sessionRestoreStarted());
    setRetryCount(count => count + 1);
  };

  if (status === 'restoring') return <SessionLoadingScreen />;
  if (status === 'restoreError' && restoreError) {
    return <SessionRestoreErrorScreen kind={restoreError} onRetry={retryRestore} />;
  }

  return (
    <NavigationContainer>
      {status === 'signedIn' && profile ? <SignedInNavigator /> : <SignedOutNavigator />}
    </NavigationContainer>
  );
}
