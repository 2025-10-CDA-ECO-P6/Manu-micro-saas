import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type Path } from 'react-hook-form';
import { View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { FormCheckbox } from '@/components/form-checkbox';
import { FormError, type FormErrorState } from '@/components/form-error';
import { FormTextField } from '@/components/form-text-field';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TextLink } from '@/components/text-link';
import { ROUTES } from '@/constants/routes';
import { toDisplayableError } from '@/lib/api-error';
import { useAuth } from '@/providers/auth-provider';
import { signUpSchema, type SignUpInput, type SignUpValues } from '@/validators/auth';

/** Inscription (pas de maquette : reprend les composants de la charte). */
export function SignUp() {
  const { signUp } = useAuth();
  const [formError, setFormError] = useState<FormErrorState | null>(null);

  const {
    control,
    handleSubmit,
    setError,
    setFocus,
    formState: { isSubmitting },
  } = useForm<SignUpInput, unknown, SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      prenom: '',
      nom: '',
      email: '',
      password: '',
      majeurConfirme: false,
      cguAcceptees: false,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await signUp(values);
    } catch (error) {
      const { code, message, fieldErrors } = toDisplayableError(error);

      // Email déjà pris : l'erreur s'affiche sous le champ concerné.
      if (code === 'CONFLICT') {
        setError('email', { message });
        return;
      }

      // Erreurs de validation de l'API, champ par champ (le nom du champ vient de l'API).
      const entries = Object.entries(fieldErrors);
      for (const [field, fieldMessage] of entries) {
        setError(field as Path<SignUpInput>, { message: fieldMessage });
      }
      if (entries.length === 0) setFormError((prev) => ({ id: (prev?.id ?? 0) + 1, message }));
    }
  });

  return (
    <Screen>
      <View className="px-6">
        <BackButton variant="plain" />
      </View>
      <ScreenHeader title="Inscription" subtitle="Rejoins la communauté des riders" />
      <View className="gap-4 px-6">
        <FormError error={formError} />
        <View className="flex-row gap-4">
          <View className="flex-1">
            <FormTextField
              control={control}
              name="prenom"
              label="Prénom"
              placeholder="Camille"
              autoComplete="given-name"
              textContentType="givenName"
              returnKeyType="next"
              onSubmitEditing={() => setFocus('nom')}
            />
          </View>
          <View className="flex-1">
            <FormTextField
              control={control}
              name="nom"
              label="Nom"
              placeholder="Martin"
              autoComplete="family-name"
              textContentType="familyName"
              returnKeyType="next"
              onSubmitEditing={() => setFocus('email')}
            />
          </View>
        </View>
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
          placeholder="8 caractères minimum"
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
        />
        <FormCheckbox
          control={control}
          name="majeurConfirme"
          label="Je confirme avoir 18 ans ou plus"
        />
        <FormCheckbox
          control={control}
          name="cguAcceptees"
          label="J’accepte les conditions d’utilisation"
        />
      </View>
      <View className="items-center gap-4 px-6">
        <View className="self-stretch">
          <PrimaryButton
            label="Créer mon compte"
            loading={isSubmitting}
            onPress={() => onSubmit()}
          />
        </View>
        <TextLink href={ROUTES.signIn} label="Déjà un compte ? Connecte-toi" />
      </View>
    </Screen>
  );
}
