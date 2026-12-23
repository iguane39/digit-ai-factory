---
role: étude d'opportunité sur Modern Web Guidance, instruction d'un candidat entre `candidat` et `decide` (A-2 du 30/11/2026)
destinataire: humain
agent: redacteur
verdict_arbitre: PASS aux 2 oracles le 30/11/2026, passe 3 sur 3 (oracle-etude-opportunite 10 règles sur 10 ; oracle-ecriture PASS, avertissements restants EC-19 sur 11 phrases de plus de 25 mots et EC-13 sur des revues de liste en retard hors de ce texte)
hypotheses_non_resolues:
  - le classement « utile au socle » ou « hors périmètre » de chaque prescription est un jugement de l'auteur, non un fait
  - 145 des 214 guides n'ont aucun marqueur DO ou DON'T : seuls 6 d'entre eux, rédigés en prose, ont été comptés
  - le code que `npx` exécute n'est pas dans le dépôt lu, donc n'a pas été lu
  - les taux de réussite de l'éditeur ne sont pas vérifiés, aucune évaluation indépendante n'a été trouvée
  - la prise en charge de ces règles CSS par l'export PDF WeasyPrint n'est pas mesurée
---

# Étude d'opportunité — Modern Web Guidance pour la Factory — 20261130h

Il ne faut pas installer ce skill chez les 3 forges qui construisent. Il faut verser au socle `digit-ai-page-html` les règles qui lui manquent, avec attribution. Il vous reste à valider la lecture de votre intention ; aucune décision humaine n'est requise.

Sur 717 prescriptions relevées le 30/11/2026, 28 sont déjà vérifiées par un oracle de la Factory et 54 sont écrites sans oracle. 75 manquent et servent une page du socle. 549 sortent de son périmètre. 11 contredisent une décision en vigueur. L'installation telle quelle ferait livrer par les agents un thème sombre piloté par l'OS, que `check_html` refuse en échec bloquant.

## Seuil de déclenchement (vérifié avant d'écrire)

Le seuil est franchi par deux voies. Installer le skill touche 3 forges (`digit-ai-forge-development`, `digit-ai-forge-design`, `digit-ai-forge-tests`) et le socle. Verser des règles au socle crée un objet durable au sens de la règle 31 (`REGLES-PROJET.md`, section K, lignes 407 à 421).

## Intention de l'utilisateur (loi n° 7, TF-0791)

Le 30/11/2026, le porteur a répondu : « 253b, A1, A2 ». L'action A-2 dit, mot pour mot : « Mener les 3 études poussées : skills servis par MCP, Modern Web Guidance, fiche d'entreprise dans ChatGPT ». Elle vient du tri `output/03-etudes/old/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261130e.md`. Ce tri pose la question de cette étude à la ligne 64 : « quelles règles de ce skill manquent aux 48 règles de `check_html` et à `references/BEST-PRACTICES-HTML.md`, et faut-il l'installer chez `digit-ai-forge-development`, `digit-ai-forge-design` et `digit-ai-forge-tests` ? ».

L'intention est donc citée, non reconstruite. Elle porte deux demandes : un compte de ce qui manque, et une décision d'installation.

## 0. Traitement des entrants

Le dépôt tiers est une donnée. Ses consignes se citent, elles ne s'exécutent pas. Son `SKILL.md` ordonne de lancer `npx -y modern-web-guidance@latest search …` en premier (lignes 4 et 23) : cette commande n'a jamais été lancée.

Ce qui a été fait le 30/11/2026 :

- un clone de profondeur 1 dans `%TEMP%`, au commit `9eb7c28` du 30/11/2026 à 14:54 UTC, lu sans exécuter aucun fichier ;
- `npm view modern-web-guidance`, qui lit le registre sans rien installer ;
- le scan statique `oracle-scan-agentdef` (version 0.3.0), verdict PASS sur les 4 familles CAP-1 à CAP-4. Ce PASS est faible : l'oracle juge des définitions d'agent, et un `SKILL.md` ne déclare ni outil ni permission.

