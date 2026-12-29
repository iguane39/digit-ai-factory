# Relecture d'intention — le test du lecteur

Référentiel versionné (loi n° 4, daté-éditable) — **version 3.3.0, 29/12/2026** (D-355 (a) du 29/12/2026, sujet TF-3496). Il ne décrit plus que le test du lecteur, ses 2 envois, le registre et ses comptes. Depuis cette version, le relecteur n'ouvre plus aucun fichier : il liste ce qu'il n'a pas pu vérifier, et un agent `verificateur` le rejoue. Porté par la **loi transverse n° 7** (le résultat sert l'intention, pas la lettre).

La version 3.2.0 du 29/12/2026 (D-352 (a), sujet TF-3492) faisait porter le livrable par la consigne. La version 3.1.0 du 24/12/2026 (ISTO 3.2, D-321 (a) du 23/12/2026) faisait garder à chaque passe l'identifiant de son relecteur. La version 3.0.0 du 24/12/2026 retirait les 3 relectures à verdict et leur référentiel des règles. La version 2.1.0 du 24/12/2026 mettait le test en 2 envois et faisait compter le fil au registre. La version 2.0.1 du 22/12/2026 venait d'A7 du porteur : le test juge aussi l'effet du message (ISTO 3.1.1).

Version 2.0.0 du 20/12/2026, décision humaine D-308 (b) du 20/12/2026 : ISTO 3.0.0 remplace le référentiel et ses retraits en une campagne. D-309 (a) intègre les amendements du test sur un produit en service. La 1.3.0 du 16/11/2026 décrivait l'essai de D-23 (a) du 18/10/2026, sa boucle de correction (D-26 (a)) et ses points de relecture. Les versions antérieures restent lisibles dans l'historique git de ce fichier.

La doctrine vit dans `references\INTENTION.md`, section 4, au texte 3.2.1. Les contrôles d'ISTO et leurs seuils vivent dans `references/ISTO-OUTILLAGE.md`. Ce fichier ne les recopie pas : il décrit l'outil et le registre.

## Le test du lecteur, en 2 envois

Un relecteur qui n'a pas écrit le livrable reçoit d'abord les seuls mots du demandeur et le livrable. Il accomplit l'usage avec le livrable seul, répond à chaque question à rejouer et dit ce qui lui manque pour agir. Il dit aussi ce qui dessert le message : un passage qui contredit ce que le livrable promeut, ou qui prend une place trop forte par sa position, sa taille ou sa couleur (A7, 22/12/2026). Seuls les contraintes et les interdits explicites se jugent à la lettre : un ajout utile n'est pas une dérive. Pour une étude, il vérifie aussi la réponse et sa recommandation en tête, les usages possibles avec leurs données, et les bornes retenues avec leur alternative écartée.

Au second envoi seulement, il reçoit la capture et le fil enregistrés, révisions comprises. Il relève lui-même les éléments livrés. Il descend des mots du demandeur aux éléments livrés (étape 4), puis remonte de chaque élément à ce qui le fonde (étape 5). À chaque lien, il dit en quoi l'élément réalise le choix, et le choix l'effet. Il rend 3 listes : les promesses non tenues, les orphelins, les liens qui ne tiennent pas.

| Travail | Premier envoi | Second envoi |
|---|---|---|
| Livrable à enjeu | les étapes 1 à 3, tenues par le Trio (skill `delegue-a-codex-et-gemini`) | les étapes 4 et 5, dans une passe à part d'un agent `relecteur` |
| Livrable courant, code compris | l'étape 1 seule, à un agent `relecteur` | les étapes 4 et 5, au même agent |

Quand le dossier porte des données qu'un tiers ne doit pas voir, un agent `relecteur`, en lecture seule, tient le rôle du Trio. Un échec, une promesse non tenue ou un orphelin est un défaut à corriger avant remise. Un orphelin reçoit une ligne datée, marquée « ajout » et dite au demandeur, ou se retire ; il reste compté. Un nouveau test après correction reste possible, il n'est plus exigé.

## L'outil

