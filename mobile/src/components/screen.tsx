import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Conteneur commun des écrans : fond du thème, zone sûre en haut (encoche),
 * 20 sous la barre d'état et 24 entre les blocs, comme dans les maquettes.
 * La zone sûre du bas est gérée par la barre d'onglets.
 * Formulaires : le contenu remonte au-dessus du clavier, et un appui sur un bouton
 * fonctionne même clavier ouvert (`keyboardShouldPersistTaps`).
 */
export function Screen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <ScrollView
        contentContainerClassName="gap-6 pb-6 pt-5"
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
