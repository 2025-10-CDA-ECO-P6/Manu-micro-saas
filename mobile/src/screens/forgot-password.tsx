import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Text, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { FormTextField } from '@/components/form-text-field';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
  type ForgotPasswordValues,
} from '@/validators/auth';

/**
 * Mot de passe oublié. L'API de réinitialisation arrive avec KS-25 :
 * en attendant, la réponse est simulée.
 */
export function ForgotPassword() {
  const [sent, setSent] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ForgotPasswordInput, unknown, ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async () => {
    // TODO KS-25 : appeler POST /auth/forgot-password.
    await new Promise((resolve) => setTimeout(resolve, 600));
    setSent(true);
  });

  return (
    <Screen>
      <View className="px-6">
        <BackButton variant="plain" />
      </View>
      <ScreenHeader title="Mot de passe oublié" subtitle="On t’envoie un lien par e-mail" />
      <View className="gap-4 px-6">
        {sent ? (
          // Même message que l'email existe ou non : on ne révèle pas quels comptes existent.
          <View
            accessibilityRole="alert"
            className="rounded-card border border-line bg-surface p-4"
          >
            <Text className="font-sans text-sm text-foreground">
              Si un compte existe avec cet email, tu vas recevoir un lien pour choisir un nouveau
              mot de passe.
            </Text>
          </View>
        ) : (
          <>
            <FormTextField
              control={control}
              name="email"
              label="Email"
              placeholder="toi@exemple.fr"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="send"
              onSubmitEditing={() => onSubmit()}
            />
            <PrimaryButton
              label="Envoyer le lien"
              loading={isSubmitting}
              onPress={() => onSubmit()}
            />
          </>
        )}
      </View>
    </Screen>
  );
}
