# Revue de lecture — Digit-AI - Diagnostic - SWOT Actions de la Factory - 20261223a.html — 2026-12-23 09:52

Cette revue dit ce qu'un lecteur voit sur la page du diagnostic, largeur par largeur, et la suite donnée à chaque constat. Elle sert le porteur de la Factory, qui ouvre la page pour choisir les actions à lancer.

Captures lues : 1920 · 1280 · 768 · 390, par section (`[role=tabpanel]`, 9 onglets), coupées en tuiles d'un écran.
Lecteur : la session pilote du mandat, à la place du porteur de la Factory.

La page a été écrite pour la dernière fois le 23/12/2026 à 09:09. Les captures datent de 09:10 à 09:17. La revue a lu après cette écriture 8 tuiles et 2 captures d'état :

- à 1280 px : sections 2, 3 et 6 ;
- à 1920 px : section 3 ;
- à 768 px : section 6 ;
- à 390 px : sections 3 et 6.

Les largeurs 3840, 2560, 1440 et 1024 px ont été lues aux retouches précédentes. Après la dernière, seul le contrôle de rendu les a jugées.

## Constats de lecture

Le tableau donne un constat par ligne : la largeur et la section où il se voit, la suite décidée, puis la preuve. La page a reçu 6 retouches ; chaque suite nomme la sienne.

| Largeur | Section | Constat | Suite | Preuve |
|---|---|---|---|---|
| 1280 et 1920 | toutes | Un identifiant comme `ACT-01`, `M-28` ou `TF-3310` se coupait au trait d'union en fin de ligne. | Identifiants rendus insécables, retouche 2. | Tuiles 1280 des sections 3 et 6 : identifiants entiers. |
| 1280 | 1. Décisions | « 2,2 » et « % » se séparaient en fin de ligne. | Espace insécable avant le signe, retouche 2. | Capture d'état à 1280 px : « 2,2 % de ses sujets » d'un seul tenant. |
| 768 et 390 | 3 à 7, tableaux en cartes | Une cellule qui porte un nom de fichier au milieu de sa phrase se lisait en colonnes d'un mot. | Contenu de chaque cellule enveloppé dans un seul élément : 156 cellules de 6 tableaux, retouche 5. Défaut du socle inscrit en candidat au registre. | Tuile 390 de la section 3 : la cellule « Action » se lit en phrase. |
| 1280 | 6. Boucle, tableau « Origine des sujets » | Le compteur du tableau restait vide. Une recherche sans correspondance vidait le tableau sans un mot. | La recherche tient le compteur de ce tableau et l'écrit dès l'ouverture, retouche 6. Défaut du socle inscrit en candidat au registre. | Tuile 1280 de la section 6 : « 9 lignes sur 9 ». Contrôle des états vides rouge avant la retouche, vert après. |
| 1280 | 3. Actions | Le tableau se vide sous 2 filtres sans ligne commune, ou sous une recherche sans correspondance. | Aucune : le compteur dit « 0 ligne sur 25 », une ligne dit « Aucune ligne ne correspond aux filtres » et offre « Tout réafficher ». | 2 captures d'état à 1280 px. |
| 1024, 768 et 390 | bande des 9 onglets | Les onglets ne tiennent pas sur une ligne : 1 sort de la fenêtre à 1024 px, 3 à 768 px, 6 à 390 px. | Laissé tel quel : la bande défile, forme prévue par le socle. | `render_page.py`, mention « à vérifier visuellement » aux 3 largeurs. |
| 1280 | 3. Actions | La colonne « Action » reçoit environ 130 px. Son texte se lit sur 9 lignes de 3 mots, et le score sur 5 lignes. À 1920 px, il tient sur 4 lignes. | Laissé tel quel ; premier point de la critique ci-dessous. | Tuiles de la section 3 à 1280 et à 1920 px. |
| 3840 et 2560 | prose des sections | Un paragraphe court sur toute la largeur : 344 à 442 caractères par ligne à 3840 px, 172 à 2560 px. | Laissé tel quel : une page de données garde sa prose en pleine largeur par défaut ; deuxième point de la critique. | `render_page.py`, mesure V18 publiée « à vérifier à l'œil », non comptée en défaut. |
| toutes | prose et cellules | Des phrases et des cellules enchaînent 4 à 7 éléments séparés par des virgules ou des points-virgules. | Laissé tel quel : la source Markdown porte les mêmes phrases, jugées par son contrôle d'écriture. | `check_html.py` : 20 avertissements, règle L12. |
| — | — | aucun autre constat | — | — |

