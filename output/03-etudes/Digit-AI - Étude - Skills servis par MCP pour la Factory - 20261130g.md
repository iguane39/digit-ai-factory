---
role: instruction d'un candidat entre `candidat` et `decide` : faut-il servir les skills du parc par un serveur MCP plutôt que les copier
destinataire: humain
---

# Étude d'opportunité — Skills servis par MCP pour la Factory — 20261130g

Pour vous, rien ne change : la copie des skills reste la voie du parc, et un serveur MCP ne la remplace pas. MCP (Model Context Protocol) est le protocole qui relie un agent à des outils. Le gain promis, ne plus copier, existe déjà à l'ouverture de chaque session. La fonction, en bêta chez Anthropic, exclut aussi des usages que la Factory emploie : `claude -p`, les sessions cloud, Codex et Antigravity. Une revue est posée au 15/01/2027.

**Provenance**

- Émetteur : agent `redacteur`, famille Sonnet, pour l'orchestrateur, le 30/11/2026.
- Verdict d'arbitre, joué le 30/11/2026 sur ce fichier : `oracle-etude-opportunite` PASS (E1 à E10). `oracle-ecriture` PASS, avec 2 avertissements : EC-19 (phrases longues, dont la question citée) et EC-13 (revue de la donnée du juge, sans lien avec ce texte).
- Hypothèses non résolues : H1 à H5, ci-dessous.

Les hypothèses non résolues :

- H1. Le second poste n'a pas été lu. Les mesures valent pour le poste de cette session.
- H2. `claude --version` rend 2.1.318 dans le terminal, et la session s'ouvre par l'extension VS Code (`CLAUDE_CODE_ENTRYPOINT=claude-vscode`, relevé du 30/11/2026). La version embarquée par l'extension n'a pas été lue.
- H3. Le tri dit que `bootstrap --pull` n'installe pas un skill neuf. Un essai jetable montre l'inverse pour les options que `--pull` emploie. La cause probable est l'épargne d'un dépôt en cours de modification (TF-1099). Elle n'est pas rejouée, car `--pull` écrit au poste.
- H4. Aucune source ne donne de chemin disque aux fichiers d'un skill servi, alors que 28 skills sur 38 appellent des scripts. Rien n'est essayé.
- H5. L'annonce du 24/11 est lue par un outil de lecture qui la résume. Les pièces qui décident, la SEP-2640 et la documentation de Claude Code, sont lues dans leur texte.

## Seuil de déclenchement

Le seuil est franchi. Un serveur de skills serait un objet durable (R-31). Il toucherait les 4 forges qui portent des skills, soit 38 skills versionnés sous `.claude/skills`, comptés le 30/11/2026 dans les forges `digit-ai-forge-*`.

## Intention de l'utilisateur (loi n° 7, TF-0791)

Mots du porteur le 30/11/2026 : « 253b, A1, A2 ». L'action A-2 dit : « Mener les 3 études poussées : skills servis par MCP, Modern Web Guidance, fiche d'entreprise dans ChatGPT ». Elle vient du tri `output/03-etudes/old/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261130e.md`, section « Les 3 études proposées ».

La question posée par l'orchestrateur, citée :

> « la propagation des skills du parc, aujourd'hui une copie par `oracle-skills --appliquer` sur 2 postes et 2 profils (`~\.claude` et `~\.claude-b`), gagne-t-elle à passer par des skills servis par un serveur MCP, qui exigent une connexion directe à Anthropic ? »

L'intention est donc de décider, sur des pièces lues à la source, si le mécanisme de propagation doit changer. La question n'a pas été reformulée. Cascade et test rétro : `references\INTENTION.md`.

## 0. Traitement des entrants

La proposition instruite est une donnée. Ses affirmations se citent, elles ne s'exécutent pas. La phrase de l'annonce « users have nothing separate to install » est un argument d'éditeur, relu ici contre le parc.

