# Retours forges — Produit-84 — 20261215f

- **Contexte** : le 15/12/2026, le porteur relit la page de questions à l'équipe plateforme Azure (version c, 12 questions) et en reprend 10 une à une : la moitié n'avaient pas lieu d'être posées, et les propositions ne suffisaient pas à une autre session pour les mettre en œuvre. Il demande que « les questions & réponses partent du bon sens » et que ce point remonte à la Factory.
- **Références ledger** : `forge\ledger.jsonl` seq 451.
- **Remise au pilot** : copier ce fichier et son sidecar dans le sas `<pilot>\input\00-retours\_arrivee\`, jamais à la racine de `input\00-retours\`. Statut : `a_remettre` → `remis le <date>`.
- **Statut** : remis le 15/12/2026
- **Annotation de réception (pilot, 15/12/2026, D-241 (a))** : lot refusé pour sa forme par le juge de forme (R-46, LOT-SIDECAR, LOT-IDS) ; corrigé à l'accueil avant ingestion : RT-67 renuméroté RT-68 (RT-67 déjà défini par le lot 20261215e), famille de la classe proposée ramenée de `demande-tierce` (inconnue) à `gabarit-document`, déclaration ajoutée à la section des documents produits. Cause remontée au produit.
- **Complétude** : 1 entrée `type: retour` écrite au ledger depuis le lot 20261215d (seq 451), relue le 15/12/2026 dans `forge\ledger.jsonl`.

Convention de gravité : **bloquant** (a bloqué ou failli bloquer) · **majeur** (a coûté un aller-retour) · **mineur** (confort, précision).

## Ce qui s'est passé

- **Questions sans objet** : 6 des 12 questions avaient leur réponse ailleurs. Le standard du projet commun dit que l'application crée ses SP, SC, FI et objets Entra (Q2, Q9). Le standard fixe la chaîne de déploiement (Q3). La règle opposable `GDE0201-R01` fixe les noms d'environnements (Q11). Le projet possède l'exemple Hello World (Q12). Et une version se propose d'office, la dernière stable avec son numéro (Q5).
- **Propositions trop vagues** : « résolution par la zone DNS privée et routage depuis le réseau de Client-A » (Q7) ne disait ni le chemin, ni les objets, ni qui les pose ; aucune question ne disait la forme de la réponse attendue.
- **Version d** : 6 questions, chacune avec constat sourcé, réponse attendue, proposition détaillée avec repli, mise en œuvre ; 5 points préparés par le projet, listés sans question.

## digit-ai-factory — demandes à une équipe tierce

1 retour.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RT-68 | majeur | générique | **Une demande tierce pose des questions que le bon sens tranche.** Page `output\09-courriers\old\Produit-84 - Fiche - Questions a la plateforme Azure - 20261215c.html` : 12 questions, dont 6 sans objet (standard qui répond, voie unique, version à proposer d'office), et des propositions qu'une autre session ne pouvait pas exécuter. Le porteur l'a reprise question par question ; la version d n'en garde que 6. | Ajouter à `gabarits\DEMANDE-TIERCE.md` un filtre en 4 tests, avant d'écrire une question : (1) le standard ou une règle y répond → fait, pas question ; (2) une seule voie existe → fait ; (3) une version ou un réglage a une valeur par défaut sûre → la proposer avec sa valeur (dernière version stable et son numéro) ; (4) la question ne se pose que si l'objet existe peut-être chez le tiers et peut servir, ou si la décision lui revient. Exiger pour chaque question : constat sourcé, réponse attendue (forme et éléments), proposition avec repli, mise en œuvre. Faire contrôler ces rubriques par `oracle-demande-tierce.mjs`, y compris en page HTML (RT-65). |

## La règle qui aurait évité le retour

- **`question-tierce-sans-filtre`** (classe à créer, famille `gabarit-document`) : une question à une équipe tierce n'est écrite que si elle passe le filtre de bon sens ; sinon elle devient un fait ou une préparation du projet, dite à part pour information.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot : le gabarit en cause est traité comme retour, en RT-68.

- Gabarit en cause : `gabarits\DEMANDE-TIERCE.md` du pilot (forme en quatre parties), qui ne dit pas quand une question n'a pas lieu d'être ni ce qu'elle doit porter pour être reprise par une autre session.

## Documents mûrs

- Aucun document mûr dans ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La critique d'implémentation avec rendu a relevé les blocs de lecture calés à gauche dans les cartes à contenu unique ; le passage en colonne de lecture centrée l'a levé.

## Ordre recommandé

1. RT-68 : il évite les allers-retours avec une équipe tierce sur des questions que le projet tranche seul.

## Rattachement

Registre non interrogé dans ce tour : le rattachement se fait à l'accueil du lot, par le pilot.

## Remarques restées au produit

- Rien à dire : aucune remarque restée au produit dans ce lot. Généralisable : non.
