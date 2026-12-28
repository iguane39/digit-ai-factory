# Note de cadrage : rendre les produits de la Factory auto-apprenants

Date : 27/12/2026. Dépôt lu : `iguane39/digit-ai-factory`, commit `2d85591` du 25/12/2026.
Lecture retenue : la question porte sur les produits en service chez leurs utilisateurs, pas sur la construction des produits.
Itération b : décisions du porteur du 27/12/2026 et lecture du produit de courrier (commit `5e8878e` du 22/12/2026) intégrées.

## 1. Constat principal

La boucle existe déjà à moitié. Depuis le 20/12/2026, la Factory prescrit une mesure d'usage par produit. Trois manques l'empêchent d'apprendre :

1. Le relevé d'usage est prescrit, jamais jugé. `ETAPE-MEP.md` §5 l'écrit : « Aucun oracle MEP ne juge l'usage ». Un seul produit lu le tient, par une boucle écrite pour lui : le produit de courrier.
2. Deux signaux sur quatre n'ont pas de canal : le retour explicite de l'utilisateur final et le contenu de ses corrections.
3. Rien ne mesure l'effet d'un changement décidé à partir d'un signal.

Le sujet n'est donc pas de créer un mécanisme. Il est de fermer celui qui existe.

## 2. Définition

Un produit auto-apprenant fait tourner cette boucle sans qu'on la lui demande :

```
signal ─► constat ─► proposition ─► validation ─► changement ─► mesure d'effet
(capté)   (compté)   (candidat)     (humaine)     (versionné)   (contre la base)
   ▲                                                                  │
   └──────────────────────────────────────────────────────────────────┘
```

Aucun modèle n'est ré-entraîné. Ce qui change : des règles, des exemples, des gabarits, des réglages, du code.

## 3. Ce qui existe déjà

| Brique | Ce qu'elle fait | Source |
|---|---|---|
| Indicateur « usage d'un produit en service » | 5 formes selon le produit, dont sorties utilisées ÷ sorties produites | `references/INTENTION.md` §6 |
| Mesure d'usage dans la capture | indicateur, capteur, valeur de départ, revue | `gabarits/CAPTURE-PRODUIT.md` |
| Relevé par version | remis avec le lot de retours, source `production` ; une baisse crée un candidat, jamais un blocage | `ETAPE-MEP.md` §5 |
| Canal produit vers Factory | un lot de retours par remise, ingéré au registre | `BOUCLE-AMELIORATION.md`, « Canal des retours produits » |
| Tri des retours en 3 voies | préférence, défaut de livrable, défaut systémique ; barrière dès la 2e récidive | `BOUCLE-AMELIORATION.md`, T1 |
| Revue des classes | candidature dès 2 produits ou 3 occurrences | `BOUCLE-AMELIORATION.md`, 03/09/2026 |
| Leçons rappelées au geste | table versionnée, au pilot et chez le produit | `references/LECONS.json`, étude 20261104b |
| Insatisfactions | 15 événements au registre, déposés par le porteur | `insatisfactions/REGISTRE.jsonl` |
| Usages de la Factory elle-même | tours humains mesurés dans les transcriptions | `scripts/relever-usages.mjs` |
| Observation entre les runs | sondes, snapshots, dérive ; ni planification ni alerte | `INVENTAIRE.md` §12 |
| Définition de la donnée client | inclut la « mesure d'usage nominative » | `ETAPE-MEP.md`, lignes 1403 à 1408 |

Non trouvé dans le pilot : un canal de retour pour l'utilisateur final, un capteur d'usage fourni aux produits, une mesure d'effet après changement. Vérifié chez un seul produit, voir la section 8.

## 4. Les quatre signaux et les trois niveaux

| Signal | Instance chez un client | Produit | Factory |
|---|---|---|---|
| Usage : ce qui est fait | absent | absent, hors analytique web d'un produit vitrine | couvert pour la Factory seule |
| Résultat : ce qui est obtenu | absent | prescrit, non jugé | lu dans les lots de retours |
| Retour explicite de l'utilisateur | absent | absent ; le porteur passe par les insatisfactions | couvert pour le porteur seul |
| Correction : ce que l'humain a repris | absent | compté comme échec, contenu non gardé | couvert pour les agents (leçons) |