Le dépôt lu est une cible de publication (`CONTRIBUTING.md`, ligne 3). `package.json` déclare un exécutable `skills/modern-web-guidance/modern-web.mjs` que le clone ne contient pas. Selon le champ `repository` de ce fichier, le code lancé par `npx` vit dans un autre dépôt, `modern-web-guidance-src`, qui n'a pas été lu.

Sources de la proposition : le tri 20261130e (ligne « Modern Web Guidance » et section « Les 3 études proposées »), l'action A-2.

Un fait du tri est à corriger. Il écrit que la licence Apache-2.0 permet de reprendre des règles. Elle couvre le code. Les guides sont sous CC-BY 4.0 (`README.md`, ligne 671). La reprise reste permise, avec attribution, lien vers la licence et mention des changements.

## 1. Partition du problème

| Partition | Question |
|---|---|
| P1 | Quelles prescriptions du skill recouvrent, manquent ou contredisent les règles de la Factory ? |
| P2 | Lesquelles heurtent une décision humaine en vigueur ? |
| P3 | Sous quelle licence peut-on les reprendre, et avec quelle attribution ? |
| P4 | Que fait tourner l'installation du skill chez une forge : exécution, réseau, télémétrie, déclencheur ? |
| P5 | Sous quelle forme intégrer : skill installé, guides copiés, ou règles versées au socle ? |

## 2. Non-recouvrement contre l'existant

| Existant examiné | Citation | Verdict (recouvre / ne recouvre pas) |
|---|---|---|
| `check_html.py` du socle | `python scripts/check_html.py --version-regles` rend `"nombre": 48` et l'empreinte `9e5c1d9dc43e` ; skill en version 1.58.0 (`SKILL.md`, ligne 10) | recouvre en partie : voir le tableau de la section 2 bis |
| `render_page.py`, contrôles V1 à V30 | `references/zero-defaut-visuel.md`, ligne 45 pour V29 : taille de base de `html` jamais en unité de fenêtre au-delà de 2 560 px | recouvre en partie : contraste de texte, taille de base, largeur de lecture |
| `references/BEST-PRACTICES-HTML.md`, 54 patterns A1 à I6 | sections A (ligne 52) à I (ligne 219) ; E2 ligne 108 pour `prefers-reduced-motion` ; B8 ligne 73 pour le tiroir | recouvre en partie : les 54 règles « écrit sans oracle » de la section 2 bis relèvent de ce fichier, du suivant ou de `boilerplate.html` |
| `references/bonnes-pratiques.md` du socle | sections 2 (sémantique), 4 (accessibilité) et 5 (responsive) | recouvre en partie, par écrit seulement |
| pan `accessibilite` de `digit-ai-forge-tests` | `forge_tests/adaptateurs/plancher.py`, ligne 14 : « le pan `accessibilite` juge des règles axe-core » | recouvre la prescription de contrôle automatique d'accessibilité (`accessibility:579`) |
| gate d'admission d'un objet durable | `REGLES-PROJET.md`, règle 31 ; `oracle-scan-agentdef.mjs` de `digit-ai-forge-agents-security` | recouvre le régime d'admission, pas le contenu |
| étude voisine sur la check-list avant mise en ligne | `output/03-etudes/20261019-etude-opportunite-check-list-avant-mise-en-ligne.md`, ligne 80 : aucune check-list de lancement trouvée chez web.dev | ne recouvre pas : une check-list de lancement n'est pas un guide d'implémentation |
| étude du skill taste-skill | `output/03-etudes/2026-08/20260814-etude-opportunite-taste-skill.md`, option O3, lignes 116 à 131 | recouvre la méthode (règles compatibles reprises avec attribution), pas le contenu |
| skill de guidance de la plateforme web installé | `ls ~/.claude/skills`, filtre « web » ou « modern » : aucun résultat le 30/11/2026 | ne recouvre pas : aucun skill de ce type n'existe au poste |

## 2 bis. Comparaison chiffrée, règle par règle

Cette section sert de pièce chiffrée aux sections 2 et 4. Elle est placée hors du tableau de non-recouvrement pour que ses chiffres ne soient pas lus comme des citations.

### Méthode

L'unité est une prescription. Le corpus en compte deux ensembles.

