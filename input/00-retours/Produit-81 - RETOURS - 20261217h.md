# Retours forges — Produit-81 — 20261217h

- **Contexte** : autre (rejeu de la recette Bascule Produit-09 sur le site déployé Produit-81-h1, hors run)
- **Références hors run** : forge/hors-run.jsonl seq 16 ; `forge/mobilisation.jsonl` (demande du 17/12/2026, session 278330d8) ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

Aucun retour vers une forge sur ce lot : la seule friction du tour reste au produit (ci-dessous).

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le hook fichiers-env a refusé la lecture d'un modèle `.env.forge-tests.exemple` et d'un `web.config` ; le hook renommage-livrable a refusé un `mv` sous output/ | lecture par `env-masque.mjs --cles`, mesure HTTP sans lire le fichier, renommage par `renommer-livrable.mjs` | non : garde-fous voulus, chacun donne son remède | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- La suite automatisée « Bascule Produit-09 », paramétrée par le build à éprouver, a joué telle quelle sur une copie du front servi par un site déployé, et a reconnu la version servie (3.1.5) par ses seuls échecs connus.

## Ordre recommandé

Aucun retour à traiter.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Sans objet : aucun retour vers une forge.