## Contrôles joués après la dernière écriture

Chaque contrôle a été rejoué le 23/12/2026 entre 09:09 et 09:50, sur la page telle qu'elle est remise.

- `check_html.py` : PASS, exit 0, 20 avertissements.
- `render_page.py` aux 7 largeurs, de 3840 à 390 px : PASS en thème clair, PASS en thème sombre.
- `render_page.py --sections "[role=tabpanel]"` : PASS, 9 sections à 6 largeurs.
- `render_page.py --matrice-etats --matrice-paires`, page ouverte sur l'ancre de chacun des 5 onglets à tableau : PASS 5 fois. Chaque passage joue 5 états et 24 croisements de filtres, 0 bloquant.
- Le même contrôle sur la page telle qu'elle se charge : FAIL, 25 constats « état vide muet », tous faux. La page s'ouvre sur un onglet sans tableau, et le contrôle juge alors des tableaux masqués. 3 causes mesurées :
  - la révélation de l'onglet s'arrête au champ de recherche, qui contrôle la table, et ne monte pas jusqu'au panneau ;
  - la recherche sans correspondance se saisit dans un champ masqué ;
  - les croisements mêlent les facettes de tableaux différents.
  - Ce défaut du contrôle est inscrit en candidat au registre.
- Contrôle des états vides écrit pour ce mandat, onglet ouvert, sur les 6 tableaux : PASS, et FAIL sur la page d'avant la retouche 6. Il compte 6 recherches sans correspondance annoncées et 18 colonnes décochées annoncées. Il joue 4 445 croisements de 2 facettes d'un même tableau, sur 28 paires de colonnes : 3 971 sont vides, 3 971 sont annoncés.
- `oracle-filtres-tableau.mjs` : PASS, exit 0. `check_completude.py` contre la source : PASS, couverture de 100,9 %.
- `run-oracles-design.mjs` : PASS et exit 0. Ses 10 oracles applicables rendent 0 écart dur.
- Lanceur `run-oracles.mjs` : conforme. Il compte 12 PASS, 2 SKIP et 0 échec. Son journal vit sous `.oracles/output/03-etudes/`.
- `oracle-a11y.py` : PASS. `oracle-textes-application` : PASS, 0 écart dur.

## Critique d'implémentation

La critique suit le skill `critique-le-design`, en mode express. Aucune maquette ni promesse de design ne précède cette page. La critique se joue donc sur la grille en 8 dimensions, sans comparaison à une promesse.

Chaque note cite le verdict qui la fonde ; une dimension sans verdict reste non jugée.

| Dimension | Note sur 5 | Constat cité |
|---|---|---|
| D1 Intention | 4 | `oracle-slop` : 0 écart dur, 0 avertissement. `oracle-taste` : 0 écart dur, 9 avertissements, dont 6 familles d'accent. |
| D2 Système | 4 | `oracle-tokens` : 0 écart dur, 4 avertissements sur le contraste non textuel du trait de bordure. `oracle-surcouche` : PASS. |
| D3 Hiérarchie | 4 | `render_page.py` : PASS aux 7 largeurs. `oracle-declencheurs` : PASS. Lecture : colonne « Action » étroite à 1280 px. |
| D4 Accessibilité | 4 | `oracle-a11y.py` : PASS. Contraste du texte : PASS aux 7 largeurs, dans les 2 thèmes. |
| D5 Adaptation | 4 | Rendu mesuré à 2560 et 3840 px : PASS. La bande d'onglets défile dès 1024 px. `oracle-mobile` : sans objet, la page n'est pas une cible mobile. |
| D6 Interaction | 4 | `oracle-saisie` : PASS. États par onglet : PASS 5 fois. `oracle-motion` : 2 avertissements, dont 10 contrôles sans état enfoncé. |
| D7 Contenu | 4 | `oracle-textes-application` : PASS, 0 écart dur. Lecture par un tiers : PASS. |
| D8 Lecture de données | non jugée | `oracle-restitution` : SKIP, exit 2. La page ne porte pas le balisage `data-restitution`. |

