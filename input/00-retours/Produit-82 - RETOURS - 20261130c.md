# Retours forges — Produit-82 — 20261130c

- **Contexte** : question du porteur du 30/11/2026 sur l'emplacement du mot de passe d'un compte Opérateur, traitée en lecture seule.
- **Références ledger** : `forge\ledger.jsonl` seq 481
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-11-30

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, hooks de session

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-82 | majeur | générique | Le hook `restitution` (R-44) a jugé « tour de travail, commande à effet deploy » une réponse à une question de lecture seule. Le tour n'avait joué que `ls`, `grep`, `sed` et `git check-ignore`, dont l'un sur un chemin qui contient `deploy/railway`. La réponse courte a été refusée et une restitution complète exigée, avec un lot de retours. Preuve : `forge\ledger.jsonl` seq 481. | Le hook classe une commande par son verbe, pas par un mot de ses chemins en argument. |

## Remarques restées au produit

Aucune remarque n'est restée au produit dans ce lot.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

Aucune confirmation positive sur ce lot.

## Ordre recommandé

1. RT-82, seul retour du lot.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Ce lot ne suit aucune correction humaine. Un classement d'effet lit le verbe de la commande, jamais les chemins qu'elle reçoit. Classe proposée : `hook-faux-positif`.
