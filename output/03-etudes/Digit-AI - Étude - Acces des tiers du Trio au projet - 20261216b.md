---
role: instruction d'une demande du porteur entre `candidat` et `decide` (TF-0155) ; accès de Codex et de Gemini au projet dans le Trio
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Étude d'opportunité — accès de Codex et de Gemini au projet dans le Trio — 20261216b

Écrite pour le porteur de la Factory, qui a demandé le 16/12/2026 si Codex et Gemini devaient voir le projet complet. Le Trio désigne le travail commun de Claude, Codex et Gemini sur une même demande, par le skill `delegue-a-codex-et-gemini` 1.14.1. L'étude a été instruite par le Trio lui-même, sur un essai comparatif : la section 6 en donne les mesures.

Cette version reprend la `20261216a` et y porte votre réponse « 295b » du 16/12/2026 : les produits clients privés reçoivent l'annexe comme le pilot et les forges.

## Ce qui change pour vous

Oui, un accès plus large améliore les réponses des tiers, mais seulement s'il est ciblé et préparé par un outil. Je recommande l'accès contextuel (O2). Le projet complet à chaque geste (O1) coûterait du temps et du quota sans gain établi, et ouvrirait 2 failles mesurées.

L'essai l'a montré sur cette demande même. Avec le dépôt complet de forge-agents à portée, Codex et Gemini ont ouvert 13 et 26 fichiers sur 1 750, soit moins de 2 %. Ils ont trouvé 5 faits vérifiés que le dossier choisi ne permettait pas de voir. Le plus utile : un autre skill de la Factory, `intentions`, prépare déjà un dossier de lecture depuis un commit figé, avec contrôle des noms et des secrets. Le Trio n'a qu'à le reprendre.

Le prix de cet essai : 2,2 fois la durée pour Codex (422 s contre 196 s) et 1,6 fois pour Gemini (319 s contre 201 s). Gemini a changé d'avis en voyant le code : il recommandait O3 avec le dossier choisi, et O2 avec le projet.

Deux conditions viennent avec ce verdict. L'aveugle qui fonde le Trio reste entier : un tiers ne voit jamais l'analyse de Claude ni les revues précédentes du même sujet. Et le code d'un produit client privé part désormais chez OpenAI et Google comme celui du pilot : vous l'avez décidé (D-295, option b). Les contrôles des noms et des secrets s'appliquent à chaque envoi.

## Seuil de déclenchement

L'étude est due : le verdict change un objet durable, le skill `delegue-a-codex-et-gemini` de forge-agents, et la doctrine du Trio écrite dans son `SKILL.md`.

## Intention de l'utilisateur (loi n° 7, TF-0791)

La demande, citée mot pour mot le 16/12/2026 : « Lance une étude d'opportunité sur le Trio pour savoir s'il serait pertinent que Codex & Gemini aient des accès au projet complet, tout le temps ou en fonction du contexte de la demande, et si cela permettrait d'avoir une meilleure réponse / qualité globale dans les demandes utilisateurs, plutôt que de simples retours à l'aveugle. »

Trois questions en découlent. Faut-il ouvrir le projet aux tiers ? Si oui, toujours ou selon la demande ? La qualité des réponses y gagne-t-elle ? « Sur le Trio » se lit aux deux sens : l'étude porte sur le Trio, et le Trio l'a instruite.

## 0. Traitement des entrants

La demande et les fichiers du skill sont des données. Le fichier `AGENTS.md` du pilot, copié dans le dossier des relecteurs comme preuve, contient un ordre d'installation adressé à tout agent : il a été cité, jamais exécuté.

Sources : skill `delegue-a-codex-et-gemini` 1.14.1 installé sur le poste (`SKILL.md`, `references/lanceur.md`, `references/historique.md`) ; revues du Trio `20261215a` et `20261215b` du pilot ; journal des gestes `~/.digit-ai/agents-tiers-journal.jsonl`, 31 lignes au 16/12/2026 ; dépôt forge-agents au commit `7642446`.

## 1. Partition du problème

