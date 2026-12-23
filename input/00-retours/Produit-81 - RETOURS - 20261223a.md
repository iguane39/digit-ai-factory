# Retours forges — Produit-81 — 20261223a

- **Contexte** : autre (recette de la version 3.1.15 sur la Qualification ; hors run)
- **Références hors run** : forge/hors-run.jsonl seq 59 ; `forge/mobilisation.jsonl` (demande du 23/12/2026 à 14:02 UTC, session c61b5c6f) ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

Aucun retour vers une forge sur ce lot : la seule friction du tour est une erreur de la session, que la règle en place a arrêtée et dont le remède existe déjà (ci-dessous).

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le hook `fichiers-env` a refusé un script Python sur l'entrée standard qui lisait `.env.qualif` pour savoir si `GALAXY_QUALIF_CLE` était vide | relevé refait par `env-masque.mjs`, qui rend `<vide>` sans afficher de valeur | non : la règle et son remède existent déjà ; le refus était juste | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- `forge_tests --pans qualif` a fini en 7 min et a rendu le même constat que le 22/12 (route `/` en défaut par le 404 des polices `.woff2`) : la recette ciblée est reproductible.
- `avec-env.mjs` a passé le compte de recette à la suite sans afficher sa valeur.

## Ordre recommandé

Aucun retour à traiter.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Sans objet : aucun retour vers une forge.
