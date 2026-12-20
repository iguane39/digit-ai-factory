---
destinataire: humain
---

# Synthèse Conseil — test d'ISTO 3.0 sur Produit-12 (20/12/2026)

## 0. Synthèse d'ouverture

Le test donne raison à ISTO 3.0 sur son point central. Produit-12 couvre la lettre de son brief : 21 demandes sur 29 couvertes, 8 en partie, aucune absente, 205 exigences sans orpheline. Il manque pourtant son usage : sur la dernière fenêtre, 6 brouillons sur 64 ont servi, et le temps rendu au cabinet n'est mesuré par rien. ISTO 2.1 avait noté ce manque de mesure puis l'avait ratifié ; ISTO 3.0 le fait voir dès sa première pièce, l'usage. Le test révèle aussi 4 manques dans le texte d'ISTO 3.0, à corriger avant son implémentation. Rien n'est modifié dans le produit ni dans le référentiel : D-309 et D-310 vous reviennent.

Livré : [Etude - Test ISTO 3.0 sur Produit-12 - 20261220c](output/03-etudes/Digit-AI%20-%20Etude%20-%20Test%20ISTO%203.0%20sur%20Produit-12%20-%2020261220c.md) (C:\dev\digit-ai-factory\output\03-etudes\Digit-AI - Etude - Test ISTO 3.0 sur Produit-12 - 20261220c.md)

## 1. En-tête d'identification

Conseil sur le pilot `digit-ai-factory`, le 20/12/2026, de 15:30 à 15:50, heure de Paris relevée par `date`. Session pilote Claude Opus 5.5 ; 3 agents `explorateur` en lecture seule sur le produit, 1 agent `relecteur` pour le test du lecteur. Produit lu en lecture seule au commit `c20026e`, version 0.9.17 en production.

Intention, dans vos mots : « je voudrais que tu fasses un test de l'ISTO 3.0 avant son implémentation. Reprends l'état du projet Produit-12 et compare l'intention initiale avec l'existant implémenté, puis remonte les écarts et les corrections, améliorations et optimisations à implémenter manquantes, qui permettront de relier l'intention avec les opérations. Et/ou de revoir l'intention initiale. »

Test rétro : l'étude rend l'intention initiale citée, l'existant mesuré, chaque écart avec sa preuve, les corrections dans un ordre, une intention revue, et un verdict sur ISTO 3.0 tiré du test.

## 2. Verdict en une ligne

ISTO 3.0 passe le test sur la capture et la mesure, avec 4 amendements ; 9 écarts relevés sur le produit et 9 corrections proposées ; `oracle-ecriture` PASS ; test du lecteur réussi après correction de ses 8 manques.

## 3. Décisions attendues

Répondez par exemple « 309a 310a ». Rien n'est bloqué : D-309 et D-310 décident de la suite, et sans réponse rien ne change dans le produit ni dans le référentiel. Les décisions posées plus tôt restent ouvertes ; elles sont reposées après les 2 nouvelles.

