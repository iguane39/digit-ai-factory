# Retours forges — Produit-82 — 20261206k

- **Contexte** : session 5ca07d7e du 06/12/2026. Construction du skill Intentions par un agent constructeur, sur l'accord A-57 du porteur.
- **Références ledger** : `forge\ledger.jsonl` seq 828 à 830
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas du pilot, dossier `_arrivee` des retours.
- **Statut** : remis le 2026-12-06

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## Oracles de rendu et de caractères, recette de quality-oracles

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-161 | majeur | générique | Le 06/12/2026, la page d'exemple du skill intentions mesure 64 880 px de haut à 768 px et 87 702 px à 390 px. `render_page.py` seul rend PASS aux 7 largeurs sans aucune capture ; `run-oracles-design.mjs` rend FAIL sur CAP-1 pour la même mesure (seq 828). | `render_page.py` rend un FAIL ou un SKIP nommé CAP-1 quand la capture est refusée pour la hauteur. |
| RT-162 | mineur | générique | `oracle-caracteres-controle.mjs` du pilot refuse de juger un fichier hors de sa racine. Les fichiers du dépôt des skills n'ont donc pas été jugés ; 5 caractères invisibles littéraux écrits par l'outil d'écriture dans `lib.mjs` et `rendre.mjs` n'ont été vus qu'à la relecture (seq 829). | Accepter un chemin absolu hors racine en lecture seule, ou exposer l'oracle par `quality-oracles`. |
| RT-163 | mineur | générique | La recette de `quality-oracles` est rouge au départ `680fb3a` du dépôt des skills : TF-2452, `oracle-constats-connus.mjs` commité au pilot à 15:56 sans entrée au registre. Elle dure 28 minutes, sans mode ciblé pour le commit d'un skill (seq 830). | Inscrire l'oracle au registre, et offrir un mode ciblé de la recette pour un skill ajouté. |

## La règle qui aurait évité le retour

RT-161 relève de la classe `oracle-faux-negatif-sur-rendu`. RT-162 relève de la classe `oracle-faux-positif`. RT-163 relève d'une classe à créer, `recette-rouge-au-depart`, famille `contrat-interface-forge`.

## Remarques restées au produit

- RT-161, parade locale : `run-oracles-design.mjs` a été joué en plus de `render_page.py`, et CAP-1 part en relais. Généralisable : oui, porté au tableau ci-dessus.
- RT-162, parade locale : le constructeur a réécrit les 5 caractères en échappements par script. Généralisable : oui, porté au tableau ci-dessus.
- RT-163, parade locale : aucune assertion assouplie ; l'échec antérieur est nommé dans le rapport. Généralisable : oui, porté au tableau ci-dessus.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (9 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Nouveau garde-fou : l'outil d'écriture de Claude Code a changé des échappements `̀`, `ͯ` et `﻿` écrits dans du code en caractères invisibles littéraux, sans avertissement. RT-162 en porte la parade côté oracle.

## Confirmations positives

- La recette du skill, rejouée par la session, rend ses 11 cas en PASS ; l'oracle du skill rend FAIL sur ses 6 fixtures rouges, chacune par sa famille.

## Ordre recommandé

RT-161, puis RT-162, puis RT-163.
