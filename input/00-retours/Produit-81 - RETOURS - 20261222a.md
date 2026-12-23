# Retours forges — Produit-81 — 20261222a

- **Contexte** : autre (recette de la version 3.1.14 sur la Qualification ; hors run)
- **Références hors run** : forge/hors-run.jsonl seq 55 ; forge/hors-run.jsonl seq 56 ; forge/hors-run.jsonl seq 57 ; `forge/mobilisation.jsonl` (demande du 22/12/2026 à 10:07 UTC, session e8b4ce93) ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

## forge-tests (`digit-ai-forge-tests`)

Deux frictions pendant la campagne de tests de la 3.1.14 : un audit complet sans signe de vie, et un tableau de bord généré que les hooks de remise de la factory refusent.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-72 | majeur | générique | `uv run python -m forge_tests C:/dev/_Client-A/Produit-81 --json --sortie <produit>/forge/etapes/tests/rapport-20261222a.json`, lancé à 11:25 sans `--pans` : un seul tableau d'avancement émis à 11:30 (« Réalisé 0 pan(s) », « émis toutes les 3 min »), puis plus rien jusqu'à 11:50 ; 0 pan fini en 25 min. Arrêté, relancé avec `--pans qualif` : fini en 2 min (11:50–11:52) | émettre l'avancement toutes les 3 min même sans pan fini, avec le pan en cours et sa durée ; au-delà de 10 min sans pan fini, proposer dans l'avancement la commande `--pans` des pans visés |
| RT-73 | mineur | générique | le tableau de bord généré par cette campagne, `output/Produit-81 - Dashboard tests - 20261222a.html`, est refusé par les hooks de remise du produit : journal d'oracles R-32 absent, filtres de tableau FAIL, lecture par un tiers FAIL, EC-8 (titre « Ce que cette page ne fait pas — manifeste d écarts »), 93 passages EC-14 | faire passer au générateur du tableau de bord les oracles du socle (check_html, render_page, oracle-ecriture) dans la recette de la forge, et écrire son journal d'oracles avec la page |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| La fenêtre d'annonce Produit-09 (3.1.12) couvrait le bouton « Se connecter » : 2 erreurs et 1 échec de la suite Qualif | fixtures `connecte` et C4 : fenêtre fermée par son bouton ; 2 tests ajoutés (lots N et O) ; 31 réussis au passage final | non : propre aux écrans de ce produit | reste au produit |
| Le menu était lu avant le rechargement de marque du Luxembourg (compte de recette de Kirchberg) | attente de la fin des appels avant lecture | non : propre au fonctionnement de marque de ce produit | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- `mobiliser.mjs --verdicts` a refusé l'écart de la forge ops sans fait mesuré ; le motif réécrit cite la seule commande de lecture jouée.
- `avec-env.mjs` a passé le compte de recette aux tests et à forge_tests sans afficher sa valeur.

## Ordre recommandé

RT-72, puis RT-73.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Un traitement long montre qu'il avance à la cadence qu'il annonce, même quand aucune unité n'est finie.
