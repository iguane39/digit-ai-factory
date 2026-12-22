---
destinataire: humain
---

# Synthèse Conseil — Prompt SWOT de la Factory passé au crible L99 (22/12/2026)

## 0. Synthèse d'ouverture

Votre prompt est réécrit et prêt à lancer. Il valait 30 sur 100 ; sa troisième version obtient 89,5 de 2 relecteurs qui ne connaissaient pas l'analyse, et ils n'y relèvent plus de défaut grave. Il garde votre cible « 100 fois », mais il fait mesurer chaque usage quotidien avant d'annoncer un facteur, et il oblige chaque entrée du SWOT à citer un fait. Votre constat se vérifie en grande partie : environ 60 % des sujets du registre viennent d'un retour de produit, et moins de 4 % des mécanismes par lesquels la Factory s'observe elle-même. Il vous reste à lire les 11 écarts entre vos mots et le prompt, repris au bloc 6, puis à répondre « A1 » pour lancer le diagnostic. Trois décisions déjà posées attendent aussi votre réponse.

Livré :
- [Prompt du diagnostic SWOT Actions de la Factory](output/04-plans/Digit-AI%20-%20Prompt%20-%20SWOT%20Actions%20de%20la%20Factory%20-%2020261222g.md) (C:\dev\digit-ai-factory\output\04-plans\Digit-AI - Prompt - SWOT Actions de la Factory - 20261222g.md)
- [Revue L99 du prompt SWOT de la Factory](output/03-etudes/Digit-AI%20-%20Revue%20-%20Prompt%20SWOT%20de%20la%20Factory%20passé%20au%20crible%20L99%20-%2020261222l.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Revue - Prompt SWOT de la Factory passé au crible L99 - 20261222l.md)

## 1. En-tête d'identification