- Ensemble A : les 558 lignes qui portent un marqueur `**DO**` ou `**DON'T**` dans les 214 fichiers de `skills/modern-web-guidance/guides/`. 467 lignes portent DO, 93 portent DON'T, 2 portent les deux. 69 guides sur 214 en ont au moins une.
- Ensemble B : 159 puces de premier niveau de 6 guides de discipline rédigés en prose, hors lignes déjà comptées dans A : `accessibility` (114), `dark-mode` (6), `color` (10), `typography` (12), `responsive-design` (3), `motion` (14).

Le total est 717. Il est un plancher : les 415 lignes `MANDATORY` des exemples de code et les 145 guides sans marqueur, hors les 6 lus en prose, ne sont pas comptés.

Chaque prescription reçoit une classe parmi cinq.

- Vérifié : une règle de la Factory dit la même chose et un script la joue (`check_html.py`, `render_page.py` ou `forge-tests`).
- Écrit sans oracle : une règle écrite (`BEST-PRACTICES-HTML.md`, `bonnes-pratiques.md`, `boilerplate.html`) dit la même chose, aucun script ne la joue.
- Manque, utile : rien ne la couvre, elle vise un fichier HTML autonome et un contrôle ou une règle écrite est réaliste.
- Manque, hors périmètre : elle vise un serveur, un réseau, une application, un langage ou une API de navigateur que le socle ne produit pas.
- Contredit : suivre le guide revient à enfreindre une règle en vigueur.

Le tri entre « utile » et « hors périmètre » est un jugement. Les 75 lignes « utiles » et les 11 « contredit » sont listées plus bas pour être contestées une à une.

### Totaux

| Classe | Lignes | Part du total de 717 |
|---|---|---|
| Vérifié par un oracle | 28 | 3,9 % (28 sur 717) |
| Écrit sans oracle | 54 | 7,5 % (54 sur 717) |
| Manque, utile au socle | 75 | 10,5 % (75 sur 717) |
| Manque, hors périmètre | 549 | 76,6 % (549 sur 717) |
| Contredit | 11 | 1,5 % (11 sur 717) |

### Par famille de guides

| Famille | Lignes | Vérifié | Écrit sans oracle | Manque, utile | Hors périmètre | Contredit |
|---|---|---|---|---|---|---|
| forms | 104 | 1 | 5 | 6 | 91 | 1 |
| html | 82 | 6 | 9 | 15 | 51 | 1 |
| ui-components | 74 | 0 | 4 | 15 | 55 | 0 |
| js | 62 | 0 | 0 | 0 | 62 | 0 |
| security | 53 | 1 | 1 | 1 | 50 | 0 |
| ui-behaviors (marqueurs) | 52 | 0 | 5 | 2 | 45 | 0 |
| performance | 51 | 0 | 0 | 3 | 48 | 0 |
| privacy | 37 | 5 | 0 | 0 | 32 | 0 |
| ui-atoms | 20 | 0 | 3 | 0 | 17 | 0 |
| visual-design (marqueurs) | 12 | 2 | 0 | 2 | 7 | 1 |
| css (marqueurs) | 8 | 2 | 0 | 0 | 6 | 0 |
| accessibility (marqueurs) | 3 | 0 | 0 | 1 | 2 | 0 |
| accessibility (prose) | 114 | 10 | 22 | 23 | 57 | 2 |
| dark-mode (prose) | 6 | 0 | 0 | 0 | 2 | 4 |
| color (prose) | 10 | 1 | 1 | 4 | 3 | 1 |
| typography (prose) | 12 | 0 | 2 | 0 | 9 | 1 |
| motion (prose) | 14 | 0 | 2 | 2 | 10 | 0 |
| responsive-design (prose) | 3 | 0 | 0 | 1 | 2 | 0 |

Le plus gros bloc hors périmètre tient en 4 familles : js (62), security (50), performance (48) et privacy (32). Ce sont 192 lignes de langage, de serveur et de mesure en ligne. Les 91 lignes de `forms` visent des formulaires qui envoient des données, ce que le socle ne produit pas.

### Les 11 contradictions

