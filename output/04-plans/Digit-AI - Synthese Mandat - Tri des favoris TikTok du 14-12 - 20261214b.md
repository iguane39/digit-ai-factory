---
destinataire: humain
---

# Synthèse Mandat — tri des favoris TikTok du 14/12 (14/12/2026)

## 0. Synthèse d'ouverture

Les favoris TikTok du 14/12 sont triés : sur 125, 22 étaient neufs, et 16 parlent de Claude ou d'IA, pour 15 sujets. Un seul mérite une étude : l'extension Claude SEO, 29 sous-skills et 20 agents qui auditent un site, face à la grille de la forge SEO. Un autre se tranche sans étude : l'agent de prospection Sellbird vérifie les adresses et suit les réponses, 2 gestes qui manquent au produit de prospection. Confier les tâches de Claude à l'API de DeepSeek est écarté, parce que le code partirait chez un tiers payant. Les 12 autres restent sans suite. Deux favoris restent illisibles sans les écouter : c'est la seule décision qui vous revient.

Livré : [Tri des sujets Claude et IA des favoris TikTok, 14/12](output/03-etudes/old/Digit-AI%20-%20%C3%89tude%20-%20Tri%20des%20sujets%20Claude%20et%20IA%20des%20favoris%20TikTok%20-%2020261214a.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261214a.md)

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 14/12/2026, de 09:08 à 09:28, heure de Paris relevée par `date`. Session pilote Claude Opus 5.5, skill `tri-de-sujets`, 1 agent de lecture web et 2 relectures d'intention en agent `verificateur`.

Intention : trier les favoris TikTok neufs de la page du 14/12 et dire, pour chaque sujet Claude et IA, si une étude d'opportunité changerait une décision.

Test rétro : chaque favori neuf finit retenu, hors filtre ou non qualifié avec son motif, et chaque sujet retenu porte un verdict que l'oracle recalcule.

## 2. Verdict en une ligne

Tri à PASS par `oracle-tri-de-sujets` sur 22 entrées et 15 lignes : 1 étude poussée, 1 décision directe, 12 sans suite, 1 à écarter ; `oracle-ecriture` à PASS.

## 3. Décisions attendues

Répondez par exemple « 283b ».

> **D-283 — Le tri peut-il télécharger et écouter les 2 favoris TikTok du 14/12 restés illisibles, sans légende utile et avec une couverture qui ne dit pas leur sujet, alors que les conditions de TikTok interdisent l'extraction automatisée ?**
>
> - **De quoi s'agit-il** : 2 des 22 favoris neufs n'ont qu'une légende d'appel. Celle de @henriexploria dit « Commente “Client” » pour recevoir un guide d'installation, et sa couverture montre un visage sous-titré « Tu peux demander ». Celle de @chlo.mrd_ dit « lien de mon guide en bio », et sa couverture montre une personne qui tient un micro.
> - **Le problème** : rien ne dit s'ils parlent d'IA. Les télécharger s'écarte des conditions de TikTok ; vos réponses 182b du 09/11 et 253b du 30/11 l'ont accepté pour les seuls favoris qu'elles nommaient.
> - **Pourquoi vous** : c'est une question de doctrine envers les conditions d'un tiers, et un téléchargement ne se défait pas.
> - **Recommandation : (b)** — vous avez choisi l'écoute les 2 fois précédentes, et celle du 30/11 a fait entrer au tableau un sujet qui méritait une étude. Le guide d'installation de @henriexploria laisse penser à un outil. Source consultée : la rangée TikTok de `references/PLATEFORMES-RESEAUX.md` et le tri du 30/11 ; options portées par [cette synthèse](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Tri%20des%20favoris%20TikTok%20du%2014-12%20-%2020261214b.md).

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Ne pas télécharger | Les 2 favoris restent non qualifiés au fichier de rangement, et le prochain tri les reprend | Nul | Possible : choisir (b) ou (c) plus tard |
| (b) Télécharger ces 2 favoris | Je les télécharge une fois par le module Python `yt_dlp`, les transcris en local, lis leurs images, puis les range ; le tableau sort à l'indice suivant | Simple × court | Impossible pour le téléchargement ; les transcriptions se suppriment |
| (c) Vous les regardez | Vous ouvrez les 2 vidéos dans vos favoris et me dites en une phrase de quoi elles parlent ; je les range | Simple × court, 2 minutes de votre temps | Possible : rien n'est téléchargé |

> **Comment faire pour la troisième option** : dans vos favoris TikTok, ouvrez la vidéo de @henriexploria et celle de @chlo.mrd_, puis écrivez-moi leur sujet en une phrase chacune.
>
> **Sans réponse** : (a), rien n'est téléchargé.

Aucune autre décision n'est ouverte : D-281 et D-282 ont reçu leur réponse ce matin à 09:09, au registre `decisions/REGISTRE.jsonl`.

## 4. Traité

