# Retours forges — Produit-82 — 20261206c

- **Contexte** : session 5ca07d7e du 06/12/2026. Restitution de la mise à jour du prompt du skill Intentions selon D-97 (b).
- **Références ledger** : `forge\ledger.jsonl` seq 770
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas du pilot, dossier `_arrivee` des retours.
- **Statut** : remis le 2026-12-06

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## Pilot, préférence du porteur et règle S9 en contradiction

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-152 | mineur | générique | La préférence « Bloc 0 : le chemin complet entre parenthèses après chaque fichier affiché (17/11) » de `references\PREFERENCES-PORTEUR.md` et la règle S9 du préjugement se contredisent. Le 06/12 à 12:41, la ligne « Livré : [lien](chemin) (chemin complet) » du bloc 0 rend S9, vocabulaire technique nu, que le chemin soit écrit en clair ou en span de code ; la restitution n'est pas affichable. Sans le chemin entre parenthèses, elle l'est (seq 770). La session a retiré le chemin du bloc 0 ; il reste dans le lien et au bloc 9. | S9 exempte le chemin entre parenthèses qui suit le lien de la ligne « Livré : », ou la préférence se reformule pour placer le chemin complet au bloc 9. |

## La règle qui aurait évité le retour

RT-152 relève de la classe `regle-de-forme-primant-sur-la-demande`, famille `restitution-forme`.

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (7 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le préjugement a vu le conflit avant l'affichage : aucune restitution refusée en fin de tour.

## Ordre recommandé

RT-152 seul.
