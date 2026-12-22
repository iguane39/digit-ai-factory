---
destinataire: humain
---

# Synthèse Mandat — classeur de sources construit et essais du 22/12 (22/12/2026)

## 0. Synthèse d'ouverture

Vos 3 réponses sont jouées. Le classeur de sources par diapositive est construit dans la forge d'agents, en 3 commits locaux : je ne l'ai ni publié ni installé sur votre poste, parce que sa règle de contrôle est livrée bloquante et que ce choix vous revient. Le second essai Wondel.ai réduit la recommandation à un seul contrôle : le texte de chantier laissé visible du visiteur. L'essai du prompt ambitieux donne un écart net sur un cas : la demande « 10 fois plus rapide » rend un script 13,6 fois plus rapide, la demande ordinaire 5,2 fois.

Livré : [Essai du prompt ambitieux sur un script du pilot](output/03-etudes/Digit-AI%20-%20Note%20-%20Essai%20du%20prompt%20ambitieux%20sur%20un%20script%20du%20pilot%20-%2020261222j.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Note - Essai du prompt ambitieux sur un script du pilot - 20261222j.md)

Livré : [Second essai des skills Wondel.ai sur une page critiquée](output/03-etudes/Digit-AI%20-%20Note%20-%20Second%20essai%20des%20skills%20Wondel.ai%20sur%20une%20page%20critiquee%20-%2020261222i.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Note - Second essai des skills Wondel.ai sur une page critiquee - 20261222i.md)

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory` et la forge `digit-ai-forge-agents`, le 22/12/2026, de 09:21 à 10:45, heure de Paris relevée par `date`. Session pilote Claude Fable 5.2 ; 1 agent `constructeur` pour le classeur, 2 agents `campagne` pour l'essai du prompt, 1 agent `redacteur` repris pour le second essai Wondel.ai.

Usage (déduit) : le porteur décide de la mise en service du classeur de sources, et de ce qu'il garde des 2 essais.

## 2. Verdict en une ligne

Classeur : recette de `quality-oracles` à PASS avant chacun des 3 commits selon le rapport de l'agent, non recompté, et essai de bout en bout rejoué par moi ; les 2 notes d'essai à PASS par `oracle-ecriture`.

## 3. Décisions attendues

Répondez par exemple « 319b ».

> **D-319 — La règle S9, qui relie chaque € et chaque % d'une diapositive à sa source, entre-t-elle bloquante dès maintenant ou en avertissement d'abord ?**
>
> - **De quoi s'agit-il** : la règle S9 (sources des € et des %) est le contrôle neuf du classeur de sources. Elle refuse une présentation dont un chiffre en € ou en % n'a pas son entrée au registre des sources, ou l'inverse.
> - **Le problème** : l'agent l'a livrée bloquante. Dès son installation, toute présentation qui porte un € ou un % sans registre échoue au contrôle, y compris celles que vous produisez déjà. La règle du pilot fait entrer une règle neuve en avertissement ; en faire un blocage est une décision humaine (`REGLES-PROJET.md`, précédent D-70 (b)).
> - **Pourquoi vous** : le choix change ce qui arrête vos présentations avant remise.
> - **Recommandation : (b)**, l'avertissement d'abord — c'est le précédent, et la règle n'a jugé aucune présentation réelle. L'étude prévoit une revue au 31/01/2027, où le blocage se décide sur des cas réels. Source consultée : [l'étude](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Hire%20Your%20McK%20pour%20la%20Factory%20-%2020261222f.md), plan de revue de la section 5, et le rapport de l'agent repris au bloc 4.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Bloquante dès maintenant | Je publie la forge et j'installe les 3 skills tels quels ; une présentation chiffrée sans registre est refusée | Simple × court | Possible : repasser la règle en avertissement |
| (b) Avertissement d'abord | Un agent repasse la règle en avertissement, avec ses cas de contrôle ; puis je publie et j'installe ; le blocage se décide à la revue du 31/01/2027 | Simple × court | Possible : la rendre bloquante à tout moment |
| (c) Rien pour l'instant | Les 3 commits restent locaux dans la forge ; rien ne change sur votre poste | Nul | Possible : choisir (a) ou (b) plus tard |

> **Sans réponse** : (c), rien n'est publié ni installé. Une autre session travaille dans la même forge : si elle publie ses propres commits, les 3 commits du classeur partent avec, sans effet sur votre poste tant que rien n'est installé.

D-303 et D-304, posées le 18/12, attendent aussi leur réponse. Leurs options ne sont dans aucun fichier de ce poste : cette synthèse les rappelle sans pouvoir les reposer.

## 4. Traité

- **317c, classeur de sources.** Construit par un agent `constructeur` dans `digit-ai-forge-agents`, à partir de la version `922bd55`. Commit `1596810` : la règle S9 et ses cas de contrôle, `quality-oracles` 2.64.0. Commit `7922bdb` : `digit-ai-pptx` 2.12.0, avec le registre des sources, le script `sources-vers-classeur.py`, une étape neuve avant l'export et les 2 règles écrites. Commit `7c017e8` : `digit-ai-propale` 1.4.1, titre de 25 mots au plus. Aucun code du dépôt tiers n'est repris.
- **Ce que j'ai rejoué moi-même.** Le script écrit un classeur à 4 feuilles pour le cas d'essai : un sommaire et 3 diapositives, 9 entrées. S9 rend PASS sur le cas conforme. Sur le cas fautif, « 19 % » affiché pour « 18 % » au registre, elle rend FAIL et nomme la diapositive 2 et l'entrée. Le contrôle interne de `digit-ai-pptx` passe en 27 secondes.
- **Les faux positifs de S9.** La règle ne lit ni les années, ni les numéros de page, ni les codes, ni les adresses web ; l'agent a éprouvé son extraction sur 32 cas. Une présentation sans € ni % passe sans registre.
- **A1, second essai Wondel.ai.** Sur la page d'accueil de Produit-07 : 15 constats, 2 déjà au rapport de `critique-le-design`, 9 fondés, 4 hors sujet. Cumul des 2 cas : 30 constats, 20 fondés. Les 3 contrôles d'ergonomie recommandés le matin ne ressortent pas sur ce second cas. La note n'en garde qu'un, le texte de chantier visible, et ne verse rien de la grille de marketing.
- **A2, essai du prompt ambitieux.** Script `oracles/oracle-boite-entree.mjs`, lancé à chaque ouverture de session. 2 agents identiques, même consigne à une phrase près, chacun dans son arbre de travail. Chronométré par moi, 5 tours en alternance : origine 10 362 ms, demande ordinaire 1 979 ms, demande chiffrée 761 ms. Les 15 sorties sont identiques à l'octet, le contrôle interne reste à 57 sur 57. Rien n'est fusionné.
- **Registre.** 4 candidats inscrits par `todo/journaliser.mjs` : TF-3320 (classeur construit, sévérité et installation en attente), TF-3321 (le script d'ouverture à 10 secondes et son correctif), TF-3322 (texte de chantier visible, pour `digit-ai-forge-design`), TF-3323 (la recette de `quality-oracles` échoue sous un dossier temporaire à nom court).
- **Enregistrement et publication.** Les 2 notes et cette synthèse partent dans un commit du pilot, poussé sous son GO permanent (R-38 §6). Le registre des candidats reste hors du commit : il porte aussi des entrées d'autres sessions. La forge d'agents n'est pas publiée : elle attend D-319.

Test du lecteur : sans objet, les 2 notes d'essai rendent une mesure et non un choix à instruire ; le classeur est jugé par sa recette et par mon essai rejoué, sans relecteur indépendant.

Mesuré sur : mes 5 tours de chronométrage du 22/12 et la sortie de `oracle-charte-pptx-semantique.mjs` sur les 2 cas d'essai, relues à 10:41, périmètre 15 lancements et 2 présentations.

## 5. Non traité

- **La publication de la forge d'agents et l'installation des 3 skills** — motif : decision, elles attendent D-319.
- **La reprise du correctif du script d'ouverture** — motif : hors_perimetre, l'essai mesurait une technique ; la recette entière du pilot et l'effet sur le gabarit propagé chez les produits restent à jouer (TF-3321).
- **Une nouvelle version du tri** — motif : hors_perimetre, le tri 20261222h garde « essai proposé » pour le prompt ambitieux ; les 2 notes portent le résultat.
- **L'ouverture du classeur dans Excel et celle d'un graphique natif dans PowerPoint** — motif : hors_perimetre, l'agent a relu le classeur par programme ; aucun des 2 logiciels n'a été ouvert.
- **6 constats mineurs de l'agent du classeur** — motif : hors_perimetre, ils sont dans son rapport et non au registre : la règle ne lit pas les étiquettes d'un graphique natif ni les notes du présentateur, l'en-tête de l'oracle ne cite pas S8, 3 défauts d'écriture antérieurs, une mesure périmée dans le skill.

## 6. Écarts à la lettre

- 317c demandait « une règle de contrôle » sans dire sa sévérité. Elle est livrée bloquante par l'agent : c'est l'objet de D-319.
- L'étude prévoyait une feuille par diapositive de contenu. Le classeur porte une feuille par diapositive chiffrée, plus un sommaire : une feuille vide n'apprend rien au client.
- L'étude citait une garde tirée d'un skill tiers. L'agent ne l'a pas retrouvée dans la copie installée : il n'a prescrit que ce qu'il a mesuré sur pptxgenjs 4.0.1.
- A2 nommait le hook d'ouverture « par exemple ». L'essai porte sur le script que ce hook lance, parce qu'il se mesure sans réseau.
- Dans l'essai du prompt, la demande chiffrée a modifié 2 fichiers et la demande ordinaire 1. La consigne le permettait aux 2 agents.
- La vidéo affirme aussi qu'un tiers a déjà trouvé le gain. L'essai ne l'a pas repris : la consigne ne porte aucune affirmation inventée.

## 8. Prochaines actions

Ordre : la reprise du correctif d'abord, parce que son gain se touche à chaque ouverture ; le contrôle du texte de chantier ensuite.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Reprendre au pilot le correctif du script d'ouverture, mesuré à 761 ms, après la recette entière et la vérification du gabarit propagé | à lancer | TF-3321 | auto_ia | hors_mandat : l'essai mesurait la technique, pas la reprise | commit `29ec03f3` de l'arbre `C:\dev\_wt-essai-prompt-b` | si rien n'est fait : chaque ouverture de session du pilot garde 10 secondes de contrôle |
| A-2 | Écrire dans `digit-ai-forge-design` le contrôle du texte de chantier visible sur le HTML servi | à lancer | TF-3322 | auto_ia | hors_mandat : les essais recommandent, ils ne versent pas | note du second essai, section de la recommandation | si rien n'est fait : une page peut repartir en revue avec des mentions « à vérifier » lues par le visiteur |
| A-3 | Retirer les 2 arbres de travail de l'essai une fois le correctif repris ou écarté | à lancer | TF-3321 | auto_ia | hors_mandat : ils portent les 2 commits de l'essai | `git worktree remove` sur `C:\dev\_wt-essai-prompt-a` et `C:\dev\_wt-essai-prompt-b` | si rien n'est fait : 2 dossiers de 5 460 fichiers restent à la racine du parc |

Réponse recommandée : 319b, A1, A2

## 9. Traces

- Notes d'essai : `output/03-etudes/Digit-AI - Note - Essai du prompt ambitieux sur un script du pilot - 20261222j.md` et `output/03-etudes/Digit-AI - Note - Second essai des skills Wondel.ai sur une page critiquee - 20261222i.md`.
- Forge d'agents, commits locaux non publiés : `1596810`, `7922bdb`, `7c017e8`.
- Arbres de l'essai : `C:\dev\_wt-essai-prompt-a` (commit `2ff02c6c`) et `C:\dev\_wt-essai-prompt-b` (commit `29ec03f3`).
- Registre : TF-3320 à TF-3323, à `todo/TODO.jsonl`.
- Question D-319 posée au porteur, qui tranche ; elle est inscrite au registre des décisions du pilot
- Oracles : recette de `quality-oracles` PASS selon le rapport de l'agent, non recompté, `oracle-ecriture` PASS sur les 2 notes.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Classeur de sources construit et essais du 22-12 - 20261222e.md`.
