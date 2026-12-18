import { Pressable, Text, type PressableProps } from 'react-native';

/**
 * `PressableProps & { label: string }` : un type « intersection ».
 * Le bouton accepte toutes les props d'un Pressable (onPress, disabled…) plus un libellé.
 */
type PrimaryButtonProps = PressableProps & { label: string };

/** Bouton principal des maquettes : fond orange, hauteur 52, entièrement arrondi. */
export function PrimaryButton({ label, ...pressableProps }: PrimaryButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      className="h-cta items-center justify-center rounded-full bg-accent px-6 active:opacity-80"
      {...pressableProps}
    >
      <Text className="font-sans-bold text-cta text-on-accent">{label}</Text>
    </Pressable>
  );
}
