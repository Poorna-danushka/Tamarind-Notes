import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkColors, lightColors } from './tokens';

export type AppearanceMode = 'light' | 'dark';
const palettes = { light: lightColors, dark: darkColors };
const ThemeContext = createContext<{
  mode: AppearanceMode;
  setMode: (value: AppearanceMode) => void;
} | null>(null);

const preferenceKey = 'tamarind:appearance:v1';
let pendingWrite = Promise.resolve();

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [mode, updateMode] = useState<AppearanceMode>('light');
  const userSelected = useRef(false);
  useEffect(() => {
    let active = true;
    pendingWrite.then(() => AsyncStorage.getItem(preferenceKey)).then(saved => {
      if (active && !userSelected.current && (saved === 'light' || saved === 'dark')) updateMode(saved);
    }).catch(() => { /* The default remains usable when storage is unavailable. */ });
    return () => { active = false; };
  }, []);

  function setMode(value: AppearanceMode) {
    userSelected.current = true;
    updateMode(value);
    pendingWrite = pendingWrite.then(() => AsyncStorage.setItem(preferenceKey, value))
      .catch(() => { /* Retain the user's selection for this session. */ });
  }
  return <ThemeContext.Provider value={{ mode, setMode }}>{children}</ThemeContext.Provider>;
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
