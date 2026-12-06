import { Provider } from 'react-redux';
import { store } from './src/state/store';
import { WelcomeScreen } from './src/features/welcome/WelcomeScreen';

export default function App() {
  return (
    <Provider store={store}>
      <WelcomeScreen />
    </Provider>
  );
}
