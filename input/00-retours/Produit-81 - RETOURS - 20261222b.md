# Retours forges — Produit-81 — 20261222b

- **Contexte** : autre (stratégie de recette de la livraison en Qualification au déploiement en Qualification ; hors run)
- **Références hors run** : forge/hors-run.jsonl seq 58 ; `forge/mobilisation.jsonl` (demande du 22/12/2026 à 21:26 UTC, session 62c272dc) ;
- **Remise au pilot** : par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : a_remettre

## factory (`digit-ai-factory`)

Une friction à l'écriture du livrable : le catalogue des documents n'a pas de famille pour une stratégie de recette.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-74 | mineur | générique | `output/Produit-81 - Strategie de recette Qualif - 20261222b.md` : le hook `[famille]` rend G8 à chaque écriture (« aucune famille du catalogue ne couvre « strategie de » », clés proches vides). Les 29 familles de `gabarits/documents/catalogue.jsonl` couvrent cahier de tests, dashboard tests, checklist, dossier MEP, mais pas une stratégie de recette | déclarer une famille `strategie-de-recette` (types de nom « strategie de recette », « strategie de tests ») avec son gabarit : critères de sortie, portes et contrôles avec commande et attendu, incidents passés reliés aux portes, matrice de couverture, accès de recette, première application ; et un oracle de forme qui vérifie qu'à chaque contrôle correspondent une commande et un attendu |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le banc hors ligne n'avait pas été rejoué de la 3.1.11 à la 3.1.14 : 3 tests rouges depuis la 3.1.12, invisibles | banc rejoué, navigation adaptée (fenêtre d'annonce fermée par son bouton), 34 sur 34 sur la 3.1.15 ; la stratégie impose le banc à chaque build (porte A4) | non : la règle « une suite non jouée n'est pas un garde-fou » existe déjà (forge_tests.chaine, TF-1043) | reste au produit |
| L'attendu C10 datait d'une décision remplacée par la consigne de la 3.1.15 | attendu mis à jour, contre-épreuve rouge sur la 3.1.14 | non : propre aux données de ce produit | reste au produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé.

## Confirmations positives

- `oracle-ecriture` a relevé 4 titres et en-têtes qui annonçaient au lieu de nommer, et une valeur en lettres ; corrigés avant remise.
- `allouer-indice.mjs --reserver` a réservé les indices du livrable et du lot sans conflit avec la session voisine.

## Ordre recommandé

RT-74.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

Un type de livrable que les produits écrivent à chaque mise en Qualification a sa famille au catalogue avant le premier produit qui l'écrit.
