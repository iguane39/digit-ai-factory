# Retours forges — Produit-84 — 20261130e

- **Contexte** : le 30/11/2026, la session `67413dcb` corrige les 5 bloquants de forge_tests sur la version de dev de Produit-84, puis rejoue l'audit trois fois.
- **Références ledger** : `forge\ledger.jsonl` seq 363.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : remis le 2026-11-30
- **Complétude** : 1 entrée `type: retour` écrite au ledger après le lot 20261130d (seq 363), relue le 30/11/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Des constats de sécurité qui disparaissent sans motif** : 16 avertissements SAST sur `app.js` présents au premier passage, absents des suivants, sans que le fichier ait changé.

## digit-ai-forge-tests — forge_tests/adaptateurs/securite.py (pan securite)

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RU-30 | majeur | générique | **Constats d'oracle écartés sans trace.** (1) Premier passage (`forge/etapes/tests/rapport-20261130.json`) : 16 constats signalés « [sast] affectation innerHTML dynamique (XSS potentiel) » sur `app.js`. (2) Trois passages suivants sur le même `app.js` inchangé (rapports `20261130b`, `20261130c` et un passage sans `dist/`) : 0 constat, et le rapport ne cite ni `app.js` ni `innerHTML`. (3) `oracle-sast.mjs` joué seul sur le même arbre : toujours 16 avertissements. (4) Le pan déclare pourtant « oracles reellement joues — sast, secrets, sca ». Cause non trouvée. | Publier au rapport chaque constat d'oracle reçu puis écarté, avec son motif, comme pour les règles Django écartées (TF-2096) ; un rapport qui perd des constats sans le dire ne se compare plus au précédent. Règle qui aurait évité le retour : aucune. Classe proposée : `constat-ecarte-sans-trace`, famille `tracabilite-ledger`. |

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- Aucune remarque n'est restée au produit : le retour porte sur forge_tests. Généralisable : oui, voir RU-30.

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- L'exclusion des dossiers `vendor` du scan de sécurité a permis de ranger axe-core sans masquer de code du produit, et la règle est publiée au rapport.

## Ordre recommandé

1. RU-30 : sans trace des constats écartés, une baisse du nombre de constats ne prouve rien.
