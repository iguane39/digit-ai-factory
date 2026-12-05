# Retours forges — Produit-82 — 20261205e

- **Contexte** : session 5ca07d7e du 05/12/2026, étape `version-20261205-intentions`. Le lot WP-A, construit par un agent sur sa propre copie et sa pile isolée, a joué la critique d'implémentation sur 19 écrans et régénéré la vue du modèle de données.
- **Références ledger** : `forge\ledger.jsonl` seq 696, 697, 698 et 699
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-forge-design, critique d'implémentation

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-128 | majeur | générique | `oracle-saisie` SA6 rend FAIL sur la page Journal (2 rôles, 2 compositions). Son motif associe, sur 300 caractères du script intégré, un keydown de `visite.js` l. 112 (Échap seule) ou de `conversation.js` l. 646 au `preventDefault` d'un clic voisin ; aucun écouteur ne vise le champ de date jugé (seq 696). | SA6 relie le keydown à l'élément de saisie jugé avant d'accuser. |
| RT-129 | majeur | générique | `run-oracles-design` a pris 6,5 à 10 minutes par écran pendant que 3 autres lots tournaient ; `render_page` est tombé en SKIP au-delà de 2 lanceurs simultanés ; 19 écrans rendus sur 54 listés par `ecrans-changes.mjs` (seq 697). | Une file qui sérialise les lanceurs au lieu de rendre SKIP, et un mode à une seule largeur pour un écran dont la structure n'a pas changé. |

## Pilot, générateur des vues du projet

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-130 | mineur | générique | La vue `docs/projet/MODELE-DONNEES.html`, générée par le pilot et jamais éditée, échoue à `check_html` sur L7, L10 et L18, avant comme après sa régénération (seq 698). | Le générateur du modèle de données passe `check_html`, avec une recette qui le rejoue. |

## La règle qui aurait évité le retour

RT-128 relève de la classe `oracle-faux-positif`. RT-129 propose la classe `critique-de-rendu-non-tenable-sous-charge`, famille `hook-ou-gate`. RT-130 propose la classe `vue-generee-hors-socle-html`, famille `page-html-socle`. Le pilot décide de leur création.

## Remarques restées au produit

- L'outil de pile isolée de l'étape efface, par le nettoyage de fin de série, les organisations qu'un autre test crée en parallèle sur la même pile, et demande `MSYS_NO_PATHCONV` sous Git Bash ; les parcours navigateur locaux lisent `.env` et ignorent la surcharge d'images (seq 699). Généralisable : non, ce sont des outils propres à l'étape et au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr nouveau ; « Produit-82 - Dashboard tests » est déclaré au lot 20261205a.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `render_page` a trouvé à 1024 px un débordement de 9 px de la table Identités, et un module seul à gauche dans Mon compte ; les 2 sont corrigés.

## Ordre recommandé

RT-129 d'abord (il conditionne toute critique d'un lot large), puis RT-128, puis RT-130.
