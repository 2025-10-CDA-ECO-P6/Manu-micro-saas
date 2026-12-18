import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SkeletonNotice } from '@/components/skeleton-notice';

/** Maquette « create-ride ». */
export function CreateRide() {
  return (
    <Screen>
      <ScreenHeader
        title="Créer une balade"
        subtitle="Propose une nouvelle sortie à la communauté"
      />
      <SkeletonNotice ticket="Formulaire de création · Phase 2" />
    </Screen>
  );
}
