# Retours forges — digit-ai-marketing — 20261216a

- **Contexte** : le 16/12/2026, pendant la formation, un apprenant a lancé l'exercice G17 du guide ; sa session a répondu que le skill `clarifie-une-idee` n'existait pas sur son poste.
- **Références ledger** : `forge\ledger.jsonl` seq 1641 (`travail_forge` vers forge-agents) et seq 1642 (`retour` vers le pilot).
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 13 skills « My Uploads » et 4 skills personnels absents des 43 skills de la version stable 20261208a ; 10 intégrés dans forge-agents (commit local d6fab33, 188 fichiers). Ce lot remonte 2 retours au pilot.

---

## Skills hors versionnement de forge (`forge-agents`, pilot)

Des skills de la Factory renvoient à des skills qu'aucune forge ne porte.

| id | Gravité | Portée | Retour (fait observé, avec preuve : fichier, message, mesure) | Proposition esquissée |
|---|---|---|---|---|
| RA-248 | majeur | générique | **10 skills cités par la Factory ne vivaient que dans le compte claude.ai du porteur ou dans `~/.claude/skills`.** Faits : `qualifie-l-entrant`, `la-boucle` et `pilote-de-mission` renvoient à `clarifie-une-idee` ; `ameliore-le-design` et `critique-le-design` à `impeccable` ; `ameliore-un-skill` à `write-a-skill` ; `clip-de-presentation` à `regarde-une-video`. Un poste qui installe la stable 20261208a ne les a pas : échec mesuré chez un apprenant le 16/12/2026 à 10:31. Intégrés par le produit dans forge-agents, commit local d6fab33 : audite-et-corrige-l-appli, clarifie-une-idee, write-a-skill, challenge-un-prompt, forge-brief, regarde-une-video, academic-pptx, impeccable 4.0.4, karpathy-coding-discipline, explique ; licences tierces jointes ; `oracle-nom-client-publie` PASS. | Publier d6fab33 sur GO du porteur, l'inclure dans la prochaine version stable, et ajouter à `oracle-skills` une règle : tout skill nommé dans un skill de la Factory existe dans une forge. |
| RA-249 | majeur | générique | **La présence des skills cités par un guide de formation n'a été vérifiée que sur le poste du formateur.** Faits : la proposition d'exercices 20261213h, ligne 489, nommait le doute (« taper `/` et chercher les 6 skills, le 15/12 ») ; aucune trace de l'essai au ledger ; sur le poste du formateur, la synchronisation du compte claude.ai fait apparaître les skills « My Uploads » comme ceux de la Factory, donc l'essai y réussit à tort. Le générateur du guide ne confronte pas les skills cités à la stable. | Un contrôle exécuté qui confronte chaque skill cité par un livrable de formation à la liste des skills de la version stable installée chez les apprenants, sans lire `~/.claude/plugins/synced`. |

## Remarques restées au produit

Rien à dire : aucune remarque n'est restée au produit sur ce lot.

## Rattachement

RA-248 relève de la classe `capacite-hors-versionnement-de-forge`. RA-249 relève de la classe `livrable-juge-sur-le-seul-poste-producteur`.

## Retours sur les documents produits

Aucun document produit depuis un gabarit de la bibliothèque sur ce lot.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La session de l'apprenant n'a pas inventé le skill : elle a cherché dans ses skills et dans la stable, puis l'a déclaré absent.

## Ordre recommandé

RA-248 d'abord : la publication de d6fab33 et la stable suivante rendent les 10 skills aux postes. RA-249 ensuite : le contrôle empêche le prochain guide de citer un skill absent.

## La règle qui aurait évité le retour

RA-249, classe `livrable-juge-sur-le-seul-poste-producteur` : un livrable remis à des apprenants se juge contre la Factory installée chez eux, jamais contre le poste qui l'a produit.
