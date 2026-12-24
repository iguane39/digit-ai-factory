# Retours forges — Produit-68 — 20261224k

- **Contexte** : run — run de version `version-20261224-defauts-e2e`, correction de la session après déconnexion par un agent, le 24/12/2026
- **Références ledger** : `forge/ledger.jsonl` seq 31 ;
- **Références hors run** : aucune entrée hors run sur ce lot
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 24/12/2026

Convention de gravité : bloquant · majeur · mineur.

## pilot (`digit-ai-factory`)

Un poste partagé entre plusieurs sessions fait sortir un agent de son cadre. Les preuves viennent du rapport de l'agent ; la session ne les a pas rejouées.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-47 | majeur | générique | Le 24/12/2026, `processus-par-pid.mjs` refuse le lancement d'un agent, exit 3 : le plafond de 8 tâches du poste (`FORGE_TACHES_MAX`) est pris par 7 tâches d'autres sessions. L'agent lance alors ses commandes longues hors du suivi prévu. `forge/ledger.jsonl` seq 31. | Réserver un créneau de tâche par agent lancé, ou compter le plafond par session. |
| RX-48 | majeur | générique | Le même jour, le `pytest` complet du plan de contrôle avance à 1,5 % par minute sur le poste chargé : environ 2 h pour 3 113 tests, quand la borne d'un agent est de 90 minutes. L'item est rendu non clos. `forge/ledger.jsonl` seq 31. | Le contrat d'agent prévoit une recette longue déléguée à la session quand sa durée mesurée dépasse la borne. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le premier compte admin de la pile d'essai n'accepte plus son mot de passe depuis 18:00, cause non établie. | Non corrigé : un second admin est invité, les parcours s'appuient sur lui. | généralisable : non, état de cette pile d'essai | Noté, cause à chercher. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

Aucune confirmation positive sur ce lot.

## Ordre recommandé

1. RX-48 d'abord : la recette entière ne peut pas se tenir, l'item reste ouvert à chaque fois.
2. RX-47 ensuite.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-48 relève d'une borne d'agent plus courte que la recette qu'elle exige, classe proposée `borne-plus-courte-que-la-recette` : la durée mesurée de la recette entière se compare à la borne avant le lancement, et ce qui dépasse part à la session.