`scripts\relecture-intention.mjs` (version 4.3.0), joué au pilot comme chez un produit (`<racine>\digit-ai-factory\scripts\`, racine = `$FORGE_ROOT`, sinon le parent du dépôt).

- `--preparer lecteur --demande <fichier ou texte> --livrable <fichier> [--questions <fichier>] [--type <type>] [--courant] [--sortie <dossier>]` écrit `consigne-lecteur.md` et l'imprime : c'est le premier envoi. Il porte les étapes 1 à 3, ou la seule étape 1 avec `--courant`. La demande est citée mot pour mot. Un chemin `.md` ou `.txt` qui n'existe pas est refusé, jamais pris pour le texte. La description de l'appel est « Test du lecteur ».
- La consigne porte le texte du livrable, entre 2 marques, à sa fin : le relecteur n'ouvre plus le fichier du livrable. Jusqu'à 12 000 caractères, la session passe la consigne telle quelle dans l'appel de l'agent. Au-delà, la sortie ne la recopie pas : elle donne un appel de 3 phrases qui nomme le fichier de la consigne. Au lancement d'un agent `relecteur`, le hook `oracles\hook-flotte.mjs` recopie la consigne à la place de cet appel ; sans ce hook, l'agent lit le fichier en un seul appel. Recopiée par la session, une consigne longue lui coûterait ses jetons de sortie, que la fiche du relecteur ne compte pas. Le fait : du 24 au 28/12/2026, 20 passes ont coûté 138 416 jetons en médiane pour un seuil de 60 000, parce que chaque fichier ouvert rejoue une requête sur tout le contexte du relecteur. Un livrable qui n'est pas un texte, vide ou de plus de 200 000 caractères reste confié par son chemin, et la sortie le dit. Le texte parti est gardé dans `premier-envoi.json` du dossier de sortie.
- `--questions` donne les questions à rejouer, une par ligne (20 au plus, puces et numéros ôtés). Sans elle, le lecteur relève les questions dans la demande. Avec `--courant`, elle est refusée : la descente du second envoi suit les questions de la capture.
- Le livrable est une étude, donc 3 vérifications de plus, quand `--type etude` est donné, ou que son dossier est `03-etudes`, ou que son nom porte « - Etude - ».
- `--preparer fil --demande <fichier ou texte> --livrable <fichier> --capture <fichier> [--sortie <dossier>]` écrit `consigne-fil.md` : c'est le second envoi, les étapes 4 et 5. `--capture` est le texte que rend `node scripts\capture.mjs --lire <identifiant>`, recopié par la session dans un fichier. La commande de capture n'est pas appelée. Une capture sans ligne de fil (F1, F2…) se prépare avec un avertissement. Au premier envoi, `--capture` est refusée.
- Joué avec le `--sortie` d'un premier envoi `--courant` du même livrable, le second envoi ne recopie pas un livrable inchangé : le même relecteur l'a déjà. Un livrable corrigé entre les 2 envois part en diff de ses seules lignes changées, ou en entier quand le diff pèse plus de la moitié du texte. Sans premier envoi courant dans le dossier, le texte entier part : après un premier envoi à enjeu, le relecteur du fil est un autre agent. Un second envoi de plus de 12 000 caractères part lui aussi entier, par son fichier, à un relecteur neuf lancé par l'outil Agent : remis au relecteur du premier envoi, il lui ferait relire 2 fois son contexte (136 882 jetons mesurés le 29/12/2026).
- Les lectures sont fermées (D-355 (a)). Le relecteur n'ouvre aucun fichier et n'appelle aucun outil quand le livrable est recopié dans la consigne. Confié par son chemin, le livrable est le seul fichier qu'il ouvre, en un appel. Il termine sa réponse par une section « Non vérifié » : une ligne par point, avec le fichier et ce qu'il faudrait y lire, 5 points au plus, « Non vérifié : rien. » sans point.
- Au second envoi, ces points forment la liste `non_verifies` du bloc JSON, dont chaque entrée porte `quoi` et `ou`. Ils ne comptent pas dans le plafond de mots.
- Le fait qui ferme les lectures : sur les 7 passes réelles du matin du 29/12/2026, les 2 passes sans appel d'outil ont coûté 39 331 et 49 864 jetons, les 5 passes avec appel d'outil de 58 975 à 158 705.
- Chez un produit, la descente du second envoi ne suit les exigences et leurs essais que s'ils sont recopiés dans la consigne. L'outil ne les y joint pas : chaque exigence ou essai qu'une ligne du fil nomme se range alors dans les points non vérifiés.
- `--preparer verification --reponse <réponse du relecteur> [--sortie <dossier>]` écrit `consigne-verificateur.md` et l'imprime : c'est la consigne d'un agent `verificateur`, en lecture seule, qui rejoue les points. Chacun est numéroté V1, V2… : il ouvre le fichier nommé, cherche ce que le point demande et rend « confirmé », « infirmé » ou « introuvable », avec la ligne lue pour preuve. Il n'écrit rien et ne corrige rien. Aucun point à rejouer : aucune consigne n'est écrite, la commande le dit en une ligne et rend 0. La consigne est courte, elle se passe en ligne, et elle est caviardée comme les 2 autres.
- Aucune transcription n'est lue. Un fichier `.env`, de secret ou ignoré par git n'est jamais confié à un lecteur (exit 2), et les motifs de secret sont caviardés avant l'écriture.
- `--consigner <réponse-du-lecteur> --point lecteur --type <type> --fichier <livrable testé> --resultat "<réussi | réussi après N correction(s) | échec>" [--agent <identifiant>] [--rejeu]` inscrit l'issue du premier envoi. La réponse du lecteur doit exister et n'être pas vide. N vaut 1 au moins ; casse et accents sont libres.
- `--consigner <réponse-du-relecteur> --point fil --type <type> --fichier <livrable testé> [--test <RI-…>] [--agent <identifiant>] [--rejeu]` inscrit le second envoi. Ses 3 comptes se lisent dans le bloc JSON de la réponse : sans lui, rien n'est consigné (exit 2). `--test` nomme la passe 1. Sans lui, c'est la plus récente du même livrable et de la même session ; sinon aucune, et la sortie l'avertit.
- `--agent` nomme le relecteur de la passe : l'identifiant que l'outil de lancement a rendu pour cet agent, 6 à 64 lettres, chiffres, tirets ou soulignés. Le relevé mensuel (`scripts\premier-coup-juste.mjs`) rattache par lui le coût de la passe à la fiche de son agent. Sans lui, la ligne s'écrit comme avant, et ce coût se rattache par inférence. Il n'inscrit rien sur la fiche de l'agent.
- `--rejeu` marque un rejeu à écart connu : une demande rejouée avec une promesse non tenue ou un orphelin introduits exprès, pour vérifier qu'ils sont relevés. Une passe 2 hérite du rejeu de sa passe 1.
- `--releve [--depuis AAAA-MM-JJ]` compte, par type et par point, les relectures consignées. Le test du lecteur a son compte : réussis, réussis après correction, échecs. Le fil a le sien : passes, liées, sans test lié, les 3 comptes, ruptures. Les rejeux ont leur propre total. Une ligne compte les passes réelles qui nomment leur relecteur.
- `--gabarit-consigne --lot <lot> --arbre <copie> [--modele opus] [--sortie <consigne.md>]` écrit le squelette d'une consigne d'agent. Le hook de lancement `oracles\hook-flotte.mjs` en juge les rubriques (dossier temporaire, raison de l'affectation, départ, commit porteur, appels payants) avec `rubriquesDeConsigne`, que ce script exporte.
- Un mode, un point ou une option retirés rendent un refus d'usage (exit 2) qui dit le retrait, sa date et ce qui le remplace, jamais « option inconnue ».

## Le registre

`todo\relectures-intention.jsonl` compte une ligne par relecture. Le journal est publié : le champ `projet` et tout texte cité (détail du fil) passent par les tables du canal avant l'écriture (TF-2146). Sans tables, rien n'est consigné.

Le format existant est gardé : `ev`, `id` (`RI-AAAAMMJJ-NN`), `point`, `type`, `projet`, `session`, `ts`. Une ligne du test du lecteur porte en plus :

- au premier envoi, `point: "lecteur"`, avec `resultat` (`reussi`, `reussi_apres_correction` ou `echec`), `corrections` (faites avant le test réussi, 0 sinon) et `fichier`, le livrable testé ;
- au second envoi, `point: "fil"`, avec `test`, l'identifiant de sa passe 1 ou `null`, et `fichier` ;
- les 3 comptes entiers de la passe 2 : `promesses_non_tenues`, `orphelins` et `liens_qui_ne_tiennent_pas`, puis `elements_livres`, le nombre d'éléments relevés ou `null` ;
- `detail_fil` : les 10 premiers de chaque liste, chacun avec `quoi` et `pourquoi` ;
- `agent_id`, l'identifiant du relecteur, quand `--agent` le donne. Une ligne qui ne le porte pas garde la forme d'avant ;
- `non_verifies`, aux 2 points : le nombre de points non vérifiés de la réponse, 0 sans point ou pour une réponse d'avant. La sortie de `--consigner` nomme alors la commande du rejeu, `--preparer verification` ; `--releve` ne les compte pas ;
- `rejeu: true` sur une passe de rejeu à écart connu. Une ligne qui ne le porte pas est réelle.

Une passe du fil n'est pas un second test : elle n'entre ni au tableau du relevé ni aux tests du lecteur. Un rejeu n'entre dans aucun compte réel. Les lignes anciennes restent lues par `--releve`, au tableau : les relectures à verdict (« sert » ou « derive », natures d'écart) aux points « consigne », « fin-de-tour », « reception » et « coherence », et les chaînes de passes (`passe`, `suite_de`, `chaine`) de la boucle de D-26 (a). Une ligne sous le tableau les dit retirées avec leur date, et le relevé JSON les compte à part (`relectures_a_verdict`). `--confirmer <id> <oui|non>` consigne encore la réponse humaine à l'alerte d'une relecture à verdict d'avant le 24/12/2026.

## Ce qui est retiré

Le 24/12/2026 (ISTO 3.2, tableau « Ce qui sort » du projet validé le 23/12/2026), les 3 relectures à verdict sortent : plus aucune règle ne les prescrivait depuis le 20/12/2026. Partent avec elles `--preparer fin-de-tour`, `--preparer reception` et `--preparer coherence`, leur consigne à la lettre et leur inscription par `--consigner`. Partent aussi la note de leur verdict sur la fiche d'un agent, et leur référentiel des règles, le fichier `RELECTURE-INTENTION-REGLES.json`, avec `--regles`.

D-308 (b) retire quatre ensembles. ISTO 3.0.0 (section 5) veut que chaque ajout nomme ce qu'il remplace : ici, c'est le test du lecteur.

- Les règles de cas de la relecture : le contenu visible ajouté sans demande, le livrable corrigé d'un challenge (TF-3134), les 2 options développées d'une proposition et la capacité nouvelle d'une suite de formation (TF-3153). Leurs contrôles lexicaux, leurs alertes et la règle T1 du référentiel des règles partent avec elles.
- `--preparer consigne` et ses contrôles : la relecture de chaque consigne d'agent, l'indice réservé (TF-3168), le profil isolé de `claude -p` (TF-3170), la dette non déclarée (TF-2703), la règle sans texte (TF-1972), la part déclarée (TF-2693), `--sans-rubriques` et `--repartition`. Le hook `oracles\hook-flotte.mjs` ne rappelle plus la relecture à l'appel d'un agent ; ses refus restent.
- Le recalage des sources du référentiel des règles, `--actualiser` et `--racine`.
- L'obligation de la boucle de 2 passes : `--passe`, `--suite-de` et `--boucle`.

Un appel ancien reçoit « option retirée par D-308 (b) » et son motif, jamais « option inconnue ».

## Non jugé

- La justesse d'un résultat de lecteur, et celle des 3 listes du fil.
- Que le lecteur n'ait lu que le livrable, et que la session lui ait passé la consigne entière : ce que la session recopie dans son appel n'est pas compté à la fiche du relecteur.
- Le relecteur n'ouvre-t-il vraiment aucun fichier ? Sa fiche d'exécution le montre. La session lance-t-elle le vérificateur après chaque réponse ? Rien ne l'observe. La justesse des points non vérifiés et celle des verdicts du vérificateur ne sont pas jugées non plus.
- Que les questions à rejouer soient les bonnes.
- La capture donnée au second envoi : rien ne vérifie qu'elle soit celle de la demande, révisions comprises.
