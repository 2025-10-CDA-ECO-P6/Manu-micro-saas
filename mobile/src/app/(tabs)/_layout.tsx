import { Tabs } from 'expo-router/js-tabs';
import {
  CirclePlus,
  House,
  Map as MapIcon,
  MessageSquare,
  User,
  type LucideIcon,
} from 'lucide-react-native';
import { Text, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/theme';
import { useThemePreference } from '@/providers/theme-provider';

/**
 * Barre d'onglets des maquettes : 5 onglets, icônes Lucide 22 au trait de 2,
 * libellé Manrope 10 (Bold et orange si actif, Medium et gris sinon).
 * On utilise les onglets JS (et non les onglets natifs iOS) pour reproduire ce style exactement.
 */

const ICON_SIZE = 22;
// Lucide dessine sur une grille de 24 : pour obtenir un trait de 2 à la taille 22, on compense.
const ICON_STROKE = (2 * 24) / ICON_SIZE;

// Fabrique la prop `tabBarIcon` d'un onglet, pour ne pas répéter le même code 5 fois.
// `LucideIcon` : le type de n'importe quelle icône Lucide.
// `ColorValue` : le type de couleur de React Native, plus large que `string` (couleurs système…).
function icon(Icon: LucideIcon) {
  function TabBarIcon({ color }: { color: ColorValue }) {
    return <Icon color={color} size={ICON_SIZE} strokeWidth={ICON_STROKE} />;
  }
  return TabBarIcon;
}

export default function TabsLayout() {
  const { colorScheme } = useThemePreference();
  const colors = palette[colorScheme];
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accentText,
        tabBarInactiveTintColor: colors.foregroundMuted,
        tabBarStyle: {
          backgroundColor: colors.bar,
          borderTopColor: colors.line,
          borderTopWidth: 1,
          height: 64 + insets.bottom,
          paddingTop: 12,
          paddingHorizontal: 16,
        },
        tabBarLabel: ({ focused, color, children }) => (
          <Text
            style={{
              color,
              fontSize: 10,
              marginTop: 4,
              fontFamily: focused ? 'Manrope_700Bold' : 'Manrope_500Medium',
            }}
          >
            {children}
          </Text>
        ),
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Accueil', tabBarIcon: icon(House) }} />
      <Tabs.Screen name="map" options={{ title: 'Carte', tabBarIcon: icon(MapIcon) }} />
      <Tabs.Screen name="create" options={{ title: 'Créer', tabBarIcon: icon(CirclePlus) }} />
      <Tabs.Screen
        name="messages"
        options={{ title: 'Messages', tabBarIcon: icon(MessageSquare) }}
      />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: icon(User) }} />
      {/* Écran avec barre d'onglets mais sans bouton dédié (aucun onglet actif dans la maquette). */}
      <Tabs.Screen name="notifications" options={{ href: null }} />
    </Tabs>
  );
}