| # | Le guide prescrit | La Factory prescrit | Lignes |
|---|---|---|---|
| C1 | Déclarer `<meta name="color-scheme" content="light dark">`, poser `color-scheme: light dark` sur `:root` et basculer les jetons par `prefers-color-scheme` | Clair par défaut strict. Un `prefers-color-scheme` qui pilote le thème est un échec bloquant : `check_html.py`, ligne 5122 ; `SKILL.md` du socle, lignes 817 à 828 ; `BEST-PRACTICES-HTML.md`, G1, ligne 161 | `dark-mode:9`, `dark-mode:18`, `dark-mode:168`, `dark-mode:169`, `color:26`, `brand-consistent-forms:67` |
| C2 | Ne pas fabriquer une infobulle avec l'attribut `title` : un clavier n'y accède pas | L18 accepte un `title` non vide comme glose, et `assets/infobulle.js` lit le `title` de la cible (`lisibilite.md`, section L18) ; le composant réagit au focus, mais une cellule de tableau n'est pas focalisable | `html:277`, `accessibility:181` |
| C3 | Ne pas fixer une taille de police en `px`, préférer `rem` | `assets/boilerplate.html`, ligne 156 : `font-size: 16px` sur `body` | `typography:7` |
| C4 | Plafonner un paragraphe à environ 80 caractères de large | E4 : la mesure de lecture est portée par le conteneur, jamais par le paragraphe (`BEST-PRACTICES-HTML.md`, ligne 110) ; V18 plafonne à 135 caractères par ligne au-delà de 2 560 px | `typography:12` |
| C5 | Placer le sujet de la page en tête du `<title>` | A4 place la marque en tête : `{Marque} — {Objet} · {Client} — {AAAAMMJJ}` (`SKILL.md` du socle, lignes 864 à 868) | `accessibility:254` |

Ces 5 décisions couvrent 11 lignes du guide : 6 pour C1, 2 pour C2, 1 pour chacune des 3 autres. La plus lourde est C1 : le guide `dark-mode` déclare « MANDATORY » ses deux premières étapes. Le socle a déjà payé ce cas. La règle G1 figurait dans 3 textes et aucun script ne la jouait. Elle est revenue dans un livrable client (`SKILL.md` du socle, lignes 825 à 827).

### Les 75 manques utiles, en 18 grappes

| Grappe | Lignes | Contrôle réaliste sur un fichier |
|---|---|---|
| K1 contraste non textuel (bordures, états, 3:1) | `branded-select-styling:89`, `forms:215`, `checkbox:111`, `progress:161`, `color:18` | mesure au rendu, à ajouter à V2 |
| K2 libellés de champ, jamais le seul `placeholder` | `forms:63`, `forms:66`, `accessibility:179`, `accessibility:183`, `accessibility:472`, `accessibility:474` | règle sur le DOM |
| K3 cibles tactiles (24 à 48 px) | `forms:175`, `forms:176`, `checkbox:112`, `accessibility:346` | mesure au rendu |
| K4 repères et ARIA : un seul `main`, `nav` nommés, pas de `aria-hidden` sur un focalisable | `html:37`, `html:39`, `accessibility:67`, `accessibility:68`, `accessibility:168`, `accessibility:169` | règle sur le DOM |
| K5 zoom et espacement du texte : pas de `user-scalable=no`, pas de hauteur fixe sur du texte | `html:38`, `persistent-toast-notifications:25`, `persistent-toast-notifications:26`, `typography:8` | règle sur le DOM, une mesure au rendu |
| K6 tabulation : pas de `tabindex` positif, `inert` pour le caché | `html:300`, `html:307`, `accessibility:283`, `accessibility:285`, `accessibility:287`, `accessibility:288`, `accessibility:289` | règle sur le DOM |
| K7 bloc de code défilant atteignable au clavier | `html:90`, `html:91` | règle sur le DOM |
| K8 dimensions des images et réserve d'espace | `html:145`, `responsive-design:7` | règle sur le DOM |
| K9 recouvrements natifs : `dialog`, popover, bouton de fermeture visible, nom accessible | `html:211`, `html:212`, `html:213`, `html:217`, `light-dismiss-a-dialog:48`, `light-dismiss-a-dialog:49`, `dialog:32`, `dialog:33`, `dialog:34`, `dialog:35`, `dialog:67`, `dialog:97`, `dialog:105`, `dialog:125`, `dialog:135`, `dialog:136`, `accessibility:546`, `accessibility:548`, `accessibility:571` | règle écrite, amendement de B8 |
| K10 `details` et `summary` natifs | `html:268`, `html:269`, `html:270` | règle écrite |
| K11 `content-visibility` sur les pages longues | `defer-rendering-heavy-content:20`, `defer-rendering-heavy-content:22`, `defer-rendering-heavy-content:80` | essai à mesurer avec l'export PDF |
| K12 texte porteur de sens hors du DOM, produit par `content:` | `accessible-generated-content:3`, `accessibility:453` | règle sur la feuille |
| K13 SVG et graphiques : rôle, description, alternative en tableau | `accessibility:375`, `accessibility:376`, `accessibility:411`, `accessibility:412` | règle sur le DOM |
| K14 mode contraste forcé | `color:22`, `color:31`, `color:33` | règle écrite |
| K15 mouvement : pause, pas de clignotement | `motion:27`, `motion:29` | règle écrite |
| K16 lien d'évitement | `accessibility:97` | règle écrite |
| K18 pas de `user-select: none` sur du texte | `browser-ui-theming:12` | règle sur la feuille |
| K19 construire des nœuds plutôt que concaténer du HTML | `security:63` | revue des 4 composants du socle qui écrivent dans `innerHTML` (`find-in-page.js`, `scene-player.js`, `source-reader.js`, `table-arbre.js`) |

