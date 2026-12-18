# Décisions techniques

Chaque décision suit le même format : **contexte**, **options étudiées**, **décision**, **conséquences**. C'est la matière des questions « pourquoi avez-vous choisi… ? » du jury.

---

## D1 — Monorepo et Git Flow

- **Contexte** : une API et une application mobile, développées par une seule personne, qui partagent un contrat (les routes et leurs réponses).
- **Options** : deux dépôts séparés, ou un seul dépôt avec deux workspaces npm.
- **Décision** : un monorepo (`server/`, `mobile/`, `docs/`) avec Git Flow : `master` (versions livrées) ← `develop` (intégration) ← une branche par ticket.
- **Conséquences** : une seule CI, une seule installation (`npm install`), une PR peut toucher l'API et l'app ensemble. Chaque commit est relié à un ticket Jira.

## D2 — Pas de PostGIS pour le MVP

- **Contexte** : il faut trouver les balades proches d'un rider.
- **Options** : l'extension PostGIS, ou un calcul de distance en SQL (formule de haversine) avec `$queryRaw`.
- **Décision** : pas de PostGIS pour l'instant.
- **Conséquences** : image Docker standard, schéma Prisma plus simple. Suffisant pour le volume du MVP ; migration vers PostGIS possible si les performances l'exigent.

## D3 — Prisma 6 plutôt que 7

- **Contexte** : Prisma 7 réécrit la configuration et le client généré.
- **Décision** : rester sur Prisma 6.19, stable et largement documenté.
- **Conséquences** : moins de risques de blocage ; montée de version à prévoir après le MVP.

## D4 — Zod 4 pour la validation

- **Contexte** : toutes les entrées de l'API doivent être validées ; Zod 3 était concerné par une faille de sévérité haute (GHSA-mrhx-c7xc-m3w5).
- **Décision** : Zod 4, côté API (corps des requêtes, variables d'environnement) et côté mobile (formulaires).
- **Conséquences** : les mêmes règles des deux côtés. Côté mobile, la validation est un confort pour l'utilisateur ; c'est l'API qui fait foi.

## D5 — Schéma de données v2 orienté RGPD

- **Contexte** : la politique RGPD impose la minimisation des données.
- **Décision** : aucune position GPS de rider en base (la position ne fait que transiter en temps réel), dates de confirmation de majorité et d'acceptation des CGU plutôt qu'une date de naissance, suppression d'un compte en cascade avec anonymisation des messages.
- **Conséquences** : moins de données sensibles à protéger ; testé automatiquement (`npm run test:db`).

## D6 — Passage à TypeScript

- **Contexte** : le CDC prévoyait du JavaScript. Au moment de démarrer le mobile, Expo et React Native proposent TypeScript par défaut.
- **Options** : rester en JavaScript partout, passer le mobile seul en TypeScript, ou migrer aussi le serveur.
- **Décision** (17/12/2026) : mobile en TypeScript strict dès KS-26 ; serveur migré dans KS-80. Aucun nouveau code serveur n'est écrit avant cette migration, pour ne pas avoir à le convertir ensuite.
- **Conséquences** : des erreurs détectées avant l'exécution (routes inexistantes, types de couleurs, champs de formulaire). Courbe d'apprentissage accompagnée par [typescript_kruse.md](../typescript_kruse.md).

## D7 — Expo SDK 58 et Expo Router

- **Contexte** : application iOS en React Native, développée sur Mac, testée sur un iPhone personnel.
- **Décision** : Expo (SDK 58) avec Expo Go pour le quotidien et un build natif Xcode pour valider ; Expo Router pour la navigation par fichiers.
- **Conséquences** : rechargement instantané pendant le développement ; le dossier `ios/` est généré, jamais modifié à la main.

## D8 — Onglets « JS » plutôt que natifs

- **Contexte** : Expo propose une barre d'onglets native iOS (effet verre d'iOS 26), très peu personnalisable.
- **Décision** : onglets dessinés par React (`expo-router/js-tabs`).
- **Conséquences** : fidélité aux maquettes (police Manrope, orange de la charte, libellé en gras sur l'onglet actif, icônes Lucide), au prix de l'effet natif.

## D9 — NativeWind et tokens Figma

- **Contexte** : l'interface doit reproduire Figma en thème clair et sombre.
- **Décision** : NativeWind 4 (Tailwind pour React Native). Les valeurs relevées dans Figma deviennent des classes (`bg-surface`, `rounded-input`, `text-h1`…), avec des variables CSS qui changent selon le thème.
- **Conséquences** : aucune couleur écrite en dur dans les écrans ; changer une couleur de la charte se fait à un seul endroit.

## D10 — Session : JWT court + refresh token opaque avec rotation

- **Contexte** : l'app doit rester connectée longtemps sans garder un jeton puissant valable longtemps.
- **Décision** : jeton d'accès JWT de 15 minutes ; refresh token aléatoire, stocké haché, à usage unique (rotation). Rejouer un ancien refresh token révoque toutes les sessions du compte.
- **Conséquences** : un jeton volé ne sert que peu de temps, et un vol de refresh token est détecté. Côté mobile, il faut qu'un seul refresh soit lancé à la fois (voir D12).

## D11 — Jetons dans SecureStore

- **Options** : AsyncStorage (fichier en clair dans l'app) ou SecureStore (Keychain iOS, chiffré).
- **Décision** : SecureStore pour les jetons ; AsyncStorage seulement pour la préférence de thème, non sensible.
- **Conséquences** : lecture asynchrone et plus lente, compensée par une copie en mémoire pendant que l'app tourne.

## D12 — Un seul refresh partagé dans le client HTTP

- **Contexte** : si plusieurs requêtes reçoivent un 401 en même temps, chacune pourrait lancer un refresh. Avec la rotation (D10), le deuxième refresh utiliserait un jeton déjà consommé et l'API révoquerait toutes les sessions.
- **Décision** : l'intercepteur Axios garde la promesse du refresh en cours ; les requêtes suivantes attendent cette même promesse, puis sont rejouées avec le nouveau jeton.
- **Conséquences** : comportement conforme à la séquence 01 du dossier de conception. Une simple coupure réseau ne déconnecte pas l'utilisateur ; seul un refus de l'API (401 / 403) le fait.

## D13 — Navigation pilotée par l'état d'authentification

- **Décision** : `Stack.Protected` d'Expo Router. Les écrans connectés n'existent que si `isSignedIn` est vrai ; après connexion ou déconnexion, la navigation bascule d'elle-même, sans redirection écrite à la main.
- **Conséquences** : impossible d'afficher un écran protégé sans session. La vraie protection des données reste l'API (middleware `authenticate`).
