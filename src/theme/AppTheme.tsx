import { AccessibilityInfo, Platform } from 'react-native';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { darkColors, lightColors } from './tokens';
import { useSystemAppearance } from './systemAppearance';

export type AppearanceMode = 'light' | 'dark';
const palettes = { light: lightColors, dark: darkColors };
type ThemeContextValue = { mode: AppearanceMode; reduceTransparency: boolean };
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useSystemAppearance();
  const mode: AppearanceMode = systemScheme === 'dark' ? 'dark' : 'light';
  const [reduceTransparency, setReduceTransparency] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    let active = true;
    AccessibilityInfo.isReduceTransparencyEnabled().then(enabled => {
      if (active) setReduceTransparency(enabled);
    }).catch(() => {});
    const listener = AccessibilityInfo.addEventListener('reduceTransparencyChanged', enabled => {
      active = false;
      setReduceTransparency(enabled);
    });
    return () => { active = false; listener.remove(); };
  }, []);
  return <ThemeContext.Provider value={{ mode, reduceTransparency }}>{children}</ThemeContext.Provider>;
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