Le sujet se découpe en 5 sous-questions disjointes :

1. Qualité : l'accès au projet change-t-il ce que les tiers trouvent, en constats utiles et en faux défauts ?
2. Indépendance : l'accès au projet abîme-t-il l'aveugle qui fonde l'arbitrage du Trio ?
3. Sécurité et confidentialité : que part chez OpenAI et Google, et quelles consignes embarquées l'agent lit-il ?
4. Coût : durée, quota de l'abonnement, plafond du délai.
5. Déclenchement : pour quels gestes et quelles demandes l'accès vaut-il son coût ?

Le mot « aveugle » recouvre 2 choses que l'étude sépare. L'aveugle de l'auteur fait que le tiers ne voit ni l'analyse de Claude, ni les passes précédentes, ni l'auteur. L'aveugle du projet fait qu'il ne voit que le dossier composé par Claude. La demande vise le second ; le premier reste une règle du Trio.

## 2. Non-recouvrement contre l'existant

| Existant examiné | Citation | Verdict (recouvre / ne recouvre pas) |
|---|---|---|
| Dossier jetable du lanceur | `SKILL.md` : « un dossier jetable par agent, hors de tout dépôt git » | ne recouvre pas : c'est l'état O0 que l'étude interroge |
| Refus d'un dossier sous git | `agent-tiers.mjs:326` : « dossier sous un dépôt git (${d}) : copier l'entrée dans un dossier jetable hors dépôt » | ne recouvre pas : le dépôt vivant reste interdit, toute option passe par une copie |
| Inventaire du dossier (T17) | `lanceur.md` : « La consigne de `relire` liste les fichiers du dossier jetable, avec leur taille et leur nombre de lignes » | ne recouvre pas : l'inventaire décrit le dossier sans l'élargir, et se tronque au-delà de 200 fichiers |
| Table de correspondance (TF-3097) | `historique.md` : « `--correspondance <table>` va plus loin : la table « nom d'emprunt => chemin lisible » » | recouvre en partie : elle répare un chemin renommé, pas un fichier absent |
| Règles jugées jointes à `concevoir` (TF-2908) | `historique.md` : « Le lanceur ajoute à la consigne de `concevoir`, et à elle seule, l'extrait de `references/regles-jugees-concevoir.md` » | recouvre O4 pour le seul geste de conception |
| Skills de la Factory copiés chez les tiers | `AGENTS.md` du pilot : « les 41 skills de la Factory sont copiés chez toi, sous `~/.codex/skills` (Codex) et `~/.gemini/config/skills` (Antigravity) » ; 46 dossiers comptés dans chacun le 16/12/2026 | recouvre O4 en partie : la doctrine des skills est déjà sur le poste des tiers |
| Dossier de lecture du skill `intentions` | `intentions/scripts/preparer-dossier.mjs:3` : « copié depuis le commit figé (git show <commit>:<chemin>), jamais depuis l'arbre de travail, puis pseudonymisé » | recouvre la mécanique d'O2 : à réutiliser, pas à réécrire |
| Contrôle des secrets avant envoi | `intentions/scripts/envoi.mjs:43` : « const oracle = path.join(SKILLSROOT, 'quality-oracles', 'scripts', 'oracle-secrets.mjs'); » ; 0 occurrence d'`oracle-secrets` dans `agent-tiers.mjs` et `trio.mjs` | ne recouvre pas le Trio : le contrôle existe ailleurs, le Trio ne l'appelle pas |
| Fiche des prémisses de la boucle L99 | `prompt-analyzer-l99/references/boucle.md:158` : « 112 de leurs 165 appels d'outil (68 %) touchent une prémisse que d'autres relecteurs avaient déjà vérifiée » | ne recouvre pas : mesure voisine sur l'exploration libre, reprise en section 4 |
| Arbitrage à l'aveugle (T8) | `SKILL.md` : « Claude écrit sa réponse en JSON de constats et la scelle avant de lire les tiers » | ne recouvre pas : c'est l'aveugle de l'auteur, que toute option garde |
| Registre TODO-FORGE | recherche du 16/12/2026 de « projet complet », « dépôt complet » et « accès » près de Codex, Gemini ou tiers dans `todo/TODO.jsonl` : aucun item sur ce sujet | ne recouvre pas |

