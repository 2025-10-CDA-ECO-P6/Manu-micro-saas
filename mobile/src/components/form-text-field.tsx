import { useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';
import { Text, TextInput, View, type TextInputProps } from 'react-native';

import { palette } from '@/constants/theme';
import { useThemePreference } from '@/providers/theme-provider';

/**
 * Générique `<T extends FieldValues>` : le composant s'adapte à n'importe quel formulaire.
 * `name: Path<T>` n'accepte que les noms de champs de CE formulaire : écrire `name="emial"`
 * est une erreur de compilation.
 */
type FormTextFieldProps<T extends FieldValues> = Omit<TextInputProps, 'value' | 'onChangeText'> & {
  control: Control<T>;
  name: Path<T>;
  label: string;
};

/** Champ de saisie de la charte : label Bold 13, fond surface, bordure line, rayon 12. */
export function FormTextField<T extends FieldValues>({
  control,
  name,
  label,
  ...inputProps
}: FormTextFieldProps<T>) {
  // useController relie le champ à React Hook Form : valeur, changement, erreur de validation.
  const {
    field: { value, onChange, onBlur, ref },
    fieldState,
  } = useController({ control, name });
  const { colorScheme } = useThemePreference();
  const [focused, setFocused] = useState(false);
  const error = fieldState.error?.message;

  const borderClass = fieldState.invalid
    ? 'border-danger'
    : focused
      ? 'border-accent'
      : 'border-line';

  return (
    <View className="gap-2">
      <Text className="font-sans-bold text-label text-foreground-secondary">{label}</Text>
      <TextInput
        value={value ?? ''}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          onBlur();
        }}
        ref={ref}
        placeholderTextColor={palette[colorScheme].foregroundMuted}
        accessibilityLabel={label}
        className={`rounded-input border bg-surface p-[14px] font-sans text-sm text-foreground ${borderClass}`}
        {...inputProps}
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" className="font-sans text-caption text-danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
