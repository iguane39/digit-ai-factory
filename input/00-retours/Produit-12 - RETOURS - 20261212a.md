# Retours forges — Produit-12 — 20261212a

- **Contexte** : hors run — demande d'évolution du 12/12/2026 : répartition des dossiers entre gestionnaires par le tableau du cabinet, envoi des brouillons de la boîte gestion au bon gestionnaire, relecture du tableau le 2 de chaque mois
- **Références ledger** : `forge\ledger.jsonl` seq 734 à 736 (décisions D-276 seq 734 et D-277 seq 735 ; retour destinataire produit seq 736)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : a_remettre

---

La session a lu la production en lecture seule, par l'API de Railway et le `ssh.exe` de Windows (D-265), pour mesurer le tableau de répartition du cabinet contre le référentiel des propriétaires. Le seul retour est une demande d'évolution du produit : il reste au produit et part au prochain run de version. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger, la réservation des décisions et l'accès à la production par `forge/railway_api.py` ont rendu leur résultat sans friction.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le cabinet demande d'acheminer les brouillons de la boîte gestion au gestionnaire du dossier, d'après son tableau de répartition (436 lignes, 332 rapprochées sans doute des 648 propriétaires de production), et de relire ce tableau le 2 de chaque mois (seq 736) | pas encore : run de version après la 0.9.9, décisions D-276 (mode de remise) et D-277 (mail sans gestionnaire retrouvé) | non | propre à l'organisation du cabinet et au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict ; aucun document neuf sur ce lot.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres (dossier d’un particulier) | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres (dossier d’une société cliente) | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees (dossier d’un particulier) | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees (dossier d’une société cliente) | 5 | reste au produit, pour la même raison |
| Dashboard tests | 5 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : la lecture de la production est passée par l'API de Railway, sans le client que Smart App Control refuse.

## Confirmations positives

`reserver-decision.mjs` a réservé D-276 en 4,3 secondes, `git fetch` compris, et D-277 dans le même ordre de durée : la correction de RS-68 (TF-3151) tient pour le troisième usage de suite.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.
