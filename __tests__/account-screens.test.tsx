import { expect, jest, test } from '@jest/globals';
import { signInAndStoreSession } from '../src/features/auth/services/authSessionService';
import { AuthServiceError } from '../src/features/auth/services/authService';
import { createAccount, RegistrationServiceError } from '../src/features/auth/services/registrationService';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { AppThemeProvider } from '../src/theme/AppTheme';
import { LoginScreen } from '../src/features/auth/screens/LoginScreen';
import { RegisterScreen } from '../src/features/auth/screens/RegisterScreen';

jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/state/hooks', () => ({ useAppDispatch: () => jest.fn() }));
jest.mock('../src/features/auth/services/authSessionService', () => ({ signInAndStoreSession: jest.fn() }));
jest.mock('../src/features/auth/services/registrationService', () => ({
  ...jest.requireActual<typeof import('../src/features/auth/services/registrationService')>('../src/features/auth/services/registrationService'),
  createAccount: jest.fn(),
}));

test('login opens with empty fields and only manual account actions', async () => {
  const navigate = jest.fn();
  await render(<AppThemeProvider><LoginScreen navigation={{ navigate } as never} route={{ key: 'login', name: 'Login' }} /></AppThemeProvider>);
  expect(screen.getByLabelText('Username').props.value).toBe('');
  expect(screen.getByLabelText('Password').props.value).toBe('');
  expect(screen.queryByText(/demo|practice|sample|autofill/i)).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(screen.getByText('Enter your username.')).toBeTruthy();
  expect(screen.getByText('Enter your password.')).toBeTruthy();
  expect(signInAndStoreSession).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Create an account' }));
  expect(navigate).toHaveBeenCalledWith('Register');
});

test('registration keeps its input labels and omits sample-account instructions', async () => {
  await render(<AppThemeProvider><RegisterScreen navigation={{ goBack: jest.fn() } as never} route={{ key: 'reg', name: 'Register' }} /></AppThemeProvider>);
  for (const label of ['Name', 'Username', 'Email', 'Password']) expect(screen.getByLabelText(label).props.value).toBe('');
  expect(screen.queryByText(/demo|practice|sample|autofill/i)).toBeNull();
});

test('a rejected sign-in shows a recoverable account error and keeps the username', async () => {
  jest.mocked(signInAndStoreSession).mockRejectedValueOnce(new AuthServiceError('invalid-credentials'));
  await render(<AppThemeProvider><LoginScreen navigation={{ navigate: jest.fn() } as never}
    route={{ key: 'login', name: 'Login' }} /></AppThemeProvider>);
  await fireEvent.changeText(screen.getByLabelText('Username'), 'test-cook');
  await fireEvent.changeText(screen.getByLabelText('Password'), 'wrong-test-value');
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/Username or password is incorrect/);
  expect(screen.getByLabelText('Username').props.value).toBe('test-cook');
  expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
});

test('registration keeps the draft on a connection error and reports the outcome after retry', async () => {
  const popTo = jest.fn();
  jest.mocked(createAccount)
    .mockRejectedValueOnce(new RegistrationServiceError('network'))
    .mockResolvedValueOnce('simulated');
  await render(<AppThemeProvider><RegisterScreen navigation={{ popTo } as never}
    route={{ key: 'reg', name: 'Register' }} /></AppThemeProvider>);
  await fireEvent.changeText(screen.getByLabelText('Name'), 'Test Cook');
  await fireEvent.changeText(screen.getByLabelText('Username'), 'test_cook');
  await fireEvent.changeText(screen.getByLabelText('Email'), 'cook@example.com');
  await fireEvent.changeText(screen.getByLabelText('Password'), 'test-only-value');
  const submit = () => fireEvent.press(screen.getByRole('button', { name: 'Create account' }));
  await submit();
  expect(await screen.findByRole('alert')).toHaveTextContent(/Check your connection and try again/);
  expect(screen.getByLabelText('Username').props.value).toBe('test_cook');
  expect(popTo).not.toHaveBeenCalled();
  await submit();
  expect(popTo).toHaveBeenCalledWith('Login', { notice: 'Registration received. Sign in with an existing account.' });
});
