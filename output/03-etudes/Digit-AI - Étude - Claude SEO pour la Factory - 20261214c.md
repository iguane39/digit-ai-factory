---
role: étude d'opportunité sur Claude SEO, instruction d'un candidat entre `candidat` et `decide` (action A-1 du tri du 14/12/2026)
destinataire: humain
agent: redacteur
verdict_arbitre: PASS aux 2 oracles le 14/12/2026, passe 2 sur 3 (la passe 1 avait rendu FAIL : E5 sur une mention du verdict en double, EC-9 sur 2 nombres écrits en lettres) ; oracle-etude-opportunite exit 0, 10 règles sur 10 ; oracle-ecriture exit 0, avertissements EC-19 sur 21 phrases de plus de 25 mots et EC-13 sur des revues de liste en retard, hors de ce texte
hypotheses_non_resolues:
  - le classement de chaque vérification (vérifiée, écrite, manquante, hors périmètre, contraire) est un jugement de l'auteur, non un fait
  - le total de 563 est un relevé de l'auteur sur les puces, tableaux et identifiants des SKILL.md et des agents ; la granularité est inégale et le total est un plancher
  - 61 des 72 fichiers de références n'ont pas été lus, et 8 ne l'ont été que par leur titre
  - la licence d'origine des 8 skills écrits par des contributeurs n'est pas établie : le dépôt ne porte qu'un LICENSE MIT et CONTRIBUTING.md ne dit rien
  - 2 gestes datés de Google que l'extension prescrit ont été rejoués le 14/12/2026 (limite de 2 Mo, retrait des résultats FAQ) ; les autres ne l'ont pas été
  - les chiffres de l'auteur (10 800 clics, 10 à 15 minutes par audit) ne sont pas vérifiés
  - la réponse « A1 » du porteur est relayée par la consigne de délégation et n'a pas été relue à sa source
---

# Étude d'opportunité — Claude SEO pour la Factory — 20261214c

Il ne faut pas installer Claude SEO. Il faut verser à la forge `digit-ai-forge-seo-geo` les contrôles qui lui manquent, avec l'attribution MIT, en commençant par ceux que son crawler lit déjà. Sur 563 vérifications relevées le 14/12/2026, 33 sont déjà vérifiées par un outil de la forge et 111 sont écrites dans la grille sans outil. 335 manquent, 81 sortent du périmètre et 3 contredisent une règle en vigueur.

Parmi les 335 manquantes, 305 se jouent sans accès payant ni compte tiers. 26 exigent un service payant, un index de liens ou un compte que la Factory n'ouvre pas, et 4 exigent un navigateur. Il vous reste à valider la lecture de votre intention ; aucune décision humaine n'est requise.

## Seuil de déclenchement (vérifié avant d'écrire)

Le seuil est franchi par un critère. Verser des contrôles au référentiel de `digit-ai-forge-seo-geo` crée un objet durable au sens de la règle 31 (`REGLES-PROJET.md`, section K, lignes 432 à 446). L'étude ne touche qu'une forge et pas le noyau du pilot : le critère des 3 forges n'est pas atteint.

## Intention de l'utilisateur (loi n° 7, TF-0791)

Le porteur a répondu « A1 » à l'action A-1 de la synthèse `output/04-plans/Digit-AI - Synthese Mandat - Tri des favoris TikTok du 14-12 - 20261214b.md`. La ligne 80 de cette synthèse écrit l'action mot pour mot : « Mener l'étude Claude SEO contre la grille de `digit-ai-forge-seo-geo` ». La réponse « A1 » m'est relayée par la consigne de délégation du 14/12/2026 à 09:47, et je ne l'ai pas relue à sa source.

La question vient du tri `output/03-etudes/old/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261214a.md` (remplacé par la version 20261214d), ligne 57 : « quelles vérifications de l'extension manquent à la grille de la forge (`referentiel/grille-noeuds.md`), et lesquelles s'y versent avec attribution, sans les extensions payantes ? ».

L'intention est citée, non reconstruite. Elle porte deux demandes : un compte de ce qui manque, et une réponse sur ce qui se verse, où, avec quelle attribution.

## 0. Traitement des entrants

Le dépôt tiers est une donnée. Ses consignes se citent, elles ne s'exécutent pas. Son `SKILL.md` orchestrateur ordonne de lancer des outils par `claude-seo run <script>` (`skills/seo/SKILL.md`, ligne 17) et d'installer un environnement Python avec Chromium (ligne 69) : rien de cela n'a été lancé.

Ce qui a été fait le 14/12/2026 :

