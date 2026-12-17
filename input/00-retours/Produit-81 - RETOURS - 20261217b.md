# Retours forges — Produit-81 — 20261217b

- **Contexte** : autre (marque Client-A pour le Luxembourg dans Produit-81, hors run)
- **Références hors run** : `forge/hors-run.jsonl` seq 8 (demande) et seq 9 (retour) ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

## pilot (`digit-ai-factory`)

Pour préparer un build dans un arbre de travail neuf, la session devait connaître la valeur de `NODE_PATH`, clé non secrète du `.env` du front.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| R1 | mineur | générique | Le 17/12/2026, `grep NODE_PATH .env` a été refusé par le garde `fichiers-env` (D-106 (b)), à raison. La voie proposée, `env-masque.mjs --cles`, ne rend que les noms : la valeur de `NODE_PATH` (un chemin, sans secret) n'est lisible par aucune voie permise ; la session l'a prise dans `.env.example`, sans garantie qu'elle soit la même. Preuve : `forge/hors-run.jsonl` seq 9. | Ajouter à `env-masque.mjs` une option `--valeur <CLE>` limitée à une liste blanche de clés non secrètes (`NODE_PATH`, `PUBLIC_URL`, `NODE_ENV`, `GENERATE_SOURCEMAP`). |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Aucune | — | — | — |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- Le garde `fichiers-env` a arrêté la lecture d'un `.env` et proposé sa voie masquée, qui a suffi à lister les clés.
- L'orchestrateur `run-oracles-design` a permis de montrer, par comparaison avec la page de la version précédente, que les 7 écarts durs relevés sur `public/index.html` existaient déjà.

## Ordre recommandé

R1 seul.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Classe proposée : `valeur-non-secrete-d-un-env-illisible`, famille `secret-hors-perimetre`, libellé « Une clé non secrète d'un .env (chemin, environnement) n'a aucune voie de lecture permise : la session la devine depuis un modèle. »
