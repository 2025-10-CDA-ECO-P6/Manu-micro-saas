import { Text, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { Screen } from '@/components/screen';
import { SkeletonNotice } from '@/components/skeleton-notice';

/** Maquette « conversation-detail » (sans barre d'onglets). */
export function ConversationDetail({ id }: { id: string }) {
  return (
    <Screen>
      <View className="flex-row items-center gap-3 px-5">
        <BackButton />
        <Text className="font-sans-bold text-base text-foreground">Conversation {id}</Text>
      </View>
      <SkeletonNotice ticket="Chat de balade · Phase 3" />
    </Screen>
  );
}
