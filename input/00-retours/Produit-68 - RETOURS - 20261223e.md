# Retours forges — Produit-68 — 20261223e

- **Contexte** : autre — lancement de 4 agents pour implémenter la stratégie de tests de bout en bout, le 23/12/2026, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 28 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 23/12/2026

Convention de gravité : bloquant · majeur · mineur.

## factory (`digit-ai-factory`)

Le hook de lancement d'agents juge le commit à lire dans l'arbre de l'agent seulement, ce qu'un produit à plusieurs dépôts ne peut pas tenir.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-15 | mineur | générique | Le 23/12/2026 vers 15:30, le hook `flotte` refuse 5 appels d'agent `constructeur` en 2 vagues. Vague 1 : rubriques `raison-affectation`, `version-depart`, `commit-porteur` absentes ; le `CLAUDE.md` du produit ne les cite pas. Vague 2 : « le commit 855875e n'existe pas dans C:\dev\_wt-Produit-68-e2e », alors que ce commit est celui du dépôt du portail, nommé pour la stratégie à lire. Le produit compte 4 dépôts git indépendants. `forge/hors-run.jsonl` seq 28. | Accepter un commit qualifié par son dépôt (« commit <sha> de <arbre> ») ; citer les 3 rubriques dans le gabarit du `CLAUDE.md` de produit ; fixture : une consigne qui nomme le commit d'un second arbre existant passe. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| `mobiliser.mjs` refuse d'écarter la forge ops pour une demande qui ajoute des workflows. | Forge ops mobilisée, motif réécrit. | non : refus fondé, la demande la vise | Corrigé dans le tour, sans remontée. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `relecture-intention.mjs --gabarit-consigne` a rendu en 1 appel le squelette des rubriques, avec l'arbre et le commit de départ relevés par la machine.

## Ordre recommandé

1. RX-15 seul : il coûte 2 réécritures de consigne par agent lancé hors du dépôt qui porte le document à lire.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-15 relève d'un contrôle qui suppose un seul dépôt par produit, classe proposée `controle-mono-depot` : le commit à lire et l'arbre de travail peuvent vivre dans 2 dépôts.
