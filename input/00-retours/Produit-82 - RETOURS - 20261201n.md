# Retours forges — Produit-82 — 20261201n

- **Contexte** : redéploiement de la recette d'Produit-82 le 01/12/2026 à 21:27, pendant que 2 sessions du produit et 2 agents travaillent dans le même dépôt.
- **Références ledger** : `forge\ledger.jsonl` seq 599
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, déploiement d'un produit à plusieurs sessions

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-111 | bloquant | générique | À 21:27, 27 fichiers de `Produit-82/` portaient des modifications non commitées : celles d'une autre session du produit (renommage du portail, icônes) et celles d'un agent (Makefile, `docker-compose.yml`, outils de test). `deployer.py` construit l'image depuis le dossier de travail : un redéploiement les aurait envoyées à la recette, sans revue ni test. La session les a évitées en déployant depuis un `git worktree` au commit 4cd5f07. Preuve : seq 599. | Tout outil de déploiement d'un produit part d'un commit nommé, jamais de l'arbre de travail ; le gabarit de déploiement du pilot le porte, et le refus d'un arbre sale le nomme. |

## La règle qui aurait évité le retour

Classe proposée `deploiement-depuis-arbre-de-travail-partage`, famille `versionnement-livrable` : un déploiement part d'un commit, et ce commit figure dans le verdict du déploiement.

## Remarques restées au produit

- 3 pièges ajoutés à `forge/PIEGES-CONNUS.md` : déploiement depuis l'arbre partagé, Opérateur local à mot de passe fixe, test qui lit un fichier absent de l'image. Généralisable : oui pour le premier, qui part en RT-111 ; non pour les 2 autres, propres au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le registre des sessions du produit a signalé à l'ouverture du tour les fichiers tenus par 2 sessions, ce qui a fait vérifier l'arbre avant le déploiement.

## Ordre recommandé

RT-111 seul.
