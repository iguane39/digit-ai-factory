---
destinataire: humain
---

# Synthèse Conseil — challenge de la méthode ISTO par le Trio (20/12/2026)

## 0. Synthèse d'ouverture

Le Trio vous donne raison : ISTO ne remplit pas son objectif, et la cause est dans sa conception. Claude et Codex le notent 35 sur 100, Gemini 24. ISTO devait faire comprendre ce que vous voulez ; il vérifie surtout que des éléments écrits par l'auteur se relient entre eux. Une version corrigée, ISTO 3.0, est prête en projet : capturer l'usage du résultat avant de produire, faire tester le livrable par un lecteur qui ne l'a pas écrit, et mesurer vos reprises. Rien n'est appliqué : la décision D-308 vous revient.

Livré : [Revue - Challenge de la methode ISTO par le Trio - 20261220a](output/03-etudes/Digit-AI%20-%20Revue%20-%20Challenge%20de%20la%20methode%20ISTO%20par%20le%20Trio%20-%2020261220a.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Revue - Challenge de la methode ISTO par le Trio - 20261220a.md)

Livré : [Proposition - ISTO 3.0 projet de referentiel - 20261220b](output/03-etudes/Digit-AI%20-%20Proposition%20-%20ISTO%203.0%20projet%20de%20referentiel%20-%2020261220b.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Proposition - ISTO 3.0 projet de referentiel - 20261220b.md)

## 1. En-tête d'identification

Conseil sur le pilot `digit-ai-factory`, le 20/12/2026, de 12:05 à 12:25, heure de Paris relevée par `date`. Session pilote Claude Opus 5.5, skill `delegue-a-codex-et-gemini` 1.23.0 ; Codex et Gemini en relecture à l'aveugle, 1 relecture d'intention en agent `verificateur`.

Intention, dans vos mots : « Je trouve la méthode ISTO peu pertinente dans son approche, elle ne répond pas aux objectifs qui lui étaient fixés. Fais challenger le Trio sur ISTO pour identifier ses défauts, ainsi que les corrections, évolutions et améliorations à mettre en oeuvre. »

Test rétro : chaque défaut retenu porte sa preuve relue à la source et sa correction ; les évolutions nomment leur pratique d'origine ; la version corrigée reprend chaque correction retenue, et la décision dit comment la mettre en œuvre.

## 2. Verdict en une ligne

Trio clos au journal d'arbitrage : 58 constats en 33 groupes, 32 retenus dont 8 graves, 1 écarté avec preuve ; 29 groupes appliqués dans ISTO 3.0, dont 11 trouvés par les seuls tiers ; `oracle-ecriture` PASS sur les 2 livrables.

## 3. Décisions attendues

Répondez par exemple « 308a ».

> **D-308 — Adopte-t-on la version corrigée ISTO 3.0 proposée par le challenge du Trio du 20/12, et dans quel ordre la met-on en œuvre ?**
>
> - **De quoi s'agit-il** : ISTO est la méthode qui porte la loi transverse n° 7 du noyau, « le résultat sert l'intention, pas la lettre ». Le Trio conclut qu'elle contrôle la forme et la chaîne, pas la compréhension : 5 livrables refusés pour un écart d'intention ont passé ses contrôles depuis le 13/11.
> - **Le problème** : ISTO 3.0 retire du cœur la règle S51, les règles de cas de la relecture, la relecture de chaque consigne d'agent et l'oracle bloquant de cascade. Retirer avant d'avoir prouvé le remplaçant peut faire perdre un garde-fou qui servait.
> - **Pourquoi vous** : c'est une loi du noyau (loi n° 7 de `CLAUDE.md`, détaillée par `references/INTENTION.md`) ; `REGLES-PROJET.md` réserve au pilot, donc à vous, la décision sur une proposition de doctrine.
> - **Recommandation : (a)** — aucun relevé ne dit aujourd'hui combien de livrables vous reprenez pour un écart d'intention ; mesurer d'abord, puis comparer les 2 versions sur les mêmes demandes, rend la décision suivante opposable. Codex a proposé la comparaison à l'aveugle. Source : [la revue](output/03-etudes/Digit-AI%20-%20Revue%20-%20Challenge%20de%20la%20methode%20ISTO%20par%20le%20Trio%20-%2020261220a.md), section « La décision qui vous revient ».

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Mesurer, puis essayer | Je relève la base de vos reprises sur septembre à décembre (lecture seule), puis ISTO 3.0 s'essaie sur les 10 prochains livrables à enjeu à côté d'ISTO 2.1 ; les retraits viennent après, si l'essai tient | Simple × court pour la mesure, puis un essai sur 10 livrables | Possible : ISTO 2.1 reste en place pendant l'essai |
| (b) Appliquer d'un bloc | ISTO 3.0 remplace le référentiel, ses retraits compris, en une campagne | Complexe × moyen | Possible par les commits, mais sans mesure de ce qui a changé |
| (c) Mesurer seulement | Je relève la base, puis vous décidez sur les chiffres | Simple × court | Possible : rien ne change |
| (d) Garder ISTO 2.1 | Rien ne change | Nul | Possible : choisir une autre option plus tard |

