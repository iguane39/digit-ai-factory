# Retours forges — digit-ai-marketing — 20261214f

- **Contexte** : relecture humaine, le 14/12/2026, du guide de l'apprenant du 16/12 (20261214b) et du support de formation ; corrections appliquées dans le guide 20261214d et le support 20261214e.
- **Références ledger** : `forge\ledger.jsonl` seq 1606 et 1607 (entrées `type: retour` vers forge-agents).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 14/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 page à 5 onglets de parcours ; 18 constats de la relectrice, dont 2 qui touchent le socle des pages HTML. Ce lot remonte 2 retours au pilot.

---

## Socle des pages HTML (`forge-agents`)

Deux constats d'une relecture humaine portent sur le socle : un défaut que ses oracles ne voient pas, et une règle que le lecteur juge sans apport.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-243 | majeur | générique | **Un lien fait changer d'onglet alors que sa cible existe dans l'onglet courant.** Faits : dans le guide 20261214c, la ligne P2 du tableau de choix renvoie vers des fiches de l'onglet P1, la ligne P5 vers P1, P2 et P3, et G21 de P4 vers `#p1-g19`. check_html, render_page et les 17 oracles de design passent. | Pour une page à composant `tabs.js`, signaler un lien interne vers un autre panneau quand le panneau qui porte le lien, ou la ligne qui le nomme, a une cible de même suffixe. |
| RA-244 | mineur | générique | **L30 (chapitre) demande une phrase que le lecteur juge inutile.** Faits : la page portait 13 `.contenu` « Ce chapitre contient … » pour satisfaire L30 ; la relectrice les juge sans apport à côté du sommaire et du lexique. Retirés en 20261214d, L30 avertit 13 fois. | Admettre qu'un chapitre dont le sommaire porte déjà la description, ou dont le chapeau `.ch-apprend` nomme le contenu, satisfait L30 sans phrase « Ce chapitre contient ». |

## Remarques restées au produit

- RP-265 : la demande d'aide de la poussée faisait partir le fichier de clés de l'exercice G4 sur GitHub, et le run attendait une réponse pendant le déjeuner. Défauts du contenu de ce produit, corrigés dans `forge/oracles/guide-participant-16-12-20261213/contenu.py`. Généralisable : non, le défaut tient au texte des demandes d'aide de ce guide.

## Rattachement

RA-243 et RA-244 portent chacun une `classe-a-creer` dans la famille `page-html-socle`, avec sa `classe_proposee` au sidecar.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La mesure de hauteur à 390 px, toutes aides ouvertes, a borné les ajouts : 49 840 px pour le plus long onglet, sous le seuil de 50 000.

## Ordre recommandé

RA-243 d'abord : un lecteur perdu entre deux onglets ne retrouve plus son parcours. Puis RA-244.

## La règle qui aurait évité le retour

RA-243, classe proposée `page-html-lien-change-d-onglet` : dans une page à onglets, un lien mène d'abord à la cible de son propre onglet. RA-244, classe proposée `page-html-annonce-de-contenu-redondante` : une annonce de contenu ne répète pas le sommaire.