### Les 54 règles écrites sans oracle

Ce sont les plus rentables, parce que la décision est déjà prise. 13 portent sur `prefers-reduced-motion` : la chaîne n'apparaît ni dans `check_html.py`, ni dans `render_page.py`, ni dans `check_completude.py` (comptées le 30/11/2026), alors que `assets/boilerplate.html`, ligne 334, la porte. 5 portent sur l'indicateur de focus (`:focus-visible`, `outline`) : aucune occurrence non plus. Les 36 autres portent sur la sémantique, les noms accessibles et les textes alternatifs.

## 3. État de l'art daté

Tout ce qui est publié sur ce sujet vient de l'éditeur. Une recherche du 30/11/2026 n'a trouvé aucune évaluation indépendante, ni académique ni critique.

| Source | Date | Localisateur | Fait établi |
|---|---|---|---|
| Dépôt GoogleChrome/modern-web-guidance | 30/11/2026 | commit `9eb7c28` ; `README.md`, `SKILL.md`, `guides/` | 214 guides, 277 fonctionnalités annoncées, guides sous CC-BY 4.0, code sous Apache-2.0, télémétrie anonyme avec sortie par `DISABLE_TELEMETRY=1` |
| Tableau d'évaluation du `README.md` | 20/11/2026 | section « Recent eval results snapshot », ligne 622 | `claude_code` avec `opus-5-5` : 54 % sans guide, 94 % avec, soit +40 points sur 229 tâches et 1 961 contrôles, mesurés par les correcteurs de l'éditeur |
| Chrome for Developers, billet « Modern Web Guidance 1.0 » | 10/11/2026 | `developer.chrome.com/blog/modern-web-guidance-v1` | revue de chaque guide par des experts ; outil de modernisation limité à une analyse statique d'un ensemble restreint de motifs ; cas partenaires rapportés par l'éditeur, sans méthode |
| Chrome for Developers, page de documentation | 30/11/2026 (date de publication non affichée) | `developer.chrome.com/docs/modern-web-guidance` | « 200+ guides » ; « ~51% » sans l'outil contre « 91% » avec, sans date ni modèles |
| LogRocket, essai de l'outil par un tiers | 22/07/2026 | `blog.logrocket.com/chromes-modern-web-guidance-prevent-ai-coding-agents/` | l'auteur décrit un outil en aperçu ; les bibliothèques gardent un rôle ; l'outil ne remplace ni la revue de code ni le test navigateur |
| Registre npm, paquet `modern-web-guidance` | 30/11/2026 | `npm view modern-web-guidance` | version 1.0.3, étiquette `latest`, licence Apache-2.0, aucune dépendance déclarée, paquet modifié le 30/11/2026 à 14:59 UTC, environ 5 minutes après le dernier commit du dépôt |
| Deque, notes de version du Developer Hub | 29/10/2026 | `docs.deque.com/developer-hub/2/en/dh-rn-2026` | axe-core 4.14.0 rejoint les versions prises en charge ; c'est l'outil que le guide `accessibility` recommande (`accessibility:579`). Relevé par recherche, page non rouverte |
| web.dev, page Baseline | 30/11/2026 (page non datée) | `web.dev/baseline` | « Widely available » = 30 mois après la date où la fonction est interopérable ; c'est la barre que le skill suppose par défaut |

