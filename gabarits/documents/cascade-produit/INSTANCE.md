---
role: cascade du produit, fil d'un produit qui la tient (ISTO 3.2) — intention, stratégie, tactique, opérationnel, puis orphelins et promesses non tenues (references/INTENTION.md, section 3) ; vue générée, jamais éditée à la main
sources_de_verite: [INSTANCE.json]
version: 1.2.0
verifie_le: 2026-12-20
gabarit: gd-cascade-produit
version_du_gabarit: 2.0.0
---

# Cascade du produit — Produit-X, outil de réservation de salles

**Version 1.2.0 du 2026-12-20 · statut : ratifiée le 2026-10-10 (D-4 (a)) ; exemplaire ILLUSTRATIF, client pseudonymisé, aucune donnée réelle.** Règle : references/INTENTION.md 3.2.0. Vue générée depuis la source de la cascade par `generer-vue-cascade.mjs` (famille `gd-cascade-produit`) : la modifier, c'est modifier la source puis régénérer.

Ce document rattache chaque exigence du produit à un moyen choisi (une **tactique**), chaque moyen à un effet attendu (une **stratégie**), et chaque effet à ce que le demandeur cherche (l'**intention**). Une exigence peut servir plusieurs tactiques. Une **alternative écartée** est l'autre moyen qu'on aurait pu prendre ; un **indicateur** dit à quoi l'on verra qu'un effet est atteint ; un **orphelin** est une exigence ou une opération qu'aucune tactique ne porte ; une **promesse non tenue** est une tactique ou une stratégie qu'aucune opération ne réalise. Un produit qui tient une cascade l'emploie comme fil (ISTO 3.2, section 3) : elle avertit, elle ne bloque pas.

## Intention

Ce que le demandeur cherche, dans ses mots :

> « On perd une demi-heure par jour à chercher une salle libre, et les salles réservées restent vides. »
>
> — BRIEF.md, § Problème (brief du client)

**Reformulation** : Rendre aux équipes le temps perdu à trouver une salle, et rendre aux autres les salles réservées et inoccupées.

**Validée** le 2026-10-08 par la responsable des services généraux, demandeuse (ledger seq 12, entrée intention_validee).

| Partie prenante | Rôle | Ce qu'elle cherche |
|---|---|---|
| PP-1 | services généraux, demandeurs | des salles occupées quand elles sont réservées |
| PP-2 | équipes qui réservent | trouver une salle en moins d'une minute |

**Arbitrage** : Le temps des équipes prime ; la libération automatique d'une salle inoccupée est garantie aux services généraux, après un délai que les équipes connaissent.

**Contraintes** : C-1 aucun capteur de présence ne peut être posé dans les salles (BRIEF.md, § Contraintes)

**Non-objectifs** : N-1 gérer les équipements des salles (écrans, visioconférence) (motif : un autre outil les gère déjà)

## Stratégie

Les effets que le produit doit produire. Le manque fonde chaque effet ; l'indicateur dit comment on le verra, la cible ce qu'on attend.

| Stratégie | Effet attendu | Manque qui le fonde | Indicateur | Valeur actuelle | Cible |
|---|---|---|---|---|---|
| **STR-1** | Une équipe trouve et réserve une salle libre en moins d'une minute. | la recherche se fait salle par salle, dans trois calendriers différents (brief, § Problème) | réservations faites en moins de 60 s ÷ réservations ; dénominateur : réservations faites dans l'outil ; lu : journal des réservations | non mesurée : l'outil n'est pas encore en service | jalon 1, mise en service : la mesure est en place ; jalon 2 : la part se fixe sur le premier mois d'usage |
| **STR-2** | Une salle réservée et inoccupée redevient libre pour les autres. | les salles réservées restent vides : 41 réservations sur 120 sans présence relevée sur une semaine (relevé manuel des services généraux) | salles libérées ÷ réservations sans présence confirmée ; dénominateur : réservations sans présence confirmée à 15 min ; lu : journal des réservations | 0 sur 41 — mesurée le 2026-10-06, relevé manuel des services généraux, semaine du 29/09 | au moins 30 libérations sur 41 réservations sans présence, sur la première semaine mesurée |
| **STR-3** *(retirée : fusionnée dans STR-2 : la libération produit la même mesure (D-4 (a)))* | Les services généraux voient l'occupation réelle des salles. | aucune mesure d'occupation n'existe | heures occupées ÷ heures réservées ; dénominateur : heures réservées ; lu : journal des réservations | non mesurée : retirée avant mesure | sans objet |

## Tactique

Mode de lecture : une ligne par moyen retenu, dans l'ordre de la source ; la colonne « Alternative écartée » dit ce qu'on n'a pas pris et pourquoi, la dernière si ce pourquoi est écrit dans une source (« sourcée ») ou reconstruit par qui a rédigé la cascade (« reconstruite », à ratifier).

| Tactique | Stratégie | Moyen retenu | Alternative écartée, et pourquoi | Source | Statut |
|---|---|---|---|---|---|
| **TAC-1** | STR-1 | Une seule vue des salles libres, filtrée par heure et capacité, réservable en un geste. | synchroniser les trois calendriers existants — la synchronisation garderait trois écrans à consulter ; le brief demande « un seul endroit » | BRIEF.md, § Problème | sourcée |
| **TAC-2** | STR-2 | La présence se confirme d'un geste à l'arrivée ; sans confirmation à 15 minutes, la salle se libère. | des capteurs de présence — la contrainte C-1 interdit les capteurs ; la confirmation manuelle est le seul signal disponible | BRIEF.md, § Contraintes | reconstruite — ratifiée le 2026-10-10 (D-4 (a)) |

## Opérationnel

Mode de lecture : une ligne par tactique ; la troisième colonne liste les exigences qui la réalisent, la dernière les autres éléments qui la mettent en œuvre.

| Tactique | Stratégie | Exigences | Autres éléments |
|---|---|---|---|
| **TAC-1** | STR-1 | E-001, E-002, E-003 | ECR-1 (ecran) vue des salles libres |
| **TAC-2** | STR-2 | E-003, E-004, E-005 | IND-1 (indicateur_exploitation) libérations par jour |

## Orphelins et promesses non tenues

Lu d'`oracle-cascade-isto` à la génération : **0 avertissement(s)**, non bloquant(s) (ISTO 3.2 : l'oracle ne juge que l'orphelin et la promesse non tenue).

Orphelins : aucun.

Promesses non tenues : aucune.

- Rattachement : aucune opération orpheline (référentiel non fourni : les exigences du référentiel ne sont pas confrontées).
- Exigences rattachées à plusieurs tactiques : E-003 → TAC-1, TAC-2.
- Exigences sans test : non mesuré, le dossier des tests n'a pas été fourni à la génération.
- Aucune partie prenante n'est l'utilisateur final : non, une l'est.

## Tenir la cascade à jour

1. Une exigence nouvelle cite sa ou ses tactiques dans la source de la cascade, jamais dans cette vue.
2. Un changement déclare le plus haut niveau qu'il touche (I, S, T ou O) par une entrée d'historique, avec la décision qui l'a voulu.
3. Un élément qui sort reste dans la source, marqué `retiree`, avec son motif ou son remplaçant.
4. Juger la source : `node <PILOT_ROOT>/oracles/oracle-cascade-isto.mjs <CASCADE.json> --exigences <EXIGENCES.json> --tests <dossier des tests>`.
5. Régénérer cette vue : `node <PILOT_ROOT>/gabarits/documents/cascade-produit/generateur/generer-vue-cascade.mjs <CASCADE.json> --exigences <EXIGENCES.json> --tests <dossier des tests> --sortie <CASCADE.md>`.

| Version | Date | Niveau touché | Ce qui change | Décision |
|---|---|---|---|---|
| 1.0.0 | 2026-10-08 | I | cascade initiale, intention validée | ledger seq 12 |
| 1.1.0 | 2026-10-10 | S | STR-3 fusionnée dans STR-2 | D-4 (a) |
| 1.2.0 | 2026-12-20 | O | E-003 rattachée aussi à TAC-2 : la confirmation de présence part de la vue des salles libres (rattachement multiple) | D-308 (b) |

*Gabarit : gd-cascade-produit · version du gabarit 2.0.0*
