# Retours forges — Produit-68 — 20261224e

- **Contexte** : run — run de version `version-20261224-defauts-e2e`, page HTML d'une étude rendue par le générateur du pilot, le 24/12/2026
- **Références ledger** : `forge/ledger.jsonl` seq 11 ;
- **Références hors run** : aucune entrée hors run sur ce lot
- **Remise au pilot** : copie dans le sas `<pilot>\input\00-retours\_arrivee\` par `oracle-lot.mjs --remettre`.
- **Statut** : remis le 24/12/2026

Convention de gravité : bloquant · majeur · mineur.

## factory (`digit-ai-factory`)

Le générateur de page d'étude rend une page que l'oracle des filtres refuse, sous la marque de la forge. Les 3 retours viennent du rapport de l'agent rédacteur ; la session ne les a pas rejoués.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RX-29 | majeur | générique | Le 24/12/2026, `generer-page-etude.mjs` (stable-20261223a) câble `find-in-page.js`, qui surligne sans masquer. `oracle-filtres-tableau` rend G14 bloquant sur le tableau de 12 lignes de l'étude `Stratégie de tests de bout en bout - 20261223c`. L'agent a écrit hors dépôt une enveloppe qui pose `table-search.js` ; la page livrée n'est donc pas la sortie brute du script. `forge/ledger.jsonl` seq 11. | Câbler `table-search.js` dans le générateur dès qu'un tableau dépasse le seuil de G14 ; fixture : étude à tableau de 12 lignes, oracle des filtres PASS sur la sortie brute. |
| RX-30 | majeur | générique | Le même jour, la page générée porte « Digit-AI » en en-tête et en pied de page, pour une étude remise à un client tiers, Produit-68. Ces libellés viennent du gabarit. `forge/ledger.jsonl` seq 11. | Lire la marque de l'émetteur dans le profil du produit ; refuser de générer sans elle. |
| RX-31 | mineur | générique | Le même jour, à 768 px et moins, la règle `table.repli-cartes td { display: grid }` du socle scinde en blocs une cellule qui mêle texte et code en ligne : à 390 px, une cellule se lit en 4 morceaux. Aucun oracle ne le relève. L'oracle d'écriture lit de son côté le sommaire généré comme un paragraphe de 13 phrases (EC-20). `forge/ledger.jsonl` seq 11. | Envelopper le contenu de la cellule dans un seul bloc ; fixture de cellule texte et code à 390 px ; exclure `nav` et sommaire de EC-20. |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| La source de l'étude a reçu 13 chapeaux, 1 exemple de lecture et 1 historique pour passer `check_html.py`. | Ajouts de forme faits par l'agent, sans changement de chiffre ; déclarés au porteur. | non : mise en forme de cette étude | Traité dans le tour, sans remontée. |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `check_html.py` a relevé 13 manques réels de lecture sur l'étude (12 chapitres sans chapeau, 1 tableau sans exemple), corrigés à la source.

## Ordre recommandé

1. RX-29 d'abord : toute étude à tableau sort du générateur en échec bloquant.
2. RX-30 ensuite : une marque fausse part chez un client.
3. RX-31 en dernier.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RX-29 relève d'un générateur dont la sortie brute échoue à l'oracle de son propre socle, classe proposée `generateur-refuse-par-son-oracle` : la sortie d'un script du pilot devrait passer les oracles du pilot sans retouche.
