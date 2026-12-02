# Retours forges — Produit-84 — 20261201b

- **Contexte** : le 01/12/2026, la session `8c496b07` commite l'outillage de la forge resté hors de git (A-5), et la chaîne de dev de Produit-84 échoue sur sa tâche ESLint.
- **Références ledger** : `forge\ledger.jsonl` seq 410.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : remis le 2026-12-01
- **Complétude** : 1 entrée `type: retour` écrite au ledger depuis le lot 20261201a (seq 410), relue le 01/12/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Un hook déposé par la Factory fait échouer le lint du produit** : une fois commité, `.claude/hooks/projet-commun-client-a.mjs` rend 16 erreurs `no-undef` sur `process`, et la chaîne de dev s'arrête avant le déploiement.

## digit-ai-factory — gabarit d'outillage déposé chez le produit

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-61 | majeur | générique | **Le hook du projet commun casse le lint du produit.** (1) Commit `9e06b25` du 01/12/2026 : outillage de la forge, dont `.claude/hooks/projet-commun-client-a.mjs`, déposé par le skill `projet-commun-client-a`. (2) Chaîne de dev, exécution 46676841043 : tâche « Lint et complexité (ESLint) » en échec, déploiement sauté. (3) `npx eslint -f json` sur le poste : 16 erreurs `no-undef` (`process`) dans ce hook, et 2 `no-empty` dans 2 scripts de mesure de la session. (4) Le lint du produit couvre tout le dépôt sauf `forge/**` ; `.claude/` n'y était pas exclu. | Le gabarit `eslint.config` des produits exclut `.claude/**` comme `forge/**`, ou le hook déposé déclare `/* global process */`. Corrigé au produit par `35f277e` (chaîne 46683549478 verte). Règle qui aurait évité le retour : aucune. Classe proposée : `outillage-depose-casse-chaine`, famille `heritage-produit`. |

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause : le plan de remédiation 20261201a et le dossier de mise en production reprennent leur forme du 30/11.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le hook `renommage-livrable` a refusé un `git mv` sous `output/` et donné la commande exacte qui trace le déplacement : rangement fait en une commande.

## Ordre recommandé

1. RT-61 : un seul gabarit à corriger pour tous les produits branchés sur le projet commun.

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- Les 2 blocs `catch` vides de `scripts/mesurer-plan.mjs` et `scripts/sonder-jetons.mjs` restent au produit : ces scripts sont écrits par une session du produit, pas déposés par une forge. Généralisable : non.
