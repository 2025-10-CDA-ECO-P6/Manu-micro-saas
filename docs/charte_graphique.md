# MotoConnect — Charte graphique
**Licence Concepteur Développeur d'Application — 2025/2026**

---

## Principe général

> **Source de vérité : les maquettes Figma** (« MotoConnect POC — Wireframes »). Cette charte a été réalignée sur elles le 17/12/2026 (KS-26) : toutes les valeurs ci-dessous ont été relevées directement dans le fichier Figma (couleurs exactes, polices, tailles, rayons). En cas d'écart, ce sont les maquettes qui font foi.

MotoConnect supporte deux modes complets — sombre et clair — comme iOS natif. Par défaut l'app suit le réglage de l'iPhone ; l'utilisateur peut forcer l'un ou l'autre dans les réglages de l'app.

L'**orange ambré** est l'accent de l'app : fond des boutons principaux, onglet actif, labels de section, badges. Les textes orange sont plus foncés en mode clair (`#A95416`) pour rester lisibles sur fond crème.

---

## Palette de couleurs

### Tokens (sombre / clair)

| Token | Sombre | Clair | Usage |
|---|---|---|---|
| `background` | `#0E0E10` | `#F8F5F0` | Fond de tous les écrans |
| `surface` | `#1F1F24` | `#F0EBE5` | Cards, champs, bulles, pastilles non sélectionnées |
| `bar` | `#17171B` (95 %) | `#FFFDFA` | Barre d'onglets |
| `line` | `#33333B` | `#DDD5CC` | Bordures des cards et champs, séparateurs |
| `text-primary` | `#FFFFFF` | `#25211E` | Titres, corps principal |
| `text-secondary` | `#AFA9A6` | `#625B54` | Sous-titres, labels de formulaire, méta |
| `text-muted` | `#726D6A` | `#777067` | Placeholders, onglets inactifs, icônes inactives |
| `accent-text` | `#F29C38` | `#A95416` | Textes et icônes orange : labels de section, onglet actif, « Voir tout », distances |
| `on-accent` | `#0E0E10` | `#25211E` | Texte posé sur un fond orange (bouton, pastille sélectionnée) |
| `danger` | `#FF4522` | `#D8371A` | Erreurs, pastille de notification |

### Couleurs fixes (identiques dans les deux modes)

| Nom | Valeur | Usage |
|---|---|---|
| Accent | `#F29C38` | Fond du bouton principal |
| Accent profond | `#D97D3A` | Pastille sélectionnée, contour des badges et de l'avatar |
| Accent doux | `rgba(217,125,58,.10)` | Fond des badges |
| Voile sur photo | `#17171B` à 90 % | Boutons et badges posés sur une photo ou la carte |
| Dégradé photo | `transparent` → `rgba(0,0,0,.88)` à 90 % | Bas des photos de la « balade du mois », pour lire le titre blanc |

---

## Typographies

Deux familles Google Fonts, chargées par `expo-font` :

| Usage | Police | Taille |
|---|---|---|
| Onboarding (titre hero) | Fraunces Italic | 56 |
| Grand titre | Fraunces Regular | 32 |
| Titre d'écran (« Messages », « Créer une balade ») | Fraunces Regular | 28 |
| Titre sur photo (« Trans-Cévennes Sauvage ») | Fraunces Italic | 24 |
| Titre de section (« Balades à venir ») | Fraunces Regular | 20–22 |
| Titre de card | Manrope Bold | 16 |
| Texte de bouton | Manrope Bold | 15 |
| Corps, champs, sous-titres | Manrope Regular | 14 |
| Labels de formulaire, labels de section (MAJUSCULES) | Manrope Bold | 13 |
| Méta (date, distance) | Manrope Regular / SemiBold | 12 |
| Badges (MAJUSCULES), mentions | Manrope SemiBold / Regular | 11 |
| Libellés de la barre d'onglets | Manrope Medium (inactif) / Bold (actif) | 10 |

