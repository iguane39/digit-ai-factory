# Retours forges — digit-ai-marketing — 20261213k

- **Contexte** : report dans PowerPoint des 2 directions retenues par le porteur, proposition 2 de Claude et proposition 2 de Gemini, pour la diapositive de vente de l'offre d'experts IT, Data et IA à temps partagé, le 13/12/2026.
- **Références ledger** : `forge\ledger.jsonl` seq 1549 (entrée `type: retour` vers digit-ai-forge-design) ; seq 1550 (entrée `type: retour` restée au produit).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 13/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 PowerPoint de 2 diapositives ; `oracle-document-imprime` a rendu 15 écarts durs au premier export, dont 9 tenaient à la forme des aplats et non au rendu ; 0 écart après 3 contournements. Ce lot remonte 1 retour à une forge et garde 1 remarque au produit.

---

## oracle-document-imprime (`digit-ai-forge-design`)

Le juge lit chaque aplat d'un PDF par son rectangle englobant, y compris un arc ou un disque.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-237 | mineur | générique | **`oracle-document-imprime` juge un arc ou un disque plein par son rectangle englobant.** Faits : le 13/12/2026, sur la diapositive 20261213b, un anneau en 3 arcs pleins a fait lire « IA » à 1,00:1 sur l'arc sombre, alors que le mot est posé hors de l'arc. Le texte du disque, « 3 à 4 », était dit « dépasser » l'arc sombre de 0,8 × 1,0 po. Des étiquettes à cheval sur le bord d'un disque étaient dites déborder du disque. Le point d'attache d'un lien courbe, au bord d'une carte, était jugé comme une puce décalée de 4,3 pt. Contournements joués : anneau en traits épais, étiquettes hors du carré du disque, points d'attache alignés sur la ligne de l'exemple principal ; PASS ensuite. (ledger seq 1549) | Pour DP2 et DP3, tester l'appartenance d'un texte à la forme réelle de l'aplat (chemin PyMuPDF) plutôt qu'à son rectangle ; pour la règle des puces, écarter une pastille reliée à un trait. |

## Remarques restées au produit

| id | Remarque | Pourquoi elle reste au produit | Généralisable |
|---|---|---|---|
| RM-20 | La garde rm-variable a refusé une suppression dont la cible passait par une variable ; refaite sur le chemin écrit. Les exemples écrits par la session au brief du quatrième tour portaient 2 fois le terme « assistant IA », proscrit par la marque ; `oracle-charte-pptx-semantique` (S5) l'a arrêté avant remise, remplacé par « agent IA ». (ledger seq 1550) | La garde a joué son rôle, et le terme proscrit est une erreur de la session, arrêtée par l'oracle avant toute remise. | généralisable : non |

## Rattachement

Le retour RA-237 vise `digit-ai-forge-design` ; le sidecar le porte au pilot.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `oracle-charte-pptx-semantique` a lu le tableau « On dit / On ne dit pas » de la marque et arrêté « assistant » dans les 2 diapositives avant remise.

## Ordre recommandé

1. RA-237, seul retour du lot.

## La règle qui aurait évité le retour

RA-237 relève de la classe `oracle-faux-positif` : un oracle rend rouge sur un artefact conforme.
