# Retours forges — Produit-81 — 20261217c

- **Contexte** : autre (stratégie de tests et recette automatisée « Bascule Produit-09 », hors run)
- **Références hors run** : `forge/mobilisation.jsonl` (demande du 17/12/2026, session c7674cb1) ; journaux de campagne dans le dossier de travail de la session ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

## forge-tests (`digit-ai-forge-tests`)

Pour juger une recette, la session a lancé la campagne forge_tests prescrite par le routage du produit sur toute la racine.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| R1 | majeur | générique | Le 17/12/2026, `uv run python -m forge_tests <racine> --json --sortie forge\etapes\tests\rapport-20261217.json` sur ce produit (front React 16 + back .NET Framework, `node_modules` et 4 builds archivés sous la racine) a annoncé 24 pans, une cadence de 0,1 pan/min et une fin prévue à ~13:31, soit ~236 min. Une session ne peut pas l'attendre : elle a été arrêtée et relancée avec `--pans front interface` (~17 min annoncées). Le routage du produit (`CLAUDE-PRODUIT-DETAIL.md`, ligne « Relance les tests ») ne dit ni la durée à attendre ni quels pans choisir. | Annoncer dès le lancement la durée estimée et proposer, au-delà d'un seuil (30 min), une liste de pans tirée de la demande ; documenter au routage la forme `--pans` comme voie normale d'une recette ciblée. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le dotnet du poste ne peut pas exécuter un binaire fraîchement compilé (stratégie de contrôle d'application) | sonde réécrite en PowerShell qui charge l'assembly signée livrée | non : propre au poste | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- Le harnais de rendu hors ligne du produit (build servi tel quel, API simulée) a suffi à transformer les cas d'interface du classeur en tests Playwright exécutables, et la contre-épreuve sur l'ancien build a départagé « défaut de code » et « version non déployée ».
- Le garde `fichiers-env` a arrêté une recherche qui aurait affiché `web.config`.

## Ordre recommandé

R1 seul.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Classe proposée : `campagne-de-tests-sans-duree-annoncee`, famille `contrat-interface-forge`, libellé « Une campagne de tests prescrite par le routage dure plusieurs heures sur un gros produit sans l'annoncer ni proposer de périmètre réduit. »
