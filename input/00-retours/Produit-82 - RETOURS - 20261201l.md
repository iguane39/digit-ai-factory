# Retours forges — Produit-82 — 20261201l

- **Contexte** : préjugement de la restitution du 01/12/2026 à 20:31, sur l'application des remèdes aux goulots.
- **Références ledger** : `forge\ledger.jsonl` seq 591
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, oracle-synthese

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-108 | majeur | générique | S8 de `oracles/oracle-synthese.mjs` (l. 1323) a refusé la puce « Classe : mesure qui ne reconnaît qu'une forme d'un fait consigné sous plusieurs ». Le mot y est un nom, pas un participe de complétion. Le message ne cite pas la puce : il a fallu 4 préjugements et la lecture du code de l'oracle pour la trouver. Preuve : seq 591. | Ne compter « fait » que précédé d'un auxiliaire, et citer la puce en défaut, comme S35 le fait déjà. |

## La règle qui aurait évité le retour

RT-108 relève de la classe `oracle-faux-positif` : un contrôle lexical juge le temps du verbe, et tout refus cite le passage qu'il refuse.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le code de S8 commente chaque tournure déjà retirée, ce qui a permis de trouver la cause en une lecture.

## Ordre recommandé

RT-108 seul.