Aucun red flag :

- le contraste du texte tient dans les 2 thèmes ;
- le focus est présent ;
- `oracle-slop` ne déclenche aucune règle dure ;
- déclencheurs et saisie sont conformes.

Note : 4,0 sur 5 sur les 7 dimensions jugées, qui portent 90 % du poids de la grille.

**Verdict calculé : Livrer.** La règle du skill demande 4 sur 5 au moins, aucun red flag et aucune dimension à 1 ou 2.

Les 3 améliorations de plus fort effet, non faites dans ce mandat :

1. Élargir la colonne « Action » à 1280 px.
   - avant : environ 130 px, 9 lignes de 3 mots ;
   - après : 240 px au moins, pris sur la colonne « Dépendances et preuve de fin » ;
   - effet moyen, effort simple × court.
2. Borner la prose à une colonne de lecture au-dessus de 1440 px.
   - avant : 172 caractères par ligne à 2560 px ;
   - après : 135 au plus, par la classe de lecture du socle ;
   - effet moyen, effort simple × court.
3. Baliser les tableaux de mesures pour que la lecture de données soit jugée.
   - avant : D8 non jugée ;
   - après : `oracle-restitution` rend un verdict ;
   - effet faible, effort moyen × court.

## Liste de contrôle de la demande — 22/12/2026, 6 points

La demande est celle du prompt du diagnostic, `output/04-plans/Digit-AI - Prompt - SWOT Actions de la Factory - 20261222g.md`, pour sa page. Chaque point est cité dans ses mots.

| # | Point demandé (mots du demandeur) | Correction apportée | Preuve |
|---|---|---|---|
| 1 | « La page HTML autoportante du même nom, extension `.html` » | Un seul fichier, au nom de la source, sans ressource distante | `check_html.py` PASS ; lanceur, contrôle du nommage : PASS |
| 2 | « Skill `digit-ai-page-html` » | Page bâtie sur le socle 1.69.1 de la forge, lu par son chemin ; l'outil Skill charge une copie 1.1.0 | `check_html.py` du socle 1.69.1 : PASS, exit 0 |
| 3 | « La matrice y garde la disposition de l'image » | Tableau de 3 lignes sur 3 colonnes ; critère comparé : les 9 cases de l'image, coin, 2 familles internes en colonnes, 2 familles externes en lignes et 4 croisements, retrouvées à la même place | Tuile 1280 de la section 2 ; `oracle-swot-croise.mjs` PASS sur la source |
| 4 | « La liste des actions y est un tableau de données : règle L4 et composant de filtres du socle, jamais un tri maison, garde-fous G1 à G6 » | Tableau `t-actions` filtré par le composant du socle, 6 colonnes à facette, recherche et compteur | `oracle-filtres-tableau.mjs` : PASS, exit 0 |
| 5 | « `check_html.py` et `render_page.py` sur la page » | Les 2 contrôles joués après la dernière écriture | PASS et PASS, exit 0 ; 7 largeurs, 2 thèmes |
| 6 | « `run-oracles-design.mjs <page>`, joué après la dernière écriture de la page » | Joué à 09:16, après l'écriture de 09:09 | PASS, exit 0, 0 écart dur |

## Indice e — 23/12/2026, 2 corrections

L'indice e remplace l'indice a, déplacé dans `old/`. Il corrige l'attente de l'humain entre 2 tours, qui valait 45 minutes en médiane et en vaut 9,8, et la formulation de l'opportunité O3. Cette revue ne relit pas la page capture par capture : elle ne retient que ce qui a changé.

Ce qui change pour le lecteur. W4 dit qu'une décision posée attend 82 minutes, 9,5 fois un tour. ACT-22 vise une latence de décision de 82 à 41 minutes. Les 6 attentes de la section 4, M-04 et M-11 prennent leurs valeurs corrigées. Une section 10 porte l'historique du document. Le fichier voisin `.mesures.json` porte le relevé et le script corrigés.

