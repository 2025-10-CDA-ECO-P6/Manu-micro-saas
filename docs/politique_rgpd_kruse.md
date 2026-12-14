# Kruse — Politique RGPD
**Licence Concepteur Développeur d'Application — 2025/2026 · Ticket KS-16 · v1.0**

> Document de conception réalisé dans un cadre pédagogique. Il applique les principes du RGPD et les recommandations de la CNIL à Kruse, mais ne remplace pas l'avis d'un juriste ou d'un DPO. Les durées de conservation sont des **choix de projet justifiés**, pas des durées imposées par un texte.

---

## 1. Principes retenus

| Principe | Application dans Kruse |
|---|---|
| Minimisation (art. 5.1.c) | On ne collecte que ce qu'une fonctionnalité du MVP utilise réellement |
| Protection dès la conception et par défaut (art. 25) | Partage de position **désactivé par défaut**, profil limité au strict utile |
| Limitation de la conservation (art. 5.1.e) | Chaque donnée a une durée définie, la position GPS n'est jamais historisée |
| Sécurité (art. 32) | Hash bcrypt, JWT courts, stockage Keychain iOS, HTTPS, rate limiting |
| Transparence (art. 12-14) | Écran de politique de confidentialité + écran de consentement dédié à la géolocalisation |
| Droits des personnes (art. 15-21) | Tous exerçables depuis l'app, sans passer par un email |

## 2. Responsable du traitement

