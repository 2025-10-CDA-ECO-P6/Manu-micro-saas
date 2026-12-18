import { View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SkeletonNotice } from '@/components/skeleton-notice';
import { TextLink } from '@/components/text-link';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/providers/auth-provider';

/** Connexion (pas de maquette : reprend les composants de la charte). Formulaire réel : KS-28. */
export function SignIn() {
  const { signIn } = useAuth();

  return (
    <Screen>
      <ScreenHeader title="Connexion" subtitle="Content de te revoir sur la route" />
      <SkeletonNotice ticket="Formulaire de connexion · KS-28" />
      <View className="gap-4 px-6">
        {/* Simulation : bascule vers les écrans protégés sans appeler l'API. */}
        <PrimaryButton label="Se connecter (simulé)" onPress={signIn} />
        <TextLink href={ROUTES.signUp} label="Créer un compte" />
        <TextLink href={ROUTES.forgotPassword} label="Mot de passe oublié ?" />
      </View>
    </Screen>
  );
}
