# Retours forges — Produit-82 — 20261205n

- **Contexte** : session 5ca07d7e du 05/12/2026, étape `version-20261205-intentions`. Un agent intégrateur a fusionné les lots WP-D et WP-B sur la branche commune, régénéré les vues du projet et lancé ses séries de tests par l'outil de processus du pilot.
- **Références ledger** : `forge\ledger.jsonl` seq 737 et 738
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## Pilot, générateurs et outils de processus

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-144 | mineur | générique | Après la fusion du lot WP-B, la vue `MODELE-DONNEES.html` générée par le pilot tronque le nom de table `portail_donnees_personnelles` (28 caractères), et `check_html` passe de 25 à 27 bloquants ; le message du générateur demande de corriger la source, alors que le nom est légitime (seq 737). | Le générateur rend les noms longs en entier, et sa recette porte un nom de 28 caractères. |
| RT-145 | mineur | générique | `processus-par-pid.mjs lancer`, que le contrat d'agent prescrit pour pouvoir arrêter un processus par son PID, n'écrit la sortie du processus lancé nulle part (seq 738). | `lancer` redirige la sortie vers un journal nommé et rend son chemin. |

## La règle qui aurait évité le retour

RT-144 rejoint la classe proposée au lot 20261205e pour RT-130, `vue-generee-hors-socle-html`. RT-145 propose la classe `sortie-de-processus-perdue`, famille `hook-ou-gate`. Le pilot décide de leur création.

## Remarques restées au produit

- L'en-tête de la composition TCO déborde aussi à 768 px ; l'en-tête « Part de conversation » est décalé dans la page Comptes du DPO / RSSI ; la vue fonctionnelle ne décrit pas encore les gestes et les actions de journal du lot WP-D ; les scripts de parcours locaux ignorent la surcharge d'images d'une pile isolée (seq 739). Généralisable : non, ce sont des défauts du produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr nouveau ; « Produit-82 - Dashboard tests » est déclaré au lot 20261205a.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- Le contrôle `ruff --select F821` a trouvé 5 fonctions perdues par une résolution de conflit avant le commit de fusion.

## Ordre recommandé

RT-144, puis RT-145.
