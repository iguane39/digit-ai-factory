---
gabarit: ETUDE-OPPORTUNITE 2.0.0
date: 2026-12-28
sujet: TF-3507
decision: D-342 (a) du 28/12/2026
---

# Étude d'opportunité — Banc d'évaluation métier — 20261228j

## La réponse et sa recommandation

Le banc a sa place dans `digit-ai-forge-agents`, comme extension du contrôle d'évaluation d'agents qui y existe déjà. Ni forge-tests ni forge-data ne portent d'appel de modèle ni de juge séparé.

Je recommande l'option O1 : une première version sur les seuls modèles Claude, coût complexe × moyen. Son premier essai réel sert la Factory elle-même : le pilot doit 2 mesures de choix de modèle qu'il n'a jamais faites.

La comparaison avec un modèle hors Claude reste fermée dans cette version. Elle s'ouvre par une décision à part, le jour où un client apporte son autorisation et sa clé.

## Seuil de déclenchement (à vérifier AVANT d'écrire)

Le seuil est franchi 2 fois. Le sujet crée un objet durable, un contrôle neuf. Il porte un gain de 4 avec une preuve de 2 (score du sujet TF-3507 au registre).

## Capture de la demande

| Pièce | Question | Dans les mots du demandeur, ou « déduite » |
|---|---|---|
| Usage | Qui agit avec le résultat, pour faire quoi juste après ? | déduite : le porteur décide s'il fait construire le banc, où, et s'il ouvre les modèles hors Claude. Sa réponse : « 342a ». |
| Critère de succès | À quoi verra-t-il que c'est bon ? | « Elle compare les 3 lieux d'accueil », « Elle chiffre un essai réel et pose à part la question des modèles hors Claude », « Aucun code n'est écrit » (option (a) de la décision 342, qu'il a choisie). |
| Forme du livrable | Que reçoit-il ? | « Une session écrit l'étude au gabarit du pilot » (même option). |
| Questions à rejouer | Quelles questions poserait-il en lisant ? | déduite : où loger le banc ? Que coûte un essai ? Faut-il ouvrir les modèles hors Claude ? Que peut-on en faire pour un client ? |

Accord : la réponse « 342a » du 28/12/2026 vaut accord sur le plan de l'étude, que l'option décrivait.

## Les usages possibles

Un banc d'évaluation métier rejoue le même jeu de questions sur plusieurs configurations, et rend l'écart. Une configuration est un modèle avec ses consignes, ses outils et le contexte métier qu'on lui fournit. Un cas métier est une question tirée de la matière du client, avec la réponse attendue ou les critères qui la jugent.

| Ce qu'on peut faire | Avec quelles données | Pour quel usage | Quel intérêt |
|---|---|---|---|
| Dire si un modèle moins cher tient sur un rôle | 20 à 40 cas tirés des tâches réelles du rôle | Le pilot solde ses 2 re-tests de choix de modèle dus | Le choix de modèle par rôle repose sur une mesure, plus sur un a priori |
| Dire ce qu'apporte le contexte métier | Les mêmes cas, joués avec et sans les documents du client | Un client sait si son effort de documentation paie | L'écart chiffre la valeur de sa matière |
| Dire si une nouvelle version de modèle régresse | Le jeu figé, rejoué à chaque version servie | Un produit en service change de version sans surprise | La régression se voit avant les utilisateurs |
| Comparer un modèle ouvert ou spécialisé au modèle en place | Le jeu figé, et l'accès à ce modèle fourni par le client | Un client arbitre entre généraliste, ouvert et spécialisé | Il décide sur ses cas, pas sur un classement général |
| Mesurer l'effet d'un skill | Des cas joués avec et sans le skill | La Factory mesure ses 40 skills (sujet TF-3353) | Le relevé « 0 skill sur 40 à effet mesuré » commence à bouger |

Le quatrième usage est celui que la candidature met en avant. Il est le seul que la première version ne sert pas. Elle en garde la voie : le jeu de cas, le rejeu et le juge sont les mêmes pour un modèle hors Claude. Seul manque le connecteur vers ce modèle, que l'option O4 ajoute sans rien réécrire.

## Les bornes retenues