> **D-309 — Intègre-t-on au projet ISTO 3.0 les 4 amendements tirés de son test sur Produit-12 du 20/12 (utilisateur distinct du demandeur, accord des utilisateurs d'un produit, révision de la capture à chaque décision de capacité, indicateur d'usage d'un produit en service) ?**
>
> - **De quoi s'agit-il** : le projet ISTO 3.0 du matin a été écrit pour un livrable remis à un seul demandeur. Sur un produit en service, il ne dit ni qui capturer quand l'utilisateur n'est pas le demandeur, ni quand réviser la capture, ni quoi mesurer.
> - **Le problème** : sans ces amendements, ISTO 3.0 laisserait passer 3 des écarts du produit : la gestionnaire jamais questionnée, 18 décisions qui changent l'intention sans réviser la cascade, un indicateur qui compte vos reprises et non l'usage des brouillons.
> - **Pourquoi vous** : doctrine — c'est le texte de la loi n° 7, que `REGLES-PROJET.md` réserve au pilot.
> - **Recommandation : (a)** — les 4 amendements viennent d'écarts prouvés, et l'un d'eux retire une règle en échange (S79), comme ISTO 3.0 l'exige. Source : [l'étude](output/03-etudes/Digit-AI%20-%20Etude%20-%20Test%20ISTO%203.0%20sur%20Produit-12%20-%2020261220c.md), section 6.
> - **Sans réponse** : (c), le projet reste tel qu'il est.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) Les 4 amendements | je les écris dans une version corrigée du projet ISTO 3.0, sous un nouvel indice, jugée par `oracle-ecriture` ; D-308 porte alors sur cette version | Simple × court | Possible : le projet n'est pas appliqué |
| (b) Une partie des amendements | vous nommez ceux à garder | Simple × court | Possible |
| (c) Aucun | le projet reste celui du matin | Nul | Possible |

> **D-310 — Ouvre-t-on un run de version sur Produit-12 pour mesurer le temps rendu et l'usage par type, interroger les gestionnaires et arbitrer le ton (corrections C1 à C5 du test du 20/12), avant toute capacité neuve ?**
>
> - **De quoi s'agit-il** : le produit est autonome ; le pilot n'y agit que sur un run demandé. les corrections portent un numéro dans l'étude : C1 (mesure du temps rendu), C2 (entretien d'usage avec les 3 gestionnaires et le gérant), C3 (arbitrage écrit du ton), C4 (tableau d'usage par type de mail) et C5 (correction de l'indicateur faux).
> - **Le problème** : 18 versions en 6 semaines ont corrigé la qualité des brouillons sans qu'aucune mesure dise lesquels valent d'être écrits. 12 brouillons de syndic sur 12 ont été supprimés.
> - **Pourquoi vous** : arbitrage — c'est un run sur un produit client, et C2 engage le cabinet.
> - **Recommandation : (a)** — C1 à C3 ne coûtent aucun code et donnent la base que tout le reste attend. Source : [l'étude](output/03-etudes/Digit-AI%20-%20Etude%20-%20Test%20ISTO%203.0%20sur%20Produit-12%20-%2020261220c.md), sections 4 et 5.
> - **Sans réponse** : (d), le produit continue sans changement.

| Option | Ce qui se passe | Coût | Retour arrière |
|---|---|---|---|
| (a) C1 à C5, puis gel des capacités neuves (C9) | un run de version au produit mesure, interroge, arbitre et corrige ; les capacités neuves attendent le premier bilan | Simple × court pour C1 à C5 | Possible |
| (b) C1 à C5 sans gel | même run, la construction continue en parallèle | Simple × court | Possible |
| (c) C5 seul | l'indicateur est corrigé, rien d'autre | Simple × court | Possible |
| (d) Rien | le produit continue | Nul | Possible |

La reformulation de l'intention du produit, en 2 intentions (le courrier, les documents), est dans l'étude à la section 5. Elle se validera dans le run de D-310, avec le cabinet.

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

Décisions déjà posées et toujours ouvertes, reposées en entier :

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

- **Capture ISTO 3.0 du produit.** Les 4 pièces sont reconstruites depuis le brief du 05/08 et les retours. Elles font voir 2 utilisateurs que le brief confond : l'administrateur, qui paramètre, et la gestionnaire, qui reçoit le brouillon.
- **Existant mesuré.** Trois relevés en lecture seule, du brief vers les exigences, le code et la production, puis sur l'usage réel et sur l'évolution de l'intention. J'ai recompté à la source :
  - la mesure absente dans `CASCADE.json` ;
  - les 15 relevés de `indicateurs.jsonl` ;
  - la synthèse du 18/12 ;
  - les entrées du ledger seq 427, 732, 769, 811 et 877.
- **Recomptage écarté.** Le total de 174 brouillons utilisés proposé par un agent additionnait des fenêtres glissantes de 7 jours. Je ne l'ai pas repris.
- **9 écarts** entre l'intention et l'existant, chacun avec sa preuve. Le plus lourd : aucune mesure du temps rendu. Les autres : la gestionnaire jamais questionnée avant la production, et le ton juridique que vous aviez demandé le 30/11 retourné par le gérant le 18/12 sans arbitrage. S'y ajoutent les types brouillonnés que personne n'envoie et la cascade restée au 03/10.
- **9 corrections** ordonnées, mesure d'abord, avec leur coût.
- **Intention revue** en 2 intentions, chacune avec son critère de succès et ses non-objectifs.
- **Verdict sur ISTO 3.0.** Il est rendu partie par partie, avec 4 amendements et une tension relevée dans sa section 2 : la liste des cas à enjeu est un indice, pas un critère.
- **Test du lecteur.** Il a été joué à l'aveugle par un agent `relecteur`, qui ne recevait que vos mots et l'étude. Il a pris la décision avec le livrable seul et vérifié 5 citations, toutes conformes. Ses 8 manques sont réécrits dans l'étude : une contradiction sur ce qu'ISTO 2.1 avait vu, le passage de 36 à 64 brouillons tranchés, l'échelle des coûts et l'accès pour C1. S'y ajoutent Q-06, le lot 3, le seuil de C4 et l'auteur de la ratification.

- **Choix du relecteur.** Le test du lecteur s'est fait avec un agent Claude plutôt qu'avec le Trio. Le dossier porte le courrier et les noms d'un client, et la porte des noms du Trio rend `REFUS` sur un nom de sa table (`SKILL.md` du skill `delegue-a-codex-et-gemini`, tableau « Lire le verdict »).

Relecture d'intention : sans objet, motif : remplacée pour ce test par le test du lecteur d'ISTO 3.0, joué à l'aveugle.

Mesuré sur : dépôt du produit au commit `c20026e` (Produit-12 est son pseudonyme, posé par la porte des noms au commit du pilot), relu de 15:31 à 15:41, périmètre 29 demandes du brief, 205 exigences, 881 lignes de ledger, 15 relevés d'usage.

## 5. Non traité

- **Toute modification du produit** — motif : decision, elle attend D-310 ; le produit est autonome.
- **La version corrigée du projet ISTO 3.0** — motif : decision, elle attend D-309.
- **La lecture de la base et des boîtes de production** — motif : hors_perimetre, le test est en lecture du dépôt seul ; c'est la mesure C1.
- **Le décompte exact des décisions ouvertes du produit** — motif : hors_perimetre, l'étude donne une estimation (environ 19), que C8 vérifiera.
- **La publication des commits** — motif : decision, le tour enregistre en local ; le push attend votre réponse à A-1.

## 6. Écarts à la lettre

- Vous demandiez les écarts et les corrections du produit ; l'étude ajoute un verdict sur ISTO 3.0 et 4 amendements. C'est l'objet même du « test de l'ISTO 3.0 » que vous nommiez.
- L'étude propose une intention revue au lieu de choisir entre « relier » et « revoir » : votre « et/ou » laissait les 2, et l'étude fait les 2.

## 8. Prochaines actions

Ordre : une seule action, la publication des 2 commits de la journée, parce que tout le reste attend D-309 et D-310.

| Sélecteur | Action | Statut | Item | Acteur | Motif | Chemin ou commande | Coût de ne pas la faire |
|---|---|---|---|---|---|---|---|
| A-1 | Pousser les commits de la journée (challenge d'ISTO, puis ce test) vers le dépôt distant du pilot | à lancer | neuve | auto_ia | garde_fou : les règles de votre compte demandent un accord explicite pour un push après une analyse | `git push` sur `main` | si rien n'est fait : l'autre poste ne voit ni le test ni les décisions D-308 à D-310 |

Réponse recommandée : 309a, 310a, 308a, 305a, 306a, 307b, A1

## 9. Traces

- Étude : `output/03-etudes/Digit-AI - Etude - Test ISTO 3.0 sur Produit-12 - 20261220c.md`.
- Questions D-309 et D-310 : réservées au registre des décisions du pilot par `scripts/reserver-decision.mjs` ; décideur : le porteur ; sans réponse à 15:50.
- Test du lecteur : consigne dans le dossier temporaire de la session (`C:\Users\Sébastien\AppData\Local\Temp\claude\s\926696580679\scratchpad\isto\test-asdmm\consigne-lecteur.md`).
- Oracles : `oracle-ecriture` PASS sur l'étude.
- Synthèse : `output/04-plans/Digit-AI - Synthese Conseil - Test ISTO 3.0 sur Produit-12 - 20261220b.md`.
