# Retours forges — Produit-12 — 20261218d

> Annoté par le pilot le 23/12/2026 (D-247 (a), appliquée à sa récidive) : les noms de tiers du cabinet servi par le produit (correspondants, sociétés, propriétaires, locataire, gestionnaire, adresse de boîte) sont remplacés par leur rôle ; le dépôt du pilot est public.

- **Contexte** : run Produit-12-20260906a — capture du porteur du 18/12/2026 : un mail de la boîte gestion acheminé à la gestionnaire du dossier [SCI d'un propriétaire], dont le chapeau demande de relire et d'envoyer le brouillon depuis la boîte gestion ; demande du porteur de proposer une version pour que le gestionnaire réponde depuis sa propre boîte
- **Références ledger** : `forge\ledger.jsonl` seq 833 (1 retour, destinataire produit)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-18

---

Le mail que la plateforme envoie au gestionnaire d'un dossier vient de la boîte gestion et ne porte pas d'adresse de réponse : un « Répondre » écrit donc à la boîte gestion, pas au fournisseur. Sa consigne, « relisez-le et envoyez-le depuis cette boîte », applique la décision D-276 (a) du 12/12 ; elle est inchangée de la 0.9.11 à la 0.9.15. Le porteur attendait que le gestionnaire réponde depuis sa propre boîte. La version qui le permet est posée au porteur par D-297. Le retour porte sur le produit ; aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. L'écrivain du ledger et la réservation de décision ont rendu leur résultat sans friction imputable à une forge ; le `git fetch` de la réservation a dépassé sa borne de 20 s, sans effet sur le numéro réservé.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Le mail acheminé au gestionnaire demande de répondre depuis la boîte gestion ; un « Répondre » écrit à la boîte gestion, et le brouillon reste en double dans ses Brouillons (seq 833) | pas encore : D-297 posée, recommandation (a), dépôt dans la boîte du gestionnaire quand la plateforme la connaît, relais avec « Répondre à » l'expéditeur sinon | non | reste au produit, parce que l'acheminement suit le tableau de répartition propre à ce cabinet |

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

Aucun garde-fou de plateforme relevé sur ce lot : seuls le code et le ledger ont été lus.

## Confirmations positives

La lecture du code par version (`git show <version>:backend/app/services/repartition.py`) a suffi à prouver que la consigne n'avait changé dans aucune des cinq versions, sans lire la production.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.
