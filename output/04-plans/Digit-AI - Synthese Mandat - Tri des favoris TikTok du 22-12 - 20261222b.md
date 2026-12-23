---
destinataire: humain
---

# Synthèse Mandat — tri des favoris TikTok du 22/12 (22/12/2026)

## 0. Synthèse d'ouverture

Les favoris TikTok du 22/12 sont triés : sur 95, 18 étaient neufs, et 10 parlent de Claude ou d'IA, pour 9 sujets. Un seul mérite une étude : le skill Hire Your McK, qui rend une présentation de stratégie avec la source de chaque chiffre dans un classeur à part. 2 valent un essai court : agent-desktop de Vercel, qui laisse un agent agir dans les applications du poste, et les skills de Wondel.ai, tirés de livres de marketing et de design. Treg est écarté, parce que c'est un service tiers payant à l'appel. Les 5 autres restent sans suite. Un favori reste illisible sans l'écouter : c'est la seule décision qui vous revient.

Livré : [Tri des sujets Claude et IA des favoris TikTok, 22/12](output/03-etudes/old/Digit-AI%20-%20%C3%89tude%20-%20Tri%20des%20sujets%20Claude%20et%20IA%20des%20favoris%20TikTok%20-%2020261222d.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261222d.md)

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 22/12/2026, de 08:45 à 08:54, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2, skill `tri-de-sujets`, 1 agent `relecteur` pour le test du lecteur.

Usage (déduit) : le porteur choisit, parmi les sujets Claude et IA de ses favoris neufs, ceux qu'il fait étudier ou essayer, sans rouvrir les vidéos.

## 2. Verdict en une ligne

Tri à PASS par `oracle-tri-de-sujets` sur 18 entrées et 9 lignes : 1 étude poussée, 2 essais courts, 5 sans suite, 1 à écarter ; `oracle-ecriture` à PASS.

## 3. Décisions attendues

Répondez par exemple « 316b ».

> **D-316 — Le tri peut-il télécharger et écouter le favori TikTok du 22/12 resté illisible, celui de @chase_ai_, alors que les conditions de TikTok interdisent l'extraction automatisée ?**
>
> - **De quoi s'agit-il** : 1 des 18 favoris neufs n'a qu'une légende d'appel, qui promet « une nouvelle technique de prompt » pour Claude sans la nommer. Sa couverture ne montre qu'un visage.
> - **Le problème** : il parle de Claude, mais rien ne dit de quelle technique. Le télécharger s'écarte des conditions de TikTok ; vos réponses 182b, 253b et 283b l'ont accepté pour les seuls favoris qu'elles nommaient.
> - **Pourquoi vous** : c'est une question de doctrine envers les conditions d'un tiers, et un téléchargement ne se défait pas.
> - **Recommandation : (b)** — vous avez choisi l'écoute les 3 fois précédentes, et le module Python `yt_dlp` répond sur ce poste. Source consultée : la rangée TikTok de `references/PLATEFORMES-RESEAUX.md` et le tri du 14/12 ; options portées par [cette synthèse](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Tri%20des%20favoris%20TikTok%20du%2022-12%20-%2020261222b.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Ne pas télécharger | Le favori reste non qualifié au fichier de rangement, et le prochain tri le reprend | Nul | Possible : choisir (b) ou (c) plus tard |
| (b) Télécharger ce favori | Je le télécharge une fois par le module Python `yt_dlp`, le transcris en local, lis ses images, puis le range ; le tableau sort à l'indice suivant | Simple × court | Impossible pour le téléchargement ; la transcription se supprime |
| (c) Vous le regardez | Vous ouvrez la vidéo dans vos favoris et me dites en une phrase de quoi elle parle ; je la range | Simple × court, 1 minute de votre temps | Possible : rien n'est téléchargé |

> **Comment faire pour la troisième option** : dans vos favoris TikTok, ouvrez la vidéo de @chase_ai_ du 18/12, puis écrivez-moi son sujet en une phrase.
>
> **Sans réponse** : (a), rien n'est téléchargé.

Une décision plus ancienne attend encore sa réponse, hors de ce tri ; elle est reposée telle qu'elle a été posée le 16/11, dans [la synthèse du 16/11](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2016-11%20-%2020261116a.md) :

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

D-303 et D-304, posées le 18/12, attendent aussi leur réponse. Leurs options ne sont dans aucun fichier de ce poste : ce tri les rappelle sans pouvoir les reposer.

## 4. Traité

