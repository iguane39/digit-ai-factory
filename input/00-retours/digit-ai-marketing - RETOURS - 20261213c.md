# Retours forges — digit-ai-marketing — 20261213c

- **Contexte** : correction du porteur sur la lisibilité du catalogue d'exercices de découverte de la journée de formation du 16/12/2026 : trop de texte, des puces et sous-puces attendues, règle déjà donnée, le 13/12/2026.
- **Références ledger** : `forge\ledger.jsonl` seq 1496 (entrée `type: retour`, correction du porteur) ; seq 1497 (entrée `type: retour` vers le pilot).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 13/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 18 fiches à 8 champs chacune, écrites en prose dans une seule puce ; `oracle-ecriture` PASS avec, en A_REJOUER, 25 paragraphes longs, 25 phrases longues et 4 énumérations en prose. Après correction : 0 paragraphe long. Ce lot remonte 1 retour à une forge et garde 1 remarque au produit.

---

## oracle-ecriture (`digit-ai-factory`)

Les constats EC-14 d'un écrit destiné à un tiers restent en A_REJOUER, sans effet sur le verdict ni sur le préjugement de la restitution.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-236 | majeur | générique | **`oracle-ecriture` rend PASS un document destiné à un tiers dont les fiches tiennent chacune 8 champs dans un paragraphe.** Faits : le 13/12/2026, sur le catalogue d'exercices de découverte 20261213a, l'oracle sort en 0 avec EC-14-paragraphe 25 passages, EC-14-phrase 25 et EC-14-enumeration 4, tous en A_REJOUER. Le préjugement de la restitution ne les affiche pas. Le porteur a dû redire, avec reproche, la règle E-11 posée le 17/10/2026 (« lorsqu'il y avait des listes, il devait y avoir des puces et sous-puces affichées »). (ledger seq 1496, 1497) | Rendre EC-14-paragraphe bloquant pour un écrit destiné à un tiers, ou faire remonter ses passages dans les avertissements du préjugement de la restitution qui lie ce document en « Livré ». |

## Remarques restées au produit

| id | Remarque | Pourquoi elle reste au produit | Généralisable |
|---|---|---|---|
| RM-12 | La session a écrit les 18 fiches en prose en reprenant le format du catalogue de la proposition antérieure, sans traiter les passages EC-14 que l'oracle lui montrait. (ledger seq 1496) | La règle était connue et le constat affiché dans la sortie de l'oracle : le défaut vient de la session, qui l'a désormais en mémoire. | généralisable : non |

## Rattachement

Le retour RA-236 vise `digit-ai-factory` ; le sidecar le porte au pilot.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Les passages EC-14 nomment la ligne et l'extrait de chaque paragraphe long : la correction a pu se faire passage par passage, puis se vérifier à 0.

## Ordre recommandé

1. RA-236, seul retour du lot.

## La règle qui aurait évité le retour

RA-236 relève de la classe `texte-long-non-structure` : un texte qui informe un lecteur porte des paragraphes longs ou des énumérations en prose, et l'oracle d'écriture rend PASS.
