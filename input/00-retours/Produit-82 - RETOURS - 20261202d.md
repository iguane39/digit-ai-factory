# Retours forges — Produit-82 — 20261202d

- **Contexte** : session 9aae7f74 du 02/12/2026. Le porteur a vu sur la recette 2 contrôles pour le même geste sur une ligne de la page Identités : le sélecteur de rôle ajouté le matin et le bouton « Accorder Opérateur ».
- **Références ledger** : `forge\ledger.jsonl` seq 646 et 647
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-02

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-forge-design et digit-ai-forge-tests

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-121 | majeur | générique | Une correction a ajouté un sélecteur de rôle sur chaque ligne de la page Identités ; le bouton « Accorder Opérateur » de la même ligne changeait déjà le rôle. Le porteur l'a vu à la première capture. Au même moment, 3 parcours e2e, 2 tests ciblés et la critique d'implémentation étaient au vert. C15 juge qu'un même libellé mène à la même cible ; la réciproque, une même cible atteinte par 2 contrôles d'une même ligne, n'est jugée nulle part. Preuve : seq 646 et 647. | Un contrôle de forge-design relève, pour chaque ligne ou carte d'un écran servi, l'effet de chaque contrôle (méthode, adresse, champs cachés, valeur choisie) et signale 2 contrôles qui mènent au même effet. La consigne de correction d'un écran exige la liste des contrôles qui touchent déjà la même donnée avant d'en ajouter un. |

## La règle qui aurait évité le retour

RT-121 propose la classe `deux-controles-pour-un-meme-geste`, famille `affordance-ui`. Le pilot décide de sa création.

## Remarques restées au produit

- Le rôle Opérateur se donne et se retire par le sélecteur de rôle ; les boutons « Accorder Opérateur » et « Retirer Opérateur » sont retirés. Contrôle rouge → vert : `test_ef90_infobulle_de_l_option_operateur_et_un_seul_controle_de_role` trouvait encore « Retirer Opérateur » dans le bouton du dialogue de confirmation ; renommé « Retirer le rôle Opérateur », le test passe. L'étape e2e « aucun bouton de la colonne Actions ne double le sélecteur de rôle » passe, 134 étapes sur 134. Généralisable : oui, voir RT-121.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le dialogue de confirmation existant s'est rebranché sans changement sur le sélecteur de la ligne « Instance ».

## Ordre recommandé

RT-121 seul, à traiter avec RT-119 du lot 20261202c : tous deux portent sur les contrôles qu'aucune revue d'écran n'exerce.