Revue L99 (analyse d'un prompt en 8 couches successives), en mode boucle, sur le pilot `digit-ai-factory`, le 22/12/2026, de 21:55 à 23:03, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 9 agents : 6 relecteurs aveugles, 2 vérificateurs, 1 lecteur.

Demande, dans vos mots : « Optimise le prompt : Réalise une analyse approfondie de la Factory et ses forges, et construis un SWOT Actions sur le principe de l'image […] ».

Usage (déduit) : le porteur lit les 11 écarts à la lettre, puis lance le diagnostic par le sélecteur de l'action, sans réécrire le prompt.

## 2. Verdict en une ligne

Prompt réécrit noté 89,5 sur 100 à l'aveugle (89 et 90), contre 30 pour l'original ; 0 bloquant et 0 majeur retenus à la passe 3 ; journal de boucle à PASS pour `oracle-boucle-l99.mjs`.

## 3. Décisions attendues de l'humain

Le seul bloquant qui retient la suite :

- Le diagnostic SWOT de la Factory est à l'arrêt ; il attend votre lecture des 11 écarts à la lettre et votre réponse « A1 » ; sans réponse, rien n'est lancé et le prompt réécrit reste dans son fichier.

Ce tour ne pose aucune décision nouvelle. Trois décisions posées par d'autres sessions attendent votre réponse ; les voici en entier. Répondez par exemple « 303a, 304a, 320a ».

> **D-303 — Ouvre-t-on une voie de lecture en clair pour une liste fermée de clés non secrètes d'un fichier d'environnement (comme NODE_PATH), que la garde des fichiers d'environnement refuse aujourd'hui ? (TF-3267)**
>
> - **De quoi s'agit-il** : la garde qui refuse toute lecture d'un fichier `.env` depuis le 21/10/2026, et son outil de lecture masquée `env-masque.mjs`, qui ne rend que les noms des clés.
> - **Le problème** : une clé sans secret, un chemin comme `NODE_PATH`, n'a aucune voie de lecture : chez Produit-81 le 17/12/2026, la session l'a devinée depuis `.env.example`. Ouvrir une voie, même sur une liste fermée, crée la première exception à une garde qui n'en a aucune.
> - **Pourquoi vous** : doctrine, c'est l'assouplissement d'une garde de sécurité que vous avez décidée, et la règle de précédence du pilot interdit d'assouplir sans vous.
> - **Recommandation : (a)** — une liste fermée, écrite et datée au pilot, ne laisse passer que des clés sans secret par nature, et supprime la devinette. Source consultée : [la fiche de décision du sujet, au registre](todo/TODO.jsonl), et le lot `input/00-retours/Produit-81 - RETOURS - 20261217b.md`.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Liste fermée de clés lisibles en clair | `env-masque --valeur <CLE>` rend la valeur des seules clés d'une liste écrite au pilot (NODE_PATH, PATH, PORT, NODE_ENV, LOG_LEVEL) et refuse toute autre clé ; la garde ne change pas | Non chiffré par la fiche | Possible : vider la liste |
| (b) Garder la garde fermée | Aucune valeur ne se lit ; une session qui a besoin d'une clé non secrète la lit dans `.env.example` ou la demande | Nul | Sans objet |

> **Sans réponse** : (b), la garde reste fermée.

> **D-304 — Que fait-on des 2 copies anciennes du contrôle de pages HTML (client-a-page-html et digit-ai-page-html 1.1.0) qui vivent dans les plugins synchronisés de votre compte claude.ai et rendent PASS des pages que le socle refuse ? (TF-3291)**
>
> - **De quoi s'agit-il** : les skills importés à la main dans votre compte claude.ai, que chaque session reçoit en plus des skills des forges : `digit-ai-page-html` 1.1.0, avec 155 lignes de contrôle, et la charte du client Client-A en version ancienne.
> - **Le problème** : chez Produit-81 le 17/12/2026, le contrôle de ces copies a rendu PASS sur 4 pages que le socle 1.69.0 des forges refuse, avec 20 échecs bloquants sur la seule page d'accueil. Une session ne sait pas laquelle des 2 versions elle appelle, et le pilot ne peut pas modifier les skills de votre compte.
> - **Pourquoi vous** : irreversible, ces skills vivent dans votre compte claude.ai, et les retirer est un geste que vous seul pouvez faire.
> - **Recommandation : (a)** — les versions des forges sont à jour et jugées ; les copies du compte ne le sont plus. Source consultée : [la fiche de décision du sujet, au registre](todo/TODO.jsonl), et le lot `input/00-retours/Produit-81 - RETOURS - 20261217f.md`.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Retirer `digit-ai-page-html` et `digit-ai-fiches-html` du compte, remplacer la charte Client-A par la 1.3.0 | Les sessions n'ont plus que les versions des forges ; la charte 1.3.0, qui joue le juge entier du socle, est prête dans le canal confidentiel | Non chiffré par la fiche | Possible : réimporter les anciennes copies dans le compte |
| (b) Ne rien changer | Les 2 versions coexistent, et une session peut encore juger une page avec le contrôle de 155 lignes | Nul | Sans objet |

> **Sans réponse** : (b), rien ne change dans votre compte.

> **D-320 — Complète-t-on ISTO pour qu'il transpose à nouveau une demande en stratégie, tactique et opérations et vérifie le fil dans les 2 sens ?**
>
> - **De quoi s'agit-il** : ISTO est la méthode du noyau qui fait servir l'intention d'une demande plutôt que sa lettre. Sa version 3.1.1 capture l'usage du résultat et fait tester le livrable par un lecteur. Elle ne transpose plus la demande et ne vérifie plus le fil.
> - **Le problème** : vos 3 objectifs demandent la transposition et le fil. La version 2.1 les portait, mais sa chaîne était écrite puis rejouée par son auteur, sous 20 règles bloquantes : 1 seule cascade pour 6 produits, selon la revue du 20/12. La rétablir telle quelle referait ce défaut.
> - **Pourquoi vous** : doctrine, c'est une loi du noyau, et le choix revient sur vos réponses 308b et 312a.
> - **Recommandation : (a)** — elle garde ce que la version 3 a gagné, la capture, le lecteur indépendant et la mesure, et rend le fil sous une forme d'une page, vérifiée par un autre que l'auteur. Source consultée : [la synthèse qui pose cette décision](output/04-plans/Digit-AI%20-%20Synthese%20Conseil%20-%20ISTO%20face%20a%20ses%203%20objectifs%20-%2020261222f.md), bloc 3.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Compléter par une version 3.2 | Une session écrit le projet de référentiel 3.2 avec les 5 actions de la fiche et leurs contreparties ; le Trio (Claude, Codex et Gemini) le challenge ; vous validez le texte avant toute application | Moyen × moyen | Possible : rien ne s'applique avant votre accord sur le texte |
| (b) Déclencher la capture seulement | Les actions 1 et 5 de la fiche s'appliquent : la capture écrite à la réception, et la mesure ; la transposition et le fil restent hors d'ISTO | Moyen × court | Possible : par les enregistrements du dépôt |
| (c) Rétablir la cascade de la version 2.1 | Le contrôle bloquant à 20 règles revient pour les produits, tel qu'avant le 20/12 | Moyen × court | Possible : par les enregistrements du dépôt |
| (d) Attendre la revue du 19/01/2027 | ISTO 3.1.1 reste tel quel ; la revue juge la capture et le test du lecteur, pas le fil | Nul | Possible : choisir une autre option plus tard |

> **Sans réponse** : (d), rien ne change dans ISTO.

## 4. Traité — avec sa preuve

Ce tour a analysé votre prompt, l'a réécrit 3 fois sous relecture aveugle, puis a rangé ses livrables et enregistré le tout au dépôt du pilot.

**Le prompt**

- Prompt d'origine noté 30 sur 100, avec 1 bloquant et 12 majeurs : son critère « 100x » n'a ni mesure de départ ni définition.
  - preuve : rubrique du chapitre 1 de la revue ; votre constat mesuré sur `todo/TODO.jsonl`, où 1 521 sujets sur 2 538 (59,9 %) viennent d'un retour de produit, par un classement approché.
- Prompt réécrit noté 80, puis 88, puis 89,5 par 2 relecteurs neufs à chaque passe ; les passes 2 et 3 sont préférées 2 voix sur 2 à la version d'avant.
  - preuve : `oracle-boucle-l99.mjs` rend PASS sur le journal de boucle, exit 0.
- 13 majeurs retenus au recompte, 13/13 fermés, 0 écarté.
  - preuve : chaque défaut porte sa commande de recompte et son résultat au journal.
- 12 défauts créés par les réécritures, relevés par 2 vérificateurs avant la relecture aveugle, dont 1 bloquant : 10/12 repris dans le texte, 2 sans effet sur l'exécution.
  - preuve : détail par passe au journal, rubrique de la vérification de clôture.
- 3 retouches finales, non relues à l'aveugle : un saut de ligne, les vues du registre que git ignore, le lieu du brouillon de la restitution.
  - preuve : `references/TODO-FORGE.md`, ligne 10, dit que les vues du registre ne sont plus versionnées.

**Les livrables**

- Revue en 8 chapitres et fichier du prompt seul, rangés sous `C:\dev\digit-ai-factory\output\`.
  - preuve : `check_markdown.py` PASS et `oracle-ecriture.mjs` PASS sur les 2 fichiers, avec des avertissements de longueur de phrase sur la revue.
- Test du lecteur : réussi
  - preuve : tenu par un agent `relecteur`, pas par le Trio ; il a accompli l'usage et répondu aux 5 questions, et ses 8 remarques sont reprises dans la revue ; consigné sous `RI-20261222-02`.

**Le registre et la publication**

- 2 constats en passant inscrits en candidat : TF-3328, la règle des mandats ne dit rien d'un mandat mené au pilot ; TF-3329, l'outil de relecture donne un identifiant déjà pris quand la suite du jour a un trou.
  - preuve : `todo/journaliser.mjs` exit 0 pour chacun, contrôle du registre PASS avant et après.
- Enregistrement `51f7ec6d` publié au pilot, sous son feu vert permanent.
  - preuve : `git rev-list --count origin/main..main` rend 0 après l'envoi.

## 5. Non traité — avec son motif

- L'exécution du prompt réécrit, c'est-à-dire le diagnostic SWOT lui-même — motif : hors mandat ; vous avez demandé d'optimiser le prompt.
- Le test du lecteur par le Trio (Claude, Codex et Gemini réunis) — motif : écarté, un agent de relecture l'a tenu parce que la revue n'engage rien avant votre lancement ; critère de réouverture : vous demandez l'avis des 2 autres modèles avant de lancer.
- Les 11 lots de retours au sas d'arrivée, le plus ancien depuis 108 h au relevé d'ouverture de la session — motif : hors mandat ; le mot « TODO » en tête d'un message ouvre leur traitement.

## 6. Écarts à la lettre

Vous avez demandé « Optimise le prompt » → j'ai rendu une revue en 8 chapitres et fait relire le prompt réécrit 3 fois à l'aveugle → pourquoi : ces mots appellent le skill d'analyse de prompt du pilot, qui ouvre cette boucle quand le prompt lance un mandat.

Le tableau liste les 11 écarts entre votre prompt et sa réécriture. Il se lit de gauche à droite : vos mots, ce que le prompt fait à la place, la raison. Tous relèvent de la manière d'exécuter ; les 3 derniers ont des effets hors du document. Lancer le prompt les valide : corrigez avant de lancer celui qui ne vous convient pas.

| Vous avez écrit | Le prompt réécrit fait | Pourquoi |
|---|---|---|
| « 100x plus rapide et 100x meilleure qualité » | La cible reste écrite ; le livrable mesure le départ de chaque usage, calcule la cible et dit le facteur atteint, avec un verdict | Sans mesure de départ, la cible ne peut être ni tenue ni refusée |
| « analyse approfondie » | 14 dépôts sur une même grille, 30 jours de journaux, aucune recette rejouée | Une profondeur qui se compte ; rejouer les recettes écrirait dans les forges |
| « sur le principe de l'image » | La même matrice, 7 entrées au plus par famille, le reste en fin de document | L'image en montre 3 : un exemple, pas une borne |
| « la liste des actions […] à mettre en oeuvre » | La liste est remise ; aucune action n'est lancée ; chaque action neuve entre au registre en candidat | C'est vous qui choisissez ce qui se lance |
| « améliorer les produits sur lesquels elle travaille » | Les produits sont lus, jamais écrits ; une action qui les vise est une proposition à leur remettre | Aucun mandat d'écriture n'est déclaré chez eux |
| « trouver elle-même les améliorations » | Le mécanisme propose des candidats ; il n'applique rien hors de votre règle de décision du 01/10/2026 | Seules les décisions qui vous reviennent vous sont posées |
| (rien sur le format) | Un fichier Markdown et sa page HTML, où la matrice garde la disposition de l'image | Règle du pilot pour toute proposition remise à un humain |
| (rien sur votre accord) | Lancer le prompt vaut accord sur l'usage déduit et sur le plan du document | Sans cela, la méthode ferait attendre votre accord avant de produire |
| (rien sur le cadre) | Le mandat se mène au pilot, sans dossier `forge\` ni ledger | Le pilot mène ainsi ses mandats ; la règle écrite ne le dit pas |
| (rien sur le contrôle) | Un contrôle exécuté de la cohérence de la matrice, à créer dans la forge d'agents | Règle du pilot : le contrôle d'un domaine se définit avant de produire |
| (rien sur la suite) | Le livrable est enregistré et publié au pilot ; un envoi refusé arrête le mandat sans rien forcer | Règle de publication du pilot ; d'autres sessions écrivent dans le même arbre |

## 7. Risques

- Le prompt compte 4 151 mots, et le lancer vaut accord : vous pourriez le lancer sans avoir lu ses écarts.
  - signal : une action du diagnostic que vous n'attendiez pas, par exemple un contrôle créé dans la forge d'agents ou des candidats au registre ;
  - parade : les 11 écarts sont repris au bloc 6, et le fichier du prompt les rappelle dans son mode d'emploi.
- Une autre session écrit ce soir dans le même arbre de travail du pilot.
  - signal : un envoi refusé, ou un numéro de sujet pris 2 fois ;
  - parade : le prompt fait vérifier l'origine avant d'écrire au registre, et s'arrête sans rien forcer si l'envoi est refusé.

## 8. Prochaines actions

Ordre : A-1 seule, parce qu'elle lance le diagnostic dont dépendent toutes les actions du SWOT.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Lancer le diagnostic SWOT de la Factory en exécutant le prompt réécrit, pour obtenir la matrice, la liste des actions et le tableau « 100 fois » | à lancer | neuve | auto_ia | hors_mandat : ce tour avait pour mandat d'optimiser le prompt ; votre réponse ouvre le mandat de diagnostic | `output/04-plans/Digit-AI - Prompt - SWOT Actions de la Factory - 20261222g.md`, section « Le prompt », à exécuter ici ou à coller dans une session neuve ouverte au pilot | si rien n'est fait : le diagnostic n'existe pas, et votre constat sur la force de proposition reste sans mesure ni action |

## 9. Traces

- Prompt seul : `output/04-plans/Digit-AI - Prompt - SWOT Actions de la Factory - 20261222g.md`.
- Revue : `output/03-etudes/Digit-AI - Revue - Prompt SWOT de la Factory passé au crible L99 - 20261222l.md`.
- Journal de boucle : le même nom que la revue, suivi de `.boucle.json`.
- Index des livrables, à ouvrir d'un clic : `output/LISEZMOI.md`.
- Registre : TF-3328 et TF-3329 dans `todo/TODO.jsonl` ; test du lecteur `RI-20261222-02` dans `todo/relectures-intention.jsonl`.
- Enregistrement publié : `51f7ec6d` (revue, journal, registre) ; le fichier du prompt et cette synthèse partent dans l'enregistrement suivant.
- Synthèse : `output/04-plans/Digit-AI - Synthese Conseil - Prompt SWOT de la Factory passe au crible L99 - 20261222h.md`.

Réponse recommandée : 303a, 304a, 320a, A1