- **Lecture de la page.** 95 favoris après dédoublonnage, et 6 liens d'un autre panneau écartés. Les 18 neufs sont les 18 premiers de la page ; le 19e est le premier favori du tri du 14/12.
- **Les 18 neufs.** Légende lue pour les 18, couverture pour 6. Rien n'a été téléchargé. 10 retenus, 7 hors du filtre (récit de marque, ergonomie, prise de parole, carrière, création de contenu, orientation), 1 non qualifié.
- **Sources primaires.** 3 dépôts GitHub lus par leur API et leur README le 22/12 : Hire Your McK (MIT, 2 102 étoiles), agent-desktop (Apache-2.0, 29 414 étoiles) et les skills de Wondel.ai (MIT, 3 705 étoiles). 3 recherches web pour Treg, Qwen Image 2.1 et la vidéo de GPT-6.3 Astra.
- **Existant cherché avant de noter.** 3 sujets sont déjà couverts : Sellbird par TF-3189, les notes en dépôt de fichiers par l'étude du wiki du 19/10, la vidéo produite par du code par le skill `clip-de-presentation` et l'étude du 19/10.
- **Rangement des fichiers.** La page et son dossier sont déplacés de `input/05-entrants-media/` vers `input/Tiktok/`, ignoré par git, comme les pages précédentes : elle porte des adresses signées de votre session. Le fichier de rangement y est aussi.
- **Enregistrement et publication.** Le tri et cette synthèse partent dans un seul commit, poussé sous le GO permanent du pilot (R-38 §6). Le registre des décisions et le journal des relectures restent hors du commit : ils portent aussi des entrées d'autres sessions, non enregistrées.

Test du lecteur : réussi après 5 correction(s). Un agent `relecteur` a pu choisir l'étude et les 2 essais avec le tri seul ; ses manques sont corrigés dans le tri : la question de D-316, les scores, les 3 sujets déjà couverts, le compte des hors filtre et le statut du non qualifié.

Mesuré sur : `input/Tiktok/rangement-20261222.json`, relu à 08:51, périmètre 18 entrées.

## 5. Non traité

- **Le favori illisible de @chase_ai_** — motif : decision, son écoute attend D-316.
- **Les 60 favoris déjà triés** — motif : hors_perimetre, ils gardent leur verdict (D-184 (a)).
- **17 favoris plus anciens, absents des tris publiés** — motif : hors_perimetre, un tri publié ne cite pas les favoris sortis du filtre, et leurs fichiers de rangement sont sur l'autre poste, hors de git. Ils sont tous plus bas dans la page que le premier favori du tri du 14/12 ; 3 sont les hors filtre que ce tri décrit. Ce tri les tient pour déjà rangés, sans preuve fichier par fichier.
- **Le coût de l'étude et des 2 essais** — motif : hors_perimetre, le relecteur l'a relevé comme manque ; le tri ne chiffre pas un travail qu'il ne lance pas.

## 6. Écarts à la lettre

- La demande ne portait que le chemin de la page ; le filtre « Claude et IA » et la grille sont repris des 4 tris précédents.
- Les 2 vidéos de @henriexploria ne nomment pas leur source. Le dépôt de Wondel.ai leur est rapproché par les titres lus sur les couvertures : 7 de marketing et 9 de design, tous présents au dépôt.

## 8. Prochaines actions

Ordre : l'étude d'abord, parce qu'elle seule peut changer un skill en service ; les 2 essais ensuite, chacun tient en une séance.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Mener l'étude Hire Your McK contre le skill `digit-ai-pptx` et le run de conseil | à lancer | neuve | auto_ia | hors_mandat : la demande trie les sujets, elle ne lance pas d'étude | `gabarits/ETUDE-OPPORTUNITE.md`, question à la section « L'étude proposée » du tri | si rien n'est fait : les présentations de conseil restent sans classeur de sources par diapositive, ce qu'un skill libre fait déjà |
| A-2 | Essayer agent-desktop sur ce poste Windows, sur une présentation ouverte dans PowerPoint | à lancer | neuve | auto_ia | hors_mandat : l'essai installe un paquet npm sur le poste | mesure à la section « Les 2 essais proposés » du tri | si rien n'est fait : la Factory ignore si un agent peut vérifier un livrable dans son application, sans API ni clé |
| A-3 | Essayer 2 skills de Wondel.ai sur une page d'accueil déjà critiquée | à lancer | neuve | auto_ia | hors_mandat : l'essai installe des skills tiers dans une copie de travail | mesure à la section « Les 2 essais proposés » du tri | si rien n'est fait : on ne sait pas si ces méthodes voient ce que `critique-le-design` ne voit pas |

Réponse recommandée : 316b, 221a, A1, A2, A3

## 9. Traces

- Tri : `output/03-etudes/old/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261222d.md`.
- Rangement, ignoré par git : `input/Tiktok/rangement-20261222.json`.
- Page lue, ignorée par git : `input/Tiktok/iguane39 (@iguane39) _ TikTok - 20261222.html`.
- Oracles : `oracle-tri-de-sujets` PASS (18 entrées, 9 lignes), `oracle-ecriture` PASS.
- Question D-316 posée au porteur, qui tranche ; elle est inscrite au registre des décisions du pilot
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Tri des favoris TikTok du 22-12 - 20261222b.md`.
- Sources lues le 22/12/2026 : listées en fin du tri, 8 adresses.