- un clone de profondeur 1 dans le dossier temporaire de l'agent, au commit `ab9fe9f15fc8` du 13/12/2026 à 14:50 UTC, lu sans exécuter aucun fichier du dépôt ;
- l'API GitHub en lecture : licence MIT, créé le 07/02/2026, dernier envoi le 13/12/2026 à 14:50 UTC, 35 764 étoiles, dernière version `v2.7.1` publiée le 01/12/2026 ;
- le scan statique `oracle-scan-agentdef` (version 0.3.0) des 20 fichiers de `agents/`, joué fichier par fichier : 12 PASS et 8 FAIL. Les 8 FAIL se répartissent ainsi. `seo-geo`, `seo-cluster`, `seo-local`, `seo-maps` et `seo-sxo` cumulent réseau, écriture et lecture (règle CAP-1, bloquante). `seo-dataforseo` et `seo-posthog` déclarent un outil absent du référentiel fermé (CAP-2, majeure). `seo-google` accorde Bash et Write à un mandat de lecture (CAP-3, majeure).

Le dépôt compte 30 dossiers dans `skills/` : 29 sous-skills listés aux lignes 252 à 280 de `skills/seo/SKILL.md`, plus l'orchestrateur `seo`. Il compte 20 fichiers dans `agents/`. Le tri annonçait « 29 sous-skills et 20 agents » : le compte tient.

Sources de la proposition : le tri 20261214a (lignes 39 et 57), la synthèse 20261214b (ligne 80) et la consigne de délégation.

## 1. Partition du problème

| Partition | Question |
|---|---|
| P1 | Quelles vérifications l'extension prescrit-elle, et lesquelles manquent à la grille ? |
| P2 | Lesquelles heurtent une règle en vigueur de la Factory ? |
| P3 | Lesquelles exigent une API payante ou un compte tiers ? |
| P4 | Sous quelle licence se reprennent-elles, avec quelle attribution ? |
| P5 | Sous quelle forme : extension installée, scripts repris, ou contrôles versés au référentiel ? |

## 2. Non-recouvrement contre l'existant

| Existant examiné | Citation | Verdict (recouvre / ne recouvre pas) |
|---|---|---|
| grille des nœuds de la forge | `referentiel/grille-noeuds.md`, ligne 3 : « 17 branches, 89 nœuds, aucun omis » ; recherche par mot entier le 14/12/2026 : 0 occurrence de HTTPS, HSTS, meta description, viewport, IndexNow, image, Open Graph | recouvre en partie : 144 vérifications sur 563 ont un nœud porteur (33 vérifiées, 111 écrites) |
| crawler de la forge | `scripts/crawler.py`, lignes 402 à 425 : champs relevés `code_http`, `title`, `h1`, `canonical`, `hreflang`, `og`, `indexable`, `poids_ko`, `json_ld`, `_redirections` ; 0 occurrence de « meta description », « viewport », « HSTS » et « IndexNow » dans le fichier | recouvre en partie : les 33 vérifiées en dépendent ; les champs relevés ne couvrent ni la meta description ni le viewport |
| oracle des URL déclarées | `scripts/urls_declarees.py`, lignes 27 à 29 : U1 canoniques, U2 alternates hreflang, U3 URL du sitemap répondent 200 sans redirection | recouvre 3 vérifications de redirection et de statut |
| mesure de terrain | `scripts/crux.py`, lignes 17 et 18 : « Ce script ne code donc AUCUN seuil numerique » | recouvre les métriques de terrain que l'API CrUX renvoie (p75 et répartition), sans seuil figé |
| catalogue des robots IA | `referentiel/agents-ia.json` : 15 agents, `date_verification` 2026-08-12 ; différence calculée le 14/12/2026 avec le tableau de `skills/seo-geo/SKILL.md`, lignes 163 à 179 | recouvre en partie : 12 jetons sur 17 y figurent, 5 manquent |
| gestes de Google datés | `referentiel/gestes-google-verifies.md`, version 1.0.0 du 2026-10-19, six gestes | ne recouvre pas les deux gestes neufs de la section 3 de cette étude |
| règles de source | `referentiel/sources-donnees.md`, ligne 34 : « Absents, sans exception : index de backlinks […], navigateur headless » ; ligne 53 : « Lecture seule » | recouvre en négatif : ferme la grappe K17 (27 vérifications, dont 22 exigent un index de liens) et l'écriture chez Google |
| données de recherche | `references/SEO-RECHERCHE.md`, famille F1 « Performance propriétaire » | ne recouvre pas : ce sont des données de marché, pas des contrôles d'un site |
| étude voisine du pilot | `output/03-etudes/20261019-etude-opportunite-tactiques-seo-geo-recentes.md`, section 5, verdict O2 | recouvre la méthode (verser des gestes datés), pas le contenu |
| existant au pilot et à la forge | `git grep -il "claude-seo\|AgriciDaniel"` hors `output`, `todo`, `decisions`, `input` : 0 fichier ; même recherche dans `digit-ai-forge-seo-geo` : 0 fichier | ne recouvre pas : aucune trace de l'extension dans le code et les référentiels |

## 2 bis. Relevé et classement des vérifications

Cette section sert de pièce chiffrée aux sections 2, 4 et 5. Elle est placée hors du tableau de non-recouvrement pour que ses chiffres ne soient pas lus comme des citations.

### Méthode

