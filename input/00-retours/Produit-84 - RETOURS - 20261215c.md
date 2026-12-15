# Retours forges — Produit-84 — 20261215c

- **Contexte** : le 15/12/2026, la session `0675db8d` écrit une page HTML de questions à l'équipe plateforme Azure, dans la forme des demandes à un tiers, et la fait juger par les oracles du pilot.
- **Références ledger** : `forge\ledger.jsonl` seq 445.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : a_remettre
- **Complétude** : 1 entrée `type: retour` écrite au ledger depuis le lot 20261215b (seq 445), relue le 15/12/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Le juge des demandes à un tiers ne lit pas une page HTML** : il a rendu « 4 parties absentes » sur une page dont les titres sont exactement ceux du gabarit.

## digit-ai-factory — oracle-demande-tierce

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-65 | mineur | générique | **`oracle-demande-tierce.mjs` ne juge pas une demande en HTML.** Il cherche chaque titre de partie seul sur une ligne ; sur la page du 15/12/2026, dont les `<h2>` portent « Prochaines étapes », « Statut et impacts des actions », « Étapes suivantes » et « Vérification finale », il rend T1 FAIL. Le texte extrait de la page par un script rend ensuite PASS sur T1 à T5. | Lire les titres `h1` à `h3` d'une page HTML comme des lignes de titre, ou documenter l'extraction dans `gabarits/DEMANDE-TIERCE.md`. |

## La règle qui aurait évité le retour

- **`juge-aveugle-au-format`** (classe à créer, famille `skill-ou-oracle-non-invoque`) : un juge de forme qui ne lit qu'un format rend un faux échec sur un autre format admis pour le même livrable.

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause.

## Documents mûrs

- **« CDC - Rapport d'audit POC-to-Prod »** (5 versions, du 04/11 au 01/12) : reste au produit, parce que sa forme est celle du gabarit de forge-audit et de la porte du client Client-A ; ses écarts sont remontés par RU-35 (lot 20261201c).

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La critique d'implémentation avec rendu a fait converger la page en 6 passes, chaque refus donnant sa correction : conteneur de lecture, sommaire fixe, chapeaux de chapitre.

## Ordre recommandé

1. RT-65 : il évite une extraction à la main pour chaque demande remise en HTML.

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- Rien à dire : aucune remarque restée au produit dans ce lot. Généralisable : non.
