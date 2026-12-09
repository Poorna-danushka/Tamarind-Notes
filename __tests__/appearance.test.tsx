import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, jest, expect, test } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { useState } from 'react';
import { AppearanceSwitch } from '../src/components/AppearanceSwitch';
import { FormField } from '../src/components/FormField';
import { SessionLoadingScreen } from '../src/features/auth/components/SessionLoadingScreen';
import { AppThemeProvider } from '../src/theme/AppTheme';
import { darkColors, lightColors } from '../src/theme/tokens';

// Icon font loading is native; the switch itself and all theme consumers are real.
jest.mock('@expo/vector-icons/Feather', () => () => null);

jest.mock('@react-native-async-storage/async-storage', () =>
  // Load inside the hoisted factory so the native module is never initialized.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
beforeEach(async () => { await AsyncStorage.clear(); });

function DraftField() {
  const [value, setValue] = useState('');
  return <FormField label="Name" value={value} onChangeText={setValue} />;
}

test('the switch restyles mounted controls and session UI in both directions without losing input', async () => {
  await render(
    <AppThemeProvider>
      <AppearanceSwitch />
      <SessionLoadingScreen />
      <DraftField />
    </AppThemeProvider>,
  );

  function expectPalette(colors: typeof lightColors, checked: boolean) {
    expect(screen.getByRole('switch', { name: 'Dark mode', checked })).toBeTruthy();
    expect(StyleSheet.flatten(screen.getByLabelText('Name').props.style)).toMatchObject({
      color: colors.ink, backgroundColor: colors.surface, borderColor: colors.rule,
    });
    expect(StyleSheet.flatten(screen.getByText('Checking your account…').props.style).color).toBe(colors.ink);
    expect(screen.getByLabelText('Name').props.placeholderTextColor).toBe(colors.muted);
  }

  expectPalette(lightColors, false);
  await fireEvent.changeText(screen.getByLabelText('Name'), 'Danu');
  await fireEvent.press(screen.getByRole('switch'));
  expectPalette(darkColors, true);
  await fireEvent.press(screen.getByRole('switch'));
  expectPalette(lightColors, false);
  expect(screen.getByDisplayValue('Danu')).toBeTruthy();
}, 20_000);

test('remembers a selected palette when the provider starts again', async () => {
  const tree = <AppThemeProvider><AppearanceSwitch /></AppThemeProvider>;
  const first = await render(tree);
  await fireEvent.press(screen.getByRole('switch'));
  await waitFor(async () => {
    expect(await AsyncStorage.getItem('tamarind:appearance:v1')).toBe('dark');
  });
  await first.unmount();
  await render(tree);
  await waitFor(() => expect(screen.getByRole('switch', { checked: true })).toBeTruthy());
});

test('revealing and hiding a password keeps the entered value', async () => {
  await render(<AppThemeProvider><FormField label="Password" value="sample" secureTextEntry /></AppThemeProvider>);
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
  await fireEvent.press(screen.getByRole('button', { name: 'Show password' }));
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
  expect(screen.getByDisplayValue('sample')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Hide password' }));
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
});
