# Retours forges — digit-ai-marketing — 20261215b

- **Contexte** : corrections, le 15/12/2026, du guide de l'apprenant du 16/12 après la relecture du Trio (indice 20261215b).
- **Références ledger** : `forge\ledger.jsonl` seq 1623 (entrée `type: retour` vers forge-agents).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 15/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 page de 5 onglets et 58 fiches d'exercice, 33 propositions appliquées ; 1 friction avec le composant d'onglets du socle. Ce lot remonte 1 retour au pilot.

---

## Socle des pages HTML (`forge-agents`)

Le composant d'onglets perd l'ancre d'une fiche quand le lecteur suit un lien dans la page.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-247 | mineur | générique | **tabs.js réécrit l'adresse sur le panneau au changement d'ancre.** Faits : dans le guide, un lien vers `#p3-g12` ouvre l'onglet P3 et fait défiler jusqu'à la fiche, puis `activer()` appelle `history.replaceState` avec `#p3`. Rejoué dans Chromium le 15/12/2026 : l'adresse finale est `#p3`. Au chargement, `ouvrirDepuisHash(true)` garde l'ancre (TF-3119) ; l'écouteur `hashchange` appelle `ouvrirDepuisHash()` sans ce drapeau. | Passer `true` dans l'écouteur `hashchange` quand la cible est un élément du panneau, pour garder l'ancre reçue ; ne réécrire l'adresse qu'au clic ou au clavier sur un onglet. |

## Remarques restées au produit

Rien à dire : aucune remarque n'est restée au produit sur ce lot.

## Rattachement

RA-247 porte une `classe-a-creer` dans la famille `page-html-socle`, avec sa `classe_proposee` au sidecar : `page-html-onglets-ancre-reecrite`.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- run-oracles-design en états ouverts a refusé la page à 52 284 px de haut à 390 px (CAP-1) : la hauteur ajoutée par les corrections ne passait pas en silence.

## Ordre recommandé

RA-247 seul : une ligne à changer dans l'écouteur `hashchange` du composant.

## La règle qui aurait évité le retour

RA-247, classe `page-html-onglets-ancre-reecrite` : un composant de navigation ne réécrit jamais l'ancre qu'il a reçue d'un lien ; il ne l'écrit que sur un geste du lecteur sur le composant lui-même.
