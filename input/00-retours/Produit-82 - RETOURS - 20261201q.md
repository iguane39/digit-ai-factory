# Retours forges — Produit-82 — 20261201q

- **Contexte** : essai des piles de test isolées d'Produit-82 le 01/12/2026, de 21:04 à 22:51, pendant qu'une autre session du produit travaillait dans le même dossier.
- **Références ledger** : `forge\ledger.jsonl` seq 615
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, sessions parallèles d'un même produit

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-114 | majeur | générique | Pendant l'essai, la session 932840ad a modifié des fichiers de tests sans commit et reconstruit l'image `Produit-82-portail:1.0` à 21:10:09. L'essai à 1 pile dans le dossier partagé a échoué sur 2 parcours pour cette seule raison, en 27,1 minutes perdues. L'agent a rejoué toutes ses mesures dans une copie `git archive`. Les noms d'images `Produit-82-*:1.0` et le nom de projet par défaut sont communs à toutes les sessions du poste. Preuve : seq 615. | Au gabarit de produit : noms d'images et de projet suffixés par la session ou la copie de travail, et toute série de mesure jouée depuis un commit, jamais depuis le dossier partagé. |

## La règle qui aurait évité le retour

Classe proposée `ressources-locales-partagees-entre-sessions`, famille `versionnement-livrable` : 2 sessions d'un même produit ne partagent ni dossier de travail ni image de conteneur pendant une mesure. RT-111 (déploiement depuis un commit) en est le cas du déploiement.

## Remarques restées au produit

- Gain mesuré de la série complète sur 6 piles isolées : 320 s contre 1040 s sur 1 pile, même code et mêmes comptes de tests. Généralisable : oui, la méthode part déjà en RT-104 (lot `20261201j`).
- 2 dépendances entre fichiers de tests trouvées par l'essai : P3b dépend du trafic de `test_socle.py`, et 8 étapes du parcours des tableaux ne se jouent qu'au-delà de 60 lignes de coûts. Généralisable : non, propre aux tests du produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le registre des sessions du produit a nommé l'autre session et ses fichiers tenus, ce qui a permis d'attribuer l'échec sans enquête.

## Ordre recommandé

RT-114 seul.
