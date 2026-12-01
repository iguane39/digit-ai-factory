# Retours forges — Produit-84 — 20261201a

- **Contexte** : le 01/12/2026, la session `67413dcb` relance forge_tests sur la version de dev de Produit-84 (`env/dev` c04a4cb, forge de tests à c8728f2) et cherche la cause de RU-30 et RU-33 dans le pan sécurité.
- **Références ledger** : `forge\ledger.jsonl` seq 401.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : a_remettre
- **Complétude** : 1 entrée `type: retour` écrite au ledger depuis le lot 20261130h de cette session (seq 401), relue le 01/12/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **La cause de RU-30 et RU-33 est trouvée** : le pan sécurité ne lit les constats d'un oracle que si l'oracle rend FAIL. Un oracle qui ne trouve que des avertissements rend PASS, et ses avertissements sont jetés sans trace.

## digit-ai-forge-tests — forge_tests/adaptateurs/securite.py (pan securite)

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RU-34 | majeur | générique | **Cause de RU-30 et RU-33 : constats lus seulement sur FAIL.** (1) `forge_tests/adaptateurs/securite.py` ligne 854, à c8728f2 : `if rapport.get("verdict") != "FAIL": continue`, avant la boucle sur `findings`. (2) `oracle-sast` ne rend FAIL que sur un constat bloquant. Preuve exécutée le 01/12 : `oracle-sast` sur `app.js` seul rend `verdict: PASS` avec `warn=16`. (3) Le 30/11, au premier passage, le `new Function()` d'axe-core (bloquant) faisait rendre FAIL : les 16 avertissements `innerHTML` passaient avec lui. Une fois axe-core rangé sous `vendor` (exclu du scan), plus aucun bloquant : PASS, et 0 avertissement publié. | Lire les `findings` quel que soit le verdict, PASS compris : une sévérité `warn` devient un constat `signale`. Garder le verdict FAIL pour le seul calcul de l'échec du pan. Règle qui aurait évité le retour : aucune. Classe proposée : `constat-ecarte-sans-trace`, famille `tracabilite-ledger`. |

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- Aucune remarque n'est restée au produit : le retour porte sur forge_tests. Généralisable : oui, voir RU-34.

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Les commentaires du pan sécurité (TF-2096, TF-2418, TF-2862) ont permis de lire la logique d'écart en quelques minutes.

## Ordre recommandé

1. RU-34 : il corrige RU-30 et RU-33 d'un seul geste.
