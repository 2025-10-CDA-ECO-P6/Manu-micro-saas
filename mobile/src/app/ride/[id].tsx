import { useLocalSearchParams } from 'expo-router';

import { RideDetail } from '@/screens/ride-detail';

export default function RideRoute() {
  // Générique `<{ id: string }>` : on indique à TypeScript la forme des paramètres de l'URL.
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RideDetail id={id} />;
}