L'unité est un contrôle nommé sur un site. Le relevé porte sur les puces, les lignes de tableau et les identifiants d'outil des 30 `SKILL.md` et des 20 agents, soit 10 072 lignes. Il y ajoute 3 fichiers de références lus pour leur contenu : `cwv-thresholds.md`, `quality-gates.md` et `comparison-rules.md`. Les 49 identifiants de `page_checks.py` sont relevés en 46 lignes : 3 identifiants voisins du titre et de la meta description sont groupés. Ils figurent à `skills/seo-page/SKILL.md`, lignes 43 à 52, et l'agent `agents/seo-technical.md`, ligne 13, annonce « 49 deterministic on-page checks ». Les 17 règles de dérive sont comptées une à une, les 17 jetons de robots IA en une seule ligne.

Sont exclus les règles de conduite (gestion d'erreur, garde SSRF, honnêteté du rapport) et les gabarits de rapport. Sont exclus aussi les 41 consignes de la méthode FLOW, des prompts sous licence CC BY 4.0. Les commandes de récupération de données ne sont comptées que quand elles portent un nœud de la grille : volume, difficulté, liens, présence dans les réponses IA.

Chaque vérification reçoit une classe.

- Vérifiée : un collecteur de la forge (`crawler.py`, `crux.py`, `urls_declarees.py`, `oracle_redirections.py`, `agents_ia.py`) relève la donnée, et un nœud en fixe le critère. La forge garde le constat et l'interprétation à l'humain (`referentiel/methode.md`, ligne 77) : « vérifiée » veut dire relevée, pas jugée.
- Écrite sans outil : un nœud, `methode.md` ou un référentiel la prescrit, aucun script ne la relève.
- Manquante : ni l'un ni l'autre.
- Hors périmètre : elle vise une production, une action, une note de site ou un service que la forge ne rend pas.
- Contraire : la suivre enfreint une règle citée.

### Totaux

| Classe | Lignes | Part du total de 563 |
|---|---|---|
| Vérifiée par un outil | 33 | 5,9 % (33 sur 563) |
| Écrite sans outil | 111 | 19,7 % (111 sur 563) |
| Manquante | 335 | 59,5 % (335 sur 563) |
| Hors périmètre | 81 | 14,4 % (81 sur 563) |
| Contraire à une règle | 3 | 0,5 % (3 sur 563) |

### Par famille

| Famille | Lignes | Vérifiée | Écrite | Manquante | Hors périmètre | Contraire |
|---|---|---|---|---|---|---|
| Technique, page, sitemap, schéma | 174 | 23 | 17 | 126 | 7 | 1 |
| Contenu, pages à l'échelle, publication | 81 | 3 | 15 | 44 | 19 | 0 |
| Local | 60 | 2 | 22 | 23 | 13 | 0 |
| Moteurs génératifs et agents | 58 | 1 | 26 | 24 | 7 | 0 |
| Grappes, SXO, dérive | 41 | 2 | 11 | 21 | 7 | 0 |
| APIs Google et analytique tierce | 38 | 2 | 16 | 6 | 12 | 2 |
| Liens entrants | 34 | 0 | 3 | 28 | 3 | 0 |
| International | 27 | 0 | 1 | 22 | 4 | 0 |
| Images | 25 | 0 | 0 | 19 | 6 | 0 |
| E-commerce | 25 | 0 | 0 | 22 | 3 | 0 |

Les 33 vérifiées sont des contrôles que `crawler.py`, `crux.py`, `urls_declarees.py`, `oracle_redirections.py` ou `agents_ia.py` relèvent déjà. 31 n'exigent aucun accès, 1 exige la clé CrUX gratuite et 1 le compte Search Console du client. On y trouve robots.txt, sitemap en 200, noindex, profondeur de clic, canonical, présence de hreflang, chaînes de redirection, titres uniques, métriques de terrain, JSON-LD lisible et pages orphelines.

Les 111 écrites sont prescrites par un nœud ou un référentiel, sans outil qui les joue. Elles se répartissent ainsi.

- Moteurs génératifs et agents : 26 (nœuds 27 et 54 à 59).
- Local : 22 (nœuds 60 à 64).
- Technique : 17.
- Données Google et tierces : 16 (nœuds 2, 6, 9, 35 à 40, 58 et 70 à 72).
- Contenu : 15 ; grappes, SXO et dérive : 11 ; liens entrants : 3 ; international : 1.

10 de ces 111 lignes exigent un service payant et ne s'outillent pas.

La grille est la plus forte là où elle a un nœud et un collecteur : canonical, sitemap, redirections, JSON-LD, orphelines, terrain. Elle est la plus faible sur la page elle-même. Des 46 lignes de `page_checks.py`, 5 recoupent des données que le crawler relève déjà (canonical absente, canonical ailleurs, noindex, Open Graph absent, JSON-LD invalide) et 41 manquent.

### Les 335 manquantes, en 25 grappes

Le tableau dit, pour chaque grappe, le nombre de lignes, celles qui se jouent sans accès, le nœud de la grille qui la porterait et la forme de versement. « Contrôle » veut dire un contrôle déterministe du crawler, en avertissement d'abord. « Règle écrite » veut dire un critère versé au référentiel, sans outil réaliste. Les lignes et fichiers de chaque grappe sont à l'annexe.

| Grappe | Lignes | Sans accès | Nœud porteur proposé | Forme |
|---|---|---|---|---|
| K5 Images : alt, poids, format réel, dimensions, chargement différé, doublons | 28 | 28 | 32 pour poids et format ; alt sans nœud | Contrôle |
| K17 Liens entrants : profil, ancres, liens toxiques, écart de liens | 27 | 2 | 39, 41, 43 | Écarter (index de liens absent) |
| K7 Qualité du contenu et signaux E-E-A-T | 26 | 26 | 51, 55, 57 | Règle écrite |
| K11 Mobile et expérience de page | 23 | 19 | 32 | Contrôle ; 4 lignes attendent un navigateur |
| K2 Balises de page et métadonnées | 23 | 23 | 31 et 50 | Contrôle |
| K12 International et hreflang | 23 | 23 | 21 et 31 | Contrôle |
| K15 SEO local | 23 | 21 | 60 à 64 | Règle écrite et contrôle de JSON-LD |
| K13 Agents IA et lisibilité machine | 21 | 18 | 59 | Contrôle |
| K16 E-commerce | 20 | 20 | 33, modèle e-commerce | Contrôle de JSON-LD Product |
| K20 Dérive entre deux relevés | 18 | 18 | run de suivi (`methode.md`, ligne 162) | Contrôle |
| K9 Sitemap | 16 | 16 | 34 | Contrôle |
| K21 Pages produites à l'échelle | 15 | 15 | 26, 64, 68 | Règle écrite (seuils non sourcés) |
| K8 Données structurées | 14 | 14 | 33 | Contrôle |
| K4 Forme des URL | 10 | 10 | 28 | Contrôle |
| K6 Liens et ancres | 8 | 8 | 14 | Contrôle |
| K1 Transport et en-têtes de sécurité | 7 | 7 | aucun : à créer ou à rattacher à 28 | Contrôle |
| K10 Rendu JavaScript | 7 | 7 | 27 et 28 | Contrôle avec `--rendu-js` |
| K23 API Google | 7 | 1 | 35 à 38, 32 | Voie connecteur en lecture seule |
| K3 Titres, structure, pagination | 6 | 6 | 27 et 28 | Contrôle |
| K14 Citabilité par les moteurs génératifs | 5 | 5 | 27 et 58 | Règle écrite |
| K25 IndexNow | 2 | 2 | 36 (mesure Google seulement) | Règle écrite |
| K18 Mots-clés et SERP | 2 | 2 | 2, 4, 20 | Règle écrite |
| K22 Pré-publication d'un article | 2 | 2 | aucun | Écarter (la forge n'écrit pas chez le site audité) |
| K24 Texte caché | 1 | 1 | 27 | Règle écrite |
| K19 Fonctions de SERP (SXO) | 1 | 1 | 2 | Règle écrite |
| Total | 335 | 295 | | |

