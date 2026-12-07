# Retours forges — Produit-68 — 20261207e

- **Contexte** : autre — relecture à charge par le Trio du prompt de l'étude du paramétrage du RAG, le 07/12/2026, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 14 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : a_remettre

Convention de gravité : bloquant · majeur · mineur.

Aucun retour à porter aux forges sur ce lot : la seule friction du tour était un refus justifié d'un hook.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le hook `garde rm-variable` a refusé `rm -rf "$B"` sur le dossier jetable de relecture du Trio (hors-run seq 14). | Commande réécrite sans suppression, dossiers créés par `mkdir -p`. | non | Comportement attendu du garde-fou : rien à changer. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le refus du hook `garde rm-variable` nommait la voie permise, une commande sans variable dans la cible, et rien n'a été exécuté avant la réécriture.

## Ordre recommandé

Aucun retour à ordonner sur ce lot.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Aucune : la règle existait (le hook `garde rm-variable`) et elle a joué.
