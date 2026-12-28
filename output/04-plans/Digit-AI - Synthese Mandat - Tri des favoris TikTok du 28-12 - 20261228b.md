---
destinataire: humain
---

# Synthèse Mandat — tri des favoris TikTok du 28/12 (28/12/2026)

## 0. Synthèse d'ouverture

Les favoris TikTok du 28/12 sont triés : sur 114, 21 étaient neufs, et 10 parlent de Claude ou d'IA, pour 9 sujets. Un seul mérite une étude : les habitudes de travail publiées le 23/12 par le créateur de Claude Code, qui dit travailler presque entièrement dans le cloud. 2 valent un essai court : T3 Code, une interface commune à Claude Code, Codex et Antigravity, et Archify, qui dessine le plan d'un dépôt avec ses défauts d'architecture. Un constat sur le contenu SEO écrit par IA est inscrit au registre pour la forge SEO. Les 5 autres sujets restent sans suite. Il vous reste à dire si l'étude et les 2 essais se lancent.

Livré : [Tri des sujets Claude et IA des favoris TikTok, 28/12](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Tri%20des%20sujets%20Claude%20et%20IA%20des%20favoris%20TikTok%20-%2020261228a.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261228a.md)

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 28/12/2026, de 09:26 à 09:36, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2, skill `tri-de-sujets`, 1 agent `relecteur` pour le test du lecteur.

Usage (déduit) : le porteur choisit, parmi les sujets Claude et IA de ses favoris neufs, ceux qu'il fait étudier ou essayer, sans rouvrir les vidéos.

## 2. Verdict en une ligne

Tri à PASS par `oracle-tri-de-sujets` sur 21 entrées et 9 lignes : 1 étude poussée, 2 essais courts, 1 décision directe, 5 sans suite ; `oracle-ecriture` à PASS.

## 3. Décisions attendues

Ce tri ne pose aucune décision neuve. Une décision plus ancienne attend encore sa réponse, hors de ce tri ; elle est reposée telle qu'elle a été posée le 16/11, dans [la synthèse du 16/11](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2016-11%20-%2020261116a.md). Répondez par exemple « 221a ».

> **D-221 — Faut-il rouvrir l'exclusion « Pas de vidéo » de references/RUN-RESEAU.md pour publier sur LinkedIn les clips déjà jugés par oracle-clip ?**
> - **De quoi s'agit-il** : le document qui règle le run d'animation de votre réseau, `references/RUN-RESEAU.md`, exclut la vidéo, au motif qu'aucun outil ne la produit.
> - **Le problème** : depuis le 10/11, le skill `clip-de-presentation` produit des MP4 jugés par `oracle-clip`, et un produit en porte 28. Vous avez demandé le 12/11 de les publier. Le motif de l'exclusion est devenu faux, et aucun contrôle du run ne juge une publication vidéo.
> - **Pourquoi vous** : c'est une publication sur un réseau et un changement de doctrine du run.
> - **Recommandation : (a)** — c'est ce que vous avez demandé le 12/11, et les clips passent déjà leur oracle. Source consultée : `references/RUN-RESEAU.md`, section des exclusions, et le retour RP-213 de Produit-81.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Rouvrir | la publication d'un clip jugé PASS par `oracle-clip` entre au run, avec le même accord par semaine que les textes | une campagne d'un lot au pilot | rétablir l'exclusion |
| (b) Réécrire le motif | l'exclusion reste, avec son vrai motif ; rien ne se publie | une ligne du document | rouvrir plus tard |
| (c) Laisser | l'exclusion garde un motif faux | aucun | trancher à tout moment |

> **Sans réponse** : l'exclusion reste, et les clips ne se publient pas.

3 décisions sur la revue de soi, D-337 à D-339, ont été réservées ce matin à 09:34 par une autre session, encore ouverte. Sa restitution les pose avec leurs options ; ce tri ne les demande pas.

## 4. Traité