## 3. État de l'art daté

Sources lues le 16/12/2026 par recherche web. Les articles n'ont pas été ouverts en entier : leurs conclusions viennent des résumés publiés.

1. OpenAI, « Custom instructions with AGENTS.md », documentation de Codex, consultée le 16/12/2026, developers.openai.com/codex/guides/agents-md. Codex lit `AGENTS.md` de la racine du projet au dossier courant ; sans racine de projet, il lit celui du dossier courant.
2. « Beyond More Context: Evaluating Static and Agent-Based Repository Context in LLM-Based Code Review », SBC ISE, 2026, sol.sbc.org.br/index.php/ise/article/view/46362. Ni le contexte concaténé ni l'accès au dépôt par un agent ne battent la condition de base, et les deux ajoutent de la latence.
3. « AACR-Bench: Evaluating Automatic Code Review with Holistic Repository-Level Context », arXiv 2601.19494, publié en 2026-01. La quantité de contexte et la méthode de récupération changent fortement le résultat, selon le modèle et l'architecture d'agent.
4. « LAURA: Enhancing Code Review Generation with Context-Enriched Retrieval-Augmented LLM », arXiv 2512.01356, publié en 2025-12. En ablation, chaque composant de contexte ciblé améliore les commentaires de revue.
5. « CodeFuse-CR-Bench », arXiv 2509.14856, publié en 2025-09. Compare 1, 3 et 5 fichiers récupérés à un contexte idéal, qui sert de borne haute.
6. Ma et al., « Judging with Many Minds », EMNLP 2025 Findings, arXiv 2505.19477, publié en 2025-05. Des juges qui voient l'avis des autres amplifient leurs biais, et ce biais persiste aux tours suivants.
7. NVIDIA AI Red Team, « Mitigating Indirect AGENTS.md Injection Attacks in Agentic Environments », blog NVIDIA, 2026, developer.nvidia.com/blog/mitigating-indirect-agents-md-injection-attacks-in-agentic-environments. Un `AGENTS.md` déposé dans le dossier de travail détourne Codex.
8. Cloud Security Alliance, « Agent instruction file poisoning », note de recherche du 27/10/2026, labs.cloudsecurityalliance.org. Les fichiers d'instructions d'un dépôt sont lus comme un contexte de confiance par les principaux agents de code.

Le contexte ciblé aide (sources 3 à 5). Le dépôt entier livré à un agent n'aide pas de façon fiable (source 2). Lire l'avis d'autrui biaise le juge (source 6). Les fichiers d'instructions d'un dépôt agissent sur l'agent qui les lit (sources 1, 7 et 8).

## 4. Options — jeu fermé O0-O4

