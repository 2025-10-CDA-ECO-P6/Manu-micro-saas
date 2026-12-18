# Dossier de certification — Kruse

**Licence Concepteur Développeur d'Applications (RNCP37873) — 2025/2026**

Ce dossier rassemble les preuves du travail réalisé sur Kruse, l'application mobile de balades à moto, pour la rédaction du dossier de projet et la préparation de l'oral. Il est mis à jour à chaque ticket terminé.

| Fichier | Contenu |
|---|---|
| [01-journal-de-bord.md](01-journal-de-bord.md) | Chronologie du projet, ticket par ticket : ce qui a été fait, pourquoi, et la PR correspondante |
| [02-competences-cda.md](02-competences-cda.md) | Les 11 compétences du référentiel, avec les réalisations et fichiers qui les prouvent |
| [03-decisions-techniques.md](03-decisions-techniques.md) | Les choix techniques argumentés (contexte, options, décision, conséquences) |
| [04-securite.md](04-securite.md) | Les mesures de sécurité mises en place, côté API et côté mobile, rattachées à l'OWASP |
| [05-difficultes-et-solutions.md](05-difficultes-et-solutions.md) | Les problèmes rencontrés et la façon dont ils ont été résolus |

## Où trouver le reste

| Sujet | Document |
|---|---|
| Besoin, personas, user stories | [expression_du_besoin.md](../expression_du_besoin.md), [Kruse-personas.md](../Kruse-personas.md), `user_stories_kruse.docx` |
| Cahiers des charges | [cahierDesCharges/](../cahierDesCharges/), [cdc_technique_v5.md](../cdc_technique_v5.md) |
| Conception UML | [casUtilisation/](../casUtilisation/), [diagSeq/](../diagSeq/) |
| Données | [MCD/](../MCD/) (MCD, MLD, MPD v1 et v2) |
| RGPD | [politique_rgpd_kruse.md](../politique_rgpd_kruse.md) |
| Interface | [charte_graphique.md](../charte_graphique.md), maquettes Figma « MotoConnect POC - Wireframes » |
| Organisation | [organisation.md](../organisation.md) |
| TypeScript (fiche d'apprentissage) | [typescript_kruse.md](../typescript_kruse.md) |
| Lancer le projet | [README.md](../../README.md), [mobile/README.md](../../mobile/README.md) |

## Outils de suivi

- **Jira** (projet KS) : un ticket par tâche, découpé en sous-tâches, avec des critères d'acceptation. Workflow : À faire → En cours → review/test → Terminé.
- **GitHub** (`2025-10-CDA-ECO-P6/Manu-micro-saas`) : une branche et une Pull Request par ticket, CI GitHub Actions sur chaque PR.
- **Figma** : maquettes de référence de l'interface (9 écrans, thèmes sombre et clair).

## Méthode de travail et assistance

Le développement a été réalisé avec l'assistance d'un agent IA de programmation (Claude Code). Chaque ticket suit la même boucle : lecture du ticket et de ses critères, proposition et explication du code, vérifications automatiques (lint, types, tests), test manuel dans le simulateur, puis validation et merge de la PR par moi. Les notions nouvelles (TypeScript notamment) sont expliquées au fil des tickets et consignées dans [typescript_kruse.md](../typescript_kruse.md) pour que je puisse les présenter et les défendre.
