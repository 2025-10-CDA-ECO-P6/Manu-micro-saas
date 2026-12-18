# Kruse — application mobile

Application iOS en **TypeScript** : React Native 0.88, Expo SDK 58, Expo Router, NativeWind 4.

## Prérequis

| Outil                             | Version                          | Pourquoi                                    |
| --------------------------------- | -------------------------------- | ------------------------------------------- |
| Node.js                           | 24 LTS (`nvm use` à la racine)   | Outils Expo et Metro                        |
| Expo Go (App Store, sur l'iPhone) | compatible SDK 58                | Lancer l'app au quotidien                   |
| Xcode                             | 26.x                             | Simulateur et build sur iPhone              |
| CocoaPods                         | 1.15+ (`brew install cocoapods`) | Dépendances natives iOS lors du build Xcode |

L'iPhone et le Mac doivent être sur le **même réseau Wi-Fi**.

## Lancer l'app (au quotidien)

```bash
# À la racine du dépôt, une seule fois : installe server/ et mobile/
npm install

# Démarre Metro (le serveur de développement)
npm run dev:mobile          # ou, depuis mobile/ : npm start
```

- **Sur l'iPhone** : ouvrir l'appareil photo, scanner le QR code affiché dans le terminal → l'app s'ouvre dans Expo Go.
- **Sur le simulateur** : appuyer sur `i` dans le terminal.
- Chaque modification de fichier s'affiche instantanément (Fast Refresh).

### Connexion à l'API

L'app appelle l'API Kruse (`server/`), qui doit tourner (`npm run dev:server` à la racine, avec Docker démarré).

- **Simulateur** : rien à configurer, l'app vise `http://localhost:3000`.
- **iPhone** : copier `mobile/.env.example` en `mobile/.env` et y mettre l'IP locale du Mac (`ipconfig getifaddr en0`), par exemple `EXPO_PUBLIC_API_URL=http://192.168.1.20:3000`. Relancer Metro après chaque modification du `.env`.

## Vérifier le code

```bash
npm run typecheck           # TypeScript (tsc --noEmit)
npm run lint                # ESLint (règles Expo)
```

Les deux tournent aussi dans la CI GitHub et avant chaque commit (lint-staged).

## Build natif sur l'iPhone (validation)

Nécessaire pour valider l'app « réelle », et dès qu'une bibliothèque native absente d'Expo Go est ajoutée.

```bash
npm run prebuild:ios        # génère mobile/ios/ depuis app.json (non versionné)
npm run run:ios             # compile avec Xcode et installe sur l'iPhone branché en USB
```

Première fois : ouvrir `mobile/ios/Kruse.xcworkspace` dans Xcode → cible **Kruse** → **Signing & Capabilities** → choisir ton équipe (Apple ID personnel). Sur l'iPhone : **Réglages → Général → VPN et gestion de l'appareil** → faire confiance au développeur.

> Avec un Apple ID gratuit, l'app installée **expire au bout de 7 jours** : relancer `npm run run:ios` pour la réinstaller.

Le dossier `ios/` est **généré** (CNG) : ne jamais le modifier à la main, tout se configure dans `app.json`.

## Organisation du code

```
mobile/
├── app.json              # nom, bundle id (fr.numazer.kruse), schéma kruse://, permissions iOS
├── tailwind.config.js    # tokens de la charte → classes NativeWind
└── src/
    ├── app/              # routes Expo Router UNIQUEMENT (fichiers courts qui affichent un écran de screens/)
    │   ├── _layout.tsx   #   racine : polices, thème, auth, Stack.Protected (public / connecté)
    │   ├── (public)/     #   onboarding, sign-in, sign-up, forgot-password
    │   ├── (tabs)/       #   5 onglets + notifications (barre d'onglets sans onglet actif)
    │   ├── ride/[id].tsx #   détail d'une balade (sans barre d'onglets)
    │   └── conversation/[id].tsx
    ├── screens/          # corps des écrans, nommés comme les maquettes Figma (home-feed, create-ride…)
    ├── components/       # composants réutilisables (bouton principal, en-tête d'écran, bouton retour…)
    ├── config/           # variables d'environnement (URL de l'API)
    ├── constants/        # routes (routes.ts) et couleurs brutes (theme.ts)
    ├── lib/              # client HTTP Axios (refresh automatique), stockage des jetons, erreurs
    ├── providers/        # contextes globaux : thème, authentification (session, connexion, déconnexion)
    ├── services/         # appels à l'API par domaine (auth-api.ts)
    ├── types/            # types des réponses de l'API
    ├── validators/       # schémas Zod des formulaires
    └── global.css        # variables de couleurs clair / sombre
```

Les dossiers entre parenthèses sont des **groupes** : ils organisent les fichiers sans apparaître dans l'URL (`(tabs)/map.tsx` → `/map`). Pour naviguer, toujours passer par `ROUTES` (`src/constants/routes.ts`), jamais par une chaîne écrite à la main.

Les types des routes (`.expo/types/`) sont générés au lancement de `npm run start`. Si TypeScript refuse un chemin qui existe pourtant, relancer Metro une fois pour les régénérer.

### Authentification

- **Jetons** : dans SecureStore (Keychain iOS, chiffré), jamais dans AsyncStorage. Copie en mémoire pour ne pas relire le Keychain à chaque requête.
- **Lancement** : la session est relue sous l'écran de démarrage, puis l'utilisateur est mis à jour via `/auth/me`. Hors ligne, la session est conservée.
- **Jeton d'accès expiré (401)** : l'intercepteur Axios appelle `/auth/refresh` puis rejoue la requête. Les requêtes en échec au même moment attendent le même refresh (l'API fait tourner les refresh tokens : deux refresh avec le même jeton révoqueraient toutes les sessions).
- **Refresh impossible** : la session est vidée et la navigation revient aux écrans publics.

Charte et classes disponibles : [docs/charte_graphique.md](../docs/charte_graphique.md). Aide-mémoire TypeScript : [docs/typescript_kruse.md](../docs/typescript_kruse.md).
