# Kruse — Modèle Physique de Données v2

**Source de vérité** : [`server/prisma/schema.prisma`](../../server/prisma/schema.prisma) — migration initiale `server/prisma/migrations/*_init`.
PostgreSQL 16 · Prisma 6 · 10 modèles · 11 enums · colonnes en `snake_case` (`@map`).

La v2 reprend le [MPD v1](mpd_kruse.md) et y applique les décisions de la [politique RGPD](../politique_rgpd_kruse.md).

## Tables

| Table | Rôle | Suppression de l'utilisateur |
|---|---|---|
| `utilisateur` | Compte, profil rider, rôle et statut du compte | — |
| `sortie` | Sortie (horizon, style, départ, places, mode d'inscription, statut, date de départ) | `id_organisateur` → NULL (la sortie est d'abord annulée par le service) |
| `participation` | Inscription d'un rider à une sortie, ordre d'attente | Cascade |
| `message` | Chat de sortie, messages texte ou système | `id_user` → NULL (message conservé, anonymisé) |
| `localisation` | **Préférences** de partage de position et preuve du consentement | Cascade |
| `etape` | Waypoints ordonnés d'une sortie | (cascade avec la sortie) |
| `notification` | Notifications in-app | Cascade |
| `refresh_token` | Sessions (hash SHA-256, expiration, révocation) | Cascade |
| `password_reset_token` | Réinitialisation du mot de passe (hash, 1 h, usage unique) | Cascade |
| `push_token` | Jetons Expo Push des appareils | Cascade |

## Changements v1 → v2

| # | Changement | Raison |
|---|---|---|
| 1 | `localisation` : suppression de `latitude` / `longitude` | Aucune position de rider en PostgreSQL : elle vit dans Redis (`rider:{id}:pos`, TTL 30 s), sans historique |
| 2 | `localisation.visible` : `false` par défaut (au lieu de `true`) | Protection des données par défaut (art. 25) |
| 3 | `localisation` : `consentement_at`, `consentement_version`, `consentement_retire_at` | Preuve du consentement géolocalisation (art. 7.1) et de son retrait |
| 4 | `message.id_user` rendu **nullable** (`ON DELETE SET NULL`) | En v1 la colonne était obligatoire avec `SetNull` : incohérent. Les messages restent lisibles par le groupe, anonymisés. NULL aussi pour les messages `SYSTEME` |
| 5 | `sortie.id_organisateur` rendu **nullable** (`ON DELETE SET NULL`) | En v1 la suppression d'un organisateur était bloquée. Le service annule ses sorties, puis les détache |
| 6 | `sortie.date_depart` (nouveau) | Date et heure de départ, absente en v1 : nécessaire pour les horizons « aujourd'hui » et « planifié » |
| 7 | `utilisateur.majeur_confirme_at`, `cgu_acceptees_at` | Service réservé aux majeurs, acceptation des CGU tracée |
| 8 | `utilisateur.derniere_connexion_at` | Purge des comptes inactifs après 24 mois |
| 9 | `utilisateur.statut` + enum `StatutCompte` (ACTIF, SUSPENDU) — **11ᵉ enum** | Suspension par un admin (séquence 13-17) sans toucher au rôle |
| 10 | `refresh_token.token` → `token_hash` + `revoked_at` | Seul le hash est stocké ; rotation et révocation à la déconnexion |
| 11 | Table `password_reset_token` — **9ᵉ modèle** | Réinitialisation : 1 h, usage unique, hash uniquement |
| 12 | Table `push_token` — **10ᵉ modèle** | Jetons Expo Push (séquence 12), supprimés à la déconnexion |
| 13 | `avatar` limité au `public_id` Cloudinary | L'URL est reconstruite par le SDK |
| 14 | Contrainte unique `etape (id_sortie, ordre)` | Pas deux étapes au même rang |
| 15 | `updated_at` sur `utilisateur`, `sortie`, `participation` | Traçabilité des modifications |

## Contraintes ajoutées à la main dans la migration

Prisma ne sait pas déclarer de `CHECK` ; elles sont ajoutées en fin de `migration.sql` :

```sql
ALTER TABLE "sortie" ADD CONSTRAINT "sortie_places_max_check"
  CHECK ("places_max" BETWEEN 2 AND 50);

ALTER TABLE "participation" ADD CONSTRAINT "participation_ordre_attente_check"
  CHECK (("statut" = 'EN_ATTENTE' AND "ordre_attente" >= 1)
      OR ("statut" <> 'EN_ATTENTE' AND "ordre_attente" IS NULL));
```

## Coordonnées stockées en base

Seules des coordonnées **publiques de sorties** sont en PostgreSQL : point de départ (`sortie.lat_depart`, `lng_depart`) et étapes (`etape.latitude`, `longitude`). Aucune position de rider.
La recherche par rayon se fait par calcul de distance en SQL (`$queryRaw`). PostGIS est écarté pour le MVP (décision du 16/12/2026) : migration possible plus tard en ajoutant une colonne `geography` remplie depuis ces champs.

## Vérifications automatisées

`npm run test:db` (base `kruse_test`) vérifie la cascade RGPD à la suppression d'un utilisateur et les deux contraintes `CHECK`.
