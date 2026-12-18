import { Text, View } from 'react-native';

interface ScreenHeaderProps {
  title: string;
  /** `?` : prop optionnelle. Son type est `string | undefined`. */
  subtitle?: string;
}

/** En-tête d'écran des maquettes : titre Fraunces 28, sous-titre Manrope 14. */
export function ScreenHeader({ title, subtitle }: ScreenHeaderProps) {
  return (
    <View className="gap-1 px-6">
      <Text className="font-display text-h1 text-foreground">{title}</Text>
      {subtitle ? (
        <Text className="font-sans text-sm text-foreground-secondary">{subtitle}</Text>
      ) : null}
    </View>
  );
}
