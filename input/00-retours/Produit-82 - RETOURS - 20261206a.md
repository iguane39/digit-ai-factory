# Retours forges — Produit-82 — 20261206a

- **Contexte** : session 5ca07d7e, nuit du 05 au 06/12/2026. Rejeu de la critique d'implémentation des écrans Skills et Conversation après correction, en fin d'étape des intentions.
- **Références ledger** : `forge\ledger.jsonl` seq 759, 760
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-06

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-page-html, deux règles de rendu qui se contredisent sur un volet latéral

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-150 | majeur | générique | `render_page.py` V11 (`controles_desalignes`) ne reconnaît une grille de mise en page que si l'enfant est un `nav` ou dépasse la hauteur de la fenêtre (`render_page.py:2003`, TF-1663). Sur `/espace/conversation`, le volet « Vos conversations » était un `nav` sans lien ; NS1 l'a refusé, et il est devenu une `section`. V11 a alors comparé le bouton « Nouvelle conversation » du volet 1 au premier bouton radio du volet 2 : écart de 10 px, bloquant, de 1440 à 3840 px, sur 2 rôles (seq 760). La capture à 1920 px montre 3 volets de mise en page, pas une rangée de champs. Il a fallu un rejeu de 25 minutes pour le voir. | V11 reconnaît une grille de volets par la géométrie : enfants directs d'une grille, chacun bordé et de hauteur propre. Le message de NS1 nomme l'exemption de V11 à poser quand le `nav` devient une `section`. |

## La règle qui aurait évité le retour

RT-150 propose la classe `regles-de-rendu-contradictoires`, famille `page-html-socle`, libellé « Deux règles de rendu qui se contredisent sur un même élément ». Le pilot décide de sa création.

## Remarques restées au produit

- EF1 sur `/espace/skills` n'était levé qu'à moitié : le champ Nom n'avait pas l'emplacement `erreur-skill-nom` où le contrôle écrit son message (seq 759). Corrigé par le commit 78adad0, avec la déclaration `data-alignement-ok` et `data-colonne-ok` des volets de la conversation ; second rejeu en cours. Généralisable : non, c'est un défaut du portail.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (7 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `oracle-erreurs-formulaire` distingue le champ non désigné du champ marqué sans message relié : son second message a donné la cause exacte du défaut restant.

## Ordre recommandé

RT-150 seul.
