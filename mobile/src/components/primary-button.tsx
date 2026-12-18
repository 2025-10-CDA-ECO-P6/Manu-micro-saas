import { ActivityIndicator, Pressable, Text, type PressableProps } from 'react-native';

import { palette } from '@/constants/theme';
import { useThemePreference } from '@/providers/theme-provider';

/**
 * `PressableProps & { … }` : un type « intersection ».
 * Le bouton accepte toutes les props d'un Pressable (onPress, disabled…) plus les siennes.
 */
type PrimaryButtonProps = PressableProps & {
  label: string;
  /** Pendant un envoi : affiche une roue et bloque les appuis répétés. */
  loading?: boolean;
};

/** Bouton principal des maquettes : fond orange, hauteur 52, entièrement arrondi. */
export function PrimaryButton({
  label,
  loading = false,
  disabled,
  ...pressableProps
}: PrimaryButtonProps) {
  const { colorScheme } = useThemePreference();
  const isDisabled = loading || disabled === true;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      className={`h-cta items-center justify-center rounded-full bg-accent px-6 active:opacity-80 ${
        isDisabled ? 'opacity-60' : ''
      }`}
      {...pressableProps}
    >
      {loading ? (
        <ActivityIndicator color={palette[colorScheme].onAccent} />
      ) : (
        <Text className="font-sans-bold text-cta text-on-accent">{label}</Text>
      )}
    </Pressable>
  );
}
