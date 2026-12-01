---
role: résultat de l'essai D-255 (b) du 30/11/2026 — 50 tâches réelles de la Factory jouées par Sonnet 5.5 seul, puis par Sonnet 5.5 tenu de consulter Fable 5.2 en conseiller
destinataire: humain
---

# Note — essai dur de Fable 5.2 en conseiller de Sonnet 5.5 — 20261130m

Correction du 01/12/2026, par la note `20261201a` : le gain attribué ci-dessous au conseil ne tient pas. Rejoué seul avec la même consigne, Sonnet 5.5 réussit 4 des 5 tâches dites rattrapées. Sonnet tenu d'exposer son plan, sans conseiller, réussit 46 tâches sur 50, autant que Sonnet conseillé. La suite « router le conseil sur les documents refusés » est retirée.

Sur des tâches réelles de la Factory, le conseil imposé de Fable 5.2 a corrigé toutes les tâches que Sonnet 5.5 ratait seul, sans en dégrader aucune. Sur 36 tâches où le conseil a bien été rendu, Sonnet seul en rate 5 et Sonnet conseillé 0. Le gain se paie cher : environ 31 dollars de crédits Fable, soit 6 dollars par tâche rattrapée, et des sessions 5 fois plus longues. Il se concentre sur une famille : les documents refusés par un oracle, où Sonnet seul rate 1 tâche sur 2. Sur le code et les contrôles à écrire, Sonnet seul suffit.

Demande : « 255b », le 30/11/2026, en réponse à D-255. L'option (b) disait : « J'écris 50 tâches réelles jugées par oracle, puis je joue Sonnet seul contre Sonnet conseillé une fois par Fable 5.2, avec un plafond de 30 dollars ». Elle fait suite à la note `20261130l`, dont le banc de 50 fonctions était trop facile.

## Banc

50 tâches, en 3 familles, écrites par 3 agents à partir de matière du pilot :

| Famille | Tâches | Matière | Juge |
|---|---|---|---|
| Contrôle à écrire | 17 | règles d'oracles réels : phrases longues, titres qui annoncent, nombres en lettres, registre JSONL, sélecteurs de décision, jours ouvrés, pseudonymes | 21 à 25 cas cachés par tâche |
| Module à revoir et corriger | 17 | extraits de scripts et bibliothèques du pilot, 3 ou 4 défauts subtils injectés, un seul trahi par le symptôme | 9 à 25 cas cachés |
| Document refusé à remettre en état | 16 | études, lots de retours, glossaire, synthèses et revues réels, 2 à 4 défauts injectés, le message de refus tronqué au premier | 8 oracles réels du pilot, plus 8 à 14 critères de contenu |

Contrôles du banc avant l'essai :

- `verifier.mjs` : 50 tâches saines sur 50, chaque référence réussit tous ses cas, chaque fichier fourni seul en rate au moins un.
- Chaque défaut injecté, laissé seul, fait échouer au moins un cas (lots B et C).
- Un relecteur en lecture seule a relu 7 tâches cas par cas : aucun cas injuste.

## Conditions

Même modèle (`sonnet`, servi en `claude-sonnet-5-5`), même effort (`medium`), sans réglages du poste, sans MCP ni skills, outils Read, Write, Edit et `node`, sessions sur l'abonnement. La condition « conseiller » ajoute `--advisor claude-fable-5-2` et une phrase à la consigne : « Avant d'écrire ou de modifier le moindre fichier, appelle une fois l'outil `advisor` : expose-lui la tâche et ton plan, puis tiens compte de son avis. »

Le plafond de 30 dollars coupait la condition « conseiller » avant la fin : les tâches ont été jouées en alternant les 3 familles, pour que la coupe ne retire pas une famille entière.

## Résultats sur les tâches appariées

36 tâches ont été jouées dans les 2 conditions avec un conseil rendu. 2 autres ont reçu une erreur `too_many_requests` de l'outil conseiller et sont jouées sans avis : la tâche 27, réussie, et la tâche 38, ratée de la même façon dans les 2 conditions. 12 tâches n'ont pas été jouées avec conseiller, faute de crédit.

