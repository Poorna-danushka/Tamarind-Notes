import { beforeEach, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirstUseGuide } from '../src/features/guide/FirstUseGuide';
import { hasSeenGuide } from '../src/features/guide/guideStorage';
import { usernameSuggestions } from '../src/features/auth/validation/usernameSuggestions';
import { AppThemeProvider } from '../src/theme/AppTheme';

jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));
beforeEach(async () => { await AsyncStorage.clear(); });

test('suggestions are distinct valid choices for long, accented and non-Latin names', () => {
  expect(usernameSuggestions('   ')).toEqual([]);
  for (const name of ['Ada Lovelace', 'Éloïse', 'අමා', 'D', 'A'.repeat(80)]) {
    const handles = usernameSuggestions(name);
    expect(new Set(handles).size).toBe(2);
    expect(handles).toEqual(usernameSuggestions(name));
    for (const handle of handles) expect(handle).toMatch(/^[a-z0-9_]{3,20}$/);
  }
});

function guide(ownerId: number) {
  return <AppThemeProvider><FirstUseGuide ownerId={ownerId} barHeight={75} leftInset={0} rightInset={0} width={320} /></AppThemeProvider>;
}

test('Next advances through the three tab tips and Done remembers completion for this owner', async () => {
  const view = await render(guide(3));
  expect(await screen.findByText('Find a recipe')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Next tip' }));
  expect(screen.getByText('Keep your cooking notes')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Next tip' }));
  expect(screen.getByText('Find your account')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Finish guide' }));
  expect(screen.queryByText('Quick guide · 3 of 3')).toBeNull();
  expect(await hasSeenGuide(3)).toBe(true);
  expect(await hasSeenGuide(4)).toBe(false);
  await view.unmount();
  await render(guide(3));
  expect(screen.queryByRole('button', { name: 'Next tip' })).toBeNull();
});

test('Skip closes the guide at the first step', async () => {
  await render(guide(-4));
  await fireEvent.press(await screen.findByRole('button', { name: 'Skip guide' }));
  expect(screen.queryByRole('button', { name: 'Next tip' })).toBeNull();
  expect(await hasSeenGuide(-4)).toBe(true);
});