Lecture du tableau :

- La colonne Factory est outillée. Elle apprend de la construction, pas du service.
- La colonne Produit porte une prescription et aucun capteur.
- La colonne Instance est vide. Le produit de courrier déclare « un cabinet, une instance » : chez lui, instance et produit se confondent. Le niveau n'existe pas encore dans ce que j'ai lu.
- Exception vérifiée : le produit de courrier couvre l'usage, le résultat et la correction. Il ne couvre pas le retour explicite.

Règles de remontée proposées, calquées sur l'existant :

- **Instance vers produit** : seuls des comptes et des classes remontent. Jamais le contenu.
- **Produit vers Factory** : par le lot de retours, comme aujourd'hui. Le seuil est celui de la revue des classes : 2 produits ou 3 occurrences.
- **Factory vers produits** : par l'héritage et la table de leçons, comme aujourd'hui.

## 5. Niveau d'autonomie

La doctrine du dépôt est nette : « jamais d'application sans validation humaine ». Je propose de la garder par défaut et de la graduer par type de changement.

| Type de changement | Régime proposé |
|---|---|
| Code, règle, gabarit, contrat | proposé, appliqué après validation |
| Préférence d'un utilisateur ou d'un client | appliqué après validation du porteur du produit |
| Réglage réversible dans un périmètre déclaré | candidat à l'application automatique, en option 3 seulement |

Trois garde-fous valent pour tous les régimes :

- **Seuil de preuve.** Un signal isolé devient un cas de rejeu, pas une règle. C'est déjà la règle d'ISTO §5.
- **Non-régression.** Un changement n'est admis que s'il rejoue le cas qui l'a fait naître : rouge avant, vert après.
- **Retour arrière.** Chaque changement est versionné et réversible. Une baisse de l'indicateur après changement le remet en décision.

## 6. Données client

- La mesure d'usage nominative est une donnée client. Le dépôt le dit déjà.
- Le contenu d'une correction contient presque toujours de la donnée client. Il reste chez le client.
- Un apprentissage tiré d'un client ne sert un autre client que sous forme de classe anonyme, après la revue des classes.
- La base légale, la durée de conservation et l'information des utilisateurs se fixent avant le premier capteur. Le profil chatbot note qu'aucun oracle gratuit de conformité RGPD n'est identifié.
- Une exigence client qui interdit la mesure se nomme et se décide. C'est la règle d'ISTO §6.

## 7. Trois options

| | Option 1 : fermer la boucle existante | Option 2 : capter les deux signaux manquants | Option 3 : adaptation en service |
|---|---|---|---|
| Périmètre | Juger le relevé d'usage. Ajouter la mesure d'effet par version. | Option 1, plus un geste de retour dans le produit et la capture des corrections. Propositions générées en candidats. | Option 2, plus l'application automatique de réglages réversibles par instance. |
| Signaux couverts | résultat | les quatre | les quatre |
| Niveaux couverts | produit, Factory | instance, produit, Factory | instance, produit, Factory |
| Effort relatif | faible | moyen | élevé |
| Risque principal | apprendre sur un seul chiffre | données client | dérive et régression sans témoin |
| Écart à la doctrine | aucun | aucun | déroge à la validation humaine |

**Recommandation : l'option 2, sur un seul produit pilote, en commençant par l'option 1.**

Raisons :

- L'option 1 seule dit qu'une sortie n'a pas servi. Elle ne dit pas pourquoi. Le pourquoi est dans la correction.
- L'option 3 retire l'humain là où le dépôt l'exige partout. Elle ne se discute qu'avec des preuves que l'option 2 produira.
- L'option 2 n'ajoute aucun canal entre le produit et la Factory. Elle remplit ceux qui existent.

