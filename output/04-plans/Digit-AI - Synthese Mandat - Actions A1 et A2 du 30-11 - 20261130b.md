---
destinataire: humain
---

# Synthèse Mandat — actions A-1 et A-2 du 30/11/2026

## Guide — importer la charte du client dans vos 2 comptes

Source : page officielle « Use skills in Claude » du centre d'aide de Claude, https://support.claude.com/en/articles/12512180-use-skills-in-claude, lue le 30/11/2026. Le poste porte 2 comptes Claude, et chacun a sa copie de la charte en 1.1.0 (mesuré sous `~\.claude` et `~\.claude-b`) : faites ces gestes dans chacun.

1. Ouvrir la liste des skills.
   - Ouvrez claude.ai.
   - Ouvrez Customize.
   - Ouvrez Skills.
   - Résultat attendu : la liste de vos skills, où figure la charte du client.
2. Lancer l'import.
   - Cliquez « + ».
   - Choisissez « Create skill ».
   - Choisissez « Upload a skill ».
   - Résultat attendu : une fenêtre de choix de fichier.
3. Choisir l'archive.
   - Prenez `C:\dev\_confidentiel\skills-a-importer\client-a-page-html-1.2.0.zip` ; sa racine porte le dossier `client-a-page-html`, au nom du skill, comme la page l'exige.
   - Résultat attendu : la charte apparaît en version 1.2.0 dans la liste.
4. Si l'import est refusé parce que le nom existe déjà.
   - Retirez la charte 1.1.0 de la liste.
   - Refaites les étapes 2 et 3 ; la page ne dit pas si un import remplace un skill du même nom.
   - Résultat attendu : une seule charte, en version 1.2.0.

Au prochain démarrage, la session vérifie sous les 2 profils que la version 1.2.0 est arrivée.

## 0. Synthèse d'ouverture

Les 2 actions sont faites. La charte d'un client sait maintenant juger les codes sans infobulle et les registres doublés : sur la page que son porteur avait refusée le 27/11, elle passe de PASS à FAIL. Elle vous attend dans le canal confidentiel, prête à importer dans les skills de vos 2 comptes, seul geste qui vous revient. Côté pilot, 3 recettes rouges sur toutes les versions sont réparées sans relâcher leur seuil : un rouge neuf ne se confondra plus avec elles.

Livré : [Synthèse des actions A-1 et A-2 du 30/11](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Actions%20A1%20et%20A2%20du%2030-11%20-%2020261130b.md)

## 1. En-tête d'identification

Exécution de votre sélection « A1, A2 » sur la synthèse du 28/11 au 30/11. Dépôts touchés : le pilot `digit-ai-factory` et le canal confidentiel `digit-ai-confidentiel`, privé. Période : du 30/11/2026 à 11:07 au 30/11/2026 à 12:07, heure de Paris. Session pilote Claude Opus 5.5, sans agent.

Intention : fermer les 2 restes du passage, la charte du client et les rouges du pilot, en exécutant tout ce qui ne vous revient pas.

Test rétro : la charte portée accuse les fixtures rouges et la page refusée ; les recettes du pilot ne rougissent plus sans raison ; ce qui reste vous revient en un geste nommé.

## 2. Verdict

A-1 : la charte du client 1.2.0 joue 3 règles du socle par appel de son juge ; fixtures rouges L17 et L18 en FAIL, vertes silencieuses, page refusée de PASS à FAIL. A-2 : 3 recettes réparées sur 7 rouges, 4 contrôles d'état relevés ; 1 sujet créé et clos (TF-2927).

## 3. Décisions attendues

Aucune décision neuve ne vous revient ; un geste vous revient au bloc 8, A-1.

- D-221 : rouvrir l'exclusion « Pas de vidéo », posée le 16/11 à 15:06, inchangée.
- D-231 : confier dès maintenant à Codex et Antigravity le code borné, posée le 21/11 à 17:36, inchangée.
- D-246 : remise des jetons du dossier de marque sur la charte du socle, posée le 26/11 à 15:09, inchangée.
- D-250 : suite de la revue du prompt boussole et astuces, posée le 30/11 à 11:55 par une autre session, inchangée.

## 4. Traité

