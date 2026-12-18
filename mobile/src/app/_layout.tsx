import '@/global.css';

import { Fraunces_400Regular, Fraunces_400Regular_Italic } from '@expo-google-fonts/fraunces';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { ROUTES } from '@/constants/routes';
import { AuthProvider, useAuth } from '@/providers/auth-provider';
import { ThemeProvider, useThemePreference } from '@/providers/theme-provider';

// Garde l'écran de démarrage affiché tant que les polices ne sont pas chargées.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Fraunces_400Regular,
    Fraunces_400Regular_Italic,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <ThemeProvider>
      <AuthProvider>
        <ThemedStatusBar />
        <RootNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}

/**
 * Navigation racine. `Stack.Protected` n'affiche un groupe d'écrans que si `guard` est vrai :
 * connecté → onglets et écrans empilés ; déconnecté → écrans publics.
 * `redirectTo` : où aller si on tente d'ouvrir un écran interdit (ou si l'état change pendant qu'il est affiché).
 */
function RootNavigator() {
  const { isSignedIn } = useAuth();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={isSignedIn} redirectTo={ROUTES.onboarding}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="ride/[id]" />
        <Stack.Screen name="conversation/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn} redirectTo={ROUTES.home}>
        <Stack.Screen name="(public)" />
      </Stack.Protected>
    </Stack>
  );
}

// Texte de la barre d'état (heure, batterie) clair sur fond sombre et inversement.
function ThemedStatusBar() {
  const { colorScheme } = useThemePreference();
  return <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />;
}
