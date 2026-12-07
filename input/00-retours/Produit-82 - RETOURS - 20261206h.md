# Retours forges — Produit-82 — 20261206h

- **Contexte** : session 5ca07d7e du 06/12/2026. Ouverture de la construction du skill Intentions sur l'accord A-57 du porteur.
- **Références ledger** : `forge\ledger.jsonl` seq 817 et 819
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas du pilot, dossier `_arrivee` des retours.
- **Statut** : remis le 2026-12-06

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## pilot, résolution du pilot et relecture d'intention

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-157 | majeur | générique | Le 06/12/2026 à 17:10, la commande de résolution de la section Reprise du `CLAUDE.md` produit rend 14 candidats depuis Produit-82 : `C:\dev\digit-ai-factory` et 13 copies `C:\dev\_wt-*` de campagnes. Chaque copie porte la signature du pilot et un fichier `.git` qui pointe vers `C:/dev/digit-ai-factory/.git/worktrees/`. La règle fait arrêter toute session qui démarre pendant une campagne (seq 817). | Écarter les candidats dont `.git` est un fichier et les nommer dans `ecartes`, ou faire écrire `PILOT_ROOT` par la phase 0 dans `.claude\settings.json` du produit. |
| RT-158 | mineur | générique | `relecture-intention.mjs` 2.4.0 cherche le commit de départ d'une consigne dans le dépôt du produit. La consigne du constructeur vise `C:\dev\digit-ai-forge-agents` et nomme « départ 680fb3a » dans ce dépôt ; le script rend « 680fb3a n'est pas un commit de C:\dev\Produit-82 » et ne prépare rien (seq 819). | Lire le dépôt cible nommé par la consigne avant de chercher le commit de départ. |

## La règle qui aurait évité le retour

RT-157 relève d'une classe à créer, `resolution-pilot-copies-de-travail`, famille `contrat-interface-forge`. RT-158 relève de la classe `oracle-faux-positif`.

## Remarques restées au produit

- RT-157, parade locale : la session a mesuré les 13 copies et retenu `C:\dev\digit-ai-factory`, seul dépôt à dossier `.git`, et l'a écrit dans la consigne. Généralisable : oui, porté au tableau ci-dessus.
- RT-158, parade locale : relecture préparée avec `--sans-rubriques` et son motif. Généralisable : oui, porté au tableau ci-dessus.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (9 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `relecture-intention.mjs` a nommé les 4 rubriques absentes de la première consigne, avec leur remède ; 3 étaient fondées.

## Ordre recommandé

RT-157, puis RT-158.
