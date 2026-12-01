# Retours forges — Produit-84 — 20261130h

- **Contexte** : le 30/11/2026 à 16:40, la session `67413dcb` relance forge_tests sur la version de dev de Produit-84 (`env/dev` 61addf6), avec la forge de tests à c8728f2, pour savoir si RU-30 tient toujours.
- **Références ledger** : `forge\ledger.jsonl` seq 391.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : a_remettre
- **Complétude** : 1 entrée `type: retour` écrite au ledger depuis le lot 20261130e de cette session (seq 391), relue le 30/11/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **RU-30 s'élargit** : forge_tests ne perd pas seulement les avertissements `innerHTML`, il perd tous les avertissements SAST de sévérité `warn`.

## digit-ai-forge-tests — forge_tests/adaptateurs/securite.py (pan securite)

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RU-33 | majeur | générique | **Complément de RU-30 : tous les avertissements SAST disparaissent.** (1) forge-tests c8728f2, rapport `forge/etapes/tests/rapport-20261130f.json` : 1 constat signalé (`creation:index.html`), aucun constat SAST, le mot `bandit` absent. (2) `oracle-sast.mjs` joué seul sur le même arbre : 16 avertissements `innerHTML` sur `app.js`, 3 bandit B608 sur `scripts/jeu-fictif/generer.py`, 5 bandit B310 sous `tests/`. (3) Aucun n'apparaît au rapport, ni comme constat ni comme écart. | Celle de RU-30 : publier au rapport chaque constat d'oracle reçu puis écarté, avec son motif. Règle qui aurait évité le retour : aucune. Classe proposée : `constat-ecarte-sans-trace`, famille `tracabilite-ledger`. |

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- Aucune remarque n'est restée au produit : le retour porte sur forge_tests. Généralisable : oui, voir RU-33.

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le verdict reste stable d'un passage à l'autre : 0 bloquant, PARTIEL, même constat signalé que le rapport 20261130c.

## Ordre recommandé

1. RU-33 avec RU-30 : une même correction couvre les deux.
