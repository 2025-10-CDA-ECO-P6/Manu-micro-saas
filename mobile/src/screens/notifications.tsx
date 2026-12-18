import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SkeletonNotice } from '@/components/skeleton-notice';

/** Maquette « notifications » (affichée avec la barre d'onglets, aucun onglet actif). */
export function Notifications() {
  return (
    <Screen>
      <ScreenHeader title="Notifications" subtitle="Tes alertes récentes" />
      <SkeletonNotice ticket="Centre de notifications · Phase 3" />
    </Screen>
  );
}
