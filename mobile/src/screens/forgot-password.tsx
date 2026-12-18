import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SkeletonNotice } from '@/components/skeleton-notice';

/** Mot de passe oublié (pas de maquette). */
export function ForgotPassword() {
  return (
    <Screen>
      <ScreenHeader title="Mot de passe oublié" subtitle="On t’envoie un lien par e-mail" />
      <SkeletonNotice ticket="Réinitialisation du mot de passe" />
    </Screen>
  );
}
