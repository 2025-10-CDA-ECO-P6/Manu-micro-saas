/**
 * Tokens des maquettes Figma (docs/charte_graphique.md) exposés en classes Tailwind.
 * Les couleurs qui changent entre clair et sombre pointent vers des variables CSS
 * définies dans src/global.css : une seule classe (ex. `bg-background`) suffit pour les deux modes.
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  // 'class' : le mode est piloté par l'app (réglage Système / Clair / Sombre), pas seulement par iOS.
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'rgb(var(--background) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        bar: 'rgb(var(--bar) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        foreground: {
          DEFAULT: 'rgb(var(--text-primary) / <alpha-value>)',
          secondary: 'rgb(var(--text-secondary) / <alpha-value>)',
          muted: 'rgb(var(--text-muted) / <alpha-value>)',
        },
        accent: {
          // Identiques dans les deux modes.
          DEFAULT: '#F29C38', // fond des boutons principaux
          deep: '#D97D3A', // sélection (pastilles), contours des badges et avatars
          soft: 'rgba(217, 125, 58, 0.10)', // fond des badges
          // Change selon le mode : textes et icônes orange (labels, onglet actif, liens).
          text: 'rgb(var(--accent-text) / <alpha-value>)',
        },
        'on-accent': 'rgb(var(--on-accent) / <alpha-value>)',
        danger: 'rgb(var(--danger) / <alpha-value>)',
      },
      fontFamily: {
        // Une police par graisse : sur iOS/Android, chaque graisse est un fichier distinct,
        // `font-bold` seul ne suffit pas à charger Manrope Bold.
        display: ['Fraunces_400Regular'], // titres d'écran et de section
        'display-italic': ['Fraunces_400Regular_Italic'], // titres sur photo, onboarding
        sans: ['Manrope_400Regular'],
        'sans-medium': ['Manrope_500Medium'],
        'sans-semibold': ['Manrope_600SemiBold'],
        'sans-bold': ['Manrope_700Bold'],
      },
      fontSize: {
        // Tailles des maquettes absentes de l'échelle Tailwind (xs=12, sm=14, base=16, lg=18, xl=20, 2xl=24).
        tab: '10px', // libellés de la barre d'onglets
        caption: '11px', // badges, mentions légales
        label: '13px', // labels de formulaire, liens « Voir tout »
        cta: '15px', // texte des boutons principaux
        h2: '22px', // titre de section (Fraunces)
        h1: '28px', // titre d'écran (Fraunces)
        display: '32px',
        hero: '56px', // onboarding
      },
      borderRadius: {
        input: '12px', // champs de saisie
        card: '16px', // cards, bulles, zones d'upload
        'card-lg': '20px', // cards de balade
        hero: '24px', // card « balade du mois »
      },
      height: {
        cta: '52px',
      },
    },
  },
  plugins: [],
};
