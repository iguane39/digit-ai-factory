---
role: étude d'opportunité (gabarit gabarits/ETUDE-OPPORTUNITE.md, TF-0155) — faut-il créer une revue de soi hebdomadaire de la Factory, et sous quelle forme ; instruit l'action `ACT-15` du diagnostic « SWOT Actions de la Factory » (sujet TF-3346)
destinataire: humain
lecteur: porteur de la Factory, qui décide de créer le script, puis à part de le planifier
sources_de_verite: [diagnostic « SWOT Actions de la Factory » 20261223a et son fichier voisin .mesures.json, todo/TODO.jsonl au commit 9bb66252, todo/observabilite/fiches-agents.jsonl, todo/observabilite/couts-pilot-Dell-XPS-16.jsonl, todo/revue-hebdo.mjs, scripts/revue-goulots.mjs, scripts/indicateurs-agents.mjs, scripts/premier-coup-juste.mjs, skill oeil-critique 1.6.3, veille/MODE-VEILLE.md, digit-ai-forge-observability, études du 17/09/2026 et du 01/10/2026, documentation de Claude Code lue le 23/12/2026]
verifie_le: 2026-12-23
---

# Étude d'opportunité — Revue de soi hebdomadaire de la Factory — 20261223d

## La réponse et sa recommandation

> Oui, la Factory peut chercher elle-même ses améliorations, à condition de rester bornée et de ne rien appliquer. Aujourd'hui, 2,2 % de ses sujets naissent de sa propre observation : 12 sur 538 en 30 jours (source : M-29).

M-29 est une mesure du diagnostic « SWOT Actions de la Factory », recomptée sur le registre au commit `9bb66252`. Le diagnostic comptait 11 sur 501 le matin.

