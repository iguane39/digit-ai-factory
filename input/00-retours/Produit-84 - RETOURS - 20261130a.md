# Retours forges — Produit-84 — 20261130a

- **Contexte** : le 30/11/2026, la session `67413dcb` cherche pourquoi la sonde planifiée échoue (jeton Supabase refusé, 401). Le hook `fichiers-env` refuse une commande qui lisait `.env`.
- **Références ledger** : `forge\ledger.jsonl` seq 351.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : remis le 2026-11-30
- **Complétude** : 1 entrée `type: retour` écrite au ledger après le lot 20261126b (seq 351), relue le 30/11/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Un refus de hook fondé** : la session a voulu tester les jetons Supabase en lisant `.env`. Le hook l'a arrêtée, comme le prévoit D-106 (b).

## Rattachement

Registre non interrogé dans ce tour : aucun retour ne vise une forge.

## Remarques restées au produit

- seq 351, mineur : refus du hook `fichiers-env` sur un `grep` de `.env`. L'erreur vient de la session, et la règle a joué comme prévu. Généralisable : non, aucune forge n'est en cause.

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le hook `fichiers-env` a empêché qu'une valeur de `.env` passe dans la transcription.

## Ordre recommandé

1. Aucune action de forge : lot remis pour la traçabilité.