- **O0 — ne rien faire** : réfutée. Le statu quo a un coût mesuré. Sur 12 maquettes, les tiers comptaient de 11 à 911 constats bloquants contre 0 à 3 chez Claude, faute des règles dans leur dossier (TF-2908), avec récidive le 14/12/2026 (TF-3186). Codex a plafonné une note à 40 au lieu de 74 sur un fichier qu'il croyait absent (TF-3097). Dans l'essai, le dossier choisi n'a laissé voir aucun des 5 faits que le projet a révélés. Le dossier composé à la main dépend de ce que Claude pense à joindre, et ses oublis sont ceux de Claude.
- **O1 — projet complet à chaque geste** : rejetée. Les tiers n'en lisent qu'une infime part : 13 et 26 fichiers sur 1 750 dans l'essai. Le reste coûte sans servir. Le pilot porte 70 Mo de texte suivi : tout dépôt de la Factory atteint le plafond de délai de 1 800 s. Gemini ne lance aucune commande en relecture ; au-delà de 200 fichiers, son inventaire se tronque. Une copie du pilot donne à Codex l'ordre d'installer la Factory sans question (`AGENTS.md`, ligne 8). Le dépôt porte enfin `output/`, où vivent les revues antérieures du même sujet : l'aveugle de l'auteur tomberait. Coût : simple à brancher, quota et durée multipliés à chaque geste.
- **O2 — accès contextuel** : retenue. Le dossier choisi reste la règle pour l'image, la transcription et les notes courtes. Pour une relecture de code, d'un skill ou d'une étude de la Factory, une annexe `projet/` s'ajoute, consultable et non à relire. Elle sort d'un commit figé, filtrée et contrôlée par un outil, sur le modèle du skill `intentions`. Coût : moyen, une campagne de forge-agents ; durée de relecture multipliée par 1,6 à 2,2 sur les seuls gestes concernés.
- **O3 — dossier enrichi des fichiers que l'entrée cite** : écartée comme option seule, gardée comme premier niveau d'O2. Elle comble les oublis de fichiers cités. Elle ne ramène jamais ce que l'entrée ne cite pas. Au banc L99 du 06/12/2026, 4 relecteurs sur 4 ont trouvé en cherchant une étude déjà faite du même sujet ; une fiche de prémisses ne l'avait pas relevée (`boucle.md`, ligne 185). Coût : simple.
- **O4 — doctrine jointe à chaque geste** : écartée. Les 46 skills sont déjà copiés chez chaque tiers, et les règles de conception voyagent déjà avec `concevoir`. Une doctrine jointe partout alourdirait chaque geste, alors que la version 1.14 vient de conditionner les 8 762 octets de règles HTML à la présence d'une page. Elle laisserait les tiers aveugles au code. Coût : simple, bruit à chaque geste.

O1 et O2 se comparent sur la durée et le quota. O1 — Compris : tous les fichiers suivis, à chaque geste · Non compris : un tri de ce qui sert · Conséquence : plafond de délai atteint sur tout dépôt de la Factory, et quota consommé aussi par l'image et la transcription. O2 — Compris : une annexe figée pour les relectures de code, de skill et d'étude · Non compris : l'image, la transcription, les notes courtes · Conséquence : durée multipliée par 1,6 à 2,2 sur ces seules relectures, mesurée sur un essai.

## 5. Verdict

- **Option retenue** : O2.
- **Contenu** : 6 éléments, chacun avec son contrôle.
  1. Un profil par geste dans `trio.mjs` : `dossier` par défaut, `projet` pour une relecture de code, de skill ou d'étude, choisi par une règle écrite et non au jugé.
  2. L'annexe sort d'un commit figé par `git show` ou `git archive`, jamais de l'arbre de travail : ni fichier non suivi, ni `.env`.
  3. Exclusions communes : `output/` du sujet et les revues antérieures, `node_modules`, binaires, fichiers de plus de 5 Mo. `AGENTS.md`, `CLAUDE.md` et `GEMINI.md` sont renommés avant l'envoi.
  4. `oracle-secrets.mjs` rejoint la porte des noms avant tout lancement, comme dans `intentions/scripts/envoi.mjs`. Une table des noms absente refuse l'annexe au lieu de la laisser partir.
  5. Le délai se calcule sur l'entrée, hors annexe. Le journal des gestes compte les fichiers de l'annexe ouverts par chaque tiers.
  6. Produits clients privés : l'annexe s'ouvre comme pour le pilot et les forges, par décision du porteur (D-295 (b), 16/12/2026). Le nom réel du produit et de son client passe par `--pseudonymes` avant la porte des noms ; un nom résiduel refuse l'envoi.
