import { expect, jest, test } from '@jest/globals';
import { NavigationContainer } from '@react-navigation/native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SignedInTabs } from '../src/navigation/SignedInTabs';
import { AppThemeProvider } from '../src/theme/AppTheme';

jest.mock('@expo/vector-icons/Feather', () => () => null);
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/features/home/HomeScreen', () => ({ HomeScreen: () => null }));
jest.mock('../src/features/favourites/FavouritesScreen', () => ({ FavouritesScreen: () => null }));
jest.mock('../src/features/profile/ProfileScreen', () => ({ ProfileScreen: () => null }));

test('the bottom navigation visits each route and announces the selected destination', async () => {
  await render(<AppThemeProvider><NavigationContainer><SignedInTabs ownerId={1} /></NavigationContainer></AppThemeProvider>);
  for (const title of ['Discover', 'Cookbook', 'Profile', 'Discover']) {
    const tab = await screen.findByLabelText(title + ' tab');
    await fireEvent.press(tab);
    expect(screen.getByLabelText(title + ' tab').props.accessibilityState?.selected
      ?? screen.getByLabelText(title + ' tab').props['aria-selected']).toBe(true);
  }
});