- **Charte du client, canal confidentiel** (TF-2920, TF-2921) : son juge de 155 lignes appelle celui du socle pour L17 (fiche dans la ligne de son registre), L18 (code qui porte son sens) et L38 (tableau doublé par des fiches), sans les recopier ; version 1.2.0, archive à importer. Preuve : L17 rouge 2 constats, L18 rouge 7, L38 en avertissement comme au socle, vertes à 0 ; la page refusée le 27/11 passait PASS et rend FAIL (L18, L38). Enregistré et envoyé : 1baf071.
- **Sortie de la charte sous Windows** : elle plantait sur la flèche d'un constat du socle en sortie redirigée ; forcée en UTF-8, rejouée sur les 7 fixtures.
- **Page HTML, pilot** (TF-2927) : le cas vert de la recette attendait « style PASS », masqué par 2 alertes neuves sans rapport avec la page. La fixture suit désormais la règle des 6 phrases par paragraphe, et le vert se juge à ce que le remède doit faire taire. Preuve : 17/17.
- **Budgets de temps, pilot** (TF-2927) : les recettes des fiches et des sessions mesurent d'abord un démarrage de Node à vide. Au-delà de 150 ms, elles déclarent leur budget non jouable, avec la mesure, au lieu d'un rouge. Le seuil de 300 ms ne change pas. Preuve : fiches 7/7 et 2 cas déclarés (Node à vide 1 480 ms), sessions 25/25 et 1 déclaré (745 ms), module 4/4 ; forcé, le budget rend toujours FAIL sur ce poste chargé.
- **Contrôles d'état** : skills installés PASS, index des livrables PASS. Enregistré : 9126f970.
- **Registre** : TF-2927 créé, décidé par votre sélection et clos ; TF-2920 et TF-2921 en attente de votre geste ; oracle du registre PASS.
- Relecture d'intention : sans objet, aucune consigne d'agent dans ce tour.

## 5. Non traité

- Les sceaux de 7 livrables du pilot, modifiés après leur jugement par des commits des 02, 13 et 21/11, dont une renumérotation de décisions — motif : hors_mandat ; votre action A-2 visait les rouges hors parc, et ce contrôle juge l état réel du parc.
- Le rendu des instances de la bibliothèque — motif : borne_atteinte ; il a dépassé son délai de 15 minutes sous charge et n'a rien jugé.
- La revue datée de 9 familles du référentiel des tics, en retard depuis le 16/11 — motif : hors_mandat, vue en passant ; c'est elle qui masquait le cas vert.

## 6. Écarts à la lettre

- L'action disait « porter L17, L18 et L38 dans la charte » → j'ai fait appeler le juge du socle par la charte → recopier 3 règles d'un juge de 5 942 lignes dans un juge de 155 aurait créé une seconde version de ces règles, à maintenir 2 fois.
- L'action disait « corriger les rouges qui ne viennent pas du parc » → les budgets ne sont pas corrigés mais déclarés non jouables sur poste chargé → le seuil de 300 ms est celui de la doctrine, et le poste ne pouvait pas le juger.

## 7. Risques

- **Budget jamais jugé** : si le poste reste chargé, le budget se déclare à chaque passage sans être joué. Signal : la ligne « [NON JOUÉ] … poste chargé » à chaque recette entière. Parade : la recette, machine au repos, ou `FORGE_BUDGET_FORCE=1`.
- **Charte plus sévère** : à l'import, des pages du client acceptées hier peuvent rendre FAIL sur L18. La dernière version de la page du produit porte encore 7 codes sans sens. Signal : un FAIL L18 chez le produit. Parade : la légende des préfixes que la règle demande, ou `--sans-socle` le temps d'une remise.

## 8. Prochaines actions

Ordre : l'import d'abord, parce que la charte n'agit qu'une fois dans votre compte ; puis les sceaux.

| Sél. | Action | Identifiant | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|
| A-1 | Importer la charte du client 1.2.0 dans les réglages des skills de votre compte claude.ai, à la place de la 1.1.0 | TF-2920 | manuelle_utilisateur | acces : voies mesurées le 30/11/2026 à 12:05 — identité de la session : aucune clé d'API (`env-session.mjs --presente ANTHROPIC_API_KEY` rend « non »), et l'aide de `claude` ne porte aucune commande d'import de skill ; identités de service : aucune ne détient les skills du compte ; automatisation des dépôts : 0 script du parc (`git grep`, seule trace au registre, TF-1991, même geste humain le 02/11) ; API de la plateforme : `https://api.anthropic.com/v1/skills` rend HTTP 401 sans clé, et elle sert les skills de l'API, pas ceux synchronisés du compte ; reste l'interface, selon « Use skills in Claude » du centre d'aide, lue le 30/11/2026 | `C:\dev\_confidentiel\skills-a-importer\client-a-page-html-1.2.0.zip`, gestes au Guide en tête, source https://support.claude.com/en/articles/12512180-use-skills-in-claude lue le 30/11/2026 | si rien n'est fait, les pages du client passent encore leur charte avec des codes sans infobulle |
| A-2 | Trancher les 7 sceaux périmés du pilot : re-sceller les modifications voulues ou leur donner un nouvel indice | neuve | auto_ia | hors_mandat | `node scripts/verifier-jugement.mjs output` | si rien n'est fait, la recette entière garde un rouge de contrôle d'état |

## 9. Traces

- Canal confidentiel : `skills-a-importer/client-a-page-html/`, `skills-a-importer/client-a-page-html-1.2.0.zip`, `LISEZMOI.md` ; commit 1baf071
- Pilot : `oracles/hook-page-html.mjs`, `oracles/hook-fiches.test.mjs`, `oracles/hook-sessions.test.mjs`, `oracles/lib-charge-poste.mjs`, `oracles/lib-charge-poste.test.mjs` ; commit 9126f970, et celui de cette synthèse
- Registre : `todo/TODO.jsonl` (TF-2927, TF-2920, TF-2921)

Réponse recommandée : A2
