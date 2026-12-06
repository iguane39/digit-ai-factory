# Retours forges — Produit-82 — 20261205o

- **Contexte** : session 0b7e221e du 05/12/2026. Second passage de la porte de stable-20261205a, la version stable qui doit porter le Trio.
- **Références ledger** : `forge\ledger.jsonl` seq 746
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## forge-agents et pilot, publication décalée d'une évolution à deux moitiés

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-146 | bloquant | générique | Second passage de la porte, fini à 23:02 : 4 échecs pour 2 admis. `gabarits/ledger.test.mjs` du pilot publié (38f0a85a) rend 95 PASS, 1 FAIL, rejoué seul : « hors vocabulaire : rectification ». Le type vient de `ledger.mjs` de forge-agents, publié par 870ed84. Sa moitié pilot, b983c843, dort parmi 65 commits locaux non poussés d'une campagne du 05/12. L'autre échec, `oracles/hook-sessions.test.mjs`, rend 31 PASS, 0 FAIL rejoué seul : charge du poste (seq 746). | Une évolution à deux moitiés, forge et pilot, ne pousse sa moitié forge qu'après sa moitié pilot. Le pre-push de forge-agents joue `gabarits/ledger.test.mjs` du pilot publié contre le `ledger.mjs` à pousser. |

## La règle qui aurait évité le retour

RT-146 propose la classe `moitie-forge-publiee-avant-le-pilot`, famille `contrat-interface-forge`, libellé « Moitié forge d'une évolution publiée avant sa moitié pilot ». Le pilot décide de sa création.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (7 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La porte a refusé de publier une version où le pilot et forge-agents ne s'accordent pas, ce qui aurait cassé l'écrivain du ledger chez les produits.

## Ordre recommandé

RT-146 seul.
