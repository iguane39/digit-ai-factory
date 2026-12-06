# Retours forges — Produit-82 — 20261205m

- **Contexte** : session 0b7e221e du 05/12/2026. Diagnostic de la porte rouge de stable-20261205a, qui corrige le lot 20261205l.
- **Références ledger** : `forge\ledger.jsonl` seq 735
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## Pilot, porte de version stable

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-143 | majeur | générique | Ce retour corrige RT-142 du lot 20261205l : la cause supposée, c4cf91eb, est fausse. Rejouée seule au commit publié 38f0a85a, `oracles/hook-ouverture.test.mjs` rend 122 PASS, 0 FAIL à 20:34. Le rouge de la porte, dans la recette complète puis rejouée seule, suit la charge du poste : cette recette porte des bornes de durée réglées sur un témoin (TF-2511). La porte ne garde que la ligne `[ECHEC]` : le cas rouge et le facteur de charge mesuré sont perdus. Il a fallu rejouer la recette à la main pour l'apprendre, et l'essai de 6 h 56 se rejoue en entier (seq 735). | La porte écrit dans son rapport la sortie complète de chaque recette rouge, avec le facteur de charge mesuré. Une recette rouge rejouée seule se rejoue une seconde fois après une pause, avant de compter au cliquet. |

## La règle qui aurait évité le retour

RT-143 relève de la classe `oracle-faux-positif` : un verdict rouge porté par la charge du poste, pas par le code.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (7 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La recette du hook d'ouverture dit son facteur de charge dans sa sortie (TF-2511), ce qui a permis de lire la cause en un rejeu.

## Ordre recommandé

RT-143 seul ; il annule la proposition de RT-142.
