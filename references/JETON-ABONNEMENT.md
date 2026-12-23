---
role: la fiche datée du jeton d'abonnement `claude setup-token` pour les tâches sans écran (commande, variable, priorité des identifiants, limites, réserves contractuelles), consignée sans être adoptée
sources_de_verite: [les neuf sources d'Anthropic listées en fin de fiche, relues le 2026-12-23 (code.claude.com/docs/en/ : authentication, legal-and-compliance, headless, github-actions, routines, costs ; anthropic.com/legal : consumer-terms, commercial-terms ; support.claude.com : article 11145838) et les pages scheduled-tasks et desktop-scheduled-tasks, output/03-etudes/20261019-etude-opportunite-jeton-abonnement-taches-sans-ecran.md (étude 20261019b, option O2 retenue par la décision D-48 (a) du 19/10/2026 ; section 3 « État de l'art daté » : première lecture des neuf sources, le 2026-10-19), oracles/oracle-depense-voie-par-defaut.mjs (R-34), REGLES-PROJET.md R-29 et R-34 et R-38]
verifie_le: 2026-12-23
revue_prevue: 2027-01-23
---

# Jeton d'abonnement `claude setup-token` : consigné, pas adopté

Ce que change ce document pour vous : la Factory n'a aucune tâche sans écran qui appelle un modèle, donc aucun
jeton n'est créé et aucune dépense n'est engagée. La fiche garde, datés, les faits qui coûteraient un aller-retour
le jour où une telle tâche apparaîtrait, et le critère qui rouvre la question. Elle découle de la décision humaine
D-48 (a) du 19/10/2026 (candidat TF-1921). Une règle de plateforme se périme sans avertir (loi transverse n° 4) :
chaque fait porte sa source, et la revue est fixée au 2027-01-23.

Provenance : les neuf sources ci-dessous ont été relues le 2026-12-23 par la revue ACT-04 (TF-3335). La première lecture date du
2026-10-19 (étude 20261019b). Les mesures du poste de la section « État de la Factory » ont été rejouées le 2026-12-23, sans appel de modèle.
Une page de documentation n'a pas de date de publication : la date est celle de la lecture. Ce n'est pas un avis juridique.
Les valeurs du 2026-10-19 qui ont changé sont rappelées entre parenthèses.

## Ce qui est établi

- **La commande et la variable.** `claude setup-token` génère « a one-year OAuth token » pour les pipelines d'intégration
  continue, les scripts et les environnements sans connexion par navigateur. Il n'est enregistré nulle part : on le copie
  dans la variable `CLAUDE_CODE_OAUTH_TOKEN`. Il exige un plan Pro, Max, Ultra, Team ou Enterprise (19/10 : sans Ultra).
  Il ne peut ni ouvrir de session Remote Control ni lire les connecteurs de claude.ai. Les serveurs MCP configurés en local restent utilisables.
  La formule « can only make model requests » du 19/10 n'est plus sur la page (source 1, relue le 2026-12-23).
- **La priorité des identifiants.** Le jeton passe au 5e rang, après `ANTHROPIC_API_KEY` au 3e. La liste compte 7 rangs
  le 2026-12-23, dont `apiKeyHelper` au 4e et les profils Anthropic au 6e. En mode non interactif
  (`claude -p`), la clé d'API est toujours employée quand elle est présente (source 1). Si `ANTHROPIC_API_KEY` est posée,
  Claude Code l'emploie à la place de l'abonnement, et la facturation passe à l'usage (sources 1 et 8, relues le 2026-12-23).
