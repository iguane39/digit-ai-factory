# Retours forges — Produit-82 — 20261206i

- **Contexte** : session 2142689b du 06/12/2026. Étape version-20261206-intentions (2ᵉ vague de sujets des intentions, D-98 d), relais du lot W2-D par un agent constructeur.
- **Références ledger** : `forge\ledger.jsonl` seq 823
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas du pilot, dossier `_arrivee` des retours.
- **Statut** : remis le 2026-12-06

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## oracle-caracteres-controle, inutilisable sur un fichier de produit

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-159 | mineur | générique | Le 06/12/2026, l'agent du relais W2-D a joué `oracle-caracteres-controle.mjs` sur ses fichiers de la copie `C:\dev\_wt-aig-w2d` : verdict ILLISIBLE, l'oracle ne lit que sous la racine du pilot. Le contrôle a été refait par un balayage Python, 815 lignes ajoutées, 0 caractère fautif (seq 823). | Accepter un chemin absolu hors du pilot, ou une option `--racine`, et le dire dans l'aide. |

## La règle qui aurait évité le retour

RT-159 relève d'une classe à créer, `oracle-borne-a-sa-racine`, famille `contrat-interface-forge`.

## Remarques restées au produit

- RT-159, parade locale : balayage Python des lignes ajoutées par le lot, rendu dans le rapport de l'agent. Généralisable : oui, porté au tableau ci-dessus.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (9 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le relais par un agent neuf, sur une consigne écrite et commitée dans la branche du lot, a livré le sujet laissé par le premier agent à sa borne de 90 minutes, sans réécrire ses commits.

## Ordre recommandé

RT-159 seul.
