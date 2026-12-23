# Retours forges — Produit-12 — 20261217a

> Annoté par le pilot le 23/12/2026 (D-247 (a), appliquée à sa récidive) : les noms de tiers du cabinet servi par le produit (correspondants, sociétés, propriétaires, locataire, gestionnaire, adresse de boîte) sont remplacés par leur rôle ; le dépôt du pilot est public.

- **Contexte** : run Produit-12-20260906a — demande du porteur du 17/12/2026, « Corrige les anomalies remontées dans ce mail » : retour d'une gestionnaire sur l'acheminement des brouillons de la boîte gestion, doublons et dossier erroné
- **Références ledger** : `forge\ledger.jsonl` seq 806 et 807 (2 retours, destinataire produit)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-17

---

Une gestionnaire signale que les mails de la boîte gestion lui arrivent plusieurs fois et que deux brouillons sont partis chez elle sous un dossier qui n'était pas le bon. La lecture de la production montre deux causes distinctes : l'indice « nom rare » de l'acheminement prenait un prénom ou un dossier du Dropbox pour un nom, et les relais faits à la main depuis la boîte gestion doublaient les envois de la plateforme, que rien ne signalait. Les deux retours portent sur le produit et sont traités dans la session par la version 0.9.14. Aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger, la lecture de la production par `forge/railway_api.py`, la porte de la cascade et l'audit forge-tests ont rendu leur résultat sans friction.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Brouillons 431 ([une société]) et 434 ([un particulier]) acheminés au mauvais gestionnaire sous le mauvais dossier ; 4 erreurs sur les 10 acheminements décidés par le nom rare (seq 806) | dans la session : le nom rare ne désigne que par le nom de famille écrit en capitales, jamais une fiche « 0000-00 » (E-182) ; rejeu sur 71 brouillons, 4 erreurs retirées, 2 dossiers gagnés ; version 0.9.14 | oui, au fond : un rapprochement par un mot isolé doit savoir quel rôle le mot joue dans la fiche | reste au produit, parce que la règle tient à la façon dont ce référentiel écrit ses noms |
| Mails de la boîte gestion reçus plusieurs fois par les gestionnaires : 6 relais manuels de mails déjà acheminés le 16/12, un gestionnaire déjà destinataire (seq 807) | dans la session : copie de chaque envoi aux éléments envoyés de la boîte (E-183), pas d'acheminement à qui a déjà le mail (E-184) ; version 0.9.14 | non | propre au partage d'une boîte commune du cabinet |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict ; aucun document neuf sur ce lot.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres Correspondant-A | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres Correspondant-B | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees Correspondant-A | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees Correspondant-B | 5 | reste au produit, pour la même raison |
| Dashboard tests | 7 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : la production a été lue par l'API de Railway, sans le client que Smart App Control refuse.

## Confirmations positives

La table des acheminements prouve que la plateforme n'envoie jamais deux fois le même brouillon : 28 envois, un par brouillon. Le rejeu du routage sur la production, en lecture seule, a permis de mesurer la correction avant de la livrer.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.
