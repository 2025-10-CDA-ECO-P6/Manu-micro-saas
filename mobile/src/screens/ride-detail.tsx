import { Text, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { Screen } from '@/components/screen';
import { SkeletonNotice } from '@/components/skeleton-notice';

/** Maquette « ride-detail » (sans barre d'onglets). */
export function RideDetail({ id }: { id: string }) {
  return (
    <Screen>
      <View className="gap-4 px-5">
        <BackButton />
        <Text className="font-display text-display text-foreground">Balade {id}</Text>
      </View>
      <SkeletonNotice ticket="Détail d’une balade · Phase 2" />
    </Screen>
  );
}
