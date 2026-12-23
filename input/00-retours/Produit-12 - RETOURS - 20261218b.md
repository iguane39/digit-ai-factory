# Retours forges — Produit-12 — 20261218b

> Annoté par le pilot le 23/12/2026 (D-247 (a), appliquée à sa récidive) : les noms de tiers du cabinet servi par le produit (correspondants, sociétés, propriétaires, locataire, gestionnaire, adresse de boîte) sont remplacés par leur rôle ; le dépôt du pilot est public.

- **Contexte** : run Produit-12-20260906a — retour de la gestionnaire du 18/12/2026 sur le brouillon 451 (demande d'état civil des locataires d'un propriétaire, formulaire Gercop), puis 4 questions du porteur sur le rattachement au dossier et sur les fiches mémentos du Dropbox
- **Références ledger** : `forge\ledger.jsonl` seq 819, 820 et 821 (3 retours, destinataire produit)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-18

---

Le brouillon 451 répondait à un propriétaire en nommant le locataire d'un autre propriétaire, puis l'invitait à contacter ses locataires. La lecture de la production montre que le mail a été relié par le nom à un locataire dont le nom d'un seul mot est le prénom du propriétaire, et que le formulaire Gercop portait pourtant le rôle, le numéro de propriétaire et la ville du bien. Le porteur demande aussi pourquoi le Dropbox ne porte aucune fiche mémento : l'index de production compte 1 fichier MEMENTO sur 84 125. Les 3 retours portent sur le produit ; ils attendent les décisions D-295, D-293 et D-294. Aucun ne va au pilot ni à une forge.

## Aucune forge

Aucun retour sur ce lot. La lecture de la production par `forge/railway_api.py`, l'écrivain du ledger et la réservation des décisions ont rendu leur résultat sans friction imputable à une forge ; la réservation a refusé à juste titre un libellé qui écrivait un nombre en lettres.

## Remarques restées au produit

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Mail 1279 relié au locataire 774 « [nom du locataire] », d'un autre propriétaire, sur le prénom du propriétaire (seq 819) | pas encore : lecture du formulaire Gercop (rôle, numéro, adresse, ville du bien) et fin du rapprochement sur un nom d'un seul mot, en 0.9.16 si D-295 (a) | oui, au fond : un rapprochement par le nom ne vaut que sur un nom qui distingue quelqu'un | reste au produit, parce que la forme des formulaires Gercop est propre à ce cabinet |
| Bailleur invité à contacter son locataire ; l'état civil est sur le bail de l'extranet (seq 820) | pas encore : 2 règles dans la consigne de rédaction | non | reste au produit, parce que c'est une règle de métier du cabinet |
| 1 fiche mémento sur 84 125 fichiers ; le produit ne lit ni fiche ni bail (seq 821) | pas encore : proposition de fiches produites par la plateforme depuis les baux, essai sur un propriétaire (D-293, D-294) | non | reste au produit, parce que les fiches décrivent les dossiers de ce cabinet |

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

GFP-005, confirmé sur une autre bibliothèque : la stratégie de contrôle d'application de Windows refuse sur le poste la DLL compilée `_extra` de `pymupdf` (« DLL load failed », 18/12/2026). La lecture d'essai des baux est passée par `pypdf` avec `cryptography`, en Python pur. Le générateur de fiches de la forge, qui importe `pymupdf`, ne tourne donc plus sur ce poste.

## Confirmations positives

La lecture en production a établi la cause sans rien modifier : le lien du mail, la fiche reliée et le texte déposé se lisent en 3 requêtes en lecture seule. Le préjugement de la réponse courte a gardé la première explication sous 250 mots.

## Ordre recommandé

Sans objet : aucun retour aux forges.

## La règle qui aurait évité le retour

Sans objet : aucun retour aux forges.
