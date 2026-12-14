# Retours forges — digit-ai-marketing — 20261214a

- **Contexte** : diapositives complémentaires de la journée de formation du 16/12/2026 avec FIT Retail (parcours d'exercices, travail asynchrone, Azure, Git et CI/CD), produites le 14/12/2026.
- **Références ledger** : `forge\ledger.jsonl` seq 1552 (entrée `type: retour` vers digit-ai-forge-agents) ; seq 1553 (verdict des oracles).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : remis le 14/12/2026 (copie dans le SAS d'arrivée du pilot)

Mesures : 1 PowerPoint de 16 diapositives ; 8 contrôles PASS ; `oracle-charte-pptx-semantique` rend 4 bloquants S5 sur 4 diapositives, 11 emplois de « ressource », tous dans le nom d'un niveau d'Azure. Ce lot remonte 1 retour à une forge et garde 1 remarque au produit.

---

## oracle-charte-pptx-semantique (`digit-ai-forge-agents`)

La règle S5 de la marque lit le tableau « On dit / On ne dit pas » sans contexte d'emploi.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-238 | mineur | générique | **S5 de la marque refuse « ressource » dans « groupe de ressources », le nom d'un niveau d'Azure.** Faits : le 14/12/2026, le porteur demande des diapositives sur « Souscription, Groupe de ressources, ressources ». La ligne « interlocuteur \| ressource, profil » de `donnees/marque/MARQUE.md` vise une personne ; S5 la lit sans réserve et rend 4 bloquants (diapositives 2, 12, 13, 14, 11 emplois). Le terme est gardé, la consigne du porteur primant. (ledger seq 1552) | Lire une réserve de contexte dans la cellule (« ressource (pour une personne) ») comme S5 le fait déjà pour « risque (dans une proposition) », ou admettre une liste de termes techniques par livrable. |

## Remarques restées au produit

| id | Remarque | Pourquoi elle reste au produit | Généralisable |
|---|---|---|---|
| RM-21 | La ligne « interlocuteur \| ressource, profil » du tableau de la marque n'a pas de réserve ; l'ajouter (« ressource (pour une personne) ») lèverait le bloquant sans changer d'oracle. (ledger seq 1552) | La marque est une donnée du produit : la modifier demande un run de version, hors de ce tour. | généralisable : non |

## Rattachement

Le retour RA-238 vise `digit-ai-forge-agents` ; le sidecar le porte au pilot.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- `oracle-charte-pptx-semantique` a lu le lexique du produit et la marque, et n'a relevé aucun autre terme sur 16 diapositives et leurs notes.

## Ordre recommandé

1. RA-238, seul retour du lot.

## La règle qui aurait évité le retour

RA-238 relève de la classe `oracle-faux-positif` : un oracle rend rouge sur un artefact conforme.
