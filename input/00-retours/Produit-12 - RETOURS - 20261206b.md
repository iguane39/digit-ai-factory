# Retours forges — Produit-12 — 20261206b

- **Contexte** : hors run — « Mets le à jour et crée une version HTML avec graphiques afin d'en discuter avec la gestionnaire » (06/12/2026) : usage des brouillons jour par jour et page pour la gestionnaire
- **Références ledger** : `forge\ledger.jsonl` seq 700 à 703 (déplacements tracés seq 700 et 703 ; verdict seq 701 ; retour destinataire produit seq 702)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : à remettre


> Annoté par le pilot le 06/12/2026 à l'accueil, avant ingestion (précédent D-247 (a)) : les noms de 2 correspondants des clients du produit, en titre de documents d'exemple, sont remplacés par « Correspondant-A » et « Correspondant-B », et le nom d'une correspondante citée en confirmation est retiré ; le dépôt du pilot est public.
---

Le rapport d'usage des brouillons est à jour au 06/12 et sa page HTML à graphiques est prête pour la gestionnaire. Les seuls constats portent sur deux gestes de session refusés par les gardes avant outil : ils restent au produit. Aucun retour ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. La critique d'implémentation de forge-design a rendu quatre constats justes sur la page (débordement à 390 px, cibles de survol sur les marques, contraste des séries, anneau de focus), tous corrigés ; `renommer-livrable.mjs`, `mobiliser.mjs` et `oracle-ecriture` ont rendu leur résultat sans friction.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Un `git mv` d'une synthèse vers `output/old` a été refusé par le hook de renommage des livrables ; rien n'a été exécuté (seq 702) | rejoué par `renommer-livrable.mjs`, déplacement tracé (seq 700) | non | le hook a fait son travail |
| La suppression de trois fichiers temporaires dont le chemin passait par une variable a été refusée par le garde du poste (seq 702) | rejouée avec les chemins écrits en entier | non | le garde a fait son travail |
| La synthèse a d'abord pris l'indice « a » du jour, déjà pris à 13:23 par le tableau de bord des tests d'une autre session | renommée en « c » par `renommer-livrable.mjs` (seq 703) avant toute restitution qui la lie | non | propre à deux sessions actives le même jour |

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
| Dashboard tests | 5 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

Le validateur de palette du skill dataviz et la critique d'implémentation se complètent : le premier a validé la séparation des couleurs, la seconde a refusé leur contraste sur fond clair, et la palette finale passe les deux.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.
