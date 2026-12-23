# Retours forges — Produit-12 — 20261223a

> **Annoté à la réception le 23/12/2026** : avant l'enregistrement de ce lot, les noms et les adresses de tiers du cabinet (un particulier, des sociétés, des propriétaires) sont remplacés par leur rôle entre crochets, selon la règle des noms de personnes de l'accueil. L'original reste chez le produit.

- **Contexte** : seconde lecture des valeurs « à vérifier » des mémentos, jouée hors run de version le 23/12/2026 sur la réponse du porteur à D-322 (b)
- **Références ledger** : `forge\ledger.jsonl` seq 989, 990, 991 (entrées `type: retour`)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-23

---

1 retour va au pilot et 2 restent au produit avec leur verdict. Ce lot ne compile que les 3 retours écrits par la session e9ef3e4d le 23/12/2026 ; les retours des seq 963 à 966, 972 et 978, écrits par d'autres sessions, n'y sont pas et restent à compiler par elles.

## pilot (`digit-ai-factory`)

Une vague de 35 agents lancés ensemble pour lire des PDF se fige en entier, et rien ne borne la largeur d'une vague à ce que le poste sait porter.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-81 | majeur | générique | 35 agents `general-purpose` (modèle sonnet) lancés en 3 messages pour relire 427 documents, 12 par agent : aucune sortie en 22 minutes, 13 fins en « Agent stalled: no progress for 600s » ou « Connection dropped (ECONNRESET) », 21 agents arrêtés par la session. Un agent seul finit le même lot en 3 min 40 ; 4 à la fois rendent 3 lots sur 4, puis 1 sur 4 en 14 minutes. Chaque tour d'un agent renvoie tous les PDF déjà lus (10 Mo par lot) : le débit montant du poste est la limite. Remède joué : pages rendues en JPEG gris de 1 568 px, groupes de 2,5 Mo, une session `claude -p --restricted` par groupe, 3 à la fois ; 83 groupes sur 83, environ 1 groupe par minute (ledger seq 989, 23/12/2026) | Une leçon au registre du hook avant outil, dite au lancement d'un agent qui lit des fichiers lourds, et une borne au contrat d'agent de campagne : mesurer un agent seul, puis 3 ou 4, avant d'élargir la vague ; pour la lecture de documents en nombre, un gabarit qui allège les pages et lit par petits groupes dans des sessions neuves. Voisin de TF-1157 |

## Remarques restées au produit

Les 2 entrées, chacune avec son verdict.

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| Un montant en francs d'un contrat de 1980 (« Frs 100,00 ») est rendu « 100,00 € » par la première lecture d'un mémento ; la comparaison des 2 lectures ne regardait que le nombre (seq 990) | garde ajoutée le 23/12/2026 à l'outil de comparaison du poste : francs contre euros vaut divergence, la valeur reste à vérifier ; les valeurs déjà en service des baux antérieurs à 2002 ne sont pas contrôlées | non | propre à la lecture des baux du produit |
| L'option (b) de D-322 disait « confirme ou retire chaque valeur » : les 96 valeurs non retrouvées ne sont pas retirées, parce que 1 sur 3 contrôlées à la main est écrite au document (seq 991) | écart déclaré au porteur dans la restitution du 23/12/2026 ; les 96 valeurs restent à vérifier, hors de la rédaction | non | arbitrage du porteur sur une option qu'il a décidée |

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
| Dashboard tests | 16 | reste au produit, parce que c'est la vue que forge-tests génère à chaque audit |

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Rattachement

Registre interrogé le 23/12/2026, sur le registre TODO.jsonl du pilot. Chaque ligne donne la commande jouée, sans borne, puis son compte.

- `grep -c -i "stalled" todo/TODO.jsonl` → 1 ligne(s) trouvée(s) : TF-1157, voisin de RS-81 (un agent figé, pas une vague entière)
- `grep -c -i "ECONNRESET" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) : pas de recoupement de RS-81 sur ce message
- `grep -c -i "debit montant" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) : pas de recoupement de RS-81 sur cette cause

Items recoupés : aucun à l'identique ; TF-1157 est un voisin, cité pour que le pilot tranche à l'ingestion.

## Confirmations positives

La mesure d'un agent seul avant la vague (3 min 40, 12 documents) a donné le repère qui a fait lire l'échec de la vague en 22 minutes au lieu de l'attendre. Le mode `--restricted` de `claude -p` a permis 83 sessions de lecture sur l'abonnement, sans les hooks du produit.

## Ordre recommandé

1. RS-81 : une leçon et une borne de largeur de vague ; court, et le coût évité est d'une trentaine d'agents perdus par campagne.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RS-81 : aucune règle ne borne la largeur d'une vague d'agents à ce que le poste sait porter. La classe `agent-sans-borne-de-taille-ni-de-duree` borne un agent, pas la vague. Ce retour propose une classe neuve, le défaut vraiment neuf du gabarit :

- **RS-81** : clé proposée `vague-d-agents-plus-large-que-le-poste`, famille `contrat-interface-forge`, libellé « Une vague d'agents lancés ensemble sur des fichiers lourds dépasse ce que le poste sait envoyer : tous se figent, et rien n'a fait mesurer un agent seul puis quelques-uns avant d'élargir ». La classe voisine est `agent-sans-borne-de-taille-ni-de-duree`.
