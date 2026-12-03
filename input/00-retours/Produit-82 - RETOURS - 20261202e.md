# Retours forges — Produit-82 — 20261202e

- **Contexte** : session 42ff299c du 02/12/2026. Le porteur a ordonné la mise en production du produit, sous un domaine de la maison, alors que le dossier de mise en production n'existait pas.
- **Références ledger** : `forge\ledger.jsonl` seq 654 et 655
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 2026-12-02

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour ou une découverte par lecture de code) · **mineur** (confort/précision).

---

## digit-ai-factory (pilot), étape MEP

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-122 | majeur | générique | Le porteur a écrit « Déploie le même serveur sur un environnement de prod » (seq 652). `ETAPE-MEP.md` place le GO humain sur `DOSSIER-MEP.md`, absent chez le produit. La doctrine ne dit pas si un ordre écrit vaut GO sans dossier, ni ce qui doit être assemblé avant le premier geste. La session a traité l'ordre comme GO, consigné l'écart (seq 655) et déployé ; M-1 à M-24 n'ont pas été joués. | Une règle de l'étape MEP : un ordre direct de mise en production sans dossier vaut GO pour l'infrastructure vide ; le dossier minimal (rollback, sauvegarde, websec) s'assemble avant toute donnée client. Un oracle refuse une donnée client en production tant que ce dossier manque. |

## La règle qui aurait évité le retour

RT-122 propose la classe `go-production-sans-dossier-mep`, famille `hook-ou-gate`. Le pilot décide de sa création.

## Remarques restées au produit

- `deployer.py` ne savait pas créer une instance neuve : `{ projects }` rend une liste vide sous le jeton de workspace, et la création du projet lisait l'espace de travail dans cette liste (seq 654). Corrigé par le commit 9cea28e : l'espace se lit sur un projet déjà enregistré. Le projet `Produit-82-production` s'est ensuite créé. Généralisable : non, propre à ce script.
- Railway ne pose aucun enregistrement DNS pour un domaine personnalisé : il rend un CNAME et un TXT de vérification. La zone de la maison est chez Cloudflare, sans jeton rangé chez le produit ; la pose revient au porteur. Généralisable : non.

## Retours sur les documents produits

Aucun document produit depuis un gabarit dans ce lot.

## Documents mûrs

Aucun document mûr sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La vérification de disponibilité d'un nom de domaine Railway (`serviceDomainAvailable`) a permis de poser le nom réglementaire dès la création.

## Ordre recommandé

RT-122 seul.
