# Retours forges — Produit-84 — 20261215e

- **Contexte** : le 15/12/2026, le porteur refuse la version b de la page de questions à la plateforme Azure (« ce n'est pas ça les listes en accordéon […] la liste accordéon n'est pas là ») ; la session avait rendu les 12 questions repliables en grille de cartes sur 2 à 4 colonnes.
- **Références ledger** : `forge\ledger.jsonl` seq 449.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : a_remettre
- **Complétude** : 1 entrée `type: retour` écrite au ledger depuis le lot 20261215d (seq 449), relue le 15/12/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Une grille de cartes repliables prise pour une liste en accordéon** : la demande disait « liste et accordéons pour les détails » ; la session a posé 12 `<details>` en grille de 2 à 4 colonnes pour tenir L2 (conteneur centré) et V23 (75 % de la largeur), et tous les oracles du socle ont rendu PASS sur cette forme.

## digit-ai-page-html — composant liste en accordéon

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-67 | majeur | générique | **Aucun composant liste en accordéon au socle.** La version b (`output/09-courriers/old/…20261215b.html`) passait `check_html.py`, `run-oracles-design.mjs --rendu` (4 rendus) et `run-oracles.mjs` ; le porteur l'a refusée parce que la liste en accordéon n'y était pas. La version c, en lignes empilées pleine largeur (chevron, numéro, titre, thème, « Tout déplier »), passe les mêmes contrôles. | Ajouter au socle un composant liste en accordéon (CSS, script « Tout déplier / Tout replier », impression dépliée), et une règle : une demande de liste en accordéon se rend en lignes empilées, jamais en grille de cartes. |

## La règle qui aurait évité le retour

- **`forme-composant-demande`** (classe à créer, famille `skill-ou-oracle-non-invoque`) : un composant nommé par le porteur (liste en accordéon, onglets, frise) se rend sous sa forme reconnue, et un oracle ne remplace pas la vérification de cette forme sur capture.

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause.

## Documents mûrs

- **« CDC - Rapport d'audit POC-to-Prod »** (5 versions, du 04/11 au 01/12) : reste au produit, parce que sa forme est celle du gabarit de forge-audit et de la porte du client Client-A ; ses écarts sont remontés par RU-35 (lot 20261201c).

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `render_page.py` a refusé (L2) le chapeau de la liste calé à gauche ; la sortie qu'il proposait, le chapeau à la largeur de la liste, a passé.

## Ordre recommandé

1. RT-67 : il évite une page refusée pour une forme de composant que les oracles ne jugent pas.

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- Rien à dire : aucune remarque restée au produit dans ce lot. Généralisable : non.
