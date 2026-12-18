# Difficultés rencontrées et solutions

Les problèmes concrets du développement et leur résolution. Ce sont de bons exemples pour l'oral : ils montrent la démarche de diagnostic, pas seulement le résultat.

> Les difficultés des tickets serveur (KS-20 à KS-24) sont à compléter à partir des PR #7 à #13.

---

## Mobile — socle et navigation (KS-26, KS-27)

| Problème | Diagnostic | Solution |
|---|---|---|
| `npm uninstall -w mobile` : « No workspaces found » | L'option `-w` attend le **nom** du paquet (`package.json`), pas le nom du dossier | `-w @kruse/mobile` |
| TypeScript refuse `color: string` sur les icônes de la barre d'onglets (TS2322) | La navigation fournit une couleur de type `ColorValue`, plus large que `string` | Typer avec `ColorValue` et `LucideIcon` ; le compilateur avait détecté l'incohérence avant l'exécution |
| TypeScript refuse `'/sign-in'` alors que l'écran existe | Les types des routes (`.expo/types`) dataient de l'ancienne arborescence | Relancer Metro, qui les régénère ; procédure ajoutée au README mobile |
| Après déconnexion, l'app ouvrait Connexion au lieu de l'onboarding | Sans indication, Expo Router choisit lui-même l'écran public affiché | `redirectTo` explicite sur chaque `Stack.Protected` |
| Classes NativeWind ignorées sur `<Link>` | NativeWind ne connaît pas ce composant | `Link asChild` : le lien transmet la navigation à un `Pressable` qui garde les styles |
| Les modifications n'apparaissaient pas dans le simulateur | Metro avait été lancé avec `CI=1`, qui désactive la surveillance des fichiers | Relancer Metro sans cette variable |
| Impossible de tester le thème sombre | La préférence « clair » était mémorisée dans le stockage d'Expo Go | Modifier temporairement la préférence pour le test, puis la restaurer |

## Mobile — authentification (KS-28)

| Problème | Diagnostic | Solution |
|---|---|---|
| Bloqué sur l'écran Inscription, pas de retour possible | L'en-tête natif est masqué ; seul le glissement depuis le bord, invisible, permettait de revenir | Bouton retour sur les écrans publics, en variante « simple » adaptée aux fonds unis ; retour à l'accueil si l'écran n'a pas d'historique (ouvert par un lien) |
| Avertissement Metro : `redirectTo` avec un lien est déprécié | La nouvelle version d'Expo Router attend le nom d'un écran du même layout | `redirectTo="(public)"` et `redirectTo="(tabs)"` |
| TS2322 sur `onPress={handleSubmit(...)}` | `handleSubmit` de React Hook Form attend un événement web, pas un événement React Native | Envelopper l'appel : `onPress={() => onSubmit()}` |
| Lint « Cannot access refs during render » | L'objet `field` de `useController` contient une ref ; la règle du compilateur React interdit de le lire pendant le rendu | Déstructurer `{ value, onChange, onBlur, ref }` |
| Avertissement Reanimated : `transform` écrasé | L'animation d'apparition et la secousse modifiaient la même propriété sur la même vue | Deux vues imbriquées : l'extérieure pour l'apparition, l'intérieure pour la secousse |
| Risque de révoquer toutes les sessions | Avec la rotation des refresh tokens, deux refresh simultanés seraient vus comme un vol | Une seule promesse de refresh partagée par toutes les requêtes en attente ; vérifié en rejouant un refresh token avec `curl` |
| Le QR code d'Expo ouvrait Doctolib sur l'iPhone | Doctolib s'est enregistré sur iOS pour les liens `exp://` | Ouvrir le projet depuis Expo Go (saisie de l'URL ou connexion au compte Expo) |
