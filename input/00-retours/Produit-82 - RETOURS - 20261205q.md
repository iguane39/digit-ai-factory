# Retours forges — Produit-82 — 20261205q

- **Contexte** : session 5ca07d7e du 05/12/2026. Critique d'implémentation des écrans Design System, Skills et Conversation, en fin d'étape des intentions.
- **Références ledger** : `forge\ledger.jsonl` seq 754, 755, 757
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## forge-design, mesure de rendu d'une page servie

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-149 | mineur | générique | `run-oracles-design.mjs --instance --origine` juge une copie de la page servie qui n'embarque pas les polices de la charte : render_page y mesure avec une police de repli. Le 05/12 à 23:26, le débordement V1 de l'en-tête (Administrateur, 390 px) valait 667 px dans la copie et 649 px sur la page servie, rendue à 23:36 ; l'écart est de 18 à 19 px (seq 757). Le verdict ne change pas ici, mais une mesure proche du seuil peut basculer. | La copie rendue embarque les polices déclarées par la page, ou le verdict dit qu'il a mesuré avec une police de repli et laquelle. |

## La règle qui aurait évité le retour

RT-149 propose la classe `police-de-repli-dans-la-copie-rendue`, famille `page-html-socle`, libellé « Rendu jugé sur une copie sans les polices de la page ». Le pilot décide de sa création.

## Remarques restées au produit

- EF1 sur `/espace/skills` : le formulaire `#form-skill` ne portait pas `data-controle-champs`, et un nom refusé n'était désigné que par la bulle du navigateur (seq 754). NS1 sur `/espace/conversation` : le panneau « Vos conversations » était un `nav` sans aucun lien (seq 755). Les deux sont corrigés dans l'étape par le commit 330e968, rejeu de la critique en cours. Généralisable : non, ce sont des défauts du portail.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (7 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le faux refus SA6 (saisie) vu par le lot WP-C le même jour ne se reproduit plus : `oracle-saisie` rend PASS sur les 6 jeux, oracles 23661d518d.
- La règle NS1, entrée le 03/12, a trouvé sur la page Conversation un balisage du 25/11 qu'aucune critique antérieure n'avait vu.

## Ordre recommandé

RT-149 seul.
