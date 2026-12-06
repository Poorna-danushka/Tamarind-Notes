import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { store } from './src/state/store';
import { SignedOutNavigator } from './src/navigation/SignedOutNavigator';

export default function App() {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <SignedOutNavigator />
      </NavigationContainer>
    </Provider>
  );
}
