import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { palette } from '@/constants/theme';
import { useThemePreference, type ThemePreference } from '@/providers/theme-provider';

/**
 * Écran de test du thème (KS-26) : vérifie les tokens des maquettes Figma en clair et en sombre.
 * Les éléments reprennent ceux de l'écran « Créer une balade » (titre, champ, pastilles, bouton).
 * Il sera remplacé par la navigation (KS-27).
 */

// `Record<A, B>` : un objet dont chaque clé de type A a une valeur de type B.
// TypeScript signale une erreur si l'une des 3 préférences n'a pas de libellé.
const LABELS: Record<ThemePreference, string> = {
  system: 'Système',
  light: 'Clair',
  dark: 'Sombre',
};

export default function ThemeTestScreen() {
  const { preference, colorScheme, setPreference } = useThemePreference();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView contentContainerClassName="gap-6 px-6 py-5">
        <View className="gap-1">
          <Text className="font-sans text-sm text-foreground-muted">Bienvenue,</Text>
          <Text className="font-display text-h1 text-foreground">Kruse</Text>
          <Text className="font-sans text-sm text-foreground-secondary">
            Mode {colorScheme === 'dark' ? 'sombre' : 'clair'} · thème de test KS-26
          </Text>
        </View>

        <View className="flex-row items-center justify-between">
          <Text className="font-sans-bold text-label uppercase text-accent-text">
            La balade du mois
          </Text>
          <View className="rounded-full border border-accent-deep bg-accent-soft px-2.5 py-1">
            <Text className="font-sans-semibold text-caption uppercase text-accent-text">
              Premium
            </Text>
          </View>
        </View>

        <Field label="Apparence">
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
        </Field>

        <Field label="Nom de la balade">
          <TextInput
            placeholder="ex: Virées des Abbayes Provençales"
            placeholderTextColor={palette[colorScheme].foregroundMuted}
            className="rounded-input border border-line bg-surface p-3.5 font-sans text-sm text-foreground"
          />
        </Field>

        <View className="gap-4">
          <Text className="font-display text-h2 text-foreground">Balades à venir</Text>
          <View className="gap-3 rounded-card-lg border border-line bg-surface p-4">
            <Text className="font-sans-bold text-base text-foreground">
              Col du Galibier Express
            </Text>
            <View className="flex-row justify-between">
              <Text className="font-sans text-xs text-foreground-secondary">Dim. 24 Oct.</Text>
              <Text className="font-sans-semibold text-xs text-accent-text">240 km</Text>
            </View>
          </View>
        </View>

        <Pressable className="h-cta flex-row items-center justify-center rounded-full bg-accent px-6">
          <Text className="font-sans-bold text-cta text-on-accent">Publier la balade →</Text>
        </Pressable>

        <Text className="font-sans text-caption text-danger">Exemple de message d’erreur</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// Les props d'un composant se typent comme un objet : ici `label` et `children` obligatoires.
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="font-sans-bold text-label text-foreground-secondary">{label}</Text>
      {children}
    </View>
  );
}
