# Retours forges — Produit-84 — 20261215a

- **Contexte** : le 15/12/2026, la session `0675db8d` passe au crible L99, en mode boucle, le prompt du porteur qui demande une analyse de migration de Produit-84 vers Azure et PostgreSQL ; un agent `verificateur` de la passe 4 bute sur le hook `connexion-cli`.
- **Références ledger** : `forge\ledger.jsonl` seq 438.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : a_remettre
- **Complétude** : 1 entrée `type: retour` écrite au ledger depuis le lot 20261201d (seq 438), relue le 15/12/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Une lecture d'aide refusée par le hook de connexion** : `az login --help`, lancé par un agent vérificateur pour juger une consigne, a été refusé comme une connexion.

## digit-ai-factory — hook connexion-cli

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-63 | mineur | générique | **Le hook `connexion-cli` bloque une lecture d'aide.** L'en-tête du hook (`forge/hooks/factory.mjs`, l. 104-107, TF-3044) dit qu'une lecture n'est jamais bloquée ; le 15/12/2026, `az login --help` a reçu « CONNEXION REFUSÉE (TF-3044) … Pose d'abord à l'utilisateur UNE question fermée ». L'agent vérificateur n'a pas pu lire l'aide de la commande qu'il jugeait et a conclu sur la seule lecture du hook. | Exempter `--help` et `-h` du motif des commandes de connexion du hook. |

## La règle qui aurait évité le retour

- **`hook-bloque-une-lecture`** (classe à créer, famille `hook-ou-gate`) : un hook qui protège une écriture refuse aussi la lecture d'aide de la même commande ; la règle aurait été d'exempter `--help` et `-h` dans le motif des commandes surveillées.

## Retours sur les documents produits

- Aucun document produit depuis un gabarit `gd-…` du pilot n'est en cause.

## Documents mûrs

- **« CDC - Rapport d'audit POC-to-Prod »** (5 versions, du 04/11 au 01/12) : reste au produit, parce que sa forme est celle du gabarit de forge-audit et de la porte du client Client-A ; ses écarts sont remontés par RU-35 (lot 20261201c).

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La fiche des prémisses complétée à chaque passe a fait trouver, avant la passe 3, le standard du tenant (projet commun Produit-90) qu'aucun des 4 premiers relecteurs n'avait relevé.

## Ordre recommandé

1. RT-63 : il rend aux agents vérificateurs la lecture de l'aide des commandes de connexion.

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- Rien à dire : aucune remarque restée au produit dans ce lot. Généralisable : non.
