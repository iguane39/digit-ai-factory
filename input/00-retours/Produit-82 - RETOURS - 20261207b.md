# Retours forges — Produit-82 — 20261207b

- **Contexte** : session 2142689b du 07/12/2026. Étape version-20261207-rendu (action A-65) : 3 défauts de rendu antérieurs relevés par la critique d'implémentation du 06/12, établis à la mesure par un agent constructeur.
- **Références ledger** : `forge\ledger.jsonl` seq 868
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas du pilot, dossier `_arrivee` des retours.
- **Statut** : remis le 2026-12-07

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## forge-design, render_page V11 « controles_desalignes »

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-170 | majeur | générique | Le 07/12/2026, le calcul de V11 a été rejoué dans la page servie, de 390 à 3840 px. Sur le Pilotage des coûts, V11 retient comme premier contrôle la case `input[data-all]` d'un `details.choice` fermé : elle n'est pas affichée, mais Chromium lui donne une boîte, 62 px sous `select#period`. Le contrôle visible, `summary.control`, est à 0 px. V11 ne compte pas un `summary` comme contrôle et n'emploie pas `dansDetailsFerme()` de `render_page.py` ; sa garde TF-2162 teste l'enfant de la grille au lieu de son premier contrôle. Sur l'Empreinte, à 768 et 1024 px, V11 compare un bouton de la ligne de sous-titre à un champ de la ligne de données suivante : les 25,8 px mesurés sont la légende du groupe. La garde des volets ne reconnaît pas un groupe dont le filet est porté par son titre `h3`. 8 verdicts FAIL sur 5 rôles tiennent à cette seule règle ; mêmes signalements pour d'autres écrans en seq 176 et 760 (seq 868). | Dans V11, compter `summary` comme contrôle et écarter les descendants d'un `details` fermé par `dansDetailsFerme()` ; appliquer la garde TF-2162 au premier contrôle de l'enfant ; reconnaître comme volet un groupe ouvert par son propre titre. |

## La règle qui aurait évité le retour

RT-170 relève d'une classe à créer, `alignement-mesure-sur-controle-invisible`, famille `contrat-interface-forge`.

## Remarques restées au produit

- RT-170, parade locale : écrans non modifiés, preuve versionnée dans `forge/etapes/version-20261207-rendu/releves/preuve-faux-positifs-v11.json` avec 6 captures. Généralisable : oui, porté au tableau ci-dessus.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (9 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Sur le troisième défaut, la critique a mesuré juste : la table des Comptes débordait bien, et le sélecteur coupait son option ; corrigés, les 2 écrans passent 21/21 et 20/20.

## Ordre recommandé

RT-170 seul.
