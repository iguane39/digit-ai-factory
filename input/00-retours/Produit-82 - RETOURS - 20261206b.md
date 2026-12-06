# Retours forges — Produit-82 — 20261206b

- **Contexte** : session 5ca07d7e du 06/12/2026. Second rejeu de la critique d'implémentation, en clôture de l'étape des intentions.
- **Références ledger** : `forge\ledger.jsonl` seq 764
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-06

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-page-html, portée de l'exemption de V11

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-151 | mineur | générique | L'exemption `data-alignement-ok` de V11 se cherche par `closest` (`render_page.py:2017`). Posée le 06/12 sur la grille des 3 volets de `/espace/conversation` pour lever un faux positif (commit 78adad0), elle fait aussi taire V11 pour toute rangée de champs imbriquée dans ces volets, réglages et fil compris (seq 764). Un désalignement futur dans ces volets ne serait plus signalé ; lu dans le code par l'agent de critique, non éprouvé sur une rangée désalignée. | L'exemption de mise en page ne couvre que les enfants directs de l'élément qui la porte. |

## La règle qui aurait évité le retour

RT-151 propose la classe `exemption-de-rendu-trop-large`, famille `page-html-socle`, libellé « Exemption d'une règle de rendu héritée par tout le sous-arbre ». Le pilot décide de sa création.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (7 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- L'exemption porte un motif obligatoire, que la page rendue garde : la déclaration se relit.

## Ordre recommandé

RT-151 seul.
