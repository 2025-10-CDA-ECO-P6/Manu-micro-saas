import { Text, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SkeletonNotice } from '@/components/skeleton-notice';
import { ThemeSelector } from '@/components/theme-selector';
import { useAuth } from '@/providers/auth-provider';

/** Maquette « rider-profile ». Le réglage d'apparence (KS-26) y est accessible en attendant l'écran Réglages. */
export function RiderProfile() {
  const { signOut } = useAuth();

  return (
    <Screen>
      <ScreenHeader title="Mon profil" />
      <SkeletonNotice ticket="Profil rider · Phase 2" />
      <View className="gap-2 px-6">
        <Text className="font-sans-bold text-label text-foreground-secondary">Apparence</Text>
        <ThemeSelector />
      </View>
      <View className="px-6">
        <PrimaryButton label="Se déconnecter (simulé)" onPress={signOut} />
      </View>
    </Screen>
  );
}
