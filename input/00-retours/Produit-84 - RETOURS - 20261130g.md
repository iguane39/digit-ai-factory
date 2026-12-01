# Retours forges — Produit-84 — 20261130g

- **Contexte** : le 30/11/2026, la session `0c70884f` produit le dashboard de tests de Produit-84 v1.16.0 avec forge_tests, puis le juge avec les oracles du socle avant de le ranger sous `output\`.
- **Références ledger** : `forge\ledger.jsonl` seq 379.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : remis le 2026-11-30
- **Complétude** : 1 entrée `type: retour` écrite au ledger après le lot 20261130f (seq 379), relue le 30/11/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Un dashboard déclaré conforme qui échoue au socle** : la pré-génération de forge_tests dit le gabarit conforme, mais `check_html.py` rend FAIL sur la page produite.

## digit-ai-forge-tests — gabarit du dashboard (forge_tests/livrables)

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RU-32 | majeur | générique | **Dashboard en FAIL au socle HTML.** (1) `output/Produit-88 - Dashboard tests - 20261130b.html` (v1.16.0, 15:29) et `20261130a` (11:33) : `check_html.py` du socle digit-ai-page-html (48 règles, empreinte `9e5c1d9dc43e`) rend FAIL, 2 échecs bloquants L12 (données). (2) Cause : la cellule de chaque pan non mesuré enchaîne 3 segments « clé — valeur » par des points-virgules (« couvrir le pan « data », aujourd'hui NON MESURÉ. Pourquoi : … », idem « migrations »). (3) forge_tests affiche pourtant « [pré-génération §2 bis] PASS — gabarit dashboard conforme aux règles courantes », et le README annonce `check_html.py` PASS ; `run-oracles-design` rend PASS. | Rendre le motif d'un pan non mesuré en liste dans sa cellule ; faire jouer `check_html.py` complet à la pré-génération sur une page qui porte au moins un pan non mesuré. Règle qui aurait évité le retour : la recette du dashboard (README forge-tests), qui ne couvre pas ce cas. Classe proposée : `gabarit-genere-hors-socle`, famille `page-html-socle`. |

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- Aucune remarque n'est restée au produit : le dashboard est un livrable dérivé, laissé tel que forge_tests l'a produit. Généralisable : oui, voir RU-32.

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La garde `SecretDansLeDashboard` a refusé un dashboard produit depuis un arbre qui portait un `.env` : aucun secret n'a quitté le poste.

## Ordre recommandé

1. RU-32 : un livrable de MEP qui échoue au socle se fait refuser à la relecture du dossier.
