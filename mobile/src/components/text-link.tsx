import { Link, type Href } from 'expo-router';
import { Pressable, Text } from 'react-native';

/**
 * Lien texte orange (« Voir tout » dans les maquettes).
 * `Href` est le type des routes d'Expo Router : une faute de frappe dans un chemin est une erreur de compilation.
 * `asChild` : Link transmet la navigation à son enfant, qui garde nos styles NativeWind.
 */
export function TextLink({ href, label }: { href: Href; label: string }) {
  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="link" hitSlop={8}>
        <Text className="font-sans-semibold text-label text-accent-text">{label}</Text>
      </Pressable>
    </Link>
  );
}
