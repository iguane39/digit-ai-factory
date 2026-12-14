---
destinataire: humain
---

# Synthèse Mandat — étude Claude SEO et tri TikTok du 14/12 (14/12/2026)

## 0. Synthèse d'ouverture

Vos 4 réponses sont jouées. L'extension Claude SEO ne doit pas être installée. Elle porte pourtant beaucoup de contrôles qui manquent à notre forge SEO : sur 563 relevés, 335 n'existent pas chez nous, et 305 se reprennent sans aucun abonnement payant. Le travail de reprise est inscrit au registre en 4 sujets. Les 2 favoris illisibles sont écoutés : l'un présente un outil de prospection, l'autre le montage vidéo par Claude. Leurs auteurs ne donnent la méthode que contre un commentaire, ils restent sans suite. Le tri est mis à jour et publié. Rien n'est attendu de vous ; une action vous est proposée, commencer la reprise des contrôles.

Livré : [Étude Claude SEO pour la Factory](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Claude%20SEO%20pour%20la%20Factory%20-%2020261214c.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Claude SEO pour la Factory - 20261214c.md)

Livré : [Tri des sujets Claude et IA des favoris TikTok, version d](output/03-etudes/Digit-AI%20-%20%C3%89tude%20-%20Tri%20des%20sujets%20Claude%20et%20IA%20des%20favoris%20TikTok%20-%2020261214d.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261214d.md)

## 1. En-tête d'identification

Mandat sur le pilot `digit-ai-factory`, le 14/12/2026, de 09:38 à 10:23, heure de Paris relevée par `date`. Session pilote Claude Opus 5.5 ; 1 agent `redacteur` pour l'étude, 34 minutes ; 1 relecture d'intention en agent `verificateur`.

Intention : jouer les réponses « 283b, A1, A2, A3 », puis « A1, A2 », à la synthèse du tri TikTok du 14/12.

Test rétro : les 2 favoris sont rangés avec leur motif, l'étude Claude SEO est écrite et jugée, les constats sont au registre, et le tri mis à jour est publié.

## 2. Verdict en une ligne

Étude Claude SEO à PASS par `oracle-etude-opportunite` (10 règles sur 10), verdict O3 ; tri en version d à PASS par `oracle-tri-de-sujets` (22 entrées, 17 lignes) ; `oracle-ecriture` à PASS sur les deux ; 6 candidats inscrits, `oracle-todo` PASS avant et après.

## 3. Décisions attendues

Aucune décision ne vous revient : D-283 a reçu votre réponse (b) à 09:38, et l'étude ne réserve aucune décision humaine.

## 4. Traité

- **283b, écoute des 2 favoris.** Chacun a été téléchargé une fois par le module Python `yt_dlp`, puis j'en ai tiré 14 images et une transcription Whisper locale. La vidéo et l'audio sont ensuite supprimés (52 et 38 secondes de vidéo). @henriexploria décrit un skill où 12 instances de Claude votent sur 4 sources de signaux. @chlo.mrd_ montre Claude qui ajoute des effets animés à une vidéo filmée. Les 2 sont notés 10 et 11, sous le seuil de 14 : sans suite, faute de source lisible. Le skill de `clip-de-presentation` ne fait pas d'incrustation dans une vidéo filmée.
- **A1, étude Claude SEO.** Un agent `redacteur` a lu le dépôt au commit `ab9fe9f` sans rien exécuter. Il relève 563 vérifications : 33 déjà vérifiées par un outil de la forge, 111 écrites sans outil, 335 manquantes en 25 grappes, 81 hors périmètre, 3 contraires à une règle. 305 des manquantes se jouent sans accès payant ni compte tiers. Verdict O3 : verser les contrôles au référentiel de la forge avec l'attribution MIT, étendre son crawler par vagues, sans installer l'extension. J'ai rejoué les 2 oracles moi-même : PASS. J'ai vérifié 2 constats de l'agent dans la forge : l'en-tête « Version 1.0.0 — 2026-10-19 » et la revue annoncée au 2026-11-19, sans trace.
- **A2 et A3, puis les candidats de l'étude.** 6 candidats inscrits par `todo/journaliser.mjs`. TF-3189 vise le produit de prospection (Sellbird). TF-3190 vise les propriétés de plateforme de la Search Console. TF-3192 porte le référentiel de contrôles, TF-3193 le crawler en 3 vagues, TF-3194 les 5 jetons de robots IA et 2 gestes Google, TF-3195 la revue de novembre non consignée. TF-3191 avait été pris entre-temps par une autre session.
- **Tri en version d.** La ligne Claude SEO porte le résultat de l'étude et les 2 favoris écoutés ont leur ligne. La version a est rangée sous `old/` par `scripts/renommer-livrable.mjs`, qui l'a journalisée. 18 retenus, 4 hors filtre, 0 non qualifié.
- **Enregistrement et publication.** Commits `38b6a105` et `ff9c45c7`, poussés sous le GO permanent du pilot (D-54 (b)) ; `git rev-list` rend 0 commit d'écart avec `origin/main` à 10:23. Cette synthèse part dans un commit à part.

