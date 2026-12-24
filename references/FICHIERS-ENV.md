# Fichiers `.env` : jamais lus ni affichés dans une session

Décision humaine D-106 (b) du 29/10/2026, volet pilot : poser un hook `PreToolUse` qui refuse la lecture et
l'affichage d'un fichier `.env*`.

Le fait : le 21/10/2026, une clé d'un `.env` a été affichée en clair dans une session. La règle « les `.env` ne
transitent jamais » figurait au noyau (`CLAUDE.md`), au gabarit d'agent de campagne et à `REGLES-PROJET.md`
(R-14) ; aucun hook de `oracles\hook-*.mjs` ne l'exécutait. Tout ce qu'un outil affiche entre dans la
transcription de la session : une valeur affichée est une valeur sortie du poste.

## Refus du hook

Source : `oracles\hook-fichiers-env.mjs` (exit 2, motif sur stderr). Il décide sur des noms, il n'ouvre jamais un fichier.

| Outil | Refusé |
|---|---|
| `Read` | un chemin dont le nom est `.env`, `.env.local`, `.env.production`, `.env.*` (casse indifférente) |
| `Grep` | un `path` ou un `glob` qui désigne un tel nom (`.env*`, `**/.env*`, `{.env,.env.local}`) |
| `Bash`, `PowerShell` | `cat`, `type`, `Get-Content` (`gc`), `head`, `tail`, `less`, `more`, `grep` et famille (`rg`, `findstr`), `sed`, `awk`, `Select-String` (`sls`), et `tac`, `nl`, `xxd`, `od`, `strings`, `base64`, `sort`, `cut`, `diff`… sur un `.env` ; une redirection d'entrée `< .env` ; une copie vers la sortie standard (`cp .env /dev/stdout`, `copy .env CON`, `dd if=.env`) ; `git show`, `git diff`, `git blame`, `git cat-file`, `git log -p` sur un `.env` ; `find … -exec cat` ; un `.env` passé par tuyau à un lecteur ; un code en ligne qui le nomme (`node -e`, `python -c`, `[IO.File]::ReadAllText`) ; les mêmes sous `bash -c`, `powershell -Command`, `cmd /c`, `$( … )` |
| `Bash`, `PowerShell` (compose, TF-2996) | `docker compose config` (aussi `docker-compose`, `convert`) sans `--quiet`, `--no-interpolate` ni liste de noms (`--services`, `--volumes`, `--profiles`, `--images`, `--hash`) : la commande rend le compose résolu, valeurs des `.env` et des `env_file` comprises (mesuré le 05/12/2026 avec Docker Compose v5.1.3) |
| `Read`, `Grep`, `Bash`, `PowerShell` (fiche d'accès, TF-2990) | la fiche d'accès locale d'un produit, `ACCES-*.local.md` (écrite par `generer-acces-local.mjs`, mots de passe en clair), comme un `.env` ; le modèle `.local.md.example` et la fiche versionnée `ACCES-TEST.md` passent |
| `Read`, `Grep`, `Bash`, `PowerShell` (document de secrets, TF-3266) | un document Markdown qui se déclare secret par son NOM : `SECRETS.md`, `SECRETS-ROTATION.md`, `rotation-secrets.md`, `remediation.secrets.md` (le mot `secrets`, entre séparateurs `-`, `_`, `.` ou en bord de nom, casse indifférente), comme un `.env` ; les modèles `.example`, `.sample` et `.template` passent |

## Passages laissés par le hook

- Les modèles : `.env.example`, `.env.sample`, `.env.template` (et `.env.local.example`, `.env.production.template`…).
- Les faux positifs évidents : `.environment.md`, `.envrc`, `dotenv.md` (un nom qui contient « .env » au milieu d'un mot),
  un dossier nommé `.env` (environnement virtuel : `.env/bin/activate`), une recherche DE la chaîne « .env »
  (`grep -rn "\.env" docs/`), un mot entre guillemets (`git commit -m "ne jamais cat .env"`), un filtre qui EXCLUT
  (`grep --exclude=.env`, `rg -g '!.env'`).
- Les commandes qui ne lisent pas : `git add`, `git check-ignore`, `git ls-files`, `git status`, `ls`, `test -f`, `stat`,
  `cp .env.example .env`, `mv`, `Test-Path`, `Get-Item`.
- **Un nom cité sans être ouvert (TF-2844, 05/12/2026).** Le 23/11/2026, trois commandes qui n'ouvraient aucun `.env` ont été refusées
  parce que leur texte en citait le nom. Le nom ne vaut plus faute que s'il est ouvert : (a) l'argument d'un appel de lecture d'un
  code en ligne (`readFileSync('.env')`, `open(".env")`, `Path(".env").read_text()`, `[IO.File]::ReadAllText('.env')`, `dotenv config({path})`),
  ou une variable que cet argument reprend ; un `replace('.env', …)` dans un script de remplacement de texte passe ; (b) le corps d'un
  heredoc (`<<'EOF'` … `EOF`) ou d'un here-string PowerShell (`@'` … `'@`) est de la donnée — le texte d'un document, d'un message de
  commit, de `ledger.py retour --resume` — sauf quand son receveur est un interpréteur (`bash`, `node -`, `python3 -`) ou un fichier de
  script (`cat > lire.sh`, `tee lire.py`) : il se juge alors comme du code ; (c) un accent grave ou un `$( … )` entre apostrophes est du
  texte que Bash n'exécute pas ; entre guillemets doubles il s'exécute, et se juge.

## La voie permise

`node scripts\env-masque.mjs <fichier>` rend chaque affectation avec la valeur remplacée par `********` (`<vide>` si
la valeur est vide ; la longueur n'est jamais révélée) ; une clé mise en commentaire est masquée de même ; un
commentaire libre devient `# …`. Avec `--cles`, il ne rend que la liste des clés actives. Il lit plusieurs fichiers en un
appel (un en-tête `## <chemin>` précède chaque rendu), et `--cle <NOM>` ne rend que les chemins des fichiers qui portent la
clé `NOM`, jamais une valeur (TF-3122). Le script lit le fichier
lui-même : la session ne voit que le masqué. Chez un produit, le message de refus donne le chemin absolu du script du
pilot, sans copie chez le produit.

**Lire en clair une clé sans secret (D-303 (a), 24/12/2026).** Le 17/12/2026, chez un produit, une session avait besoin de
`NODE_PATH`. Aucune voie ne rendait cette valeur : elle l'a devinée depuis `.env.example`.
`node scripts\env-masque.mjs <fichier> --valeur <CLE>` rend la valeur de la dernière affectation active de `CLE`. Il ne le fait
que pour les clés de la liste fermée `references\CLES-ENV-LISIBLES.json` : `NODE_PATH`, `PATH`, `PORT`, `NODE_ENV`, `LOG_LEVEL`.
Toute autre clé est refusée (exit 1), et le refus ne cite que des noms de clés. La voie est bornée 3 fois :

- la clé demandée est dans la liste du pilot ;
- une clé au nom de secret (`KEY`, `TOKEN`, `SECRET`, `PASSWORD`, `URL`, `USER`) fait refuser la liste en entier ;
- une valeur à forme de secret rend `********`, même sous une clé de la liste.

Seul un fichier d'environnement se lit ainsi : un JSON, un XML, une fiche ou un Markdown est refusé. Une clé de plus se décide.
Elle s'ajoute à la liste avec sa décision, et la recette, qui épingle la liste, change dans le même enregistrement. Le hook ne
change pas ; son refus cite cette voie. Recettes : `scripts\env-masque.test.mjs`, `oracles\hook-fichiers-env.test.mjs`.

**Passer une clé à un processus sans l'afficher (TF-2861, 05/12/2026).** L'intention du hook est qu'aucune VALEUR de secret
n'entre dans une transcription, pas que la session ne puisse plus rien faire des clés. Un banc réel, un corpus d'évaluation, un essai
de bout en bout réel (smoke) ont besoin de la clé dans l'environnement d'un processus :
`node scripts\avec-env.mjs <fichier> [--cles A,B] -- <commande>` lit le fichier lui-même, met les valeurs dans l'environnement de la
commande (lancée sans coque, son code de sortie est rendu) et remplace par `********`, dans sa sortie standard et sa sortie d'erreur,
toute valeur qu'il a passée (brute, échappée JSON, encodée pour une adresse, ligne par ligne). Il dit sur la sortie d'erreur les NOMS
passés. Limites dites : une valeur de moins de 4 caractères, ou banale d'une clé sans nom de secret, n'est pas masquée ; une valeur
transformée par le processus (base64, hachage) n'est pas reconnue ; un processus qui écrit la clé ailleurs que sur sa sortie échappe au
geste. Le refus du hook cite cette voie. Recette : `scripts\avec-env.test.mjs`.

**Passer UNE variable nommée à un processus (TF-3099, RP-235, 06/12/2026).** Le cas d'un jeton de compte rangé dans un `.env` (le CLI d'un
hébergeur) demande un appel plus court que `avec-env.mjs`, qui passe toutes les clés du fichier sauf `--cles` :
`node scripts\env-session.mjs --executer NOM[,NOM] [--depuis <fichier>] [--coque] -- <commande>` lit le `.env` du dossier courant (ou
`--depuis`), met la ou les seules variables nommées dans l'environnement du processus lancé, rend son code de sortie, et masque dans sa sortie
toute valeur passée de 4 caractères et plus, quel que soit le nom de la variable. Un nom absent ou vide refuse le geste (exit 1) sans citer de
valeur. `--coque` pour un `.cmd` sous Windows (le CLI `railway` installé par npm est un `railway.cmd`). Le hook la laisse passer, et la commande
qui suit `--` d'`avec-env.mjs` ou d'`env-session.mjs` se juge à son tour : `-- cat .env` est refusé, le masquage ne couvrant que les valeurs
passées. Recettes : `scripts\env-session.test.mjs` (valeur reçue, jamais affichée, nom absent, usage), `oracles\hook-fichiers-env.test.mjs`.

**La fiche d'accès locale (TF-2990, 05/12/2026).** `node scripts\env-masque.mjs docs\projet\ACCES-TEST.local.md` rend les comptes, les
rôles et les adresses, et masque les colonnes de mot de passe, secret, clé, jeton et mécanisme ; `--cles` ne rend que les
identifiants. Pour se connecter avec un compte sans voir son mot de passe : `node scripts\avec-env.mjs --fiche-acces <fiche> --compte <identifiant> -- <commande>`
pose `ACCES_IDENTIFIANT`, `ACCES_MOT_DE_PASSE` et chaque autre colonne (`ACCES_ROLE`…) dans l'environnement de la commande.

**Un document Markdown de secrets (TF-3266, 18/12/2026).** Le 17/12/2026, chez un produit, la lecture d'un document de rotation (Markdown,
254 lignes, valeurs avant et après) n'a été arrêtée par aucun garde ; le masquage écrit à la main par la session (jetons de 16 caractères et plus)
a laissé passer des mots de passe à signes, une valeur coupée par un signe et deux valeurs neuves. `node scripts\env-masque.mjs <document>.md`
rend la structure (titres, prose, en-têtes, commandes sans secret) et masque : toute cellule d'une colonne dont l'en-tête dit mot de passe, secret,
clé, jeton ou mécanisme ; toute autre cellule qui a la forme d'un secret ou d'un couple `CLE=valeur` ; chaque ligne de bloc de code (clôturé ou
indenté de 4 espaces), couple clé-valeur masqué quelle que soit la valeur, sinon chaque mot de forme secrète ; en prose, un couple dont la clé dit un
secret (« - mot de passe : … »), un `Password=valeur`, `token=valeur` ou `secret: valeur` au milieu d'une phrase ou d'une chaîne de connexion, et le contenu d'un code en ligne. Forme secrète : 8 caractères et plus avec un signe `!@#$%^&*+=?~|`, ou lettres et
chiffres mêlés hors chemin, ou 20 caractères base64 et plus mêlant minuscules, majuscules et chiffres, ou un URL à identifiants ; les références
(`$VAR`, `${VAR}`, `<VAR>`, `{{VAR}}`) ne sont pas masquées. Le masque se trompe du côté sûr : un identifiant long mêlant lettres et chiffres est masqué à tort.
`--cles` ne rend que les clés des couples. **La marque est le nom** (le hook décide sur des noms) : un document de valeurs se nomme `SECRETS-<sujet>.md`
ou `<sujet>.secrets.md` pour être gardé ; le front matter `secrets: true` n'est pas lu, il exigerait d'ouvrir le fichier avant l'outil. Non jugé : une
valeur nue au milieu d'une phrase sans clé qui la nomme ; un document de valeurs au nom ordinaire (le script le masque quand on le lui donne, le hook ne
l'arrête pas) ; un nom avec espace. Recettes : `scripts\env-masque.test.mjs`, `oracles\hook-fichiers-env.test.mjs`.

**Un compose (TF-2996, 05/12/2026).** `docker compose config --quiet` valide sans rien afficher ; `docker compose config --no-interpolate`
rend le fichier tel qu'écrit (`${CLE}` reste `${CLE}`, un `env_file` reste son chemin).

**La sortie d'un outil (TF-3127, 07/12/2026).** Le refus d'avant l'outil ne voit que des noms dans la commande : un script maison qui lit `.env`
a imprimé un mot de passe rangé en commentaire sans que rien ne bouge. Après chaque `Read`, `Grep`, `Bash` ou `PowerShell` (PostToolUse), le même hook
lit en mémoire les `.env` du projet (le dossier du projet et ses sous-dossiers directs) et cherche chaque valeur dans la sortie, clé commentée
comprise. Une valeur trouvée est signalée à la session (clé et fichier, jamais la valeur, sa longueur ni un fragment) ; l'outil a déjà tourné, rien ne
bloque. Jugées : les valeurs de 8 caractères et plus, dont la clé porte un nom de secret (`KEY`, `SECRET`, `TOKEN`, `PASS`, `PWD`…), un URL à
identifiants, ou une chaîne d'au moins 20 caractères mêlant deux sortes de caractères. Non jugées : les valeurs courtes ou banales (`PORT=3000`), les valeurs
sur plusieurs lignes, un commentaire libre qui n'est pas une affectation, une valeur réécrite par la commande. Recette : `oracles\hook-fichiers-env.test.mjs`.

## Limites du hook (non jugé, déclaré)

- Un fichier lu par un script dont le texte n'est pas dans la commande (`node outil.mjs`, `python x.py`), une commande
  construite par variable ou encodée (`-EncodedCommand`), un alias. Un corps de heredoc donné à un script ou à `git commit -F -`
  n'est jamais jugé comme commande (TF-2844) ; un corps de here-string PowerShell joué ensuite par `Invoke-Expression` non plus.
- Un `Grep` qui vise un DOSSIER sans `glob` : l'outil peut descendre dans les fichiers cachés et rendre la ligne d'un
  `.env` rencontré. Le hook ne sait pas ce que le dossier contient, et ne refuse pas toute recherche de dossier. Seule
  la décision d'exclure les fichiers `.env*` de l'outil (réglage de permissions `deny` sur `Read(**/.env*)`, par
  exemple) ferme ce trou ; elle appartient à l'humain.
- Un `.env` désigné par une sous-expression dont le lecteur ne porte pas le nom, `xargs -a .env`, `source .env` suivi
  d'un `echo "$CLE"`, `printenv`.
- Les autres porteurs de secrets que `.env*` : `.envrc`, `prod.env`, `secrets.json`, `.pem`.

## Câblage

Au pilot : `.claude\settings.json` (matcher `Read|Grep|Bash|PowerShell`, en PreToolUse puis, depuis TF-3127, en PostToolUse). Chez un produit : `gabarits\settings-produit.json`
par le relais `forge\hooks\factory.mjs fichiers-env` (`gabarits\hooks-factory.mjs`), exigé par `gabarits\HERITAGE.json`
1.44.0. Recettes : `oracles\hook-fichiers-env.test.mjs` (refus, exemptions, faux positifs, remède joué),
`scripts\env-masque.test.mjs` (aucune valeur ne sort) et `gabarits\hooks-factory.test.mjs`, cas 17.