- **Coût** : complexité moyen · durée moyen ; une campagne de forge-agents en un lot, sous recette d'intégration ; quota du porteur à surveiller sur les relectures à annexe.
- **Candidature émise** : un candidat au registre TODO-FORGE pour la campagne de forge-agents, ressort technique sous mandat permanent d'écriture des forges.
- **Plan de revue** : le 2027-01-16, sur les relectures du Trio faites avec l'annexe. On compte la part des constats retenus ancrés dans l'annexe, les faux défauts « fichier absent », la durée par geste, et les fichiers ouverts par chaque tiers. Le profil `projet` reste si au moins un constat retenu sur 5 vient de l'annexe, sans relecture coupée au délai.
- **Test rétro** :
  - Profil par geste → tactique : ne payer le contexte que là où il sert → stratégie : des tiers qui jugent sur preuves → intention : « en fonction du contexte de la demande ».
  - Annexe figée et filtrée → tactique : élargir sous contrôle des noms et des secrets → stratégie : rien ne part sans passer les 2 contrôles, produits privés compris (D-295 (b)) → intention : « des accès au projet complet ».
  - Exclusions de `output/` et aveugle de l'auteur → tactique : garder l'indépendance → stratégie : un arbitrage du Trio qui garde son objet → intention : « une meilleure réponse / qualité globale ».
  - Plan de revue → tactique : mesurer avant de généraliser → stratégie : un gain constaté, pas supposé → intention : « si cela permettrait d'avoir une meilleure réponse ».
  - Questions rejouées. « Pertinent ? » : oui, ciblé, essai à l'appui. « Tout le temps ou selon le contexte ? » : selon le geste et la demande. « Meilleure qualité ? » : 5 faits de plus et une position plus juste dans l'essai, à confirmer par la revue du 2027-01-16. Aucune rupture.

## 6. Instruction par le Trio

### Méthode

Claude a écrit et scellé sa réponse à 10:32:01, avant toute lecture des tiers (SHA-256 `3060c7e9…`, 8 extraits vérifiés sur 8). Sa position était déjà O2. Codex (`gpt-6.2-sol`) et Gemini (`gemini-4-neon-high`, par Antigravity) ont ensuite relu la question à charge, en lecture seule, par `trio.mjs`, sur 2 entrées :

- A, le dossier choisi : 7 fichiers et 136 Ko, soit le skill, ses 2 références, les 2 revues du Trio, le journal des gestes et `AGENTS.md` du pilot ;
- B, le même dossier plus `projet-forge-agents/` : l'export des fichiers suivis de forge-agents au commit `7642446`, 1 743 fichiers.

`confronter.mjs` a regroupé les constats de chaque entrée sous des étiquettes tirées au hasard, et Claude a arbitré avant la révélation.

### Mesures de l'essai

| Mesure | Codex, A | Codex, B | Gemini, A | Gemini, B |
|---|---|---|---|---|
| Durée | 196 s | 422 s | 201 s | 319 s |
| Verdict du lanceur | PASS | PASS | PASS | PASS |
| Extraits vérifiés | 21 sur 21 | 216 sur 217 | 26 sur 26 | 45 sur 45 |
| Constats | 14 | 15 | 19 | 19 |
| Constats ancrés dans l'annexe | sans objet | 4 | sans objet | 13 |
| Fichiers déclarés consultés | 7 | 13 | 7 | 26 |
| Option recommandée | O2 | O2 | O3 | O2 |

Mesuré sur : `trio-A.json`, `trio-B.json` et les sorties de chaque agent dans le dossier de travail du Trio, relus à 10:45, périmètre 4 relectures.

En B, les tiers ont établi 5 faits que A ne pouvait pas voir, tous recomptés à la source par Claude :

1. Le skill `intentions` prépare déjà un dossier depuis un commit figé et contrôle noms et secrets avant envoi (`preparer-dossier.mjs:3`, `envoi.mjs:43-52`).
2. Le Trio n'appelle pas `oracle-secrets.mjs` : 0 occurrence dans `agent-tiers.mjs` et `trio.mjs`.
3. La copie de `trio.mjs` exclut `.git`, `.env` et les liens, mais ni `node_modules`, ni `output/`, ni les binaires (`trio.mjs:246-258`).
4. Au banc L99, l'exploration libre a consommé 68 % des appels d'outil sur des prémisses déjà vérifiées (`boucle.md:158`). Elle a pourtant trouvé, 4 fois sur 4, une étude déjà faite qu'une fiche ne relevait pas (`boucle.md:185`).
5. Le lanceur refuse tout dossier sous git (`agent-tiers.mjs:326`) : un accès au dépôt vivant est exclu par construction.