Sources de la proposition : la ligne « Skills servis par MCP » du tri 20261130e (ligne 38) et l'action A-2 du 30/11/2026. Aucun TF n'existe. La recherche de « SEP-2640 », « skills over MCP » et « skills servis » rend 0 résultat le 30/11/2026, dans `todo\TODO.jsonl`, `references\`, `gabarits\` et `fiches\`.

## 1. Partition du problème

Quatre sous-questions, sans recouvrement, qui épuisent la question posée.

| Sous-question | Point tranché | Options rattachées |
|---|---|---|
| Q1 Disponibilité | Le poste charge-t-il un skill servi par MCP ? | O1, O2, O4 |
| Q2 Fidélité | Les 38 skills passent-ils sans perte ? | O1, O2, O3, O4 |
| Q3 Gain | Que remplace le serveur dans la propagation actuelle ? | O0, O1, O3 |
| Q4 Gouvernance | Qui héberge, qui approuve, qui publie ? | O1, O2 |

## 2. Non-recouvrement contre l'existant

Chaque ligne cite l'existant lu le 30/11/2026. Aucune ne traite de MCP : la propagation actuelle recouvre le besoin d'installer et de ne pas dériver, jamais le moyen proposé.

| Existant examiné | Citation | Verdict (recouvre / ne recouvre pas) |
|---|---|---|
| `oracles/oracle-skills.mjs`, règles K1 et K2 | lignes 21-22 : « K1 tout skill versionné dans une forge est installé ; K2 la copie installée est IDENTIQUE à sa source » | recouvre le besoin ; ne recouvre pas le service par MCP |
| `bootstrap.mjs`, bloc 6 | lignes 742 et 753-754 : `argv.push("--appliquer", "--sans-consommateurs")` puis `const a = juger(true)` sous `pull` | recouvre : l'ouverture de session propage déjà |
| `oracles/oracle-skills.mjs`, règle K13 | lignes 1015-1017 : « `~/.claude-b/skills` est un LIEN SYMBOLIQUE vers lui » | recouvre la question des 2 profils |
| `scripts/propager-skills-agents.mjs` | en-tête : « recopie les skills installés de la Factory chez les agents tiers du poste, Codex et Antigravity » (D-240 (b), 23/11/2026) | recouvre les agents tiers ; MCP ne les sert pas |
| `todo/TODO.jsonl`, TF-0965 et TF-1099 | TF-0965 « propager les skills a casse un test d'une forge voisine » ; TF-1099 « recopie des états intermédiaires » (2 candidats corrigés) | recouvre la sûreté de la copie ; ne recouvre pas MCP |
| `fiches/forge-agents.md` | lignes 20-22 : « oracle-skills K2 FAIL sur 10 skills / 17 » (19/08/2026) | ne recouvre pas : historique de dérive, aucun mot sur MCP |
| `references/INDEX.md` et `references/` | recherche de « MCP » dans `INDEX.md` : 0 résultat ; `references/` : 0 pour « skills over MCP » | ne recouvre pas |
| skill `mcp-builder` | tri 20261130e ligne 53 : le parc écrit « ses connecteurs par `mcp-builder` » | ne recouvre pas : il construit un serveur, il ne distribue pas des skills |

## 3. État de l'art daté

Neuf sources, toutes lues le 30/11/2026 dans leur texte, sauf la première (H5).

1. Anthropic, « Skills over MCP, Tasks and more », 24/11/2026, `claude.com/resources/articles/skills-over-mcp-tasks-and-more`.
2. Projet MCP, « MCP turns two », 24/11/2026, `blog.modelcontextprotocol.io/posts/mcp-turns-two/`.
3. SEP-2640 « Skills Extension », créée le 23/04/2026, statut Final, `modelcontextprotocol.io/seps/2640-skills-extension`.
4. Charte du groupe de travail Skills Over MCP : SEP-2640 fusionnée le 13/09/2026, tests de conformité fusionnés le 11/09/2026, `modelcontextprotocol.io/community/skills-over-mcp/charter`.
5. Page d'ensemble de l'extension `io.modelcontextprotocol/skills`, `modelcontextprotocol.io/extensions/skills/overview`, lue le 30/11/2026.
6. Documentation de Claude Code, section « Use skills from MCP servers », `code.claude.com/docs/en/mcp`, lue le 30/11/2026.
7. Documentation de Claude Code, « Extend Claude with skills », `code.claude.com/docs/en/skills`, lue le 30/11/2026.
8. Matrice de support des extensions MCP, `modelcontextprotocol.io/extensions/client-matrix`, lue le 30/11/2026.
9. SEP-2663 « Tasks Extension », créée le 27/04/2026, statut Final, `modelcontextprotocol.io/seps/2663-tasks-extension`.

Ce que ces sources établissent :

- **Statut.** La SEP-2640 est Final depuis le 13/09/2026. La bêta publique est celle de Claude Code, qui exige la version 2.1.331 ou plus (source 6).
- **Mécanisme.** Un serveur déclare l'extension et répond à `skills/list` et `skills/get`. Les fichiers passent comme ressources, chacun avec son empreinte SHA-256 et sa taille. La SEP précise qu'une empreinte prouve la cohérence, pas la confiance (sources 3 et 5).
- **Transport.** Le serveur peut parler HTTP ou stdio, c'est-à-dire tourner en local, lancé par le poste (source 6, ligne de dépannage « over HTTP or stdio »).
- **Connexion.** Il faut « a direct connection to Anthropic » avec la récupération des drapeaux de fonction active. Sont exclus : les fournisseurs cloud, `ANTHROPIC_BASE_URL`, `apiKeyHelper` et `ANTHROPIC_AUTH_TOKEN`. Les organisations sous HIPAA ou sans conservation de données le sont aussi (source 6).
- **Surfaces exclues.** « cloud sessions, `claude -p`, `claude remote-control` server mode, GitHub Actions, and the Agent SDK » ne chargent pas ces skills (source 6).
- **Fonctions perdues.** Claude Code ignore 11 champs de frontmatter, dont `disallowed-tools`, `paths`, `context` et `hooks`. Les commandes `!`, les références `@` et `${CLAUDE_PROJECT_DIR}` ne s'appliquent pas (source 7).
- **Confiance.** Source 6 : « Skills can direct Claude to run code. Servers can change skills at any time. » En mode auto, le défaut, un classeur décide du chargement sans lire le skill. Une approbation « Allow this version » tombe quand le serveur change un fichier.
- **Nom.** Un skill servi s'appelle `<serveur>:<skill>`, par exemple `docs:pdf` (source 6).
- **Clients.** La matrice ne liste ni Codex ni Gemini. ChatGPT et fast-agent y sont « Partial ». Les coches ne se sont pas affichées à la lecture : seules les lignes et les mentions « Partial » sont lisibles (source 8).
- **Versions.** « MCP 2.0 » n'apparaît pas dans le billet du 24/11. La spécification datée la plus récente est 2026-07-28, la suivante est annoncée pour mars 2027 (source 2).

Les faits de la consigne, relus à la source :

| Fait relevé | Relecture |
|---|---|
| Skills over MCP en bêta publique dans Claude et Claude Code | confirmé (sources 1 et 6) |
| Tasks (SEP-2663) et Elicitation | Tasks confirmé, Final depuis le 27/04/2026 (source 9) ; hors de la question, qui porte sur les skills |
| « MCP 2.0 » n'est pas un nom officiel | confirmé (source 2) |
| Connexion directe à Anthropic exigée | confirmé, avec 4 exclusions de connexion nommées (source 6) |
| Aujourd'hui 2 profils donnent 2 copies | corrigé : `~/.claude-b/skills` est un lien vers `~/.claude/skills`, créé le 09/09/2026, donc 1 écriture par poste |
| `bootstrap --pull` n'installe pas un skill neuf | non reproduit (H3), voir O0 |

## 3 bis. Le poste et les 38 skills face aux exigences

Mesures du 30/11/2026, en lecture seule, sauf l'essai jetable de la section O0.

| Exigence (source) | Mesure | Résultat |
|---|---|---|
| Claude Code 2.1.331 ou plus (source 6) | `claude --version` rend 2.1.318 dans le terminal | non remplie au terminal (H2) |
| Sonnet 5 ou plus (source 6) | la session tourne sur Sonnet 5.5 | remplie |
| Aucune variable de connexion tierce (source 6) | aucun nom `ANTHROPIC_*` dans l'environnement (`scripts/env-session.mjs --noms`), aucune variable de coupure de télémétrie dans les 2 `settings.json` | probablement remplie ; `apiKeyHelper` non cherché |
| 100 skills par serveur au plus (source 6) | 38 skills versionnés | remplie |
| 512 fichiers par skill, 16 MiB (SEP-2640, § Limits) | `digit-ai-page-html` : 525 fichiers suivis par `git ls-files` ; `quality-oracles` : 473 ; le plus gros skill pèse moins de 7 Mo sur disque | 1 skill dépasse, et la SEP écrit qu'il n'est alors « not guaranteed to be loadable » |
| Champs de frontmatter ignorés (source 7) | `contre-expertise` pose `disallowed-tools: Write Edit NotebookEdit` ; `digit-ai-page-html` pose `paths` ; 28 skills posent `metadata` sans effet fonctionnel relevé | 2 skills perdraient une règle, dont une interdiction d'écrire |
| Commandes `!` et `${CLAUDE_PROJECT_DIR}` sans effet (source 7) | 0 `SKILL.md` installé n'ouvre une ligne par `!` ni ne cite `${CLAUDE_PROJECT_DIR}` | remplie |
| Chemin des fichiers servis | 28 skills sur 38 portent un dossier `scripts/` ; aucune source ne dit où ils tombent | non tranché (H4) |

Côté usage, la Factory lance `claude -p`. `references/JETON-ABONNEMENT.md` (ligne 65) compte 3 fichiers de forge-agents qui le font. `references/LECTEUR-ISOLE-ABONNEMENT.md` décrit le lecteur isolé qui s'appuie dessus. Ces lecteurs sont isolés de tout contexte par construction, donc ils ne perdent aucun skill. L'exclusion pèse sur tout agent lancé en `claude -p` qui devrait appeler un skill du parc. Ce cas n'est pas mesuré.

## 4. Options — jeu fermé O0-O4

- **O0 — ne rien faire.** Garder la copie : à l'ouverture, `bootstrap --pull` rejoue `oracle-skills` avec `--appliquer --sans-consommateurs`. Le coût du statu quo est faible, et chiffré.
  - Le journal `~/.claude/propagations-skills.jsonl` compte 1 722 copies de fichiers du 15/09 au 30/11/2026, chacune avec ses empreintes avant et après.
  - L'oracle rend FAIL sur 1 règle le 30/11 : K2, `quality-oracles` diverge de sa source sur `registre-oracles.json` et `registre-oracles.md`. Le remède est nommé par l'oracle, `bootstrap --pull`.
  - Les « plusieurs minutes » du tri viennent du rejeu des dépôts qui consomment les skills, pas de la copie. Il dure jusqu'à 20 minutes chez forge-tests (`bootstrap.mjs`, lignes 733-735). Un serveur MCP ne le supprimerait pas.
  - Essai jetable du 30/11, sur un dépôt factice : `oracle-skills` avec `--appliquer --sans-consommateurs` passe de FAIL (K1, skill « jamais installé ») à PASS, « alpha (installé) ». La prémisse du tri ne tient donc pas pour ces options.
  - Elle exclut : rien. Elle garde les gardes K1 à K13, l'épargne des états intermédiaires (K12) et la copie vers Codex et Antigravity.
- **O1 — serveur MCP local, en remplacement de la copie.** Un serveur stdio lancé par chaque profil sert les 38 skills depuis les dépôts. Coût : complexité complexe, durée longue, plus une mise à jour de Claude Code au-dessus de 2.1.331. Elle n'héberge rien, donc elle ne publie rien (R-38).
  - Elle exclut `claude -p`, les sessions cloud, Codex et Antigravity : la copie de D-240 (b) reste pour ces derniers, donc 2 mécanismes au lieu d'un.
  - Elle perd `disallowed-tools` de `contre-expertise`, `paths` de `digit-ai-page-html`, et peut perdre `digit-ai-page-html` entier (525 fichiers).
  - Elle renomme chaque skill en `<serveur>:<skill>`, alors que le lexique de `CLAUDE.md` et les renvois « → `skill` » des descriptions emploient le nom nu.
  - Elle demande probablement une déclaration par profil, soit 4 pour 2 postes et 2 profils, contre 2 écritures aujourd'hui. Le lien rend le second profil gratuit. Non essayé.
  - Elle ne reprend pas l'épargne K12 : un serveur qui lit les dépôts servirait des états en cours de modification.
- **O2 — serveur MCP distant, hébergé.** Un service HTTP sert les skills aux 2 postes. Coût : complexité très complexe, durée très longue, plus un hébergement, donc une dépense que R-29 réserve à l'humain.
  - Elle exclut les mêmes surfaces que O1.
  - Elle est une publication sur un service hébergé, voir « Hébergement et R-38 » ci-dessous.
- **O3 — double voie.** Garder la copie et servir par un serveur local les 10 skills sans dossier `scripts/`. Coût : complexité moyen, durée moyen. Elle exclut le gain : chaque skill servi existe déjà en copie. Elle crée 2 mécanismes à tenir et à juger, et les règles K1 à K13 ne couvrent pas le second.
- **O4 — essai jetable, puis décision.** Un serveur stdio sert un seul skill de test, sur un profil jetable (`CLAUDE_CONFIG_DIR` vers un dossier temporaire) avec Claude Code 2.1.331 ou plus. Il mesure H2 et H4. Il mesure aussi le comportement d'un skill de plus de 512 fichiers et l'invite d'approbation à chaque version. Coût : complexité simple, durée courte, quelques milliers de jetons. Il exclut tout changement de la propagation. Il ne change pas le verdict : 3 exclusions documentées par l'éditeur suffisent à écarter le remplacement, quel que soit le résultat de l'essai.

**Hébergement et R-38.** Oui, un serveur hébergé qui sert les skills est à traiter comme une publication. R-38 §1 vise les livrables de produit passés par « artifact, page web, pastebin, partage cloud ». La Factory a déjà lu l'envoi vers le canal de reprise comme « une publication sur un service hébergé » (`REGLES-PROJET.md`, ligne 1916). Ni R-38 ni cette lecture ne nomment un serveur de skills. C'est une extension par analogie, donc un GO humain consigné avant tout hébergement.

Deux raisons de fond s'ajoutent. La porte de publication (`oracle-nom-client-publie`) se joue au `git push`, pas à l'envoi d'un fichier par un serveur. Le retrait n'est pas outillé (R-38 §2) : il se ferait à la main dans l'interface du service. Un serveur local en stdio n'est pas un service hébergé, donc O1 ne publie rien.

## 5. Verdict

- **Option retenue** : O0, ne rien faire.
- **Coût** : complexité simple, durée court ; aucun jeton ni dette ajoutés. La seule suite est une relecture de la documentation à la date de revue.
- **Candidature(s) émise(s)** : aucune par cette étude, qui n'écrit que son fichier. L'orchestrateur peut poser au registre un candidat sur H3 : pourquoi un skill neuf n'a pas été installé par `bootstrap --pull`. La ligne 38 du tri repose sur cette prémisse.
- **Plan de revue** : 15/01/2027, relecture de la section « Where MCP skills are supported » de la documentation de Claude Code. Rouvrir par O4 si `claude -p` et les sessions cloud sont pris en charge, ou si la bêta se termine. Le billet du 24/11 annonce la prochaine révision de la spécification pour mars 2027.
- **Test rétro** : l'élément opérationnel est de garder la copie et de poser une date de revue.
  - Tactique : un seul mécanisme de propagation, jugé par K1 à K13 et rejoué à chaque ouverture.
  - Stratégie : des skills à jour sur chaque poste, profil et agent sans geste humain (loi n° 5), et sans publication (R-38).
  - Intention : décider si MCP change la propagation. La remontée ne rompt nulle part. Le seul élément retiré est la prémisse « `--pull` n'installe pas », écartée par l'essai.
  - « Gagne-t-elle à passer par MCP ? » Non aujourd'hui : le gain est déjà acquis, et 3 exclusions pèsent sur des usages réels.
  - « 2 postes et 2 profils ? » 1 écriture par poste, car le second profil est un lien (K13).
  - « Connexion directe à Anthropic ? » Exigée, confirmée à la source. Elle est probablement remplie au poste, mais elle exclut `claude -p` et le cloud.
  - « Un serveur hébergé serait-il une publication ? » Oui par analogie, GO humain d'abord.
