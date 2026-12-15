# Retours forges — digit-ai-marketing — 20261215a

- **Contexte** : construction, le 15/12/2026, de la page de données qui présente les propositions de la relecture du Trio sur le guide de l'apprenant du 16/12 (indice 20261215a).
- **Références ledger** : `forge\ledger.jsonl` seq 1609 et 1610 (entrées `type: retour` vers forge-agents).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 15/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 page de données, 1 tableau filtrable de 50 lignes et 12 colonnes ; 2 frictions avec le socle des pages HTML pendant sa construction. Ce lot remonte 2 retours au pilot.

---

## Socle des pages HTML (`forge-agents`)

Deux règles du socle ont coûté un aller-retour chacune : un échec dont le message ne nomme pas sa cause, et un repli en cartes qui laisse agir une largeur de colonne.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-245 | mineur | générique | **L7 cherche le chapeau sous la cible du sommaire, sans le dire.** Faits : le sommaire visait les titres h2 (`#t-bref`) ; check_html a rendu 4 échecs L7 « sans chapeau d'ouverture », alors que chaque section portait un `.ch-apprend` de plus de 40 caractères sous son titre. L'id posé sur la section a levé les 4 échecs. | Quand la cible du sommaire est un titre, prendre sa section parente comme chapitre ; à défaut, écrire dans le message que le chapitre est l'élément visé par le lien du sommaire. |
| RA-246 | mineur | générique | **Le repli en cartes laisse agir un `colgroup` à largeurs.** Faits : un `colgroup` en pourcentages, voulu à 1 280 px, s'applique encore aux cartes à 390 px. render_page mesure 57 152 px de haut au lieu de 45 621 et refuse la capture (CAP-1, seuil 50 000). `colgroup { display: none }` sous 900 px a rendu 45 621 px. | Ajouter au socle `table.repli-cartes colgroup { display: none; }` dans la même règle de repli que `thead`. |

## Remarques restées au produit

Rien à dire : aucune remarque n'est restée au produit sur ce lot.

## Rattachement

RA-245 et RA-246 portent chacun une `classe-a-creer` dans la famille `page-html-socle`, avec sa `classe_proposee` au sidecar.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La porte des noms du lanceur des relecteurs tiers a refusé l'envoi d'une copie qui portait encore le nom du produit dans 48 adresses et chemins ; la copie renommée est partie au second essai.
- oracle-filtres-tableau a joué la recherche dans Chromium : 50 lignes vues, 1 après la saisie, 50 après l'effacement.

## Ordre recommandé

RA-246 d'abord : une seule ligne de CSS au socle, et une page à tableau large ne tombe plus sous CAP-1. Puis RA-245.

## La règle qui aurait évité le retour

RA-245 (classe proposée `page-html-message-sans-lieu-cherche`) : un échec nomme l'élément où il a cherché. RA-246 (classe proposée `page-html-repli-cartes-colonnes-dimensionnees`) : un repli en cartes neutralise tout ce qui dimensionne les colonnes.
