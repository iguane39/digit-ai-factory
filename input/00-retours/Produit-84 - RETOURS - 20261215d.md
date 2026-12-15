# Retours forges — Produit-84 — 20261215d

- **Contexte** : le 15/12/2026, le porteur refuse la page de questions à la plateforme Azure (« Ce fichier HTML ne respecte pas non plus les règles de la Factory ») ; la session l'avait bâtie sur le socle du skill `client-a-page-html` au lieu du socle `digit-ai-page-html` que nomme le `CLAUDE.md` du produit.
- **Références ledger** : `forge\ledger.jsonl` seq 447.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : a_remettre
- **Complétude** : 1 entrée `type: retour` écrite au ledger depuis le lot 20261215c (seq 447), relue le 15/12/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Deux socles HTML concurrents au poste** : le skill `client-a-page-html` se déclenche en contexte Client-A et fournit un boilerplate sans bascule sombre, sans icône d'onglet, sans indice daté au titre et avec des polices distantes ; le socle de la Factory les exige.

## digit-ai-factory — routage des pages HTML d'un produit client

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-66 | majeur | générique | **Le socle Client-A a pris la place du socle de la Factory.** La version a de la page, bâtie sur `client-a-page-html`, passait son propre `check_html.py` ; le `check_html.py` de `digit-ai-page-html` y relevait A1 (polices distantes), A2 (icône d'onglet), A4 (indice daté), L6, L7 et l'absence de bascule sombre (G1). Le porteur l'a refusée. La version b, refaite sur le boilerplate de `digit-ai-page-html`, passe `check_html.py`, `run-oracles-design.mjs --rendu` et `run-oracles.mjs`. | Aligner `client-a-page-html` sur le socle de la Factory (bascule S-G1, A1, A2, A4), ou faire renvoyer ce skill vers `digit-ai-page-html` quand le projet est un produit de la Factory. |

## La règle qui aurait évité le retour

- **`socle-html-concurrent`** (classe à créer, famille `skill-ou-oracle-non-invoque`) : dans un produit de la Factory, une page HTML part du boilerplate du socle que nomme le `CLAUDE.md`, même quand un skill de client se déclenche aussi.

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause.

## Documents mûrs

- **« CDC - Rapport d'audit POC-to-Prod »** (5 versions, du 04/11 au 01/12) : reste au produit, parce que sa forme est celle du gabarit de forge-audit et de la porte du client Client-A ; ses écarts sont remontés par RU-35 (lot 20261201c).

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La critique d'implémentation avec rendu, jouée aussi sur les états ouverts des dépliants, a trouvé les débordements à 390 px que la lecture du code ne voyait pas.

## Ordre recommandé

1. RT-66 : il évite qu'un livrable client parte sur un socle qui ne tient pas les règles de la Factory.

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- Rien à dire : aucune remarque restée au produit dans ce lot. Généralisable : non.