Cinq grappes de contrôle, K2, K5, K8, K9 et K12, portent 104 vérifications qui se jouent sur du HTML, des en-têtes ou un sitemap. Le crawler de la forge ne relève ni la meta description, ni l'attribut `alt`, ni le viewport. Il ne lit ni les en-têtes de sécurité, ni la limite de 50 000 URL d'un sitemap. Ces termes n'y figurent pas (recherche du 14/12/2026).

### Les 3 contraires, en 2 règles

| # | L'extension prescrit | La règle en vigueur | Ligne |
|---|---|---|---|
| C1 | Soumettre une URL, seule ou par lot de 200, à l'API Indexing de Google | `referentiel/sources-donnees.md`, ligne 38 : « Le runtime n'a de toute façon aucune voie d'écriture chez Google » ; règle 1 de la ligne 53, « Lecture seule » | `seo-google:70`, `seo-google:71` |
| C2 | Seuils de Core Web Vitals écrits en dur (LCP 2,5 s, INP 200 ms, CLS 0,1) et datés « novembre 2026 » | grille, nœud 32 : seuils « à vérifier au run » ; `crux.py`, lignes 17 et 18 : aucun seuil numérique codé | `seo-technical:161`, `cwv-thresholds:8` à `10` |

C1 porte 2 lignes et C2 en porte 1. Le cas C2 ne dit pas que les seuils sont faux. Il dit que les copier dans la forge ferait vieillir un chiffre sans date de lecture, ce que le garde-fou 4 de `methode.md` (ligne 33) refuse.

### Ce qui sort du périmètre

81 lignes sortent du périmètre. Par accès, 59 n'exigent rien, dont 11 notes composites de 0 à 100 à pondération fixe. 17 passent par un service payant, 3 par un compte tiers, 1 par une clé gratuite et 1 par un navigateur. Par famille, trois dépassent 10 lignes : contenu, pages à l'échelle et publication (19), local (13), APIs Google et analytique tierce (12). Les lignes de contenu visent des productions (briefs, pages comparatives, publication dans un dépôt) et non un contrôle de site.

