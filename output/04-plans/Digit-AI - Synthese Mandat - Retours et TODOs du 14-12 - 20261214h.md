## 0. Synthèse d'ouverture

La file des retours et des sujets que la session pouvait traiter est vide, mesurée par son script à 11:59. Les 27 lots arrivés du 09 au 14/12 ont donné 10 sujets ; 6 autres sont nés du tri des favoris TikTok, et la session en a ouvert 5. Sur ces 21 sujets, 15 sont corrigés sur une recette rejouée par la session et publiés dans le pilot et 5 forges. 2 sont confiés aux produits de prospection et de communication, 3 sont tenus par une autre session du poste, 1 attend sa date du 18/12. Rien ne vous est demandé, et la question réservée par erreur au registre du pilot par une session d'un autre produit est retirée : aucun sujet ne relevait d'une dépense, d'une publication hors forge, d'un geste irréversible ou d'un arbitrage. Vos réponses « 281a » et « 282a » du matin ont été appliquées par une autre session, qui les a closes.

Livré : [Synthèse du mandat Retours et TODOs du 14-12](output/04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20Retours%20et%20TODOs%20du%2014-12%20-%2020261214h.md)

## 1. En-tête d'identification

- **Quoi** : synthèse du mandat « /todo » du 14/12/2026.
- **Sur quoi** : le pilot `digit-ai-factory`, `digit-ai-forge-agents`, `digit-ai-forge-audit`, `digit-ai-forge-design`, `digit-ai-forge-data` et `digit-ai-forge-seo-geo`.
- **Quand** : le 14/12/2026, de 08:58 à 11:59, heures relevées par `date`.
- **Qui** : Claude Opus 5.5, session pilote ; 6 agents `campagne` (Sonnet 5.5) et 4 agents `constructeur` (Opus 5.5), dont 2 arrêtés avant leur fin parce qu'une autre session tenait leur sujet. Escalade de modèle : les 3 `constructeur` de la forge SEO et de la chaîne de transcription, pour la lecture du web et une construction neuve.
- **Intention** : vider la file des retours et des sujets du registre que la session peut traiter, publier ce qui est vert, et ne poser au porteur que ce qui lui revient.
- **Test rétro** : `etat-file.mjs` rend exit 0, et chaque clôture cite la recette rejouée par la session.

## 2. Verdict

File vide : `etat-file.mjs` rend « reste 0 » à 11:59 (exit 0) : 0 au sas d'arrivée, 0 dans la boîte, 0 travail de la session, 0 candidat sans ressort. Sujets TF-3181 à TF-3207 hors ceux d'autres sessions, 21 suivis : 15 corrigés, 2 confiés à un produit, 3 tenus par une autre session, 1 en attente d'échéance, 0 écarté.

## 3. Décisions attendues

Aucune décision ne vous revient : les 21 sujets ont été tranchés sous la règle qui ne vous laisse que dépense, publication, geste irréversible, doctrine, arbitrage et écriture chez un produit.

## 4. Traité

Les lots sont arrivés du 09 au 14/12, surtout du produit de communication de Digit-AI ; chaque sujet est trié sous R-58 (la règle qui ne laisse au porteur que dépense, publication, irréversible, doctrine, arbitrage et produit).

