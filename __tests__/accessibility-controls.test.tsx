import { expect, jest, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { ActionButton } from '../src/components/ActionButton';
import { AppearanceSwitch } from '../src/components/AppearanceSwitch';
import { FormField } from '../src/components/FormField';
import { AppThemeProvider } from '../src/theme/AppTheme';

jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

function resolvedPressableStyle(element: ReturnType<typeof screen.getByRole>) {
  const style = element.props.style;
  return StyleSheet.flatten(typeof style === 'function' ? style({ pressed: false }) : style);
}

test('interactive controls have accessible names and touch targets at least 48 points high', async () => {
  await render(
    <AppThemeProvider>
      <AppearanceSwitch />
      <FormField label="My cooking note" value="" secureTextEntry />
      <ActionButton icon="save" label="Save note" onPress={() => undefined} />
    </AppThemeProvider>,
  );

  expect(screen.getByRole('switch', { name: 'Dark mode' })).toBeTruthy();
  expect(screen.getByLabelText('My cooking note')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Show password' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Save note' })).toBeTruthy();

  expect(resolvedPressableStyle(screen.getByRole('switch', { name: 'Dark mode' })).minHeight).toBeGreaterThanOrEqual(48);
  expect(resolvedPressableStyle(screen.getByRole('button', { name: 'Show password' }))).toMatchObject({ minHeight: 48, width: 48 });
  expect(resolvedPressableStyle(screen.getByRole('button', { name: 'Save note' })).minHeight).toBeGreaterThanOrEqual(48);
  expect(StyleSheet.flatten(screen.getByLabelText('My cooking note').props.style).minHeight).toBeGreaterThanOrEqual(48);
});
