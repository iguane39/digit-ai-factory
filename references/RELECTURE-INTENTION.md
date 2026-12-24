# Relecture d'intention — le test du lecteur

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.1.0, 24/12/2026** (ISTO 3.2, D-321 (a) du 23/12/2026). Le test du lecteur s'y joue en 2 envois, et le registre compte le fil. Porté par la **loi transverse n° 7** (le résultat sert l'intention, pas la lettre).

La version 2.0.1 du 22/12/2026 venait d'A7 du porteur : le test juge aussi l'effet du message (ISTO 3.1.1). Version 2.0.0 du 20/12/2026, décision humaine D-308 (b) du 20/12/2026 : ISTO 3.0.0 remplace le référentiel et ses retraits en une campagne. D-309 (a) intègre les amendements du test sur un produit en service. La 1.3.0 du 16/11/2026 décrivait l'essai de D-23 (a) du 18/10/2026, sa boucle de correction (D-26 (a)) et ses points de relecture. Les versions antérieures restent lisibles dans l'historique git de ce fichier.

La doctrine vit dans `references\INTENTION.md`, section 4, au texte 3.2.0. Les contrôles d'ISTO et leurs seuils vivent dans `references/ISTO-OUTILLAGE.md`. Ce fichier ne les recopie pas : il décrit l'outil et le registre.

## Le test du lecteur, en 2 envois

Un relecteur qui n'a pas écrit le livrable reçoit d'abord les seuls mots du demandeur et le livrable. Il accomplit l'usage avec le livrable seul, répond à chaque question à rejouer et dit ce qui lui manque pour agir. Il dit aussi ce qui dessert le message : un passage qui contredit ce que le livrable promeut, ou qui prend une place trop forte par sa position, sa taille ou sa couleur (A7, 22/12/2026). Seuls les contraintes et les interdits explicites se jugent à la lettre : un ajout utile n'est pas une dérive. Pour une étude, il vérifie aussi la réponse et sa recommandation en tête, les usages possibles avec leurs données, et les bornes retenues avec leur alternative écartée.

Au second envoi seulement, il reçoit la capture et le fil enregistrés, révisions comprises. Il relève lui-même les éléments livrés. Il descend des mots du demandeur aux éléments livrés (étape 4), puis remonte de chaque élément à ce qui le fonde (étape 5). À chaque lien, il dit en quoi l'élément réalise le choix, et le choix l'effet. Il rend 3 listes : les promesses non tenues, les orphelins, les liens qui ne tiennent pas.

| Travail | Premier envoi | Second envoi |
|---|---|---|
| Livrable à enjeu | les étapes 1 à 3, tenues par le Trio (skill `delegue-a-codex-et-gemini`) | les étapes 4 et 5, dans une passe à part d'un agent `relecteur` |
| Livrable courant, code compris | l'étape 1 seule, à un agent `relecteur` | les étapes 4 et 5, au même agent |

Quand le dossier porte des données qu'un tiers ne doit pas voir, un agent `relecteur`, en lecture seule, tient le rôle du Trio. Un échec, une promesse non tenue ou un orphelin est un défaut à corriger avant remise. Un orphelin reçoit une ligne datée, marquée « ajout » et dite au demandeur, ou se retire ; il reste compté. Un nouveau test après correction reste possible, il n'est plus exigé.

## L'outil