Conditions de bascule :

- **Vers l'option 3**, pour une classe de changement seulement : quand ses propositions sont validées sans retouche sur une série continue. La longueur de la série est à fixer par le porteur.
- **Retour à l'option 1** : si le client refuse la collecte, ou si la capture des corrections ne produit aucun candidat retenu après deux versions.

## 8. Produit pilote : ce que la lecture montre

Le produit de courrier fait déjà tourner la boucle, à la main. Lecture de `forge/boucle-brouillons/` :

- **Signal.** Un script relève le sort de chaque brouillon : envoyé tel quel, retouché, réécrit, supprimé. Lecture seule de la production.
- **Constat.** Une série d'indicateurs : 16 relevés du 27/11/2026 au 21/12/2026.
- **Proposition.** La différence entre le brouillon et la réponse envoyée est « la matière première des propositions » (`PROCEDURE.md`).
- **Validation.** Chaque proposition devient une décision du porteur. Le cycle « ne modifie ni le code du produit, ni la production ».
- **Changement.** Codé au tour suivant, puis mis en production par la route à porte.
- **Mesure d'effet.** Absente par proposition. La procédure demande le « gain mesurable attendu », jamais le gain obtenu.

Deux manques restent donc chez le pilote : la mesure d'effet et le retour explicite de la gestionnaire.
Le taux d'utilisation varie fortement d'un relevé à l'autre. Sans mesure d'effet, rien ne dit quel changement l'a fait bouger.

**Ce que cela change à la recommandation.** L'option 2 est à moitié faite chez un produit. La suite a deux temps :

1. Fermer la boucle chez le pilote : relever l'indicateur avant et après chaque changement né de l'usage.
2. Sortir la boucle du pilote pour que d'autres produits en héritent. C'est l'objet de la candidature déposée.

## 9. Décisions du 27/12/2026 et points ouverts

Décidé par le porteur (« a, b, c, d, e, f ») :

- a) Lecture confirmée : produits en service chez leurs utilisateurs.
- b) Option 2 retenue, sur un pilote.
- c) Pilote : le produit de courrier.
- d) Une proposition née de l'usage est validée par le porteur du produit.
- e) Niveau « instance » vérifié chez le pilote : il n'existe pas.
- f) Candidature rédigée : `candidature-apprentissage-usage-produits-20261227a.tf.jsonl`.

Restent ouverts :

- a) Déposer la candidature au pilot. Défaut : non déposée.
- b) Ajouter un geste de retour explicite pour la gestionnaire. Défaut : non.
- c) Lire un deuxième produit en service, d'une autre forme d'indicateur. Défaut : non lu.

## Fichiers lus

`README.md`, `BOUCLE-AMELIORATION.md` (lignes 1 à 151 et plan), `CONTRAT-INTERFACE.md` (plan et §3 sexies), `INVENTAIRE.md` (plan et §12), `ETAPE-MEP.md` (lignes 1400 à 1475), `references/ETAPES-RUN.md` (lignes 578 à 596), `references/INTENTION.md` (§5 et §6), `references/REVUE-DE-SOI.json` (en-tête), `references/LECONS.json` (présence), `gabarits/CAPTURE-PRODUIT.md`, `gabarits/INSATISFACTION.md`, `profils/chatbot.md` (recherche), `insatisfactions/REGISTRE.jsonl` (début), `todo/TODO.jsonl` (recherche), en-têtes de `scripts/relever-usages.mjs`, `premier-coup-juste.mjs`, `echecs-a-analyser.mjs`, `revue-goulots.mjs`, `relever-flotte.mjs`, et le début de l'étude `Apprentissage des erreurs par les produits et la Factory - 20261104b`.

Produit de courrier : `CLAUDE.md`, `forge/boucle-brouillons/PROCEDURE.md` (lignes 1 à 70 et recherches), `indicateurs.jsonl`, `etat.json`, `docs/projet/ARCHITECTURE.md` (recherche).

Non lus : les 13 dépôts des forges et les autres produits du parc.
