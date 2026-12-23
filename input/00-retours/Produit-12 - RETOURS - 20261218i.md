# Retours forges — Produit-12 — 20261218i

> Annoté par le pilot le 23/12/2026 (D-247 (a), appliquée à sa récidive) : les noms de tiers du cabinet servi par le produit (correspondants, sociétés, propriétaires, locataire, gestionnaire, adresse de boîte) sont remplacés par leur rôle ; le dépôt du pilot est public.

- **Contexte** : run Produit-12-20260906a — étude de bout en bout du traitement des mails du 18/12/2026, après la mise en production de la 0.9.17, sur la demande du porteur d'étudier tout le processus au regard des intentions et de la méthode ISTO ; production lue en lecture seule
- **Références ledger** : `forge\ledger.jsonl` seq 880, 881, 882, 883, 884, 885 (6 retours, destinataire produit), seq 886 à 890 (D-311 à D-315 posées)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-18

---

L'étude `output\04-evolutions\Produit-12 - Étude - Trous du traitement des mails - 20261218c.md` suit le mail de la relève à la mesure de l'usage. 41 brouillons sur 334 de sort connu ont été envoyés. Elle trouve cinq trous que la lecture par retour ne faisait pas voir, et une friction d'écriture du ledger. Les valeurs actuelles de la cascade datent du 02/10/2026. 28 types sur 28 rédigent, et 174 brouillons n'ont jamais été envoyés. La 0.9.17 dépose le brouillon chez le gestionnaire sans avis. La file de revue n'a jamais servi. Plusieurs sessions mènent chacune leur version. Les six retours portent sur le produit ; aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger, la réservation de décision et l'allocation d'indice ont rendu leur résultat sans friction imputable à une forge. Les deux entrées en double encodage (seq 877 et 878) ont été écrites par d'autres sessions, par un écrivain que l'étude n'a pas identifié : le retour seq 885 reste au produit tant que l'outil fautif n'est pas connu.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Valeurs actuelles de la cascade figées au 02/10/2026, aucune version ne vise un indicateur (seq 880) | non corrigée : D-312 posée | oui, en question | reste au produit ; un autre produit du parc dont la cascade n'a pas d'historique aurait le même défaut, à examiner si un second produit le montre |
| Réponse attendue décidée mail par mail, classement payé pour des mails écartés ensuite (seq 881) | non corrigée : D-313 posée | non | reste au produit, parce que la typologie est celle du cabinet |
| Brouillon de la 0.9.17 déposé chez le gestionnaire sans avis (seq 882) | non corrigée : D-311 posée | non | reste au produit |
| File de revue manuelle jamais utilisée (seq 883) | non corrigée : D-314 posée | non | reste au produit |
| Une version par session et par retour, et une décision par correction (seq 884) | non corrigée : D-315 posée | oui, en question | reste au produit ; à remonter au pilot si la règle « une version à la fois » est adoptée |
| Deux entrées du ledger en double encodage (seq 885) | non corrigée : écrivain à identifier | non | reste au produit tant que l'outil fautif n'est pas connu |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict ; aucun document neuf sur ce lot.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres Correspondant-A | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres Correspondant-B | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees Correspondant-A | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees Correspondant-B | 5 | reste au produit, pour la même raison |
| Dashboard tests | 7 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : la production n'a été que lue, base ouverte en lecture seule.

## Confirmations positives

Mesurer chaque étape sur la même fenêtre de 14 jours a fait voir les deux goulots, le lien au tiers et la décision de répondre, qu'aucun retour isolé ne montrait.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.
