---
type: etude
role: étude d'opportunité sur les habitudes de travail du créateur de Claude Code (fil publié le 23/12/2026) et sur la reprise de la fonction Projects, entre le tri du 28/12/2026 et la décision du porteur
destinataire: humain
lecteur: porteur de la Factory, qui décide
date: 2026-12-28
gabarit: gabarits\ETUDE-OPPORTUNITE.md
emetteur: agent redacteur (Claude Sonnet 5.5), sur la consigne de l'orchestrateur du 28/12/2026
verdict_arbitre: oracle-etude-opportunite 2.0.0 PASS (0 avertissement) ; oracle-ecriture 1.2.0 PASS avec 2 AVERT, EC-19 phrases de plus de 25 mots et EC-13 revue de la donnée en retard ; test du lecteur non joué (E15 renseigné, relecture à faire par la session qui reçoit l'étude)
hypotheses_non_resolues:
  - l'accès de votre compte à Projects et son plan ne se lisent pas depuis ce poste
  - le pic de 35 sous-agents dépasse la limite de 20 que le relevé affiche : pic surestimé, ou limite différente
  - les hooks d'une session cloud sur un seul dépôt tournent selon la documentation ; aucun essai ne l'a vérifié
  - l'effet du mode auto sur le quota d'un compte Max n'est pas écrit dans les pages lues
  - les 13 forges frères ne sont pas lues : l'absence d'un modèle de menaces n'est établie que pour le pilot
---

# Étude d'opportunité — Habitudes du créateur de Claude Code et reprise de Projects — 20261228c

Écrit pour le porteur de la Factory, qui décide. `P/` désigne `C:\dev\digit-ai-factory\`. Le dépôt est public : aucune personne n'est nommée, le créateur de Claude Code se désigne par son rôle. Les mesures du poste datent du 28/12/2026, en fin de matinée, heure de Paris. Les pages de documentation n'ont pas de date de publication : elles portent leur date de lecture.

## La réponse et sa recommandation

Les conditions de reprise écrites le 19/10/2026 ne sont pas réunies. Le référentiel en écrit 4, avec une clause d'arrivée de Projects ; l'étude les découpe en 6 points mesurables, numérotés 1 à 6 dans tout le texte. Sur ces 6 points rejoués, 1 tient nettement (l'indicateur de pic), 1 tient à la lettre sans effet (l'arrivée aux plans Team), 4 ne tiennent pas ou ne se démontrent pas. Un fait lu aujourd'hui ferme aussi la voie du fil. Un fil de Projects n'exécute aucun hook du dépôt, et 21 des 28 scripts de hook du pilot citent un chemin du poste ou du parc.

Sur les 12 habitudes du fil, 7 existent déjà au pilot sous une autre forme, 3 s'écartent et 2 se versent. Les 2 à verser sont le mode auto, que le poste n'emploie pas (ses 2 profils tournent en `bypassPermissions`), et un modèle de menaces écrit, que le pilot n'a pas.

Je recommande O2 : ne pas reprendre Projects, consigner ce rejeu au référentiel, et essayer le mode auto sur 1 profil pendant 7 jours.

Coût de O2 : simple × court. L'essai est proposé sur le profil `~/.claude-b` ; il vous reste à l'accepter ou à désigner l'autre profil, et à décider du réglage, qui touche vos permissions. Le modèle de menaces n'entre pas dans O2 : il part en candidature à part, et retenir O2 ne l'engage pas.

## Seuil de déclenchement (à vérifier AVANT d'écrire)

L'étude est due. Le tri du 28/12 la classe « Étude poussée », avec un score de 15 sur 25. La recommandation crée aussi un objet durable : un gabarit de modèle de menaces, proposé en candidature, et elle touche le mode de permission des sessions du pilot.

## Capture de la demande

Les pièces sont citées dans les mots de l'orchestrateur, qui relaie votre sujet. Elles ne sont pas revalidées par vous mot pour mot.

| Pièce | Question | Dans les mots du demandeur, ou « déduite » |
|---|---|---|
| Usage | Qui agit avec le résultat, pour faire quoi juste après ? | « Lecteur : le porteur de la Factory, qui décide » ; vous décidez de reprendre ou non Projects, et de verser ou non des habitudes. |
| Critère de succès | À quoi verra-t-il que c'est bon ? | « Rejoue-les une à une, avec un fait mesuré par condition » ; « Une ligne par habitude : déjà en place (où, fichier cité), à verser (comment, coût), à écarter (pourquoi) ». |
| Forme du livrable | Que reçoit-il ? | « l'étude conclut par une recommandation nette (adopter / essayer quoi, mesuré comment / ne pas reprendre), avec son coût et ce qui reste au porteur ». |
| Questions à rejouer | Quelles questions poserait-il en lisant ? | « Ces conditions de reprise sont-elles réunies aujourd'hui ? » et « Lesquelles des 12 habitudes se versent à une Factory dont les hooks et les oracles vivent sur le poste ? » |

Accord tracé : aucun. Le plan n'a pas été soumis à votre accord avant le travail ; il se lira à votre réponse.

## Les usages possibles

Un fil (en anglais thread) est une session de Claude Code lancée par une conversation de coordination. Un hook est un script que Claude Code joue à un moment fixe d'une session. Le mode auto confie à un second modèle la décision d'autoriser un appel d'outil.

| Ce qu'on peut faire | Avec quelles données | Pour quel usage | Quel intérêt |
|---|---|---|---|
| Faire coordonner des fils en parallèle par une conversation (Projects) | dépôts GitHub, jusqu'à 10 dossiers téléversés | confier un chantier large sans passer d'un onglet à l'autre | selon le fil, moins de commutation ; la page prévient qu'on atteint ses limites d'usage plus vite qu'avec une session seule |
| Lancer une session dans le cloud | un clone GitHub, ou un dépôt envoyé par `claude --cloud` | un travail qui continue ordinateur éteint | utile à une tâche qui ne lit que le dépôt, comme les vérifications du lundi, qui tournent déjà sur GitHub |
| Laisser un second modèle autoriser les appels d'outils (mode auto) | un extrait de la transcription et l'action en attente | longues sessions sans valider chaque commande | bloque par défaut `curl \| bash`, le force push et les déploiements de production ; se met en pause après 3 blocages d'affilée ou 20 au total |
| Planifier un travail (cloud, Desktop, `/loop`) | un prompt et des dépôts ; en local, les fichiers du poste | maintenance récurrente | 3 voies : cloud, au plus 1 exécution par heure, en aperçu ; Desktop, application ouverte et poste éveillé ; `/loop`, session ouverte |
| Faire tourner un fil sur le poste (Remote Control) | un dossier local, ses hooks et ses réglages | piloter depuis claude.ai en gardant les contrôles du poste | exige Claude Code 2.1.302 ou plus et un ordinateur éveillé |
| Faire relire chaque pull request (Code Review) | le diff et le code voisin | commentaires en ligne sur chaque pull request | plans Team et Enterprise seulement |

## Les bornes retenues

| Borne (nombre, profondeur, périmètre) | Valeur retenue | Alternative écartée | Raison |
|---|---|---|---|
| Durée de l'essai du mode auto | 1 semaine (7 jours), lundi inclus | 1 mois (30 jours) | la semaine couvre 1 lundi et au moins 1 campagne longue, car 506 agents sur 1 068 durent 17 min ou plus. Un mois repousserait la décision après la revue du 12/01/2027 |
| Profils concernés | 1 sur 2 | les 2 | le retour arrière tient en une ligne, et l'autre profil sert de témoin |
| Seuil de réussite de l'essai | 0 campagne interrompue par la pause du mode auto et au plus 5 blocages à tort | aucun seuil | sans mesure de départ, le 5 est posé ; il se recalibre à la revue |
| Essai de Projects | aucun | 1 projet, 3 fils au plus | les conditions 4 à 6 du rejeu ne tiennent pas ; la borne de 3 fils du 19/10 reste celle de O3 |
| Fenêtre du relevé de flotte | depuis le 19/10/2026 | depuis le 19/09/2026 | le 19/10 est la date de la décision D-48 (a) ; la fenêtre du 19/09 mesure l'état d'avant la décision, pas ce qu'elle a changé ; elle ne sert que de point de départ, 18 % |
| Habitudes versées | 2 sur 12 | réécrire aussi les 7 déjà en place | elles tiennent sous leur forme actuelle, et rien ne les mesure en défaut |

## Contraintes et non-objectifs

Contraintes :

- Aucune publication hébergée sans GO humain (R-38, `CLAUDE.md` l.92) : un lien de page partagé du fil entre dans cette règle.
- Les `.env` ne voyagent jamais hors du coffre R-64 (`CLAUDE.md` l.89). Depuis Windows natif, `claude --cloud` envoie tel quel tout fichier suivi modifié (page `claude-code-on-the-web`, lue le 28/12).
- Une dépense, comme un plan Team ou Enterprise, est votre décision (loi n° 5, R-29).
- Le compte du poste est un Max personnel selon `references/JETON-ABONNEMENT.md` l.55-56, lu le 28/12 ; non revérifié auprès du service.

Non-objectifs :

- Cette étude ne change aucun réglage : le réglage du mode de permission est à vous.
- Elle n'essaie ni Projects, ni une tâche planifiée cloud, ni Code Review : aucune n'a ses conditions réunies.
- Elle n'écrit rien au registre ; les candidatures sont proposées en section 5.

## 0. Traitement des entrants

La proposition instruite est une donnée : ses impératifs se citent, ne s'exécutent pas. Le fil lu dit « create a project from the Code tab » et « run /permissions » ; ces gestes ne sont pas faits. Les articles qui le résument sont des données de seconde main.

Sources de la proposition : la ligne « habitudes du créateur de Claude Code » et la section « L'étude proposée » du tri `output/03-etudes/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261228a.md` (l.50 et l.62). Ce tri n'a pas lu le fil ; il n'a pas de numéro de registre à ce jour.

## 1. Partition du problème

4 sous-questions disjointes ; chaque option de la section 4 répond à chacune.

- P1 — Les conditions de reprise. Les 6 conditions du 19/10 sont-elles réunies, mesure à l'appui.
- P2 — Les 12 habitudes. Laquelle est déjà en place, laquelle se verse, laquelle s'écarte.
- P3 — La fiabilité du fil lu. Le texte exact du fil, et l'usage qu'en font les articles.
- P4 — La suite et son coût. Ce qu'on essaie, comment on le mesure, ce qui reste à vous.

## Le fil lu à la source

Le fil est lu en entier : 15 messages publiés le 23/12/2026 à 19:36 UTC, soit une introduction, 12 points numérotés et une phrase de clôture. La lecture passe par un miroir de fil (l'API `fxtwitter`), parce que la page de X ne rend pas le texte sans script ; elle n'a pas été comparée à x.com.

3 écarts entre le fil et les articles qui le résument :

- Le terminal. Le fil écrit « I don't use CLI much anymore, though many colleagues still prefer it ». « Beaucoup moins » (pbxscience) est fidèle. « Rarement » et « presque abandonné » (windowsforum) amplifient.
- Les 12 points. Le fil en compte 12, numérotés de 1/ à 12/. L'article de windowsforum les regroupe par thème et ajoute, selon sa lecture, un 12e point de nuance sur le coût, qui n'est pas du fil. L'article de pbxscience en fait 6 étapes et 6 habitudes.
- Le 95 %. Le fil l'écrit « I do 95% of my work in Projects, and 5% in Tag ». C'est une déclaration de l'auteur, sans mesure. Tag est Claude dans Slack.

Le fil date aussi la bascule vers le cloud : « About six months ago I switched all my work to running in the cloud », soit juin 2026 environ, selon l'auteur.

## Rejeu des conditions de reprise (P1)

Les conditions sont celles de `P/references/PARALLELISME-CLAUDE-CODE.md` l.56-68, issues du plan de revue de l'étude du 19/10 (l.151). La numérotation du tableau est la mienne : ses lignes 3 à 6 sont les conditions 1 à 4 du référentiel, et les lignes 1 et 2 ses deux clauses d'arrivée. Chaque ligne porte un fait relevé le 28/12/2026.

| # | Condition du 19/10 | Fait mesuré le 28/12/2026 | Verdict |
|---|---|---|---|
| 1 | Clause : arrivée de Projects aux plans Team | `claude-projects` : « Projects are in public beta on Pro, Max, Ultra, Team, and Enterprise plans » | remplie à la lettre, sans effet : elle ouvrait une relecture, c'est cette étude |
| 2 | Clause : arrivée de Projects au CLI | même page, § Limitations : « They aren't available in the terminal CLI, the VS Code extension, or the JetBrains plugin » | non remplie |
| 3 | L'indicateur de pic se lit au relevé de flotte | `node scripts\relever-flotte.mjs --depuis 2026-10-19` (version 1.4.0, 348 dossiers) : « simultanéité de sous-agents : 142 session(s) en ont lancé, pic maximal 35, 32 session(s) à 5 ou plus, 4 à 10 ou plus » | tenue |
| 4 | La part des appels vers un agent nommé a atteint 90 % | même relevé : 1 125 appels nommés sur 1 388, soit 81 %, contre 18 % au relevé du 19/10 selon le référentiel (fenêtre du 19/09 au 19/10 ; l'étude du 19/10 écrit 14 %, et l'écart entre les 2 sources n'est pas expliqué) ; le critère reste « NON TENU » | non tenue |
| 5 | L'isolation `worktree` est posée pour les agents qui écrivent dans un même dépôt | 0 occurrence de `isolation` dans les 7 définitions de `P/.claude/agents/` et dans `P/gabarits/flotte/` ; en pratique, 3 arbres `agent-*` vivent sous `.claude/worktrees` et `git worktree list` rend 6 arbres | non tenue à la lettre ; l'isolation se pose appel par appel |
| 6 | Aucun commit croisé entre sessions n'est consigné sur la période | 0 occurrence de « commit croisé » ou de formule voisine dans `todo/TODO.jsonl` ; seul précédent consigné : `3f47dcfc` (`P/gabarits/AGENT-CAMPAGNE.md` l.506-508). Aucun indicateur ne le relève | non démontrable |

La condition 4 progresse de 18 % à 81 % mais reste sous sa cible. La condition 6 ne se mesure pas. Une absence de trace n'est pas une absence d'événement, et l'arbre du pilot portait déjà 11 fichiers suivis modifiés à l'ouverture de cette tâche, que je n'avais pas touchés.

2 écarts à corriger dans le référentiel :

- `relever-flotte` affiche toujours « limite par défaut d'une session : 20 », alors que le référentiel écrit 64 ou 32 dès la version 2.1.349 (poste en 2.1.337). Le pic de 35 dépasse la limite affichée : il est surestimé, ou la limite était autre.
- `P/references/PARALLELISME-CLAUDE-CODE.md` l.43-45 écrit « GO humain pour le push du pilot », alors que `CLAUDE.md` l.87 écrit « pilot : push — aucune décision humaine ».

Les 3 obstacles du 19/10 tiennent encore. Projects manque au CLI et à VS Code, où la Factory travaille. Ses fils clonent GitHub, quand la Factory lit l'état du poste. Le nombre de fils n'a pas de plafond : la page laisse l'utilisateur en fixer un dans la conversation, et précise que c'est « instructions Claude keeps to, not enforced settings ».

### Les hooks selon les pages (fait neuf)

| Où tourne le travail | Les hooks de `.claude/settings.json` du dépôt | Source lue le 28/12 |
|---|---|---|
| Fil d'un projet, dans le cloud | non exécutés | `claude-projects`, tableau « What threads pick up from your repositories » : « Hooks in .claude/settings.json : Not run » |
| Session Claude Tag (Slack) | non exécutés | `cloud-environments`, tableau « What carries over » : exception pour Tag |
| Session cloud sur un seul dépôt | exécutés, selon la page | `cloud-environments`, même tableau : « Yes, if the session started with one repository » |
| Fil d'un projet lancé sur votre ordinateur (Remote Control) | exécutés | `claude-projects`, § Run a thread on your own computer |

La voie du fil, Projects et Tag, est donc la voie où les hooks ne tournent pas. Dans le pilot, `.claude/settings.json` câble 35 appels de hook sur 8 événements, soit 28 scripts. Parmi eux, 21 citent un chemin du poste ou du parc (`~/.claude`, `FORGE_ROOT`, transcriptions, dépôts frères) ; 7 n'en citent aucun. La mesure est un motif de texte : elle compte une mention, pas une dépendance prouvée.

## Les 12 habitudes du fil (P2)

Les numéros sont ceux du fil. Une ligne par habitude.

| # | Habitude, selon le fil | Statut | Où, comment, coût |
|---|---|---|---|
| 1 | 95 % du travail dans Projects, 5 % dans Tag | À écarter | Un fil de projet n'exécute aucun hook, ni règle de permission, ni serveur `.mcp.json` du dépôt. Tag exige un plan Team ou Enterprise. Le gain visé, ne plus jongler entre onglets, existe déjà par les sous-agents : 142 sessions en ont lancé depuis le 19/10 (`relever-flotte`). |
| 2 | Tout tourne dans le cloud | À écarter | La recette hébergée du pilot déclare déjà ce qu'un runner n'a pas par construction : canal confidentiel, forges non clonées, `~/.claude` (`.github/workflows/recette-pilot.yml` l.16). Les vérifications qui ne lisent que le dépôt tournent déjà sur GitHub. La veille du poste a pourtant coûté l'essai nocturne du 23 au 24/12 (TF-3337) : le défaut que le fil nomme, un ordinateur qui doit rester éveillé, existe ici. |
| 3 | Le mode auto pour tout | À verser | Les 2 profils sont en `bypassPermissions` (`~/.claude/settings.json` l.8, `~/.claude-b/settings.json` l.95) ; aucune trace de ce réglage dans `REGLES-PROJET.md`, `references/` ni `CLAUDE.md`. Le mode auto est le mode de départ des sessions interactives dès la version 2.1.283, sur tout plan (`permission-modes`) ; le poste est en 2.1.337. Aucun hook du pilot ne renvoie `updatedInput` ni `permissionDecision`. Coût : simple × court, essai de la section 5. |
| 4 | Donner à Claude un moyen de vérifier son travail, par un skill `verify` | Déjà en place | `CLAUDE.md` l.90 (« livrable accepté sur le seul verdict d'un oracle exécuté »), le skill `quality-oracles` et ses registres, 28 scripts de contrôle câblés. Le fil conseille un skill par dépôt ; la Factory a un oracle par domaine, qui répond au même besoin. |
| 5 | Des routines hebdomadaires de maintenance | Déjà en place, sans modèle | `.github/workflows/verifications-lundi.yml` (cron lundi 05:00 UTC, l.16) joue les cadences qui lisent le dépôt seul. Une tâche du poste joue chaque nuit l'essai de la porte de version stable (TF-3337). `node scripts\relever-appelants.mjs --tous-scripts` donne : 351 scripts, 15 sans appelant autre que leur recette, aucun sans aucun appelant. Une tâche cloud qui lance un modèle reste écartée : exécution hébergée sous R-38, et aucune tâche sans écran n'appelle un modèle (`references/JETON-ABONNEMENT.md` l.10-11 et l.40-41). |
| 6 | Dire ce qu'on veut sans prescrire les étapes | Déjà en place | Loi n° 7 de `CLAUDE.md` (« le résultat sert l'intention, pas la lettre ») et `references/INTENTION.md`, méthode ISTO 3.2. |
| 7 | Donner à Claude ses outils par MCP : GitHub, Datadog, Slack, BigQuery, Google Docs | À écarter | 0 occurrence de Datadog ni de BigQuery au pilot hors `output`, `todo`, `input` et `decisions` ; aucun `.mcp.json` ; GitHub passe par `gh`. La question que le fil en tire, « quel contexte manquait à Claude ? », se pose déjà dans les lots RETOURS de la clôture d'un run (`CLAUDE.md`, étape 7). |
| 8 | Écrire les principes de produit, de design et le modèle de menaces dans le dépôt | À verser | Le design a son fichier par produit (`CLAUDE.md`, étape 3). Le modèle de menaces n'existe pas : 0 occurrence de « menace » dans `fiches/forge-websec.md` et `fiches/forge-agents-security.md`, 0 de « modèle de menace » au registre. À verser : un gabarit court par produit, qui dit ce qu'on protège, contre qui, et les risques acceptés, lu par les 2 forges de sécurité. Coût : simple × court. |
| 9 | Revue, correction et approbation des pull requests par Claude | Déjà en place, sauf l'approbation | 169 relectures d'intention par un modèle depuis le 19/10 (`relever-flotte`), agents `relecteur` et `verificateur` (`P/.claude/agents/`), recette hébergée sur chaque push et pull request (`recette-pilot.yml` l.20-24). Le pilot pousse sans décision humaine (`CLAUDE.md` l.87) : il n'a pas d'approbation à automatiser, sa garde est la recette. Le produit Code Review exige Team ou Enterprise (page `code-review`) : une dépense, donc votre décision. `/code-review`, ouvert à tout plan, n'est appelé nulle part au pilot. |
| 10 | Optimiser tout, avec un profil et un passage hebdomadaire | Déjà en place, borné | Boucle de fermeture à 5 cycles au plus, garde G-2 absolue (`CLAUDE.md` l.61, `references/ETAPES-RUN.md` l.495-500) et skill `la-boucle`. Le « keep tuning weekly » du fil n'a pas de borne ; ici G-2 en pose une. |
| 11 | Demander des vidéos et des artefacts explicatifs | Déjà en place, en fichier | Skills `explique` et `clip-de-presentation`. Le lien hébergé du fil est une publication hébergée : R-38 et `oracles/hook-publication-hebergee.mjs` exigent un GO humain ; la forme hébergée est à écarter. |
| 12 | Demander plus grand que ce qui semble possible | Déjà en place | Skill `todo`, qui traite en boucle jusqu'à ce qu'une mesure dise qu'il ne reste rien, et campagnes d'agents (`gabarits/AGENT-CAMPAGNE.md`). 506 agents sur 1 068 durent 17 min ou plus, dont au moins un de 5 h 38. Les bornes sont G-2 et R-29. |

Compte : 7 en place (4, 5, 6, 9, 10, 11, 12), 2 à verser (3, 8), 3 à écarter (1, 2, 7).

## 2. Non-recouvrement contre l'existant

| Existant examiné | Citation | Verdict (recouvre / ne recouvre pas) |
|---|---|---|
| Référentiel des fonctions de parallélisme | `references/PARALLELISME-CLAUDE-CODE.md` l.56-68, « Conditions de reprise » | recouvre les conditions ; ne recouvre ni le fil ni les 12 habitudes |
| Étude du 19/10 sur Projects | `output/03-etudes/20261019-etude-opportunite-sessions-paralleles-paliers-autonomie.md` l.147-148, « Pourquoi pas Projects en particulier » | recouvre les 3 obstacles ; ne recouvre pas le fait neuf sur les hooks |
| Fiche du jeton d'abonnement | `references/JETON-ABONNEMENT.md` l.10-11, « aucune tâche sans écran qui appelle un modèle » | recouvre les routines ; ne recouvre pas le mode auto |
| Vérifications du lundi | `.github/workflows/verifications-lundi.yml` l.16, `cron: "0 5 * * 1"` | recouvre l'habitude 5 pour le dépôt seul |
| Tâche nocturne du poste | `todo/TODO.jsonl`, sujet TF-3337, « tâche planifiée du poste », première nuit sans essai | recouvre l'habitude 5 pour un travail qui lit le poste |
| Étude du pilotage à distance | `output/03-etudes/20261019-etude-opportunite-pilotage-ordinateur-a-distance.md` l.46 et l.165 | recouvre Dispatch ; ne recouvre pas Projects ni le mode auto |
| Mode de permission du poste | `~/.claude/settings.json` l.8 et `~/.claude-b/settings.json` l.95 : `"defaultMode": "bypassPermissions"` | ne recouvre pas : le mode n'est consigné nulle part au pilot |
| Publication hébergée | `oracles/hook-publication-hebergee.mjs` l.1-12, R-38 | recouvre l'habitude 11 sous sa forme hébergée |
| Méthode d'intention | `references/INTENTION.md` l.1-12, ISTO 3.2 | recouvre l'habitude 6 |
| Modèle de menaces | `fiches/forge-websec.md`, `fiches/forge-agents-security.md` : 0 occurrence de « menace » | ne recouvre pas |

## 3. État de l'art daté

9 sources, toutes de moins de 24 mois. Les pages de documentation portent leur date de lecture.

- Fil du créateur de Claude Code, 12 points, publié le 23/12/2026 à 19:36 UTC, lu le 28/12/2026 par `https://api.fxtwitter.com/2/thread/2135821781680509089` ; adresse d'origine `https://x.com/i/status/2135821781680509089`. Source primaire, par un miroir.
- windowsforum, article sur le fil, lu le 28/12/2026 : `https://windowsforum.com/news/claude-code-creator-moves-95-of-work-to-cloud-projects-automating-tasks-and-verification.458479/`. Source secondaire ; il renvoie à un article XDA du 25/12/2026, non ouvert.
- pbxscience, article du 24/12/2026, lu le 28/12/2026 : `https://pbxscience.com/from-coding-to-approval-claude-codes-creator-shows-how-much-he-now-hands-to-ai/`. Source secondaire.
- Claude Code, « Let Claude coordinate ongoing work with Projects », lue le 28/12/2026 : `https://code.claude.com/docs/en/claude-projects`. Bêta publique, 5 plans, absente du CLI, de VS Code et de JetBrains, hooks non exécutés dans un fil.
- Claude Code, « Use Claude Code in the cloud », lue le 28/12/2026 : `https://code.claude.com/docs/en/claude-code-on-the-web`. Sessions cloud sur Pro, Max, Ultra, Team ; Windows natif envoie les fichiers suivis modifiés tels quels.
- Claude Code, « Configure cloud environments », lue le 28/12/2026 : `https://code.claude.com/docs/en/cloud-environments`. Tableau des hooks par type de session.
- Claude Code, « Automate work with scheduled tasks », lue le 28/12/2026 : `https://code.claude.com/docs/en/routines`. Aperçu de recherche ; une session cloud démarre en mode auto ; 100 exécutions planifiées par heure et par compte.
- Claude Code, « Schedule recurring tasks in Claude Code Desktop », lue le 28/12/2026 : `https://code.claude.com/docs/en/desktop-scheduled-tasks`. Tâche locale : application ouverte et poste éveillé ; un départ manqué se rattrape une fois, sur 7 jours.
- Claude Code, « Permission modes », lue le 28/12/2026 : `https://code.claude.com/docs/en/permission-modes`. Mode auto sur tout plan, mode de départ dès la version 2.1.283 ; `permissions.defaultMode: auto` ne s'applique pas depuis un fichier de projet (page `settings`, lue le 28/12/2026).
- Claude Code, « Code Review », lue le 28/12/2026 : `https://code.claude.com/docs/en/code-review`. Plans Team et Enterprise ; `/code-review` local sur tout plan.

Non ouverts : 7 autres résumés du fil trouvés par recherche le 28/12/2026 (DEV Community, cellcog.ai, xiaohu.ai, testmuai.com, aimiracle.ai, Apiyi, aiposthub.com), connus par leur seul titre. Le fil lu à la source les rend inutiles pour les faits.

## 4. Options — jeu fermé O0-O4

- O0 — ne rien faire. Réfutée. Le coût du statu quo tient en 2 faits. Les 2 profils tournent sans classifieur ni consigne écrite du réglage (0 occurrence de « bypass » dans `REGLES-PROJET.md`, `references/` et `CLAUDE.md`). Le référentiel garde 2 énoncés périmés, la limite de 20 et le GO du push. Elle ne répond ni à P1 ni à P3 : les conditions ne sont pas relues.
- O1 — ne pas reprendre Projects, consigner le rejeu. Mettre à jour `references/PARALLELISME-CLAUDE-CODE.md` avec les 6 conditions rejouées, le fait sur les hooks et les 2 corrections. Aucun essai.
  - Coût : simple × court.
  - Exclut : toute habitude versée. Répond à P1 et P3.
- O2 — O1, puis un essai du mode auto sur 1 profil. L'essai passe `permissions.defaultMode` à `auto` dans `~/.claude-b/settings.json` pendant 7 jours, relève les blocages dans `/permissions`, onglet « Recently blocked », et compte les campagnes interrompues par la pause du mode auto. Critère de réussite écrit d'avance : 0 campagne interrompue et au plus 5 blocages à tort. Un gabarit de modèle de menaces s'ajoute en candidature à part.
  - Coût : simple × court. Une ligne de réglage, un relevé à la main ; le quota d'un compte Max n'est pas mesuré.
  - Exclut : Projects, les tâches planifiées cloud, Code Review. Répond à P1, P2, P3 et P4.
- O3 — O1, puis un essai de Projects en fils locaux. Un projet sur un dépôt d'essai sans donnée client, 3 fils au plus lancés sur le poste par Remote Control. Il vérifie 2 faits : les hooks du pilot se déclenchent-ils dans un fil, et l'orchestration de la conversation tient-elle sous le quota.
  - Coût : moyen × moyen. L'application de bureau n'est pas vérifiée sur le poste, l'accès du compte n'est pas lisible, la page annonce qu'un projet atteint les limites d'usage plus vite qu'une session.
  - Exclut : le mode auto. Condition d'entrée : les points 4 à 6 du rejeu tenus, et l'accès de votre compte à Projects vérifié, ce que le référentiel demande aussi. Répond à P1 et P4.
- O4 — adopter la voie du fil. Projects, sessions cloud, Tag et tâches planifiées cloud comme voie par défaut.
  - Coût : très complexe × long. Elle suppose un plan Team ou Enterprise pour Tag (votre dépense), la réécriture des 21 hooks qui lisent le poste, et la reprise de R-38 pour les exécutions hébergées.
  - Exclut : les hooks du dépôt comme garde unique. Répond à P2 et P4, et contredit le garde-fou « livrable accepté sur le seul verdict d'un oracle exécuté ».

| Option | P1 conditions | P2 habitudes | Gates touchées | Coût |
|---|---|---|---|---|
| O0 | non relues | non traitées | aucune | nul |
| O1 | relues | non traitées | aucune | simple × court |
| O2 | relues | 2 versées | permissions du poste | simple × court |
| O3 | relues | non traitées | quota, hooks | moyen × moyen |
| O4 | écartées | 3 écartées reprises | R-38, R-29, R-64 | très complexe × long |

## 5. Verdict

- **Option retenue** : O2.
- **Pourquoi O2 et pas O1** : O1 consigne sans rien apprendre. Le mode auto est la seule habitude du fil qui ajoute un contrôle que les hooks ne portent pas. Un second modèle juge les commandes arbitraires, là où le poste n'a aucun classifieur de modèle. L'essai se mesure en 7 jours et se retire en une ligne.
- **Pourquoi pas O3 ni O4** : la condition 4 est à 81 % pour 90 %, la condition 5 n'est pas posée et la condition 6 ne se mesure pas. Surtout, la voie du fil est celle où les hooks ne tournent pas, et la Factory tient ses contrôles par ces hooks. Un fil de projet lancé sur le poste par Remote Control les garderait ; c'est l'objet de O3, qui s'ouvre quand les conditions 4 à 6 tiennent.
- **Coût** : simple × court. Un réglage, un relevé à la main, une mise à jour de référentiel.
- **Candidature(s) émise(s)** : 3, que l'orchestrateur inscrit ; je n'ai rien écrit au registre.
  - Essai du mode auto sur 1 profil, 7 jours, critère de la section 4. Score proposé : gain 3, preuve 3, effort 1.
  - Mise à jour de `references/PARALLELISME-CLAUDE-CODE.md` : rejeu du 28/12, fait sur les hooks, limite de 20 périmée, mention du GO de push périmée. Score proposé : gain 2, preuve 4, effort 1.
  - Gabarit de modèle de menaces par produit, lu par forge-websec et forge-agents-security. Score proposé : gain 3, preuve 2, effort 2. Les 13 forges frères ne sont pas lues : la candidature commence par les lire.
- **Plan de revue** : 2027-01-12, date de `revue_prevue` du référentiel. Critères écrits d'avance :
  - la part des appels nommés au relevé de flotte atteint 90 % (81 % le 28/12) ;
  - l'essai du mode auto rend 0 campagne interrompue et au plus 5 blocages à tort ;
  - une mesure de commits croisés existe, ou la condition 6 est retirée.
- **Test du lecteur** : non joué. L'auteur n'a pas d'outil pour lancer un relecteur indépendant. À jouer par la session qui reçoit l'étude, avant de la remettre : `node scripts\relecture-intention.mjs --preparer lecteur --demande <fichier> --livrable <fichier>`. La section « La réponse et sa recommandation » et les 4 pièces de la capture sont ce que le relecteur doit pouvoir suivre seul.

## Ce qui reste à vous

- Accepter le profil `~/.claude-b` proposé pour l'essai, ou désigner l'autre, et décider du réglage `defaultMode: auto` : il change vos permissions, je n'y ai pas touché.
- Dire si le gabarit de modèle de menaces s'instruit : il part en candidature à part, hors de O2.
- Ouvrir `claude.ai/code` et dire si l'entrée « Projects » s'y affiche : c'est la seule façon de lire l'accès du compte, et elle conditionne O3.
- Décider de la dépense d'un plan Team ou Enterprise le jour où Tag ou Code Review compteront (R-29).

## Hypothèses non résolues et limites

- Le fil est lu par un miroir tiers, non comparé à x.com. Sa date, le 95 % et le 5 % sont cohérents avec les 2 articles, ce qui ne prouve pas l'identité du texte.
- Le 95 % est une déclaration de l'auteur ; la page n'en publie aucune mesure.
- Les hooks d'une session cloud sur un seul dépôt sont dits exécutés par `cloud-environments` ; ils n'ont pas été essayés. Leurs chemins vers `~/.claude` n'existeraient pas dans cette session.
- Le compte « 21 sur 28 » est un motif de texte sur les scripts câblés : il compte une mention.
- Le compte Max du poste vient de la fiche du 23/12 et n'est pas revérifié.
- Les 13 forges frères et le second poste ne sont pas lus.
- Sur les mesures de ce poste : `node scripts\relever-flotte.mjs --depuis 2026-10-19` lit 2 101 transcriptions des 2 profils ; `node scripts\relever-appelants.mjs --tous-scripts` rend 351 scripts et lit le registre des oracles de `digit-ai-forge-agents`.
