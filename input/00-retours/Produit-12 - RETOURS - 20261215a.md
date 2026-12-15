# Retours forges — Produit-12 — 20261215a

- **Contexte** : run Produit-12-20260906a — demande du porteur du 15/12/2026, « Prends en compte ces 2 corrections » : relecture du tableau de répartition au premier samedi du mois, et retour d’une gestionnaire du cabinet sur le brouillon 378
- **Références ledger** : `forge\ledger.jsonl` seq 779 et 780 (2 retours, destinataire produit)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-15

---

Le porteur a transmis deux corrections. La première change le rythme de relecture du tableau de répartition des gestionnaires : le premier samedi du mois au lieu du 2. La seconde vient d'une gestionnaire qui a relu un brouillon acheminé par la 0.9.12 et en demande quatre retouches. Les deux retours portent sur le produit et sont traités dans la session par la version 0.9.13. Aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger, l'accès à la production en lecture par `forge/railway_api.py` et la porte de la cascade ont rendu leur résultat sans friction.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le tableau de répartition est relu le 2 du mois ; le porteur veut le premier samedi du mois (seq 779) | dans la session : échéance au premier samedi du mois, clé `repartition_samedi_du_mois`, E-174 révisée ; version 0.9.13 | non | rythme métier propre au cabinet |
| Brouillon 378 : objet « Brouillon à traiter : », décret 87-712 cité pour une dépense du propriétaire, « nous en prenons la mesure », repère du téléphone du locataire (seq 780) | dans la session : objet du mail reçu (E-178), consigne et R9 révisées, constitution 1.3.0 (E-179, E-180), garde `redaction.epurer` et script des templates de production (E-180, E-181) ; cas R-58 du corpus rejoué contre Claude, PASS | non | formulation propre aux brouillons du cabinet |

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
| Dashboard tests | 7 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot : la production a été lue par l'API de Railway, sans le client que Smart App Control refuse.

## Confirmations positives

La lecture de la production le 15/12 prouve l'envoi SMTP que le lot 20261214e laissait ouvert : 3 brouillons de la boîte gestion acheminés aux gestionnaires (377, 378 et 380). Le retour de la gestionnaire arrive précisément sur l'un d'eux.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.
