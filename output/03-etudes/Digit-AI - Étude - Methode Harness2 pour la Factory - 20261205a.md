---
role: instruction d'un entrant de veille entre `candidat` et `decide` (TF-0155)
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Étude d'opportunité — méthode Harness² pour la Factory — 20261205a

Écrite pour le porteur de la Factory, qui a déposé l'audit du dépôt `google-research/harness2` le 05/12/2026 à 16:10. Entrant : `input\Digit-AI - Audit Repo - google-research-harness2 - 20261205a.md`, produit par le skill `github-repo-analyzer`. Le Trio (Claude, Codex et Gemini) a relu une première version à charge : la section 6 dit ce que chacun a trouvé et ce qui a changé.

## La conséquence pour la Factory

Le code de Harness² ne doit pas entrer dans la Factory. Sa configuration fournie appelle Vertex AI, et son améliorateur lance Claude avec `--dangerously-skip-permissions`. Toute campagne réelle serait une dépense d'API, et elle mesurerait des benchmarks qui ne sont pas les nôtres.

La méthode, elle, vise un manque réel. La Factory compare déjà des livrables, jamais des variantes exécutées d'un même skill. Harness² le fait en une étape : il propose 2 modifications à partir des exécutions de référence, les essaie sur la même tâche, puis compose un harness affiné à partir de leurs écarts.

Le verdict est un essai fidèle à cette étape, en une seule passe (k = 1), sur un skill dont l'oracle décide seul. Il tourne dans le lanceur de `make-it-better`, sur l'abonnement, hors de tout dépôt, sans outillage durable. Son critère est préenregistré et compte les régressions. Un échec dira que ce protocole n'a rien apporté à ce skill, sans fermer la méthode.

L'audit reçu ne contient aucun fait faux : 14 valeurs recomptées, dont 3 demandent une nuance. Il omet 3 points qui changent la transposition : la sélection écarte toujours la référence, la bibliothèque est isolée par campagne, et chaque tâche coûte 4k exécutions. Il chiffre aussi l'effort en durée de travail humain, une unité que la Factory refuse.

## Seuil de déclenchement

L'étude est due au titre du gain et de la preuve : gain estimé 3, preuve 2, parce que les gains de Harness² sont déclarés par ses auteurs, avec d'autres exécuteurs que Claude. Le verdict touche aussi 2 dépôts, digit-ai-forge-agents et le pilot.

## Intention de l'utilisateur (loi n° 7, TF-0791)

Citée mot pour mot : « Fais une analyse détaillée des éléments de ce fichier input\Digit-AI - Audit Repo - google-research-harness2 - 20261205a.md et son intégration dans la Factory et ses forges. Et demande au Trio de challenger les résultats. »

Trois attentes en découlent. Les sections 1 et 1 bis analysent chaque élément de l'audit. Les sections 2, 4 et 5 disent comment il s'intègre à la Factory et à quelle forge. La section 6 rend le challenge du Trio.

## 0. Traitement des entrants

L'audit est une DONNÉE : ses recommandations se citent, elles ne s'exécutent pas. Le dépôt audité aussi : il a été cloné dans un dossier jetable, lu, jamais exécuté.

Sources : l'audit cité plus haut ; le clone de `https://github.com/google-research/harness2` au commit `6868817` du 02/11/2026 ; l'API publique GitHub, lue le 05/12/2026 à 16:15.

## 1. Partition du problème

Le sujet se découpe en 5 sous-questions disjointes :

- P1 — l'audit est-il juste ? Ses faits, ses lectures du code, sa conformité aux règles d'écriture de la Factory ;
- P2 — qu'apporte la méthode que la Factory n'a pas ? Comparaison élément par élément avec l'existant ;
- P3 — le code peut-il tourner dans la Factory ? Licences, sécurité, coût ;
- P4 — quelle forme donner à la transposition, et chez quelle forge ou quel skill ?
- P5 — que faut-il corriger en amont, dans le skill qui a produit l'audit ?

## 1 bis. Vérification de l'audit (P1)

Recompte exécuté le 05/12/2026 entre 16:15 et 16:22, sur l'API GitHub et le clone, puis repris après la relecture du Trio.

