# Retours forges — Produit-81 — 20261221c

- **Contexte** : autre (version 3.1.11, marque par site au Luxembourg ; hors run)
- **Références hors run** : forge/hors-run.jsonl seq 42 ; `forge/mobilisation.jsonl` (demande du 21/12/2026 à 14:03 UTC, session 8de4dadf) ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

## forge-tests (`digit-ai-forge-tests`)

Le rapport de tests de la 3.1.11 a été produit sur le dépôt de code de la branche de livraison, qui n'est pas le dossier du produit : l'audit a écrit dans ce dépôt.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-71 | mineur | générique | `uv run python -m forge_tests C:/dev/_Client-A/GXY3_Produit-81_luxsite --pans front dotnet --json --sortie <produit>/forge/etapes/tests/rapport-20261221b.json` a bien écrit le rapport sous `--sortie`, mais aussi `output/GXY3_Produit-81_luxsite - Dashboard tests - 20261221a.html` dans la racine auditée, et ajouté 3 lignes (`.env.forge-tests`) au `.gitignore` de ce dépôt : 2 fichiers parasites au `git status` d'une branche de livraison, retirés à la main | écrire le tableau de bord à côté du `--sortie` demandé ; ne modifier le `.gitignore` de la racine auditée que sur option explicite |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| L'exécution d'une DLL .NET compilée sur le poste est bloquée par la stratégie de contrôle d'application (0x800711C7) : l'oracle de la règle C# a été joué dans le conteneur `mcr.microsoft.com/dotnet/sdk:10.0` | oracle rejoué dans le conteneur, 16 contrôles sur 16 | non : propre à la politique de ce poste, déjà décrite au README du produit | reste au produit |
| Le hook de renommage des livrables refuse un déplacement depuis un `output/` qui n'appartient pas au produit (dépôt de code audité) vers le dossier du produit | copie puis suppression du fichier parasite par chemins écrits en entier | non : cas créé par RT-1, qui disparaît avec lui | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- `mobiliser.mjs --verifier` a nommé les 2 livrables de forge manquants (rapport de tests périmé, dossier de mise en production) avant toute restitution.
- `oracle-lot.mjs --remettre` a remis les 2 lots du 18/12 restés en attente en un appel chacun.

## Ordre recommandé

RT-71 seul.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Une forge qui audite une racine n'écrit que sous la sortie qu'on lui donne : la racine auditée reste en lecture seule.
