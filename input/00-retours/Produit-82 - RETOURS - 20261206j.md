# Retours forges — Produit-82 — 20261206j

- **Contexte** : session 2142689b du 06/12/2026. Étape version-20261206-intentions (2ᵉ vague de sujets des intentions, D-98 d), relais du lot W2-A par un agent constructeur.
- **Références ledger** : `forge\ledger.jsonl` seq 825
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas du pilot, dossier `_arrivee` des retours.
- **Statut** : remis le 2026-12-06

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## forge-design, oracle-a11y : un id dupliqué qui n'existe pas

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-160 | mineur | générique | Le 06/12/2026, la critique d'implémentation (`run-oracles-design.mjs`) a rendu au relais W2-A « 1 id dupliqué » (4.1.1) sans nommer l'id. `oracle-a11y.py` l. 67 lit la propriété `e.id`, que masque un champ caché `name=id` dans 2 formulaires : `form.id` rend alors l'élément `input`. L'agent a retiré des attributs id inutiles pour passer (seq 825). | Lire `getAttribute('id')` au lieu de `e.id`, et nommer l'id dupliqué dans le constat. |

## La règle qui aurait évité le retour

RT-160 relève d'une classe à créer, `oracle-lit-une-propriete-masquee`, famille `contrat-interface-forge`.

## Remarques restées au produit

- RT-160, parade locale : attributs id inutiles retirés des 2 formulaires de la page Clés. Généralisable : oui, porté au tableau ci-dessus.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (9 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La critique d'implémentation a trouvé sur les écrans neufs du lot 3 vrais défauts (message d'erreur non relié à son champ, option tronquée, champ trop étroit), corrigés avant la remise.

## Ordre recommandé

RT-160 seul.
