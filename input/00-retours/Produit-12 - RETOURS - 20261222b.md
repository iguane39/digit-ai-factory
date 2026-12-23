# Retours forges — Produit-12 — 20261222b

> **Annoté à la réception le 23/12/2026** : avant l'enregistrement de ce lot, les noms et les adresses de tiers du cabinet (un particulier, des sociétés, des propriétaires) sont remplacés par leur rôle entre crochets, selon la règle des noms de personnes de l'accueil. L'original reste chez le produit.

- **Contexte** : run de version 0.11.0 du 22/12/2026 (retours du verdict de la campagne de rédaction et de l'ouverture de la version), plus 3 retours de l'outil de la boucle corrigé le même jour
- **Références ledger** : `forge\ledger.jsonl` seq 950, 951, 952, 955, 956, 957, 958, 959, 960 (entrées `type: retour`)
- **Remise au pilot** : copier ce fichier et son sidecar dans le SAS `<pilot>/input/00-retours/_arrivee/`.
- **Statut** : remis le 2026-12-22

---

2 retours vont au pilot et à la forge de conception, et 7 restent au produit avec leur verdict. `retoursSansLot` (`oracles/lib-retours-produit.mjs` du pilot), rejoué le 22/12/2026 avec un seuil de 0 heure, rendait exactement ces 9 seq (950, 951, 952, 955, 956, 957, 958, 959, 960) avant ce lot et 0 après. Aucune `rectification_retour` ni aucune `rectification` ne vise l'un d'eux.

## pilot (`digit-ai-factory`)

Un agent de campagne a besoin d'une clé que sa consigne lui interdit de chercher, et aucune voie ne la lui donne.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RS-80 | mineur | générique | L'agent de la campagne de rédaction du run 0.11.0 n'a trouvé aucune clé de l'API Claude hors production : sa consigne lui interdisait la clé de production et aucune autre voie n'était prévue pour un agent. Le rejeu contre le modèle a donc été joué par la session, avec la clé de production passée en tube (ledger seq 957, 22/12/2026) | Ouvrir une voie nommée qui passe la clé d'un banc à un agent de campagne sans l'afficher, par exemple `env-session.mjs --executer NOM -- <commande>` que propose TF-3099 pour un jeton de sous-processus, ou prévoir au contrat d'agent le geste de rejeu confié à la session. Voisin de TF-3099 |

## forge-conception (`digit-ai-forge-conception`)

Une vue dérivée du référentiel d'exigences porte une empreinte de source qui ne suit plus sa source.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RC-8 | mineur | produit+générique | L'en-tête `source-sha256` de `forge/etapes/conception/EXIGENCES.md` ne correspond plus à `EXIGENCES.json` depuis plusieurs versions : l'en-tête porte 311c93d9…, le SHA-256 du JSON vaut b8eff751… à la mesure du 22/12/2026 (4e2b9f02… au départ de la campagne, selon le ledger). La vue est complétée à la main depuis (ledger seq 959). Voisin de TF-0832 (le double sceau de `derive-les-vues`) | `derive-les-vues` régénère la vue à chaque changement du JSON, ou une porte refuse un `EXIGENCES.md` dont `source-sha256` diffère du hash du JSON. Règle qui aurait évité le retour : `oracle-tracabilite` T5, qui n'a pas jugé l'écart |

## Remarques restées au produit

Les 7 entrées, chacune avec son verdict. Les corrections datées du 22/12/2026 sont celles que le ledger déclare ; leur contenu n'a pas été relu pour ce lot.

| Remarque (chez le produit) | Corrigée comment | Généralisable ? | Verdict |
|---|---|---|---|
| `releve.py` comptait « disparus » les brouillons relayés, déposés chez un gestionnaire ou supprimés d'une corbeille vidée ; les 3 sorts sont lus depuis le 22/12 et retrouvés sur les relevés du 18/12 et du 21/12 (seq 950) | corrigé dans `forge/boucle-brouillons/releve.py` le 22/12/2026 (D-271 a, D-275 a, D-309 a) | non | outil de mesure de la boucle du produit |
| Le champ `transfere` comptait l'envoi à un collègue qui reprend la note déjà partie au client ; le hors-transferts du 21/12 passe de 0,286 à 0,250 (seq 951) | corrigé dans `releve.py` le 22/12/2026 | non | outil de mesure de la boucle du produit |
| La preuve d'un relais par le seul objet du mail donnait des faux positifs et des faux négatifs : le 498 et le 287 ne portent pas le texte de leur brouillon dans l'envoi au collègue (seq 952) | un relais exige désormais le texte du brouillon, au moins la moitié de ses suites de 4 mots, dans `releve.py` | non | outil de mesure de la boucle du produit |
| Une adresse retenue d'après un nom devenait un contact de force 5 qui acheminait un mail sans brouillon : E-210 blanchissait un lien par le nom en indice fort, contournant E-188. Reproduit par `test_e219_cas_1329` avant correction (seq 955) | commit 5aaf72f : un contact seulement proposé vaut force 1 | non | même classe que les seq 844 et 845 déjà au ledger, propre au lien mail vers dossier du produit |
| La recette native dépend d'une base locale non versionnée : un arbre neuf rend 18 à 19 échecs « no such table: parametres », des tests appelant `destinataires` ou `parametres` sans la fixture base et lisant `backend/data/asdmm.db` ; `test_principe_4` échoue si la base existe sans `archive_mails` (seq 956) | pas encore : correction non relue pour ce lot | non | tests du produit sans fixture ; à remonter si le même défaut apparaît sur l'audit de forge-tests, qui joue la recette sur un arbre neuf |
| 2 règles du cabinet se contredisent : E-156 (D-256 a) transmet au syndic la demande sur les parties communes, P43 (D-280 a) interdit d'annoncer une transmission. La campagne a gardé l'exception d'E-156 (seq 958) | à confirmer par le porteur à la relecture des brouillons | non | arbitrage du cabinet, pas un défaut de forge |
| Le rejeu contre Claude a montré 3 écarts que les tests sans modèle ne voyaient pas : R-47 (« ce matin », « ce jour » malgré la consigne), R-69 (« Bonjour, » malgré la ligne « Nom à saluer ») et R-55 (bandeau compté comme repère) (seq 960) | gardes déterministes et banc de rédaction | non | propre aux consignes de rédaction du produit ; le fait de fond, un rejeu réel qui voit ce que les tests sans modèle ne voient pas, est repris aux confirmations positives |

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

Registre interrogé le 22/12/2026, sur le registre TODO.jsonl du pilot. Chaque ligne donne la commande jouée, sans borne, puis son compte.

- `grep -c "source-sha256" todo/TODO.jsonl` → 1 ligne(s) trouvée(s) : TF-0832, voisin de RC-8 (autre défaut, le même en-tête)
- `grep -c "voie permise" todo/TODO.jsonl` → 2 ligne(s) trouvée(s) : TF-3099, voisin de RS-80 (jeton de sous-processus, pas clé d'agent de campagne)
- `grep -c "cle de rejeu" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) : pas de recoupement de RS-80 sur cette expression ; le mot « rejeu » seul en trouve 153, que je n'ai pas relues une à une

Items recoupés : aucun à l'identique ; TF-0832 et TF-3099 sont des voisins, cités pour que le pilot tranche à l'ingestion.

## Confirmations positives

Le rejeu contre le modèle réel a vu 3 écarts de rédaction que les tests sans modèle ne voyaient pas (seq 960), ce que le CLAUDE.md du produit exige au pan « prompts » de l'audit forge_tests. Le test `test_e219_cas_1329` a reproduit le défaut du seq 955 avant sa correction.

## Ordre recommandé

1. RC-8 : une porte sur l'en-tête `source-sha256` ferme le défaut pour tous les produits qui dérivent des vues ; court.
2. RS-80 : une voie pour la clé d'un banc demande une décision sur le droit d'un agent à une clé ; plus long, à ordonner par le pilot.

## La règle qui aurait évité le retour (TF-0779 — 02/09/2026)

RC-8 : `oracle-tracabilite` T5 existe pour les vues dérivées ; il n'a pas refusé un en-tête périmé. La classe du sidecar est `livrable-derive-non-regenere`, voisine de `produit-derive-perime`.

RS-80 : aucune règle ne couvre un agent de campagne qui a besoin d'une clé de banc. Ce retour propose une classe neuve, le défaut vraiment neuf du gabarit :

- **RS-80** : clé proposée `voie-de-cle-de-banc-absente-pour-un-agent-de-campagne`, famille `contrat-interface-forge`, libellé « Un agent de campagne a besoin de la clé d'un banc que sa consigne lui interdit de chercher, et aucune voie nommée ne la lui donne sans l'afficher : le rejeu repasse par la session, avec la clé de production ». Les classes voisines sont `secret-sans-canal-entre-sessions` et `test-appelle-fournisseur-reel-sans-double`.
