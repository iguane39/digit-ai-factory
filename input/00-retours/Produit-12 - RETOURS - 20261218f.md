# Retours forges — Produit-12 — 20261218f

> Annoté par le pilot le 23/12/2026 (D-247 (a), appliquée à sa récidive) : les noms de tiers du cabinet servi par le produit (correspondants, sociétés, propriétaires, locataire, gestionnaire, adresse de boîte) sont remplacés par leur rôle ; le dépôt du pilot est public.

- **Contexte** : run Produit-12-20260906a — étude des trous du traitement des mails du 18/12/2026, menée sur la demande du porteur « Exécute le prompt » (prompt de la revue L99 20261218a) : registre des retours du matin, suivi de chaque mail dans le code, rattachement de chaque correction à la cascade du produit, production lue en lecture seule
- **Références ledger** : `forge\ledger.jsonl` seq 844, 845, 846, 847, 848, 849, 850 (7 retours, destinataire produit), seq 851 à 856 (D-300 à D-305 posées)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-18

---

L'étude `output\04-evolutions\Produit-12 - Étude - Trous du traitement des mails - 20261218b.md` trouve sept trous de processus que la 0.9.16 laisse ouverts. Le lien d'un mail se pose encore sur un mot vide ou sur un dossier « 0000-00 » : les mails éseis 1318 et 1322 à 1324 sont reliés au locataire « SYNDIC », reproduit sur le code en production. Deux moteurs décident du dossier sans lire les mêmes sources. La relève ignore la copie, l'adresse de réponse, les images et les scans. Aucune version ne rattrape les mails déjà relevés. Un mail en revue de la boîte gestion n'arrive à personne. Aucune adresse de correspondant n'est retenue. L'acheminement n'a pas de tactique dans la cascade. Les sept retours portent sur le produit ; aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger, la réservation de décision et l'allocation d'indice ont rendu leur résultat sans friction imputable à une forge. La réservation a refusé à bon droit six questions qui finissaient par « Recommandation : (a). » au lieu d'un point d'interrogation ; reformulées, elles sont passées.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Lien posé sur un mot vide ou un dossier « 0000-00 » (seq 844) | non corrigée : D-300 posée | non | reste au produit, parce que la règle des mots dépend du référentiel du cabinet |
| Deux moteurs du dossier d'un mail qui ne lisent pas les mêmes sources (seq 845) | non corrigée : D-300 posée | non | reste au produit, pour la même raison |
| Copie, adresse de réponse, images et scans non lus (seq 846) | non corrigée : D-301 posée | non | reste au produit, parce que le connecteur et la lecture des pièces sont les siens |
| Aucun rattrapage des mails déjà relevés (seq 847) | non corrigée : D-302 posée | oui, en question | reste au produit ; la route des versions d'un autre produit qui traite un flux pourrait avoir le même trou, à examiner si un second produit le montre |
| Mail en revue de la boîte gestion transféré à personne, échecs d'acheminement invisibles (seq 848) | non corrigée : D-303 posée | non | reste au produit, parce que l'acheminement suit le tableau de répartition propre à ce cabinet |
| Aucune adresse de correspondant retenue (seq 849) | non corrigée : D-304 posée | non | reste au produit |
| Acheminement sans tactique, invariant du métier vérifié dans la seule consigne (seq 850) | non corrigée : D-305 posée | non | reste au produit, parce que c'est sa cascade |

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

Lire la production en lecture seule avant d'écrire l'étude a trouvé quatre cas qu'aucun retour ne citait (C9 à C12 de l'étude). Le plus grave, les avis éseis reliés à « SYNDIC », est en production depuis la 0.9.16 et aurait attendu le prochain retour de la gestionnaire.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.
