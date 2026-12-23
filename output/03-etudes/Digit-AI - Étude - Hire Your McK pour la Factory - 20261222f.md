---
role: instruction du candidat « Hire Your McK » (favoris TikTok du 22/12/2026), entre `candidat` et `decide` (TF-0155, gabarit 2.0.0) ; réponse à la question posée par le porteur le 22/12/2026
destinataire: humain
emetteur: agent `redacteur` (famille sonnet), sur consigne de l'orchestrateur du 22/12/2026
arbitre: oracle-etude-opportunite 2.0.0 PASS (E1 à E8 et E11 à E15 PASS, 0 avertissement) ; oracle-ecriture 1.2.0 PASS (avertissements : EC-19 phrases de plus de 25 mots, EC-13 revue des listes de la donnée en retard) ; jugés le 22/12/2026 sur le fichier remis
hypotheses_non_resolues: (1) l'usage, le critère de succès et la forme du livrable sont déduits, non confirmés par le porteur ; (2) le test du lecteur, joué par un agent `relecteur`, a échoué à la première passe ; ses 5 défauts sont corrigés par la session appelante, et le test n'a pas été rejoué ; (3) aucun script du dépôt tiers n'a été exécuté, donc sa qualité de rendu n'est pas mesurée ; (4) la recherche d'incident dans le registre se fait par motifs de mots, elle n'établit pas l'absence d'incident
---

# Étude d'opportunité — Hire Your McK pour la Factory — 20261222f

## La réponse et sa recommandation

- Hire Your McK tient 3 choses que ni `digit-ai-pptx` ni le run de conseil ne tiennent. Un classeur Excel trace chaque nombre jusqu'à sa source, une feuille par diapositive. Un contrôle exécuté juge les titres, les nombres et les sources. Une pastille avertit quand une donnée manque.
- Des 3 gestes de la question, un seul se verse en entier : le classeur de sources par diapositive. Le titre qui porte la conclusion se verse en partie, par une borne écrite de 25 mots : `digit-ai-propale` le prescrit déjà sans contrôle, `digit-ai-pptx` le nomme sans le prescrire. Les 3 points de contrôle existent déjà sous d'autres formes et ne se versent pas.
- Hors des 3 gestes, 2 écarts restent chez nous. Les graphiques natifs éditables entrent par une règle écrite de O1. La réouverture des sources web est écartée.
- `references/RUN-CONSEIL.md` ne change pas. Ses livrables sont du Markdown et une page HTML, et la règle LC2 y exige déjà une source par montant et par pourcentage. Une propale éventuelle passe par `digit-ai-propale`, donc par le skill que O2 complète.
- Recommandation : O2, écrire notre propre classeur dans la source du skill, sans recopier de code. Coût : complexité moyenne, durée moyenne.
- Réserve : aucun incident de chiffre sans source dans une présentation remise n'a été trouvé au registre. Le besoin repose sur un écart de contrôle, pas sur un dommage constaté.

## Seuil de déclenchement (à vérifier AVANT d'écrire)

Le seuil est franchi par son premier critère. O2 et O3 créent un objet durable : un script de skill et une règle d'oracle (R-31). Un oracle est un contrôle exécuté qui rend un verdict. Les 2 autres critères ne sont pas atteints : l'objet touche la seule forge-agents, et le gain n'est pas noté faute de mesure. Source : le tri `output/03-etudes/old/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261222d.md`, ligne « Hire Your McK » du tableau (l.49) et section « L'étude proposée » (l.59-61).

## Capture de la demande

Les 4 pièces ci-dessous disent ce que le porteur attend de l'étude. Une pièce qu'il n'a pas écrite est marquée « déduite ».