`scripts\relecture-intention.mjs` (version 3.1.0), joué au pilot comme chez un produit (`<racine>\digit-ai-factory\scripts\`, racine = `$FORGE_ROOT`, sinon le parent du dépôt).

- `--preparer lecteur --demande <fichier ou texte> --livrable <fichier> [--questions <fichier>] [--type <type>] [--courant] [--sortie <dossier>]` écrit `consigne-lecteur.md` et l'imprime : c'est le premier envoi. Il porte les étapes 1 à 3, ou la seule étape 1 avec `--courant`. La demande est citée mot pour mot. Un chemin `.md` ou `.txt` qui n'existe pas est refusé, jamais pris pour le texte. La description de l'appel est « Test du lecteur ».
- `--questions` donne les questions à rejouer, une par ligne (20 au plus, puces et numéros ôtés). Sans elle, le lecteur relève les questions dans la demande. Avec `--courant`, elle est refusée : la descente du second envoi suit les questions de la capture.
- Le livrable est une étude, donc 3 vérifications de plus, quand `--type etude` est donné, ou que son dossier est `03-etudes`, ou que son nom porte « - Etude - ».
- `--preparer fil --demande <fichier ou texte> --livrable <fichier> --capture <fichier> [--sortie <dossier>]` écrit `consigne-fil.md` : c'est le second envoi, les étapes 4 et 5. `--capture` est le texte que rend `node scripts\capture.mjs --lire <identifiant>`, recopié par la session dans un fichier. La commande de capture n'est pas appelée. Une capture sans ligne de fil (F1, F2…) se prépare avec un avertissement. Au premier envoi, `--capture` est refusée.
- Aucune transcription n'est lue. Un fichier `.env`, de secret ou ignoré par git n'est jamais confié à un lecteur (exit 2), et les motifs de secret sont caviardés avant l'écriture.
- `--consigner <réponse-du-lecteur> --point lecteur --type <type> --fichier <livrable testé> --resultat "<réussi | réussi après N correction(s) | échec>" [--rejeu]` inscrit l'issue du premier envoi. La réponse du lecteur doit exister et n'être pas vide. N vaut 1 au moins ; casse et accents sont libres.
- `--consigner <réponse-du-relecteur> --point fil --type <type> --fichier <livrable testé> [--test <RI-…>] [--rejeu]` inscrit le second envoi. Ses 3 comptes se lisent dans le bloc JSON de la réponse : sans lui, rien n'est consigné (exit 2). `--test` nomme la passe 1. Sans lui, c'est la plus récente du même livrable et de la même session ; sinon aucune, et la sortie l'avertit.
- `--rejeu` marque un rejeu à écart connu : une demande rejouée avec une promesse non tenue ou un orphelin introduits exprès, pour vérifier qu'ils sont relevés. Une passe 2 hérite du rejeu de sa passe 1.
- `--releve [--depuis AAAA-MM-JJ]` compte, par type et par point, les relectures consignées. Le test du lecteur a son compte : réussis, réussis après correction, échecs. Le fil a le sien : passes, liées, sans test lié, les 3 comptes, ruptures. Les rejeux ont leur propre total.
- `--gabarit-consigne --lot <lot> --arbre <copie> [--modele opus] [--sortie <consigne.md>]` écrit le squelette d'une consigne d'agent. Le hook de lancement `oracles\hook-flotte.mjs` en juge les rubriques (dossier temporaire, raison de l'affectation, départ, commit porteur, appels payants) avec `rubriquesDeConsigne`, que ce script exporte.

## Le registre

`todo\relectures-intention.jsonl` compte une ligne par relecture. Le journal est publié : le champ `projet` et tout texte cité (écarts, détail du fil) passent par les tables du canal avant l'écriture (TF-2146). Sans tables, rien n'est consigné.

Le format existant est gardé : `ev`, `id` (`RI-AAAAMMJJ-NN`), `point`, `type`, `projet`, `session`, `ts`. Une ligne du test du lecteur porte en plus :

- au premier envoi, `point: "lecteur"`, avec `resultat` (`reussi`, `reussi_apres_correction` ou `echec`), `corrections` (faites avant le test réussi, 0 sinon) et `fichier`, le livrable testé ;
- au second envoi, `point: "fil"`, avec `test`, l'identifiant de sa passe 1 ou `null`, et `fichier` ;
- les 3 comptes entiers de la passe 2 : `promesses_non_tenues`, `orphelins` et `liens_qui_ne_tiennent_pas`, puis `elements_livres`, le nombre d'éléments relevés ou `null` ;
- `detail_fil` : les 10 premiers de chaque liste, chacun avec `quoi` et `pourquoi` ;
- `rejeu: true` sur une passe de rejeu à écart connu. Une ligne qui ne le porte pas est réelle.

Une passe du fil n'est pas un second test : elle n'entre ni au tableau du relevé ni aux tests du lecteur. Un rejeu n'entre dans aucun compte réel. Les lignes anciennes restent lues par `--releve` : le point « consigne », les verdicts « sert » et « derive », les natures d'écart, les chaînes de passes (`passe`, `suite_de`, `chaine`) de la boucle de D-26 (a). `--confirmer <id> <oui|non>` consigne la réponse humaine à une alerte d'une relecture de verdict.

## Les relectures qui restent

Trois relectures restent en service, avec le verdict « sert » ou « derive » du relecteur d'intention :

- la fin de tour (`--preparer fin-de-tour`) ;
- un livrable d'agent à sa réception (`--preparer reception`, l'oracle de forme d'abord) ;
- une campagne, livrables côte à côte (`--preparer coherence`).

Le texte de leur consigne est `CONSIGNE_V2` dans le script. Depuis ISTO 3.2, elles partent avec leur référentiel de règles, `references\RELECTURE-INTENTION-REGLES.json` (version 2.1.0 du 22/12/2026), sous un titre qui le distingue de la demande. Sans `--type`, les règles de `tous`, qui valent pour chaque type ; `--type` y ajoute celles du type. Sans `--type`, un référentiel illisible avertit et la relecture part sans règles ; avec `--type`, il refuse (exit 2). Une alerte reste une alerte : elle se corrige ou se pose à l'humain, jamais un blocage.

## Ce qui est retiré

D-308 (b) retire quatre ensembles. ISTO 3.0.0 (section 5) veut que chaque ajout nomme ce qu'il remplace : ici, c'est le test du lecteur.

- Les règles de cas de la relecture : le contenu visible ajouté sans demande, le livrable corrigé d'un challenge (TF-3134), les 2 options développées d'une proposition et la capacité nouvelle d'une suite de formation (TF-3153). Leurs contrôles lexicaux, leurs alertes et la règle T1 du référentiel des règles partent avec elles.
- `--preparer consigne` et ses contrôles : la relecture de chaque consigne d'agent, l'indice réservé (TF-3168), le profil isolé de `claude -p` (TF-3170), la dette non déclarée (TF-2703), la règle sans texte (TF-1972), la part déclarée (TF-2693), `--sans-rubriques` et `--repartition`. Le hook `oracles\hook-flotte.mjs` ne rappelle plus la relecture à l'appel d'un agent ; ses refus restent.
- Le recalage des sources du référentiel des règles, `--actualiser` et `--racine` : un numéro de ligne décalé se reporte à la main, et la recette le signale.
- L'obligation de la boucle de 2 passes : `--passe`, `--suite-de` et `--boucle`.

Un appel ancien reçoit « option retirée par D-308 (b) » et son motif, jamais « option inconnue ».

## Non jugé

- La justesse d'un résultat de lecteur, et celle des 3 listes du fil.
- Que le lecteur n'ait lu que le livrable.
- La nature qu'un relecteur de verdict donne à un écart.
- Que les questions à rejouer soient les bonnes.
- La capture donnée au second envoi : rien ne vérifie qu'elle soit celle de la demande, révisions comprises.
- Un tour dont la demande n'est pas dans la transcription lue (session reprise après compaction).