Les 11 notes composites ne sont pas contraires : la forge note des actions (`referentiel/scoring.md`, ligne 60), jamais un site entier. Un tel chiffre ne s'écrirait que sous l'étiquette `[T4 inféré]` (`methode.md`, ligne 25).

### Ce qui exige une API payante ou un compte tiers

La règle est dans `CLAUDE.md` du pilot, section Garde-fous : « Aucune API tierce payante hors Claude ». L'étude `output/03-etudes/2026-09/20260901-etude-opportunite-dataforseo.md` instruit déjà DataForSEO ; sa date de péremption, le 2026-10-01, est dépassée et elle n'est pas reprise.

| Accès exigé | Manquantes | Autres classes | Décision |
|---|---|---|---|
| Aucun | 295 | 31 vérifiées, 94 écrites, 59 hors périmètre, 1 contraire | versables |
| Clé gratuite de l'utilisateur (PageSpeed, CrUX, Knowledge Graph, Web Risk) ou aucune clé (Overpass, Common Crawl) | 8 | 1 vérifiée, 1 écrite, 1 hors périmètre | versables en option |
| Compte du client en lecture seule (Search Console) | 2 | 1 vérifiée, 4 écrites, 2 contraires | versables par la voie connecteur existante |
| Service payant ou index de liens (DataForSEO, Moz) | 23 | 10 écrites, 17 hors périmètre | écartés |
| Compte tiers (API Natural Language de Google, Bing Webmaster) | 3 | 2 écrites, 3 hors périmètre | écartés |
| Navigateur sans fenêtre (captures, parcours) | 4 | 1 hors périmètre | reportés |

