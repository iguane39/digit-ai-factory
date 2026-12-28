---
role: les fonctions officielles de Claude Code qui font travailler plusieurs agents ou sessions à la fois, avec leur statut, leur limite, leur source et leur date de lecture, et la décision du pilot sur chacune
sources_de_verite: [pages de documentation de Claude Code relues le 2026-12-23 (code.claude.com/docs/en/ : sub-agents, agents, agent-view, agent-teams, workflows, claude-code-on-the-web, routines, claude-projects, worktrees, cross-session-messaging, remote-control, channels, scheduled-tasks, desktop-scheduled-tasks), output/03-etudes/20261019-etude-opportunite-sessions-paralleles-paliers-autonomie.md (étude 20261019f, section 3 « État de l'art daté » : première lecture des pages, le 2026-10-19), scripts/relever-flotte.mjs (indicateur de simultanéité, TF-1928), gabarits/AGENT-CAMPAGNE.md (contrat de campagne)]
verifie_le: 2026-12-23
revue_prevue: 2027-01-12
---

# Fonctions officielles de parallélisme de Claude Code

Ce que change ce document pour vous : la Factory sait désormais mesurer combien de sous-agents tournent
ensemble dans une session, et elle garde ici, datées, les fonctions officielles qui permettraient d'aller
plus loin. **Projects n'est pas adopté.** Une donnée de plateforme se périme sans avertir (loi transverse n° 4) :
chaque ligne porte sa date de lecture, et la revue est fixée au 2027-01-12.

Provenance : les pages de documentation ci-dessous ont été relues le 2026-12-23 par la revue ACT-04 (TF-3335). La première
lecture date du 2026-10-19 (étude 20261019f). Une page de documentation n'a pas de date de publication : la date est celle de la lecture.
Les valeurs du 2026-10-19 qui ont changé sont rappelées entre parenthèses.

## Les fonctions

Le tableau donne, pour chaque fonction officielle, son statut, ses limites et la page où elles se lisent.

| Fonction | Statut au 2026-12-23 | Limites relevées | Source (page lue le 2026-12-23) |
|---|---|---|---|
| Sous-agents | disponible | Simultanés par session : 64 si la machine a plus de 4 Go de mémoire, 32 sinon, dès la version 2.1.349. Réglable par `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`. Le 19/10, la limite était de 20 par défaut. La page n'écrit plus ce chiffre ni la valeur d'avant 2.1.349, non relue : le poste est en 2.1.337. Les agents de workflow et les équipiers ne comptent pas. Imbrication : 3 niveaux sous la conversation principale, réglable par `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`. Isolation `worktree` dans la définition d'un agent, la copie partant de la branche par défaut et non du `HEAD` de la session | `https://code.claude.com/docs/en/sub-agents` |
| Vue des agents | aperçu de recherche (19/10 : aperçu) | Ouverte par `claude agents`, sur des sessions locales. Aucun plafond de sessions n'est écrit. Chaque session envoyée passe dans un worktree à elle sous `.claude/worktrees/` avant d'écrire, sauf si `worktree.bgIsolation` vaut `none`. Chaque session consomme le quota de l'abonnement. `disableAgentView` la désactive. Le 19/10, la page citée était `agents`, devenue la page de comparaison « Run agents in parallel » | `https://code.claude.com/docs/en/agent-view` |
| Équipes d'agents | expérimental, désactivé par défaut (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`) | Conseil de la documentation : 3 à 5 équipiers, sans limite dure. Après une sortie et une reprise, les équipiers en cours restent arrêtés et le chef doit en lancer d'autres. Équipes activées, un sous-agent nommé par Claude part comme équipier. Aucune équipe en mode `-p` | `https://code.claude.com/docs/en/agent-teams` |
| Workflows dynamiques | disponible, tous les plans payants (sur Pro, à activer dans `/config`) | 16 agents à la fois par défaut, moins si la machine a moins de processeurs. Réglable de 1 à 256 par `CLAUDE_CODE_WORKFLOW_MAX_CONCURRENT_AGENTS`, dès 2.1.269. 1 000 appels `agent()` par exécution et 4 096 éléments par `parallel()` ou `pipeline()`. Aucune question posée en cours de route. Les règles d'accord de la session s'appliquent aux agents. La confirmation de lancement dépend du mode : aucune en `-p` ni en contournement des accords | `https://code.claude.com/docs/en/workflows` |
| Sessions cloud | disponible : Pro, Max, Ultra, Team, et Enterprise avec un siège qui inclut Claude Code | Clonage GitHub, ou envoi d'un dépôt local par `claude --cloud`. Environnement hébergé par Anthropic ou auto-hébergé. Limites de débit partagées avec tout l'usage de Claude. Depuis Windows natif, toute modification non commitée d'un fichier suivi part telle quelle, `.env` compris. macOS, Linux et WSL écartent ces fichiers | `https://code.claude.com/docs/en/claude-code-on-the-web` |
| Tâches planifiées cloud (19/10 : routines) | aperçu de recherche, plans Pro, Max, Ultra, Team et Enterprise | Le nom « routines » reste dans l'adresse `/routines` et dans la commande `/routines`. Déclencheurs planifié, API ou GitHub. Exécution en mode auto : un classifieur décide, et une demande d'accord attend après des blocages répétés (19/10 : sans demande d'accord). Branches `claude/`. 100 exécutions planifiées par heure et par compte. Un cron plus fréquent qu'une fois par heure est refusé | `https://code.claude.com/docs/en/routines` |
| Tâches planifiées locales (absentes de la lecture du 19/10) | disponibles | Desktop : tourne sur la machine, application ouverte et ordinateur éveillé, intervalle minimal d'une heure dans les formulaires. Au réveil, un seul rattrapage des exécutions manquées des 7 derniers jours. `/loop` : liée à la session. Une tâche récurrente expire après 30 jours dès la version 2.1.330, 7 jours avant | `https://code.claude.com/docs/en/desktop-scheduled-tasks` et `https://code.claude.com/docs/en/scheduled-tasks` |
| Messagerie entre sessions (absente de la lecture du 19/10) | disponible, active sans réglage | Claude Code 2.1.224 ou plus sur macOS et Linux, 2.1.234 ou plus sur Windows natif. Un message livré compte comme une invite tapée. Il ne vaut jamais accord : la session qui le reçoit applique ses propres règles | `https://code.claude.com/docs/en/cross-session-messaging` |
| Projects | bêta publique, plans Pro, Max, Ultra, Team et Enterprise (19/10 : Pro et Max, ni Team ni Enterprise) | Absente du CLI, de VS Code et de JetBrains ; présente sur claude.ai/code, l'application de bureau et l'application mobile. Le plafond de « 200 nouveaux fils par jour » du 19/10 n'est pas dans le texte de la page le 2026-12-23 : elle ne chiffre aucun plafond et laisse l'utilisateur en fixer un. Chaque fil est une session cloud, ou une session locale par Remote Control. Début de bêta (TBreak, 2026-09-18, source secondaire) non relu le 2026-12-23 | `https://code.claude.com/docs/en/claude-projects` |

## Décision du pilot

**Projects : non adopté.** Décideur : l'humain, par sa réponse « 41a » du 19/10/2026 (D-48 (a)), consignée au registre
`todo\TODO.jsonl` sous TF-1928 (événement `maj`, statut `decide`, 2026-10-19), qui a retenu l'option O1 de l'étude. Trois obstacles se cumulent.
Projects manque au CLI et à VS Code, où la Factory travaille. Ses fils clonent des dépôts GitHub, alors que la
Factory lit l'état du poste : transcriptions, registre, skills installés. Et son nombre de fils n'est pas plafonné,
quand la Factory borne ses boucles à 5 cycles. Un fil local par Remote Control n'a pas été essayé : il exige Claude Code 2.1.302 ou plus (19/10 : 2.1.280, lu le 2026-12-23 sur `claude-projects`).

Aucun essai de workflow, de routine ni de Projects n'est lancé. Les gates ne bougent pas : GO humain pour le push
du pilot et pour la production, G-2, 5 cycles au plus, dépenses humaines (`gabarits\AGENT-CAMPAGNE.md`,
`REGLES-PROJET.md` R-29 et R-38).

## Faits relus le 2026-12-23 qui touchent la décision

La revue ne change aucune décision. Un fait relu touche pourtant celle sur Projects, et c'est au porteur de la rouvrir ou non.

- **Plans.** La mention « ni Team ni Enterprise » du tableau du 2026-10-19 n'est plus vraie : `claude-projects` annonce la bêta
  publique sur Pro, Max, Ultra, Team et Enterprise. La clause de reprise « arrivée aux plans Team » (section suivante) est donc remplie à la lettre.
- **Obstacles.** Les deux premiers tiennent encore : Projects reste absente du CLI, de VS Code et de JetBrains, et ses fils cloud clonent GitHub.
  Le troisième, un nombre de fils non plafonné, tient aussi : la page ne chiffre aucun plafond et laisse l'utilisateur en fixer un dans la conversation.

## Conditions de reprise

Un essai ne se décide que si les conditions écrites d'avance tiennent à la revue du 2027-01-12, ou plus tôt si
la documentation de Projects annonce son arrivée aux plans Team ou au CLI. Au 2026-12-23, les plans Team sont annoncés (section précédente) et le CLI reste absent.

1. L'indicateur de pic se lit au relevé de flotte : `node scripts\relever-flotte.mjs --depuis <date>` écrit une ligne
   « simultanéité de sous-agents » (fait par TF-1928).
2. La part des appels vers un agent nommé a atteint 90 % (critère du relevé de flotte).
3. L'isolation par `worktree` est posée pour les agents qui écrivent dans un même dépôt.
4. Aucun commit croisé entre sessions n'est consigné sur la période (précédent : `3f47dcfc`, le 22/09/2026).

Si les conditions 1 à 4 tiennent, un essai de workflow dynamique en local se décide. Un essai de Projects sur une
forge se décide si le compte donne accès à la fonction.

## Mesure de départ

Relevé du 2026-10-19 par `node scripts\relever-flotte.mjs --depuis 2026-09-19` (version 1.2.0, 59 dossiers de projets) :
56 sessions ont lancé des sous-agents, 20 d'entre elles en ont eu 5 ou plus à la fois, 4 en ont eu 10 ou plus, et le pic
maximal est de 14, contre 20 permis par défaut le 19/10 (limite relue le 2026-12-23 : voir le tableau). L'étude 20261019f avait mesuré le même pic de 14 par un script jetable.
La part des appels vers un agent nommé était de 18 % sur ce relevé, pour 90 % visés. L'unité est le sous-agent d'une
session, pas la session parallèle : le 22/09/2026, 15 sessions étaient vivantes sur le poste, dont 4 sur le pilot.
Cette mesure du poste n'est pas rejouée le 2026-12-23 : la revue porte sur les pages de documentation.

## L'isolation `worktree` est refusée depuis une racine de session en minuscule (TF-2443)

Ce que cela change pour vous : une session ouverte sur `c:\dev\…` ne peut pas lancer un agent avec `isolation: "worktree"`.
Ouvrez-la sur `C:\dev\…`, ou lancez l'agent sans isolation sur un arbre créé par `git worktree add`.

Rejoué le 12/11/2026 par `claude -p` (Claude Code 2.1.322, Windows), dans un dépôt jetable, avec le même appel d'agent :

| Racine de la session | Résultat |
|---|---|
| `c:\tmp\…` (lettre de lecteur en minuscule) | refus : « Refusing to use c:\tmp\…\.claude\worktrees\agent-… as an isolation worktree: git resolves its working tree to C:/tmp/… » ; une copie vide reste verrouillée dans `git worktree list` |
| `C:\tmp\…` (majuscule) | l'agent démarre et répond |

Localisation : le refus ne vit dans aucun hook ni outil du parc. `git grep` sur les fichiers suivis du pilot et des 13 forges
(hors `input`, `output`, `todo`, `decisions`) ne trouve ni le message « Refusing to use » ni un réglage `isolation: worktree` ailleurs que dans `.gitignore`.
Le message et la comparaison sont dans le binaire du harnais (`claude.exe`) : il compare le chemin de l'arbre d'isolation à ce que
git rend (`git rev-parse --show-toplevel` rend toujours `C:/…`), avec une égalité qui distingue la casse. Le parc ne corrige donc
pas la comparaison ; il la contourne. Les noms de fonctions du binaire sont minifiés et propres à la version lue : ils ne sont pas cités.

Ce que le parc fait, à son niveau :

- la racine canonique est celle dont la lettre de lecteur est en majuscule : les sessions qui lancent des agents isolés s'ouvrent sur elle ;
- `oracles\hook-flotte.mjs` (PreToolUse sur l'outil Agent) avertit, avant le refus, quand un appel demande `isolation: "worktree"`
  depuis un `cwd` ou un `CLAUDE_PROJECT_DIR` en minuscule, et nomme la racine canonique (recette `oracles\hook-flotte.test.mjs`,
  avec le remède joué : la même racine en majuscule ne reçoit rien) ;
- l'alternative sans l'isolation du harnais est un arbre créé par `git worktree add`, comme le fait la campagne du 12/11/2026 ;
  le refus ne le concerne pas.

Non jugé : une isolation posée dans la définition d'un agent (`isolation: worktree` en tête de son `.md`), que l'entrée du hook ne
porte pas ; les autres clients que l'extension VS Code ; un correctif du harnais, qui reste à signaler à l'éditeur.

Relu le 2026-12-23 sur `https://code.claude.com/docs/en/worktrees` : la page décrit le refus « Refusing to use <path> as an isolation worktree »
(section « Claude Code refuses to use a worktree ») pour un dossier dont les métadonnées git mènent au dépôt principal. Elle ne cite ni la casse
de la lettre de lecteur ni Windows comme cause. Le test du 12/11/2026 n'est pas rejoué : il date de la version 2.1.322 et le poste est en 2.1.337.
Le refus pour une racine en minuscule n'est donc ni confirmé ni infirmé à cette version.

## Mode de permission du poste (décision D-346 (c) du 2026-12-28)

Les 2 profils du poste tournent en plein accès : `"defaultMode": "bypassPermissions"`, lu le 2026-12-28 dans
`~\.claude\settings.json` (ligne 8) et `~\.claude-b\settings.json` (ligne 95). Aucune commande n'attend d'accord et aucun second
modèle ne la juge ; les seuls contrôles avant un geste sont les hooks du dépôt.

Le porteur a choisi de garder ce réglage le 2026-12-28, réponse « 346c » : l'essai du mode auto sur un profil pendant 7 jours,
proposé par l'étude `output\03-etudes\Digit-AI - Étude - Habitudes du créateur de Claude Code et reprise de Projects - 20261228c.md`
(option O2), n'a pas lieu. Le plein accès est donc un écart décidé, pas un oubli. Aucune session ne change ce réglage sans une
décision nouvelle du porteur.

Non mesuré : le nombre de blocages à tort et de campagnes interrompues qu'aurait coûté le mode auto, et son effet sur le quota.

## Non vérifié

- L'échelle à quatre paliers de la vidéo n° 87 n'a aucune source officielle ; elle ne sert pas de critère.
- L'accès de votre compte à Projects, et le plan, ne se lisent pas depuis ce poste.
- Un `agent()` de workflow peut-il viser un agent nommé de `.claude\agents` : non vérifié le 2026-12-23. La page `workflows` parle d'un « agent type » partagé entre agents pour le cache, sans dire comment il se règle.
- La valeur de la limite de sous-agents avant la version 2.1.349 : non relue le 2026-12-23, la page ne l'écrit plus.
- Le plafond de 200 fils par jour de Projects : non retrouvé dans le texte de la page le 2026-12-23.
- Les pages `plugin-evals` (tests de plugins) et `channels` (événements poussés dans une session ouverte, aperçu de recherche) sont lues le 2026-12-23 ; elles ne portent pas sur le parallélisme et n'entrent pas au tableau.
- Le pic de simultanéité peut être surestimé : un sous-agent en attente compte comme actif.
