# Retours forges — Produit-82 — 20261205l

- **Contexte** : session 0b7e221e du 05/12/2026. Publication d'une version stable qui porte le Trio à tous les produits (réponse du porteur à D-90, option a, puis « A2 »).
- **Références ledger** : `forge\ledger.jsonl` seq 734
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## Pilot, porte de version stable

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-142 | bloquant | générique | `publier-version-stable.mjs --essai` a rendu la porte rouge pour stable-20261205a après 24 949 s : 3 échecs à la recette du pilot pour 2 admis par stable-20261203a. L'échec nouveau est `oracles/hook-ouverture.test.mjs`, rouge dans la recette complète puis rouge rejoué seul, au commit publié 38f0a85a. Les 2 autres sont les échecs « parc réel » déjà admis. Le commit c4cf91eb du 03/12 a touché la ligne des gates de `oracles/hook-ouverture.mjs` et a été poussé sans que la recette complète soit relue avant l'envoi. Effet : aucune version stable depuis le 03/12, le Trio n'atteint pas les produits (seq 734). | Le pre-push du pilot joue la recette de chaque `*.test.mjs` voisin d'un fichier modifié sous `oracles/`, au lieu de laisser la recette complète tourner en arrière-plan après l'envoi. |

## La règle qui aurait évité le retour

RT-142 propose la classe `recette-voisine-non-jouee-avant-envoi`, famille `hook-ou-gate`, libellé « Recette du fichier modifié non jouée avant l'envoi ». Le pilot décide de sa création.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (7 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La porte a tenu : aucun tag n'a été posé sur la porte rouge, et la recette instable des sessions a été rejouée seule puis sortie du cliquet, comme le script le prévoit.

## Ordre recommandé

RT-142 seul.
