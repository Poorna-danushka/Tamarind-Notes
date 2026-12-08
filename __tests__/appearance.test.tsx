import { expect, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { useState } from 'react';
import { AppearanceSwitch } from '../src/components/AppearanceSwitch';
import { FormField } from '../src/components/FormField';
import { SessionLoadingScreen } from '../src/features/auth/components/SessionLoadingScreen';
import { AppThemeProvider } from '../src/theme/AppTheme';
import { darkColors, lightColors } from '../src/theme/tokens';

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
  await fireEvent(screen.getByRole('switch'), 'valueChange', true);
  expectPalette(darkColors, true);
  await fireEvent(screen.getByRole('switch'), 'valueChange', false);
  expectPalette(lightColors, false);
  expect(screen.getByDisplayValue('Danu')).toBeTruthy();
}, 20_000);