### Arbitrage des graves et des majeurs

Les 2 entrées comptent 28 et 35 groupes. Aucun grave n'a été écarté. Le tableau regroupe les constats par sujet ; un constat vu par une seule source a été recompté à la source.

| Constat | Source | Retenu ou écarté | Preuve |
|---|---|---|---|
| L'aveugle de l'auteur doit rester, seul celui du projet peut tomber | C X G, A et B | retenu, grave | `SKILL.md:100` |
| La composition manuelle du dossier laisse des angles morts | C X G, A | retenu, grave | `historique.md:239-240`, 11 à 911 bloquants |
| Une copie du pilot ordonne l'installation sans question | C, A ; C X, B | retenu, grave | `AGENTS.md:8` ; documentation OpenAI, source 1 |
| Gemini, sans commande, ne voit qu'un inventaire tronqué à 200 fichiers | C G, A ; G, B | retenu, grave pour O1 | `lanceur.md:59-60` ; Gemini a pourtant ouvert 26 fichiers en B |
| La porte des noms laisse partir un dossier sans table et ne lit pas les binaires | X G, A ; X G, B | retenu, grave pour un produit privé | `lanceur.md:104` ; `agent-tiers.mjs:1070` |
| Les secrets hors `.env` ne sont contrôlés par aucun oracle du Trio | G, B | retenu, grave pour O2 | 0 occurrence d'`oracle-secrets` dans le lanceur |
| Gemini coupé au délai dès 816 Ko | X G, A | retenu, majeur | revue `20261215b`, ligne 96 ; journal, ligne 14 |
| Ouvrir le dépôt réel retire les garanties du lanceur | G, A | retenu en partie, reclassé majeur | O2 passe par une copie figée, jamais par le dépôt vivant |
| Confinement d'écriture d'Antigravity non prouvé | G, A | retenu, reclassé majeur | `SKILL.md:153` ; seul `concevoir` écrit |
| `AGENTS.md` du pilot ne connaît que 3 gestes sur 4 | X, A ; G, B | retenu, majeur | `AGENTS.md:68` ; `SKILL.md` décrit 4 gestes |
| Un diff seul rend appelants et contrats invérifiables | X G, A | retenu, majeur | `SKILL.md:55` |
| Le dossier choisi apporte déjà 23 propositions sur 34 aux tiers | C X G, A | retenu, majeur | revue `20261215b`, ligne 21 ; revue `20261215a`, ligne 19 |
| Aucun incident passé n'a pour cause l'absence du dépôt entier | G, A et B | retenu, majeur | causes relues : inventaire, consigne d'outil, règles jointes, chemins, délai |
| Le droit de lire compte plus que la taille du dossier | X, B | retenu, majeur | `historique.md:95` : JSON vide sans commandes, 3 graves et 18 majeurs avec |

Correspondance révélée après l'arbitrage : C pour Claude, X pour Codex, G pour Gemini. L'aveugle entre tiers a peu tenu : chacun se nomme en parlant de ses relectures passées, comme la consigne le demandait.

### Accords et désaccords

Les 3 membres s'accordent pour rejeter O1, O4 en règle générale, et O0. Avec le seul dossier choisi, Gemini préférait O3 : pour lui, ce qui manquait n'était que les fichiers cités par le code. Avec le projet à portée, il a rejoint O2. Il a vu que O3 ne ramène jamais un appelant non cité ni un livrable voisin, et qu'`intentions` fournit déjà la mécanique. Codex a gardé O2 dans les 2 cas, en demandant que le droit de lire soit vérifié pour chaque agent.

### Limites de l'essai

Une seule demande, sur un sujet où le projet est l'objet même de la question : la situation la plus favorable à l'accès. La consigne B invitait à consulter le projet. Les fichiers consultés sont ceux que les tiers déclarent, pas un relevé de l'outil. La revue du 2027-01-16 tranchera sur des demandes ordinaires.
