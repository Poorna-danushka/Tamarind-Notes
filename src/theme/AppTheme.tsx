import { createContext, useContext, type ReactNode } from 'react';
import { darkColors, lightColors } from './tokens';
import { useSystemAppearance } from './systemAppearance';

export type AppearanceMode = 'light' | 'dark';
const palettes = { light: lightColors, dark: darkColors };
const ThemeContext = createContext<{ mode: AppearanceMode } | null>(null);

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useSystemAppearance();
  const mode: AppearanceMode = systemScheme === 'dark' ? 'dark' : 'light';
  return <ThemeContext.Provider value={{ mode }}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('AppThemeProvider is required.');
  return { ...theme, colors: palettes[theme.mode] };
}

// Build each stylesheet once. Mounted consumers select it again when the mode changes.
export function createThemedStyles<T>(create: (colors: typeof lightColors) => T) {
  const sheets = { light: create(lightColors), dark: create(darkColors) };
  return function useStyles() {
    return sheets[useAppTheme().mode];
  };
}