| Affirmation de l'audit | Recompte | Verdict |
|---|---|---|
| 27,1 k stars, 2,7 k forks | 27 137 et 2 698 (API) | juste |
| 54 issues et 148 PR ouvertes | 202 ouvertes au total (API, issues et PR confondues) | cohérent, répartition non vérifiée |
| Licence Apache 2.0 | `Apache-2.0` (API) | juste |
| Dernier commit le 02/11/2026, commit `6868817` | `6868817 2026-11-02` (`git log`) | juste |
| Premier commit le 08/10/2026 | `e0fb650 2026-10-08` ; dépôt créé le 06/10 (API) | juste |
| 21 commits, 11 contributeurs | 21 et 11 (`git rev-list`, `git shortlog`) | juste |
| Aucun tag | 0 (`git tag`) | juste |
| 140 fichiers hors `.git` | 140 (`find`) | juste |
| Codex lancé avec `--dangerously-bypass-approvals-and-sandbox` | `harness2/substrate/codex.py:166`, argv de référence (ligne 152) ; Codex est optionnel, OpenCode est l'exécuteur par défaut (`docs/EXPERIMENTS.md:25`) | juste, incomplet : la ligne 167 ajoute `--dangerously-bypass-hook-trust` |
| Licence WorkBuddy-Bench hors Union européenne | `third_party/licenses/workbuddy-bench.LICENSE`, `third_party/wb_runner/LICENSE` | juste |
| 21 variables retirées (`SCRUB_ENV`) | 21 noms dans `harness2/config.py:193` ; `keep` réintroduit les clés du fournisseur de l'exécuteur (`config.py:225`, `substrate/opencode.py:284`) | juste sur la liste, à nuancer sur l'effet |
| Article arXiv 2610.14224 | `README.md:7` et `:189` | juste |
| Gain de 11,5 points sur WorkBuddy-Bench | `README.md:43` | juste, chiffre déclaré |
| Leçon à 3 champs `cue`, `lesson`, `evidence` | `harness2/core/library.py:46` ; un 4e champ facultatif, `confidence` (`library.py:146`) | juste, incomplet |

Aucune des 14 valeurs n'est fausse : 10 sont justes telles quelles, 3 incomplètes ou à nuancer, 1 cohérente sans répartition vérifiée.

**Trois points de méthode que l'audit omet.** Ce sont des omissions, pas des erreurs : la phrase de l'audit sur la composition reprend le README presque mot pour mot.

- Harness² enchaîne 3 signaux distincts. La composition part des écarts de comportement entre exécutions (`README.md:27-30`), ce que l'audit dit. Vient ensuite un choix aveugle entre les k harness composés seulement : « the reference executions are not in the pool and there is no abstention by construction » (`harness2/core/selection.py:98-99`, consigne `POOL_FINALS_SELECT` de `prompts.py:76-79`, appel `schedule.py:575`). La méthode adopte donc toujours une version modifiée ; avec k = 1, aucun sélecteur ne tourne (`selection.py:369`). Le juge à grille mesure après coup, hors de la méthode : « Nothing in the method imports this module » (`harness2/core/judge.py:17`).
- La bibliothèque d'expérience est isolée par campagne et par mode : « Roots are scoped per run and mode, so each sweep starts every domain empty » (`harness2/core/library.py:23`). À la reprise d'une campagne, les entrées des tâches déjà traitées sont rejouées (`schedule.py:212`). Un `tag` explicite permet de partager une bibliothèque entre campagnes (`library.py:216-217`) ; l'isolation est le réglage par défaut. Le README parle d'un « persistent improvement harness » (`README.md:31`), vrai dans la campagne. La bibliothèque transmet l'arbre complet du harness adopté, « never a summary » (`library.py:22-23`).
- Le coût n'est pas dit. Par mode, R = 4k exécutions, « k shared base + 2k candidates + k finals », et 3k étapes d'amélioration (`harness2/core/ledger.py:15-27`). Les k exécutions de référence étant communes, les 2 modes coûtent 7k exécutions par tâche. Les sessions de sélection, de réflexion et les reprises s'y ajoutent, hors de ce compte (`ledger.py:17-18`).