- **Lecture de la page.** 125 favoris après dédoublonnage, et 7 liens du panneau de notifications écartés. 103 étaient déjà triés : 29 le 30/11, 6 le 09/11, 34 le 02/11 et 34 le 19/10 ; une recherche indépendante des 125 identifiants dans les fichiers de tri redonne 103.
- **Les 22 neufs.** Légende lue pour les 22, couverture pour 8, source primaire pour 9. Rien n'a été téléchargé. 16 retenus, 4 hors du filtre (cadeaux, humour politique, cuisine, Search Console des réseaux sociaux), 2 non qualifiés.
- **Sources primaires.** 7 dépôts GitHub lus par leur API et leur README le 14/12, l'étude d'Anthropic « Working with AI » et le billet de Google sur les propriétés de plateforme, lus par un agent. 2 chiffres des vidéos ne se vérifient pas : le gain « divisé par 4 » de Rust Anything et les 10 800 clics du site de l'auteur de Claude SEO restent selon leur auteur. Rust Anything compte 16 609 étoiles, au-delà des « +14 000 » de la vidéo.
- **Existant cherché avant de noter.** 5 sujets sont déjà couverts : mcpfs par l'étude des skills servis par MCP du 30/11, Harness² par l'étude du 05/12 et ses 2 essais, la « Search Console de ChatGPT » par l'étude de la fiche d'entreprise du 30/11, le récapitulatif d'Anthropic par le tri du 30/11, et « des skills plutôt que des agents » par l'architecture du parc.
- **Rangement des fichiers.** La page et son dossier sont déplacés de `input/05-entrants-media/` vers `input/Tiktok/`, ignoré par git, comme les pages précédentes : elle porte des adresses signées de votre session. Le fichier de rangement y est aussi.
- **Relecture d'intention.** La première relecture, RI-20261214-01, a relevé un ajout : un constat sur la Search Console, porté par un favori hors filtre. Il est sorti de l'étude et devient l'action A-3. La seconde, RI-20261214-02, rend « sert », avec 3 écarts mineurs : 2 touchent vos choix et sont sur la table (le déplacement de la page, D-283), le troisième est la phrase qui décrit le favori hors filtre.
- **Enregistrement et publication.** Commits `28c0ea06` et `c975a3ff`, poussés sous le GO permanent du pilot (D-54 (b)) avec 2 commits d'une autre session déjà enregistrés ; `git rev-list` rend 0 commit de retard sur `origin/main`. Cette synthèse part dans un commit à part.

Relecture d'intention : sert après 1 passe.

Mesuré sur : `input/Tiktok/rangement-20261214.json`, relu à 09:25, périmètre 22 entrées.

## 5. Non traité

- **Les 2 favoris illisibles** — motif : decision, leur écoute attend D-283.
- **La réservation de D-283 au registre des décisions** — motif : hors_perimetre, `decisions/REGISTRE.jsonl` porte aussi des entrées d'une autre session non enregistrées ; elle partira avec leur prochain commit.
- **Les 103 favoris déjà triés** — motif : hors_perimetre, ils gardent leur verdict comme le 09/11 et le 30/11 (D-184 (a)).

## 6. Écarts à la lettre

- La demande ne portait que le chemin de la page ; le filtre « Claude et IA » et la grille sont repris des 3 tris précédents.
- La relecture a aussi jugé ajoutées les sections « L'étude proposée » et « Limite à garder en tête ». Elles restent : le skill `tri-de-sujets` exige la question d'une étude poussée, et les 3 tris précédents portent la même limite.
- L'avertissement R-7 bis demandait de ranger sous `old\` les tris du 02/11, du 09/11 et du 30/11. Ils restent en place : ce ne sont pas des versions de ce tri, chacun porte un autre lot de favoris, et ce tri renvoie à leur chemin.

## 8. Prochaines actions

Ordre : la remise des constats d'abord, parce qu'elle est courte ; l'étude ensuite, parce qu'elle demande la lecture des 29 sous-skills.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Mener l'étude Claude SEO contre la grille de `digit-ai-forge-seo-geo` | à lancer | neuve | auto_ia | hors_mandat : la demande trie les sujets, elle ne lance pas d'étude | `gabarits/ETUDE-OPPORTUNITE.md`, question à la section « L'étude proposée » du tri | si rien n'est fait : la forge SEO ignore ce que fait l'extension la plus suivie du domaine, 35 757 étoiles |
| A-2 | Inscrire au registre, pour le produit de prospection, la vérification d'adresse et le suivi des réponses de Sellbird | à lancer | neuve | auto_ia | hors_mandat : aucun mandat déclaré chez le produit, le constat passe par le registre du pilot | `todo/journaliser.mjs` | si rien n'est fait : le produit ne voit pas l'outil qui fait déjà ce qui lui manque |
| A-3 | Inscrire au registre, pour `digit-ai-forge-seo-geo`, les propriétés de plateforme de la Search Console, absentes de `referentiel/gestes-google-verifies.md` | à lancer | neuve | auto_ia | hors_mandat : constat porté par un favori hors filtre, sorti de l'étude par la relecture | `todo/journaliser.mjs` | si rien n'est fait : l'audit SEO d'un client ignore la mesure Google de ses publications sociales, ouverte à tous depuis le 29/07/2026 |

Réponse recommandée : 283b, A1, A2, A3

## 9. Traces

- Tri : `output/03-etudes/old/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261214a.md`, commits `28c0ea06` et `c975a3ff`.
- Rangement, ignoré par git : `input/Tiktok/rangement-20261214.json`.
- Page lue, ignorée par git : `input/Tiktok/iguane39 (@iguane39) _ TikTok - 20261214.html`.
- Oracles : `oracle-tri-de-sujets` PASS (22 entrées, 15 lignes), `oracle-ecriture` PASS.
- Décision : D-283, réservée à `decisions/REGISTRE.jsonl`.
- Relectures d'intention : `RI-20261214-01` (dérive, corrigée) et `RI-20261214-02` (sert).
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Tri des favoris TikTok du 14-12 - 20261214b.md`.
- Sources lues le 14/12/2026 : listées en fin du tri, 9 adresses.
