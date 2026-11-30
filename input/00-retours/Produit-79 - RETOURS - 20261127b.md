# Retours forges — Produit-79 — 20261127b

- **Contexte** : autre — décisions D-1000 à D-1002 de l'exploitant, mesure GA4 des réservations venues des réseaux et branchement de la stratégie de l'hiver sur la préparation du jeudi, le 27/11/2026, hors run
- **Références ledger** : `forge\ledger.jsonl` seq 1292, 1293 (entrées `type: retour`)
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, par `node forge\retours\oracle-lot.mjs "<ce fichier>.md" --remettre`.
- **Statut** : remis le 27/11/2026

---

Convention de gravité : bloquant, majeur, mineur.

Aucun retour vers une forge sur ce lot : les deux retours du tour visent le produit et y sont traités.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| La restitution du 27/11 disait « réservations venues des réseaux non mesurées » sur le seul échec du serveur `analytics-mcp`, sans essayer la voie du dépôt : `forge/etapes/pilotage/sources.py` rattache chaque lundi chaque réservation du site à la source GA4 du dernier clic « Réserver » (seq 1292) | mesure rejouée par cette voie le 27/11 à 16h01 (seq 1291) ; étude passée en version c, registre et fiche de conception corrigés dans le même tour | non | erreur de la session : la loi n° 5 impose déjà d'énumérer les 4 voies, dont l'automatisation du dépôt, avant de déclarer une action ou une mesure impossible |
| Sur le Dell XPS 16, `GOOGLE_APPLICATION_CREDENTIALS` et `CLOUDSDK_CONFIG` du `.env` pointent hors du profil utilisateur : `synchro-poste.mjs` refuse de les poser, V4 rend FAIL 2 fois, et toute lecture Google locale échoue « aucune identité Google » (seq 1293) | lecture faite pour ce relevé depuis le coffre, sans toucher au `.env` ; action A-13 au registre pour porter les 2 chemins sous le profil | non | le juge V4 de `synchro-poste.mjs verifier` voyait déjà le défaut : le garde-fou a joué son rôle, la correction est une valeur du `.env` de ce produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit du catalogue sur ce lot ; la version c de l'étude suit la famille `etude-opportunite`, G6 PASS sur sa fiche et sur le document.

## Documents mûrs

Trois documents mûrs, mesurés par le contrôle du lot, aux mêmes verdicts que le lot 20261127a :

- « Guide - E-mail de la veille d'arrivée », 9 versions datées. Verdict : reste au produit, parce qu'il décrit un modèle d'e-mail de la plateforme de réservation propre à ce produit.
- « Guide - E-mails Beds24 en HTML », 7 versions datées. Verdict : reste au produit, pour la même raison.
- « Dashboard - Acquisition et réservations », 5 versions datées. Verdict : reste au produit, parce qu'il instancie une famille proposée qui n'existe pas encore au catalogue.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot ; celui du mode développement des applications Meta est remonté par le lot 20261127a.

## Confirmations positives

- Les fonctions du courriel du lundi (`clics_reserver`, `reservations`, `rattacher`) se rejouent hors du courriel, sur une période choisie, sans code nouveau : la mesure des réservations venues des réseaux a pris 2 appels.
- `programmer_publications.py verifier`, rejoué sur les 8 semaines déjà publiées après l'ajout de 3 règles, a montré que la règle Facebook frappait des publications déjà programmées chez Meta ; la correction l'a limitée aux publications pas encore programmées avant toute poussée.

## Ordre recommandé

Aucun retour vers une forge à ordonner.

## La règle qui aurait évité le retour

- Première remarque : la loi n° 5, déjà écrite ; elle n'a pas été appliquée à une mesure, seulement pensée pour une action.
- Seconde remarque : aucune règle à créer ; le juge V4 existait et rendait FAIL.