Je recommande O3 (l'option 3 de la section 4), de complexité moyen et de durée moyen, livrée en 2 temps. La décision d'aujourd'hui porte sur le premier, qui est l'option O2 :

- Temps 1, à décider maintenant, soit O2 : créer `scripts/revue-de-soi.mjs` (`ACT-15`, l'action 15 du diagnostic ; sujet TF-3346 du registre). Il joue les capteurs existants, soit les scripts de mesure, et applique des règles écrites, sans appel de modèle.
- Temps 2, à décider à part (`ACT-17`, une dépense), soit le passage à O3 : planifier chaque lundi un tour de modèle. Il est plafonné à 2 millions de jetons. Il suit 4 revues d'essai du script et 1 tour de modèle joué à la main.

## Seuil de déclenchement (à vérifier AVANT d'écrire)

> Le seuil est franchi par 2 critères sur 3 de `gabarits/ETUDE-OPPORTUNITE.md`.

- Objet durable créé : oui, un script du pilot et sa table de règles (R-31, la règle des objets durables, `REGLES-PROJET.md` ligne 445).
- Forges touchées : 14 dépôts lus, soit le pilot et ses 13 forges, donc plus de 3 forges.
- Gain de 3 ou plus avec une preuve de 2 ou moins : non, le gain vaut 5 et la preuve 3.

## Capture de la demande

> La capture se lit pièce par pièce. Les mots du porteur sont entre guillemets ; une pièce qu'aucun de ses mots ne porte est marquée « déduite ».

| Pièce | Dans les mots du porteur, ou « déduite » |
|---|---|
| Usage | « la Factory devrait être en capacité de prendre du recul, de s'élever et de trouver elle-même les améliorations à mettre en place » (22/12/2026). Déduite : le porteur lit cette étude pour décider de créer le script, puis, à part, de le planifier. |
| Critère de succès | « plus performante, qualitative » et « les nouvelles fonctionnalités à mettre en oeuvre dans la Factory et/ou les forges » (22/12/2026). Mesure déduite : la part des sujets nés de la Factory, 2,2 % au départ (source : M-29). Seconde mesure déduite : la part de ses candidats tranchés qui sont retenus, 1 sur 2 au moins. |
| Forme du livrable | Déduite : des options comparées sur un jeu fermé de 5, un verdict, et ce que le porteur décide. Il a demandé « exécute les actions 1 à 10 » (23/12/2026), dont l'étude de l'action 15. |
| Questions à rejouer | « une sorte de conscience de comment elle peut s'améliorer et améliorer les produits sur lesquels elle travaille » (22/12/2026). Elle se lit en 3 questions : la Factory peut-elle le faire seule ? Que fait déjà son existant ? Que consomme-t-elle en jetons ? Déduites : qui décide, et comment l'arrête-t-on ? |

Le porteur a retenu cette action le 23/12/2026. Les 4 pièces ne lui ont pas été soumises avant l'écriture : les pièces déduites se valident à la lecture de cette étude.

## Les usages possibles

> Le tableau se lit ligne par ligne : une capacité de la revue de soi, ses données, son usage et son intérêt mesuré. Un capteur est un script existant qui rend une mesure. Un candidat est un sujet du registre qui attend sa décision.

Une fiche de décision est le bloc de champs que la revue hebdomadaire affiche : question, options, retour arrière. Les mesures M-nn sont celles de la section 7 du diagnostic, et ACT-nn ses actions.

| Ce qu'on peut faire | Avec quelles données | Pour quel usage | Quel intérêt |
|---|---|---|---|
| Relever chaque lundi l'état de la Factory, daté et comparé à la semaine d'avant | sorties des capteurs : refus de fin de tour, indicateurs d'agents, goulots de décision, premier coup juste, revues datées | savoir en une page ce qui a dérivé, sans lancer 6 commandes | 15 mécanismes d'observation existent et aucun ne les lit ensemble (diagnostic, section 6, manque 2) |
| Transformer un seuil franchi en candidat, avec sa mesure et sa fiche de décision | registre, preuves datées des 14 dépôts, échéances de revue, table de règles écrites | inscrire sans demande une correction : preuve d'une forge trop vieille, revue due, récidive qui monte | cible du diagnostic : de 11 à 40 sujets par 30 jours, estimée (base du matin : 11 sur 501) |
| Chercher des fonctionnalités nouvelles dans les gestes que les produits répètent à la main | journaux des produits pseudonymisés, journaux de frictions, retours consignés | proposer une fonction à une forge ou à la Factory | 38 sujets de nature « opportunité » sur 538 en 30 jours, dont 19 créés le 23/12/2026 par le diagnostic. Depuis l'origine, 68 sujets de cette nature sur 120 viennent d'une demande du porteur (M-30, recompté au commit `9bb66252`) |
| Lire ce que la plateforme vient d'ouvrir | dépôts de `veille/` alimentés par `ACT-19` (la veille hebdomadaire du diagnostic), journal des versions de Claude Code | proposer d'adopter une fonction, comme les tâches planifiées | dernier dépôt de veille vieux de 64 jours (M-41) |
| Désigner le produit qu'une proposition concerne | candidats portant un `destinataire_produit` | alimenter le lot hebdomadaire de propositions, que `ACT-18` compose et remet ; la revue de soi ne prépare pas ce lot | 6 sujets clos sur 49 adressés à un produit (M-36, recompté) |
| Mesurer sa propre utilité | statut de chaque candidat 30 jours après sa création | reconduire la revue ou l'arrêter | un seuil écrit d'avance : 1 candidat retenu sur 2 |

## Les bornes retenues

> Chaque ligne donne la valeur retenue, l'alternative écartée et la raison : « pourquoi 5 et pas 7 » se lit ici.

> **Exemple de lecture** : la ligne « Plafond de candidats par revue » retient 5 et écarte 3 et 7. Le plafond de 5 existe déjà à l'œil critique.

Le tableau n'est pas trié. La colonne « Raison » cite la mesure ou la règle qui a tranché.

| Borne (nombre, profondeur, périmètre) | Valeur retenue | Alternative écartée | Raison |
|---|---|---|---|
| Cadence | 1 revue par semaine, le lundi | une revue quotidienne ; une revue mensuelle | Au temps 2, la quotidienne puiserait 7 fois plus dans le quota partagé (diagnostic, section 8). Au temps 1, elle pourrait inscrire 35 candidats par semaine. La mensuelle laisserait 4 semaines de dérive entre 2 relevés. |
| Plafond de candidats par revue | 5 | 3 ; 7 | 5 est le plafond des pistes d'agents de l'œil critique (skill, ligne 53). 7 est la valeur par défaut de `--max` dans la revue hebdomadaire : la revue de soi la saturerait seule. 3 ne laisserait aucune place aux propositions du tour de modèle, au temps 2. |
| Seuil d'arrêt | arrêt si moins de 1 candidat tranché sur 2 est retenu à 30 jours ; « retenu » veut dire statut `decide`, `en_cours` ou `corrige`, « tranché » retenu ou `ecarte` | ne compter que les candidats `ecarte` ; compter contre la revue un candidat sans réponse | Le registre n'écarte que 47 sujets sur 2 577 (1,8 %) : un seuil sur les seuls écartés ne se déclencherait presque jamais. Un candidat sans réponse mesure le débit de décision, pas la revue : 62 candidats attendent aujourd'hui, 0 est prêt. Leur part se rend à côté du seuil. |
| Revues d'essai avant la planification | 4, jouées à la main ou à l'ouverture | 2 ; 8 | 4 est la taille de la série de l'œil critique, close le 16/12/2026 (D-294, la décision du porteur qui l'a fixée). 2 ne montre pas une tendance. 8 retarderait la décision de 4 semaines de plus. |
| Essai du tour de modèle avant sa planification | 1 tour joué à la main, dans la session de la 4e revue d'essai, sous le plafond | aucun essai ; 4 tours | Les 4 revues d'essai jouent le script seul : elles ne mesurent ni l'apport ni les jetons d'un tour de modèle. Sans essai, le temps 2 se déciderait sur une estimation. 4 tours coûteraient 7,7 millions de jetons avant toute décision. |
| Pause de l'inscription des candidats | après 2 revues de soi de suite sans aucun candidat tranché ; le script et le tour de modèle ne rendent alors que le relevé | lier la pause à la revue hebdomadaire ; attendre 4 revues | La revue hebdomadaire n'a plus de dossier depuis le 02/11/2026 : liée à elle, la pause tomberait dès le premier lundi. 4 revues laisseraient 20 candidats sans réponse. La pause se lève dès qu'un candidat est tranché. |
| Relevés avant un candidat d'indicateur | seuil franchi sur 2 relevés de suite | 1 relevé ; 3 relevés | 1 relevé inscrirait le pic d'une seule semaine. 3 relevés retarderaient le sujet d'une semaine de plus. |
| Plafond de jetons par tour de modèle | 2 millions ; le tour s'arrête au plafond et rend ce qu'il a trouvé | aucun plafond ; 1 million ; 3 millions | Sans plafond, la boucle évolutive de l'étude du 01/10/2026 consomme sans « plafond naturel ». 1 million serait sous la mesure de l'œil critique du 23/12/2026 : 1,12 million de jetons pour ses 8 agents d'analyse (mesuré). L'estimation d'un tour, somme de 2 médianes, vaut 1,9 million : la marge n'est que de 5 %, et un tour peut toucher le plafond. 3 millions laisseraient 58 % de marge, pour 12 millions au plus sur 4 tours : le tour d'essai dira s'il faut relever le plafond. Le moyen de couper un tour au plafond n'est pas établi : le tour d'essai le prouve, ou le temps 2 attend. |
| Ce que la revue lit | registre, preuves, fiches d'agents, journaux des produits pseudonymisés | les transcriptions de session | 3 capteurs sur 6 tombent sur une transcription de 1 551 Mo (M-44), et les transcriptions ne quittent pas leur poste (skill, ligne 98). L'œil critique les lit déjà. |
| Lieu d'exécution | le poste | le nuage | Une tâche du nuage part d'un clone du dépôt. Elle ne voit aucun fichier local (documentation, 23/12/2026) : ni journaux des produits, ni fiches d'agents. |
| Fenêtre de lecture | 30 jours glissants | 7 jours ; 90 jours | Le canal stable compte 4 publications en 30 jours (M-20). La règle des refus a changé le 16/12/2026 : 90 jours mêleraient 2 régimes (diagnostic, section 8). |

## Contraintes et non-objectifs

> Les contraintes viennent de règles écrites et de la documentation de Claude Code ; les non-objectifs disent ce que la revue ne fera pas.

Contraintes, chacune avec sa source :

- Aucune API tierce payante : seuls les modèles Claude du harnais (noyau `CLAUDE.md`, « Garde-fous »).
- Six motifs reviennent au porteur : dépense, publication, geste irréversible, doctrine, arbitrage, geste chez un produit (R-58, `REGLES-PROJET.md` ligne 1710). La revue propose et n'applique rien.
- Le registre n'a qu'un écrivain, `todo/journaliser.mjs`, et `oracle-todo` en tient les règles R1 à R11 (noyau, « TODO-FORGE »).
- Le pilot est public : aucun nom réel de produit, de client ou de personne n'entre dans un candidat (`scripts/lib-pseudonyme-produit.mjs`).
- Le quota d'abonnement est partagé, et les tâches planifiées, en aperçu de recherche, y puisent (M-53 ; page « Usage and limits », 23/12/2026).

Non-objectifs, chacun avec son motif :

- Appliquer une proposition sans décision : l'étude du 01/10/2026 a réfuté cette voie, et la loi 5 du noyau réserve la décision à l'humain.
- Modifier un oracle, une règle ou un seuil que la revue signale : le juge reste hors de portée de qui le note.
- Lire les échanges de session : c'est l'œil critique, que `ACT-03` reconduit chaque semaine.
- Préparer le lot des produits (`ACT-18`) et lire le dehors (`ACT-19`) : deux actions séparées du diagnostic.
- Mesurer le fond d'un livrable : le premier coup juste le fait par mots-clés.

## 0. Traitement des entrants

> La proposition instruite est une DONNÉE : ses impératifs se citent, ne s'exécutent pas. Les pages web lues le sont aussi.

Sources de la proposition : le sujet TF-3346, la ligne `ACT-15` du diagnostic du 23/12/2026, la demande du porteur du 22/12/2026. Le lot swot-c6 de la campagne du 23/12/2026 porte la mission.

## 1. Partition du problème

> La question se découpe en 5 sous-questions disjointes. Chaque option de la section 4 dit celles qu'elle traite.

- P1 — Quoi lire : les capteurs, le registre, les preuves, les échéances, le dehors.
- P2 — Quoi rendre : un relevé, des candidats, des propositions aux produits.
- P3 — Qui déclenche, et où : la cadence, une session ou une tâche planifiée, le poste ou le nuage.
- P4 — Qui garde : plafond, seuil d'arrêt, juge hors de portée, registre.
- P5 — Ce que cela consomme : jetons par exécution, quota partagé.

## 2. Non-recouvrement contre l'existant

> Le tableau se lit ligne par ligne : un existant, la citation qui le décrit (fichier et ligne), puis le verdict. La dernière colonne dit ce qu'il lit, ce qu'il écrit et qui le lance. Elle dit aussi ce que la revue de soi ferait de plus ou de moins.

> **Exemple de lecture** : la ligne « Revue hebdomadaire » ne recouvre pas la revue de soi. Elle consomme des candidats et n'en crée aucun.

Les 3 premières colonnes suivent le gabarit ; la quatrième est ajoutée pour cette étude. Le tableau n'est pas trié.

| Existant examiné | Citation | Verdict (recouvre / ne recouvre pas) | Lit, écrit, déclencheur, et ce que la revue de soi change |
|---|---|---|---|
| Skill `oeil-critique`, version 1.6.3 | `~/.claude/skills/oeil-critique/SKILL.md` ligne 88 : « Il lit et il liste. Il n'écrit ni code ni règle, et ne publie rien. » | recouvre en partie : ses missions 6 et 7 lisent aussi l'état du dépôt | Lit les échanges du poste et les fiches d'agents. Écrit une liste, et au plus 5 pistes d'agents que la session verse (ligne 53). Lancé par le porteur, dernière fois le 16/12/2026. La revue de soi ne relit pas les échanges : elle ajoute la cadence et appelle ces missions sans les recopier. |
| Revue hebdomadaire `todo/revue-hebdo.mjs` | lignes 13 à 15 : « garde les candidatures qui portent une `fiche_decision` complète […] en rend au plus `--max` (7 par défaut) » | ne recouvre pas | Lit le registre, écrit un dossier de décisions et son journal. Lancée par un rappel à l'ouverture (`oracles/hook-ouverture.mjs` lignes 909 à 919), dernier dossier le 02/11/2026. Ne crée aucun candidat : la revue de soi l'alimente. Au départ : 62 candidats, 0 prêt, 58 sans fiche (recompté). |
| Revue des goulots `scripts/revue-goulots.mjs` | lignes 10 à 31 : attente d'une décision, recette lancée tard, agent bloqué ; « l'outil n'écrit jamais » | ne recouvre pas | Lit le ledger d'un produit (son journal de run) ou le registre des décisions, et les fiches d'agents. Écrit un rapport. Lancée par la réservation d'une décision, ou à la main. La revue de soi l'appelle comme capteur et rend ses goulots en candidats. |
| Indicateurs d'agents `scripts/indicateurs-agents.mjs` | lignes 11 à 27 : « une alerte, jamais un blocage » | ne recouvre pas | Lit les fiches d'agents, les frictions et les ledgers. Écrit une page non versionnée. Lancé par l'ouverture du pilot (`hook-ouverture.mjs` ligne 1046). La revue de soi inscrit un candidat quand un seuil reste franchi sur 2 relevés de suite. |
| Premier coup juste `scripts/premier-coup-juste.mjs` | lignes 4 à 10 : « Revue à 30 jours : le 19/01/2027, puis chaque mois » ; « lecture seule, aucun fichier écrit » | ne recouvre pas | Lit les synthèses remises et les retours du registre, par mots-clés, classement déclaré approché. Aucun déclencheur avant le 19/01/2027. La revue de soi le joue chaque semaine et lit la tendance, pas le taux absolu. |
| Veille du pilot `veille/MODE-VEILLE.md` | ligne 15 : « une proposition = une exécution » ; dernier dépôt le 20/10/2026 (`git log -1 -- veille/`) | ne recouvre pas | Lit une proposition externe donnée, écrit un dossier daté et des deltas en candidat. Lancée par le porteur. La revue de soi ne lit pas le dehors : elle lit `veille/`, que `ACT-19` doit alimenter. |
| Forge `digit-ai-forge-observability` | `README.md` ligne 40 : « Elle observe et alerte, ne corrige jamais ». `veille-ia/METHODE.md` ligne 1 : « statut v0 : déclaré (pas automatisé) » | ne recouvre pas | Lit des sondes déclarées dans un plan (`observer.mjs`, `derive.mjs`), écrit des instantanés et une dérive. Sa veille suit la citation d'une marque dans les moteurs génératifs, pas la Factory. La revue de soi peut réemployer ses instantanés ; l'étude ne tranche pas. |
| Étude du 01/10/2026 sur l'auto-amélioration | `output/03-etudes/20261001-etude-opportunite-rsi-et-ssl.md` ligne 271 : « O2, une auto-amélioration bornée et prouvée » | ne recouvre pas | Vise l'amélioration des juges et des consignes par des bancs d'essai, sans cadence. La revue de soi reprend ses garde-fous (juge hors de portée, tout en candidat, borne de jetons) et vise ce que les capteurs signalent. |
| Boucle de proposition, sujet TF-1552 | `todo/TODO.jsonl`, événement du 2026-10-17T15:35 de TF-1552 : « aucune proposition ne bat la consigne en vigueur sur la part tenue à l'écart » | ne recouvre pas | Lit 27 refus extraits des transcriptions, écrit une archive de variantes : 64 exécutions, environ 1,29 million de jetons. Suite en attente depuis le 17/10/2026 (M-65). Elle optimise un texte sur un banc ; la revue de soi choisit quoi améliorer. |
| Vérifications du lundi `.github/workflows/verifications-lundi.yml` | lignes 1 à 3 : « les cadences hebdomadaires du pilot qui ne lisent que le dépôt, jouées chaque lundi sans session ouverte » | ne recouvre pas | Lit le dépôt, écrit un rapport en artefact et une issue ; « il ne pousse RIEN » (ligne 8). Cadence : le lundi à 5 h. Hôte possible de la seule part du relevé qui lit le dépôt, pas des fiches d'agents ni de l'écriture au registre. |
| Étude du 17/09/2026 sur la revue hebdomadaire de l'existant | `output/03-etudes/2026-09/20260917-etude-opportunite-revue-hebdomadaire-de-l-existant.md` lignes 195 à 199 : la tâche planifiée locale est réfutée, « le besoin d'une exécution sans session n'est pas mesuré » | recouvre en partie : elle a refusé une revue rédigée de l'existant | Elle a retenu 4 sondes plutôt qu'une revue. La revue de soi ne rédige pas de revue : elle produit des candidats. Son argument contre la planification vaut moins : la revue hebdomadaire n'a rien à trancher faute de fiches (voir sa ligne plus haut). |
| Récidives et revues datées (`todo/generer-recidives.mjs`, `todo/revues-datees.mjs`) | `oracles/hook-ouverture.mjs` lignes 938 à 943 : « Revues datées (TF-1831, todo/revues-datees.mjs) » | ne recouvre pas | Lisent le registre et des échéances, écrivent une vue et un rappel « revue due ». 4 revues de sujets et 2 revues de référentiels sont dues (M-39). La revue de soi transforme chaque échéance dépassée en candidat plutôt qu'en rappel. |
| Analyse du 20/10/2026 sur l'œil critique automatisé | `output/03-etudes/20261020-L99-oeil-critique-amelioration-continue-automatisee.md` ligne 98 : « non pour l'amélioration continue automatique, en partie seulement pour l'enclenchement » | ne recouvre pas | Analyse d'un prompt, pas un mécanisme. La revue de soi reprend ses parades : un plafond, une entrée pour une sortie (ligne 116), une dépense bornée (ligne 187). |
| Analyse du 21/10/2026 sur l'agent de nuit | `output/03-etudes/20261021-L99-agent-nocturne-oeil-critique.md` ligne 113 : « Transcripts locaux : 1,3 Go » et « aucune copie en ligne » | ne recouvre pas | Compare des hébergements pour un agent de nuit et constate que les transcriptions sont locales. Elle fonde le choix du poste pour la lecture. |

Aucun existant ne lit les relevés ensemble pour inscrire des candidats sans demande (diagnostic, section 6, manques 1 et 2). Deux le recouvrent en partie : la revue de soi les appelle au lieu de les recopier.

## 3. État de l'art daté

> Le tableau se lit ligne par ligne : une source, sa date, où la lire et ce qu'elle apprend à la revue de soi. Les 7 premières lignes ont été relues le 2026-12-23. La dernière est rapportée par l'étude du 01/10/2026 et n'a pas été relue.

> **Exemple de lecture** : la ligne GEPA dit que des prompts qui évoluent par réflexion écrite battent l'apprentissage par renforcement de 6 %.

| Source | Date | Localisateur | Enseignement |
|---|---|---|---|
| Documentation de Claude Code, « Automate work with scheduled tasks » | lue le 2026-12-23 | `https://code.claude.com/docs/en/routines.md`, sections « Usage and limits » et « Repositories and branch permissions » | Une tâche du nuage clone le dépôt, pousse sur une branche `claude/` et puise dans l'abonnement. Limite : 100 exécutions planifiées par heure et par compte. Aperçu de recherche. |
| Documentation, « Schedule recurring tasks in Claude Code Desktop » | lue le 2026-12-23 | `https://code.claude.com/docs/en/desktop-scheduled-tasks.md`, tableau « Compare scheduling options » et section « Missed runs » | Une tâche locale lit les fichiers du poste, mais ne tourne que si l'application est ouverte et l'ordinateur éveillé. Une seule exécution de rattrapage. Intervalle minimal d'1 heure dans les formulaires. |
| Documentation, « Push events into a running session with channels » | lue le 2026-12-23 | `https://code.claude.com/docs/en/channels.md`, section « Research preview » | Un canal pousse un événement dans une session déjà ouverte. Il n'aide pas une revue qui doit tourner sans session. Aperçu de recherche. |
| Documentation, « Test plugins with evals » | lue le 2026-12-23 | `https://code.claude.com/docs/en/plugin-evals.md`, section « Requirements » | Une évaluation joue chaque cas avec le plugin, puis autant de fois sans lui, et chaque exécution est un appel de modèle compté sur l'abonnement. Elle mesure un plugin, pas un script : la revue de soi n'en dépend pas. |
| GEPA, optimisation de prompts par réflexion, arXiv 2507.19457 | 2025-07-25 (version 2 du 2026-02-14) | résumé de la page `arxiv.org/abs/2507.19457` | Des prompts qui évoluent par réflexion écrite battent l'apprentissage par renforcement de 6 % en moyenne, jusqu'à 20 %, avec jusqu'à 35 fois moins d'essais. |
| SkillsBench, arXiv 2602.12670 | 2026-02-13 (version 4 du 2026-06-14) | résumé de la page `arxiv.org/abs/2602.12670` | Des skills choisis font passer la réussite moyenne de 33,9 % à 50,5 %. Le résumé ne dit rien des skills écrits par le modèle : le « −1,3 point » repris le 01/10/2026 n'y figure pas. |
| « When Does a Second Model Help? », arXiv 2610.01471 | 2026-10-01 (version 2 du 2026-10-06) | résumé de la page `arxiv.org/abs/2610.01471` | Une relecture du même modèle plus une d'un autre modèle retrouve 56,7 % des erreurs plantées, contre 42,7 % pour 2 relectures du même modèle. Un relecteur léger d'un autre modèle ne fait pas mieux. |
| Darwin Gödel Machine, arXiv 2505.22954 | 2025-05-29 | étude du 01/10/2026, section 3 (rapporté, non relu) | Garder l'archive des variantes rejetées ; un agent qui peut écrire son juge finit par l'altérer. |

Base des pourcentages :

- GEPA : n = 6 tâches, moyenne.
- SkillsBench : n = 18 configurations de modèle et d'outil, taux de réussite moyen.
- Article 2610.01471 : part des erreurs plantées retrouvées, effectif non relevé dans le résumé.

## 4. Options — jeu fermé O0-O4

> Chaque option tient en une ligne ci-dessous. Le tableau dit son contenu, ce qu'elle exclut, ce qu'elle crée de durable, ses jetons par exécution, son gardien et son retour arrière.

- **O0 — ne rien faire.** Réfutée, preuves dans le tableau.
- **O1 — un relevé hebdomadaire en lecture seule** (P1 à P3).
- **O2 — O1, plus des candidats par règles écrites** (P1 à P4).
- **O3 — O2, plus un tour de modèle planifié sur le poste** (P1 à P5).
- **O4 — O3 hébergé dans le nuage** (P1 à P5).

> **Exemple de lecture** : la ligne O3 dit que l'option ajoute un tour de modèle chaque lundi, pour environ 1,9 million de jetons estimés.

| Option | Contenu et exclusion | Durable créé | Jetons par exécution | Gardien | Retour arrière |
|---|---|---|---|---|---|
| O0 | Réfutée. La boucle corrige en 1 jour médian (M-31), mais 2,2 % des sujets naissent de l'auto-observation (source : M-29). Aucun des 15 mécanismes n'écrit seul au registre (M-37, recompté). La revue hebdomadaire n'a plus de dossier depuis le 02/11/2026 : 58 candidats sur 62 sont sans fiche (`hook-ouverture.mjs` lignes 916 à 918). | rien | 0 | sans objet | sans objet |
| O1 | `scripts/revue-de-soi.mjs` joue les capteurs et rend un relevé daté, comparé à la semaine d'avant. Exclut tout candidat. | le script, sa recette à double sens, 1 relevé daté par semaine | 0 appel de modèle par construction ; la session qui lit le relevé relit 69 548 jetons en médiane à sa première réponse (M-09, mesuré) | part des constats du relevé repris en sujet | supprimer le script et sa ligne d'ouverture ; rien n'est écrit au registre |
| O2 | O1, plus 5 candidats au plus, tirés d'une table de règles datée (`references/REVUE-DE-SOI.json`). `todo/journaliser.mjs` les inscrit, avec une clé contre le doublon entre les 2 postes. Chaque règle porte le modèle de sa fiche de décision, que le script remplit : aucun candidat ne naît sans fiche. Exclut les fonctionnalités nouvelles, qui demandent de lire un texte. | O1, la table de règles, des candidats au registre | comme O1 : 0 appel de modèle | plafond de 5. Fiche de décision exigée, ressort humain ou non compris (R-58, point 3). Arrêt sous 1 candidat tranché retenu sur 2 ; pause après 2 revues sans candidat tranché | écarter les candidats (statut `ecarte`, le registre garde l'historique) et retirer l'écriture du script |
| O3 | O2, plus un tour de modèle chaque lundi par une tâche planifiée du poste. Il lit aussi les journaux des produits et `veille/`, et suit la même pause que le script. Il tourne sur un seul poste, nommé à la décision du temps 2. Exclut les lundis où ce poste est éteint. | O2, une tâche planifiée du poste | environ 1,9 million, estimé. Base : médiane d'un explorateur (1 519 153) plus médiane d'un relecteur (393 635), fiches du 15/11 au 21/12/2026, cache relu compris. Plafond : 2 millions | O2, plus un budget relevé au journal des coûts | mettre la tâche en pause (réglage « Status » de la documentation) et supprimer son dossier |
| O4 | O3 dans le nuage, sur un clone du dépôt, avec écriture sur une branche `claude/` que le porteur fusionne. Exclut les journaux des produits, les fiches d'agents et les transcriptions. | O3 dans le nuage : une tâche du compte, un environnement | environ 1,9 million, estimé sur la même base ; puisé dans l'abonnement partagé | O3, plus la protection de la branche `claude/` | désactiver la tâche ; une fusion déjà faite se renverse par un commit |

