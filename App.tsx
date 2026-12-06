import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { SessionLoadingScreen } from './src/features/auth/components/SessionLoadingScreen';
import { SessionReadyScreen } from './src/features/auth/components/SessionReadyScreen';
import { sessionMissing, sessionRestored } from './src/features/auth/authSlice';
import { restoreSession } from './src/features/auth/services/restoreSession';
import { useAppDispatch, useAppSelector } from './src/state/hooks';
import { store } from './src/state/store';
import { SignedOutNavigator } from './src/navigation/SignedOutNavigator';

export default function App() {
  return (
    <Provider store={store}>
      <SessionGate />
    </Provider>
  );
}

function SessionGate() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(state => state.auth.status);
  const profile = useAppSelector(state => state.auth.profile);

  useEffect(() => {
    let active = true;
    restoreSession()
      .then(restoredProfile => {
        if (!active) return;
        if (restoredProfile) dispatch(sessionRestored(restoredProfile));
        else dispatch(sessionMissing());
      })
      .catch(() => {
        if (active) dispatch(sessionMissing());
      });

    return () => {
      active = false;
    };
  }, [dispatch]);

  if (status === 'restoring') return <SessionLoadingScreen />;
  if (status === 'signedIn' && profile) return <SessionReadyScreen profile={profile} />;

  return (
    <NavigationContainer>
      <SignedOutNavigator />
    </NavigationContainer>
  );
}
