# Retours forges — Produit-84 — 20261130d

- **Contexte** : le 30/11/2026, la session `67413dcb` veut récupérer dans le presse-papiers le jeton Supabase créé par le porteur, comme le proposait RU-28 du lot 20261130b. Le presse-papiers lu par la session reste vide.
- **Références ledger** : `forge\ledger.jsonl` seq 353.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : a_remettre
- **Complétude** : 1 entrée `type: retour` écrite au ledger après le lot 20261130b (seq 353), relue le 30/11/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Un canal de secret qui ne marche pas** : la session ne voit pas le presse-papiers du porteur quand elle tourne dans l'extension VS Code. La proposition de RU-28 est donc à corriger.

## digit-ai-factory — forge/ranger-secret.mjs et RU-28 (lot 20261130b)

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RU-29 | majeur | générique | **Le presse-papiers du porteur est invisible pour la session.** (1) `powershell.exe -STA -Command Get-Clipboard` et `/dev/clipboard` rendent 0 caractère, dans le bac à sable et hors de lui. (2) Le porteur confirme que le jeton est dans son presse-papiers. (3) Session lancée par l'extension VS Code sous Windows : ses processus ne voient pas le presse-papiers de la session interactive (ESTIMÉ). (4) Deux allers-retours avec le porteur. | Corriger RU-28 : le canal par défaut est la ligne `NOM=` préparée dans `.env` par la session, avec son lien, et le porteur y colle la valeur. Le presse-papiers ne vient qu'après une lecture d'essai non vide. Règle qui aurait évité le retour : aucune. Classe proposée : `canal-de-secret-inoperant`, famille `secret-hors-perimetre`. |

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot. RU-29 corrige la proposition de RU-28 (lot 20261130b).

## Remarques restées au produit

- Aucune remarque n'est restée au produit : le retour porte sur un canal du socle. Généralisable : oui, voir RU-29.

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le hook `fichiers-env` a laissé passer un script qui vide une ligne sans en afficher la valeur : le repli a pris une commande.

## Ordre recommandé

1. RU-29, à traiter avec RU-28 : sans cette correction, la règle proposée par RU-28 imposerait un canal qui ne marche pas.
