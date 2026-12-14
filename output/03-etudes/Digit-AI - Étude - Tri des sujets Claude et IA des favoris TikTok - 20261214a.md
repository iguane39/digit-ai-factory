---
role: tri des favoris TikTok ajoutés depuis le tri du 30/11/2026, avec la pertinence d'une étude d'opportunité pour chaque sujet Claude et IA
destinataire: humain
---

# Tri des sujets Claude et IA des favoris TikTok — 20261214a

Sur 125 favoris de la page du 14/12, 22 sont neufs. 16 parlent de Claude ou d'IA et donnent 15 sujets ; 4 sortent du filtre ; 2 restent non qualifiés, faute de légende et de couverture qui disent leur sujet.

Un sujet mérite une étude poussée : l'extension Claude SEO, 29 sous-skills et 20 agents qui auditent un site, à comparer à la grille de `digit-ai-forge-seo-geo`. Un sujet se tranche sans étude : l'agent de prospection Sellbird vérifie les adresses et suit les réponses, 2 gestes qui manquent au produit `digit-ai-prospection` ; le constat lui revient. Un sujet est à écarter, confier les tâches de Claude à l'API de DeepSeek. Les 12 autres restent sans suite, dont 5 déjà couverts par une étude du 30/11 ou du 05/12.

Demande d'origine : le chemin de la page, « input\05-entrants-media\iguane39 (@iguane39) _ TikTok.html », sans autre consigne. Le filtre « Claude et IA » et la grille sont ceux des tris du 02/11, du 09/11 et du 30/11, rejoués par le skill `tri-de-sujets`.

## Ce qui a été lu

La page porte 125 favoris après dédoublonnage, et 7 liens hors liste, ceux du panneau de notifications, qui ne sont pas des sujets. 103 favoris étaient déjà rangés : 29 le 30/11, 6 le 09/11, 34 le 02/11 et 34 le 19/10. Une recherche indépendante des 125 identifiants dans les fichiers de tri redonne 103. Restent 22 contenus neufs, lus ainsi :

- la légende de la page, pour les 22 ;
- l'image de couverture du dossier `_files`, pour 8 : les favoris dont la légende ne nomme pas son sujet ;
- la source primaire, pour 9 : 7 dépôts GitHub lus par leur API et leur README, l'étude d'Anthropic et le billet de Google, le 14/12.

Aucun favori n'a été téléchargé. La page a été déplacée de `input/05-entrants-media/` vers `input/Tiktok/`, ignoré par git, sous le nom `iguane39 (@iguane39) _ TikTok - 20261214.html` : elle porte des adresses signées de votre session. Le détail des 22 reste dans `input/Tiktok/rangement-20261214.json`, ignoré par git.

## Les 103 favoris déjà triés

Ils gardent le verdict de leur tri, comme le 09/11 et le 30/11 (D-184 (a)) : ce tri ne les a pas relus.

- 29 triés le 30/11 : `output/03-etudes/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261130j.md`.
- 6 triés le 09/11 : `output/03-etudes/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261109c.md`.
- 34 triés le 02/11 : `output/03-etudes/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261102e.md`.
- 34 triés le 19/10 : `output/03-etudes/20261019-tri-opportunites-favoris-tiktok.md`.

## Le tableau

Les lignes vont du verdict le plus engageant au moins engageant. Les étoiles et les dates viennent de l'API GitHub, relevée le 14/12.