Compris : un explorateur et un relecteur par lundi, cache relu compris. Non compris : le temps de décision du porteur et la remise aux produits (`ACT-18`). Conséquence : 4 tours font environ 7,7 millions de jetons (4 × 1 912 788).

Ce chiffre ne dit pas la part du quota : l'abonnement ne publie pas son quota en jetons. Une session rend la part consommée sur 7 jours, dans le champ `seven_day.utilization` (relevé le 02/11/2026, non rejoué). Le tour d'essai relève cette part avant et après lui. Repère mesuré : l'œil critique du 23/12/2026 a consommé 1,12 million de jetons pour ses 8 agents d'analyse.

## 5. Verdict

> Le verdict retient une option, dit ce que le porteur décide et date sa revue.

- **Option retenue** : O3, livrée en 2 temps.
- **Ce que vous décidez** : aujourd'hui, le temps 1, qui est l'option O2. Il crée le script, qui n'appelle aucun modèle mais écrit au registre. Le temps 2, le passage à O3, se décide à part (`ACT-17`, une dépense), aux conditions de la section 6.
- **Pourquoi O3 et non O2** : une règle écrite compte et compare, sans lire le sens d'un texte. Une fonctionnalité nouvelle se cherche dans un texte : journal de produit, friction, dépôt de veille.
- **Coût** : complexité moyen · durée moyen. Jetons : aucun appel de modèle au temps 1. Un tour de modèle en coûte 1,9 million estimé, plafonné à 2 millions. Dette : une table de règles, une tâche planifiée.
- **Candidature(s) émise(s)** : aucune, cette étude n'écrit pas au registre. TF-3346 passe en `decide` sur votre réponse ; TF-3348 (`ACT-17`) reste en `candidat` jusqu'à la revue du temps 1.
- **Plan de revue** : 2027-02-22, si la première revue d'essai se joue le 28/12/2026. Sinon, le premier lundi qui suit de 30 jours la 4e revue.
- **Test du lecteur** : joué 2 fois le 23/12/2026 par des lecteurs qui n'ont pas écrit l'étude : 3 avant les corrections, 1 après. Verdict : « réussi » pour les 4 ; leurs 25 remarques sont reprises. Consigné dans `todo/relectures-intention.jsonl`.

