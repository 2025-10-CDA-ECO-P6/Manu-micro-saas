import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { ROUTES } from '@/constants/routes';
import { palette } from '@/constants/theme';
import { useThemePreference } from '@/providers/theme-provider';

interface BackButtonProps {
  /**
   * 'overlay' (maquettes ride-detail, conversation-detail) : rond de 34, voile #17171B à 90 %,
   * flèche blanche, lisible sur une photo. 'plain' : flèche seule, couleur du texte, pour les fonds unis.
   */
  variant?: 'overlay' | 'plain';
}

export function BackButton({ variant = 'overlay' }: BackButtonProps) {
  const { colorScheme } = useThemePreference();

  // Ouvert par un lien direct, l'écran n'a pas d'historique : on repart alors de l'accueil
  // (les gardes renvoient vers l'onboarding si l'utilisateur n'est pas connecté).
  const goBack = () => (router.canGoBack() ? router.back() : router.replace(ROUTES.home));

  const isOverlay = variant === 'overlay';
  const size = isOverlay ? 18 : 22;

  return (
    <Pressable
      onPress={goBack}
      accessibilityRole="button"
      accessibilityLabel="Retour"
      hitSlop={8}
      className={
        isOverlay
          ? 'h-[34px] w-[34px] items-center justify-center rounded-full bg-[#17171B]/90'
          : 'h-[34px] w-[34px] justify-center'
      }
    >
      {/* Trait de 2 réels (Lucide dessine sur une grille de 24). */}
      <ArrowLeft
        size={size}
        color={isOverlay ? '#FFFFFF' : palette[colorScheme].foreground}
        strokeWidth={(2 * 24) / size}
      />
    </Pressable>
  );
}