| Élément abordé | Vidéos | Pertinence d'une étude | Motif |
|---|---|---|---|
| Claude SEO : une extension libre pour Claude Code, 29 sous-skills et 20 agents spécialisés, qui audite un site, son SEO technique et sa lisibilité par les moteurs IA, puis rend un plan classé | [@renaldvie_](https://www.tiktok.com/@renaldvie_/video/7718309546917236001) | Étude poussée | Licence MIT, 35 757 étoiles, dernier envoi le 13/12/2026 selon l'API GitHub. Fonctionne sans clé payante ; DataForSEO et Firecrawl n'y sont que des extensions. Aucun existant trouvé dans `digit-ai-forge-seo-geo` ni au pilot (termes : claude-seo, seo-skill). Le gain se mesure contre la grille de la forge, comme Modern Web Guidance contre le socle HTML le 30/11 (`output/03-etudes/Digit-AI - Étude - Modern Web Guidance pour la Factory - 20261130h.md`). Les 10 800 clics du site de l'auteur restent son chiffre. |
| Sellbird : un agent libre de prospection qui trouve l'entreprise et le décideur, vérifie l'adresse, écrit et envoie le courriel, puis suit les réponses, sur l'abonnement Claude ou ChatGPT | [@unefille.ia](https://www.tiktok.com/@unefille.ia/video/7717775849373617447) | Décision directe | Licence AGPL-3.0, 11 045 étoiles, dernier envoi le 12/12/2026. Chaque envoi attend l'accord de l'utilisateur, sauf pilote automatique. Le produit `digit-ai-prospection` prépare les messages et un associé les envoie lui-même (`digit-ai-prospection/README.md`) : la vérification d'adresse et le suivi des réponses de Sellbird lui manquent. Décision : remettre ce constat au produit, à qui revient le choix. L'AGPL impose de publier le code d'un service modifié. |
| Étude d'Anthropic « Working with AI » : 66 entretiens dans 58 entreprises clientes ; la valeur la plus forte vient d'une réorganisation du travail | [@nate.b.jones](https://www.tiktok.com/@nate.b.jones/video/7718960346505039118) | Sans suite | Publiée le 23/11/2026. Deux entreprises seulement ont vu un poste supprimé par l'automatisation ; les deux tiers embauchent moins. L'échantillon n'est « ni aléatoire ni représentatif » selon les auteurs. Matière d'argumentaire pour une propale, aucun geste pour une forge ; aucun existant trouvé (termes : Working with AI, 58 companies). |
| mcpfs d'OpenAI : monter un serveur MCP comme un dossier de fichiers, chaque outil devenant un script | [@melvynx.dev](https://www.tiktok.com/@melvynx.dev/video/7717629130539306262) | Sans suite | Le README le dit « developer demo and not production ready », et il exige Linux et FUSE : rien à lancer sur ce poste Windows. Le besoin voisin, servir des skills par MCP, a été étudié le 30/11 : `output/03-etudes/Digit-AI - Étude - Skills servis par MCP pour la Factory - 20261130g.md`, verdict O0. Licence Apache-2.0, 3 925 étoiles. |
| Construire des dossiers de skills plutôt que des agents, selon des chercheurs d'Anthropic cités par Business Insider | [@jakevanclief](https://www.tiktok.com/@jakevanclief/video/7715688294071291188), [@melvynx.dev](https://www.tiktok.com/@melvynx.dev/video/7717629130539306262) | Sans suite | C'est déjà l'architecture du parc : la chaîne de conception se joue par skills (`INVENTAIRE.md`, ligne 20), et les agents nommés de `.claude/agents/` n'y portent qu'un rôle et un contrat. Aucun fait neuf. |
| Harness² de Google Research : un agent qui améliore son propre harnais à chaque tâche | [@vladojoinee](https://www.tiktok.com/@vladojoinee/video/7714836848056634644) | Sans suite | Étudié le 05/12 : `output/03-etudes/Digit-AI - Étude - Methode Harness2 pour la Factory - 20261205a.md`, suivi de 2 essais (`Digit-AI - Note - Essai Harness2 sur digit-ai-pdf - 20261205b.md` et `Digit-AI - Note - Second essai Harness2 sur digit-ai-page-html - 20261206a.md`). Aucun fait neuf. |
| « Search Console de ChatGPT » : voir combien de fois ChatGPT cite son entreprise | [@votresitepro](https://www.tiktok.com/@votresitepro/video/7715548875284663574) | Sans suite | C'est le Business Hub de « Businesses in ChatGPT », étudié le 30/11 : `output/03-etudes/Digit-AI - Étude - Fiche d entreprise dans ChatGPT pour la Factory - 20261130i.md`, versé à `digit-ai-forge-seo-geo/referentiel/fiche-entreprise-chatgpt.md`. Aucun fait neuf. |
| Récapitulatif des annonces d'Anthropic de novembre : Claude Apps, MCP, Code Mode, /ship, Whiteboards, Sheets, Data, Meetings, conseiller Fable | [@melvynx.dev](https://www.tiktok.com/@melvynx.dev/video/7714970524157365526) | Sans suite | Les 10 annonces ont été jugées une à une le 30/11 : `output/03-etudes/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261130j.md`. Aucun fait neuf. |
| ARTEX : un cadre libre de tests d'intrusion autonome, mené par plusieurs agents IA | [@guardia_school](https://www.tiktok.com/@guardia_school/video/7714010882241465633) | Sans suite | Licence AGPL-3.0, 6 434 étoiles. Le README le réserve aux cibles possédées ou autorisées par écrit. Il exige Docker et une clé d'API Anthropic ou OpenAI : une dépense d'API que l'abonnement ne couvre pas. L'étude du 02/11 sur une plateforme de tests d'intrusion autorisés (`output/03-etudes/Digit-AI - Etude - Opportunite plateforme pentest autorise automatise - 20261102p.md`) conclut SOUS-CONDITION. Faits neufs, à lire si elle reprend : ARTEX accepte une clé Anthropic, que la règle « aucune API tierce payante hors Claude » permet, et publie un guide de défense et de détection. |
| Rust Anything : un skill qui vérifie un portage en Rust contre le programme qu'il remplace | [@ia_irl](https://www.tiktok.com/@ia_irl/video/7716487068217642279) | Sans suite | Licence MIT, 16 609 étoiles, créé le 16/11/2026. L'agent écrit le Rust ; l'outil enregistre le comportement d'origine et compare. Les scripts du parc sont en Node et aucun ne bute sur sa vitesse : aucun existant trouvé, et aucun besoin (termes : rust, portage). Le gain « divisé par 4 » est selon l'auteur. |
| wacrm : un CRM WhatsApp libre, que Claude Code règle pour répondre et trier les messages | [@melvynx.dev](https://www.tiktok.com/@melvynx.dev/video/7716899409442737430) | Sans suite | Licence MIT, 4 729 étoiles ; Next.js, Supabase et l'API officielle de WhatsApp Business. Aucun produit de l'écosystème ne travaille WhatsApp : aucun existant trouvé (termes : WhatsApp, CRM). À reprendre si un client le demande. |
| Une pile Rust pour coder avec un agent : Dioxus, axum, Turso et Codex | [@tech.reef](https://www.tiktok.com/@tech.reef/photo/7718514667152313607) | Sans suite | Avis d'un compte, sans mesure. Le socle reste neutre de pile et ses pages sans framework (`references/BEST-PRACTICES-HTML.md`, ligne 56) ; aucun produit n'est en Rust. |
| Changer le plan d'un appartement en maquette 3D interactive par Claude | [@unefille.ia](https://www.tiktok.com/@unefille.ia/video/7716563166745873703) | Sans suite | Un prompt d'usage grand public, idée reprise d'un autre compte. Aucun existant trouvé et aucun geste pour une forge (termes : maquette 3D, plan). |
| Codes de retouche photo pour ChatGPT : /linkedin, /4KScale, /Restore et autres | [@unefille.ia](https://www.tiktok.com/@unefille.ia/video/7717461529872026919), [@hadrien.ia](https://www.tiktok.com/@hadrien.ia/video/7716943246512966945) | Sans suite | La première légende le dit : « Ce ne sont pas des commandes officielles, juste des raccourcis de prompt ». La génération d'images de la Factory passe par le skill `delegue-a-codex-et-gemini`. |
| Confier à DeepSeek les tâches simples de Claude Code, par un sous-agent branché sur son API | [@agentmorphy](https://www.tiktok.com/@agentmorphy/video/7717721630990011681) | À écarter | Le code délégué part chez un fournisseur tiers payant : `CLAUDE.md`, section Garde-fous, « Aucune API tierce payante hors Claude ». La délégation à d'autres modèles passe déjà par les abonnements, par le skill `delegue-a-codex-et-gemini`. |

## L'étude proposée

**Claude SEO contre la grille de `digit-ai-forge-seo-geo`.** Question : quelles vérifications de l'extension manquent à la grille de la forge (`referentiel/grille-noeuds.md`), et lesquelles s'y versent avec attribution, sans les extensions payantes ? Le seuil tient par l'objet durable, le référentiel de la forge. La méthode est celle de Modern Web Guidance le 30/11 : relever chaque vérification, la classer en déjà vérifiée, écrite sans oracle, manquante ou hors périmètre.

## Ce qui sort du filtre, et un constat en passant

4 favoris sortent du filtre : des idées de cadeaux, de l'humour politique, une erreur de calcul en cuisine et les propriétés de plateforme de la Search Console. Le dernier ne parle pas d'IA, mais il concerne `digit-ai-forge-seo-geo`. Depuis le 29/07/2026, la Search Console suit les publications Instagram, TikTok, X et YouTube dans la recherche Google, Discover et Google News, « globally available to everyone » selon le billet de Google. Le référentiel `referentiel/gestes-google-verifies.md` de la forge ne le décrit pas : aucune occurrence de « plateforme » ni de « platform ».

## Les 2 favoris non qualifiés

2 favoris, publiés par @henriexploria et @chlo.mrd_, n'ont qu'une légende d'appel (« Commente “Client” », « lien de mon guide en bio »). Leurs couvertures montrent un visage et un sous-titre sans sujet. Les écouter demande un téléchargement, que les conditions de TikTok interdisent : la décision D-283 vous est posée, comme D-253 le 30/11. Sans réponse, ils restent non qualifiés au rangement, et le prochain tri les reprend.

## Limite à garder en tête

La règle de verdict reste celle du 02/11, avec le score minimal de 14 : rejouée à l'aveugle sur 14 études, elle s'accorde 7 fois avec leur résultat réel. Un « Sans suite » veut dire « rien ne presse ». Les chiffres repris d'une vidéo, comme le gain « divisé par 4 » de Rust Anything, sont selon l'auteur.

Sources primaires consultées le 14/12/2026 : [Claude SEO](https://github.com/AgriciDaniel/claude-seo), [Sellbird](https://github.com/ethanplusai/sellbird), [Working with AI](https://www.anthropic.com/research/working-with-ai), [mcpfs](https://github.com/openai/mcpfs), [Harness²](https://github.com/google-research/harness2), [ARTEX](https://github.com/jiwoochris/artex-global), [Rust Anything](https://github.com/erkamyaman/rust-anything), [wacrm](https://github.com/ArnasDon/wacrm), [propriétés de plateforme de la Search Console](https://developers.google.com/search/blog/2026/07/platform-properties-social-video-guide).
