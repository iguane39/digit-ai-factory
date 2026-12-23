---
destinataire: humain
---

# Synthèse Mandat — tri des favoris TikTok du 30/11 (30/11/2026)

## 0. Synthèse d'ouverture

Les favoris TikTok du 30/11 sont triés : sur 95, 29 étaient neufs, et 22 parlent de Claude ou d'IA, pour 21 sujets. Trois méritent une étude. Le premier : les skills servis par MCP (le protocole qui branche des outils sur Claude), qui changeraient la façon dont le parc installe ses skills. Le deuxième : les règles web de Google Chrome, face à celles du socle HTML. Le troisième : la fiche d'entreprise dans ChatGPT, nouveau canal de visibilité pour les produits. Quatre se tranchent par un essai court, et quatorze restent sans suite. Deux favoris restent illisibles sans les écouter : c'est la seule décision qui vous revient. Le tri est publié.

Livré : [Tri des sujets Claude et IA des favoris TikTok, 30/11](output/03-etudes/old/Digit-AI%20-%20%C3%89tude%20-%20Tri%20des%20sujets%20Claude%20et%20IA%20des%20favoris%20TikTok%20-%2020261130e.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261130e.md)

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 30/11/2026, de 15:54 à 16:13, heure de Paris relevée par `date`. Session pilote Claude Opus 5.5, skill `tri-de-sujets`, 2 agents de recherche web en Sonnet.

Intention : trier les favoris TikTok neufs de la page du 30/11 et dire, pour chaque sujet Claude et IA, si une étude d'opportunité changerait une décision.

Test rétro : chaque favori neuf finit retenu, hors filtre ou non qualifié avec son motif, et chaque sujet retenu porte un verdict que l'oracle recalcule.

## 2. Verdict en une ligne

Tri à PASS par `oracle-tri-de-sujets` sur 29 entrées et 21 lignes : 3 études poussées, 4 essais courts, 14 sans suite ; `oracle-ecriture` à PASS.

## 3. Décisions attendues

Répondez par exemple « 253a ».

> **D-253 — Le tri peut-il télécharger et écouter les 2 favoris TikTok du 30/11 restés illisibles, sans légende et avec une couverture qui ne dit pas leur sujet, alors que les conditions de TikTok interdisent l'extraction automatisée ?**
>
> - **De quoi s'agit-il** : 2 des 29 favoris neufs n'ont aucune légende. La couverture du premier, publié par @philosophaire, montre un dessin animé sous-titré « the » ; celle du second, publié par @rudy.io, un visage filmé dehors, sans texte.
> - **Le problème** : rien ne dit s'ils parlent d'IA. Les télécharger s'écarte des conditions de TikTok ; votre réponse 182b l'avait accepté pour un seul favori, le 09/11, et ne vaut que pour lui.
> - **Pourquoi vous** : c'est une question de doctrine envers les conditions d'un tiers, et un téléchargement ne se défait pas.
> - **Recommandation : (a)** — 2 favoris sur 29, dont les noms d'auteur évoquent la philosophie et un récit filmé, ont peu de chances de changer le tableau. Source consultée : la rangée TikTok de `references/PLATEFORMES-RESEAUX.md` et le tri du 09/11.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Ne pas télécharger | Les 2 favoris restent non qualifiés au fichier de rangement, et le prochain tri les reprend | Nul | Possible : choisir (b) ou (c) plus tard |
| (b) Télécharger ces 2 favoris | Je les télécharge une fois par `yt-dlp`, les transcris en local, lis leurs images, puis les range ; le tableau sort à l'indice suivant | Simple × court | Impossible pour le téléchargement ; les transcriptions se suppriment |
| (c) Vous les regardez | Vous ouvrez les 2 vidéos dans vos favoris et me dites en une phrase de quoi elles parlent ; je les range | Simple × court, 2 minutes de votre temps | Possible : rien n'est téléchargé |

> **Comment faire pour la troisième option** : dans vos favoris TikTok, ouvrez la vidéo de @philosophaire et celle de @rudy.io, puis écrivez-moi leur sujet en une phrase chacune.
>
> **Sans réponse** : (a), rien n'est téléchargé.

Rappels des décisions encore ouvertes :

- D-231 : confier à Codex et Antigravity le code borné de Produit-79, posée le 21/11 à 17:36, inchangée.
- D-246 : jetons de pages HTML du dépôt marketing sur la charte du socle, posée le 26/11 à 15:09, inchangée.

## 4. Traité

