import * as Haptics from 'expo-haptics';
import { CircleAlert } from 'lucide-react-native';
import { useEffect } from 'react';
import { Text } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { palette } from '@/constants/theme';
import { useThemePreference } from '@/providers/theme-provider';

/**
 * `id` change à chaque échec, même si le message est identique : c'est ce qui relance
 * l'animation quand l'utilisateur se trompe deux fois de suite.
 */
export interface FormErrorState {
  id: number;
  message: string;
}

/**
 * Erreur générale d'un formulaire (identifiants incorrects, serveur injoignable…).
 * Apparition : glisse depuis le haut. À chaque échec : secousse horizontale + vibration d'erreur,
 * le « non » d'iOS (comme un mauvais code de déverrouillage).
 */
export function FormError({ error }: { error: FormErrorState | null }) {
  const { colorScheme } = useThemePreference();
  // Réglage iOS « Réduire les animations » : on respecte le choix de l'utilisateur.
  const reduceMotion = useReducedMotion();
  // Valeur partagée : vit sur le fil d'interface, l'animation reste fluide même si JS est occupé.
  const offsetX = useSharedValue(0);

  useEffect(() => {
    if (!error) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    if (reduceMotion) return;

    // Aller-retour de plus en plus court, puis un ressort pour revenir au centre.
    offsetX.value = withSequence(
      withTiming(-10, { duration: 50 }),
      withTiming(10, { duration: 70 }),
      withTiming(-7, { duration: 70 }),
      withTiming(7, { duration: 70 }),
      withTiming(-3, { duration: 60 }),
      withSpring(0, { damping: 12, stiffness: 300 }),
    );
  }, [error?.id, reduceMotion, offsetX]); // eslint-disable-line react-hooks/exhaustive-deps -- on ne rejoue qu'au changement d'id

  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offsetX.value }] }));

  if (!error) return null;

  return (
    // Deux vues : l'extérieure gère l'apparition, l'intérieure la secousse. Sur une seule vue,
    // les deux animations se disputeraient la propriété `transform`.
    <Animated.View entering={FadeInDown.springify().damping(16)} exiting={FadeOut.duration(150)}>
      <Animated.View
        style={shakeStyle}
        accessibilityRole="alert"
        accessibilityLiveRegion="assertive"
        className="flex-row items-center gap-3 rounded-input border border-danger/40 bg-danger/10 px-4 py-3"
      >
        <CircleAlert size={18} strokeWidth={(2 * 24) / 18} color={palette[colorScheme].danger} />
        <Text className="flex-1 font-sans-semibold text-sm text-danger">{error.message}</Text>
      </Animated.View>
    </Animated.View>
  );
}