Le classement « payant » suit la source que la skill nomme en premier. Pour les liens entrants, Moz offre une inscription gratuite à débit limité (`skills/seo-backlinks/SKILL.md`, lignes 21 et 264). C'est un compte tiers, et `sources-donnees.md`, ligne 34, range l'index de liens parmi les absents sans exception. Les 4 extensions que la consigne exclut (DataForSEO, Firecrawl, SE Ranking, génération d'images) ne sont pas versées. Firecrawl et SE Ranking n'ont pas de dossier sous `skills/` : leurs `SKILL.md` vivent sous `extensions/firecrawl/` et `extensions/seranking/`, et leurs contrôles n'ont pas été relevés.

### Deux écarts de seuil à trancher

Une vérification peut manquer par son seuil et non par son sujet. 2 cas le montrent. Les chaînes de redirection : l'extension demande 1 saut au plus (`seo-technical:144`), la grille demande aucune chaîne de plus de 2 sauts (nœud 28). Les pages de zone : l'extension demande plus de 60 % de contenu unique (`seo-local:143`, `quality-gates` ligne 9), la grille demande au moins 40 % (nœud 64). Aucun des deux seuils n'est sourcé par Google dans le dépôt lu. La grille garde les siens.

### Les jetons de robots IA

Le tableau de `skills/seo-geo/SKILL.md` (lignes 163 à 179) compte 17 jetons. `referentiel/agents-ia.json` en compte 15. Cinq manquent à la forge : `cohere-ai`, `Google-CloudVertexBot`, `Google-Agent`, `Google-GeminiNotebook` et `Google Messages`. Trois de la forge manquent à l'extension : `Amazonbot`, `meta-externalagent` et `Diffbot`. La différence est calculée, pas lue. Les 5 jetons ne s'ajoutent qu'après une vérification web datée, car le catalogue est une donnée périssable (loi n° 4) et date du 2026-08-12.

## 3. État de l'art daté

Une recherche du 14/12/2026 n'a trouvé aucune évaluation indépendante de l'exactitude de l'extension. La seule lecture tierce relevée est une mise en garde sur ce qu'il faut vérifier avant usage.

| Source | Date | Localisateur | Fait établi |
|---|---|---|---|
| Dépôt `AgriciDaniel/claude-seo` | 13/12/2026 | commit `ab9fe9f` ; `README.md`, `LICENSE`, `skills/`, `agents/` | licence MIT, copyright 2026 agricidaniel ; 30 dossiers de skills, 20 agents ; `v2.7.1` du 01/12/2026 ; 35 764 étoiles lues le 14/12/2026 par l'API GitHub |
| `README.md` de l'extension | 13/12/2026 (commit `ab9fe9f`) | lignes 40, 77 et 79 | selon l'auteur : audit en 10 à 15 minutes, 10 800 clics en 12 semaines du 23/03 au 12/06/2026. Aucun des deux chiffres n'est vérifié |
| Google Search Central, « Inside Googlebot » | 31/03/2026, mise à jour du 29/10/2026 | `developers.google.com/search/blog/2026/03/crawler-blog-post` | « Googlebot currently fetches up to 2MB for any individual URL (excluding PDFs) » ; 64 Mo pour les PDF ; la limite inclut les en-têtes. Page lue le 14/12/2026 |
| Google Search Central, page FAQPage | 08/05/2026 (entrée) | `developers.google.com/search/docs/appearance/structured-data/faqpage` | « This feature will no longer appear in Google Search starting May 7, 2026 ». Moitié de la page lue le 14/12/2026 |
| Towards AI, « Claude SEO Review: What to Verify Before Using the Claude Code Skill » | 30/09/2026 (état du dépôt relu) | `pub.towardsai.net/claude-seo-review-before-use-c28fd9e12a26` | tiers : un rapport de l'extension est une file d'enquête, pas une preuve. Relevé par recherche, page non rouverte |
| Forge, `gestes-google-verifies.md` | 2026-10-19 | version 1.0.0, sections 3 et 6 | Google écarte `llms.txt` et le découpage en morceaux (guide du 2026-07-10, rapporté) ; le fichier a reçu un ajout le 2026-12-05 sans que la revue annoncée pour le 2026-11-19 y soit consignée |
| Forge, `agents-ia.json` | 2026-08-12 | clé `date_verification` | 15 agents ; 4 mois sans revue |

## 4. Options — jeu fermé O0-O4

- **O0 — ne rien faire** : réfutée comme réponse complète, retenue pour l'installation. Le coût du statu quo est cité. La grille compte 0 nœud sur HTTPS, en-têtes de sécurité, balises de page, images et limites de sitemap (`grille-noeuds.md`, recherche du 14/12/2026). 335 vérifications d'un outil suivi par 35 764 étoiles ne sont ni jouées ni écrites. Ne pas installer l'extension ne coûte rien.
- **O1 — installer l'extension telle quelle**, par `install.sh` ou le plugin, chez le poste ou la forge. Coût : simple, court. Ce qu'elle exclut : toute maîtrise de ce qui tourne. Réfutée sur cinq faits.
  - Son environnement exige `beautifulsoup4`, `requests`, `lxml`, `playwright` et `trafilatura` (`requirements.txt`) ; `scripts/crawler.py` s'écrit « Python 3, bibliotheque standard uniquement » (ligne 21).
  - 8 agents sur 20 rendent FAIL au scan statique de la section 0.
  - Elle prescrit 3 lignes contraires (section 2 bis), dont l'écriture chez Google par l'API Indexing.
  - Elle note un site de 0 à 100 à 11 endroits, alors que la forge note des actions.
  - 81 de ses 563 vérifications sortent du périmètre et 26 exigent un accès que la Factory n'ouvre pas.
- **O2 — reprendre ses scripts `page_checks.py` et `transport_check.py`** dans la forge. Coût : moyen, court. Ce qu'elle exclut : la bibliothèque standard seule. `page_checks.py` compte 1 597 lignes et importe `parse_html` du dépôt ; `transport_check.py` compte 1 141 lignes et importe `requests`. Elle couvre 48 manquantes (41 de page, 7 de transport) et laisse 287 sans réponse. Non retenue : elle fait entrer une dépendance et un fork à suivre pour 48 vérifications sur 335.
- **O3 — verser les contrôles au référentiel de la forge, sans installer l'extension.** Contenu en quatre gestes.
  - Créer `referentiel/controles-claude-seo.md` : les 305 vérifications versables, chacune avec son nœud porteur, sa classe de preuve `[T1 observé]` et sa ligne source, et la notice MIT de l'amont.
  - Étendre `scripts/crawler.py` par vagues, en avertissement, avec une fixture rouge et une fixture verte par contrôle. La première vague prend K2, K3, K4, K6 et K8, dont les données sont déjà lues. La deuxième prend K9, K1, K12 et K13. La troisième prend K5, K10 et K20. Passer en bloquant seulement après une mesure du bruit sur les missions existantes.
  - Mettre à jour les données datées : 5 jetons à `agents-ia.json` et 2 gestes à `gestes-google-verifies.md` (limite de 2 Mo, retrait des résultats FAQ), après la vérification web du garde-fou 4.
  - Écarter nommément les 3 contraires, les 81 hors périmètre et les 26 manquantes à accès refusé.
  Coût : complexe, moyen. Ce qu'elle exclut : suivre l'amont sans relecture ; la comparaison se rejoue à chaque version de l'extension.
- **O4 — O3, plus l'ouverture d'un compte Moz et d'un compte Bing pour la grappe K17.** Coût : complexe, long. Ce qu'elle exclut : l'absence d'index de liens que `sources-donnees.md`, ligne 34, déclare sans exception, et la règle d'accès de la Factory. Réfutée : les 27 lignes de K17 supposent des comptes tiers pour un gain qui reste en `PY` à la grille (nœud 39).

## 5. Verdict

- **Option retenue** : O3.
- **Coût** : complexité complexe, durée moyenne. Chaque contrôle neuf exige ses fixtures et une mesure de bruit. La dette assumée : aucune mise à jour automatique de l'amont, et 8 skills écrits par des contributeurs dont la licence d'origine n'est pas établie.
- **Attribution** : le fichier `referentiel/controles-claude-seo.md` porte en pied « Claude SEO, © 2026 agricidaniel, licence MIT, commit `ab9fe9f`, contrôles adaptés » et la notice MIT en entier. La forge est elle-même sous MIT (`LICENSE`, « Copyright (c) 2026 Digit-AI »). Les 41 prompts FLOW, sous CC BY 4.0 de Daniel Agrici, ne sont pas repris. Les contrôles des skills `seo-drift` (Dan Colta), `seo-ecommerce` (Matej Marjanovic), `seo-cluster` (Lutfiya Miller), `seo-sxo` (Florian Schmitz) et `seo-content-brief` (puneetindersingh) citent leur auteur d'origine.
- **Candidature(s) émise(s)** : trois candidats en statut `candidat`, à inscrire par l'orchestrateur, car cette étude n'écrit qu'un fichier.
  - Créer `referentiel/controles-claude-seo.md` à la forge SEO, version 1.0.0.
  - Étendre `scripts/crawler.py` de la forge SEO en trois vagues d'avertissements.
  - Mettre à jour `agents-ia.json` et `gestes-google-verifies.md` après vérification datée, et rattraper la revue du 2026-11-19 restée sans suite.
- **Constat en passant, à inscrire en candidat séparé** : `referentiel/gestes-google-verifies.md`, ligne 88, annonce une revue le 2026-11-19. Le fichier garde l'en-tête « Version 1.0.0 — 2026-10-19 » (ligne 3) et le dernier commit qui le touche date du 2026-12-05 (`cf58032`).
- **Décision réservée à l'humain** : aucune. Insérer un nœud neuf à la grille, par exemple pour le transport et les en-têtes, changerait l'empreinte de la grille. `gestes-google-verifies.md`, ligne 93, réserve ce geste à une seconde étude qui réclame la même ligne. Il n'est pas proposé ici.
- **Plan de revue** : 2027-01-31. 3 mesures serviront de rendez-vous avec les faits.
  - Combien des 25 grappes sont devenues des contrôles joués, avec leur bruit mesuré.
  - L'extension a-t-elle changé de licence, de version ou de liste de jetons depuis `v2.7.1`.
  - Une seconde étude a-t-elle réclamé une ligne neuve de la grille, auquel cas l'insertion d'un nœud se rouvre.
- **Test rétro** : remontée Opérationnel, Tactique, Stratégie, Intention, jouée une question après l'autre.
  - « Quelles vérifications manquent ? » : les 335 manquantes, en 25 grappes, avec leurs lignes à l'annexe, plus les 111 écrites sans outil. Le geste de relevé remonte à la tactique « combler les écarts de la grille par des contrôles déterministes », puis à l'intention « savoir ce qui manque ».
  - « Lesquelles se versent, avec attribution, sans les extensions payantes ? » : les 305 versables, au référentiel de la forge, sous notice MIT. Les gestes de mise à jour des jetons et des gestes datés remontent à la stratégie « mesurer sans inventer » (garde-fous 1 et 4 de `methode.md`).
  - Les 3 contraires et les 26 accès refusés sont écartés nommément et remontent à la même stratégie, sans rupture. Aucun élément du verdict n'est retiré.

## Limites de l'étude

- Le classement de chaque ligne relève du jugement de l'auteur. Les lignes sont listées à l'annexe pour être contestées.
- Le relevé lit les titres, puces, lignes de tableau et identifiants. Les paragraphes de prose sans puce n'ont pas été relevés.
- 72 fichiers de références existent hors prompts FLOW ; 3 ont été lus pour leur contenu, 8 par leur titre, 61 pas du tout. Des 11 extensions de `extensions/`, seules DataForSEO, Bing, PostHog, Shopify et la génération d'images sont relevées, par leurs miroirs sous `skills/`. Ahrefs, Firecrawl, Matomo, Profound, SE Ranking et Unlighthouse ne le sont pas.
- Le catalogue de 563 lignes n'est pas versionné : cette étude n'écrit qu'un fichier. Il se rejoue par la lecture des lignes de l'annexe au commit `ab9fe9f`.
- 2 gestes datés de Google ont été rejoués le 14/12/2026 : la limite de 2 Mo et le retrait des résultats FAQ. Les autres sont rapportés et non vérifiés. Ce sont le retrait de HowTo, la liste des types de balisage retirés et le détournement du bouton Retour, appliqué depuis le 15/06/2026 selon l'outil.
- Le gain réel des 305 contrôles sur un audit de la forge : seul un essai sur une mission existante le mesure.

## Annexe — références des manquantes, par grappe

Chaque référence se lit `skill ligne` : le fichier est `skills/<skill>/SKILL.md`, ou `agents/<nom>.md` pour les agents, au commit `ab9fe9f`.

- K1 : 7 vérifications sur 6 lignes sources. seo-technical 115, 116, 117, 123 ; seo-page 48 ; seo-content 64.
- K2 : 23 vérifications sur 11 lignes sources. seo-technical 149 ; seo-page 43, 45, 46, 51, 85, 109 ; seo-content-brief 134 ; agent seo-content 33, 57 ; seo/references/quality-gates 73.
- K3 : 6 vérifications sur 4 lignes sources. seo-technical 110 ; seo-page 44 ; seo-content 95, 98.
- K4 : 10 vérifications sur 5 lignes sources. seo-technical 142, 145, 146 ; seo-page 49 ; seo-programmatic 56.
- K5 : 28 vérifications sur 24 lignes sources. seo-page 47, 120, 121, 126 ; seo-content 101 ; seo-images 25, 26, 27, 28, 30, 48, 73, 77, 85, 104, 118, 120, 147, 157, 166, 182, 187, 199, 200.
- K6 : 8 vérifications sur 6 lignes sources. seo-page 48, 96 ; seo-content 107, 108, 113 ; seo-cluster 187.
- K7 : 26 vérifications sur 24 lignes sources. seo-technical 109 ; seo-page 52, 100, 101, 102, 103 ; seo-content 26, 27, 60, 70, 81, 85, 89, 92, 122, 128, 204 ; seo-geo 104, 130, 131 ; seo-content-brief 96, 158 ; agent seo-content 18, 22.
- K8 : 14 vérifications sur 14 lignes sources. seo-page 116 ; seo 160, 161 ; seo-schema 28, 30, 53, 54, 55, 56, 57, 58, 59, 169 ; seo-maps 225.
- K9 : 16 vérifications sur 16 lignes sources. seo-sitemap 42, 43, 44, 45, 46, 47, 48, 63, 67, 71, 72, 76, 92, 96, 101 ; seo-programmatic 131.
- K10 : 7 vérifications sur 7 lignes sources. seo-technical 174, 177, 178, 197, 198, 199, 200.
- K11 : 23 vérifications sur 21 lignes sources. seo-technical 30, 125, 150, 151, 152, 154, 155, 156 ; seo-page 50, 129, 130, 131 ; agent seo-performance 43, 44, 50, 59 ; seo/references/cwv-thresholds 21 ; agent seo-visual 25, 58, 64, 70.
- K12 : 23 vérifications sur 23 lignes sources. seo-page 45 ; seo-hreflang 26, 31, 37, 43, 53, 97, 102, 119, 120, 137, 148, 239, 240, 254, 255, 256, 258, 259, 272, 280 ; seo-hreflang/references/machine-translation-qa 1 ; seo-hreflang/references/locale-formats 1.
- K13 : 21 vérifications sur 20 lignes sources. seo-technical 100, 220 ; seo-geo 153, 176 ; seo-agentic 45, 77, 82, 83, 85, 86, 87, 89, 90, 91, 92, 93, 94 ; seo-ecommerce 340 ; seo-agentic/references/lighthouse-agentic-category 1 ; seo-ecommerce/references/ucp-universal-commerce-protocol 1.
- K14 : 5 vérifications sur 5 lignes sources. seo-geo 88, 105, 107, 132, 358.
- K15 : 23 vérifications sur 23 lignes sources. seo-local 83, 86, 91, 106, 109, 138, 139, 144, 146, 147, 152, 153, 154, 193, 194, 196, 201, 202 ; seo-maps 105, 131, 159, 172 ; seo/references/local-schema-multilocation 1.
- K16 : 20 vérifications sur 20 lignes sources. seo-ecommerce 51, 57, 63, 68, 76, 77, 82, 83, 84, 85, 234, 256, 271, 272, 273, 274, 275, 276, 278, 297.
- K17 : 27 vérifications sur 27 lignes sources. seo-backlinks 24, 63, 64, 65, 77, 97, 98, 99, 100, 111, 112, 113, 114, 115, 116, 119, 120, 121, 122, 133, 149, 164, 173, 179, 180 ; seo-bing 36, 37.
- K18 : 2 vérifications sur 2 lignes sources. seo-audit 27 ; seo-cluster 95.
- K19 : 1 vérification sur 1 ligne source. seo-sxo 61.
- K20 : 18 vérifications sur 18 lignes sources. seo-drift 41 ; seo-drift/references/comparison-rules 12, 18, 24, 30, 36, 42, 48, 54, 66, 72, 78, 84, 90, 96, 108, 114, 120.
- K21 : 15 vérifications sur 15 lignes sources. seo 154 ; seo-programmatic 31, 32, 43, 44, 66, 78, 79, 80, 81, 92, 141 ; seo-competitor-pages 59, 65, 167.
- K22 : 2 vérifications sur 2 lignes sources. seo-publish 162, 167.
- K23 : 7 vérifications sur 7 lignes sources. seo-audit 204 ; seo-google 65, 68, 69, 76, 80, 81.
- K24 : 1 vérification sur 1 ligne source. seo-content 166.
- K25 : 2 vérifications sur 2 lignes sources. seo-technical 205 ; seo-bing 40.
