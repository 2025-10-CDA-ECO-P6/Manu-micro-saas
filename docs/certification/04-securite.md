# Sécurité

Mesures en place au 18/12/2026, rattachées aux risques de l'OWASP Top 10 (web) et de l'OWASP Mobile Top 10.

---

## API

| Risque | Mesure | Où |
|---|---|---|
| Mots de passe volés en base | bcrypt, coût 12 ; mot de passe limité à 72 octets (limite de bcrypt) | `server/src/services/auth.service.js` |
| Énumération des comptes | Même message et même temps de réponse pour un email inconnu et un mauvais mot de passe (comparaison avec un hash factice) ; un compte suspendu n'est révélé qu'après un mot de passe correct | `auth.service.js` |
| Force brute | 5 échecs de connexion par IP sur 15 minutes ; limitation de débit globale | `server/src/middlewares/security.js` |
| Vol de jeton d'accès | JWT de 15 minutes, algorithme imposé (HS256, pas de `alg: none`), payload minimal (id, rôle) | `server/src/services/token.service.js` |
| Vol de refresh token | Jeton aléatoire de 48 octets, seul son hash SHA-256 est stocké ; rotation à chaque usage ; réutilisation = révocation de toutes les sessions | `token.service.js`, `auth.service.js` |
| Requêtes simultanées sur un même refresh | Révocation conditionnelle (`updateMany … where revokedAt = null`) : une seule requête obtient la rotation | `auth.service.js` |
| Contrôle d'accès | Middleware `authenticate` (compte relu en base à chaque requête : un compte supprimé ou suspendu est bloqué tout de suite) et `requireRole` | `server/src/middlewares/auth.js` |
| Injection, données invalides | Validation Zod de tous les corps de requête ; requêtes paramétrées via Prisma ; corps JSON limité à 100 ko | `server/src/validators/`, `app.js` |
| Fuite d'informations | Erreurs au format uniforme, sans stack trace en production ; le mot de passe haché n'est jamais renvoyé (sélection explicite des champs) | `errorHandler.js`, `auth.service.js` |
| En-têtes HTTP | Helmet ; CORS limité aux origines autorisées | `security.js` |
| Secrets | Variables validées au démarrage ; `.env` ignoré par Git, seuls les `.env.example` sont versionnés | `server/src/config/env.js` |
| Données personnelles dans les logs | Masquage par Pino des mots de passe, jetons, en-têtes d'autorisation, cookies et coordonnées GPS | `server/src/config/logger.js` |

## Application mobile

| Risque | Mesure | Où |
|---|---|---|
| Stockage non sécurisé | Jetons dans SecureStore (Keychain iOS), jamais dans AsyncStorage | `mobile/src/lib/token-storage.ts` |
| Session interminable | Déconnexion automatique si le refresh est refusé ; à la déconnexion, le refresh token est aussi révoqué côté serveur | `mobile/src/lib/api-client.ts`, `providers/auth-provider.tsx` |
| Révocation de toutes les sessions par erreur | Un seul refresh à la fois (voir [D12](03-decisions-techniques.md#d12--un-seul-refresh-partagé-dans-le-client-http)) | `api-client.ts` |
| Écrans protégés accessibles | `Stack.Protected` : les écrans connectés ne sont pas montés sans session | `mobile/src/app/_layout.tsx` |
| Secrets dans l'app | Seule l'URL de l'API est configurée (`EXPO_PUBLIC_API_URL`) ; aucune clé secrète dans le bundle | `mobile/src/config/env.ts` |
| Énumération des comptes | Identifiants incorrects : les deux champs sont signalés sans dire lequel est faux ; « mot de passe oublié » affiche le même message que l'email existe ou non | `screens/sign-in.tsx`, `screens/forgot-password.tsx` |

## RGPD

- Minimisation : aucune position GPS de rider stockée, pas de date de naissance (seulement la date de confirmation de majorité).
- Droit à l'effacement : suppression du compte en cascade, messages anonymisés (testé automatiquement).
- Détails : [politique_rgpd_kruse.md](../politique_rgpd_kruse.md).

## Vérifications

- Tests automatisés des règles de sécurité de l'API : `server/tests/db/auth*.test.js` (identifiants, rotation, réutilisation, limitation de débit).
- `npm audit` : 8 vulnérabilités (7 modérées, 1 haute dans `effect`) signalées le 18/12 par `npm audit --omit=dev` (dépendances de production), à analyser en phase 4.
