# Retours forges — Produit-94 — 20261223b

- **Contexte** : audit complet du produit du 23/12/2026, conduit avec forge-audit par 7 groupes de dimensions (hors run) ; retours de l'assemblage et du rendu
- **Références ledger** : `forge\hors-run.jsonl` seq 2, 3 ; (entrées `type: retour`)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-23

---

2 retours vont à la forge d'audit. Aucune remarque ne reste au produit.

## forge-audit (`digit-ai-forge-audit`)

Le rapport rendu passe les portes de la forge et échoue à celles du socle de page ; le contrat des groupes laisse 3 formes libres que le rendu ne tolère pas.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-2 | majeur | générique | Le rapport rendu par `tools/build-rapport.mjs` (gabarit `gd-rapport-audit-poc-to-prod` 1.1.1) passe `verifier-rapport-html` et `run-oracles-design`, puis échoue à `check_html.py` du socle `digit-ai-page-html` : 220 échecs bloquants (L3 165, L27 27, L6 9, L1 7, L10 6, L19 2, A4 1, L26 1, L30 1, L37 1). `render_page.py` rend 6 bloquants V16 (badges Partiel, Non conforme, À évaluer indiscernables) et un placeholder rogné (`input.adr-search`). Le hook page-html du produit réclame aussi un journal d'oracles, une `REVUE.md` et un historique du document, absents du gabarit (hors-run seq 2) | Aligner le gabarit du rapport sur le socle, ou déclarer le rapport de forge-audit hors du périmètre du hook page-html avec son motif. Règle qui aurait évité le retour : `verifier-rapport-html` joue `check_html.py` et `render_page.py` sur le gabarit avant la publication de la forge |
| RA-3 | majeur | générique | Le contrat rendu par `tools/build-contrat-instruction.mjs` ne fixe ni la casse de `dimensions[].criticite`, ni la règle de `gate1b`, ni le type de `actions[].verification`. 7 groupes ont rendu la criticité en 3 casses ; 5 dimensions notées 2 étaient en `reserve` et 10 en `nogo` ; 18 actions portaient `verification` en objet, rendu en 36 mentions « [object Object] ». `estBloquant` de `tools/rapport-engine.mjs` compare `criticite` à `'Fatal'`. `build-rapport-data.mjs` et `verifier-rapport.mjs` ont tout accepté, exit 0 (hors-run seq 3) | Écrire au gabarit du contrat les valeurs admises de `criticite` dans la casse du référentiel, la règle de `gate1b` (nogo si score de 2 ou moins, ou criticité Fatal) et `verification` en chaîne ; les faire juger par `build-rapport-data.mjs --groupe` et par `core/schemas/sortie-groupe.schema.json` |

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

- Rapport d'audit (`output/05-audits/FitRetail - Produit-94 - Rapport d'audit - 20261223b.html`) : produit depuis le gabarit `gd-rapport-audit-poc-to-prod` 1.1.1 de forge-audit ; ce que le gabarit a coûté est porté par RA-2.

## Documents mûrs

- « RAG_Reponses » (5 versions datées sous `output/`) : reste au produit, parce que c'est une sortie de script d'évaluation propre à ce produit, déjà déclarée au lot 20261223a.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Ordre recommandé

1. RA-3 : 3 lignes au gabarit du contrat et au schéma ; elles évitent une harmonisation à la main à chaque audit par groupes.
2. RA-2 : alignement du gabarit, plus long ; à défaut, une exemption déclarée lève le bruit du hook.

## La règle qui aurait évité le retour

- RA-2 : classe proposée `gabarit-de-forge-hors-socle-de-page`. Règle : un gabarit HTML de forge est jugé par les oracles du socle de page avant sa publication.
- RA-3 : classe proposée `contrat-de-groupe-sans-forme-de-champ`. Règle : tout champ que le moteur de rendu compare ou affiche a sa forme écrite au contrat et jugée à l'arrivée de la sortie.
