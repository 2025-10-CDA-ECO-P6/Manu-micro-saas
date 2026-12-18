import { Text, View } from 'react-native';

/** Encadré provisoire des écrans squelettes : indique le ticket qui construira l'écran. */
export function SkeletonNotice({ ticket }: { ticket: string }) {
  return (
    <View className="mx-6 items-center gap-1 rounded-card border border-dashed border-line bg-surface p-6">
      <Text className="font-sans-semibold text-sm text-foreground">Écran à venir</Text>
      <Text className="font-sans text-caption text-foreground-muted">{ticket}</Text>
    </View>
  );
}
