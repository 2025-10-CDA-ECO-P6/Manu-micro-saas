import { Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SkeletonNotice } from '@/components/skeleton-notice';

/** Maquette « interactive-map ». */
export function InteractiveMap() {
  return (
    <Screen>
      <View className="px-6">
        <Text className="font-display text-xl text-foreground">Balades à proximité</Text>
      </View>
      <SkeletonNotice ticket="Carte MapKit et balades proches · Phase 2" />
    </Screen>
  );
}