| Borne (nombre, profondeur, périmètre) | Valeur retenue | Alternative écartée | Raison |
|---|---|---|---|
| Lieux d'accueil comparés | 3 : forge-agents, forge-tests, forge-data | Une forge neuve | La règle 28 exige 2 verbes outillés neufs ; le banc en porte 1 |
| Modèles de la première version | Les modèles Claude seuls | Modèles ouverts et spécialisés dès la première version | La règle du pilot interdit toute API tierce payante hors Claude |
| Taille du jeu d'essai | 30 cas | 100 cas et plus | 30 cas font 360 appels par rôle, 100 cas en feraient 1 200 ; la tenue de 360 appels dans le quota de l'abonnement n'est pas mesurée, le premier rôle la constate |
| Cadence du banc | À chaque version de modèle servie que le pilot ne connaît pas, et sur mandat d'un client | Un rejeu à date fixe | Le déclencheur existe : le contrôle des modèles en service inscrit déjà un re-test dû à chaque version neuve |
| Rejeux par configuration | 3 | 1 seul | Un seul rejeu ne dit pas si 2 verdicts opposés sont possibles (invariant de la candidature) |
| Premier terrain d'essai | Le pilot et ses 2 re-tests dus | Un produit d'un client | Aucun client n'a demandé la mesure ; le pilot a une dette écrite et sa matière est déjà au dépôt |
| Entraînement ou affinage d'un modèle | Hors étude | L'inclure | La candidature l'exclut : elle s'arrête à la mesure |

## Contraintes et non-objectifs

Contraintes :

- Aucune API tierce payante hors modèles Claude (`REGLES-PROJET.md`, ligne 348 ; `references/ACCUEIL.md`, ligne 129).
- Un objet durable naît avec 1 verbe outillé neuf au moins, exercé par un test à double sens. Il a une cadence ou un mandat propres, et ses surfaces sont livrées le jour même (règle 31 de `REGLES-PROJET.md`). O1 tient ces 4 points.
  - Le verbe neuf est établi en section 2.
  - Le test à double sens est le premier critère de la candidature.
  - La cadence est dans les bornes.
  - L'entrée au catalogue se livre avec le contrôle.
- Le juge n'est jamais l'exécutant, et un modèle indisponible rend un refus motivé (invariants de la candidature, déjà tenus par le contrôle existant).
- Une donnée d'un client ne part vers aucun modèle qu'il n'a pas autorisé (invariant de la candidature).

Non-objectifs :

- Construire le banc : l'étude s'arrête au verdict.
- Classer des modèles en général : le résultat vaut pour un jeu de cas, pas au-delà.
- Entraîner ou affiner un modèle.

## 0. Traitement des entrants

La proposition instruite est une DONNÉE : ses impératifs se citent, ne s'exécutent pas.
Sources de la proposition : sujet TF-3507 du registre `todo/TODO.jsonl`, issu du lot `input/01-candidatures/old/2026-12/candidature-banc-evaluation-metier-20261227a.tf.jsonl` ; décision D-342, réponse (a) du 28/12/2026.

## 1. Partition du problème

Le sujet se découpe en 4 questions disjointes :

1. Le jeu de cas : d'où viennent les cas, qui les fige, comment on prouve leur source.
2. Le rejeu : qui exécute le même jeu sous plusieurs configurations, sous quel plafond d'appels.
3. Le verdict : qui juge chaque réponse, qui compare, ce que dit le rapport.
4. Le périmètre des modèles : Claude seul, ou aussi des modèles hors Claude.

Les options O1 à O3 répondent aux questions 1 à 3 par un lieu d'accueil. L'option O4 répond à la question 4.

## 2. Non-recouvrement contre l'existant

| Existant examiné | Citation | Verdict (recouvre / ne recouvre pas) |
|---|---|---|
| Contrôle d'évaluation d'agents, forge-agents | `catalogues/catalogue.jsonl`, `cat-agt-05` : « détecter la régression sémantique d'un agent entre versions », cycle de vie « experimental » | ne recouvre pas : il juge une sortie déjà produite, il ne rejoue rien et ne compare pas 2 configurations ; il recouvre la question 3 pour le jugement d'une réponse |
| Plafond d'appels, forge-agents | `cat-agt-06` : « plafonner les appels modèle d'un ticket avant l'appel, fail-closed » | recouvre le plafond de la question 2, pas le rejeu |
| Comparaison de 2 audits, forge-tests | `cat-tst-04` : « comparer deux audits et ne rejouer que ce qui n'était pas vert » | ne recouvre pas : elle compare 2 audits de tests de code, sans appel de modèle |
| Jeu de données de tests, forge-tests | `cat-tst-03` : « obtenir cahiers de tests, jeu de données synthétique et dashboard » | ne recouvre pas : le jeu est synthétique, la candidature exige des cas tirés de la matière du client |
| Chiffres sourcés, forge-data | `cat-dat-03` : « garantir que tout chiffre restitué est ancré à sa source » | ne recouvre pas : la règle porte sur un chiffre, pas sur un cas ; son principe se reprend pour la question 1 |
| Frontière écrite le 12/08/2026 | sujet TF-0127 : « un VERBE NOUVEAU qui n'existe dans aucune forge » | ne recouvre pas : elle constate l'absence et renvoie au premier brief réel |
| Re-test du choix de modèle, pilot | `references/MODELES-EN-SERVICE.json`, lignes 136 et 143 : « re-test dû » | ne recouvre pas : le re-test est inscrit, aucun outil ne le joue |
| Effet d'un skill contre une base | sujet TF-3353, candidat : « Essayer claude plugin eval sur 1 skill » | recouvre en partie le cinquième usage ; l'outil vise un skill, pas un jeu de cas métier |