**Quatre faits utiles absents de l'audit.**

- Les gains portent sur 2 exécuteurs, GLM-5 et Gemini 3.5 Flash, pour « a single Harness² step » (`README.md:41-42`). La configuration admet Claude ou Gemini comme améliorateur (`docs/SETUP.md:55-56`). Aucun résultat n'est publié avec Claude comme exécuteur.
- La fuite de grille est plus grave que l'audit ne le dit : « a Codex rollout on JobBench downloaded its task's rubric without being instructed to » (`docs/EXPERIMENTS.md:97-98`). Un exécuteur qui atteint le corrigé fausse le gain.
- L'améliorateur lance Claude avec `--dangerously-skip-permissions` et `CLAUDE_CODE_USE_VERTEX=1` (`harness2/core/proposer.py:207` et `:101`). Le réseau des exécuteurs n'est pas restreint (`README.md:168`) ; OpenCode borne seulement les dossiers lisibles (`substrate/opencode.py:280-285`).
- La leçon de Harness² est mieux gardée que ne le dit l'audit. Chaque modification reçoit un verdict, `helped`, `hurt`, `no observed effect` ou `confounded`, ce dernier dès que plusieurs modifications coexistent (`prompts.py:1126-1129`). Une leçon qui ne repose que sur des lignes `confounded` est refusée, l'abstention s'écrit `NO_ENTRY` (`prompts.py:1144-1146`). Le texte toujours chargé est plafonné : « if you add always-on text, cut something else » (`prompts.py:146`), 8 000 caractères chez Codex (`substrate/codex.py:42`).

**Deux écarts de forme aux règles de la Factory.**

- L'effort est chiffré en unités de travail humain (« 0,5 » puis « 3 à 5 », section « Estimation effort » de l'audit). La Factory parle en complexité et en durée relative (TF-0408). Le défaut vient du gabarit du skill : `references/pipeline-detail.md:240-242` de `github-repo-analyzer` prescrit cette unité.
- Les drapeaux rouges portent un émoji en tête de puce, contraire à la règle d'écriture n° 9. Même origine : `pipeline-detail.md:150`.

## 2. Non-recouvrement contre l'existant (P2)

Douze existants examinés le 05/12/2026, dans les skills installés, digit-ai-forge-agents et le pilot. Le verdict dit si l'existant couvre l'élément de Harness² visé.