> **Sans réponse** : (c), seule la mesure en lecture seule est jouée à votre demande.

Décisions déjà posées, reposées en entier quand leurs options sont sur ce poste :

> **D-305 — Validez-vous l'intention reformulée du Trio : un livrable meilleur que celui de Claude seul grâce à Codex et Gemini, sur vos abonnements, sans dépense ni nom de client chez un tiers, pour un coût en temps qui n'efface pas le gain ?**
>
> - **De quoi s'agit-il** : posée le 18/12 à 10:57, inchangée : l'intention écrite dans `references/CASCADE.json` du skill `delegue-a-codex-et-gemini`. ISTO 3.0 en ferait le premier cas de validation tracée avant le travail.
> - **Le problème** : le skill a changé en 4 versions sur cette intention encore « à valider » ; c'est le défaut n° 3 de ce challenge.
> - **Pourquoi vous** : doctrine — valider une intention est le seul contrôle du fond qu'ISTO réserve au demandeur.
> - **Recommandation : (a)** — les 3 membres l'ont reconstruite à l'identique le 18/12, chacun de son côté. Source : [la revue du 18/12](output/03-etudes/Digit-AI%20-%20Revue%20-%20Challenge%20ISTO%20du%20Trio%20en%203%20boucles%20-%2020261218a.md).
> - **Sans réponse** : l'intention reste « à valider » et la règle I2 de la cascade reste en FAIL.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Validée telle quelle | la cascade du Trio passe I2 (intention validée avec sa trace), `SKILL.md` retire « à valider » | Nul | Possible |
| (b) Validée avec une précision que vous donnez | la reformulation change, puis la cascade se rejoue | Simple × court | Possible |
| (c) Refusée | le plan du 18/12 se reprend depuis vos mots | Complexe × moyen | Possible |

> **D-306 — L'annexe projet/ complète de la relecture du Trio reste-t-elle la règle (D-295 (b)) jusqu'à sa revue du 2027-01-16, ou passe-t-on dès maintenant à une vue ciblée par défaut ?**
>
> - **De quoi s'agit-il** : posée le 18/12, inchangée : l'option `--annexe` de `trio.mjs relire`, qui joint le dépôt figé à un commit. Ce challenge s'est fait sans annexe, sur un dossier choisi.
> - **Le problème** : l'annexe complète coûte environ 60 s par relecture ; elle a servi 1 fois sur 5 le 18/12.
> - **Pourquoi vous** : arbitrage — elle revient sur votre décision D-295 (b).
> - **Recommandation : (a)** — la revue datée tranchera sur des relectures réelles. Source : [la revue du 18/12](output/03-etudes/Digit-AI%20-%20Revue%20-%20Challenge%20ISTO%20du%20Trio%20en%203%20boucles%20-%2020261218a.md).
> - **Sans réponse** : (a), la règle reste jusqu'au 2027-01-16.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) La règle reste jusqu'au 2027-01-16 | rien ne change | Nul | Possible |
| (b) Vue ciblée par défaut dès maintenant | 5 à 20 fichiers choisis au même commit, annexe complète sur motif | Simple × court | Possible |
| (c) Retrait de l'annexe | environ 800 lignes et 2 options retirées | Moyen × court | Possible par les commits |

> **D-307 — Les enregistrements de réunions avec des clients peuvent-ils être transcrits par Gemini sur votre abonnement, alors que la porte des noms ne peut pas entendre les noms prononcés ?**
>
> - **De quoi s'agit-il** : posée le 18/12, inchangée : le geste `transcrire` du Trio, par `transcrire-reunion.mjs`.
> - **Le problème** : la porte des noms lit le contexte écrit, jamais les noms prononcés dans l'audio.
> - **Pourquoi vous** : publication — des données de vos clients partiraient chez un tiers, sans retour possible.
> - **Recommandation : (b)** par défaut, (c) quand le client l'accepte — la contrainte « aucun nom de client chez un tiers » ne se vérifie pas sur un audio. Source : [la revue du 18/12](output/03-etudes/Digit-AI%20-%20Revue%20-%20Challenge%20ISTO%20du%20Trio%20en%203%20boucles%20-%2020261218a.md).
> - **Sans réponse** : (a), l'état actuel, continue.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Oui, sous la porte du contexte écrit | les noms prononcés partent chez Gemini | Nul | Impossible pour un envoi fait |
| (b) Non pour les clients | une réunion client se transcrit hors du Trio | Simple × court | Possible |
| (c) Oui, avec l'accord écrit du client par réunion | la décision passe au client | Simple × court par réunion | Possible |

