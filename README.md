# 🏍️ Kruse

[![CI](https://github.com/2025-10-CDA-ECO-P6/Manu-micro-saas/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/2025-10-CDA-ECO-P6/Manu-micro-saas/actions/workflows/ci.yml)

> **Trouve · Roule · Connecte** — L'app qui connecte les motards autour d'une passion commune.

---

## 📋 Présentation du projet

Kruse est une application mobile (iOS) qui permet aux motards de trouver des compagnons de route au bon moment — maintenant, dans quelques heures, ou dans quelques jours — en publiant une sortie visible par les riders proches.

Projet fil rouge — Licence Concepteur Développeur d'Application (CDA) 2025/2026.

---

## 🎯 Problème identifié

- Les motards veulent rouler ensemble mais n'ont aucun moyen simple de trouver des compagnons de route
- Organiser une balade = des dizaines de messages WhatsApp et aucune gestion des inscriptions
- Aucune application dédiée à la communauté moto en France

---

## 👤 Public cible

| Profil | Description |
|---|---|
| Le rider spontané | Sort quand l'envie lui prend, cherche de la compagnie au dernier moment |
| L'organisateur | Prépare ses sorties à l'avance, veut gérer un groupe structuré |
| Le découvreur | Nouveau dans une région, cherche des locaux qui connaissent les bonnes routes |
| L'observateur | Consulte l'app passivement, veut être notifié sans s'exposer |

**Marché** : 4 millions de motards en France.

---

## ✨ Fonctionnalités

### Fonctionnalité principale — Le fil des sorties

Un fil de sorties organisé en trois horizons temporels :

| Horizon | Exemple | Durée de vie |
|---|---|---|
| **Maintenant** | "Je suis au parking Odysseum, quelqu'un veut rider ?" | Expire en 2h |
| **Aujourd'hui** | "Je pars cet aprem vers 14h direction les Cévennes" | Expire le soir |
| **Planifié** | "Balade Ventoux vendredi 14h — 6 places" | Jusqu'à la date |

### Fonctionnalités secondaires

- **Inscriptions structurées** — mode automatique ou manuel (à la BlaBlaCar), liste d'attente ordonnée
- **Chat par sortie** — fil de discussion activé dès confirmation, messages système automatiques
- **Itinéraire avec étapes** — point de RDV + waypoints optionnels, export vers Waze / Google Maps / Apple Maps en 1 tap
- **Profil rider** — moto, style de ride, historique des sorties, stats
- **Carte contextuelle** — sorties immédiates sur la map, mode invisible
- **Notifications push** — rappel la veille, nouvelle sortie dans le rayon, place libérée

---

## 🛠️ Stack technique

> Détail et justification des choix : [docs/cdc_technique_v5.md](docs/cdc_technique_v5.md)

Le projet passe en **TypeScript** : le mobile l'est dès sa création, le serveur (encore en JavaScript) est migré dans KS-80. Les schémas de validation Zod seront partagés entre les deux via `shared/`.

### Mobile (iOS)
| Technologie | Usage |
|---|---|
| React Native 0.88 + Expo SDK 58 (TypeScript, workflow prebuild / CNG) | Application mobile native |
| NativeWind 4 | Styles (classes Tailwind), tokens de la charte, mode clair / sombre |
| Expo Router | Navigation par fichiers, pile et 5 onglets (Accueil / Carte / Créer / Messages / Profil) |
| react-native-maps (MapKit) | Carte native, sans clé Google |
| Expo Location / Expo Notifications | GPS et notifications push |
| Axios | Appels API, rafraîchissement automatique du JWT |
| Socket.io-client | Chat de sortie et positions en temps réel |
| React Hook Form + Zod | Formulaires et validation |
| Expo SecureStore | Stockage chiffré des tokens |

### Backend
| Technologie | Usage |
|---|---|
| Node.js + Express | API REST (Routes → Middlewares → Controllers → Services) |
| Socket.io | Temps réel (chat, géolocalisation, notifications) |
| JWT (access 15 min + refresh 7 j) + bcrypt | Authentification |
| Helmet, express-rate-limit, CORS | Sécurité de l'API |
| Nodemailer (Brevo en production) | Emails transactionnels |
| Cloudinary | Avatars (seul le `public_id` est en base) |

### Données
| Technologie | Usage |
|---|---|
| PostgreSQL 16 + Prisma | Données persistantes, migrations versionnées |
| Redis (Upstash) | Positions GPS éphémères (TTL 30 s) |

### Qualité et outillage
| Technologie | Usage |
|---|---|
| Docker Compose | PostgreSQL, Redis et Adminer en local |
| ESLint + Prettier + Husky | Lint et formatage en pre-commit |
| Jest + Supertest | Tests unitaires et d'intégration de l'API |
| GitHub Actions | Intégration continue |

### Déploiement
| Cible | Service |
|---|---|
| Mobile | Xcode sur iPhone (dev), Expo EAS + TestFlight (staging) |
| API | Render (dev), Minikube en staging local |
| Bases | Neon (PostgreSQL), Upstash (Redis) |

---

## 🗄️ Modèle Conceptuel de Données (MCD)

6 entités principales :

```
UTILISATEUR ──(organise 1,1 / 0,N)──────► BALADE
UTILISATEUR ──(émet 1,N / 1,1)──────────► LOCALISATION (visible + statut_rider)
UTILISATEUR ──(participe 1,N / 0,N)──────► PARTICIPATION ◄──(contient 1,N / 0,N)── BALADE
UTILISATEUR ──(écrit 1,N / 1,1)──────────► MESSAGE ◄──(appartient 1,N / 1,1)────── BALADE
BALADE ──(compose 1,1 / 0,N)────────────► ETAPE
```

Champs clés :
- `BALADE.mode_inscription` — `automatique` ou `manuel`
- `BALADE.horizon` — `maintenant`, `aujourd_hui`, `planifie`
- `BALADE.statut` — `planifiee`, `imminente`, `en_cours`, `terminee`, `annulee`
- `PARTICIPATION.statut` — `confirme`, `en_attente`, `annule`, `present`
- `PARTICIPATION.ordre_attente` — position dans la liste d'attente
- `LOCALISATION.statut_rider` — `disponible`, `en_balade`, `propose_sortie`
- `ETAPE.ordre` — ordre des waypoints dans l'itinéraire

---

## 📊 Diagramme de cas d'utilisation

Deux acteurs : **Rider** et **Admin**

| Module | Cas d'utilisation |
|---|---|
| Authentification | S'inscrire, Se connecter, Réinitialiser mot de passe |
| Profil | Gérer son profil |
| Fil des sorties | Consulter le fil, Publier une sortie, Filtrer les sorties |
| Balades | Créer une balade, S'inscrire à une balade, Gérer les demandes, Ajouter un itinéraire, Exporter vers GPS |
| Chat | Envoyer un message, Recevoir notifications |
| Administration | Modérer le contenu, Gérer les utilisateurs (Admin uniquement) |

> L'Admin utilise le même cas "Se connecter" que le Rider — le rôle est différencié par le JWT (`role: admin`).

---

## 🖼️ Wireframes

Quatre écrans principaux — palette Asphalt & Carbon (v5) :

| Écran | Description |
|---|---|
| Fil des sorties | Écran d'accueil — sorties triées par horizon, bouton "Publier une sortie" |
| Détail balade | Infos organisateur, itinéraire, slots riders, export GPS |
| Chat de sortie | Fil de discussion lié à la balade, messages système automatiques |
| Gestion des demandes | Vue organisateur — accepter/refuser, liste d'attente ordonnée |

---

## 🎨 Charte graphique

| Élément | Valeur |
|---|---|
| Fond principal | `#141414` — Asphalt |
| Surface | `#1E1E1E` — Carbon |
| Accent | `#D93025` — Moto Red |
| Texte | `#F5F3F0` — Chalk |
| Texte secondaire | `#888580` — Muted |
| Typographie titres | Syne Bold |
| Typographie corps | DM Sans Regular |
| Style | Dark, sportif, inspiré Ducati × Strava |

---

## 📁 Structure du dépôt

```
Kruse/
├── .github/        # workflow CI (lint et tests)
├── docs/           # documents de conception (besoin, CDC, UML, MCD, wireframes, RGPD)
├── mobile/         # application React Native + Expo (TypeScript) — voir mobile/README.md
├── server/         # API REST Node.js + Express + Prisma
├── shared/         # code commun mobile / serveur (schémas de validation Zod)
└── README.md
```

---

## ⚙️ Prérequis

| Outil | Version | Usage |
|---|---|---|
| Node.js | 24 LTS | Mobile et serveur |
| npm | 10+ | Gestion des dépendances |
| Docker + Docker Compose | récent | PostgreSQL 16, Redis 7 et Adminer en local |
| Git | 2.x | Versionnement |
| Xcode | dernière version | Build iOS sur simulateur ou iPhone (macOS uniquement) |
| Expo Go (App Store) | compatible SDK 58 | Lancer l'app sur l'iPhone au quotidien |
| CocoaPods | 1.15+ | Build Xcode après `expo prebuild` |

---

## 🚀 Installation

```bash
# 1. Cloner le dépôt
git clone https://github.com/2025-10-CDA-ECO-P6/Manu-micro-saas.git
cd Manu-micro-saas

# 2. Lancer les services (PostgreSQL, Redis, Adminer)
docker compose up -d

# 3. Dépendances (une seule installation pour server/ et mobile/ : workspaces npm)
npm install

# 4. Serveur
cp server/.env.example server/.env   # renseigner les variables (JWT_ACCESS_SECRET…)
npm run db:migrate                   # crée le schéma
npm run db:seed                      # données de test
npm run dev:server

# 5. Mobile (dans un autre terminal) — détails dans mobile/README.md
npm run dev:mobile                   # puis scanner le QR code avec Expo Go
```

---

## 🐳 Services locaux (Docker)

`docker-compose.yml` lance les services dont l'API a besoin. Le serveur Node, lui, tourne hors Docker pour garder le hot reload.

| Service | Image | Accès depuis le Mac |
|---|---|---|
| PostgreSQL | `postgres:16-alpine` | `localhost:5432` (utilisateur, mot de passe et base : `kruse`) |
| Redis | `redis:7-alpine` | `localhost:6379` |
| Adminer | `adminer:4` | http://localhost:8080 (serveur : `postgres`) |

Les ports sont liés à `127.0.0.1` : les services ne sont pas exposés sur le réseau. Les identifiants par défaut ne servent qu'au développement local ; pour les changer, copier `.env.example` en `.env` à la racine.

```bash
docker compose up -d          # démarrer
docker compose ps             # état des services (healthy = prêt)
docker compose logs -f redis  # suivre les logs d'un service
docker compose stop           # arrêter sans rien supprimer
docker compose down           # arrêter et supprimer les conteneurs (données conservées)
docker compose down -v        # ⚠️ réinitialiser : supprime aussi les données PostgreSQL et Redis
```

### Accéder à l'API depuis l'iPhone

L'API écoute sur `0.0.0.0` (variable `HOST` de `server/.env`) : l'iPhone, connecté au même Wi-Fi que le Mac, l'atteint via l'IP locale du Mac.

```bash
ipconfig getifaddr en0        # ex. 192.168.1.42 → l'app appelle http://192.168.1.42:3000
```

---

## 🤝 Contribuer

Le projet suit un Git Flow simplifié : `master` (production) ← `develop` (intégration) ← `feature/KS-XX-nom` (une branche par ticket Jira).

- Aucun push direct sur `master` ni `develop` : tout passe par une Pull Request vers `develop`
- Commits au format Conventional Commits avec la clé Jira : `feat(auth): add login KS-23`
- Détail des conventions : [docs/organisation.md](docs/organisation.md)

---

## 🗺️ Roadmap

A définir

---

