# Retours forges — digit-ai-marketing — 20261214e

- **Contexte** : 3 reproches du porteur, le 14/12/2026, sur le guide de l'apprenant du 16/12 (20261214b), une page HTML jugée PASS par check_html, render_page et les 17 oracles de design ; corrigés dans la version 20261214c.
- **Références ledger** : `forge\ledger.jsonl` seq 1581, 1582 et 1583 (entrées `type: retour` vers forge-agents).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 14/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 page de 265 liens, 9 tableaux et 5 onglets ; 3 défauts visibles du porteur, 0 vu par les oracles. Ce lot remonte 3 retours au pilot.

---

## Socle des pages HTML (`forge-agents`)

Trois défauts que le porteur dit avoir déjà remontés plusieurs fois ont passé tous les oracles du socle.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-240 | majeur | générique | **Une page à 9 tableaux reste dans une colonne de 900 px sans qu'aucun oracle ne le dise.** Faits : sur le guide 20261214b, `.contenu` porte `max-width: 900px` et un `data-colonne-ok`, tous deux recopiés du guide de référence 20261208a ; à 2 462 px de fenêtre, le texte occupe 858 px. check_html, render_page et run-oracles-design rendent PASS, 17 sur 17. Le porteur : « Pourquoi les textes sont encore centrés sur une toute petite colonne alors qu'il y a plein de place ? ». Déclarée `data-page="donnees"`, la même page sort FAIL à L26 sur `.contenu` et `.wrap`. (ledger seq 1581) | L26 présume une page de données au-delà de 3 tableaux, ou V17 mesure la colonne de contenu effective et non le conteneur principal ; un `data-colonne-ok` posé sur un conteneur de tableaux ne fait pas taire L26. |
| RA-241 | majeur | générique | **265 liens sans infobulle passent tous les oracles.** Faits : le guide 20261214b compte 265 `<a href>` et 0 attribut `title` ; le composant `infobulle.js` du socle n'était pas posé. Aucun oracle ne le signale. Le porteur : « Pourquoi est-ce qu'il n'y a pas de tooltip sur les liens ? ça aussi ça a déjà été remonté plein de fois ». (ledger seq 1582) | Une règle du socle compte les liens sans `title` ni `aria-describedby` et rappelle le composant `infobulle.js` du § 13 de `composants.md`. |
| RA-242 | majeur | générique | **Une suite de 12 codes en prose n'est pas vue.** Faits : la phrase « vos 12 exercices : G4, G17, G6, G18, G19, G1, G11, G13, G21, G22, G15 et G20 » paraît dans 5 onglets ; L12 ne juge les énumérations que dans les cellules. Le porteur : « Comment est-ce qu'on peut imaginer qu'une énumération de codes successifs peut être considérée comme lisible ? Et pourquoi ce n'est pas en liste ? ». (ledger seq 1583) | Signaler en prose 4 codes ou plus à la suite, lettres puis chiffres séparés par des virgules ; remède : une liste numérotée, chaque code suivi de son titre. |

## Remarques restées au produit

- RP-264 : la session a recopié la feuille de style et le `data-colonne-ok` du guide de référence sans les relire ; corrigé à la source dans `forge/oracles/guide-participant-16-12-20261213/generer.py`, mémoire de session posée. Généralisable : non, l'erreur est celle de la session ; la part générale est portée par RA-240.

## Rattachement

RA-240 vise la classe `page-html-largeur-lecture-donnees`. RA-241 et RA-242 portent chacun une `classe-a-creer` dans la famille `page-html-socle`, avec sa `classe_proposee` au sidecar.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

- « Fit-Retail - Guide Apprenant 16-12 » (5 versions) : reste au produit, parce que ses versions du 13 et du 14/12/2026 suivent les demandes du porteur sur une seule journée de formation, sans changement de forme ; sa forme est celle du guide d'exercice autoportant, généré par un script du produit, déjà déclarée pour « Guide - Exercice Claude Code participant ».

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Une fois la page déclarée page de données, L26 et L27 ont relevé la bride et les 25 en-têtes sans définition, avec le remède.

## Ordre recommandé

RA-240 d'abord : il ouvre la voie à L26 et L27 sur toute page à tableaux. Puis RA-241, puis RA-242.

## La règle qui aurait évité le retour

RA-240 : une page à tableaux se déclare page de données. RA-241, classe proposée `page-html-lien-sans-infobulle` : chaque lien porte une infobulle qui complète son texte. RA-242, classe proposée `page-html-codes-enumeres-en-prose` : jamais plus de 3 codes à la suite en prose.
