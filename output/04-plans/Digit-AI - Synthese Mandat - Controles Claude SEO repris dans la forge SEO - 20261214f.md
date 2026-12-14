---
destinataire: humain
---

# Synthèse Mandat — contrôles Claude SEO repris dans la forge SEO (14/12/2026)

## 0. Synthèse d'ouverture

La forge SEO a repris ce que l'étude Claude SEO recommandait, et tout est publié. Elle connaît 3 nouveaux robots IA de Google et 2 changements récents de Google, vérifiés sur les pages de Google, et sa revue de novembre est faite. Elle porte le catalogue des 305 contrôles repris de l'extension, avec leur source et la licence. Son outil d'exploration des sites en joue déjà 18, en simple avertissement : un audit les signale sans changer aucune note. Les autres attendent les 2 vagues suivantes, et rien ne passera en bloquant avant une mesure sur un vrai site. Une autre session travaillait sur la même forge : nous nous sommes partagé le travail sans doublon. Rien n'est attendu de vous.

## 1. En-tête d'identification

Mandat sur `digit-ai-forge-seo-geo`, piloté depuis `digit-ai-factory`, le 14/12/2026, de 10:30 à 11:12, heure de Paris relevée par `date`. Session pilote Claude Opus 5.5 ; 3 lots confiés à 2 agents `redacteur` et 1 agent `campagne`, chacun dans son arbre de travail ; 1 relecture d'intention en agent `verificateur`.

Intention : jouer « A1, A2 » de la synthèse 20261214e, soit reprendre dans la forge SEO les contrôles qui lui manquent (TF-3194, TF-3192, TF-3193) et rattraper la revue de novembre (TF-3195).

Test rétro : les jetons et gestes confirmés à la source sont aux référentiels, la revue est datée, le catalogue existe avec l'attribution MIT, la première vague du crawler joue en avertissement, et la recette de la forge reste verte.

## 2. Verdict en une ligne

Recette de la forge rejouée par moi sur la version publiée `d955585` : exit 0, « 24 vérification(s), 486/486 cas conformes », contre 17 et 384/384 au départ ; empreinte de la grille inchangée, `7ebe97e92dea`.

## 3. Décisions attendues

Aucune décision ne vous revient : la forge est sous le mandat permanent d'écriture et de push, et aucun lot n'a touché la grille de notation.

## 4. Traité

- **Lot A, TF-3194 et TF-3195.** `referentiel/agents-ia.json` passe en version 1.1.0 avec `Google-CloudVertexBot`, `Google-Agent` et `Google-GeminiNotebook`, chacun lu sur sa page Google le 14/12. `cohere-ai` est écarté, faute d'agent nommé par Cohere, et `Google Messages` parce que Google le décrit comme un outil d'aperçu de liens. `referentiel/gestes-google-verifies.md` reçoit la limite de 2 Mo et le retrait des résultats FAQ, et sa revue est faite : 3 des 5 pages de Google citées avaient changé. Commits `17f2030` et `5ab0c27`.
- **Lot B, TF-3192.** `referentiel/controles-claude-seo.md` : 305 contrôles en 25 grappes, dont je recompte 305 identifiants uniques sur la version publiée ; 237 portent un nœud de la grille ; notice MIT de l'amont et 6 auteurs d'origine cités. Commit `7bdca29`.
- **Lot C, TF-3193, vague 1.** 18 contrôles, recomptés dans `scripts/controles_claude_seo.py`, sur les 61 des grappes K2, K3, K4, K6 et K8, dans `scripts/controles_claude_seo.py`, en avertissement, avec 6 tests à fixtures rouge et verte. Les 43 autres attendent une lecture plus large du HTML ou un jugement de contenu ; le catalogue dit pourquoi pour chacun. La ligne « Generative AI performance » de `referentiel/sources-donnees.md` dit ce que le rapport IA de la Search Console donne depuis décembre. Commits `7b435cb` à `d955585`, rebasés sur la version publiée par l'autre session.
- **Publication de la forge.** 2 envois par `scripts/synchroniser.mjs --cible seo-geo`, à 10:53 et 11:09 ; `git rev-list` rend 0 commit d'écart avec `origin/main`.
- **Partage avec la session de la file TODO.** Elle a arrêté son agent sur TF-3192 avant tout commit, publié 4 commits sur la forge (TF-3190, TF-3194, TF-3195), clos TF-3190, TF-3194 et TF-3195 en citant mes commits, et inscrit sous TF-3201 la revue de `referentiel/fiche-entreprise-chatgpt.md` due le 21/12. Son nouveau test fait échouer la recette quand une revue datée est dépassée.
- **Arbres de travail retirés.** `scripts/retirer-arbres-campagne.mjs`, selon votre réponse 281a : 3 retirés, 0 échec ; chacun était propre, et son travail était dans `origin/main`, tel quel ou repris par rebase.
- **Registre.** TF-3192 clos ; TF-3193 passé en cours, avec ce qui reste ; TF-3203 et TF-3204 inscrits. Commit `e9999838` du pilot, qui n'emporte que mes 4 lignes : les 2 lignes non enregistrées de l'autre session restent dans la copie de travail, empreinte du fichier identique avant et après.