| Pièce | Question | Dans les mots du demandeur, ou « déduite » |
|---|---|---|
| Usage | Qui agit avec le résultat, pour faire quoi juste après, avec quels outils et quel savoir-faire ? | Déduite : le porteur, consultant, décide s'il fait évoluer `digit-ai-pptx` ou `references/RUN-CONSEIL.md`, et par quel geste, sans relire le dépôt tiers. |
| Critère de succès | À quoi verra-t-il que c'est bon ? | Déduite : pour chacun des 3 gestes, un verdict « se verse » ou « ne se verse pas » avec sa preuve citée. Contre-exemple : une étude qui renvoie au dépôt pour savoir ce qu'il prescrit. |
| Forme du livrable | Que reçoit-il ? | Déduite : des options comparées O0 à O4 avec une recommandation, au gabarit `gabarits/ETUDE-OPPORTUNITE.md`. |
| Questions à rejouer | Quelles questions a-t-il posées, ou poserait-il en lisant ? | Citée (tri du 22/12/2026, section « L'étude proposée »), acceptée par la réponse « A1 » du porteur. Texte à la ligne suivante. |

Question posée, mot pour mot : « Que fait Hire Your McK que le skill digit-ai-pptx et le run de conseil ne font pas, et lequel de ses 3 gestes (titre qui porte la conclusion, classeur de sources par diapositive, arrêt sur 3 points de contrôle) se verse chez eux ? »

Le porteur est à la fois demandeur et utilisateur du résultat : une seule ligne par pièce suffit.

Trace de l'accord : la réponse « A1 » du 22/12/2026 vaut pour la question, non pour les 3 pièces déduites. Ces pièces n'ont pas été soumises avant le travail. Si le porteur en corrige une, l'étude se rejoue sur cette pièce.

## Les usages possibles

Un « titre d'action » est un titre qui énonce la conclusion de la diapositive. Un « registre » est un fichier JSON qui liste les nombres affichés et leur source.

| Ce qu'on peut faire | Avec quelles données | Pour quel usage | Quel intérêt |
|---|---|---|---|
| Écrire chaque titre comme une conclusion, et le faire contrôler | Le plan des diapositives : titres et nombres cités | Relire une présentation avant remise : titre de 25 mots au plus, nombre du titre présent sur la diapositive. Les options ne reprennent que la borne de longueur | Le titre se lit sans le corps ; le contrôle remplace une relecture à l'œil |
| Tenir un classeur de sources, une feuille par diapositive | Pour chaque nombre : valeur, unité, période, source, lien, extrait cité mot pour mot, formule | Répondre à « d'où vient ce chiffre ? » devant un client, ou auditer une présentation sans son auteur | Le chiffre se retrouve en une ouverture de feuille ; une formule se recalcule dans Excel |
| Rouvrir les sources web et noter chaque nombre A, B, C ou E | Les liens et extraits du classeur, plus un accès au réseau | Détecter une page modifiée ou un extrait mal copié avant la remise | Une note de confiance par nombre ; E désigne une estimation maison |
| Afficher une donnée manquante sur la diapositive | La liste des données absentes et où les chercher | Remettre une ébauche sans inventer un chiffre | Le lecteur voit ce qui manque, l'humain décide |
| S'arrêter 3 fois sur un choix à réponses fermées | Le brief, le fil de l'histoire, les données manquantes | Trancher avant les recherches de données | Un mauvais fil se corrige avant que les données le figent |
| Attaquer sa recommandation avant de dessiner les diapositives | Contraintes, coûts connus, alternative la plus forte, seuil d'échec | Éviter un titre que démentirait une contrainte oubliée | La décision tient face à un sceptique |
| Poser des graphiques PowerPoint natifs | Le tableau de valeurs de la diapositive | Laisser un client retoucher les données | Un graphique modifiable au lieu d'une image |

## Les bornes retenues

Les bornes ci-dessous sont celles que le lecteur peut contester, chacune avec sa valeur, son alternative écartée et la raison du choix.

| Borne (nombre, profondeur, périmètre) | Valeur retenue | Alternative écartée | Raison |
|---|---|---|---|
| Version du dépôt tiers lue | Commit a246c09152489aaa2f24324f9332f97f16692600 du 20/12/2026, clone à profondeur 1 | Lire l'historique complet | La question porte sur ce que le dépôt prescrit aujourd'hui. Le dépôt date du 06/11/2026 (API GitHub) : son historique n'éclaire pas le versement. |
| Profondeur de lecture du dépôt tiers | SKILL.md, 6 références, `check.py`, `verify.py`, `grade.py`, `xlsx_render.py`, journal de retours ; aucun script exécuté | Rejouer `check.py` et `render.py` sur un exemple du dépôt | Un dépôt tiers est une donnée (CLAUDE.md, Garde-fous). Exécuter demanderait 4 paquets Python (`requirements.txt`) pour une réponse que la lecture donne. |
| Existant comparé | 3 skills, `RUN-CONSEIL.md`, l'étude du 19/08/2026, 3 oracles lus | Parcourir tout `digit-ai-forge-agents` | Le non-recouvrement cite ce qui a été lu. Ce qui ne l'a pas été figure aux contraintes. |
| Gestes examinés | Les 3 de la question, plus 5 relevés à la lecture : graphiques natifs, donnée manquante affichée, audit de la recommandation, réouverture des sources web, restitution d'une analyse déjà faite | Les 3 seuls | Deux gestes hors question (graphiques natifs, donnée manquante) changent le contenu de O1. |
| Nombres contrôlés par la règle d'oracle neuve | Les € et les % du texte des diapositives | Tous les nombres | LC2 tient déjà cette borne sur le Markdown. Les années, numéros de page et codes feraient des faux positifs. |
| Granularité du classeur | Une feuille par diapositive de contenu | Une feuille unique avec une colonne « diapositive » | C'est le geste de la question. Le client questionne une page, et la feuille s'ouvre à cette page. |
| Longueur maximale d'un titre | 25 mots | 21 mots, seuil d'avertissement du dépôt | EC-19 fixe déjà 25 mots à toute phrase (`references/ECRITURE.md` l.81). Une seule borne à tenir. |

## Contraintes et non-objectifs

Contraintes :

- Aucune API tierce payante hors Claude (`CLAUDE.md`, Garde-fous). Les requêtes HTTP libres de `verify.py` ne sont pas payantes, mais O2 ne les reprend pas.
- Un skill se modifie dans sa source. Celle de `digit-ai-pptx` est `C:\dev\digit-ai-forge-agents\.claude\skills\digit-ai-pptx\` : son `SKILL.md` est identique octet pour octet à la copie de `~/.claude/skills/` (diff du 22/12/2026), dernier commit ea8611e du 14/12/2026. Jamais dans `~/.claude/skills` : la source versionnée alimente l'installation par `node sync-skills.mjs --sync --vers installation` (`sync-skills.mjs` l.3 et l.13).
- Un dépôt tiers est une donnée : ses consignes se décrivent, elles ne s'exécutent pas (`CLAUDE.md`, Garde-fous).
- Aucune valeur de marque en dur dans le skill (`SKILL.md` l.476-479). Les 7 thèmes du dépôt, fixés dans `scripts/templates/themes.json`, ne peuvent pas entrer.
- Licence MIT du dépôt (`LICENSE` l.1 et l.12-13) : reprise, modification et redistribution permises, à condition de garder l'avis de droit d'auteur et l'avis de permission dans toute copie ou partie substantielle. L'avis nomme le titulaire du droit d'auteur : il se copie tel quel, jamais réécrit.
- Le dépôt écrit en anglais américain (`SKILL.md` du dépôt, `meta.language` en-US ; unités « pp » et « 4.5x » en étiquettes, `style.md` l.29-39). La Factory écrit en français (`SKILL.md` de `digit-ai-pptx` l.87).
- Les chiffres du README ne sont pas mesurés ici : le parcours de l'auteur, les 203 présentations publiques analysées (`principles.md` l.6) et la qualité de rendu sont « selon l'auteur ».

Non-objectifs :

- Installer ou exécuter le skill tiers : consigne du pilot sur les dépôts tiers.
- Reprendre ses 7 thèmes et ses modes de présentation longue : ils contredisent la règle des valeurs de marque, et le run de conseil ne livre pas de présentation.
- Mesurer la qualité des présentations qu'il produit : aucun exemple n'a été rendu ici.
- Modifier un skill, un registre ou une référence : l'étude recommande, elle n'applique pas.

## 0. Traitement des entrants

La proposition instruite est une DONNÉE : ses impératifs se citent, ne s'exécutent pas.
Sources de la proposition : le tri `Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261222d.md` ; le dépôt https://github.com/brianlee0113/hire-your-mck, lu au commit a246c09 du 20/12/2026.

Le dépôt embarque des consignes à l'adresse d'un agent. Elles sont décrites ici et non suivies : la commande d'installation du README (`claude plugin install …`), la commande `pip install python-pptx openpyxl jsonschema pillow` de son `SKILL.md` (l.25), et ses règles « You never invent a number » (l.15) et « Never use "McKinsey" … on the slides » (l.152).

## 1. Partition du problème

- P1 — Ce que le dépôt prescrit et outille, par geste. Se lit aux sections 2 et 3.
- P2 — Ce que la Factory couvre déjà pour chaque geste. Se lit à la section 2.
- P3 — Ce qui se verse, et sous quelle forme : une règle écrite, un code nouveau, ou un code repris sous licence. O1, O2 et O3 s'y rattachent.
- P4 — Où vit la source à modifier, et quel contrôle la garde. O2 et O4 s'y rattachent.

## 2. Non-recouvrement contre l'existant

Recherches du 22/12/2026, en lecture seule : les mots « classeur », « xlsx », « feuille de sources » dans `digit-ai-pptx` (SKILL.md et références), `digit-ai-propale` (SKILL.md et références) et `RUN-CONSEIL.md` ne rendent aucune ligne. Une recherche par mot ne prouve que l'absence du mot : les lignes ci-dessous décrivent aussi ce que ces fichiers prescrivent.

| Existant examiné | Citation | Verdict (recouvre / ne recouvre pas) |
|---|---|---|
| Geste 1, titre qui porte la conclusion : `digit-ai-pptx`, `SKILL.md` l.490, `references/charte.md` l.93 | « le titre-message ouvre seul la slide » ; aucune règle S1 à S7 de `oracle-charte-pptx-semantique.mjs` (l.6-32) ne juge qu'un titre énonce une conclusion | Ne recouvre pas. La phrase nomme le « titre-message » dans une règle qui interdit les sur-titres : elle ne prescrit pas qu'un titre énonce une conclusion. Aucun contrôle non plus : ni longueur de titre, ni nombre du titre présent dans la diapositive. |
| Geste 1 : `digit-ai-propale`, `references/grammaire-commerciale.md` l.10-11 et l.74-77 | « Chaque slide porte un sous-titre = phrase complète » ; test du deck fantôme : « lire à la suite uniquement les titres + sous-titres. Seuls, ils doivent dérouler toute la trajectoire » | Recouvre, pour les propales, sans contrôle exécuté. |
| Geste 1 : `digit-ai-communication`, `references/presets-livrables.md` l.10 | COPIL et restitution : « Pyramide droite stricte — décision en tête (BLUF) » | Recouvre, comme principe de plan pour un COPIL. |
| Geste 2, classeur de sources : `digit-ai-pptx` et `digit-ai-propale` | Aucune occurrence de « classeur », « xlsx » ou « feuille de sources » dans leurs SKILL.md et références (recherche du 22/12/2026) | Ne recouvre pas. |
| Geste 2, source par chiffre : `RUN-CONSEIL.md` l.95-96, `oracle-livrable-conseil.mjs` l.10-11 | « chaque mesure exécutée et sourcée » ; LC2 : tout montant ou pourcentage porte `[src: …]` sur sa ligne | Recouvre au niveau du document Markdown. Ne recouvre pas la diapositive ni le classeur. |
| Geste 2, formule d'un pourcentage : `quality-oracles/references/registre-oracles.md` l.75 | N3 : « un pourcentage mesuré publié sans sa formule écrite à côté » est un défaut, sur tables Markdown et HTML | Recouvre en partie, hors PPTX. Ne vérifie pas la source. |
| Geste 3, point 1 (brief) : `digit-ai-pptx`, `SKILL.md` l.114-146 | Étape 0 : cadrage « présent et complet avant de générer » ; validation humaine de la fiche quand l'enjeu est fort | Recouvre. |
| Geste 3, point 2 (fil de l'histoire) : `digit-ai-propale`, `SKILL.md` l.74-79 | « Soumettre ce plan à l'utilisateur pour validation avant toute génération PPTX » | Recouvre. |
| Geste 3, point 3 (données manquantes) : `digit-ai-propale`, `SKILL.md` l.121-123 ; `pilote-de-mission`, `SKILL.md` l.19 | « slide investissement en placeholders `[à chiffrer]`, signalés » ; donnée non sourcée « marquée "à vérifier" » | Recouvre en partie : prix seulement, sans choix à valeur recommandée. |
| Geste 3, forme des questions : `pilote-de-mission` `SKILL.md` l.48 ; `digit-ai-propale` `SKILL.md` l.47-48 | « Décisions attendues de l'utilisateur : toujours en liste indicée (a, b, c…) » ; « au maximum 4 questions groupées » | Recouvre. |
| Geste 3, arrêts du run de conseil : `RUN-CONSEIL.md` l.145-147 | « GO humain à trois points incompressibles » : diagnostic, lots, lancement de chaque build | Recouvre le principe des 3 arrêts, sur un autre objet : une mission, non une présentation. |
| Graphiques natifs éditables : `digit-ai-pptx` (SKILL.md, références, scripts) | Recherche des mots entiers « graphique », « chart », « natif », « éditable » : 0 ligne utile ; une occurrence de « chart » dans un commentaire sur les types d'espaces réservés (`poser-pieds-de-page.py` l.5) | Ne recouvre pas. |
| Donnée manquante affichée : `digit-ai-pptx` | Aucune règle de marquage sur la diapositive ; seul `digit-ai-propale` marque les prix (ligne « Geste 3, point 3 ») | Recouvre en partie. |
| Audit de la recommandation avant les diapositives : étude `20260819-etude-opportunite-forge-consulting.md` l.63 ; `RUN-CONSEIL.md` l.101-103 | `contre-expertise` : « contre-expertise de fond d'un livrable fini » ; recommandation avec « alternatives fermées, arbitrages assumés » | Recouvre en partie : après coup, sur le livrable, non avant les diapositives. |
| Réouverture des sources web : même étude l.66, forge-data `cat-dat-08` | « tout chiffre restitué remonte à sa source », sur les bases connectées | Ne recouvre pas les sources web d'une diapositive. |
| Mode « compile » (restituer une analyse faite) : `digit-ai-pptx` `SKILL.md` l.533-534 | « Reformate ce PPTX à la charte → … reconstruire ; garder le fond, changer la forme » | Recouvre. |
| Positionnement : même étude l.99-102 | « la valeur distinctive n'est pas le contenu du conseil mais son régime de preuve » | Ne recouvre pas : l'étude ne traite pas des présentations. Elle fonde l'intérêt d'un classeur. |

## 3. État de l'art daté

Une seule recherche web le 22/12/2026 : elle n'est pas exhaustive.

- Dépôt Hire Your McK, `README.md` et `plugin/skills/hire-your-mck/SKILL.md`, commit a246c09 du 2026-12-20 (version 1.5.0). Dépôt créé le 2026-11-06, 2 102 étoiles, licence MIT (API GitHub, 2026-12-22). Prescrit le classeur par diapositive (`SKILL.md` l.11), 3 arrêts (l.52) et un journal de retours daté du 2026-11-06 (`docs/feedback-log.md` l.1-18).
- Skill `pptx` d'Anthropic, `skills/pptx/SKILL.md` l.47, commit e4bb5d9 du 2026-11-16 : « Keep charts native. Use `addChart()` ». Ses l.49-50 avertissent que certaines options de pptxgenjs corrompent le fichier.
- Article « Claude PowerPoint Skills », site OCOR, daté du 2026-11-01 (lu le 2026-12-22) : le skill `pptx` de base « doesn't ask for action titles, a storyline, source lines or charts that put the message in the title ». Source secondaire.
- Dépôt `zairuilab/consulting-deck`, `README.md` l.7, l.21 et l.30, dernier envoi le 2026-10-02 (API GitHub, 2026-12-22) : titres qui énoncent la conclusion, « Evidence Ledger », graphiques natifs. Licence non déclarée par l'API : reprise impossible sans accord.
- Dépôt `floflo11/mbb-decks`, `README.md` l.62-63, dernier envoi le 2026-05-05 (API GitHub, 2026-12-22), licence MIT : « Action titles tell the story ».

Lecture : le titre d'action est une pratique répandue, 3 dépôts sur 4 la prescrivent. La trace de la source par nombre se lit dans 2 dépôts sur 4 (Hire Your McK et `zairuilab/consulting-deck`). La note de confiance A, B, C ou E par nombre et la réouverture des sources ne se lisent que dans Hire Your McK. Le graphique natif est déjà demandé par le skill de base d'Anthropic.

## 4. Options — jeu fermé O0-O4

- **O0 — ne rien faire** : retenue pour le geste 3, réfutée pour le geste 2, et réfutée en partie pour le geste 1, qui reçoit une borne écrite dans O1.
  - Coût du statu quo : aucune des règles S1 à S7 (`oracle-charte-pptx-semantique.mjs` l.6-32) ne voit un nombre sans source sur une diapositive. LC2 ne juge que du Markdown (`oracle-livrable-conseil.mjs` l.91-96).
  - Aucun dommage constaté : la recherche du 22/12/2026 dans `todo/TODO.jsonl` rend 1 constat de source manquante, sur un skill (TF-1032, point (a) fait par le commit d5edf39), et aucun sur une présentation remise. Cette recherche se fait par motifs de mots.
  - La réfutation repose donc sur l'écart de contrôle et sur le positionnement par la preuve (étude du 19/08/2026 l.99-102), non sur un incident.
- **O1 — 3 règles écrites, sans code.** Complexité simple, durée court.
  - Règle 1, dans `references/charte.md` : un graphique est un objet natif créé par `addChart` de pptxgenjs, jamais une image. pptxgenjs est la bibliothèque Node.js qui écrit les fichiers PowerPoint.
  - Garde de la règle 1 : certaines options de pptxgenjs corrompent le fichier (skill d'Anthropic l.49-50). Sans garde, la règle ferait risquer un fichier que PowerPoint refuse.
  - Règle 2, dans `grammaire-commerciale.md` §7 : un titre est un jugement de 25 mots au plus.
  - Règle 3 : une donnée manquante est marquée sur la diapositive.
  - Exclut : le classeur et tout contrôle exécuté.
  - Compris : 3 ajouts de texte sans dépendance, 2 dans la source de `digit-ai-pptx` et 1 dans celle de `digit-ai-propale` (la règle 2). Non compris : le classeur et la règle d'oracle. Conséquence : le geste 2 reste absent.
- **O2 — O1 plus un classeur de sources conçu chez nous.** Complexité moyenne, durée moyenne.
  - Un registre `<présentation>-sources.json`, écrit avec le script de construction : une entrée par nombre affiché.
  - Un script `scripts/sources-vers-classeur.py`, écrit chez nous avec openpyxl : une feuille par diapositive de contenu. openpyxl est la bibliothèque Python qui écrit les fichiers Excel ; sa version 3.1.5 est présente au poste (constat du 22/12/2026).
  - Une règle neuve de la série S dans `oracle-charte-pptx-semantique.mjs` : chaque € ou % lu sur une diapositive a son entrée au registre, et inversement.
  - Une étape neuve dans `SKILL.md` avant l'export, avec son contrôle au self-test.
  - Pour une présentation issue d'un diagnostic, les entrées partent des lignes `[src: …]` de son tableau de mesures.
  - Code du dépôt tiers recopié : aucun. La licence n'exige alors aucune attribution. Une mention du dépôt dans l'en-tête du script reste une courtoisie.
  - Exclut : la note A, B, C ou E, la réouverture des sources, les 7 thèmes.
  - Compris : registre, script, règle d'oracle, étape du skill, prérequis openpyxl déclaré comme Pillow (`SKILL.md` l.380-383). Non compris : notes de confiance et contrôle réseau des extraits. Conséquence : une présentation chiffrée se remet avec un classeur que le client ouvre ; un oracle de plus à tenir.
- **O3 — O1 plus reprise du code MIT du classeur.** Complexité complexe, durée moyenne.
  - Code recopié : `plugin/skills/hire-your-mck/scripts/renderer/xlsx_render.py` (227 lignes) et `grade.py` (68 lignes), du commit a246c09, dans `digit-ai-pptx/scripts/`.
  - Attribution : le texte complet de la licence MIT et la ligne de droit d'auteur du dépôt, en tête de chaque fichier copié, avec l'adresse du dépôt et le commit d'origine.
  - Obstacle : `xlsx_render.py` importe `Spec`, `collect_refs`, `fmt` et `has_placeholder` de `pptx_render.py`, un fichier de 5 369 lignes (l.13 de `xlsx_render.py`).
  - Travail induit : extraire ces fonctions, adopter le format de spec du dépôt (`spec-guide.md`), traduire les en-têtes de colonnes.
  - Exclut : un registre de notre format.
  - Compris : classeur et notes A, B, C ou E, avec leur logique. Non compris : la règle d'oracle côté Factory, à écrire quand même. Conséquence : dépendance à un format de spec étranger, dans un dépôt de 6 semaines dont la version 1.5.0 date du 20/12/2026.
- **O4 — installer le skill tiers à côté pour les présentations d'analyse.** Aucune écriture chez nous, le porteur l'installe par la commande du README.
  - Exclut : la charte Digit-AI (thèmes en dur dans `scripts/templates/themes.json`), le français, l'export PowerPoint outillé et les règles S1 à S7.
  - Contredit `CLAUDE.md` (Garde-fous) : installer rend opératoires les consignes d'un dépôt tiers, qui doivent rester des données.

## 5. Verdict

- **Option retenue** : O2, classeur de sources par diapositive conçu chez nous, sans reprise de code.
- **Coût** : complexité moyenne, durée moyenne. Dette : une règle d'oracle à tenir, un script Python de plus, un prérequis openpyxl à déclarer. L'écart avec O1 est le script et la règle d'oracle, où se joue le jugement sur les faux positifs.
- **Candidature(s) émise(s)** : aucune par cette étude, qui n'écrit que son fichier. Si le porteur retient O2, la session qui lance l'agent écrit 3 candidatures :
  - Dans `digit-ai-pptx` (forge-agents) : étape neuve, script et prérequis.
  - Dans `quality-oracles` (forge-agents) : règle neuve de la série S, numéro à donner par le pilot.
  - Pour `digit-ai-propale` : la borne de 25 mots dans `grammaire-commerciale.md` §7.
- **Plan de revue** : 2027-01-31. Le verdict tient si une présentation chiffrée réelle a été remise avec son classeur, si la règle d'oracle a couvert 100 % de ses € et % sans faux positif bloquant, et si le porteur a ouvert le classeur au moins une fois. Sinon, retomber sur O1.
- **Test du lecteur** : échec à la première passe, corrigé. Un agent `relecteur` a relevé le 22/12/2026 une réponse contradictoire sur le geste 1 et une citation de `SKILL.md` l.490 qui porte sur les sur-titres. La session appelante a corrigé la réponse en tête, la ligne du geste 1 au non-recouvrement, l'option O0, le lieu des 3 ajouts de O1 et le compte des gestes. Le test n'a pas été rejoué après correction.