Une capture de la section 10 à 390 px a montré sa cellule « Ce qui change » coupée à chaque balise, défaut déjà connu du socle. Le contenu de la cellule est enveloppé dans un seul élément, comme aux autres tableaux, et la capture refaite le montre d'un seul tenant.

Chaque contrôle a été joué le 23/12/2026 après la dernière écriture de son fichier : 18:39 pour la source, 18:47 pour la page. Les heures sont relevées par `date`.

| Fichier | Contrôle | Verdict | Heure |
|---|---|---|---|
| source | `oracle-swot-croise.mjs` | PASS, exit 0 | 18:39:47 |
| source | `check_markdown.py` | PASS, exit 0 | 18:40:05 |
| source | `oracle-ecriture.mjs` | PASS, exit 0 | 18:40:06 |
| source | `run-oracles.mjs` | conforme : 6 PASS, 1 SKIP, 0 échec | lancé 18:40:08, lu 18:41:06 |
| page | `check_html.py` | PASS, exit 0, 22 avertissements dont 2 de la section 10 (règle L12) | 18:48:20 |
| page | `render_page.py`, 7 largeurs de 390 à 3840 px | PASS | 18:48:24 à 18:48:49 |
| page | `oracle-filtres-tableau.mjs` | PASS, exit 0 | 18:49:48 |
| page | `check_completude.py` contre la source | PASS, couverture de 100,8 %, 10 titres de niveau 2 sur 10 | 18:49:51 |
| page | `run-oracles-design.mjs` | PASS, 10 oracles applicables, 0 écart dur | 18:49:52 à 18:50:11 |
| page | `run-oracles.mjs` | conforme : 12 PASS, 2 SKIP, 0 échec | 18:51:07 à 18:51:30 |

## Page de l'étude « Revue de soi hebdomadaire » — indice d, 23/12/2026

Cette page sort du générateur du pilot, `scripts/generer-page-etude.mjs`, à partir de l'étude à l'indice d. Elle n'a pas été lue capture par capture : cette section dit les contrôles joués et le défaut laissé.

Chaque contrôle a été joué le 23/12/2026 après la dernière écriture de la page, à 20:59. Les heures sont relevées par `date`.

| Contrôle | Verdict | Heure |
|---|---|---|
| `check_html.py` | PASS, exit 0 | 20:59 |
| `check_completude.py` contre la source | PASS, couverture de 104,4 % | 20:59 |
| `run-oracles.mjs` | 12 PASS, 1 SKIP, 1 échec : `oracle-filtres-tableau.mjs` | 20:59 |
| `run-oracles-design.mjs` | PASS, 10 oracles applicables | 21:13 |

Le défaut laissé : `oracle-filtres-tableau.mjs` refuse la page sur 2 règles. La recherche de la page surligne sans filtrer 3 tableaux de 8 lignes ou plus, et 3 colonnes portent des cellules composées sans valeur de filtre. Le générateur ne pose pas ces éléments ; les 5 pages d'étude de `2026-09/` échouent de la même façon. La page n'a pas non plus de section « Historique du document ». Le défaut est inscrit au registre sous TF-3415 ; la source Markdown de l'étude, elle, passe ses 4 contrôles.

## Page de l'étude « Revue de soi hebdomadaire » — réparation du 24/12/2026

Le script de recherche de la page ne s'exécutait plus depuis son enregistrement du 23/12/2026. À l'enregistrement, la porte des noms du pilot avait mis le pseudonyme d'un produit à la place d'une variable de ce script, dans 7 lignes. Une autre session du pilot l'a vu le 24/12/2026 et a borné l'entrée de la table en cause ; le sujet est au registre sous TF-3428.

La réparation remet la variable d'origine, celle du gabarit `gabarits/documents/guide-de-reference/SQUELETTE.html`. Le texte de la page ne change pas. Les contrôles du 23/12/2026 avaient jugé la page avant son enregistrement : ils ne pouvaient pas voir ce défaut.

