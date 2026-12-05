# Retours forges — Produit-12 — 20261205b

- **Contexte** : hors run — réponse du porteur à D-265 (05/12/2026) : « Utilise les APIs plutôt que le client Railway »
- **Références ledger** : `forge\ledger.jsonl` seq 674 à 677 (jeton rangé seq 674 ; réponse D-265 seq 675 ; verdict seq 676 ; retour destinataire pilot seq 677)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-05


> Annoté par le pilot le 05/12/2026 au soir, à l'accueil, avant ingestion (précédent D-247 (a)) : les noms de 2 correspondants des clients du produit, en titre de documents d'exemple, sont remplacés par « Correspondant-A » et « Correspondant-B » ; le dépôt du pilot est public.
---

Le produit lit et pilote désormais Railway sans le client `railway.exe`, que Smart App Control refuse sur le poste. La proposition de RS-65 (lot 20261205a, commande en conteneur) est dépassée : un retour va au pilot pour la remplacer.

## pilot (`digit-ai-factory`)

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-66 | majeur | générique | Le client Railway passe par trois appels que le poste sait faire sans lui. L'API GraphQL résout l'instance du service (`serviceInstance`) et lit les déploiements (`deployments`). L'envoi d'une version est un POST d'archive tar gzip sur `backboard.railway.com/project/<p>/environment/<e>/up?serviceId=<s>`, d'après `controllers/upload.rs` du client. Une commande dans le conteneur passe par le client ssh du système vers `<instance>@ssh.railway.com`, d'après `commands/ssh/native.rs`. Le `ssh.exe` de Windows est signé Microsoft et passe Smart App Control. Preuve : `forge/railway_api.py` du produit a lu la production en 43 s, 121 brouillons, sans `railway.exe` (ledger seq 676) ; l'envoi n'est prouvé qu'à blanc, 187 fichiers | le pilot publie un module Railway sans client (jeton de compte, GraphQL, envoi d'archive, ssh du système) et retire la commande en conteneur de RS-65 |

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le jeton Railway du produit vivait dans le `.env` d'un dépôt disparu du poste (`devplace.pro`, cité par `ACCES-TEST.md`) | rangé au `.env` du produit par `forge/ranger-secret.mjs` (seq 674), fiche d'accès corrigée | non | propre à ce poste |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres Correspondant-A | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres Correspondant-B | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees Correspondant-A | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees Correspondant-B | 5 | reste au produit, pour la même raison |
| Dashboard tests | 5 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit : sa forme appartient déjà à la forge |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : Smart App Control, décrit au lot 20261205a, est contourné ici sans être désactivé, le `ssh.exe` de Windows étant signé Microsoft.

## Confirmations positives

La clé SSH enregistrée au compte pour `railway ssh -i` sert telle quelle au `ssh.exe` de Windows : aucun geste au tableau de bord de Railway n'a été nécessaire.

## Ordre recommandé

RS-66 remplace RS-65 : traiter RS-66, puis clore RS-65 sans livrable.

## La règle qui aurait évité le retour

Un outil de plateforme qui ne se lance pas se remplace d'abord par les appels qu'il fait lui-même, avant de l'emballer dans un conteneur.

Classe retenue : `garde-fou-plateforme-decouvert-au-deploiement`.
