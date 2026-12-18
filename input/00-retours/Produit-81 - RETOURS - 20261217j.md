# Retours forges — Produit-81 — 20261217j

- **Contexte** : autre (connexion au site de Qualif pour les tests connectés, hors run)
- **Références hors run** : forge/hors-run.jsonl seq 19 ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

Aucun retour vers une forge sur ce lot : la seule friction du tour reste au produit (ci-dessous).

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le compte enseigne de `.env.qualif` a été injecté dans la page Microsoft (SSO) au lieu du formulaire de la page d'accueil ; le porteur a arrêté le geste | connexion refaite par le formulaire de la page d'accueil ; mémoire de session posée : le SSO se fait par le porteur lui-même | non : ambiguïté propre à ce produit, qui a deux voies de connexion | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- `avec-env.mjs` a passé le compte et le mot de passe aux scripts de connexion sans qu'aucune valeur n'apparaisse dans leur sortie.

## Ordre recommandé

Aucun retour à traiter.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Sans objet : aucun retour vers une forge.