- **Lecture de la page.** 114 favoris après dédoublonnage, et 6 liens d'un autre panneau écartés. Les 21 neufs sont les 21 premiers de la page.
- **Les 21 neufs.** Légende lue pour les 21, couverture pour 7. Rien n'a été téléchargé depuis TikTok. 10 retenus, 11 hors du filtre, aucun non qualifié.
- **Sources primaires.** 2 dépôts GitHub lus par leur API et leur README le 28/12 : T3 Code (MIT, 114 689 étoiles) et Archify (Apache-2.0, 114 796 étoiles). 4 recherches web : le fil du créateur de Claude Code, la mesure de Hugging Face sur les harnais, Sakana AI, la page de Google sur le contenu écrit par IA.
- **Existant cherché avant de noter.** 2 sujets sont déjà couverts : le poids du harnais par l'étude Harness² du 05/12, les 9 skills de design par l'essai des skills de Wondel.ai du 22/12.
- **Constat inscrit au registre.** Le référentiel des gestes Google de la forge SEO ne cite pas la page de Google sur le contenu écrit par IA : TF-3506, en candidat, par `todo/journaliser.mjs`, `oracle-todo` à PASS avant et après.
- **Les 93 favoris anciens.** 69 ont un verdict dans un tri publié, 17 sont rangés hors du filtre dans les fichiers de ce poste, 7 sont les hors filtre du tri du 22/12, rapprochés par leur légende.
- **Rangement des fichiers.** La page et son dossier sont déplacés de `input/05-entrants-media/` vers `input/Tiktok/`, ignoré par git, comme les pages précédentes : elle porte des adresses signées de votre session. Le fichier de rangement y est aussi.
- **Enregistrement et publication.** Le tri et cette synthèse partent dans un seul commit, poussé sous le GO permanent du pilot (R-38 §6). La ligne du registre est partie dans le commit `cbdd63ad` d'une autre session, qui a enregistré le registre entre-temps.

Test du lecteur : réussi après 5 correction(s). Un agent `relecteur` a pu choisir l'étude, les 2 essais et la décision avec le tri seul. Ses 5 manques sont corrigés dans le tri : la règle du score, les 12 points du fil, ce que décide l'essai de T3 Code, les termes de recherche de l'existant et 4 identifiants non expliqués. Les étoiles des 2 dépôts, qu'il jugeait suspectes, ont été relevées une seconde fois par l'API GitHub.

Mesuré sur : `input/Tiktok/rangement-20261228.json`, relu à 09:36, périmètre 21 entrées.

## 5. Non traité

- **Les 93 favoris déjà rangés** — motif : hors_perimetre, ils gardent leur verdict (D-184 (a)).
- **Le fil d'origine du créateur de Claude Code** — motif : hors_perimetre, il est publié sur X et n'a pas été lu ; le tri s'appuie sur 2 articles qui le résument, et l'étude proposée commence par le lire.
- **Le coût de l'étude et des 2 essais** — motif : hors_perimetre, le tri ne chiffre pas un travail qu'il ne lance pas.

## 6. Écarts à la lettre

- La demande ne portait que le chemin de la page ; le filtre « Claude et IA » et la grille sont repris des 5 tris précédents.
- La vidéo sur Archify ne donne pas l'adresse du dépôt. Il lui est rapproché par la description : plan sur une page, dépendances, boucles, fonctions trop complexes.
- La ligne des arbres de travail déclare le seuil « gain-preuve », que la règle de l'oracle impose pour un gain de 3 et une preuve de 1. Son score de 12 la laisse sans suite.

## 8. Prochaines actions

Ordre : l'étude d'abord, parce qu'elle seule touche la façon dont les sessions de la Factory tournent ; les 2 essais ensuite, chacun tient en une séance.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Mener l'étude des habitudes du créateur de Claude Code contre l'étude du 19/10 sur Projects | à lancer | neuve | auto_ia | hors_mandat : la demande trie les sujets, elle ne lance pas d'étude | `gabarits/ETUDE-OPPORTUNITE.md`, question à la section « L'étude proposée » du tri | si rien n'est fait : les conditions de reprise de Projects restent non relues alors que son auteur y a porté 95 % de son travail, selon la presse |
| A-2 | Essayer T3 Code sur ce poste, sur un dépôt d'essai sans donnée de client | à lancer | neuve | auto_ia | hors_mandat : l'essai installe une application sur le poste | mesure à la section « Les 2 essais proposés » du tri | si rien n'est fait : la Factory ignore si une interface commune aux 3 agents respecte ses hooks |
| A-3 | Essayer Archify sur une copie de travail du pilot | à lancer | neuve | auto_ia | hors_mandat : l'essai installe un skill tiers dans une copie de travail | mesure à la section « Les 2 essais proposés » du tri | si rien n'est fait : on ne sait pas si ce diagnostic voit des défauts d'architecture qu'aucun oracle du pilot ne signale |

Réponse recommandée : 221a, A1, A2, A3

## 9. Traces

- Tri : `output/03-etudes/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261228a.md`.
- Rangement, ignoré par git : `input/Tiktok/rangement-20261228.json`.
- Page lue, ignorée par git : `input/Tiktok/iguane39 (@iguane39) _ TikTok - 20261228.html`.
- Oracles : `oracle-tri-de-sujets` PASS (21 entrées, 9 lignes), `oracle-ecriture` PASS.
- Registre : TF-3506 créé en candidat pour `digit-ai-forge-seo-geo`.
- Capture et fil enregistrés : C-3bc32d27-1 et F-3bc32d27-1, par `scripts/capture.mjs`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Tri des favoris TikTok du 28-12 - 20261228b.md`.
- Sources lues le 28/12/2026 : listées en fin du tri, 7 adresses.