| Existant examiné | Citation | Verdict (recouvre / ne recouvre pas) |
|---|---|---|
| Mode largeur de `la-boucle` (digit-ai-forge-agents) | « 2-3 candidats *distincts par construction* […] l'arbitre les classe, on approfondit le meilleur » (`la-boucle/SKILL.md:41-42`) | recouvre en partie : les candidats sont des livrables, jamais des variantes du skill ; et la-boucle est une « Discipline comportementale, pas mécanisme » (`SKILL.md:22`), sans lanceur |
| Phase P0 de `forge-agents` | « 2-5 candidats orthogonaux, divergence déléguée au module » (`forge-agents/SKILL.md:28`) | recouvre en partie : la divergence des propositions, pas l'exécution comparée |
| Le Trio, `delegue-a-codex-et-gemini` | « une réponse indépendante chacun, puis la synthèse des accords et des désaccords » (`SKILL.md:65`) | recouvre en partie : le classement aveugle de sorties n'est pas un des 3 gestes ; il passe par `relire` avec une consigne de classement |
| Protocole d'essai A/B du pilot | « Tout essai A/B du pilot […] rejoue la condition de référence » (`CONTRAT-INTERFACE.md:479`), juge `scripts/verdict-essai-ab.mjs` | recouvre la mesure du gain, plus sévère que Harness² ; ne compte pas les régressions |
| Banc des défauts échappés | « Un mécanisme de relecture passe le banc avant d'être adopté » (`BOUCLE-AMELIORATION.md:24`) | recouvre l'arbitre extérieur au candidat, à seuil figé d'avance |
| Variantes de règle de la boucle L99 | variantes A, B, C et E comparées par un jury fixe (`prompt-analyzer-l99/references/boucle.md:53`) | recouvre en partie : Propose et Probe pour un seul skill, à la main, sans composition |
| `make-it-better` | « comparaison et revue à l'aveugle, et conclut par un verdict fixé d'avance » (`make-it-better/SKILL.md:6-7`) ; « Pas d'API », « Session neuve », pause à `utilization` 0,80 (`SKILL.md:58-61`) | recouvre en partie : le lanceur isolé, la garde de quota et la revue aveugle existent ; les tours sont successifs sur un livrable, pas des variantes d'un skill |
| Table des leçons du pilot | « Lue au moment du geste par oracles/hook-lecons.mjs » (`references/LECONS.json:5`), 11 leçons, portées `generique` et `produit` | recouvre en partie : la réflexion durable, sans portée par domaine ni leçon tirée d'un succès |
| Fiche d'exécution d'agent, étude 20261114d, option O2 | « Fiche d'exécution d'agent + œil critique étendu » (`output/03-etudes/…leurs lecons - 20261114d.md:206`) ; 249 fiches dans `todo/observabilite/fiches-agents.jsonl` | recouvre en partie : la capture du signal d'exécution, pas la comparaison de variantes |
| Schéma `agent.def` de `forge-agents` | « 6 champs obligatoires maximum ; optionnels : `parallel`, `skill`, `expert_refs`, `provenance`, `modele`, `effort`, `ledger` » (`forge-agents/SKILL.md:75-76`) | ne recouvre pas la taxonomie des 8 composants : aucun texte de la Factory ne les énumère ensemble |
| Lanceur des agents tiers | refus d'un « dossier sous un dépôt git » (`agent-tiers.mjs:144`), `-s read-only` pour relire | recouvre l'exécution tierce, en plus sûr : jamais de `--dangerously-*` |
| Bornes de boucle | la-boucle « Bornés (~3-5) » (`SKILL.md:43`) ; L99 « `borne` : 3 passes » (`boucle.md:39`) ; gate de coût G0 de `forge-agents` | recouvre en partie : le budget k, sans choix parallèle ou séquentiel |

Bilan : 3 existants recouvrent entièrement leur élément, 8 en partie, 1 pas du tout. Restent 3 manques réels :

- aucun geste n'exécute des variantes d'un skill sur la même tâche ni ne compose à partir de leurs écarts, sauf l'essai manuel de L99, sans composition ;
- aucune leçon ne naît d'une variante qui a gagné, ni ne se range par domaine de tâche, ni ne distingue un effet attribuable d'un effet confondu ;
- aucun texte n'énumère les composants d'un harness, ce qui laisse les audits de skill sans grille de ce qui peut varier.

L'hôte naturel d'un essai est `make-it-better`, pas `la-boucle` : il porte déjà la session neuve sans API, la garde de quota et la revue aveugle.

Un point d'accord mérite d'être noté. Harness² préfère un script ou un hook à la prose : « Prose can be stopped reading; a hook cannot » (`prompts.py:123`). La Factory dit la même chose : « une règle est câblée ou elle n'existe pas » (`references/REGLES-DE-NON-REPETITION.md`).

## 3. État de l'art daté

Six sources de moins de 24 mois, lues le 05/12/2026. Harness² s'inscrit dans une famille de méthodes qui améliorent un agent sans toucher aux poids.

- Harness², Google Research, arXiv 2610.14224, 2026-10 : https://arxiv.org/abs/2610.14224 — modifications de harness composées à partir des écarts entre exécutions, bibliothèque par domaine.
- ACE, Agentic Context Engineering, arXiv 2510.04618, 2025-10, ICLR 2026 : https://arxiv.org/abs/2510.04618 — le contexte comme « playbook » qui s'enrichit par génération, réflexion et curation ; nomme le risque d'effondrement du contexte quand un modèle le réécrit en boucle.
- GEPA, arXiv 2507.19457, 2025-07, ICLR 2026 : https://arxiv.org/abs/2507.19457 — évolution réflexive de prompts avec un front de Pareto, jusqu'à 35 fois moins d'exécutions que l'apprentissage par renforcement GRPO.
- Darwin Gödel Machine, arXiv 2505.22954, 2025-05 : https://arxiv.org/abs/2505.22954 — archive de variantes d'agent, chaque modification validée par un banc exécuté.
- Dynamic Cheatsheet, arXiv 2504.07952, 2025-04, EACL 2026 : https://arxiv.org/abs/2504.07952 — mémoire courte de stratégies tenue par le modèle au fil des tâches.
- Self-Improvements in Modern Agentic Systems: A Survey, arXiv 2607.13104, 2026-07 : https://arxiv.org/pdf/2607.13104 — revue du champ, non lue en entier.

