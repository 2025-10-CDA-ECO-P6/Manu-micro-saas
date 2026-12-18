import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SkeletonNotice } from '@/components/skeleton-notice';

/** Inscription (pas de maquette). Formulaire réel : KS-28. */
export function SignUp() {
  return (
    <Screen>
      <ScreenHeader title="Inscription" subtitle="Rejoins la communauté des riders" />
      <SkeletonNotice ticket="Formulaire d’inscription · KS-28" />
    </Screen>
  );
}
