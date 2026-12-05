# Retours forges — Produit-82 — 20261205j

- **Contexte** : session 5ca07d7e du 05/12/2026, étape `version-20261205-intentions`. Le lot WP-B (Conversation et Transparence), construit par un agent sur sa propre copie et sa pile isolée, a joué la critique d'implémentation sur 12 écrans.
- **Références ledger** : `forge\ledger.jsonl` seq 725, 726 et 727
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-forge-design, critique d'implémentation

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-139 | majeur | générique | Sur la Conversation ouverte en TCO, L2-filet rend FAIL à 3 840 px : ses lignes courtes viennent des titres, listes et du tableau d'une réponse mise en forme, pas d'une colonne trop étroite ; élargir le bloc fait sonner L2-largeur sans éteindre L2-filet. `oracle-bascule` accuse aussi une bascule sans écouteur sur une capture dont les scripts sont ôtés (seq 725). | L2-filet exclut les lignes de titres, d'éléments de liste et de cellules ; `oracle-bascule` se joue sur la page servie avec ses scripts, ou se déclare non juge sur une capture. |

## Pilot, hooks de la session

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-140 | mineur | générique | Le hook `fichiers-env` a refusé la recherche `find … -name ".env*"` par laquelle l'agent vérifiait, comme le contrat d'agent le prescrit depuis TF-2619, qu'aucun fichier d'environnement ne traînait dans sa copie (seq 726). | Le hook admet une recherche qui liste les noms sans lire les contenus, ou le contrat prescrit un outil du pilot qui le fait. |

## La règle qui aurait évité le retour

RT-139 relève de la classe `oracle-faux-positif`. RT-140 propose la classe `geste-prescrit-refuse-par-un-hook`, famille `hook-ou-gate`. Le pilot décide de sa création.

## Remarques restées au produit

- Les tests EF-16 et EF-17 n'attendent pas qu'une clé neuve soit prise en compte par la passerelle ; 4 défauts de rendu antérieurs aux lots (en-tête TCO à 390 px, groupes de modèles décalés de 11 px, textes sans lien dans l'historique, contraste du bouton « Supprimer » en sombre sous Tenon) ; l'aide de l'outil de pile de l'étape ; un compteur perdu si la base est indisponible au relevé (seq 727). Généralisable : non, ce sont des défauts du produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr nouveau ; « Produit-82 - Dashboard tests » est déclaré au lot 20261205a.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le témoin ENF-36 a confirmé qu'un texte extrait d'un PDF et d'un Word joints n'entre dans aucune des 16 tables ni dans les 10 813 lignes de journaux du portail et des passerelles.

## Ordre recommandé

RT-139, puis RT-140.
