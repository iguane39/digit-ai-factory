# Retours forges — Produit-81 — 20261217e

- **Contexte** : autre (mails au format Produit-09 : contrôle et correction de la procédure de dépôt des images, hors run)
- **Références hors run** : forge/hors-run.jsonl seq 11 ; `forge/mobilisation.jsonl` (demande du 17/12/2026, session 36cc3c3e) ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

Aucun retour vers une forge sur ce lot : la seule friction du tour reste au produit (ci-dessous).

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le hook gestes-distants a refusé une commande `az role assignment list` dont la portée passait par une variable shell, qu'il a jugée illisible | portée écrite en clair dans la commande | non : la règle est déjà outillée par le hook, qui donne le remède | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- La contre-épreuve de l'oracle des mails a montré l'utilité du contrôle ajouté : le même oracle, joué sur le script du matin, échoue sur le contrôle Qualification (33/34), puis passe à 34/34 sur le script corrigé.

## Ordre recommandé

Aucun retour à traiter.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Sans objet : aucun retour vers une forge.