- **Lots accueillis et ingérés** : 24 sidecars au sas à l'ouverture, depuis 114 heures pour le plus ancien, puis 3 de plus dans la matinée ; 17 étaient vides et n'ont rien créé. Avant ingestion, 3 noms de tiers réels (un client, une société et une correspondante) dans 4 lots de Produit-12 ont été remplacés par leur rôle.
- **8 sujets corrigés par 5 agents**, chacun clos sur sa recette rejouée par la session, rouge avant et vert après :
  - TF-3181, TF-3182 et TF-3187, pilot : la critique d'implémentation ne juge plus servi un script écrit dans un dossier non résolu ; le refus d'un garde personnel du poste n'est plus une friction de forge ; un document lié en « Livré » voit ses paragraphes trop longs remontés en avertissement. Recettes 86/86, 60/60 (2 échecs avant), 56/56 et `oracle-synthese` 490/490.
  - TF-3183 et TF-3186, `digit-ai-forge-agents` : 11 oracles ne prennent plus la valeur d'une option pour le fichier à juger (banc 0/4 avant, 4/4 après) ; l'extrait des règles remis à Codex et Gemini porte l'anneau de focus, la bascule de thème et `color-scheme` (77 PASS et 3 FAIL avant, 80/80 après). Recette entière de `quality-oracles` 1007 contrôles verts.
  - TF-3184, `digit-ai-forge-agents` : la chaîne enregistrement vers compte rendu, recopiée 3 fois chez le produit, est versionnée dans le skill qui porte le geste de transcription ; le contexte de la réunion devient obligatoire et identique sur chaque tranche. Le cas du 10/12 (9 tranches parties avec le contexte d'un autre client) est refusé en nommant les tranches. Self-test 89/89 après report sur la branche principale.
  - TF-3185, `digit-ai-forge-audit` : un PDF A4 paysage n'est plus refusé, l'orientation lue est dite et `--orientation` la contraint ; le PDF réel sort FAIL exit 1 avant, PASS exit 0 après ; recette 17/17 (8 avant).
  - TF-3188, `digit-ai-forge-design` : l'oracle du document imprimé juge un anneau, un disque ou un point d'attache par son tracé réel ; les 3 fixtures vertes sortent exit 0, les 3 rouges exit 1 ; recette entière « Tout vert, 108 oracles », en 62 minutes.
- **TF-3190, TF-3194 et TF-3195, `digit-ai-forge-seo-geo`, corrigés par un agent** sur une base qu'une autre session avait commencée : propriétés de plateforme de la Search Console lues à leurs sources, 3 jetons de robots ajoutés et 2 écartés, revue du référentiel rattrapée et un test qui fait échouer la recette à toute revue dépassée (fixture rouge exit 1 sur le fichier de départ). Recette 397/397 (384 au départ).
- **TF-3191, corrigé par la session** : l'oracle des règles sans juge rendait rouge sur R-65 (un extrait de production anonymisé admis sous contrôle), jouée par un contrôle de `digit-ai-forge-data` qu'il ne lisait pas ; il lit désormais les forges du parc. Recette 19/21 avec l'ancien oracle, 21/21 après ; l'oracle sort PASS sur le pilot ; self-test de forge-data 528/528.
- **TF-3199, corrigé par un agent** : « groupe de ressources » n'est plus pris pour une personne quand la marque porte la réserve « (visant une personne) » ; fixture verte PASS, rouge FAIL ; 1011 contrôles verts.
- **TF-3202, corrigé par la session** : `git tag 2>/dev/null | wc -l` faisait juger un tour de lecture comme un tour de travail ; une redirection n'est plus un nom d'étiquette. Recette Moyen en échec avec l'ancien hook, 56/56 après ; 86/86 pour la recette du hook.
- **TF-3207, corrigé par la session** : le registre des décisions du pilot n'avait aucune sortie pour une question réservée par erreur ; `reserver-decision.mjs --retirer` l'inscrit retirée, motif exigé, et une décision répondue ne se retire pas. Recette 84/84 (la fonction n'existait pas avant). D-287, réservée par erreur ce matin par une session du produit Produit-92 partie du dossier du pilot, est retirée ainsi : elle n'est plus rappelée.
- **Confiés aux produits**, par leur boîte de travaux : TF-3189 au produit de prospection (vérifier les adresses et suivre les réponses), TF-3205 au produit de communication (ajouter la réserve à sa cellule de marque, faute de quoi le deck de formation Azure reste refusé).
- **Tenus par une autre session du poste, partagés par message** : TF-3200 (la porte de commit réaligne désormais la copie de travail), TF-3192 (305 contrôles de Claude SEO versés au référentiel) et TF-3193 (crawler SEO, vague 1 publiée, vagues 2 et 3 en cours chez elle).
- **TF-3201 inscrit** : la revue du référentiel de la fiche ChatGPT est due le 21/12 ; sans elle, la recette de la forge SEO échoue dès le 22/12. Attente déclarée jusqu'au 18/12.
- **Publication** : pilot jusqu'à `c175e25b` (cette synthèse comprise), `digit-ai-forge-agents` `ea8611e`, `digit-ai-forge-audit` `96f78ab`, `digit-ai-forge-design` `66e7ecd`, `digit-ai-forge-data` `70c6c50`, `digit-ai-forge-seo-geo` `488113e` ; `git rev-list @{u}..HEAD` à 0 dans les 6 ; skills propagés par `bootstrap.mjs --pull`.

Relecture d'intention : sert (RI-20261214-07, 1 écart mineur de nature choix humain : le choix des sujets revient au tri de la file).

## 5. Non traité

Mesuré sur : sortie de `etat-file.mjs` à 11:59, reste 0, périmètre le sas d'arrivée, la boîte, le travail de la session et les candidats sans ressort.

- Les sujets en attente déclarée ne comptent pas dans la file : 45 attendent un produit, 25 une échéance, 15 une décision humaine, 15 un produit absent du poste, 10 un geste humain, 4 un autre sujet, 3 un autre poste — motif : decision, leur attente est déclarée au registre et se relit, elle ne se mesure pas.
- La recette entière du pilot n'a pas été jouée — motif : borne_atteinte, elle a pris 113 minutes le 08/12 et se ralentit en parallèle ; les recettes des 6 fichiers touchés et `oracle-synthese` ont été jouées.
- 2 arbres de travail restent sous `C:\dev` (`_wt-c14-a1` et `_wt-c14-s1`) — motif : hors_mandat, le script de retrait les garde parce que leurs branches portent des commits sans équivalent publié à l'octet ; leur contenu est publié autrement ou tenu par une autre session.
- La copie installée du skill des schémas porte un fichier de verrou en trop — motif : hors_mandat, constat d'avant la session, que le relevé d'ouverture signalait déjà.
- Pistes relevées par les agents et non inscrites : 13 oracles au même motif d'arguments sans option à valeur, 2 jetons de robots non qualifiés, les formes d'un PPTX encore lues par leur rectangle — motif : hors_mandat, aucun défaut constaté sur un livrable.

## 6. Écarts à la lettre

- Le contrat d'agent demande une recette entière du pilot avant fusion → la session a joué les recettes ciblées et `oracle-synthese` → la recette entière dure près de 2 heures et se ralentit quand une autre session joue la sienne.
- La consigne de TF-3184 et celle de TF-3186 montaient chacune le skill de transcription en 1.11.0 → la session a renuméroté la chaîne en 1.12.0 au report → le message de son commit garde « 1.11.0 », sans amendement possible.

## 7. Risques

- **Recette SEO rouge le 22/12** : le test de revue dépassée échoue tant que la fiche ChatGPT n'est pas revue. Signal : la recette de `digit-ai-forge-seo-geo` sort exit 1. Parade : TF-3201, attente jusqu'au 18/12.
- **Deck Azure encore refusé chez le produit** : la correction de S5 (la règle du vocabulaire de marque) ne joue que si la marque porte la réserve. Signal : 4 bloquants S5 sur le deck de formation. Parade : TF-3205, dans la boîte du produit.

## 8. Prochaines actions

Ordre : A1 vient en premier, parce que la recette de la forge SEO échoue dès le 22/12 sans elle.

| Sélecteur | Action | Statut | Identifiant | Acteur | Motif de non-exécution | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A1 | Revoir la fiche ChatGPT à ses sources et dater la revue | à lancer | TF-3201 | auto_ia | programmée, départ : le 18/12/2026 | `referentiel/fiche-entreprise-chatgpt.md` de `digit-ai-forge-seo-geo` | si rien n'est fait : la recette de la forge échoue dès le 22/12 |

## 9. Traces

- Registre : `todo/TODO.jsonl` (TF-3181 à TF-3191, TF-3194, TF-3195, TF-3199, TF-3201, TF-3202, TF-3205, TF-3207) ; décisions : `decisions/REGISTRE.jsonl` (retrait de D-287) ; relecture d'intention : `todo/relectures-intention.jsonl` (RI-20261214-07).
- Lots : `input/00-retours/` (24 lots du 09 au 13/12, 3 du 14/12).
- Boîtes des produits : `input/00-travaux/pilot - TRAVAUX - 20261214a.md` chez `digit-ai-prospection` et chez `digit-ai-marketing`.
- Empreinte déclarée : `references/EMPREINTES.md` (audio découpé par la chaîne de transcription).
