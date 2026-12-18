import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { ROUTES } from '@/constants/routes';

/** Maquette « onboarding-splash ». Squelette : la photo de fond et le texte complet arrivent avec KS-28. */
export function OnboardingSplash() {
  return (
    <SafeAreaView className="flex-1 justify-end gap-8 bg-background px-6 pb-6">
      <View className="gap-3">
        <Text className="font-display-italic text-hero text-foreground">Kruse</Text>
        <Text className="font-sans text-lg text-foreground">
          {'Roule ensemble,\nvis l’aventure.'}
        </Text>
      </View>
      <PrimaryButton label="Démarrer l’aventure" onPress={() => router.push(ROUTES.signIn)} />
    </SafeAreaView>
  );
}
