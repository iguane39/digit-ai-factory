# Retours forges — Produit-12 — 20261206a

- **Contexte** : hors run — « A2, A3, A7 » du porteur (06/12/2026) : contrôle de la 0.9.8, cycle de lundi, route à porte de la 0.9.9
- **Références ledger** : `forge\ledger.jsonl` seq 695 à 699 (verdicts seq 695 à 697 ; D-270 réservée seq 698 ; retour destinataire produit seq 699)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-06


> Annoté par le pilot le 06/12/2026 à l'accueil, avant ingestion (précédent D-247 (a)) : les noms de 2 correspondants des clients du produit, en titre de documents d'exemple, sont remplacés par « Correspondant-A » et « Correspondant-B », et le nom d'une correspondante citée en confirmation est retiré ; le dépôt du pilot est public.
---

La 0.9.9 a passé la route à porte et attend le GO D-270. Le seul constat porte sur une commande de nettoyage refusée par un garde du poste : il reste au produit. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger, la réservation de D-270, forge-tests et l'accès à Railway par l'API ont rendu leur résultat sans friction ; la clé de production a été tirée par `forge/railway_api.py`, sans affichage.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Un `rm -rf` sur variable, avant l'extraction de l'arbre de la 0.9.9, a été refusé par le garde du poste ; rien n'a été exécuté (seq 699) | la commande du dossier, section 36, extrait déjà dans un dossier neuf par version, sans suppression | non | propre à une commande de session |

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
| Dashboard tests | 5 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

La route à porte a tenu de bout en bout sans le client Railway : clé de production, corpus, staging et audit, tous joués depuis le poste.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.
