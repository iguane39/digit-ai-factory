# Retours forges — Produit-81 — 20261217g

- **Contexte** : autre (package de recette 3.1.7 : Luxembourg en Client-A et mails Produit-09, hors run)
- **Références hors run** : forge/hors-run.jsonl seq 15 ; `forge/mobilisation.jsonl` (demande du 17/12/2026, session 36cc3c3e) ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

Aucun retour vers une forge sur ce lot : la seule friction du tour reste au produit (ci-dessous).

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le hook gestes-distants a refusé une commande PowerShell dont un `Remove-Item` visait un chemin en variable, qu'il a jugée illisible | chemins écrits en clair, fichier temporaire placé dans le dossier de la session | non : la règle est déjà outillée par le hook, qui donne le remède | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- La suite automatisée « Bascule Produit-09 » d'une autre session, paramétrée par le build à éprouver, a servi telle quelle de contrôle de non-régression du build 3.1.7 : mêmes 5 échecs connus qu'en 3.1.6, aucun nouveau.

## Ordre recommandé

Aucun retour à traiter.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Sans objet : aucun retour vers une forge.
