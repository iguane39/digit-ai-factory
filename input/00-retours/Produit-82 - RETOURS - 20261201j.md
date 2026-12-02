# Retours forges — Produit-82 — 20261201j

- **Contexte** : run de version des écrans de l'Opérateur, le 01/12/2026 ; le porteur pose une règle sur les décisions en attente, demande comment accélérer les tests, puis relève à 20:00 que ni la règle ni les principes de test n'ont été remontés.
- **Références ledger** : `forge\ledger.jsonl` seq 584, 585, 586
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, orchestration d'un run et remontée des règles du porteur

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-103 | majeur | générique | Règle du porteur du 01/12/2026, réponse D-86 (b) : une décision en attente non bloquante n'arrête aucun traitement en cours ou à venir qui peut continuer ou se lancer. Le même jour, la vague 2 a attendu D-82 à D-84 de 12:19 à 15:55, soit 1 h 05 perdues sur le chemin critique. Preuve : seq 584 et 582. | Porter la règle au gabarit de restitution (bloc 3 : dire ce qui avance malgré la décision) et au gabarit de consigne d'agent (ce qui dépend d'une décision ouverte, et ce qui n'en dépend pas). |
| RT-104 | majeur | générique | La série complète `make test` dure 46 minutes (16:27 à 17:13) : elle reconstruit la pile, joue 200 tests l'un après l'autre (600 s le 25/11), puis 4 parcours en navigateur en série. Chaque agent neuf relit le code pendant 24 minutes (16:00 à 16:24). Les contrôles d'écran rejouent les 18 écrans à chaque passe. Preuve : seq 585, `Produit-82/Makefile`, `avancement-vague-2.jsonl`. | Inscrire dans le gabarit de consigne de développement : lots de tests en parallèle sur des piles isolées ; série rapide pendant l'écriture, série complète en fin de vague ; carte du code régénérée à chaque commit ; contrôles d'écran limités aux écrans changés ; agent réutilisé pour les corrections. |
| RT-105 | majeur | générique | La session a rangé la règle D-86 (b) et ses principes de test dans la mémoire du produit et le plan du prochain run. Sa restitution a écrit « rien de neuf dans ce tour » sur la ligne de remontée, et le porteur l'a relevé à 20:00. La session avait jugé la portée « produit » parce que la règle avait été dite dans ce produit. Preuve : seq 586. | Faire poser par le hook de fin de tour la question de portée sur toute règle nouvelle du porteur : vaut-elle pour tous les produits ? Si oui, elle part en lot dans le tour. |

## La règle qui aurait évité le retour

RT-103 : classe proposée `decision-en-attente-bloque-le-travail-independant`, famille `contrat-interface-forge` ; seul ce qui dépend d'une décision ouverte l'attend. RT-104 : classe proposée `serie-de-tests-sequentielle-sans-cache-de-lecture`, famille `contrat-interface-forge` ; une série de tests qui peut se découper se joue en parallèle, et le code se lit une fois par une carte tenue à jour. RT-105 : classe proposée `regle-generique-du-porteur-gardee-au-produit`, famille `tracabilite-ledger` ; une règle du porteur se juge sur sa portée, et une règle générique part en lot dans le tour où elle est dite.

## Remarques restées au produit

- La règle D-86 (b) est aussi rangée dans la mémoire de la session du produit. Généralisable : oui, elle part en RT-103.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le hook de fin de tour a exigé le lot dans le tour même où les 3 retours ont été écrits.

## Ordre recommandé

RT-105, puis RT-103, puis RT-104.
