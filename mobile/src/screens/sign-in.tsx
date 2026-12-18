import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { FormError, type FormErrorState } from '@/components/form-error';
import { FormTextField } from '@/components/form-text-field';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TextLink } from '@/components/text-link';
import { ROUTES } from '@/constants/routes';
import { toDisplayableError } from '@/lib/api-error';
import { useAuth } from '@/providers/auth-provider';
import { signInSchema, type SignInInput, type SignInValues } from '@/validators/auth';

/** Connexion (pas de maquette : reprend les composants de la charte). */
export function SignIn() {
  const { signIn } = useAuth();
  const [formError, setFormError] = useState<FormErrorState | null>(null);

  // useForm<valeurs saisies, contexte, valeurs validées> : Zod transforme l'email (minuscules, sans espaces).
  const {
    control,
    handleSubmit,
    setError,
    setFocus,
    formState: { isSubmitting },
  } = useForm<SignInInput, unknown, SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  // handleSubmit n'appelle notre fonction que si le formulaire est valide.
  const onSubmit = handleSubmit(async (values) => {
    try {
      // Pas de navigation ici : le passage à « connecté » bascule les écrans (Stack.Protected).
      await signIn(values);
    } catch (error) {
      const { code, message } = toDisplayableError(error);
      // Identifiants incorrects : les deux champs passent en rouge, sans message sous chacun
      // (on ne dit pas lequel est faux : ça aiderait à deviner quels emails ont un compte).
      if (code === 'INVALID_CREDENTIALS') {
        setError('email', { type: 'server', message: '' });
        setError('password', { type: 'server', message: '' });
      }
      // `prev` : l'état précédent. L'id augmente à chaque échec pour relancer l'animation.
      setFormError((prev) => ({ id: (prev?.id ?? 0) + 1, message }));
    }
  });

  return (
    <Screen>
      <View className="px-6">
        <BackButton variant="plain" />
      </View>
      <ScreenHeader title="Connexion" subtitle="Content de te revoir sur la route" />
      <View className="gap-4 px-6">
        <FormError error={formError} />
        <FormTextField
          control={control}
          name="email"
          label="Email"
          placeholder="toi@exemple.fr"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          onSubmitEditing={() => setFocus('password')}
        />
        <FormTextField
          control={control}
          name="password"
          label="Mot de passe"
          placeholder="Ton mot de passe"
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={() => onSubmit()}
        />
        <View className="items-end">
          <TextLink href={ROUTES.forgotPassword} label="Mot de passe oublié ?" />
        </View>
      </View>
      <View className="items-center gap-4 px-6">
        <View className="self-stretch">
          <PrimaryButton label="Se connecter" loading={isSubmitting} onPress={() => onSubmit()} />
        </View>
        <TextLink href={ROUTES.signUp} label="Pas encore de compte ? Inscris-toi" />
      </View>
    </Screen>
  );
}