**Fraunces** — serif éditoriale, réservée aux titres. Elle donne le ton « magazine de balade » de l'app. Dans Figma elle utilise l'axe variable `WONK` ; les fichiers statiques de `@expo-google-fonts/fraunces` n'en disposent pas, la différence est minime (forme de quelques lettres).

**Manrope** — sans-serif pour tout le reste : lisible en petite taille, chiffres réguliers pour les distances et les heures.

---

## Espacements et rayons

| Élément | Valeur |
|---|---|
| Marge horizontale des écrans | 24 |
| Espace entre blocs d'un écran | 24 |
| Espace entre champs d'un formulaire | 16 (label → champ : 8) |
| Rayon des champs | 12 |
| Rayon des cards, bulles, zone d'upload | 16 |
| Rayon des cards de balade | 20 |
| Rayon de la card « balade du mois » | 24 |
| Boutons, pastilles, badges | entièrement arrondis (pilule) |
| Avatars | ronds |

---

## Composants

### Bouton principal
- Fond `accent` (#F29C38), texte `on-accent`, Manrope Bold 15
- Hauteur 52, entièrement arrondi, flèche → optionnelle après le texte

### Pastilles de choix (difficulté, filtres)
- Inactive : fond `surface`, bordure `line`, texte `text-secondary` Manrope SemiBold 13
- Sélectionnée : fond `accent-profond` (#D97D3A), texte `on-accent` Manrope Bold 13
- Padding 16 × 10, entièrement arrondies, largeur partagée à parts égales

### Badge
- Fond `accent-doux`, bordure `accent-profond`, texte `accent-text` Manrope SemiBold 11 en majuscules
- Padding 10 × 4, entièrement arrondi
- Sur une photo, le texte reste `#F29C38` dans les deux modes

### Champ de saisie
- Label au-dessus : Manrope Bold 13, `text-secondary`
- Fond `surface`, bordure `line`, rayon 12, padding 14
- Texte Manrope Regular 14 `text-primary`, placeholder `text-muted`
- Icône optionnelle à droite (16, orange)

### Zone d'upload photo
- Fond `surface`, bordure **pointillée** `line`, rayon 16, padding 24
- Icône image orange, « Ajouter une photo » (SemiBold 14), contraintes en Regular 11 `text-muted`

### Card « balade du mois » (pleine largeur)
- Hauteur 220, rayon 24, padding 20, photo plein cadre + dégradé noir en bas
- Badge en haut, titre Fraunces Italic 24 blanc et méta (date, distance, icônes orange) en bas

### Card de balade (carrousel)
- Largeur 260, fond `surface`, bordure `line`, rayon 20
- Photo 130 de haut, puis padding 16 : titre Manrope Bold 16, ligne méta (date à gauche, distance `accent-text` et participants à droite)

### Barre d'onglets
- 5 onglets : **Accueil, Carte, Créer, Messages, Profil**
- Fond `bar`, bordure haute `line`, padding 16 × 12, icônes 22 (trait, style Lucide)
- Actif : icône et libellé `accent-text`, libellé Bold 10 ; inactif : `text-muted`, Medium 10

### Avatar
- Rond, contour 1 px `accent-profond` pour l'utilisateur connecté, fond de repli `surface`

### En-tête d'écran
- Titre Fraunces 28 `text-primary`, sous-titre Manrope Regular 14 `text-secondary`, 4 d'écart

---

## Implémentation NativeWind

> Mise en place dans KS-26. Fichiers : `mobile/tailwind.config.js`, `mobile/src/global.css`, `mobile/src/constants/theme.ts`.

### Principe : une classe pour les deux modes

Les couleurs qui changent entre clair et sombre sont des **variables CSS** déclarées dans `src/global.css` (`:root` pour le clair, `.dark:root` pour le sombre). `tailwind.config.js` expose ces variables sous forme de classes. Une seule classe suffit donc : `bg-background` est `#F8F5F0` en clair et `#0E0E10` en sombre, sans écrire `dark:` à chaque fois.

### Correspondance tokens → classes

| Token | Classe NativeWind | Exemple |
|---|---|---|
| `background` | `background` | `bg-background` |
| `surface` | `surface` | `bg-surface` |
| `bar` | `bar` | `bg-bar` |
| `line` | `line` | `border border-line` |
| `text-primary` | `foreground` | `text-foreground` |
| `text-secondary` | `foreground-secondary` | `text-foreground-secondary` |
| `text-muted` | `foreground-muted` | `text-foreground-muted` |
| `accent-text` | `accent-text` | `text-accent-text` |
| `on-accent` | `on-accent` | `text-on-accent` |
| `danger` | `danger` | `text-danger` |
| Accent | `accent` | `bg-accent` |
| Accent profond | `accent-deep` | `bg-accent-deep`, `border-accent-deep` |
| Accent doux | `accent-soft` | `bg-accent-soft` |

### Typographies

Sur iOS et Android, chaque graisse est un fichier de police distinct : `font-bold` seul ne charge pas Manrope Bold. On utilise donc une classe par graisse.

| Police | Classe |
|---|---|
| Fraunces Regular | `font-display` |
| Fraunces Italic | `font-display-italic` |
| Manrope Regular / Medium / SemiBold / Bold | `font-sans` / `font-sans-medium` / `font-sans-semibold` / `font-sans-bold` |

| Taille | Classe |
|---|---|
| 10 · 11 · 13 · 15 | `text-tab` · `text-caption` · `text-label` · `text-cta` |
| 12 · 14 · 16 · 18 · 20 · 24 | classes Tailwind standard `text-xs` · `text-sm` · `text-base` · `text-lg` · `text-xl` · `text-2xl` |
| 22 · 28 · 32 · 56 | `text-h2` · `text-h1` · `text-display` · `text-hero` |

### Rayons et hauteurs

| Élément | Classe |
|---|---|
| Champ (12) | `rounded-input` |
| Card, bulle (16) | `rounded-card` |
| Card de balade (20) | `rounded-card-lg` |
| Card « balade du mois » (24) | `rounded-hero` |
| Bouton, pastille, badge, avatar | `rounded-full` |
| Hauteur du bouton principal (52) | `h-cta` |

### Mode clair / sombre

- Par défaut, l'app suit le réglage de l'iPhone (**Système**). L'utilisateur peut forcer **Clair** ou **Sombre** ; son choix est mémorisé (AsyncStorage).
- Dans un composant : `useThemePreference()` (`src/providers/theme-provider.tsx`) donne la préférence et le mode réellement affiché.
- Pour les endroits où une classe n'est pas utilisable (thème de la navigation, couleur d'une icône, `placeholderTextColor`), les valeurs brutes sont dans `src/constants/theme.ts` (`palette.light`, `palette.dark`, `ACCENT`, `ACCENT_DEEP`).

```tsx
<View className="flex-1 gap-6 bg-background px-6">
  <Text className="font-display text-h1 text-foreground">Créer une balade</Text>
  <Pressable className="h-cta items-center justify-center rounded-full bg-accent">
    <Text className="font-sans-bold text-cta text-on-accent">Publier la balade</Text>
  </Pressable>
</View>
```

---

## Wireframes de référence

Fichier Figma **MotoConnect POC — Wireframes** (lien dans le ticket KS-14) : 9 écrans, chacun en version sombre et claire.

`onboarding-splash`, `home-feed`, `interactive-map`, `ride-detail`, `create-ride`, `rider-profile`, `messages-list`, `conversation-detail`, `notifications`.

Les écrans de **connexion** et d'**inscription** n'ont pas de maquette : ils reprennent les composants ci-dessus (en-tête d'écran, champs, bouton principal) sur le fond de l'onboarding.

---