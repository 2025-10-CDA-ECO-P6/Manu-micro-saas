import { Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SkeletonNotice } from '@/components/skeleton-notice';
import { TextLink } from '@/components/text-link';
import { ROUTES } from '@/constants/routes';

/** Maquette « home-feed ». */
export function HomeFeed() {
  return (
    <Screen>
      <View className="gap-1 px-6">
        <Text className="font-sans text-sm text-foreground-muted">Bienvenue,</Text>
        <Text className="font-display text-h1 text-foreground">Rider</Text>
      </View>
      <View className="flex-row items-center justify-between px-6">
        <Text className="font-display text-h2 text-foreground">Balades à venir</Text>
        <TextLink href={ROUTES.notifications} label="Notifications" />
      </View>
      <SkeletonNotice ticket="Fil des balades · Phase 2" />
      <View className="px-6">
        <TextLink href={ROUTES.ride('demo')} label="Ouvrir une balade (test)" />
      </View>
    </Screen>
  );
}