- **Responsable** : [Prénom NOM], porteur du projet pédagogique Kruse
- **Contact RGPD** : [adresse email dédiée]
- **DPO** : non requis à ce stade (pas de suivi à grande échelle ni de traitement de données sensibles au sens de l'art. 9)

## 3. Données collectées, finalités et durées (registre simplifié)

Ce tableau tient lieu de registre des traitements simplifié (art. 30).

| Donnée | Finalité | Base légale | Durée de conservation | Caractère |
|---|---|---|---|---|
| Email | Créer le compte, se connecter, emails transactionnels | Contrat (6.1.b) | Durée de vie du compte | Obligatoire |
| Mot de passe (hash bcrypt, coût 12) | Authentification | Contrat | Durée de vie du compte | Obligatoire |
| Prénom, nom | Identifier le rider (affichage « Prénom + initiale », ex. « Thomas M. ») | Contrat | Durée de vie du compte | Obligatoire |
| Moto, style de ride | Juger la compatibilité d'un groupe | Contrat | Durée de vie du compte | Facultatif |
| Avatar | Être reconnaissable dans les sorties | Consentement (envoi volontaire) | Durée du compte, supprimé de Cloudinary avec le compte | Facultatif |
| Position GPS | Afficher le rider aux autres sur la carte | **Consentement explicite** (6.1.a) | **30 secondes** (Redis, TTL), aucun historique | Facultatif, désactivé par défaut |
| Visibilité, statut rider | Mémoriser le choix de visibilité | Consentement | Durée de vie du compte | Facultatif |
| Date et version du consentement géoloc | Prouver le consentement (art. 7.1) | Obligation légale | Durée du compte | Automatique |
| Participations (statut, ordre d'attente) | Gérer inscriptions et liste d'attente | Contrat | Durée du compte | Automatique |
| Messages du chat | Communication du groupe | Contrat | 90 jours après la fin de la sortie *(proposition)* | Automatique |
| Notifications | Informer des événements de ses sorties | Contrat | 90 jours *(proposition)* | Automatique |
| Jeton push Expo | Envoyer les notifications push | Consentement (autorisation iOS) | Jusqu'au retrait de l'autorisation ou à la déconnexion | Facultatif |
| Refresh token | Maintenir la session | Contrat / sécurité | 7 jours maximum, révoqué à la déconnexion | Automatique |
| Jeton de réinitialisation | Récupérer l'accès au compte | Contrat | 1 heure, usage unique | Automatique |
| Adresse IP, logs techniques | Sécurité et anti brute-force | Intérêt légitime (6.1.f) | 30 jours *(proposition)*, sans mot de passe, token ni coordonnées | Automatique |
| Photo de sortie | Illustrer la sortie | Unsplash : aucune donnée personnelle envoyée. Upload perso : consentement | Durée de la sortie | Facultatif |

**Non collectés au MVP** : numéro de téléphone (aucune fonctionnalité ne l'utilise), données de paiement, données de santé, contacts du téléphone, identifiant publicitaire.

**Comptes inactifs** : après 24 mois sans connexion, email d'avertissement puis suppression du compte *(proposition)*.

## 4. Géolocalisation : consentement et parcours

La géolocalisation est la donnée la plus sensible de Kruse. Le consentement de l'utilisateur doit être libre, spécifique, éclairé et univoque. L'autorisation système iOS **ne suffit pas** à constituer ce consentement, d'où un parcours en deux étapes.

### Parcours

1. **Premier lancement** : aucune position n'est collectée ni partagée.
2. **Écran de consentement Kruse**, affiché *avant* la fenêtre système iOS, avec deux boutons de poids égal.
3. **Fenêtre système iOS** « Lorsque l'app est active » (`NSLocationWhenInUseUsageDescription`).
4. **À tout moment** : bouton « Mode invisible » sur la carte, ou désactivation dans Réglages. Effet immédiat : la clé Redis du rider est supprimée (voir Séquence 04).

### Choix de conception

- `visible = false` **par défaut** (protection par défaut, art. 25).
- Permission « Toujours » (`NSLocationAlwaysUsageDescription`) **non demandée au MVP** : une localisation ponctuelle pendant que l'app est active suffit.
- **Aucun historique** de déplacements : seule la dernière position existe, elle expire en 30 secondes.
- Aucune revente, aucune publicité, aucun partage avec un tiers autre que les sous-traitants listés au §7.

### Texte de l'écran de consentement (proposition)

> **Partager ta position avec les autres riders ?**
> Kruse peut afficher ta position aux autres riders pendant que l'app est ouverte, pour que vous puissiez vous retrouver. Aucun historique de tes déplacements n'est conservé : ta position disparaît de la carte 30 secondes après la dernière mise à jour. Tu peux te rendre invisible ou désactiver le partage à tout moment depuis la carte ou les Réglages.
> **[Activer le partage]** **[Pas maintenant]**

## 5. Suppression du compte (droit à l'effacement)

Déclenchée depuis Profil → Réglages → « Supprimer mon compte », avec confirmation (Séquence 11).

| Élément | Traitement |
|---|---|
| Profil, participations, notifications, jetons | Supprimés immédiatement (cascade) |
| Avatar | Supprimé de Cloudinary |
| Position Redis | Supprimée immédiatement |
| Sorties organisées | Passées au statut ANNULÉE, participants notifiés |
| Messages de chat | Conservés mais **détachés de l'auteur** (anonymisation, `id_user` à NULL) |
| Sauvegardes de l'hébergeur | Purgées selon leur cycle, **30 jours maximum** *(à vérifier auprès de Neon)* |

## 6. Droits des personnes

| Droit | Article | Comment l'exercer dans Kruse | État |
|---|---|---|---|
| Accès | 15 | Écran Profil + export des données | Export à créer |
| Rectification | 16 | Modifier le profil | Prévu (US profil) |
| Effacement | 17 | Supprimer mon compte | Prévu (Séq. 11) |
| Portabilité | 20 | Export JSON des données personnelles (`GET /users/me/export`) | **À créer** |
| Opposition, limitation | 21 / 18 | Mode invisible, désactivation des notifications, contact RGPD | Prévu |
| Retrait du consentement | 7.3 | Toggle géolocalisation, réglages iOS pour les notifications | Prévu |

Délai de réponse aux demandes adressées par email : **1 mois** (art. 12.3). Droit de réclamation auprès de la CNIL (cnil.fr).

## 7. Sous-traitants et transferts

| Service | Rôle | Données concernées | À vérifier / action |
|---|---|---|---|
| Neon | Base PostgreSQL | Toutes les données persistantes | Région d'hébergement (UE si possible), DPA |
| Render | Hébergement du backend | Données en transit, logs | Région UE, rétention des logs |
| Upstash | Redis | Position GPS (30 s) | Région UE, DPA |
| Cloudinary | Stockage des images | Avatars, photos custom | DPA, clauses contractuelles types |
| Brevo | Emails transactionnels | Email, prénom | Société française, DPA |
| Expo / Apple (APNs) | Notifications push | Jeton push | Conditions Apple / Expo |
| Apple MapKit | Fond de carte | Position de l'appareil traitée par Apple | Mentionner dans la politique |
| Unsplash | Photos de sorties | Aucune donnée personnelle (requête : style + région) | Attribution du photographe |

Pour tout service hébergé hors Union européenne, documenter le mécanisme de transfert (clauses contractuelles types ou décision d'adéquation) dans le dossier.

## 8. Mesures de sécurité (art. 32)

| Mesure | Détail | Tickets / références |
|---|---|---|
| Mots de passe | bcrypt coût 12, jamais en clair, jamais loggés | Auth |
| Jetons | Access token 15 min, refresh token 7 j avec rotation et révocation en base | Séq. 01, 17 |
| Stockage côté mobile | **Expo SecureStore (Keychain iOS)**, chiffré, hors de portée des autres apps | CDC technique |
| Transport | HTTPS / TLS sur tous les échanges, WebSocket sécurisé (wss) | Déploiement |
| API | Helmet, CORS restreint, rate limiting (5 tentatives / 15 min), validation Zod | OWASP |
| Base de données | Prisma (requêtes paramétrées), contraintes d'intégrité, `ON DELETE CASCADE` | MPD |
| Secrets | Variables d'environnement, Secrets Kubernetes, jamais dans le dépôt Git | Déploiement |
| Contrôle d'accès | Rôles RIDER / ADMIN dans le JWT, vérification sur chaque route | UC global |
| Logs | Sans mot de passe, token ni coordonnées | OWASP |

> **Point jury** : l'attendu « refresh token en cookie httpOnly » vaut pour une application web. Sur mobile, l'équivalent est le stockage dans le **Keychain iOS via SecureStore** : un token y est inaccessible aux autres applications et chiffré par l'OS. À expliquer à l'oral.

## 9. Mineurs

Kruse est **réservé aux personnes majeures** *(décision de projet)* : case de confirmation d'âge à l'inscription. À titre de repère, l'âge du consentement numérique en France est de 15 ans (art. 45 de la loi Informatique et Libertés). La case est déclarative, sans vérification d'identité.

## 10. Analyse d'impact (AIPD)

Pas d'AIPD obligatoire à ce stade : traitement à petite échelle, pas d'historique de localisation, pas de suivi systématique. **À réévaluer** si Kruse monte en charge, car la localisation à grande échelle figure parmi les traitements qui peuvent en justifier une.

## 11. Impacts à répercuter sur la conception

| # | Élément | Constat | Action | Ticket |
|---|---|---|---|---|
| 1 | `LOCALISATION.visible` | Défaut à `TRUE` dans le MLD/MPD | Passer à `FALSE` | KS-10 |
| 2 | `LOCALISATION.latitude/longitude` | Position réécrite en PostgreSQL toutes les 3 s (Séq. 04) | Ne rien historiser, purger après inactivité, ou ne garder la position que dans Redis | KS-10 / KS-13 |
| 3 | Preuve du consentement | Aucun champ prévu | Ajouter `consentement_geoloc_at` (timestamp) sur `UTILISATEUR` | KS-10 |
| 4 | Critère « JWT httpOnly cookie » | Incorrect pour une app mobile | Remplacer par « SecureStore (Keychain iOS) » | KS-16 |
| 5 | Bannière Séq. 11 | Indique « sous 30 jours » alors que la suppression est immédiate | Reformuler : suppression immédiate, 30 jours max pour les sauvegardes | KS-13 |
| 6 | `UTILISATEUR.telephone` | Aucune fonctionnalité ne l'utilise | Retirer du schéma (minimisation) | KS-10 |
| 7 | Export des données | Droit à la portabilité sans endpoint | Ajouter `GET /users/me/export` et une user story | KS-9 |
| 8 | Jeton push Expo | Stocké (Séq. 12) mais absent du MPD | Ajouter un champ ou une table dédiée | KS-10 |

## 12. Lien avec le référentiel CDA

- **BC01** : sécurité de l'application (stockage des tokens, hash, validation, rate limiting), respect de la vie privée dans le développement des composants métier
- **BC02** : modèle de données conçu avec la minimisation en tête (impacts 1, 2, 3, 6, 8)
- **BC03** : sécurité du déploiement (secrets, HTTPS, région d'hébergement, logs)

---

*Kruse — Politique RGPD v1.0 · Licence CDA 2025/2026*