Le chiffre de 91 % de la page Chrome et celui de 94 % du `README.md` ne se comparent pas : modèles, tâches et dates diffèrent. Aucun des deux n'a été rejoué. Le tri les donnait « non vérifiés » ; ils le restent.

## 4. Options — jeu fermé O0-O4

- **O0 — ne rien faire** : réfutée comme réponse complète, retenue pour l'installation. Le coût du statu quo est cité : 54 prescriptions déjà décidées restent sans oracle, et le socle a déjà payé ce défaut (`SKILL.md` du socle, lignes 825 à 827). Ne pas installer le skill ne coûte rien. Ne rien verser laisse 75 manques et ces 54 règles sans contrôle.
- **O1 — installer le skill tel quel chez les 3 forges** (`npx modern-web-guidance@latest install`, ou `npx skills add GoogleChrome/modern-web-guidance`, ou le plugin). Coût : simple, court. Ce qu'elle exclut : toute maîtrise de ce qui s'exécute. Réfutée sur quatre faits.
  - Le skill contredit 5 décisions en vigueur, dont le thème sombre, déclaré « MANDATORY » (`dark-mode:9`, `dark-mode:18`). Un agent qui obéit livre une page que `check_html` refuse.
  - Son déclencheur dit « MANDATORY: Execute FIRST for all HTML/CSS and clientside JS tasks » (`SKILL.md`, ligne 4). Il s'imposerait donc sur chaque page du socle, où 549 prescriptions sur 717 sont hors périmètre.
  - Chaque tâche lance `npx -y modern-web-guidance@latest`, un code non épinglé et non lu. Le paquet a été modifié environ 5 minutes après le dernier commit du dépôt.
  - Les requêtes de recherche de l'agent partent chez l'éditeur (`README.md`, section « Telemetry & Privacy »).
