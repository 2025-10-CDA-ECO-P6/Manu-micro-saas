# Journal de bord

Chronologie du projet, reconstituée à partir de l'historique Git, des Pull Requests et des tickets Jira. Chaque entrée indique **ce qui a été fait**, **pourquoi**, et **où le retrouver**.

> Dernière mise à jour : 18/12/2026 (PR #16, KS-28).

---

## Phase 0 — Conception (mai à novembre 2026)

Avant la première ligne de code : expression du besoin, personas, user stories, cahiers des charges fonctionnel et technique, MCD / MLD / MPD, diagrammes de cas d'utilisation et de séquence, politique RGPD, maquettes Figma.

- Commits du 12/05 au 03/11/2026 (`ajout doss mcd usecase wireframes`, `doss docs`, `maj dossier doc`), PR #1.
- Livrables dans [docs/](../).

---

## Sprint 1 — Fondations techniques (14 au 18/12/2026)

### 14/12 — Mise en place du dépôt (KS-19, KS-32 à KS-35)

| Ticket | Réalisation | PR |
|---|---|---|
| KS-32 | Structure du monorepo : `server/`, `mobile/`, `docs/`, workspaces npm | #3 |
| KS-33 | Conventions de branches (`feature/KS-XX-nom`) et de commits (Conventional Commits + clé Jira) dans [organisation.md](../organisation.md) | #4 |
| KS-34 | README (prérequis, installation, structure) et modèle de PR. Le modèle a été retiré le 16/12 (PR #12) : inutile en projet solo | #5, #12 |
| KS-35 | Stack technique du README alignée sur le CDC technique v5 | #6 |

**Pourquoi** : Git Flow (`master` ← `develop` ← branches de ticket) garde `develop` toujours fonctionnelle et relie chaque changement à un ticket, donc à une compétence du référentiel.

### 15/12 — Environnement Docker (KS-20, PR #7)

- `docker-compose.yml` : PostgreSQL 16, Redis 7, Adminer.
- Healthchecks, volumes nommés, ports liés à `127.0.0.1` (pas exposés au réseau).
- `.env.example` sans secret ; les vrais `.env` sont ignorés par Git.

**Pourquoi** : un environnement identique et reproductible en une commande, sans rien installer sur le Mac.

### 15/12 — Socle de l'API Express (KS-21, PR #8)

- Architecture en couches : `routes` → `controllers` → `services` → Prisma, plus `middlewares`, `validators`, `config`, `utils`.
- Configuration validée par Zod au démarrage : le serveur refuse de démarrer si une variable manque.
- Sécurité : Helmet, CORS restreint, limitation de débit globale.
- Gestionnaire d'erreurs centralisé : réponse JSON uniforme `{ error: { code, message, details } }`, jamais de stack trace en production.
- Logger Pino avec masquage des données sensibles (mots de passe, jetons, positions GPS) ; route `GET /health`.
- Qualité : ESLint, Prettier, Husky + lint-staged (vérification à chaque commit), Jest + Supertest. Node 24 LTS épinglé (`.nvmrc`).

### 16/12 — Base de données Prisma (KS-22, PR #9)

- Schéma Prisma v2 conforme à la politique RGPD : 10 modèles, 11 enums, colonnes en `snake_case`, **aucune position GPS de rider stockée**.
- Contraintes `CHECK` ajoutées dans la migration (places d'une sortie entre 2 et 50, ordre de la liste d'attente).
- Seeds de démonstration (administrateur, 3 riders, 3 sorties, participations, étapes).
- Tests de base de données : suppression d'un utilisateur en cascade, messages anonymisés.
- [mpd_kruse_v2.md](../MCD/mpd_kruse_v2.md) documente les changements entre la v1 et la v2.

### 16/12 — Intégration continue (KS-29, PR #10)

- GitHub Actions sur chaque PR et après chaque merge vers `develop` / `master`.
- Job **Lint** : ESLint (serveur et mobile), TypeScript du mobile, Prettier.
- Job **Tests** : Jest avec une base PostgreSQL jetable (service Docker de la CI).

### 16/12 — API : inscription et connexion (KS-23, PR #11)

- `POST /auth/register` et `POST /auth/login`.
- Mots de passe hachés avec bcrypt (coût 12) ; jeton d'accès JWT de 15 minutes ; refresh token aléatoire dont seul le **hash** est stocké.
- Confirmation de majorité et acceptation des CGU obligatoires (seule la date est conservée, pas l'âge).
- Anti brute-force : 5 échecs de connexion par IP sur 15 minutes.
- Même temps de réponse pour un email inconnu et un mauvais mot de passe (pas d'énumération des comptes).

### 17/12 — API : session complète (KS-24, PR #13)

- `POST /auth/refresh` avec **rotation** : chaque refresh token ne sert qu'une fois. Rejouer un ancien jeton révoque toutes les sessions du compte (détection de vol).
- `POST /auth/logout` idempotent, `GET /auth/me`.
- Middlewares `authenticate` (vérifie le JWT et relit le compte en base à chaque requête) et `requireRole('ADMIN')`.

### 17/12 — Décision : passage à TypeScript

Le CDC prévoyait du JavaScript. Le mobile est écrit en TypeScript dès KS-26 ; le serveur sera migré dans **KS-80**, et aucun nouveau code serveur n'est écrit avant. Voir [03-decisions-techniques.md](03-decisions-techniques.md#d6--passage-à-typescript).

### 17/12 — Socle mobile (KS-26, PR #14)

- Expo SDK 58, React Native 0.88, TypeScript strict, dans le workspace npm `mobile`.
- NativeWind 4 : les couleurs, rayons, tailles de texte des maquettes Figma deviennent des classes Tailwind, avec un jeu de variables CSS pour le thème clair et un pour le sombre.
- Polices Fraunces (titres) et Manrope (texte).
- `ThemeProvider` : préférence Système / Clair / Sombre, mémorisée sur l'appareil.
- [charte_graphique.md](../charte_graphique.md) réécrite à partir de Figma (Figma fait foi).
- CI étendue au mobile (TypeScript, lint, Prettier).

### 18/12 — Navigation mobile (KS-27, PR #15)

- Expo Router (routage par fichiers) : groupe `(public)` (onboarding, connexion, inscription, mot de passe oublié) et groupe `(tabs)` protégé par `Stack.Protected`.
- Barre de 5 onglets fidèle à Figma (Accueil, Carte, Créer, Messages, Profil), icônes Lucide vérifiées contre les SVG de Figma.
- Un écran squelette par maquette, nommé comme dans Figma ; routes centralisées et typées.
- Séparation stricte : `app/` ne contient que des routes, le contenu va dans `screens/`, les éléments réutilisés dans `components/`.

### 18/12 — Authentification mobile (KS-28, PR #16)

- Écrans Connexion, Inscription (cases majorité et CGU) et Mot de passe oublié (réponse simulée en attendant KS-25).
- Formulaires React Hook Form + Zod, avec les mêmes règles que l'API ; erreurs de l'API traduites en messages clairs. Bandeau d'erreur animé (secousse + vibration), qui respecte le réglage « Réduire les animations ».
- Jetons stockés dans SecureStore (Keychain iOS) ; session relue au lancement sous l'écran de démarrage.
- Client Axios : jeton ajouté à chaque requête ; sur 401, un **seul** refresh partagé par toutes les requêtes en attente, puis nouvel essai ; déconnexion si le refresh est impossible.
- URL de l'API configurable (`EXPO_PUBLIC_API_URL`).

---

## État au 18/12/2026

| Statut | Tickets |
|---|---|
| Terminé | KS-19 à KS-24, KS-27, KS-29, KS-32 à KS-35, KS-56 à KS-64 |
| review/test (en attente du test sur iPhone) | KS-26, KS-55 (build natif), KS-28, KS-65 (test de bout en bout) |
| À faire dans le sprint | KS-68 (revue de code, Definition of Done, stratégie de merge) |
| Sprint suivant | KS-80 (migration du serveur en TypeScript), puis KS-25 (mot de passe oublié côté API) |