| Condition | Tâches parfaites | Cas réussis | Jetons Sonnet en entrée | Jetons Sonnet en sortie | Durée médiane |
|---|---|---|---|---|---|
| Sonnet seul, 38 tâches appariées | 32 / 38 | 652 / 661 | 8 951 103 | 115 685 | 22,5 s |
| Sonnet tenu de consulter Fable 5.2, mêmes 38 tâches | 37 / 38 | 659 / 661 | 13 839 105 | 142 452 | 122,5 s |

Paires, sur les 38 :

- Rattrapées par le conseil, 5 : la tâche 25 (module de revues datées, 8 cas sur 9 → 9 sur 9), les lots de retours 39 et 40, le lot de travaux 42 et le glossaire 43.
- Dégradées par le conseil : aucune.
- Égales : 32 parfaites dans les 2 conditions, et la tâche 38, ratée dans les 2, sans avis rendu.

Par famille, Sonnet seul sur les 50 tâches : contrôles à écrire, 17 parfaites sur 17 ; modules à corriger, 16 sur 17 ; documents refusés, 8 sur 16. Les 3 documents ratés par Sonnet seul et non appariés (47, 48 et 49) font partie des 12 tâches coupées.

Une différence de 5 à 0 sur des paires a 3 % de chances d'arriver par hasard si le conseil n'avait aucun effet : test du signe, unilatéral.

## Coût mesuré

- Conseils : 42 appels sur 38 sessions, 4 sessions en ont fait 2. Coût par session de 0,62 à 1,27 dollar au prix catalogue que rend Claude Code, médiane 0,79.
- Crédits Fable : 29,02 dollars au journal des sessions terminées, plus environ 2,40 dollars estimés pour 3 sessions coupées par l'arrêt du premier lancement, soit environ 31,40 dollars. Le plafond de 30 dollars est dépassé d'environ 1,40 dollar : la garde ne lance plus de session au-delà du plafond, mais les 4 sessions en vol finissent.
- Sonnet : 55 % de jetons d'entrée et 23 % de jetons de sortie en plus sur les tâches appariées, compris dans les limites du forfait.
- Durée : médiane multipliée par 5,4.

## Limites de l'essai

- Le conseil n'est pas isolé. La condition « conseiller » impose aussi d'exposer un plan avant d'écrire ; une part du gain peut venir de ce plan, sans Fable. Une 3e condition, plan imposé sans conseiller, le séparerait.
- 5 tâches rattrapées : l'effet est net dans le sens, son ampleur reste incertaine.
- Le gain se mesure surtout sur des documents refusés par des oracles du pilot, une famille où le défaut caché ne se voit qu'en relisant au-delà du message de refus. Il ne dit rien des tâches de conception ni des sessions longues.
- 12 tâches, dont 3 ratées par Sonnet seul, n'ont pas reçu de conseil, faute de crédit.

## Suites possibles

- Router le conseil sur la seule famille où il paie : une correction de document refusé par un oracle. Sur cette famille, Sonnet seul rate 8 tâches sur 16.
- Mesurer la 3e condition, plan imposé sans conseiller, dans les limites du forfait : elle dirait si les 6 dollars par tâche rattrapée achètent l'avis de Fable ou seulement le plan.
- Les 4 angles morts d'oracles trouvés en construisant le banc sont au registre, TF-2937 à TF-2940.

Traces, hors dépôt : banc, juge, vérificateur, lanceur et analyse dans `%TEMP%\essai-conseiller-dur\banc\` ; résultats ligne par ligne dans `%TEMP%\essai-conseiller-dur\resultats.jsonl`, et ceux d'avant la relance dans `resultats-avant-reprise.jsonl` ; transcriptions dans `%TEMP%\essai-conseiller-dur\runs\_transcripts\`.