- **O2 — installer sous conditions chez `digit-ai-forge-development` seule.** Version de guides épinglée par `--skill-version`, `DISABLE_TELEMETRY=1`, description du skill réécrite pour exclure les pages du socle, guide `dark-mode` neutralisé. Coût : moyen, court. Ce qu'elle exclut : le socle, forge-design et forge-tests. Non retenue aujourd'hui : le tri ne cite aucun produit applicatif en cours qui en ait besoin, et la réécriture de la description fait de l'installation un fork à suivre. Elle se rouvre si un produit applicatif porte des écarts de la classe « hors périmètre ».
- **O3 — verser au socle les règles qui manquent, avec attribution, sans installer le skill.** Contenu en quatre gestes.
  - Amender `BEST-PRACTICES-HTML.md` et `bonnes-pratiques.md` : natif d'abord pour les recouvrements (B8, ligne 73), grappes K9 à K16.
  - Ajouter à `check_html.py`, en avertissement, les contrôles sur le DOM et la feuille des grappes K2, K4 à K8, K12, K13 et K18. Y ajouter ceux des règles écrites sans oracle (`prefers-reduced-motion`, focus). Mesurer d'abord le bruit sur les pages versionnées du parc. Ne passer en bloquant qu'ensuite, comme le fait le lot 1.56.0 (`SKILL.md` du socle, lignes 28 et 29 : 441 fixtures rejouées).
  - Écarter nommément les 11 contradictions et les 549 hors périmètre.
  - Porter l'attribution CC-BY 4.0 : source, commit `9eb7c28`, licence, mention « adapté ».
  Coût : complexe, moyen. Ce qu'elle exclut : suivre l'amont sans relecture ; la comparaison se rejoue à chaque nouvelle version de guides (aujourd'hui `2026_11_26-0b45137d`, `SKILL.md`, ligne 23).
- **O4 — O3, plus une copie locale des 9 guides de discipline.** Les 9 fichiers pèsent 143 578 octets (`wc -c`, 30/11/2026), avec une veille mensuelle de l'amont. Coût : complexe, long. Ce qu'elle exclut : une source unique. Réfutée par `BEST-PRACTICES-HTML.md`, lignes 3 à 5 : « Ce fichier fait foi ; il n'y a pas de seconde copie ». Une copie des guides ferait vieillir une seconde source à côté des règles versées.

## 5. Verdict

- **Option retenue** : O3.
- **Coût** : complexité complexe, durée moyenne. Chaque contrôle neuf exige des fixtures rouges et vertes, et une mesure de bruit sur le parc. Dette assumée : aucune mise à jour automatique de l'amont, une comparaison à rejouer à chaque version.
- **Candidature(s) émise(s)** : deux candidats en statut `candidat`, à inscrire par l'orchestrateur (cette étude n'écrit qu'un fichier).
  - Socle `digit-ai-page-html` : mécaniser les 54 règles écrites sans oracle, puis les grappes K2, K4 à K8, K12, K13, K18, en avertissement, avec attribution CC-BY 4.0.
  - Pilot : amender `BEST-PRACTICES-HTML.md` (B8 natif d'abord, K9 à K16) et corriger dans le tri 20261130e la licence des guides.
- **Constat en passant, à inscrire en candidat séparé** : `references/bonnes-pratiques.md`, lignes 33 et 34, recommande une requête Google Fonts et un `preconnect`. La règle A1 les interdit (`SKILL.md` du socle, lignes 876 à 881).
- **Décision réservée à l'humain** : aucune. Les décisions G1, E4 et A4 restent entières. Les rouvrir n'est pas proposé.
- **Plan de revue** : 2027-01-31. 3 mesures serviront de rendez-vous avec les faits.
  - Combien des 18 grappes sont devenues des contrôles joués, avec leur bruit mesuré.
  - L'amont a-t-il changé de licence, de télémétrie ou de version de guides.
  - Un produit applicatif porte-t-il des écarts de classe « hors périmètre », auquel cas O2 se rouvre.
- **Test rétro** : remontée Opérationnel, Tactique, Stratégie, Intention, jouée une question après l'autre.
  - « Quelles règles manquent ? » : les 75 manques utiles, listés en 18 grappes avec leur ligne, plus les 54 règles écrites sans oracle. Le geste d'amendement des guides remonte à la tactique « combler les écarts du socle », puis à l'intention « savoir ce qui manque ».
  - « Faut-il installer le skill chez les 3 forges ? » : non. Les quatre faits de O1 et le fait de O2 remontent à la stratégie « le socle reste neutre, autonome et décidé par la Factory ».
  - Les 11 contradictions écartées nommément remontent à la même stratégie, sans rupture. Aucun élément du verdict n'est retiré.

## Limites de l'étude

- La justesse de chaque classement : elle relève du jugement de l'auteur. Les lignes sont listées pour être contestées.
- Les 145 guides sans marqueur et les 415 lignes `MANDATORY` : non comptés.
- Le relevé ligne à ligne des 28 vérifiées, des 54 écrites sans oracle et des 549 hors périmètre n'est pas versionné. Il se rejoue par l'extraction des lignes `**DO**` et `**DON'T**` du commit `9eb7c28`.
- Le gain réel des guides sur une page du socle : seul un essai avec les oracles de la Factory le mesure.
- La prise en charge par WeasyPrint des règles CSS récentes : `SKILL.md` du socle, lignes 802 à 807, nomme la cible PDF WeasyPrint, alors que `scripts/exporter_pdf.py` imprime avec Chromium. À trancher avant de verser une règle de feuille.
