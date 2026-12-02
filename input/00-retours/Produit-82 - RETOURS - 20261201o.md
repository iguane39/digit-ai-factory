# Retours forges — Produit-82 — 20261201o

- **Contexte** : 2 consignes d'agents écrites par l'orchestrateur le 01/12/2026 pour l'action A-15 (carte du code, piles isolées), lancées à 20:42.
- **Références ledger** : `forge\ledger.jsonl` seq 602
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, consignes d'agents écrites par un orchestrateur de produit

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-112 | mineur | générique | `CONSIGNE-GOULOTS-CARTE.md` et `CONSIGNE-GOULOTS-PILES.md` ne portent ni le dossier temporaire, ni la raison de l'affectation à Opus, ni la version de départ, que TF-2663 exige. La relecture d'intention (`relecture-intention.mjs --preparer consigne`) n'a pas été jouée : le hook l'a signalée en alerte au lancement, sans bloquer. L'agent de la carte l'a relevé dans son verdict d'arbitre. Preuve : seq 602. | Un gabarit de consigne d'agent au pilot, avec ces 3 rubriques pré-remplies par un script ; la relecture d'intention jouée par ce script avant le lancement. |

## La règle qui aurait évité le retour

Classe proposée `consigne-d-agent-sans-rubriques-de-lancement`, famille `gabarit-document` : une consigne d'agent naît d'un gabarit qui porte ses rubriques obligatoires.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le verdict d'arbitre demandé par le contrat d'agent a fait remonter le manque à la première remise.

## Ordre recommandé

RT-112 seul.
