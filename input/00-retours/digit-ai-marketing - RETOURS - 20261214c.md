# Retours forges — digit-ai-marketing — 20261214c

- **Contexte** : question du porteur sur l'impact d'une copie Git sans historique sur les parcours de la journée de formation du 16/12/2026, le 14/12/2026 ; tour de lecture seule.
- **Références ledger** : `forge\ledger.jsonl` seq 1562 (entrée `type: retour` vers digit-ai-factory).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 14/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 tour de lecture de 3 commandes, dont « git tag | wc -l » ; 1 refus du hook de fin de tour. Ce lot remonte 1 retour au pilot.

---

## hook-restitution (`digit-ai-factory`)

Le hook de fin de tour classe une commande de lecture Git comme une écriture.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-239 | mineur | générique | **« git tag \| wc -l » est jugé « commande à effet git tag ».** Faits : le 14/12/2026, pour compter les tags d'une copie de dépôt, la session joue `git tag \| wc -l`, qui ne fait que lister. Le hook de fin de tour juge alors le tour « tour de travail (1 écriture(s), 3 commande(s)) — écrit : commande à effet git tag ». Il refuse la réponse courte (S1, S4) et exige une restitution complète pour une question de lecture. (ledger seq 1562) | Ne compter `git tag` comme effet que s'il porte un nom de tag ou l'une des options `-a`, `-d`, `-f`, `-s`. |

## Remarques restées au produit

Aucune remarque n'est restée au produit sur ce lot.

## Rattachement

Le retour RA-239 vise `digit-ai-factory` ; le sidecar le porte au pilot.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

Aucune confirmation positive sur ce lot.

## Ordre recommandé

1. RA-239, seul retour du lot.

## La règle qui aurait évité le retour

RA-239 relève de la classe `oracle-faux-positif` : un oracle rend rouge sur un artefact conforme.
