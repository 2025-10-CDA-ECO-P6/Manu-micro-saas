import { Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SkeletonNotice } from '@/components/skeleton-notice';
import { TextLink } from '@/components/text-link';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/providers/auth-provider';

/** Maquette « home-feed ». */
export function HomeFeed() {
  const { user } = useAuth();

  return (
    <Screen>
      <View className="gap-1 px-6">
        <Text className="font-sans text-sm text-foreground-muted">Bienvenue,</Text>
        <Text className="font-display text-h1 text-foreground">{user?.prenom ?? 'Rider'}</Text>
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
