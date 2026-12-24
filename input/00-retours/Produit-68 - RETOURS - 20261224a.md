# Retours forges — Produit-68 — 20261224a

- **Contexte** : autre — second jugement par forge_tests des tests de bout en bout du portail, après correction de 15 constats, le 24/12/2026, hors run
- **Références ledger** : aucune entrée au ledger de run (aucun run ouvert)
- **Références hors run** : `forge/hors-run.jsonl` seq 34 ; seq 35 ;
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 24/12/2026

Convention de gravité : bloquant · majeur · mineur.

## tests (`digit-ai-forge-tests`)

Un audit coupé à son plafond ne rend rien, et une règle de revue lit un rôle ARIA comme un libellé.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-22 | majeur | générique | Le 24/12/2026, `python -m forge_tests C:/dev/_wt-portail-e2e --json --sortie <hors projet>`, avec `FORGE_TESTS_SANS_EXECUTION=1`, est coupé à 60 min par `--duree-max-min 60` sans écrire de rapport. Le pan `front` seul a pris 29 min, un autre audit tournant sur le poste. L'outil estimait 721 min restantes pour environ 25 pans. La veille, le même audit du même arbre avait rendu 401 constats. La disparition des 15 constats corrigés n'a été mesurée que par un audit de 2 pans (`--pans securite rejeu`) et le rejeu à la main de 3 règles de revue. `forge/hors-run.jsonl` seq 34. | Écrire à la coupure un rapport partiel qui liste les pans finis et les pans non jugés ; offrir un rejeu borné aux fichiers d'un diff git ; fixture : un audit coupé rend un JSON avec `non_juge` rempli. |
| RX-23 | mineur | générique | Le 23/12/2026, la règle `faux-vert-motif-du-declencheur` rend 2 constats bloquants sur `p7-droits.spec.ts` et `coupure-3-plan-de-controle.spec.ts`. Le déclencheur y est un `getByRole('link', {name})` ou un `getByRole('button', {name})`. Dans `p7-droits.spec.ts`, l'assertion portait déjà sur l'URL de destination. Les 2 constats disparaissent après passage par un localisateur nommé. La cause, un rôle ARIA lu comme un libellé cliqué, est le diagnostic de l'agent de correction : la session ne l'a pas rejoué dans le code de la règle. `forge/hors-run.jsonl` seq 35. | Ne comparer que le libellé accessible, jamais le nom du rôle ; fixture : un clic sur `getByRole('link')` suivi d'une assertion d'URL ne rend aucun constat. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le premier passage de la suite du portail a échoué en cascade après la déconnexion du parcours P1. | Rejeu : P1 seul 2 verts sur 2, puis la suite entière, 21 passés. Cause non établie, consignée au `JOURNAL.md` du portail. | non : état de la session de la pile d'essai | Traité dans le tour, sans remontée. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- L'audit ciblé par `--pans securite rejeu` a rendu son rapport et confirmé la disparition de 12 des 15 constats corrigés.

## Ordre recommandé

1. RX-22 d'abord : sans rapport partiel, une heure de calcul ne laisse aucune preuve.
2. RX-23 ensuite : il fait instruire des constats bloquants sur des assertions déjà discriminantes.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-22 relève d'un outil long qui ne rend rien à sa coupure, classe proposée `audit-coupe-sans-rapport` : tout plafond de durée devrait écrire l'état atteint.
