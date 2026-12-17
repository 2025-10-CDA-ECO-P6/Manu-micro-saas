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
    ├── app/              # routes Expo Router UNIQUEMENT (1 fichier = 1 écran)
    ├── components/       # composants réutilisables
    ├── constants/        # valeurs brutes de la charte (couleurs…)
    ├── providers/        # contextes globaux (thème, puis authentification)
    └── global.css        # variables de couleurs clair / sombre
```

Charte et classes disponibles : [docs/charte_graphique.md](../docs/charte_graphique.md). Aide-mémoire TypeScript : [docs/typescript_kruse.md](../docs/typescript_kruse.md).
