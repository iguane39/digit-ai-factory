# Retours forges — Produit-81 — 20261221a

- **Contexte** : autre (constats sur la livraison 3.1.8 : scripts SQL livrés en simulation, deux marques Client-A et Produit-09 en base ; hors run)
- **Références hors run** : forge/hors-run.jsonl seq 32 ; forge/hors-run.jsonl seq 33 ; `forge/mobilisation.jsonl` (demande du 21/12/2026, session a7a1726f) ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

Aucun retour vers une forge sur ce lot : le retour du tour est un défaut du produit, corrigé chez le produit (ci-dessous).

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Les 4 scripts SQL du package 3.1.8 étaient livrés en simulation (@Appliquer = 0) ; l'exploitation les a passés tels quels, sans écriture en base | scripts livrés en application (@Appliquer = 1), mode d'emploi et dossier d'installation réécrits ; oracle oracle_sql_application_directe.py 36/36, contre-épreuve sur la 3.1.8 19/36 | non : propre au mode de livraison des scripts de ce produit | reste au produit |
| Les libellés en base, communs à toutes les langues, perdaient le texte Client-A que le Luxembourg doit garder | solution proposée en décision D-111 (forge/hors-run.jsonl seq 33) | non : propre au double branding de ce produit | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- `mobiliser.mjs --verdicts` a refusé un écart sans fait mesuré, ce qui a rendu le motif vérifiable.

## Ordre recommandé

Aucun retour à traiter.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Sans objet : aucun retour vers une forge.
