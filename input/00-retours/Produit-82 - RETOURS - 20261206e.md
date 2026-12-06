# Retours forges — Produit-82 — 20261206e

- **Contexte** : session 5ca07d7e du 06/12/2026. Run de version du débordement de l'en-tête sur mobile, ouvert sur l'accord A-51 du porteur.
- **Références ledger** : `forge\ledger.jsonl` seq 783
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas du pilot, dossier `_arrivee` des retours.
- **Statut** : remis le 2026-12-06

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## Pilot, défaut bloquant de rendu reclassé « déjà connu » à chaque critique

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-154 | majeur | générique | Le débordement de l'en-tête des pages connectées (règle V1 de `render_page.py`, bloquante : 667 px à 390 px, 822 px à 768 px) figure dans 6 verdicts FAIL de critique du 01/12 au 05/12 (ledger seq 605, 641, 756, 762). Chaque critique l'a classé « déjà connu » ou « antérieur à l'étape », et l'étape s'est close. Le produit a été déployé deux fois en production avec ce défaut ; la correction a pris 4 lignes de style (commit `b343e56`, seq 783 à 786). | Un constat bloquant classé « déjà connu » par une critique porte la référence de son retour au ledger ou au registre TODO-PRODUIT ; sans elle, la clôture d'étape le compte comme nouveau. |

## La règle qui aurait évité le retour

RT-154 relève d'une classe à créer, `bloquant-reclasse-deja-connu`, famille `hook-ou-gate`.

## Remarques restées au produit

- RT-154, sa correction locale : commit `b343e56`, les outils de l'en-tête passent à la ligne sous 1024 px ; `render_page.py` PASS sur 3 pages et 7 largeurs (seq 785). Généralisable : oui, porté au tableau ci-dessus.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (9 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- L'état de session de `render_page.py` (`--etat-session`) a jugé les pages connectées servies sans exposer de secret.

## Ordre recommandé

RT-154 seul.
