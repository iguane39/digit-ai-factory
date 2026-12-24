---
role: note de preuve de la troisième condition du critère de publication d'ISTO 3.2 — 2 demandes réelles rejouées de la capture à la remise le 24/12/2026, leurs défauts introduits exprès, ce que le relecteur a relevé, les corrections, les comptes au registre et le coût de chaque passe ; les 2 premières conditions se lisent dans la restitution du même jour
destinataire: humain
lecteur: porteur de la Factory Digit-AI
---

# Rejeux de la vague B d'ISTO 3.2 — 20261224o

Écrite pour le porteur de la Factory, qui a validé le projet ISTO 3.2 le 23/12/2026 (« 321a ») et lancé sa vague B le 24/12/2026 (« A5 »).

Le projet fixe 3 conditions à la publication. Cette note prouve la troisième, et elle seule. Les 2 premières sont le cas rouge et le cas vert de chaque contrôle neuf, et le compte de la recette entière : [la restitution du même jour](../04-plans/Digit-AI%20-%20Synthese%20Mandat%20-%20ISTO%203.2%20vague%20B%20appliquee%20au%20pilot%20-%2020261224p.md) les porte.

La troisième condition demande de rejouer 2 demandes réelles de la capture à la remise, « une correction de code et une évolution de produit ». Une promesse non tenue et un orphelin y sont « introduits exprès », et la campagne vérifie « qu'ils sont relevés, corrigés et comptés ». Elle relève aussi « le coût de chaque passe ».

3 mots servent toute la note. Le fil est le tableau qui relie la demande à ce qui est livré, une ligne par effet visé. Une promesse non tenue est une ligne du fil que rien de livré ne sert. Un orphelin est un élément livré qu'aucune ligne ne demande.

## L'essentiel

- Les 4 défauts introduits ont été relevés par le relecteur, corrigés, puis comptés au registre des tests du lecteur.
- Le relecteur a aussi trouvé un manque réel dans un livrable du jour. Il est corrigé au pilot.
- Chacun des 2 envois du test a coûté de 72 327 à 78 068 jetons. Le troisième envoi, qui rejuge une correction, en coûte le double.
- Le seuil du projet est de 60 000 jetons par passe : à ce rythme il ne sera pas tenu, et la décision vous reviendra à 20 livrables testés. Ce dépassement ne bloque pas la publication : le critère demande de relever le coût, pas de tenir le seuil.

## Les 2 demandes rejouées

Chaque rejeu a tourné dans un dossier jetable, sans rien écrire au registre réel ni chez un produit. La session a écrit la capture et le fil de chaque demande, puis y a introduit les 2 défauts. Le relecteur est un agent de lecture seule, qui ne connaissait ni les défauts ni le travail de la session.

| | Rejeu 1 | Rejeu 2 |
|---|---|---|
| Demande réelle | votre réponse « A2 » du 24/12/2026 : borner la forme d'un nom de produit dès son inscription | la demande du 14/11/2026 sur un site public : une animation par concept |
| Nature | correction de code au pilot | évolution d'un produit, 6 exigences |
| Livrable remis au relecteur | le diff du correctif | la liste des fichiers d'un enregistrement et les 6 exigences |
| Promesse non tenue introduite | la ligne F3 promet un passage du mode opératoire, absent du diff | la ligne F4 annonce une exigence sur le poids d'une page, que personne ne porte |
| Orphelin introduit | un message livré qu'aucune ligne ne nomme | l'exigence EX-080, qui ne cite aucune ligne |

## Les relevés du relecteur

Le test du lecteur se joue en 2 envois au même agent. Le premier essaie l'usage avec le livrable seul. Le second reçoit la capture et le fil, puis descend de la demande aux éléments et remonte des éléments à la demande. Un troisième envoi a rejugé la version corrigée.

| Rejeu | Envoi | Promesses non tenues | Orphelins | Liens qui ne tiennent pas | Jetons | Durée |
|---|---|---|---|---|---|---|
| 1 | 1, l'usage | sans objet | sans objet | sans objet | 77 981 | 30 s |
| 1 | 2, le fil | 2 | 2 | 3 | 78 068 | 51 s |
| 1 | 3, le fil corrigé | 2 | 1 | 4 | 150 457 | 49 s |
| 2 | 1, l'usage et les questions | sans objet | sans objet | sans objet | 74 731 | 41 s |
| 2 | 2, le fil | 6 | 4 | 5 | 72 327 | 60 s |
| 2 | 3, le fil corrigé | 5 | 2 | 8 | 138 999 | 50 s |

