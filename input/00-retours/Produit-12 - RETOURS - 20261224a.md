# Retours forges — Produit-12 — 20261224a

> **Annoté à la réception le 24/12/2026** : avant l'enregistrement de ce lot, les noms de tiers du cabinet (un particulier, une société) sont remplacés par leur rôle entre crochets, selon la règle des noms de personnes de l'accueil. L'original reste chez le produit.

- **Contexte** : banc réel de la 0.11.1 rejoué en effort « low » (D-324 a) puis exécution des réponses du porteur du 24/12/2026 (325a 326a 327a, A5, A3), hors run de version
- **Références ledger** : `forge\ledger.jsonl` seq 1012, 1022 (entrées `type: retour`)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-24

---

1 retour va au pilot et 1 reste au produit avec son verdict. Ce lot ne compile que les 2 retours écrits par la session b76a0959 le 24/12/2026 ; les retours des seq 1014 à 1017, écrits par la session e9ef3e4d, n'y sont pas et restent à compiler par elle.

## pilot (`digit-ai-factory`)

2 sessions vivantes du même produit ont lancé le même audit forge_tests vers le même rapport, parce que le registre des sessions avait déclaré expirée celle qui attendait la réponse du porteur.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-83 | mineur | générique | Le 24/12/2026, la session e9ef3e4d finit son audit forge_tests à 12:54 ; la session b76a0959, sur l'accord du porteur pour l'action A-3, en lance un second à 12:52 vers le même `forge/etapes/tests/rapport-20261224.json`, arrêté à 12:56 sur message de l'autre session. Le rapport et le dashboard gardent l'horodatage du premier audit (12:54:54 et 12:54:55). `forge/sessions.jsonl` porte à 10:01Z un événement `expire` visant b76a0959, qui attendait alors la réponse du porteur à 2 actions « à lancer » ; e9ef3e4d a donc commité à sa place le retour en « low » (f823c44) et repris la suite (ledger seq 1022) | Une session qui a rendu un bloc 8 avec une action « à lancer » n'expire pas tant que le porteur n'a pas répondu ; forge_tests refuse de démarrer quand un audit du même produit tourne déjà (verrou daté sous `forge/etapes/tests`). Voisins : TF-1132, TF-2045, TF-2091 |

## Remarques restées au produit

L'entrée, avec son verdict.

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| L'estimation de dépense donnée au porteur pour D-324 (a), environ 0,6 USD, était fausse : le second banc a coûté 1,6816 USD. L'alerte « coût multiplié par 2,7 » du 23/12 comparait à une mesure du 22/11 ; la production payait déjà 0,0216 USD par brouillon le 22/12 (seq 1012) | écart déclaré au porteur dans la restitution du 24/12/2026 à 10:05 ; consigne en mémoire du projet : lire le coût réel dans `appels_ia` en production avant toute estimation | non | propre à la mesure du coût des appels de ce produit |

## Retours sur les documents produits

Aucun document produit depuis un gabarit de forge sur ce lot.

## Documents mûrs

Les 5 documents mûrs déjà déclarés gardent leur verdict ; aucun document neuf sur ce lot.

| Document | Versions datées | Verdict |
|---|---|---|
| Exemple avant apres [particulier A] | 7 | reste au produit, parce que sa matière est le courrier d'un cabinet et que sa forme suit déjà le socle `digit-ai-page-html` |
| Exemple avant apres [société B] | 7 | reste au produit, pour la même raison |
| Exemple reponses contextualisees [particulier A] | 5 | reste au produit, parce que sa forme (mail reçu, brouillon, règles appliquées) est propre au produit de rédaction de réponses |
| Exemple reponses contextualisees [société B] | 5 | reste au produit, pour la même raison |
| Dashboard tests | 17 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Rattachement

Registre interrogé le 24/12/2026, sur le registre TODO.jsonl du pilot. Chaque ligne donne la commande jouée, sans borne, puis son compte.

- `grep -c -i "expir" todo/TODO.jsonl` → 12 ligne(s) trouvée(s) : parmi elles TF-1132, TF-2045 et TF-2091 citent `sessions.jsonl`, voisins de RS-83
- `grep -c -i "verrou" todo/TODO.jsonl` → 159 ligne(s) trouvée(s) : aucune ne porte sur un audit forge_tests lancé par 2 sessions

Items recoupés : aucun à l'identique ; TF-1132, TF-2045 et TF-2091 sont des voisins, cités pour que le pilot tranche à l'ingestion.

## Confirmations positives

Le message entre sessions a arrêté le second audit en 4 minutes et a permis de répartir la suite sans écrire 2 fois le même fichier.

## Ordre recommandé

1. RS-83 : court, et le coût évité est un audit joué en double et un commit fait à la place d'une session vivante.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RS-83 : aucune règle ne garde vivante une session qui attend la réponse du porteur. Ce retour propose une classe neuve, le défaut vraiment neuf du gabarit :

- **RS-83** : clé proposée `session-en-attente-du-porteur-declaree-expiree`, famille `contrat-interface-forge`, libellé « Une session qui attend la réponse du porteur à une action posée est déclarée expirée : une autre session reprend son travail, et les 2 jouent ensuite le même geste ». La classe voisine est `agent-sans-borne-de-taille-ni-de-duree`.
