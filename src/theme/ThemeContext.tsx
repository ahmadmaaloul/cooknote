import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { Appearance } from 'react-native';
import { preferencesStorage, STORAGE_KEYS } from '@/store/storage';
import { themes, type Theme, type ThemeMode } from './themes';

interface ThemeContextValue {
  theme: Theme;
  mode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const isThemeMode = (value: unknown): value is ThemeMode =>
  value === 'light' || value === 'dark';

/** Lit le thème persisté dans MMKV, sinon celui du système. */
function readInitialMode(): ThemeMode {
  const stored = preferencesStorage.getString(STORAGE_KEYS.theme);
  if (isThemeMode(stored)) {
    return stored;
  }
  return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
}

/** Fournit le thème clair / sombre via la Context API ; le choix est persisté dans MMKV. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(readInitialMode);

  const setMode = useCallback((next: ThemeMode) => {
    preferencesStorage.setString(STORAGE_KEYS.theme, next);
    setModeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setMode(mode === 'dark' ? 'light' : 'dark');
  }, [mode, setMode]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: themes[mode],
      mode,
      isDark: mode === 'dark',
      setMode,
      toggleTheme,
    }),
    [mode, setMode, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme doit être utilisé dans un <ThemeProvider>.');
  }
  return context;
}