Relecture d'intention : sert, RI-20261214-05, 1 écart mineur : l'inscription de TF-3203 et TF-3204, que la demande ne nommait pas ; ce sont des constats nés du travail, et un candidat ne décide rien.

## 5. Non traité

- **Les vagues 2 et 3 du crawler** — motif : hors_mandat, la consigne d'O3 prévoit 3 vagues et « A1 » lançait la reprise ; TF-3193 reste ouvert et les décrit.
- **Le passage d'un avertissement en bloquant** — motif : hors_mandat, l'étude le place après une mesure du bruit sur une mission existante (action A-4).

## 6. Écarts à la lettre

- Vous avez demandé « A1 », la reprise des contrôles → j'ai fait la vague 1 sur 3 du crawler → la consigne de l'étude impose des vagues, chacune vérifiée par la recette avant la suivante.
- L'agent du lot C a choisi lui-même 2 seuils que l'amont laissait ouverts : un titre de page de 30 à 60 caractères, et les propriétés attendues de 2 types de données structurées. Ils ne jouent qu'en avertissement.

## 7. Risques

- **Recette rouge le 22/12.** Signal : la revue de `referentiel/fiche-entreprise-chatgpt.md` n'est pas faite au 21/12. Parade : TF-3201, inscrit par l'autre session, à faire entre le 18 et le 21/12.
- **Avertissements bruyants sur un vrai site.** Signal : un audit qui en sort des dizaines par page. Parade : la mesure du bruit, inscrite à TF-3193, avant tout passage en bloquant.

## 8. Prochaines actions

A-2 et A-3 du point d'étape précédent sont faites (bloc 4). Ordre : la mesure du bruit d'abord, parce qu'elle dit si la vague 1 tient ; les 2 constats ensuite, parce qu'ils sont courts ; la vague 2 en dernier.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-4 | Mesurer le bruit des 18 nouveaux avertissements sur une mission existante de la forge | à lancer | TF-3193 | auto_ia | hors_mandat : « A1 » lançait la reprise, la mesure vient après | `scripts/crawler.py` de la forge sur un projet de `missions.json` | si rien n'est fait : les avertissements restent jugés sur des fixtures seules |
| A-5 | Trancher les 2 constats : grappes K17 et K22 comptées à tort, option `--rendu-js` contraire à la matrice des sources | à lancer | TF-3203, TF-3204 | auto_ia | hors_mandat : constats nés du lot B | `referentiel/controles-claude-seo.md`, `referentiel/sources-donnees.md` | si rien n'est fait : 5 contrôles comptés versables à tort, et un outil dit absent qui existe |
| A-6 | Lancer la vague 2 du crawler : lecture du HTML étendue, puis grappes K9, K1, K12 et K13 | à lancer | TF-3193 | auto_ia | hors_mandat : vague suivante, après A-4 | `scripts/controles_claude_seo.py` | si rien n'est fait : 287 contrôles du catalogue (305 moins 18) restent sans outil |

## 9. Traces

- Forge : `C:\dev\digit-ai-forge-seo-geo`, commits `17f2030`, `5ab0c27`, `7bdca29`, puis `7b435cb` à `d955585`, publiés.
- Recettes rejouées : `C:\Users\iguan\AppData\Local\Temp\claude\s\178295367604\scratchpad\tri1214\recette-a.txt`, `recette-ab.txt` et `recette-c.txt`, même dossier.
- Registre du pilot : `todo/TODO.jsonl`, commit `e9999838`.
- Consignes des 3 lots : `consigne-lot-a.md`, `consigne-lot-b.md` et `consigne-lot-c.md` dans `C:\Users\iguan\AppData\Local\Temp\claude\s\178295367604\scratchpad\tri1214\`.
- Relecture d'intention : `RI-20261214-05`, à `todo/relectures-intention.jsonl`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Controles Claude SEO repris dans la forge SEO - 20261214f.md`.

Réponse recommandée : A4, A5
