# Retours forges — Produit-82 — 20261201g

- **Contexte** : vague 2 du code de l'étape version-20261201-ecrans-operateur ; un mot de passe réel affiché dans la transcription d'un agent, le 01/12/2026 vers 17:46.
- **Références ledger** : `forge\ledger.jsonl` seq 576
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-01

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory, hook fichiers-env

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-100 | majeur | générique | Le hook `fichiers-env` refuse `grep` sur un fichier `.env`, mais laisse passer `docker compose config` joué sans `--quiet`. Cette commande affiche en clair les valeurs des fichiers chargés par `env_file`. Le 01/12/2026 vers 17:46, l'agent de la vague 2 l'a jouée : le mot de passe réel de la boîte d'envoi de courriel est entré dans sa transcription. Preuve : seq 576, journal d'avancement de l'agent, ligne de 17:47. | Refuser `docker compose config` sans `--quiet` (ou sans `--no-interpolate`) dans un dépôt dont le fichier `docker-compose.yml` charge un `.env`, et rendre la forme sûre. |

## Remarques restées au produit

Aucune remarque n'est restée au produit.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- L'agent a déclaré l'incident lui-même dans son journal d'avancement, dans la minute.

## Ordre recommandé

RT-100 seul.
