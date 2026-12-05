# Retours forges — Produit-82 — 20261205b

- **Contexte** : session 5ca07d7e du 05/12/2026. En préparant l'analyse L99 d'un prompt qui crée un skill de revue par le Trio, la session a relu le dossier qu'elle avait envoyé ce matin à Codex et à Gemini pour la revue des intentions d'Produit-82.
- **Références ledger** : `forge\ledger.jsonl` seq 683
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-05

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-forge-agents, skill delegue-a-codex-et-gemini

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-125 | majeur | générique | Le dossier de relecture copié pour Codex et Gemini portait le nom d'un client réel : `grep -il fit.retail` trouve 3 fichiers sur 5 documents du dossier (vue fonctionnelle, exigences, revue des écarts). `forge/PIEGES-CONNUS.md` du produit interdit tout nom de client réel dans un envoi à un modèle tiers (seq 540). Le lanceur `agent-tiers.mjs` ne lit pas le contenu du dossier avant l'envoi, et le skill ne rappelle pas la règle (seq 683). | `agent-tiers.mjs` refuse un dossier qui contient un nom de la table des pseudonymes du poste, et nomme les fichiers en cause ; le skill rappelle la règle à son étape de préparation du dossier. |

## La règle qui aurait évité le retour

RT-125 propose la classe `envoi-a-un-modele-tiers-sans-controle-des-noms`, famille `skill-ou-oracle-non-invoque`. Le pilot décide de sa création.

## Remarques restées au produit

- Le prompt du skill `intentions`, réécrit dans cette session, impose la pseudonymisation du dossier et sa vérification avant tout envoi à un modèle tiers. Généralisable : oui, porté par RT-125.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr nouveau ; « Produit-82 - Dashboard tests » est déclaré au lot 20261205a.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

Aucune confirmation positive sur ce lot.

## Ordre recommandé

RT-125 seul.
