import { afterEach, beforeEach, jest, expect, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { useState } from 'react';
import { FormField } from '../src/components/FormField';
import { SessionLoadingScreen } from '../src/features/auth/components/SessionLoadingScreen';
import { AppThemeProvider } from '../src/theme/AppTheme';
import { darkColors, lightColors } from '../src/theme/tokens';
import { useSystemAppearance } from '../src/theme/systemAppearance';

jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('../src/theme/systemAppearance', () => ({ useSystemAppearance: jest.fn(() => 'light') }));
beforeEach(() => { jest.mocked(useSystemAppearance).mockReturnValue('light'); });
afterEach(() => { jest.restoreAllMocks(); });

function DraftField() {
  const [value, setValue] = useState('');
  return <FormField label="Name" value={value} onChangeText={setValue} />;
}

test('follows system light and dark changes without losing input', async () => {
  const systemScheme = jest.mocked(useSystemAppearance);
  const themedTree = () => (
    <AppThemeProvider>
      <SessionLoadingScreen />
      <DraftField />
    </AppThemeProvider>
  );
  const view = await render(themedTree());

  function expectPalette(colors: typeof lightColors) {
    expect(StyleSheet.flatten(screen.getByLabelText('Name').props.style)).toMatchObject({
      color: colors.ink, backgroundColor: colors.surface, borderColor: colors.rule,
    });
    expect(StyleSheet.flatten(screen.getByText('Checking your account…').props.style).color).toBe(colors.ink);
    expect(screen.getByLabelText('Name').props.placeholderTextColor).toBe(colors.muted);
  }

  expectPalette(lightColors);
  await fireEvent.changeText(screen.getByLabelText('Name'), 'Danu');
  systemScheme.mockReturnValue('dark');
  await view.rerender(themedTree());
  expectPalette(darkColors);
  systemScheme.mockReturnValue('light');
  await view.rerender(themedTree());
  expectPalette(lightColors);
  expect(screen.getByDisplayValue('Danu')).toBeTruthy();
}, 20_000);

test('uses light colors when the system appearance is unavailable', async () => {
  jest.mocked(useSystemAppearance).mockReturnValue(null);
  await render(<AppThemeProvider><DraftField /></AppThemeProvider>);

  expect(StyleSheet.flatten(screen.getByLabelText('Name').props.style)).toMatchObject({
    color: lightColors.ink, backgroundColor: lightColors.surface,
  });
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
