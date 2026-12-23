# Retours forges — Produit-12 — 20261218a

> Annoté par le pilot le 23/12/2026 (D-247 (a), appliquée à sa récidive) : les noms de tiers du cabinet servi par le produit (correspondants, sociétés, propriétaires, locataire, gestionnaire, adresse de boîte) sont remplacés par leur rôle ; le dépôt du pilot est public.

- **Contexte** : run Produit-12-20260906a — demande du porteur du 18/12/2026, « Prends en compte ces 2 retours pour améliorer le produit » : retour du gérant du cabinet sur le ton des brouillons, et mail du service gestion déjà traité le 17/12
- **Références ledger** : `forge\ledger.jsonl` seq 811 et 812 (2 retours, destinataire produit)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-18

---

Le gérant du cabinet trouve les brouillons « très très protocolaires », avec leurs articles de loi, et demande un langage adouci. La mesure sur 107 brouillons réels montre que la consigne elle-même exigeait de citer le texte et son lien depuis la 0.9.6, et que 12 modèles de production sur 28 ouvraient par « Nous accusons réception ». Le second mail est celui du service gestion, déjà corrigé par la 0.9.14 que la production n'a pas encore reçue. Les deux retours portent sur le produit et sont traités dans la session par la version 0.9.15, qui porte la 0.9.14. Aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger, la lecture de la production par `forge/railway_api.py`, la porte de la cascade, le corpus de rédaction rejoué contre Claude et l'audit forge-tests ont rendu leur résultat sans friction imputable à une forge.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Brouillons jugés protocolaires par le gérant : 6 sur 107 citent une loi, un décret ou un lien Légifrance, 9 sur 35 sous la 0.9.13 ouvrent par « Nous accusons réception » (seq 811) | dans la session : consigne au ton simple et cordial, règle dite sans texte cité sauf demande du correspondant (E-185, E-150 et E-155 révisées) ; garde qui adoucit les formules et retire la citation (E-186) ; rejeu sur 107 brouillons, 0 citation restante ; version 0.9.15 | oui, au fond : une consigne qui exige une citation pour fonder une règle produit un ton administratif ; la référence fonde, elle ne s'écrit pas | reste au produit, parce que le registre attendu est celui de ce cabinet et de ses correspondants |
| Mail du service gestion (doublons, mauvais gestionnaire) reçu une seconde fois (seq 812) | aucune correction neuve : la 0.9.14 du 17/12 le traite, portée par la 0.9.15 | non | propre au partage d'une boîte commune du cabinet |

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

Le rejeu de la garde sur les brouillons réels du relevé, en local, a mesuré la correction avant de la livrer et a révélé trois défauts de la première écriture (typographie retouchée, deux lignes fusionnées, coordination trop large), corrigés avant le commit. Le corpus de rédaction, rejoué contre Claude, a confirmé que la consigne seule suffit sur 8 cas sur 8.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.