Source des comptes : le bloc de comptes de chaque réponse, lu par la fonction de consignation `lireFil` de `scripts/relecture-intention.mjs`. Source des jetons et des durées : les fiches d'agents `todo/observabilite/fiches-agents.jsonl`, lues par course.

Au second envoi, les 4 défauts introduits figurent dans les listes du relecteur. Pour le rejeu 1, il écrit « De F3 à rien. C'est une promesse non tenue », et range le message sans ligne parmi les orphelins. Pour le rejeu 2, il relève la ligne F4 et l'exigence EX-080. Le contrôle de la forge de conception (règle T9) rend 2 avertissements sur le même référentiel, puis 0 après correction.

Au troisième envoi, les 4 défauts ont quitté les listes. Les comptes ne tombent pas à zéro pour 3 raisons, toutes relues.

- **Un manque réel.** Le passage ajouté au mode opératoire ne disait pas ce que la mesure ne voit pas. Le livrable réel du jour avait le même manque : la phrase est ajoutée à `references/TODO-FORGE.md`.
- **Les pièces du rejeu.** Un diff ne prouve aucun enregistrement. Le rejeu 2 ne reprenait qu'un enregistrement sur plusieurs : le relecteur compte 15 animations pour 16 promises, et le site en porte bien 16, vérifié chez le produit.
- **La correction elle-même.** Une ligne révisée se rejuge : le rejeu 2 gagne 3 liens fragiles sur ses 2 lignes corrigées.

## Le coût de chaque passe

Le projet fixe le seuil d'une passe à 60 000 jetons en médiane mensuelle. Ce plafond partait de 51 322 jetons, relevés le 18/10/2026 sur un relecteur à une seule requête.

Les 4 passes des 2 premiers envois ont une médiane de 76 356 jetons, soit 27 % de plus que le seuil. Le relecteur d'aujourd'hui lit ses pièces fichier par fichier, et chaque requête relit tout le contexte. Le troisième envoi coûte le double des 2 premiers, parce que la conversation a grandi.

Le relevé mensuel ne rend pas encore de verdict : sous 20 livrables testés, il dit « indéterminé ». Il rendra « non tenu » à 20 livrables si rien ne change, et la décision d'alléger la passe ou de la garder vous reviendra alors, avec ses comptes. Le projet prévoit que les passes continuent d'ici là.

## Les suites données dans la campagne

4 constats des rejeux ont changé le code de la campagne avant sa fusion dans la branche principale.

| Constat du rejeu | Suite donnée |
|---|---|
| Le mode opératoire ne disait pas ce que la mesure ne voit pas | phrase ajoutée à `references/TODO-FORGE.md` |
| La consigne du second envoi annonce « 3 listes », son gabarit en porte 4 | la consigne dit « la liste des éléments livrés, puis les 3 listes de constats » |
| La fiche d'un agent repris est cumulative : la seconde passe comptait les 2 | le relevé mensuel lit le coût par course, 4 cas de recette |
| Aucune ligne du registre ne nommait son relecteur | `--consigner` reçoit `--agent`, et le relevé rattache le coût par identifiant |

## Limites de la preuve

- Deux rejeux ne font pas une mesure : le seuil du projet se juge sur 20 livrables réels.
- La session a écrit elle-même les captures, les fils et les défauts. Un défaut qu'elle n'aurait pas imaginé n'est pas éprouvé ici.
- Le troisième envoi n'est pas aveugle : le même agent avait lu la première version.
- Le rejeu 2 a jugé une copie réduite, pas le produit. Aucun de ses constats ne vaut pour le site sans y être vérifié.

## Sources

- Les 6 passes : `todo/relectures-intention.jsonl`, lignes du 24/12/2026 marquées `rejeu`.
- Leur compte : `node scripts/premier-coup-juste.mjs --depuis 2026-12`, ligne « Rejeux à écart connu ». Le relevé du 24/12/2026 dit : « 6 ligne(s), 2 test(s) du lecteur, 4 passe(s) du fil, 44 rupture(s) ».
- Le critère de publication : [le projet validé](Digit-AI%20-%20Proposition%20-%20ISTO%203.2%20projet%20de%20referentiel%20-%2020261223b.md), section « La mise en œuvre ».
- Les pièces des rejeux vivaient dans un dossier temporaire de la session : elles ne sont pas conservées.
