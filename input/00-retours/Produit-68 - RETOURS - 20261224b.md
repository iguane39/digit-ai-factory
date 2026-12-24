# Retours forges — Produit-68 — 20261224b

- **Contexte** : run — run de version `version-20261224-defauts-e2e`, lancement d'un agent de maquette, le 24/12/2026
- **Références ledger** : `forge/ledger.jsonl` seq 4 ;
- **Références hors run** : aucune entrée hors run sur ce lot
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 24/12/2026

Convention de gravité : bloquant · majeur · mineur.

## factory (`digit-ai-factory`)

Le hook de lancement d'agents exige un commit de départ dans un arbre qui n'en a aucun.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-24 | mineur | générique | Le 24/12/2026 à 13:18, le hook `flotte` refuse un agent `constructeur` dont l'arbre d'écriture est l'enveloppe forge `C:\dev\Produit-68`, dépôt git sans commit. Message : « version-depart (le départ 020f4d9 n'est pas un commit de C:\dev\Produit-68) ». L'agent écrit des maquettes sous `output\` en lisant un worktree d'un dépôt de code. L'appel passe au second essai, en déclarant pour Arbre le worktree lu, où l'agent n'écrit rien. `forge/ledger.jsonl` seq 4. | Admettre « départ : sans commit » avec son motif quand l'arbre n'a aucun commit ; ou distinguer l'arbre lu de l'arbre écrit ; fixture : enveloppe sans commit, consigne acceptée. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le run complet des tests du plan de contrôle avance de 2 % en 6 minutes quand 3 agents tournent. | Tests de la zone touchée seulement, 234 passés ; campagne entière reportée à la fin des agents. | non : charge de ce poste | Traité dans le tour, sans remontée. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le geste `ouvrir-run.mjs` a ouvert le run et posé le socle en une commande, avec la liste nommée des 24 écarts restants.

## Ordre recommandé

1. RX-24 seul : il fait écrire une rubrique Arbre fausse pour passer le hook.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-24 relève d'un contrôle qui suppose un dépôt avec historique, classe proposée `controle-suppose-un-commit` : une enveloppe forge sans commit est un cas prévu par le socle.
