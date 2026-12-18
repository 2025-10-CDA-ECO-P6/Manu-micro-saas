import { Stack } from 'expo-router';

/** Écrans accessibles sans être connecté. L'onboarding est le premier : c'est l'écran d'accueil. */
export default function PublicLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
