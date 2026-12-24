# Retours forges — Produit-68 — 20261224d

- **Contexte** : run — run de version `version-20261224-defauts-e2e`, jugement de sécurité de la branche d'intégration, le 24/12/2026
- **Références ledger** : `forge/ledger.jsonl` seq 10 ;
- **Références hors run** : aucune entrée hors run sur ce lot
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 24/12/2026

Convention de gravité : bloquant · majeur · mineur.

## websec (`digit-ai-forge-websec`)

L'oracle des dépendances ne juge pas un projet JavaScript géré par pnpm.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-28 | majeur | générique | Le 24/12/2026, `node oracle-sca.mjs portail --json-only` rend SKIP, code de sortie 2, sur un dossier Next.js qui porte `pnpm-lock.yaml` : « manifeste npm incomplet (package.json et package-lock.json requis ensemble) — écosystème npm non audité ». Le même oracle rend 7 dépendances Python vulnérables sur le dossier voisin `plan-de-controle`. Les dépendances JavaScript du produit ne sont jugées par aucun oracle. `forge/ledger.jsonl` seq 10. | Reconnaître `pnpm-lock.yaml` par `pnpm audit --json` ; ou envelopper `osv-scanner`, que l'oracle cite déjà dans `non_juge` ; fixture : dossier à `pnpm-lock.yaml`, verdict jugé. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| `oracle-workflows` rend 17 constats sur `ci.yml` et `outil-archives-windows.yml`, antérieurs à la branche ; `oracle-sca` rend 7 dépendances vulnérables dans `uv.lock`, inchangé par la branche. | À porter au porteur comme constats de sécurité antérieurs ; le workflow ajouté par les lots, `e2e-pile.yml`, n'a aucun constat. | non : état de ce dépôt | Noté, présenté dans la restitution du tour. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `oracle-workflows` ne rend aucun constat sur le workflow `e2e-pile.yml`, épinglé par SHA après le jugement de forge_tests du 23/12.

## Ordre recommandé

1. RX-28 seul : un pan entier de dépendances reste sans jugement de sécurité.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-28 relève d'un oracle qui ne connaît qu'un gestionnaire de paquets par écosystème, classe proposée `oracle-un-seul-gestionnaire` : le verrou de pnpm et celui de yarn sont des manifestes verrouillés au même titre que celui de npm.