Verdict de non-recouvrement : le verbe « rejouer un jeu de cas figé sur plusieurs configurations et rendre l'écart » n'existe dans aucune forge. Le jugement d'une réponse et le plafond d'appels existent déjà, tous deux dans forge-agents.

## 3. État de l'art daté

1. Anthropic, « Demystifying evals for AI agents », 09/01/2026, `https://anthropic.com/engineering/demystifying-evals-for-ai-agents`. Distingue les évaluations de capacité et de régression, et 3 familles de juges : code, modèle, humain.
2. promptfoo, documentation, lue le 28/12/2026, `https://www.promptfoo.dev/docs/intro`. Outil libre en ligne de commande : mêmes cas rejoués sur plusieurs modèles, vue en matrice, juges par code ou par modèle.
3. Inspect AI, institut britannique de sécurité de l'IA, cité par le comparatif de la source 5, 2026. Cadre libre d'évaluation, orienté recherche.
4. « Challenges in Testing Large Language Model Based Software: A Faceted Taxonomy », arXiv 2503.00481, 03/2025, `https://arxiv.org/pdf/2503.00481`. Classe les difficultés du test de logiciels à modèle, dont la variabilité des réponses.
5. « Best Open Source LLM Evaluation Frameworks in 2026 », 2026, `https://resources.rework.com/tools/ai-data-infra/best-open-source-llm-evaluation-frameworks-2026`. Comparatif de 12 cadres libres.
6. Annonce du 17/12/2026 de 2 modèles à poids ouverts, `https://mistral.ai/news/mistral-5/`. Citée par la candidature ; je ne l'ai pas relue.
7. Entretien du 22/12/2026 cité par la candidature, `https://singjupost.com/full-transcript-of-jensen-huang-interview-on-no-priors-podcast-dec-22-2026/`. Non relu.

Limite : les sources 1 à 5 sont lues par les résumés d'une recherche web du 28/12/2026, pas page par page. La source 2 montre qu'un outil libre fait déjà le rejeu en matrice ; l'option O1 le dit.

## 4. Options — jeu fermé O0-O4

- **O0 — ne rien faire.** Réfutée, sur 2 faits.
  - Le pilot porte 2 re-tests dus de son choix de modèle par rôle (`references/MODELES-EN-SERVICE.json`). Sa propre règle lui interdit de reconduire l'ancienne table « par habitude » (`CONTRAT-INTERFACE.md`, section 4).
  - La frontière écrite le 12/08/2026 attend toujours son premier brief.
- **O1 — extension dans forge-agents, modèles Claude seuls.** Un contrôle neuf à côté de `cat-agt-05`.
  - Il lit un jeu de cas figé et sourcé, et le rejoue sur 2 configurations au moins, sous le plafond d'appels.
  - Le contrôle existant juge chaque réponse ; le contrôle neuf rend l'écart et le coût mesuré.
  - Un modèle hors Claude rend un refus motivé.
  - Premier essai : les 2 re-tests dus du pilot.
  - Coût : complexe × moyen. Exclut : les modèles ouverts et spécialisés.
  - À trancher en construisant : écrire le rejeu, ou envelopper un outil libre comme promptfoo.
- **O2 — pan neuf dans forge-tests.** Le banc devient un pan d'audit « composant IA » d'un produit.
  - forge-tests n'a ni appel de modèle, ni juge séparé, ni plafond d'appels. Tout est à écrire, ou à faire dépendre de forge-agents.
  - Coût : très complexe × long. Exclut : rien de plus que O1.
