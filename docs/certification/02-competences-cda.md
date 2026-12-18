# Compétences du référentiel CDA (RNCP37873)

Pour chaque compétence : ce qui a été réalisé et où le montrer au jury. Les compétences non encore couvertes sont signalées, avec le ticket prévu.

Légende : ✅ couverte · 🟡 en partie · ⏳ prévue

---

## Bloc 1 — Développer une application sécurisée

### 1. Installer et configurer son environnement de travail en fonction du projet ✅

- Monorepo avec workspaces npm (`server/`, `mobile/`), Node 24 LTS épinglé (`.nvmrc`, `engines`).
- Docker Compose : PostgreSQL 16, Redis 7, Adminer, avec healthchecks (`docker-compose.yml`, KS-20).
- Variables d'environnement validées au démarrage, fichiers `.env.example` sans secret (`server/src/config/env.js`, `mobile/.env.example`).
- Outillage qualité : ESLint, Prettier, Husky + lint-staged, Jest.
- Mobile : Expo (Expo Go au quotidien, build natif Xcode pour valider), simulateur iOS.
- 📍 [README.md](../../README.md), [mobile/README.md](../../mobile/README.md), PR #7, #8, #14.

### 2. Développer des interfaces utilisateur ✅

- Écrans React Native reproduisant les maquettes Figma : barre d'onglets, en-têtes, boutons, champs, thèmes clair et sombre (KS-26, KS-27).
- Formulaires d'inscription et de connexion avec validation en direct et messages d'erreur (KS-28).
- Composants réutilisables typés : `PrimaryButton`, `FormTextField`, `FormCheckbox`, `FormError`, `BackButton`, `Screen`.
- Accessibilité : rôles et libellés VoiceOver (`accessibilityRole`, `accessibilityLabel`), annonce des erreurs, respect du réglage « Réduire les animations », remplissage automatique iOS (`textContentType`).
- 📍 `mobile/src/screens/`, `mobile/src/components/`, [charte_graphique.md](../charte_graphique.md), PR #14, #15, #16.

### 3. Développer des composants métier ✅

- Services de l'API : inscription, connexion, rotation des refresh tokens, déconnexion, profil (`server/src/services/auth.service.js`, `token.service.js`).
- Règles métier : majorité et CGU obligatoires, compte suspendu refusé, détection de réutilisation d'un refresh token.
- Côté mobile : gestion de session (`AuthProvider`), renouvellement automatique du jeton (`lib/api-client.ts`).
- 📍 PR #11, #13, #16.

### 4. Contribuer à la gestion d'un projet informatique ✅

- Jira : tickets avec critères d'acceptation, sous-tâches, workflow À faire → En cours → review/test → Terminé.
- Git Flow : une branche et une PR par ticket, commits conventionnels avec clé Jira (ex. `feat(auth): … KS-23`).
- Planification par phases ([organisation.md](../organisation.md)), journal de bord ([01-journal-de-bord.md](01-journal-de-bord.md)).
- 🟡 KS-68 formalisera la Definition of Done et la stratégie de merge.

---

## Bloc 2 — Concevoir et développer une application sécurisée organisée en couches

### 5. Analyser les besoins et maquetter une application ✅

- Expression du besoin, personas, user stories, cahier des charges fonctionnel.
- Cas d'utilisation UML, diagrammes de séquence des flux critiques (authentification JWT, inscription, chat, géolocalisation).
- Maquettes Figma : 9 écrans en thème sombre et clair, reproduites fidèlement dans l'app.
- 📍 [expression_du_besoin.md](../expression_du_besoin.md), [Kruse-personas.md](../Kruse-personas.md), [casUtilisation/](../casUtilisation/), [diagSeq/](../diagSeq/).

### 6. Définir l'architecture logicielle d'une application ✅

- API en couches : routes → middlewares (validation, authentification) → contrôleurs → services → accès aux données (Prisma).
- Mobile en couches : routes (`app/`) → écrans (`screens/`) → composants (`components/`) ; état global dans `providers/` ; accès réseau isolé dans `services/` et `lib/`.
- Contrat API ↔ mobile : format d'erreur unique côté serveur, types TypeScript des réponses côté mobile (`mobile/src/types/auth.ts`).
- Choix argumentés : [03-decisions-techniques.md](03-decisions-techniques.md), [cdc_technique_v5.md](../cdc_technique_v5.md).

### 7. Concevoir et mettre en place une base de données relationnelle ✅

- MCD → MLD → MPD (v1 puis v2 RGPD), traduit en schéma Prisma et migration initiale.
- Contraintes d'intégrité : clés étrangères avec suppression en cascade, `CHECK` sur les places et la liste d'attente, unicité de l'email.
- Minimisation des données (RGPD) : aucune position GPS stockée, dates de confirmation plutôt que date de naissance.
- 📍 [MCD/](../MCD/), `server/prisma/schema.prisma`, `server/prisma/migrations/`, PR #9.

### 8. Développer des composants d'accès aux données SQL et NoSQL 🟡

- SQL : accès via Prisma (requêtes paramétrées, sélection explicite des champs renvoyés, mise à jour conditionnelle `updateMany` pour qu’un refresh token ne soit consommé qu’une fois même en cas de requêtes simultanées).
- Seeds et tests sur une vraie base PostgreSQL (`server/tests/db/`).
- ⏳ NoSQL : Redis est en place dans Docker ; son usage (cache, temps réel) arrive avec les phases 2 et 3.

---

## Bloc 3 — Préparer le déploiement d'une application sécurisée

### 9. Préparer et exécuter les plans de tests d'une application 🟡

- Tests unitaires (configuration, logger, jetons), tests d'intégration HTTP (Supertest), tests sur base de données (inscription, connexion, session, limitation de débit, suppression en cascade) : 53 tests au 18/12.
- Exécutés automatiquement en CI à chaque PR.
- Tests manuels sur simulateur à chaque ticket mobile ; test de bout en bout sur iPhone prévu (KS-65).
- ⏳ Plan de tests formalisé et tests automatisés du mobile : phase 4 (Qualité & Sécurité).

### 10. Préparer et documenter le déploiement d'une application 🟡

- README d'installation (racine et mobile), procédure de build natif iOS documentée.
- Configuration par variables d'environnement, aucun secret versionné.
- ⏳ Documentation de mise en production : phase 5 (Déploiement).

### 11. Contribuer à la mise en production dans une démarche DevOps 🟡

- Intégration continue GitHub Actions : lint, typage, formatage, tests avec base PostgreSQL jetable.
- Vérifications locales avant chaque commit (Husky + lint-staged).
- ⏳ Déploiement continu (API et application) : phase 5.
