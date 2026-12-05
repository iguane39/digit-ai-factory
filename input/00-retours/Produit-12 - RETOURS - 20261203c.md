# Retours forges — Produit-12 — 20261203c

- **Contexte** : hors run — vérification de la 0.9.8 après le commit de la seconde session du produit, le 03/12/2026
- **Références ledger** : `forge\ledger.jsonl` seq 660 (retour destinataire produit)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-03


> Annoté par le pilot le 05/12/2026 à l'accueil, avant ingestion (précédent D-247 (a)) : les noms de 2 correspondants des clients du produit, en titre de documents d'exemple, sont remplacés par « Correspondant-A » et « Correspondant-B », et le nom d'une correspondante citée en confirmation est retiré ; le dépôt du pilot est public.
---

Un seul constat, sur la session elle-même : elle a annoncé 9 tests pour un fichier qui en compte 8. Il reste au produit. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot : l'écart vient d'un compte écrit sans relire la sortie de pytest, pas d'un outil du pilot ni d'une forge.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Nombre de tests annoncé faux pour E-158 à E-160 : 9 au lieu de 8 (seq 660) | corrigé au ledger par seq 660 et dans la réponse au porteur ; les 8 tests passent avant et après le commit 0ef64c2 | non | erreur de compte de la session, sans effet sur le code |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 4 documents mûrs déjà déclarés gardent leur verdict.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres Correspondant-A | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres Correspondant-B | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees Correspondant-A | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees Correspondant-B | 5 | reste au produit, pour la même raison |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

Les 2 sessions du produit ont codé la même 0.9.8 sans conflit : chacune a commité sa part, et les tests de l'une passent après le commit de l'autre.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.