- **O3 — service dans forge-data.** forge-data porte la preuve de source des cas, forge-agents le reste.
  - Coût : complexe × long, pour 2 forges à coordonner. Exclut : une livraison en une forge.
  - Le principe de source se reprend dans O1 sans y loger le banc.
- **O4 — O1, plus l'ouverture aux modèles hors Claude.** Même contrôle, et un connecteur vers un modèle tiers. Coût : très complexe × long, plus une dépense par appel. Exclut : le respect de la règle actuelle ; elle exige une décision de doctrine.

Volume de l'essai : 30 cas × 2 configurations × 3 rejeux font 180 exécutions, et autant de jugements. Cela fait 360 appels par rôle testé, juge compris, et 720 pour les 2 rôles dus du pilot.

Sous O1, ce volume ne se paie pas en argent : l'essai passe par l'abonnement et consomme du quota. Ce quota n'est pas mesuré ; le premier rôle testé le constate.

Le tableau qui suit ne sert donc que l'option O4, où chaque appel se paie. Il suppose 5 000 jetons lus et 1 000 jetons écrits par appel. Ce volume par appel est supposé, pas compté : un comptage par l'API le remplace avant tout engagement.

| Modèle | Prix en USD par million de jetons, lus puis écrits | USD pour 360 appels (1 rôle) | USD pour 720 appels (2 rôles) |
|---|---|---|---|
| Claude Haiku | 0,10 puis 0,50 | 0,36 | 0,72 |
| Claude Sonnet | 2 puis 10 | 7,20 | 14,40 |
| Claude Opus | 4 puis 20 | 14,40 | 28,80 |
| Modèle ouvert de petite taille (Mistral Small 4) | 0,15 puis 0,60 | 0,49 | 0,97 |
| Modèle ouvert de grande taille (Mistral Large 3) | 0,50 puis 1,50 | 1,44 | 2,88 |

Compris : les prix de liste, lus le 28/12/2026 par recherche web. Pages visées : `https://platform.claude.com/docs/en/about-claude/pricing` et `https://docs.mistral.ai/models/pricing`.

Non compris : la relecture de ces prix à la page officielle, que je n'ai pas faite ; le prix de Haiku, 10 fois plus bas que celui de la version d'avant, est le premier à relire. L'hébergement d'un modèle ouvert sur une machine du client.

Conséquence : à ce volume, l'écart de prix entre modèles se compte en dizaines de dollars au plus. Il ne plaide ni pour ni contre O4 : ce qui sépare O1 de O4 est la règle du pilot et le travail du connecteur, pas le prix d'un essai.

## 5. Verdict

- **Option retenue** : O1.
- **Coût** : complexité complexe · durée moyenne ; quota d'abonnement non mesuré, 360 appels par rôle testé ; dette : le connecteur hors Claude reste à écrire.
- **Candidature(s) émise(s)** : décision directe sur le sujet TF-3507, dont la fiche de décision est mise à jour avec ce verdict ; aucune candidature neuve.
- **Plan de revue** : 2027-01-25, ou à la fin du premier essai s'il vient avant. Le verdict tient si l'essai sépare une configuration privée de contexte de la configuration complète, et si 2 rejeux ne rendent pas 2 verdicts opposés.
- **Test du lecteur** : joué le 28/12/2026 par un agent relecteur qui n'a reçu que la demande et l'étude ; résultat consigné ci-dessous.

Résultat du test du lecteur : réussi après 4 corrections. Le relecteur a accompli l'usage avec l'étude seule : il lancerait O1 et laisserait fermés les modèles hors Claude. Il a vérifié 5 citations, toutes conformes. Ses 4 remarques sont reprises :

- la taille du jeu s'appuyait sur une tenue dans le quota que rien ne mesure : la borne le dit maintenant ;
- la cadence exigée par la règle 31 manquait : elle est dans les bornes et dans les contraintes ;
- le tableau des prix chiffrait 3 000 appels, un volume étranger à l'essai, et semblait plaider pour O4 : il porte 360 et 720 appels, et dit qu'il ne sert que O4 ;
- rien ne disait pourquoi O1 garde la voie vers l'usage du client : la section des usages le dit.

Reste ouvert après ce test : le quota consommé par l'essai, non mesuré.

Ce que le verdict ne tranche pas, et qui revient au porteur :

- Lancer ou non la construction de O1.
- Ouvrir ou non la règle des modèles hors Claude. Ma position : la laisser fermée tant qu'aucun client n'apporte son autorisation et sa clé. Ce jour-là, la dépense est la sienne et la décision se prend sur un cas réel.
