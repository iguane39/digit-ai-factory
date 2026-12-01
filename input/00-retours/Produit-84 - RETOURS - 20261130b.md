# Retours forges — Produit-84 — 20261130b

- **Contexte** : le 30/11/2026, la session `67413dcb` demande au porteur de recréer le jeton Supabase des workflows, refusé depuis le 13/11. Le porteur relève que la demande ne dit ni le type de jeton ni comment le créer.
- **Références ledger** : `forge\ledger.jsonl` seq 352.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : remis le 2026-11-30
- **Complétude** : 1 entrée `type: retour` écrite au ledger après le lot 20261130a (seq 352), relue le 30/11/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Une action humaine jugée complète alors qu'elle ne l'était pas** : la restitution demandait de « créer un jeton » avec une simple adresse. Le hook l'a acceptée, et le porteur a dû demander le type et les étapes.

## digit-ai-factory — gabarits/RESTITUTION.md et oracles/hook-restitution.mjs (bloc 8)

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RU-28 | majeur | générique | **Action « créer un identifiant » sans type, réglages ni étapes.** (1) Bloc 8, action A-1 : « Créer un jeton avec une échéance longue, puis me le coller », adresse de l'écran Supabase. (2) Le préjugement rend affichable : S13 n'exige qu'une adresse ou un chemin. (3) Le porteur : « Tu veux un jeton, mais tu ne dis pas quel type de jeton tu veux, ni comment le créer. » (4) Supabase propose des jetons à portée (ressources, droits lecture ou lecture-écriture, durée) ; sans ces réglages, on ne peut pas faire le geste. « Me le coller » faisait aussi passer le secret dans la transcription. | Une action `manuelle_utilisateur` qui crée un identifiant nomme son type, chaque réglage à choisir, les étapes de l'écran et un canal de transmission hors transcription (presse-papiers lu par la session, puis `ranger-secret.mjs`). Règle qui aurait évité le retour : aucune. Classe proposée : `consigne-humaine-incomplete`, famille `hook-ou-gate`. |

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- Aucune remarque n'est restée au produit : le retour porte sur le gabarit de restitution du pilot. Généralisable : oui, voir RU-28.

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le ledger gardait les dates de pose et de refus des deux jetons précédents : c'est ce qui a montré qu'ils avaient chacun tenu environ 7 jours.

## Ordre recommandé

1. RU-28 : toute demande de jeton à l'humain le reproduit.
