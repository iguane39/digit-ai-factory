# Retours forges — Produit-84 — 20261130f

- **Contexte** : le 30/11/2026, la session `0c70884f` cherche le dashboard de tests pour le porteur, constate que la copie racine du produit diverge de GitHub depuis le 29/10, puis la réaligne à la demande du porteur.
- **Références ledger** : `forge\ledger.jsonl` seq 369.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : remis le 2026-11-30
- **Complétude** : 1 entrée `type: retour` écrite au ledger après le lot 20261130e (seq 369), relue le 30/11/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Une copie racine figée pendant un mois** : le code passait par des worktrees, `env/dev` et des pull requests vers `main` sur GitHub, tandis que la racine du produit restait sur un `main` local jamais resynchronisé.

## digit-ai-factory — oracles/hook-ouverture.mjs (relevé « Fraîcheur du dépôt de ce produit », TF-1642)

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RU-31 | majeur | générique | **Racine du produit divergente sans remède en un geste.** (1) Dernier tirage de la racine : 29/10/2026 à 18:03 (`git reflog`). (2) Du 29/10 au 13/11, 10 pull requests `env/dev → main` fusionnées sur GitHub (`gh pr list --state merged`) ; au 30/11, `main` local avait 86 commits de retard et 9 commits de journal jamais poussés. (3) Le relevé d'ouverture le disait (« DIVERGE … 86 commit(s) de retard, 9 d'avance ») mais prescrivait seulement de lire `origin/main`, et ne signalait pas que la racine n'était pas sur la branche de travail (`env/dev`). (4) Le porteur l'a découvert en demandant le dashboard de tests ; `git merge-tree` montrait une fusion sans conflit, faite ensuite en un tour (env/dev 45885b3). | À l'ouverture, quand la racine diverge ou n'est pas sur la branche de travail déclarée du produit, mesurer la fusion par `git merge-tree` et proposer le réalignement en un geste, au lieu du seul conseil de lecture. Règle qui aurait évité le retour : TF-1642, partielle. Classe : `analyse-de-depot-sur-copie-perimee`. |

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- Aucune remarque n'est restée au produit : le réalignement est fait, la cause relève du relevé d'ouverture. Généralisable : oui, voir RU-31.

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La mesure de divergence à l'ouverture (TF-1642) a donné les bons chiffres et a permis d'expliquer le retard en une commande.

## Ordre recommandé

1. RU-31 : sans remède en un geste, une racine figée fait tester et auditer un code vieux d'un mois.