Chaque contrôle a été joué le 24/12/2026 après la réparation. Les heures sont relevées par `date`.

| Contrôle | Verdict | Heure |
|---|---|---|
| Syntaxe des 6 blocs de script de la page, par `node --check` | 6 valides sur 6 ; la page enregistrée le 23/12/2026 en rendait 5 sur 6 | 11:39 |
| `run-oracles-design.mjs --rendu`, 7 largeurs de 390 à 3840 px | PASS, 17 oracles | 11:20 à 11:32 |
| Syntaxe des 8 blocs de script du diagnostic à l'indice e | 8 valides sur 8 | 11:39 |

Ce que ces contrôles ne jugent pas : la recherche jouée à la main dans un navigateur.

## Page de l'étude « Revue de soi hebdomadaire » — régénération du 24/12/2026, recherche de tableau

Le défaut laissé le 23/12/2026 est corrigé à sa source. Le générateur `scripts/generer-page-etude.mjs` pose le composant de recherche de tableau du socle et déclare ses colonnes (sujets TF-3415 et TF-3452, action A-6 lancée par le porteur le 24/12/2026). La page est régénérée par le générateur, sans retouche à la main. Son texte ne change pas.

### Liste de contrôle des points demandés

Le porteur a demandé 3 points ; 2 sont traités, le troisième l'est pour 1 page sur 9.

| # | Point demandé (mots du demandeur) | Correction apportée | Preuve |
|---|---|---|---|
| 1 | « Faire poser par le générateur des pages d'étude la recherche […] que le contrôle des filtres exige » | Chaque tableau de 8 lignes ou plus reçoit un champ de recherche et le composant `table-search.js` du socle | Étude fabriquée à tableau de 12 lignes : `oracle-filtres-tableau` FAIL sur la sortie d'avant, PASS sur la sortie neuve ; self-test du générateur, 34 cas sur 34 |
| 2 | « […] et les déclarations de colonne que le contrôle des filtres exige » | `data-tf-valeur` sur une cellule composée ; une colonne dont chaque ligne est distincte sort de la facette, avec son motif | Bornes jouées aux 2 bords par le self-test : 10 valeurs sur 10 lignes sortent, 9 non |
| 3 | « […] puis régénérer les 6 pages » | 1 page régénérée, celle-ci. NON TRAITÉ pour les 8 pages de `2026-09/` — motif : régénérées en essai, 8 portent l'échec L40 de `check_html.py`, dont 5 qui le passent aujourd'hui, et 5 échouent à la critique de rendu ; la question est posée au porteur | Mesures de l'essai, tableau du bas |

### Contrôles joués après la dernière écriture

La page a été écrite le 24/12/2026 à 20:29. Les heures sont relevées par `date`.

| Contrôle | Verdict | Heure |
|---|---|---|
| `oracle-filtres-tableau.mjs` | PASS, 0 constat ; FAIL avant, G12 sur 3 colonnes et G14 sur 3 tableaux | 20:33 |
| `check_html.py` | PASS | 20:33 |
| Syntaxe des 8 blocs de script, par `node --check` | 8 valides sur 8 | 20:33 |
| `render_page.py`, 3 largeurs | PASS | 20:31 à 20:33 |
| `run-oracles-design.mjs --rendu`, 7 largeurs de 390 à 3840 px | PASS, 17 oracles sur 17 | 20:32 à 20:44 |

Ce que ces contrôles ne jugent pas : la recherche jouée à la main dans un navigateur. La section « Historique du document » manque toujours à la page.

### Essai de régénération des 8 pages de `2026-09/`, non enregistré

Les 8 pages ont été régénérées dans un arbre de travail à part, puis jugées. Le tableau se lit ligne par ligne : la page, puis son verdict à chaque contrôle, avant et après l'essai. Aucune de ces pages n'est changée dans le dépôt.

