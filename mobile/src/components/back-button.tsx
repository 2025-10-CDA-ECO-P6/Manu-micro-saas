import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable } from 'react-native';

/**
 * Bouton retour des maquettes (ride-detail, conversation-detail) :
 * rond de 34, voile #17171B à 90 %, flèche blanche de 18. Identique en clair et en sombre,
 * car il est souvent posé sur une photo.
 */
export function BackButton() {
  return (
    <Pressable
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel="Retour"
      hitSlop={8}
      className="h-[34px] w-[34px] items-center justify-center rounded-full bg-[#17171B]/90"
    >
      {/* Trait de 2 à la taille 18 (Lucide dessine sur une grille de 24). */}
      <ArrowLeft size={18} color="#FFFFFF" strokeWidth={(2 * 24) / 18} />
    </Pressable>
  );
}
