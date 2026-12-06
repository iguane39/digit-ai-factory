# Retours forges — Produit-82 — 20261205p

- **Contexte** : session 5ca07d7e du 05/12/2026. Fin de l'étape des intentions : avance de la branche principale et critique du rendu des 3 écrans restants.
- **Références ledger** : `forge\ledger.jsonl` seq 750, 751
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## Pilot, attribution des indices d'un livrable daté

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-147 | majeur | générique | `scripts/allouer-indice.mjs --dossier forge/etapes/tests --prefixe rapport- --jour 20261205` rend « a » alors que `rapport-20261205.json` (13:09) et `rapport-20261205b.json` (18:46) existent : un nom daté sans lettre ne compte pas comme l'indice a. Deux sessions du même produit ont écrit chacune un `rapport-20261205.json`. L'avance de la branche principale aurait écrasé le fichier non suivi de 13:09 sans le contrôle de recouvrement joué à la main ; parade : renommage en c, commit 2b02b06 (seq 750). | L'allocateur compte un nom daté sans lettre comme l'indice a. `forge_tests --sortie` refuse d'écrire sur un rapport existant du même jour. |

## forge-agents, type d'agent d'une critique de rendu sur instance servie

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-148 | mineur | générique | La critique d'implémentation sur instance servie (`run-oracles-design.mjs --instance`) confiée au type `verificateur` est refusée en 19 s, sans aucun jeu : monter la pile écrit `runtime/piles/<nom>`, les comptes jetables écrivent dans la base, et la fiche du type interdit toute écriture hors du dossier temporaire. Rien dans la fiche ne dit que ce geste revient au `constructeur` ; relancé sous ce type (seq 751). | La fiche du `verificateur` nomme les gestes qui écrivent hors du dossier temporaire (pile servie, comptes jetables) et renvoie au `constructeur` sans droit sur le code. |

## La règle qui aurait évité le retour

RT-147 propose la classe `indice-date-sans-lettre-ignore`, famille `versionnement-livrable`, libellé « Nom daté sans lettre ignoré par l'allocateur d'indices ». RT-148 propose la classe `type-agent-incompatible-avec-le-geste`, famille `contrat-interface-forge`, libellé « Geste confié à un type d'agent dont la fiche l'interdit ». Le pilot décide de leur création.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (7 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le contrôle de recouvrement avant l'avance rapide (fichiers de la branche contre fichiers locaux, suivis ou non) a trouvé la collision avant qu'elle n'écrase un rapport.

## Ordre recommandé

RT-147, puis RT-148.