| Page | Filtres, avant → essai | `check_html.py`, enregistrée → essai | Critique de rendu de l'essai |
|---|---|---|---|
| `20260907-…-mission-data-silver-gold-powerbi` | FAIL → PASS | PASS → FAIL, L40 sur 7 sections | FAIL |
| `20260911-…-communication-marketing-ao` | FAIL → PASS | FAIL (L37) → FAIL (L37, L40 sur 7) | FAIL |
| `20260914-…-conception-documentaire-amont` | FAIL → PASS | PASS → FAIL, L40 sur 4 sections | PASS |
| `20260914-…-personas-par-phase` | FAIL → PASS | PASS → FAIL, L40 sur 3 sections | PASS |
| `20260915-…-inventaire-des-composants` | FAIL → PASS | FAIL (L18) → FAIL (L18, L40 sur 3) | PASS |
| `20260917-…-gestion-reseaux-sociaux` | FAIL → PASS | FAIL (L18) → FAIL (L18, L40 sur 6) | FAIL |
| `20260917-…-revue-hebdomadaire-de-l-existant` | FAIL → PASS | PASS → FAIL, L40 sur 3 sections | FAIL |
| `20260919-…-plan-d-amelioration-post-audit` | FAIL → PASS | PASS → FAIL, L40 sur 6 sections | FAIL |

La règle L40 du socle, un budget de 250 mots par section, date du 06/12/2026. Ces études ont été écrites avant elle : leur page régénérée la porte, et la corriger demanderait de changer leur texte. L'essai reste sur la branche `swot-a6` (enregistrement `795cec6d`), prêt à fusionner si le porteur le retient.

## Page de l'étude « Produits qui apprennent de leur usage en service » — indice b, 28/12/2026

Cette page sort du générateur du pilot, `scripts/generer-page-etude.mjs`, à partir de l'étude à l'indice b. Elle sert le porteur de la Factory, qui relit l'étude après sa décision 341.

La page a été écrite pour la dernière fois le 28/12/2026 à 14:03. Chaque contrôle a été joué après cette écriture. Les heures sont relevées par `date`.

| Contrôle | Verdict | Heure |
|---|---|---|
| `check_html.py` | PASS, exit 0, 19 avertissements | 14:03 |
| `check_completude.py` contre la source | PASS, couverture de 107,7 % | 14:04 |
| `render_page.py` aux 6 largeurs, thème clair | PASS | 14:04 |
| `render_page.py` aux 6 largeurs, thème sombre | PASS | 14:05 |
| `run-oracles-design.mjs` | PASS, 11 oracles applicables | 14:05 |
| `run-oracles.mjs` | CONFORME, 13 PASS, 1 SKIP, 0 échec | 14:07 |

La première génération échouait sur 21 règles bloquantes. La source a reçu 5 retouches de forme, sans changement de fond.

| Constat de la première génération | Suite |
|---|---|
| 14 chapitres sans chapeau | Un chapeau écrit par chapitre, dans la source. |
| La page débordait à 390 px, sur les adresses des 8 sources | Sources mises en tableau, adresses portées par des liens courts. |
| 4 chapitres au-delà de 250 mots de prose | Sources, options, série de Produit-12 et notes du score mises en tableaux. |
| Tableau de 15 lignes sans exemple de lecture | Exemple écrit sous le chapeau du chapitre 2. |
| Un terme technique non expliqué au chapitre 0 | Terme remplacé par « fichier ». |
| Pas de section « Historique du document » | Section ajoutée, première ligne à l'indice b. |

Captures lues après la dernière écriture, en thème sombre : 3 tuiles.

- à 1280 px : l'ouverture de la page et le chapitre 4 ;
- à 390 px : le tableau des sources, replié en cartes.

| Largeur | Section | Constat | Suite |
|---|---|---|---|
| 1280 | ouverture | La phrase d'intention porte une virgule de trop : « sert à décider, de la suite ». | Laissé tel quel : le générateur compose cette phrase, pas la source. |
| 1280 | 4. Options | Le tableau se lit ligne par ligne, 6 colonnes sans coupure de mot. | Aucune. |
| 390 | 3. État de l'art | Chaque source se lit en carte, le lien tient sur 2 lignes. | Aucune. |

Les largeurs 3840, 2560, 1920 et 768 px n'ont pas été lues à l'œil : seul le contrôle de rendu les a jugées. Il y signale un rythme d'espacement inégal au chapitre 2 bis, en avertissement.
