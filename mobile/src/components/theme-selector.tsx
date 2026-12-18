import { Pressable, Text, View } from 'react-native';

import { useThemePreference, type ThemePreference } from '@/providers/theme-provider';

// `Record<A, B>` : un objet dont chaque clé de type A a une valeur de type B.
// TypeScript signale une erreur si l'une des 3 préférences n'a pas de libellé.
const LABELS: Record<ThemePreference, string> = {
  system: 'Système',
  light: 'Clair',
  dark: 'Sombre',
};

/** Choix Système / Clair / Sombre, en pastilles comme le sélecteur de difficulté des maquettes. */
export function ThemeSelector() {
  const { preference, setPreference } = useThemePreference();

  return (
    <View className="flex-row gap-2">
      {/* Object.keys renvoie string[] : on précise que ce sont des ThemePreference. */}
      {(Object.keys(LABELS) as ThemePreference[]).map((option) => {
        const active = option === preference;
        return (
          <Pressable
            key={option}
            onPress={() => setPreference(option)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            className={`flex-1 items-center rounded-full px-4 py-2.5 ${
              active ? 'bg-accent-deep' : 'border border-line bg-surface'
            }`}
          >
            <Text
              className={`text-label ${
                active
                  ? 'font-sans-bold text-on-accent'
                  : 'font-sans-semibold text-foreground-secondary'
              }`}
            >
              {LABELS[option]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
