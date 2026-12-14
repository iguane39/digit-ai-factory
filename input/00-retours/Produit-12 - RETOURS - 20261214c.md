# Retours forges — Produit-12 — 20261214c

- **Contexte** : run Produit-12-20260906a — question du porteur du 14/12/2026 sur l'option (b) de D-284 (GO de la 0.9.11), mesure du rattachement des mails de la boîte gestion
- **Références ledger** : `forge\ledger.jsonl` seq 768 (1 retour, destinataire produit)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-14

---

La session a lu la production en lecture seule, par l'API de Railway et le `ssh.exe` de Windows (D-265), pour mesurer ce qu'un meilleur rattachement des mails aux propriétaires ajouterait à la 0.9.11. Le seul retour porte sur le produit et part au prochain run de version. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger et l'accès à la production par `forge/railway_api.py` ont rendu leur résultat sans friction.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Sur 19 mails de la boîte gestion sans propriétaire relié, 6 citent une seule fiche dans leur objet ou leur texte, 13 n'en citent aucune (seq 768) | pas encore : P46, rattachement par le texte du mail dans une version suivante | non | propre au référentiel et au courrier du cabinet |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict ; aucun document neuf sur ce lot.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres (dossier d’un particulier) | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres (dossier d’une société cliente) | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees (dossier d’un particulier) | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees (dossier d’une société cliente) | 5 | reste au produit, pour la même raison |
| Dashboard tests | 5 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : la lecture de la production est passée par l'API de Railway, sans le client que Smart App Control refuse.

## Confirmations positives

La lecture seule de la production par un script envoyé sur l'entrée standard de `ssh.exe` a répondu en moins d'une minute, sans fichier laissé dans le conteneur.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.