- **Le mode `--bare`.** Il ne lit ni la connexion claude.ai, ni la connexion Console, ni `CLAUDE_CODE_OAUTH_TOKEN`.
  Il exige `ANTHROPIC_API_KEY` ou un `apiKeyHelper` (19/10 : une clé d'API). La documentation le recommande pour les appels
  scriptés et annonce toujours qu'il deviendra le défaut de `-p` dans une version future (source 5, relue le 2026-12-23).
  Le jour de ce changement, tout `claude -p` qui tourne sur la connexion du poste demandera une clé d'API. Pour isoler un lecteur de tout contexte sans clé,
  la commande et sa recette sont à `references\LECTEUR-ISOLE-ABONNEMENT.md` (TF-2553).
- **Le quota.** L'usage d'un jeton est inclus dans l'abonnement. Il consomme des limites partagées entre Claude et Claude Code : session de 5 heures et hebdomadaire
  pour Pro et Max, hebdomadaire pour Ultra, dont les comptes vérifiés n'ont pas la limite de 5 heures (19/10 : Ultra non cité).
  Le dépassement peut basculer sur des crédits d'usage mesurés, si le compte les a activés. Sources 8 et 9, relues le 2026-12-23 ; l'article d'aide affiche « Updated today », sans date.
- **Les routines.** Leur nom est devenu « tâches planifiées cloud, anciennement routines ». Elles s'exécutent chez Anthropic, en aperçu de recherche, et consomment l'abonnement comme une session
  interactive. Elles exigent des dépôts GitHub clonés chez Anthropic, ou l'environnement auto-hébergé de l'organisation : c'est une exécution hébergée, soumise à R-38 (source 7, relue le 2026-12-23).
  Deux voies planifiées tournent sur le poste, à la différence des tâches cloud : les tâches planifiées de Desktop, qui exigent l'application ouverte et l'ordinateur éveillé,
  et `/loop`, liée à la session. Leurs pages, `desktop-scheduled-tasks` et `scheduled-tasks`, sont lues le 2026-12-23 et absentes de la lecture du 19/10.
- **Le partage d'un secret.** Pour un secret partagé entre dépôts, la documentation de GitHub Actions conseille une clé d'API,
  car le jeton est lié à l'abonnement de la personne qui l'a créé. Supprimer un secret ne révoque pas l'identifiant qu'il contenait (source 6, relue le 2026-12-23 : inchangé).

## Les trois réserves contractuelles

Elles tiennent à l'offre, pas au jeton. Aucune n'est tranchée ici. Relues le 2026-12-23, les sources 2 et 3 portent les clauses citées ci-dessous, et la source 3 garde sa date d'effet du 2025-10-08.
La source 4 garde la sienne, le 2025-06-17 ; son texte n'est pas relu en entier. Seul le plan Ultra s'ajoute aux plans cités.

1. Les Conditions grand public (Free, Pro, Max, Ultra ; 19/10 : sans Ultra, source 2) interdisent l'accès par des moyens automatisés, « bot, script, or otherwise »,
   sauf par une clé d'API ou « where we otherwise explicitly permit it » ; la documentation du jeton le présente comme une voie
   prévue pour les scripts, ce qui plaide pour la permission explicite, mais cette lecture est la nôtre, non celle d'Anthropic (sources 1 et 3).
2. Les mêmes Conditions disent : « You agree that you will not use our Services for any commercial or business purposes ».
   Le compte Max du poste est personnel : un travail professionnel peut tomber sous cette clause (source 3). La question existe
   déjà pour chaque `claude -p` du poste, le jeton ne la change pas.
3. Les limites des plans Pro, Max et Ultra (19/10 : sans Ultra) supposent un usage « ordinary, individual », et Anthropic ne permet pas de faire passer l'usage
   d'un client par vos identifiants (source 2). La voie contractuellement nette pour un usage d'entreprise est un plan Team ou
   Enterprise, sous Conditions commerciales (source 4) : c'est une dépense, donc votre décision (R-29).

## État de la Factory : relevés du 2026-10-19 et du 2026-12-23

Le tableau donne ce qui a été mesuré sur le poste, sans appel de modèle et sans création de jeton. Le paragraphe qui le suit dit ce que la règle R-34 en tire.

| Mesure | Commande | Résultat au 2026-10-19 | Résultat au 2026-12-23 |
|---|---|---|---|
| Version de la CLI | `claude --version` | 2.1.299 | 2.1.337 |
| La commande existe | `claude setup-token --help` | « Set up a long-lived authentication token (requires Claude subscription) » | même texte |
| Authentification du poste | `claude auth status` | `loggedIn: true`, `authMethod: claude.ai`, `apiProvider: firstParty`, `subscriptionType: max` (identifiants du compte non reproduits) | mêmes 4 valeurs |
| Clés ou jetons posés | variables `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, `CLAUDE_CODE_OAUTH_TOKEN`, lues par `node scripts\env-session.mjs --presente` | 0 sur 3 définie dans l'environnement du shell | 0 sur 3 (3 réponses « non ») |
| R-34 sur le parc | `node oracles\oracle-depense-voie-par-defaut.mjs` | PASS, 186 fichiers lus, 0 porteur d'un appel payant | FAIL, 332 fichiers lus, 5 porteurs ; DP1 échoue sur 2 appels, DP2 passe |
| Fichiers qui lancent `claude -p` dans digit-ai-forge-agents | recherche du motif `claude` suivi de `-p` ou `--print` | 3 : `oracle-agent-evals.mjs`, `oracle-judge.mjs`, `oracle-lecture-tiers.mjs` | 4 : `oracle-agent-evals.mjs`, `oracle-judge.mjs`, `appel_modele_sous_verrou.py`, `extraire.mjs` ; le motif exact du 19/10 n'est pas consigné, les deux comptes ne se comparent pas |

Les mesures décrivent ce poste et ce profil, pas les autres postes ni le profil `~\.claude-b`.

**R-34 est tenue par absence, pas par contrôle.** Le motif `RE_APPEL_PAYANT` de `oracles\oracle-depense-voie-par-defaut.mjs`
(ligne 56 au 2026-12-23, ligne 54 au 19/10) voit `ANTHROPIC_API_KEY` mais ne voit ni `CLAUDE_CODE_OAUTH_TOKEN` ni le lancement de `claude -p` : une clé d'API
qui entrerait dans l'environnement ferait facturer à l'usage chaque `claude -p`, sans que l'oracle le signale. Le jeton ne
l'assouplirait pas : un abonnement n'est pas une API payante au sens de `CLAUDE.md`. Élargir le motif demande une décision de
conception préalable, que l'étude pose sans la prendre : `oracle-judge.mjs` ligne 144 (19/10 : 142) deviendrait un appel « au niveau module »
et ferait échouer DP1, alors qu'il s'invoque à la main. Ce chantier n'est pas ouvert ici.

## Le jeton n'est pas adopté

Décideur : l'humain, par sa réponse « 41a » du 19/10/2026 (D-48 (a)), consignée au registre `todo\TODO.jsonl` sous TF-1921
(événement `maj`, statut `decide`, date de décision 2026-10-19). Il a retenu l'option O2 de l'étude : consigner sans adopter.

Aucune tâche sans écran n'appelle un modèle ; le jeton serait créé pour rien. Aucun jeton n'est créé, aucun secret n'est
placé, aucun oracle n'est modifié.

## Faits relus le 2026-12-23 qui touchent la décision

La revue ne change aucune décision. Deux faits touchent celle de ne pas adopter le jeton, et c'est au porteur de dire s'il la rouvre.

- **R-34 ne rend plus PASS.** Le relevé du 2026-12-23 rend FAIL : DP1 compte 2 appels à un modèle payant atteignables sans option,
  `agent-tiers.mjs:289` et `recette-lancement.mjs:42`, dans `digit-ai-forge-agents\.claude\skills\delegue-a-codex-et-gemini\scripts\`.
  Le 19/10, le relevé rendait PASS sur 186 fichiers. `agent-tiers.mjs` est entré au dépôt le 2026-11-23 (`git log` de `digit-ai-forge-agents`, mesuré le 2026-12-23).
  La cause du FAIL n'est pas instruite ici.
- **Le compte de tâches planifiées n'est pas remesuré.** Le critère ci-dessous compte « 0 sans écran » ; ce compte date du 19/10 et n'est pas rejoué le 2026-12-23.
  La documentation décrit maintenant 3 voies planifiées (cloud, Desktop, `/loop`), là où le 19/10 seules les routines étaient lues.

## Critère de réouverture

La revue est fixée au 2027-01-23, ou à la première tâche sans écran qui appelle un modèle si elle arrive plus tôt.

- Le nombre de circuits hébergés ou de tâches planifiées qui portent un secret ou un `claude -p` (le 19/10 : 0 sans écran ; non remesuré le 2026-12-23) :
  au moins 1 rouvre l'adoption du jeton (option O1) ou le passage par les routines (O4), instruites sur la mesure de cette tâche.
- Les sources 1, 2 et 3 se relisent à la revue, pour y repérer un changement de conditions (Conditions grand public
  en vigueur le 2025-10-08, Conditions commerciales le 2025-06-17). Relues le 2026-12-23 : aucun changement de date d'effet.
- L'élargissement de R-34 à la CLI et au jeton (option O3) se rouvre avec le premier cas réel, après la décision de conception ci-dessus.

## Non résolu

- Le type de compte : le compte Max du poste est personnel. La levée de la réserve 2 passe par une confirmation d'Anthropic
  ou par un plan Team (dépense, R-29).
- Les crédits d'usage payants du compte sont-ils activés ? Lisible dans `/usage`, pas hors ligne ; non relevé le 2026-12-23.
- Des routines existent-elles déjà sur votre compte ? La liste (`/schedule list`) appelle un modèle ; elle n'a pas été jouée.
- Le profil `~\.claude-b` et les autres postes n'ont pas été mesurés.
- Le texte entier de la source 4 (Conditions commerciales) : non relu le 2026-12-23, seule sa date d'effet l'est.

## Les neuf sources (lues le 2026-10-19 par l'étude 20261019b, relues le 2026-12-23)

1. Claude Code, « Authentication » : `code.claude.com/docs/en/authentication`
2. Claude Code, « Legal and compliance » : `code.claude.com/docs/en/legal-and-compliance`
3. Anthropic, « Consumer Terms of Service », en vigueur le 2025-10-08 : `anthropic.com/legal/consumer-terms`
4. Anthropic, « Commercial Terms of Service », en vigueur le 2025-06-17 : `anthropic.com/legal/commercial-terms`
5. Claude Code, « Run Claude Code programmatically » : `code.claude.com/docs/en/headless`
6. Claude Code, « GitHub Actions » : `code.claude.com/docs/en/github-actions`
7. Claude Code, « Automate work with scheduled tasks » (19/10 : « Routines ») : `code.claude.com/docs/en/routines`
8. Centre d'aide Claude, article « Using Claude Code with your Pro or Max plan » (titre du 19/10, non relu le 2026-12-23 ; le texte couvre aussi le plan Ultra) : `support.claude.com/en/articles/11145838-using-claude-code-with-your-pro-or-max-plan`
9. Claude Code, « Manage costs effectively » : `code.claude.com/docs/en/costs`

Pages relues le 2026-12-23 en plus des neuf sources : `code.claude.com/docs/en/scheduled-tasks` et `code.claude.com/docs/en/desktop-scheduled-tasks` (tâches planifiées locales), `code.claude.com/docs/en/channels` (événements poussés dans une session ouverte, aperçu de recherche ; hors du sujet de la fiche).