- **Lecture de la page.** 95 favoris après dédoublonnage, et 7 liens du panneau de notifications écartés. 66 étaient déjà triés : 6 le 09/11, 35 le 02/11 et 25 le 19/10 ; une recherche indépendante des 95 identifiants dans les 3 tris redonne 66.
- **Les 29 neufs.** Légende lue pour les 29, couverture pour 10. Rien n'a été téléchargé. 22 retenus, 5 hors du filtre (fiscalité, retraites, archéologie, une agence de freelances, cotisations patronales), 2 non qualifiés.
- **Sources primaires.** 2 agents ont relu, le 30/11, les annonces d'Anthropic, d'OpenAI, de Google et de Cloudflare, et les dépôts GitHub par leur API. 3 affirmations des vidéos ne tiennent pas : « MCP 2.0 » n'est pas un nom officiel, les « 10 règles de prompting de Fable 5.2 » n'ont aucune source, et la part de corrections annulées « divisée par deux » chez SpaceX n'est étayée nulle part.
- **Existant cherché avant de noter.** 6 sujets sont déjà couverts : ASD-STE100, étudiée le 22/11 sur la même vidéo ; l'interview « Grill me » ; les corrections en contrôles déterministes, doctrine des oracles ; les signes d'une interface générée, déjà jugés par `oracle-slop` ; une explication générale des skills ; motion.dev et shadcn, déjà en conflit avec le socle.
- **Ce que le tri a appris au passage.** Fable 5.2 est publiée depuis le 09/11, alors que `references/MODELES-EN-SERVICE.json` nomme encore Fable 5.1 : l'essai Fable 5.2 en conseiller porte ce re-test. Code Mode pourrait faire passer des appels d'outils hors des hooks du pilot : son essai commence par ce contrôle.
- **Rangement des fichiers.** La page de favoris et son dossier sont déplacés de `input/05-entrants-media/` vers `input/Tiktok/`, ignoré par git, comme les pages du 09/11 : la liste dit vos centres d'intérêt et le pilot est public. Le fichier de rangement y est aussi.
- **Enregistrement et publication.** Commit `272fd7b6`, poussé sous le GO permanent du pilot (D-54 (b)) avec le commit `cfa92f94` d'une autre session, déjà enregistré ; `git rev-list` rend 0 de chaque côté.

Relecture d'intention : sert, consignée sous RI-20261130-09, 3 écarts mineurs. 2 relèvent de vous et sont déjà sur la table : le filtre « Claude et IA », repris des tris du 02/11 et du 09/11, et les 2 favoris suspendus à D-253. Le troisième est le déplacement de la page, annoncé ci-dessus.

## 5. Non traité

- **Les 2 favoris illisibles** — motif : decision, leur écoute attend D-253.
- **La réservation de D-253 au registre des décisions** — motif : hors_perimetre, `decisions/REGISTRE.jsonl` porte aussi 10 entrées d'autres sessions non enregistrées ; elle partira avec leur prochain commit.
- **Les 66 favoris déjà triés** — motif : hors_perimetre, ils gardent leur verdict comme le 09/11 (D-184 (a)).

## 8. Prochaines actions

Ordre : les essais d'abord, parce qu'ils sont courts et sans dépense connue ; les études ensuite, parce qu'elles demandent plus de lecture.

| Sélecteur | Action | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|
| A-1 | Jouer les 4 essais courts : Fable 5.2 en conseiller, Code Mode, serveur MCP de data.gouv.fr, requêtes longues de Search Console | neuve | auto_ia | hors_mandat : la demande trie les sujets, elle ne lance ni essai ni étude | section « Les 4 essais proposés » du tri | si rien n'est fait : le référentiel des modèles reste sur Fable 5.1, et Code Mode reste non jugé face aux hooks |
| A-2 | Mener les 3 études poussées : skills servis par MCP, Modern Web Guidance, fiche d'entreprise dans ChatGPT | neuve | auto_ia | hors_mandat : la demande trie les sujets, elle ne lance ni essai ni étude | `gabarits/ETUDE-OPPORTUNITE.md` | si rien n'est fait : la mise à jour Google de décembre et la bêta ChatGPT avancent sans position de la Factory |

Réponse recommandée : 253a, A1

## 9. Traces

- Tri : `output/03-etudes/old/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261130e.md`, commit `272fd7b6`, publié.
- Rangement, ignoré par git : `input/Tiktok/rangement-20261130.json`.
- Page lue, ignorée par git : `input/Tiktok/iguane39 (@iguane39) _ TikTok. - 20261130ahtml.html`.
- Oracles : `oracle-tri-de-sujets` PASS (29 entrées, 21 lignes), `oracle-ecriture` PASS (2 221 mots).
- Décision : D-253, réservée puis reformulée pour 2 favoris, à `decisions/REGISTRE.jsonl`.
- Relecture d'intention : `RI-20261130-09`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Tri des favoris TikTok du 30-11 - 20261130e.md`.
- Sources lues le 30/11/2026 : listées en fin du tri, 16 adresses.