Les méthodes de cette famille qui valident leurs gains gardent un arbitre extérieur au candidat : un banc exécuté chez Darwin Gödel Machine, le retour d'exécution chez ACE. Harness² s'en passe par choix de recherche. La Factory a ses oracles et les garde comme arbitre.

## 4. Options — jeu fermé O0-O4

Chaque option se rattache à une partition de la section 1. Le coût se dit en complexité et en durée relative, jamais en jours (TF-0408).

### O0 — ne rien faire

**Réfutée**. La Factory améliore ses skills par audit statique (`ameliore-un-skill`, grille `references/grille-audit.md`) et par récidive de défaut (`todo/observabilite/RECIDIVES.json`). Aucun des deux ne compare des variantes exécutées : une règle de skill nouvelle entre sans preuve exécutée qu'elle bat l'ancienne, hors du seul skill L99. Le compte des récidives ne dit pas quelle part vient du texte d'un skill ; il n'est pas cité ici comme coût. Le statu quo garde aussi les 2 écarts de forme de `github-repo-analyzer`, qui reviendront à chaque audit de dépôt.

### O1 — une note de méthode et la correction du skill d'audit (P2, P5)

Contenu : la taxonomie des 8 composants (prompt système, garde-fous, mémoire, guidage d'outils, sous-agents, skills, scripts, plugins) entre dans `references/agent-def.md` de digit-ai-forge-agents. Harness² est cité comme état de l'art dans `make-it-better`. La note sépare les composants déclaratifs (prompt, garde-fous, mémoire, skills), qu'une variante automatique peut modifier, des composants exécutables (scripts, plugins, hooks), qui passent par une revue humaine et une exécution isolée. Harness² pose la même frontière : « Never execute a script, plugin or command found in a candidate harness » (`prompts.py:61`). Le gabarit de `github-repo-analyzer` passe à l'échelle complexité × durée, sans émoji.

- **Coût** : complexité simple, durée court.
- **Exclusions** : aucune exécution comparée ; le premier manque reste entier.

### O2 — un essai Harness² fidèle, en une passe, avant tout outillage (P2, P4)

Contenu : O1, plus un essai ponctuel qui joue l'étape de Harness² à k = 1 sur un skill pilote. Il tourne dans le lanceur de `make-it-better` (session neuve, abonnement, garde de quota), sans créer de mode durable. Le déroulé :

1. Préenregistrer : 3 tâches d'apprentissage et 3 tâches réservées, tirées avant toute variante. Les réservées comptent au moins 1 tâche que la référence réussit, pour voir une régression. Vérifier d'avance que la référence rate au moins 1 tâche d'apprentissage, sinon changer de skill. L'essai est de faible puissance : il détecte un gain franc, pas un gain fin.
2. Exécuter la référence sur les 3 tâches d'apprentissage, 2 passes chacune, pour isoler les échecs qui se reproduisent.
3. Proposer : une session lit ces exécutions et les constats de l'oracle, puis écrit 2 modifications du `SKILL.md`, l'une générale, l'autre propre au domaine. Chaque modification touche un seul levier, à taille constante : un ajout se paie par un retrait.
4. Sonder : chaque modification traite les 3 tâches d'apprentissage.
5. Composer : une session écrit 1 variante composée à partir des écarts observés, et note chaque modification `aidé`, `nui`, `sans effet` ou `confondu`.
6. Évaluer : la référence et la composée traitent les 3 tâches réservées, 2 passes chacune. Chaque solveur reçoit l'énoncé et ses pièces dans un dossier temporaire hors dépôt, sans `CLAUDE.md` ni hooks de la Factory, sans corrigé ni verdict. Un contrôle mécanique vérifie l'absence de ces fichiers avant chaque appel, comme `assert_no_leak_paths` chez Harness² (`context.py:399`). L'oracle est joué à part, sur une copie de la sortie.
7. Mesurer la sélection aveugle : Codex et Gemini classent, par le geste `relire`, les sorties anonymisées de la référence et de la composée, référence comprise et abstention permise. Leur accord avec l'oracle est consigné. Il répond à la question propre de Harness², une sélection sans vérité terrain choisit-elle bien, et ne décide de rien.

8. Retenir : si le critère est tenu, la composée passe au registre en `candidat` avec sa leçon : déclencheur, leçon, preuve, confiance, et les verdicts par modification. Une leçon qui ne repose que sur des modifications `confondu` ne s'écrit pas.

Les sessions proposeuses tournent sans contournement de permissions. Les variantes ne modifient que la couche déclarative du skill. Skill pilote proposé : `digit-ai-pdf`, dont `oracle-formulaire-pdf.py` rend son verdict par code de sortie (`digit-ai-pdf/SKILL.md:72`). `digit-ai-page-html` est écarté : sa revue de lecture est « OBLIGATOIRE avant toute livraison » (`digit-ai-page-html/SKILL.md:1165`), ses oracles ne suffisent pas à juger.

- **Coût** : complexité moyen, durée court. 24 exécutions : 6 de référence en apprentissage, 6 de sondage, 12 d'évaluation. S'y ajoutent 3 étapes (2 propositions, 1 composition), 24 jugements d'oracle et 6 classements tiers. Plafond préenregistré : 28 exécutions, et la pause de `make-it-better` à 80 % de la fenêtre d'abonnement. Au relevé du 23/11/2026, 10 appels Codex prenaient 9 % de sa fenêtre de 5 heures.
- **Compris** : l'essai, sa mesure, le classement aveugle mesuré contre l'oracle, la note O1. **Non compris** : un mode durable, la bibliothèque par domaine, k au-delà de 1. **Conséquence** : un échec dit que ce protocole n'a rien apporté à ce skill ; il ne ferme pas la méthode, et un second skill peut être essayé.

### O3 — un mode « variantes » durable et une bibliothèque de leçons par domaine (P2, P4)

Contenu : l'essai de O2 devient un mode de `make-it-better`. Les variantes gagnantes alimentent une portée `domaine` de la table des leçons, à côté de `generique` et `produit`. Chaque leçon y est liée à une version figée du skill, porte un champ de confiance et ses verdicts par modification, et se vérifie sur des tâches ultérieures avant d'être généralisée.

- **Coût** : complexité complexe, durée long. Touche `scripts/lecons.mjs` et ses règles de validation, `hook-lecons.mjs`, l'héritage des produits.
- **Exclusions** : rien du manque n'est laissé, mais l'investissement précède toute preuve de gain avec Claude.

### O4 — faire tourner le code de Harness² (P3)

Contenu : installer le dépôt et lancer ses benchmarks JobBench et LAB dans une machine jetable.

- **Coût** : complexité complexe, durée moyen, plus une dépense d'API.
- **Exclusions** : tous les chemins réels exigent une clé d'API payante. La configuration fournie appelle des exécuteurs et des juges Gemini sur Vertex AI (`docs/SETUP.md:55-57`) ; OpenCode accepte d'autres fournisseurs, chacun par sa clé (`config.py:232-242`). Toute campagne est donc une dépense d'API, décision humaine, et la règle « aucune API tierce payante hors Claude » (`CLAUDE.md:89`) écarte la route fournie. L'améliorateur lance Claude sans permissions (`proposer.py:207`), et le chemin Codex sans bac à sable (`codex.py:166`) : le lanceur de la Factory ne construit jamais ces drapeaux. Surtout, le résultat mesurerait leurs benchmarks, pas nos skills. La démo sans clé reste un support pédagogique, sans rien prouver.

## 5. Verdict

- **Option retenue** : O2 — un essai Harness² fidèle, à k = 1, sur `digit-ai-pdf`, dans le lanceur de `make-it-better`, avec la note de méthode et la correction du skill d'audit.
- **Coût** : complexité moyen, durée court ; 24 exécutions, 3 étapes, 6 classements tiers, plafond de 28 exécutions, sur les abonnements.
- **Candidature(s) émise(s)** : 2 candidats au registre, statut `candidat`, décision humaine. Le premier porte l'essai et la note de méthode (digit-ai-forge-agents). Le second porte le gabarit de `github-repo-analyzer`, qui vit hors des forges (plugin synchronisé) : sa correction attend que le porteur dise où il le maintient.
- **Plan de revue** : le 08/01/2027, ou à la fin de l'essai s'il finit avant. Critère préenregistré, jugé sur les 3 tâches réservées :
  - gain : au moins 1 tâche ratée par la référence à ses 2 passes et réussie par la composée à ses 2 passes, au sens de `verdict-essai-ab.mjs` ;
  - non-régression : aucune tâche réussie par la référence à ses 2 passes n'est ratée par la composée ;
  - une exécution que l'oracle ne peut pas juger compte comme ratée.
  Une seule variante est évaluée, ce qui évite la comparaison multiple. Sans gain ou avec une régression, la composée n'est pas proposée, et O1 seule s'applique.
- **Test rétro** :
  - Opération → Tactique : l'essai (opération) sert la preuve qu'une variante composée bat la règle en place sans rien casser (tactique) ; la note O1 (opération) sert le partage du vocabulaire du harness (tactique).
  - Tactique → Stratégie : prouver avant d'adopter sert l'amélioration continue des skills par la mesure, la stratégie de `BOUCLE-AMELIORATION.md`.
  - Stratégie → Intention : la demande voulait l'intégration de l'audit dans la Factory et ses forges ; le verdict dit quoi intégrer (la méthode), où (digit-ai-forge-agents, `make-it-better`, le skill d'audit), et quoi refuser (le code).
  - Questions du demandeur rejouées : « analyse détaillée des éléments » tenue par les sections 1 bis et 2 (14 valeurs recomptées, 12 existants cités) ; « intégration dans la Factory et ses forges » tenue par les sections 4 et 5 ; « demande au Trio de challenger » tenue par la section 6.

## 6. Relecture à charge par le Trio

La première version de cette étude, sections 0 à 5, a été remise le 05/12/2026 à 3 relecteurs aveugles. Chacun travaillait dans un dossier jetable qui contenait l'étude, l'audit et le code du dépôt, sur la même consigne : chercher ce qui est faux, mal lu ou mal conclu, avec une citation exacte par défaut, et rendre un JSON seul. Aucun ne connaissait l'auteur ni les autres relecteurs.

| Relecteur | Lancement | Verdict global | Graves | Majeurs | Mineurs |
|---|---|---|---|---|---|
| Codex, modèle `gpt-6.2-sol` | lecture seule, 270 s | ne tient pas | 2 | 8 | 3 |
| Gemini par Antigravity, modèle `gemini-4-neon-high` | mode plan, 607 s | ne tient pas | 4 | 7 | 2 |
| Claude, agent `relecteur` | lecture seule, 339 s | ne tient pas | 2 | 5 | 10 |

Les 3 verdicts « ne tient pas » visaient la première version. Chaque défaut grave ou majeur a été recompté dans le clone ou dans la Factory avant d'être retenu ; aucun n'a été démenti par le recompte.

**Les défauts vus par les 3 relecteurs, tous corrigés.**

- L'essai retirait l'étape de composition, le cœur de Harness². Son échec aurait fermé la méthode sur un essai qui ne la jouait pas. Preuve recomptée : `README.md:27-30`. O2 joue désormais proposition, sondage et composition, et la clause de fermeture est retirée.
- Le coût appliquait la formule de Harness² à un protocole qui n'était pas le sien, et prenait k = 2 là où 1 variante générale et 1 de domaine font k = 1 (`recursion.py:379`, `ledger.py:27`). Le coût est recompté par bras : 24 exécutions, plafond de 28.
- Le critère ne comptait pas les régressions et laissait jouer le hasard d'un succès isolé. Il compte désormais la non-régression, une seule variante est évaluée, les passes sont fixées et les tâches réservées sont tirées d'avance.
- Le rôle du classement aveugle n'était pas défini face à l'oracle. Il devient une mesure : son accord avec l'oracle, référence comprise dans le lot classé.

**Les défauts vus par 2 relecteurs, corrigés.**

- O4 généralisait Vertex AI à tous les chemins (Codex, Gemini). Il dit maintenant que tous les chemins exigent une clé d'API payante (`config.py:232`).
- La sélection publiée exclut la référence et la citation `prompts.py:68` venait d'une consigne non employée (Claude, Gemini). Citation portée à `prompts.py:76-79`, exclusion dite.
- L'améliorateur lance Claude avec `--dangerously-skip-permissions` (Claude, Gemini), recompté à `proposer.py:207`, ajouté.
- L'audit omettait plus qu'il ne se trompait (Claude, Gemini). La section 1 bis parle d'omissions.
- Le décompte « 14 justes » était surévalué (Codex, Claude). Il dit 10 justes, 3 incomplètes ou à nuancer, 1 cohérente.

**Les défauts vus par un seul relecteur, recomptés puis retenus.**

- Claude : `digit-ai-page-html` déclare sa revue de lecture « OBLIGATOIRE » (`SKILL.md:1165`). Le skill pilote passe à `digit-ai-pdf`, dont l'oracle décide par code de sortie.
- Claude : `la-boucle` est une « Discipline comportementale, pas mécanisme » (`SKILL.md:22`). L'hôte passe à `make-it-better`, qui a déjà le lanceur isolé et la garde de quota.
- Codex : une option d'essai ponctuel manquait avant tout outillage. O2 est devenu cet essai ; le mode durable est passé en O3.
- Gemini : la leçon de Harness² porte une attribution par modification et une abstention `NO_ENTRY` (`prompts.py:1126-1146`), et le texte toujours chargé est plafonné (`prompts.py:146`). Les 2 gardes entrent dans O2 et O3.
- Gemini : une session neuve ne suffit pas contre la fuite de grille (`context.py:399`). O2 exige un dossier hors dépôt, sans `CLAUDE.md` ni hooks, et un contrôle mécanique avant chaque appel.
- Gemini : la note O1 ne séparait pas les composants déclaratifs des exécutables (`prompts.py:61`). La séparation y entre.
- Gemini : la réfutation de O0 citait 782 récidives sans montrer qu'elles venaient du texte d'un skill. Le chiffre n'est plus cité comme coût.
- Codex : la bibliothèque est rejouée à la reprise d'une campagne (`schedule.py:212`). Ajouté.
- Gemini : un `tag` explicite partage la bibliothèque entre campagnes (`library.py:216-217`). Ajouté.
- Codex : `SCRUB_ENV` liste 21 noms, mais `keep` réintroduit les clés du fournisseur (`config.py:225`). Nuance ajoutée.
- Claude : 4 citations inexactes de la section 2 (Trio, `make-it-better`, `agent.def`, borne de L99). Corrigées.

**Les points tranchés contre un relecteur.**

- Claude demandait de tenir les règles de l'oracle hors de vue du proposeur. Écarté : la Factory transmet ses règles jugées à qui produit, par décision (TF-2908, `delegue-a-codex-et-gemini/references/regles-jugees-concevoir.md`). Seuls les corrigés, les tâches réservées et les verdicts restent cachés.
- Gemini proposait de réserver Codex et Gemini au départage des candidats qui passent l'oracle ; Claude, d'en faire le sélecteur. Écarté au profit de la mesure d'accord : elle répond à la question propre de Harness² sans peser sur la décision.
- Gemini proposait 4 à 6 tâches par lot. Écarté pour un premier essai : 3 tâches par lot, avec 2 passes de référence, et la faiblesse de puissance est écrite dans O2.

**Les options de remplacement des 3 relecteurs convergent.** Chacun, de son côté, propose un essai à k = 1 qui garde la composition, juge sur des tâches tenues à part avec l'oracle comme porte, et compte les régressions. C'est la forme de O2 dans cette version.

Limite : la version corrigée n'a pas été relue une seconde fois par le Trio.
