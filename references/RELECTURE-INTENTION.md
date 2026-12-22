# Relecture d'intention — le test du lecteur

Référentiel versionné (loi n° 4, daté-éditable) — **version 2.0.1, 22/12/2026** (A7 du porteur : le test juge aussi l'effet du message ; ISTO 3.1.1). Version 2.0.0 du 20/12/2026, décision humaine D-308 (b) du 20/12/2026 : ISTO 3.0.0 remplace le référentiel et ses retraits en une campagne. D-309 (a) intègre les amendements du test sur un produit en service. Cette version remplace la 1.3.0 du 16/11/2026, qui décrivait l'essai de relecture d'intention de D-23 (a) du 18/10/2026, sa boucle de correction de D-26 (a) et ses points de relecture. Les versions antérieures restent lisibles dans l'historique git de ce fichier. Porté par la **loi transverse n° 7** (le résultat sert l'intention, pas la lettre).

La doctrine vit dans `references\INTENTION.md`, section 4. Ce fichier ne la recopie pas : il décrit l'outil et le registre.

## Le test du lecteur

Un relecteur qui n'a pas écrit le livrable reçoit les seuls mots du demandeur et le livrable. Il accomplit l'usage avec le livrable seul, répond à chaque question à rejouer et dit ce qui lui manque pour agir. Il dit aussi ce qui dessert le message : un passage qui contredit ce que le livrable promeut, ou qui prend une place trop forte par sa position, sa taille ou sa couleur (A7, 22/12/2026). Seuls les contraintes et les interdits explicites se jugent à la lettre : un ajout utile n'est pas une dérive. Pour une étude, il vérifie aussi la réponse et sa recommandation en tête, les usages possibles avec leurs données, et les bornes retenues avec leur alternative écartée.

Sur un livrable à enjeu, le Trio tient ce rôle (skill `delegue-a-codex-et-gemini`). Quand le dossier porte des données qu'un tiers ne doit pas voir, un agent `relecteur`, en lecture seule, le tient à sa place. Un échec est un défaut à corriger avant remise. Un nouveau test après correction reste possible, il n'est plus exigé.

## L'outil

`scripts\relecture-intention.mjs` (version 3.0.1), joué au pilot comme chez un produit (`<racine>\digit-ai-factory\scripts\`, racine = `$FORGE_ROOT`, sinon le parent du dépôt).

- `--preparer lecteur --demande <fichier ou texte> --livrable <fichier> [--questions <fichier>] [--type <type>] [--sortie <dossier>]` écrit `consigne-lecteur.md` et l'imprime. La demande est citée mot pour mot. Un chemin `.md` ou `.txt` qui n'existe pas est refusé, jamais pris pour le texte. La description de l'appel est « Test du lecteur ».
- `--questions` donne les questions à rejouer, une par ligne (20 au plus, puces et numéros ôtés). Sans elle, le lecteur relève les questions dans la demande.
- Le livrable est une étude, donc 3 vérifications de plus, quand `--type etude` est donné, ou que son dossier est `03-etudes`, ou que son nom porte « - Etude - ».
- Aucune transcription n'est lue. Un fichier `.env`, de secret ou ignoré par git n'est jamais confié à un lecteur (exit 2), et les motifs de secret sont caviardés avant l'écriture.
- `--consigner <réponse-du-lecteur> --point lecteur --type <type> --fichier <livrable testé> --resultat "<réussi | réussi après N correction(s) | échec>"` inscrit l'issue au registre. La réponse du lecteur doit exister et n'être pas vide. N vaut 1 au moins ; casse et accents sont libres.
- `--releve [--depuis AAAA-MM-JJ]` compte, par type et par point, les relectures consignées. Il compte le test du lecteur à part : réussis, réussis après correction (avec le nombre de corrections) et échecs.
- `--gabarit-consigne --lot <lot> --arbre <copie> [--modele opus] [--sortie <consigne.md>]` écrit le squelette d'une consigne d'agent. Le hook de lancement `oracles\hook-flotte.mjs` en juge les rubriques (dossier temporaire, raison de l'affectation, départ, commit porteur, appels payants) avec `rubriquesDeConsigne`, que ce script exporte.

## Le registre

`todo\relectures-intention.jsonl` compte une ligne par relecture. Le journal est publié : le champ `projet` est pseudonymisé par les tables du canal avant l'écriture (TF-2146), et sans tables rien n'est consigné.

Le format existant est gardé : `ev`, `id` (`RI-AAAAMMJJ-NN`), `point`, `type`, `projet`, `session`, `ts`. Une ligne du test du lecteur porte en plus :

- `point: "lecteur"` ;
- `resultat` : `reussi`, `reussi_apres_correction` ou `echec` ;
- `corrections` : le nombre de corrections faites avant le test qui a réussi, 0 sinon ;
- `fichier` : le livrable testé.

Elle ne porte ni verdict, ni écart, ni chaîne. Les lignes anciennes restent lues par `--releve` : le point « consigne », les verdicts « sert » et « derive », les natures d'écart, les chaînes de passes (`passe`, `suite_de`, `chaine`) de la boucle de D-26 (a). `--confirmer <id> <oui|non>` consigne la réponse humaine à une alerte d'une relecture de verdict.

## Les relectures qui restent

Trois relectures restent en service, avec le verdict « sert » ou « derive » du relecteur d'intention :

- la fin de tour (`--preparer fin-de-tour`) ;
- un livrable d'agent à sa réception (`--preparer reception`, l'oracle de forme d'abord) ;
- une campagne, livrables côte à côte (`--preparer coherence`).

Le texte de leur consigne est `CONSIGNE_V2` dans le script. `--type` ajoute à la demande, sous un titre qui les distingue d'elle, les règles de `references\RELECTURE-INTENTION-REGLES.json` (version 2.0.0). Une alerte reste une alerte : elle se corrige ou se pose à l'humain, jamais un blocage.

## Ce qui est retiré

D-308 (b) retire quatre ensembles. ISTO 3.0.0 (section 5) veut que chaque ajout nomme ce qu'il remplace : ici, c'est le test du lecteur.

- Les règles de cas de la relecture : le contenu visible ajouté sans demande, le livrable corrigé d'un challenge (TF-3134), les 2 options développées d'une proposition et la capacité nouvelle d'une suite de formation (TF-3153). Leurs contrôles lexicaux, leurs alertes et la règle T1 du référentiel des règles partent avec elles.
- `--preparer consigne` et ses contrôles : la relecture de chaque consigne d'agent, l'indice réservé (TF-3168), le profil isolé de `claude -p` (TF-3170), la dette non déclarée (TF-2703), la règle sans texte (TF-1972), la part déclarée (TF-2693), `--sans-rubriques` et `--repartition`. Le hook `oracles\hook-flotte.mjs` ne rappelle plus la relecture à l'appel d'un agent ; ses refus restent.
- Le recalage des sources du référentiel des règles, `--actualiser` et `--racine` : un numéro de ligne décalé se reporte à la main, et la recette le signale.
- L'obligation de la boucle de 2 passes : `--passe`, `--suite-de` et `--boucle`.

Un appel ancien reçoit « option retirée par D-308 (b) » et son motif, jamais « option inconnue ».

## Non jugé

- La justesse d'un résultat de lecteur.
- Que le lecteur n'ait lu que le livrable.
- Que les questions à rejouer soient les bonnes.
- La nature qu'un relecteur de verdict donne à un écart.
- Un tour dont la demande n'est pas dans la transcription lue (session reprise après compaction).
