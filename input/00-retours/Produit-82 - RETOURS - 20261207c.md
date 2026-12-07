# Retours forges — Produit-82 — 20261207c

- **Contexte** : session 2142689b du 07/12/2026. Étape version-20261207-entete (action A-70) : débordement de l'en-tête du portail entre 2 largeurs de la grille de rendu, mesuré pour 9 rôles par un agent constructeur.
- **Références ledger** : `forge\ledger.jsonl` seq 883
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas du pilot, dossier `_arrivee` des retours.
- **Statut** : remis le 2026-12-07

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## forge-design, grille de rendu et compression d'en-tête

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-171 | majeur | générique | Le 07/12/2026, l'en-tête TCO d'Produit-82 débordait de 1208 à 1320 px selon le rôle : 37 combinaisons rôle-largeur sur 9 rôles, et 61 largeurs pour un administrateur de 2 organisations. `run-oracles-design`, à sa grille 3840, 2560, 1920, 1440, 1024, 768 et 390 px, le jugeait PASS. Au-dessus de ces largeurs, l'en-tête se comprimait sans déborder : 666 px de haut, logo écrasé à 40 px, badge sur 4 lignes, sans qu'aucun juge le relève. Mesure de l'étape : `forge/etapes/version-20261207-entete/releves/mesure-entete-avant-apres.json` (seq 883). | Balayer les largeurs de 1024 à 1600 px par pas de 8 à 16 px pour le débordement horizontal (V1) des en-têtes et barres de navigation ; ajouter un juge de compression qui signale un bloc d'en-tête plus haut que N fois sa hauteur à la largeur de conception. |

## La règle qui aurait évité le retour

RT-171 relève d'une classe à créer, `grille-de-rendu-entre-points-de-rupture`, famille `contrat-interface-forge`.

## Remarques restées au produit

- RT-171, parade locale : mesure Playwright de 1024 à 1600 px par pas de 8 px, 60 pages et 9 rôles, jointe à l'étape ; l'en-tête passe désormais à la ligne dès que son contenu dépasse. Généralisable : oui, porté au tableau ci-dessus.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (9 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La critique d'implémentation a vu juste sur `/espace/comptes` après correction (21 juges sur 21), et elle a relevé à 1024 px un débordement réel et antérieur de la table de l'instance sur `/operateur`.

## Ordre recommandé

RT-171 seul.
