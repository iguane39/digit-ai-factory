# Retours forges — Produit-68 — 20261224l

- **Contexte** : run — run de version `version-20261224-defauts-e2e`, fusion et recette de 2 écrans sur la pile d'essai par un agent, le 24/12/2026
- **Références ledger** : `forge/ledger.jsonl` seq 33 ;
- **Références hors run** : aucune entrée hors run sur ce lot
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 24/12/2026

Convention de gravité : bloquant · majeur · mineur.

## design (`digit-ai-forge-design`)

La critique d'un écran réel ne se joue pas sur une pile servie sous un sous-domaine local. Les preuves viennent du rapport de l'agent ; la session ne les a pas rejouées.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-49 | majeur | générique | Le 24/12/2026, `run-oracles-design.mjs` refuse l'hôte `axyv-test.localhost` : `--instance` et `--origine` n'acceptent que `localhost`, `127.0.0.1` et `::1` (`lib/lire-page-servie.mjs` ligne 28). 2 SKIP « cible absente », 12 minutes, critique de rendu non jouée sur la pile. `forge/ledger.jsonl` seq 33. | Accepter tout hôte en `.localhost` ; fixture : page servie sous un sous-domaine local. |
| RX-50 | majeur | générique | Le même jour, `oracle-textes-application.mjs` garde bloquant (T4-2) un texte d'état vide validé par le porteur sur maquette et complété par un bouton voisin : aucune exemption ne se déclare pour une entrée JSON. `forge/ledger.jsonl` seq 33. | Une exemption motivée par entrée, citant la maquette validée ; ou lire l'action voisine. |

## pilot (`digit-ai-factory`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-51 | mineur | générique | Le même jour, le hook `ecriture` juge le fichier entier : `JOURNAL.md` reste FAIL sur 19 valeurs anciennes écrites en lettres, et chaque édition réémet le FAIL alors que les lignes ajoutées sont propres. `forge/ledger.jsonl` seq 33. | Juger les lignes ajoutées par l'édition ; dire à part le passif du fichier. |

## Remarques restées au produit

Aucune remarque n'est restée au produit sur ce lot.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `oracle-textes-application.mjs` a trouvé 2 états vides sans action dans le code, corrigés à la source.

## Ordre recommandé

1. RX-49 d'abord : sans lui, la critique de rendu d'un écran réel ne se joue pas.
2. RX-50, puis RX-51.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-49 relève d'un oracle qui ne sait pas atteindre la cible qu'il doit juger, classe proposée `oracle-qui-n-atteint-pas-sa-cible` : la liste des hôtes admis d'un oracle de page servie couvre les sous-domaines locaux, et une fixture le prouve.
