# Retours forges — Produit-82 — 20261206d

- **Contexte** : session c6201ea5 du 06/12/2026. Déploiement en qualif de la version des intentions, demandé par le porteur (« Déploie en Qualif puis en Prod »).
- **Références ledger** : `forge\ledger.jsonl` seq 775
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas du pilot, dossier `_arrivee` des retours.
- **Statut** : remis le 2026-12-06

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## Pilot, étape close sans recette hébergée

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-153 | majeur | générique | L'étape des intentions s'est close le 05/12 sur `make test` vert (287 réussis, seq 748) et forge_tests sans pan bloquant. Déployée en qualif le 06/12, sa recette hébergée rend code 1 : 4 tests neufs lisent la boîte de capture Mailpit ou le secret du portail, absents de l'instance, et le parcours public s'arrête à l'étape EF-85 sur le dialogue de confirmation ajouté par le lot WP-C, qui ne s'ouvre que sur une clé de fournisseur déjà posée (seq 775). Le premier déploiement a coûté 28 minutes, et un second a été nécessaire. | La clôture d'une étape qui touche au code joue la recette de l'environnement de qualif, ou un contrôle statique : un test qui lit Mailpit ou une variable propre à un autre service porte la marque de SKIP motivé à la recette. |

## La règle qui aurait évité le retour

RT-153 relève d'une classe à créer, `etape-close-sans-recette-hebergee`, famille `hook-ou-gate`.

## Remarques restées au produit

- RT-153, sa correction locale : commit f2400d6, 4 tests en SKIP motivé à la recette et parcours public qui confirme le dialogue de remplacement. La clé faite d'espaces reste refusée par le serveur avant toute écriture. Généralisable : oui, porté au tableau ci-dessus.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

- « Produit-82 - Dashboard tests » (9 versions datées sous `output/`) : reste au produit, parce que chaque version est le relevé daté d'une série de tests du produit, régénéré à chaque campagne, et non une forme rédigée à reprendre.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La sauvegarde de la base de qualif avant déploiement et le décompte avant et après la recette (7 organisations, 49 identités) ont tenu.

## Ordre recommandé

RT-153 seul.
