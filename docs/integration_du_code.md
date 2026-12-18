# Intégration du code — revue, Definition of Done et merge

**Kruse — Licence CDA 2025/2026 · KS-68**

Comment une modification arrive dans `develop`, puis dans `master`. Le but : que chaque ticket soit intégré de la même façon, et qu'on puisse prouver pour chacun qu'il est réellement terminé.

Les conventions de branches et de commits sont dans [organisation.md](organisation.md#github--versionnement--cicd).

---

## 1. Le circuit d'un ticket

```
Jira : À faire ──► En cours ──────────────► review/test ──────────────► Terminé
                     │                          │                          │
Git :          branche depuis develop     PR ouverte vers develop     PR mergée (squash)
               feature/KS-XX-nom          CI verte + auto-relecture   branche supprimée
```

1. **Démarrer** : passer le ticket en *En cours* ; créer la branche depuis `develop` à jour (`feature/KS-XX-nom`).
2. **Développer** : commits au format `type(périmètre): description KS-XX`. Husky + lint-staged vérifient ESLint et Prettier à chaque commit.
3. **Ouvrir la PR** vers `develop`. Titre au même format que les commits (c'est lui qui deviendra le message du commit final, voir §3). Passer le ticket et ses sous-tâches terminées en *review/test*.
4. **Auto-relecture** avec la checklist du §2, pendant que la CI tourne.
5. **Merger** quand la CI est verte et la checklist complète. La branche est supprimée automatiquement.
6. **Clôturer** : passer en *Terminé* les tickets dont **tous** les critères sont remplis. Un ticket dont un critère attend un test sur l'iPhone reste en *review/test*, avec un commentaire Jira qui dit ce qui reste à faire.

**Toute modification passe par une PR liée à un ticket KS-XX** : `develop` et `master` sont protégées, aucun push direct n'est possible.

---

## 2. Definition of Done

Un ticket est **terminé** quand chaque point ci-dessous est vrai. Cette liste sert aussi de checklist d'auto-relecture de la PR : le projet est mené seul, il n'y a pas d'autre relecteur.

### Fonctionnel

- [ ] Tous les critères d'acceptation du ticket et de ses sous-tâches sont cochés.
- [ ] Le comportement a été vérifié à la main : appel de l'API (`curl`, tests) pour le serveur, simulateur pour le mobile ; sur l'iPhone quand le ticket le demande.
- [ ] Côté mobile : l'écran est conforme à la maquette Figma (ou à la charte s'il n'y a pas de maquette), en thème clair **et** sombre.

### Qualité

- [ ] Tests ajoutés ou mis à jour pour le code serveur modifié, et tous verts (`npm run test:server`, `npm run test:db`).
- [ ] Lint sans erreur (`npm run lint`), formatage conforme (`npm run format:check`), TypeScript sans erreur (`npm run typecheck:mobile`).
- [ ] CI GitHub Actions verte sur la PR.
- [ ] Relecture complète du diff : pas de code mort, pas de `console.log` oublié, pas de `TODO` sans ticket associé.

### Sécurité

- [ ] Aucun secret dans le code ni dans l'historique (`.env` jamais commité ; seuls les `.env.example` le sont).
- [ ] Toute entrée utilisateur est validée (Zod) côté API.
- [ ] Les données personnelles respectent la [politique RGPD](politique_rgpd_kruse.md) (pas de donnée superflue, rien de sensible dans les logs).
- [ ] Nouvelle dépendance : installée avec `npx expo install` côté mobile, et `npm audit` consulté.

### Documentation

- [ ] README, CDC ou charte mis à jour si le ticket les touche.
- [ ] Nouvelles notions TypeScript ajoutées à [typescript_kruse.md](typescript_kruse.md).
- [ ] [Dossier de certification](certification/) mis à jour : journal de bord, et selon le cas décisions techniques, sécurité, difficultés rencontrées.

---

## 3. Stratégie de merge

| Fusion | Méthode | Pourquoi |
|---|---|---|
| Branche de ticket → `develop` | **Squash and merge** | Un ticket = un commit sur `develop`, avec la clé KS-XX dans le message. L'historique se lit comme la liste des tickets livrés, et un ticket se retire d'un seul `git revert` si besoin. Les commits intermédiaires (« fix lint », « oubli ») restent visibles dans la PR mais ne polluent pas `develop`. |
| `develop` → `master` | **Create a merge commit** | Une PR de release par phase terminée. Le commit de merge marque la livraison dans `master`, et les commits des tickets y sont conservés tels quels : chaque ligne de `master` remonte à son ticket. |

Conséquence : le **titre de la PR** devient le message du commit sur `develop`. Il doit donc respecter le format `type(périmètre): description KS-XX`.

> Jusqu'à la PR #16, les PR vers `develop` ont été fusionnées avec un commit de merge. Chaque branche ne contenait qu'un commit, donc le contenu est le même ; la stratégie ci-dessus s'applique à partir de KS-68.

---

## 4. Réglages GitHub

Dans **Settings → General** du dépôt :

| Réglage | Valeur |
|---|---|
| Pull Requests → *Allow merge commits* | ✅ (pour `develop` → `master`) |
| Pull Requests → *Allow squash merging* | ✅, message par défaut : *Pull request title* |
| Pull Requests → *Allow rebase merging* | ❌ |
| Pull Requests → *Automatically delete head branches* | ✅ |

Dans **Settings → Branches** (règles de protection de `develop` et `master`) :

| Règle | Valeur |
|---|---|
| *Require a pull request before merging* | ✅ (0 approbation requise : projet solo) |
| *Require status checks to pass* | ✅, jobs **Lint** et **Tests** |
| *Require branches to be up to date before merging* | ✅ |
