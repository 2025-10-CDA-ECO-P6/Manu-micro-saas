import { View } from 'react-native';

import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SkeletonNotice } from '@/components/skeleton-notice';
import { TextLink } from '@/components/text-link';
import { ROUTES } from '@/constants/routes';

/** Maquette « messages-list ». */
export function MessagesList() {
  return (
    <Screen>
      <ScreenHeader title="Messages" subtitle="Tes conversations de balade" />
      <SkeletonNotice ticket="Liste des conversations · Phase 3" />
      <View className="px-6">
        <TextLink href={ROUTES.conversation('demo')} label="Ouvrir une conversation (test)" />
      </View>
    </Screen>
  );
}
