import AsyncStorage from '@react-native-async-storage/async-storage';
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { palette, type ColorScheme } from '@/constants/theme';

/** Choix de l'utilisateur dans les réglages. 'system' = suivre le réglage de l'iPhone. */
export type ThemePreference = 'system' | 'light' | 'dark';

/**
 * Une `interface` décrit la forme d'un objet : ici, ce que le contexte met à disposition.
 * Tout composant qui appelle useThemePreference() sait exactement ce qu'il reçoit.
 */
interface ThemeContextValue {
  preference: ThemePreference;
  /** Mode réellement affiché, une fois 'system' résolu. */
  colorScheme: ColorScheme;
  setPreference: (preference: ThemePreference) => void;
}

const STORAGE_KEY = 'kruse.theme-preference';
const PREFERENCES: readonly ThemePreference[] = ['system', 'light', 'dark'];

// Préférence d'affichage (non sensible) : AsyncStorage suffit. Les tokens, eux, iront dans SecureStore.
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { colorScheme, setColorScheme } = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  // Au lancement : relit le choix enregistré.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      // `includes` vérifie que la valeur stockée est bien l'une des 3 attendues.
      if (saved && PREFERENCES.includes(saved as ThemePreference)) {
        setPreferenceState(saved as ThemePreference);
        setColorScheme(saved as ThemePreference);
      }
    });
  }, [setColorScheme]);

  const setPreference = (next: ThemePreference) => {
    setPreferenceState(next);
    setColorScheme(next);
    AsyncStorage.setItem(STORAGE_KEY, next);
  };

  const resolved: ColorScheme = colorScheme === 'dark' ? 'dark' : 'light';

  return (
    <ThemeContext.Provider value={{ preference, colorScheme: resolved, setPreference }}>
      {/* Applique aussi les couleurs des maquettes à la navigation (en-têtes, fond des écrans). */}
      <NavigationThemeProvider value={buildNavigationTheme(resolved)}>
        {children}
      </NavigationThemeProvider>
    </ThemeContext.Provider>
  );
}

/** Hook d'accès au thème. Lève une erreur claire s'il est utilisé hors du ThemeProvider. */
export function useThemePreference(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemePreference doit être utilisé dans un <ThemeProvider>');
  }
  return context;
}

function buildNavigationTheme(scheme: ColorScheme) {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accentText,
      background: colors.background,
      card: colors.bar,
      text: colors.foreground,
      border: colors.line,
      notification: colors.danger,
    },
  };
}
