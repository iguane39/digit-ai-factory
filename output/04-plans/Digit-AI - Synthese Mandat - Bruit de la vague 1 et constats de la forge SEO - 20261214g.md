---
destinataire: humain
---

# Synthèse Mandat — bruit de la vague 1 et 2 constats de la forge SEO (14/12/2026)

## 0. Synthèse d'ouverture

Les 18 nouveaux contrôles de la forge SEO ont été essayés sur un vrai site, le vôtre, sur 60 pages. Deux sont trop bavards : ils signalent presque toutes les pages, sur des seuils que Google ne publie pas, et ne doivent jamais bloquer un audit. Trois relèvent de vrais défauts de votre site : un aperçu de partage qui pointe vers l'accueil sur 7 pages, des pages de rubrique du blog sans titre principal, et la page du blog sans image de partage. L'essai a aussi trouvé une panne sérieuse : sur tout site qui refuse les robots Python, l'outil d'exploration ne lisait aucune page. Elle est corrigée et testée. Les 2 incohérences repérées au catalogue sont tranchées. Tout est publié ; rien n'est attendu de vous.

## 1. En-tête d'identification

Mandat sur `digit-ai-forge-seo-geo`, piloté depuis `digit-ai-factory`, le 14/12/2026, de 11:16 à 11:38, heure de Paris relevée par `date`. Session pilote Claude Opus 5.5, sans agent de travail ; 1 relecture d'intention en agent `verificateur`.

Intention : jouer « A4, A5 » de la synthèse 20261214f : mesurer le bruit des 18 avertissements de la vague 1 sur un site réel (TF-3193), et trancher les 2 constats TF-3203 et TF-3204.

Test rétro : un tableau de bruit par contrôle, mesuré sur un crawl réel ; les grappes K17 (liens entrants) et K22 (pré-publication d'un article) arbitrées contrôle par contrôle ; la matrice des sources d'accord avec l'outil ; la recette de la forge verte.

## 2. Verdict en une ligne

Sur 60 pages de `https://www.digit-ai.fr/` : 128 avertissements, 2,13 par page ; K2-02 (grappe K2, balises de page : title trop long) sur 92 % des pages et K6-05 (grappe K6, liens et ancres : densité de liens internes) sur 98 %. Recette de la forge sur `80c653c` : exit 0, « 25 vérification(s), 492/492 cas conformes ».

## 3. Décisions attendues

Aucune décision ne vous revient : les 2 constats relevaient de la forge, sous le mandat permanent d'écriture et de push.

## 4. Traité

- **Le site mesuré.** La forge n'a qu'une mission d'essai, sans site réel (`missions.json`). J'ai pris votre site, dont `robots.txt` ouvre tout aux robots, avec un plafond de 60 pages et une demi-seconde entre 2 requêtes, dans un projet jetable hors des dépôts.
- **Une panne trouvée et corrigée.** Le premier crawl a rendu 0 page et 403 adresses écartées. Le crawler lisait `robots.txt` sous l'agent par défaut de Python, que votre site refuse en 403 : `curl` le montre (403 pour `Python-urllib`, 200 pour l'agent de la forge). Correctif `992b183` : `robots.txt` se lit sous l'agent du crawler, avec les mêmes règles qu'avant pour 401, 403, 404 et 5xx. Nouveau test `scripts/test_robots_agent.py` : rouge sur l'ancien crawler (0 page), vert après (6/6). La sortie console passe en UTF-8 : un caractère « ≥ » faisait finir le crawl en erreur après l'écriture de ses résultats.
- **Le bruit, contrôle par contrôle** (`scripts/crawler.py --max 60`, puis un script de décompte) :

| Contrôle | Pages | Part | Lecture |
|---|---|---|---|
| K2-02, title au-delà de 60 caractères | 55 | 92 % | bruyant, seuil de l'amont non sourcé |
| K6-05, liens internes pour 1 000 mots hors de 3 à 5 | 59 | 98 % | bruyant, seuil de l'amont non sourcé |
| K2-05, `og:url` différent du canonical | 7 | 12 % | défaut réel |
| K3-02, page sans H1 (titre principal de la page) | 6 | 10 % | défaut réel |
| K2-17, page sans `og:image` | 1 | 2 % | défaut réel |

  13 des 18 contrôles restent muets sur ce site. La mesure est écrite au catalogue, version 1.2.0, section « Mesure du bruit de la vague 1 ».
