# Retours forges — Produit-68 — 20261224h

- **Contexte** : run — run de version `version-20261224-defauts-e2e`, validation de 2 maquettes et traitement des écarts de conformité, le 24/12/2026
- **Références ledger** : `forge/ledger.jsonl` seq 22 ;
- **Références hors run** : aucune entrée hors run sur ce lot
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 24/12/2026

Convention de gravité : bloquant · majeur · mineur.

## pilot (`digit-ai-factory`)

L'écrivain du ledger refuse un type d'entrée qu'un oracle nomme. Le refus est mesuré par la session ; ce lot corrige la référence de ledger de RX-36.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-37 | mineur | générique | Le 24/12/2026, `python forge/ledger.py ecart_page_homonyme --essai` répond « type inconnu ». Le message FAIL de R-32 ter d'`oracle-conformite-projet.mjs` nomme pourtant ce type comme voie de déclaration. Aucun type admis ne porte « ecart ». `forge/ledger.jsonl` seq 22. Ce retour reprend RX-36 du lot 20261224g, qui citait seq 21 par erreur : seq 21 est l'entrée d'une autre session. | Ajouter `ecart_page_homonyme` aux types admis, ou nommer un type admis dans le message de l'oracle. |

## Remarques restées au produit

Aucune remarque n'est restée au produit sur ce lot.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

Aucune confirmation positive sur ce lot.

## Ordre recommandé

1. RX-37, après RX-35 du lot 20261224g.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-37 relève d'un type d'entrée prescrit par un texte et refusé par l'écrivain, classe proposée `type-prescrit-refuse-par-l-ecrivain` : tout type de ledger cité par une référence ou un oracle figure dans la liste admise, et un test le rejoue.