D-303 (lecture en clair d'une liste fermée de clés non secrètes d'un fichier d'environnement) et D-304 (les 2 copies anciennes du contrôle de pages HTML dans les plugins de votre compte), posées le 18/12, restent inchangées. Leurs options ont été posées par une session dont la restitution n'est pas déposée sur ce poste : je ne les reconstruis pas de mémoire ; le registre des décisions du pilot porte leur question.

## 4. Traité

- **Faits relevés avant le Trio.** 14 faits mesurés sur le pilot et le parc, de 12:05 à 12:15 : 1 cascade de produit sur 6 produits à exigences, en FAIL sur son format ; 366 relectures d'intention, 106 alertes, 1 confirmée, 2 infirmées, 55 sans réponse ; 5 refus d'intention après un « sert », du 13/11 au 07/12.
- **Réponse de Claude, scellée avant lancement.** 18 constats, 20 extraits sur 20 retrouvés à la source, note 35.
- **Trio.** Codex 196 s, 17 constats, 22 extraits sur 22 ; Gemini 271 s, 25 constats, 30 extraits sur 30. Étiquettes A, B, C tirées au hasard, arbitrage sur le détail anonyme, correspondance lue après la clôture.
- **Arbitrage.** 25 constats fusionnés sous 2 titres, 14 des 15 groupes des seuls tiers retenus. Claude n'avait pas vu 3 graves : la relecture qui juge contre la lettre, la section « usages » absente du gabarit d'étude (vérifiée dans `gabarits/ETUDE-OPPORTUNITE.md`), le script de relecture devenu fourre-tout. Écarté : retirer l'alternative obligatoire, réponse directe au « pourquoi 6 marchés et pas 7 » du refus fondateur.
- **Désaccord.** Sur la cascade de produit, Codex propose de la migrer, Gemini de la remplacer par une carte d'impact, Claude de mesurer d'abord. ISTO 3.0 retient la mesure : choix couvert par D-308.
- **Livraison.** La revue et ISTO 3.0 passent `oracle-ecriture` ; la ligne de livraison est écrite au journal d'arbitrage (29 groupes appliqués).
- **Relecture d'intention.** RI-20261220-01 rend « sert », 2 écarts mineurs : les coûts chiffrés de la décision, réécrits en complexité et durée ; les sections de méthode et de désaccord, gardées (section 6).

Relecture d'intention : sert après 1 passe.

Mesuré sur : `trio-etat.json`, `revelation-trio.json` et le journal d'arbitrage du poste, relus à 12:21, périmètre 1 demande, 2 tiers, 58 constats.

## 5. Non traité

- **La mise en œuvre d'ISTO 3.0** — motif : decision, elle attend D-308.
- **La mesure de base des reprises** — motif : decision, c'est le lot 1 de D-308.
- **La lecture du code des oracles par Codex et Gemini** — motif : hors_perimetre, le dossier portait les référentiels et les faits, pas l'annexe du dépôt ; leurs constats sur le code portent sur ce que les référentiels en disent.
- **La publication des commits** — motif : decision, le tour enregistre en local ; le push attend votre réponse à A-1.

## 6. Écarts à la lettre

- La revue garde les sections « La méthode du challenge » et « Le désaccord entre les membres », que la relecture a jugées ajoutées : le skill du Trio exige de dire qui fait quoi, et le désaccord porte un choix qui vous revient. Cet écart illustre le défaut n° 6 que le Trio a retenu, une relecture qui juge contre la lettre.
- ISTO 3.0 est une version corrigée que la demande ne nommait pas : la règle du livrable corrigé d'un challenge l'impose, et elle n'est pas appliquée au référentiel.

## 8. Prochaines actions

Ordre : une seule action, la publication du commit de ce tour, parce que tout le reste attend D-308.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Pousser le commit de ce tour vers le dépôt distant du pilot | à lancer | neuve | auto_ia | garde_fou : les règles de votre compte demandent un accord explicite pour un push après une analyse | `git push` sur `main` | si rien n'est fait : l'autre poste ne voit pas la revue ni la décision D-308 |

Réponse recommandée : 308a, 305a, 306a, 307b, A1

## 9. Traces

- Revue : `output/03-etudes/Digit-AI - Revue - Challenge de la methode ISTO par le Trio - 20261220a.md`.
- Version corrigée : `output/03-etudes/Digit-AI - Proposition - ISTO 3.0 projet de referentiel - 20261220b.md`.
- Question D-308 : réservée au registre des décisions du pilot par `scripts/reserver-decision.mjs` ; décideur : le porteur ; sans réponse à 12:25.
- Trio : demande `91d5cad12ab8`, journal `~/.digit-ai/agents-tiers-arbitrage.jsonl` (clôture et livraison) ; dossier de travail dans le dossier temporaire de la session.
- Relecture d'intention : `RI-20261220-01`, `todo/relectures-intention.jsonl`.
- Oracles : `oracle-ecriture` PASS sur les 2 livrables ; contrôle des extraits du Trio PASS sur les 3 sources.
- Synthèse : `output/04-plans/Digit-AI - Synthese Conseil - Challenge de la methode ISTO par le Trio - 20261220a.md`.