- **TF-3203, grappes K17 et K22.** K17-01 et K17-02 restent, à condition que le client fournisse sa liste de liens. K17-03 est écarté, parce qu'un graphe de liens entre domaines est un index de liens, absent sans exception. K22-01 reste ; K22-02 est écarté comme doublon de K2-02. Le catalogue compte 303 contrôles versables. Commit `80c653c`.
- **TF-3204, navigateur headless.** `referentiel/sources-donnees.md` 1.1.5 le dit absent par défaut, chargé par `--rendu-js` quand Playwright est installé ; c'est le cas sur ce poste. Le test `test_voie_connecteur.py` a rougi sur l'ancienne phrase, et sa fixture suit la nouvelle. Commit `f63b8d8`.
- **Publication.** Forge poussée `d955585..80c653c` à 11:35 ; `git rev-list` rend 0 commit d'écart. Arbre de travail retiré par `scripts/retirer-arbres-campagne.mjs`, selon votre réponse 281a.
- **Registre.** TF-3203 et TF-3204 décidés sous R-58 puis clos ; TF-3193 porte la mesure et reste ouvert pour les vagues 2 et 3. Commit `78395a1b` du pilot, 5 lignes, `oracle-todo` PASS avant et après.

Relecture d'intention : sert, RI-20261214-06, 2 écarts mineurs : la correction du crawler, écrite ci-dessus et nécessaire à la mesure, et un réglage du poste (TF-3205) que le relevé voit dans le dépôt mais qui vient d'une autre session, pas de ce tour.

Mesuré sur : `crawl-www.digit-ai.fr-20261214.json`, relu à 11:33, périmètre 60 pages.

## 5. Non traité

- **La mesure sur une mission de la forge** — motif : hors_mandat, la forge n'a aucune mission sur un site réel ; votre site en tient lieu, et la mesure se refera à la première mission.
- **Les 3 défauts réels de votre site** — motif : hors_perimetre, le dépôt du site n'est pas suivi par la Factory et n'a pas de mandat ; ils sont proposés en A-7.

## 6. Écarts à la lettre

- Vous avez demandé une mesure « sur une mission existante » → je l'ai faite sur votre site → la forge n'a qu'une mission d'essai, sans site.
- Vous avez demandé une mesure → j'ai aussi corrigé le crawler → sans ce correctif, la mesure rendait 0 page.

## 8. Prochaines actions

A-4 et A-5 sont faites (bloc 4). Ordre : les défauts de votre site d'abord, parce qu'ils sont visibles de vos lecteurs ; la vague 2 ensuite.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-7 | Corriger les 3 défauts de votre site : `og:url` des 7 pages, H1 des pages de rubrique du blog, `og:image` de `/blog` | à lancer | neuve | auto_ia | hors_mandat : le dépôt `C:\dev\digit-ai.fr` est hors de la liste suivie par la Factory, une session doit y être ouverte | session ouverte dans `C:\dev\digit-ai.fr` | si rien n'est fait : un partage de ces 7 pages montre l'aperçu de l'accueil |
| A-6 | Lancer la vague 2 du crawler : lecture du HTML étendue, puis grappes K9, K1, K12 et K13 | à lancer | TF-3193 | auto_ia | hors_mandat : vague suivante | `scripts/controles_claude_seo.py` de la forge | si rien n'est fait : 285 contrôles du catalogue (303 moins 18, projeté) restent sans outil, compte projeté |

## 9. Traces

- Forge : `C:\dev\digit-ai-forge-seo-geo`, commits `992b183`, `f63b8d8` et `80c653c`, publiés.
- Crawl et mesure : `C:\Users\iguan\AppData\Local\Temp\claude\s\178295367604\scratchpad\tri1214\bruit\`, dont `mesure-digit-ai-fr.txt`.
- Recettes : `recette-d2.txt` (rouge de `test_voie_connecteur.py`) et `recette-d3.txt` (492/492) dans `C:\Users\iguan\AppData\Local\Temp\claude\s\178295367604\scratchpad\tri1214\`.
- Registre du pilot : `todo/TODO.jsonl`, commit `78395a1b`.
- Relecture d'intention : `RI-20261214-06`, à `todo/relectures-intention.jsonl`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Bruit de la vague 1 et constats de la forge SEO - 20261214g.md`.

Réponse recommandée : A7