Relecture d'intention : sert, RI-20261214-04, 1 écart mineur : le relecteur n'a pas relié « A1, A2 » à un livrable, et ces 2 sélecteurs désignaient l'étude et la publication déjà en cours.

Mesuré sur : `input/Tiktok/rangement-20261214.json`, relu à 10:12, périmètre 22 entrées.

## 5. Non traité

- **La reprise des contrôles dans la forge SEO** — motif : hors_mandat, « A1 » demandait l'étude ; la reprise est l'action A-1 ci-dessous.
- **61 des 72 fichiers de références de l'extension** — motif : borne_atteinte, l'étude les déclare non lus ; son total de 563 est un plancher.
- **La réservation de D-283 au registre des décisions** — motif : hors_perimetre, `decisions/REGISTRE.jsonl` porte aussi des entrées d'une autre session non enregistrées.

## 6. Écarts à la lettre

- Vous avez demandé l'étude → elle a aussi produit 4 candidats → l'étude n'écrit qu'un fichier et renvoie l'inscription à la session ; un candidat ne décide rien.

## 8. Prochaines actions

Ordre : les données datées d'abord, parce qu'elles sont courtes et vérifiables ; le référentiel ensuite ; le crawler en dernier, parce qu'il lit le référentiel.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Reprendre dans la forge SEO les contrôles qui lui manquent : jetons de robots IA et gestes Google vérifiés, puis le référentiel des 305 contrôles, puis la première vague du crawler | à lancer | TF-3194, TF-3192, TF-3193 | auto_ia | hors_mandat : « A1 » demandait l'étude, pas sa mise en œuvre | `digit-ai-forge-seo-geo/referentiel/`, `scripts/crawler.py` | si rien n'est fait : la grille reste à 0 nœud sur HTTPS, en-têtes de sécurité, balises de page, images et sitemap |
| A-2 | Rattraper la revue de novembre des gestes Google de la forge SEO | à lancer | TF-3195 | auto_ia | hors_mandat : constat en passant de l'étude | `digit-ai-forge-seo-geo/referentiel/gestes-google-verifies.md` | si rien n'est fait : les audits de décembre lisent des gestes Google revus en octobre |


## 9. Traces

- Étude : `output/03-etudes/Digit-AI - Étude - Claude SEO pour la Factory - 20261214c.md`, commit `ff9c45c7`.
- Tri : `output/03-etudes/Digit-AI - Étude - Tri des sujets Claude et IA des favoris TikTok - 20261214d.md` ; version a sous `output/03-etudes/old/`.
- Rangement et transcriptions, ignorés par git : `input/Tiktok/rangement-20261214.json`, `input/Tiktok/transcriptions-20261214/`.
- Registre : `todo/TODO.jsonl`, TF-3189, TF-3190 et TF-3192 à TF-3195.
- Renommage : `references/RENOMMAGES-LIVRABLES.jsonl`.
- Relecture d'intention : `RI-20261214-04`, à `todo/relectures-intention.jsonl`.
- Synthèse : `output/04-plans/Digit-AI - Synthese Mandat - Etude Claude SEO et tri TikTok du 14-12 - 20261214e.md`.

Réponse recommandée : A1, A2
