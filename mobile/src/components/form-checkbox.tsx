import { Check } from 'lucide-react-native';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';
import { Pressable, Text, View } from 'react-native';

import { palette } from '@/constants/theme';
import { useThemePreference } from '@/providers/theme-provider';

interface FormCheckboxProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
}

/** Case à cocher (majorité, conditions d'utilisation). Cochée : fond orange, coche foncée. */
export function FormCheckbox<T extends FieldValues>({
  control,
  name,
  label,
}: FormCheckboxProps<T>) {
  const { field, fieldState } = useController({ control, name });
  const { colorScheme } = useThemePreference();
  const checked = field.value === true;
  const error = fieldState.error?.message;

  return (
    <View className="gap-1">
      <Pressable
        onPress={() => field.onChange(!checked)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        hitSlop={6}
        className="flex-row items-center gap-3"
      >
        <View
          className={`h-[22px] w-[22px] items-center justify-center rounded-md border ${
            checked
              ? 'border-accent bg-accent'
              : error
                ? 'border-danger bg-surface'
                : 'border-line bg-surface'
          }`}
        >
          {checked ? (
            <Check size={14} strokeWidth={3} color={palette[colorScheme].onAccent} />
          ) : null}
        </View>
        <Text className="flex-1 font-sans text-sm text-foreground">{label}</Text>
      </Pressable>
      {error ? <Text className="font-sans text-caption text-danger">{error}</Text> : null}
    </View>
  );
}