## 6. Conditions du temps 2

> Le temps 2 se décide quand les 6 conditions du tableau sont tenues. Chaque ligne dit la condition et ce qui la prouve.

| Condition | Preuve attendue à la revue du plan |
|---|---|
| 4 revues d'essai du script sont jouées | 4 relevés datés, dont les candidats ont tous 30 jours |
| 1 candidat tranché sur 2 au moins est retenu | part calculée sur les seuls candidats tranchés ; sans candidat tranché, elle ne se calcule pas et le temps 2 attend |
| 1 tour de modèle est joué à la main, sous le plafond | ses jetons, la part de quota avant et après lui, ses candidats comptés à part |
| Un tour se coupe au plafond | moyen prouvé pendant le tour d'essai |
| La consigne du tour dit ce qu'est une fonctionnalité nouvelle | consigne jugée avec le tour d'essai |
| `veille/` est alimentée par `ACT-19` (sujet TF-3350) | un dépôt de veille plus récent que le 20/10/2026 |

La revue du plan relève 4 faits :

- la part des sujets nés de la Factory, 2,2 % au départ (source : M-29) ;
- la part des candidats tranchés retenus ;
- la part des candidats restés sans réponse ;
- les jetons et la part de quota du tour d'essai.

L'œil critique donne un indice de l'apport d'un modèle, pas une preuve. Il lit par un modèle et a donné 16 des 120 sujets « opportunité » du registre. Il lit les échanges, que la revue de soi ne lit pas. Les 120 sont comptés au commit `9bb66252` : les 101 du matin, plus 19 créés le 23/12/2026 par le diagnostic (classement approché).
