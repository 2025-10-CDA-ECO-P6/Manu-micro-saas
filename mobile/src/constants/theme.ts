/**
 * Couleurs des maquettes en valeurs brutes, pour les endroits où une classe NativeWind
 * ne peut pas être utilisée : thème de la navigation, couleur d'une icône, barre d'état…
 * Pour styler un composant, préférer les classes (`bg-background`, `text-foreground`…).
 * Source : maquettes Figma, voir docs/charte_graphique.md.
 */

// `as const` : TypeScript garde les valeurs exactes en lecture seule
// (le type de ACCENT est '#F29C38', pas simplement string).
export const ACCENT = '#F29C38' as const;
export const ACCENT_DEEP = '#D97D3A' as const;

export const palette = {
  light: {
    background: '#F8F5F0',
    surface: '#F0EBE5',
    bar: '#FFFDFA',
    line: '#DDD5CC',
    foreground: '#25211E',
    foregroundSecondary: '#625B54',
    foregroundMuted: '#777067',
    accentText: '#A95416',
    onAccent: '#25211E',
    danger: '#D8371A',
  },
  dark: {
    background: '#0E0E10',
    surface: '#1F1F24',
    bar: '#17171B',
    line: '#33333B',
    foreground: '#FFFFFF',
    foregroundSecondary: '#AFA9A6',
    foregroundMuted: '#726D6A',
    accentText: '#F29C38',
    onAccent: '#0E0E10',
    danger: '#FF4522',
  },
} as const;

// Type « union » : une variable de ce type ne peut valoir que 'light' ou 'dark'.
// `keyof typeof palette` le déduit automatiquement des clés de l'objet ci-dessus.
export type ColorScheme = keyof typeof palette;
