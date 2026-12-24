#!/usr/bin/env node
/**
 * hook-fichiers-env.mjs — UN FICHIER `.env` NE SE LIT NI NE S'AFFICHE DANS UNE SESSION : la règle « les
 * .env ne transitent jamais » devient un refus de l'outil, pas une phrase (décision humaine D-106 (b) du
 * 29/10/2026, volet pilot).
 *
 * LE FAIT. Le 21/10/2026, une clé d'un `.env` a été affichée en clair dans une session. La règle du pilot
 * existait (« les .env ne transitent jamais », `CLAUDE.md`, gabarit d'agent de campagne) et aucun hook de
 * `oracles\hook-*.mjs` ne l'exécutait : une consigne qu'aucun mécanisme n'exécute décore. Tout ce qu'un
 * outil affiche entre dans la transcription de la session, donc chez le fournisseur du modèle, et y reste.
 *
 * CE QUE FAIT CE HOOK. Hook `PreToolUse` sur `Read`, `Grep`, `Bash` et `PowerShell`. Il REFUSE (exit 2,
 * motif sur stderr) :
 *   · `Read` d'un chemin dont le nom est `.env`, `.env.local`, `.env.production`, `.env.*` ;
 *   · `Grep` dont le `path` ou le `glob` désigne un tel nom ;
 *   · une commande Bash ou PowerShell qui en affiche le contenu : `cat`, `type`, `Get-Content` (`gc`),
 *     `head`, `tail`, `less`, `more`, `grep` et famille (`rg`, `findstr`), `sed`, `awk`, `Select-String`
 *     (`sls`), et les lecteurs du même ordre (`tac`, `nl`, `xxd`, `od`, `strings`, `base64`, `sort`, `cut`,
 *     `diff`, `bat`…) ; une redirection d'entrée `< .env` ; une copie vers la sortie standard (`cp .env
 *     /dev/stdout`, `copy .env CON`, `dd if=.env`) ; `git show|diff|blame|cat-file|grep` et `git log -p`
 *     sur un `.env` ; `find … -exec cat` ; un `.env` passé par tuyau à un lecteur (`Get-Item .env |
 *     Get-Content`, `find -name .env | xargs cat`) ; un code en ligne (`node -e`, `python -c`, `perl -ne`,
 *     `[IO.File]::ReadAllText`) qui nomme un `.env` ; et les mêmes sous `bash -c`, `powershell -Command`,
 *     `cmd /c`, `$( … )`.
 * Il LAISSE PASSER : `.env.example`, `.env.sample`, `.env.template` (et `.env.local.example`…) ; un nom qui
 * contient « .env » au milieu d'un mot (`.environment.md`, `.envrc`, `dotenv`, `a.env`) ; un dossier nommé
 * `.env` (environnement virtuel : `.env/bin/activate`) ; `git add|check-ignore|ls-files .env`, `ls`, `test`,
 * `rm` ; une recherche DE la chaîne « .env » (`grep -rn "\.env" docs/`) ; et la voie permise, le script
 * `scripts\env-masque.mjs` (valeurs masquées, ou liste des seules clés).
 *
 * 05/12/2026 (campagne du lot p1a) :
 *   · TF-2844 — un NOM cité n'est pas un fichier ouvert : un code en ligne ne vaut faute que si le nom est l'argument d'un appel de
 *     lecture (`nomsLusParCode`), le corps d'un heredoc ou d'un here-string est de la donnée sauf pour un interpréteur ou un fichier
 *     de script (`separerCorps`), et un accent grave ou `$( )` entre apostrophes est du texte (`dansApostrophes`) ;
 *   · TF-2996 — `docker compose config` sans `--quiet`, `--no-interpolate` ni liste de noms rend les valeurs des `.env` : refusé ;
 *   · TF-2990 — la fiche d'accès locale `ACCES-*.local.md` (mots de passe en clair) est gardée comme un `.env` ;
 *   · TF-2861 — le refus cite `scripts\avec-env.mjs`, qui PASSE une clé à un processus sans l'afficher.
 *
 * 18/12/2026 (TF-3266) — un document Markdown qui se déclare secret par son NOM (`SECRETS*.md`, `*-secrets.md`, `*.secrets.md`, voir NOM_SECRETS)
 * est gardé comme un `.env` ; `scripts\env-masque.mjs <fichier>` en rend la structure et masque les valeurs de ses tableaux et de ses blocs de code.
 *
 * 05/12/2026 (campagne du lot p5) :
 *   · TF-3076 — `find <copie> -name ".env*" | xargs ls|wc|rm|stat…` (la vérification que le contrat d'agent prescrit, TF-2619) passe :
 *     `xargs` ne vaut lecteur que si la commande qu'il lance n'est pas de `XARGS_SANS_CONTENU` ; `xargs cat`, `xargs sh -c` restent refusés.
 *
 * 06/12/2026 (campagne, lot f1) :
 *   · TF-3099 (RP-235) — `node scripts\env-session.mjs --executer NOM -- <commande>` passe un jeton d'un `.env` au seul processus lancé sans l'afficher ;
 *     le hook la laisse passer, le refus la cite, et la commande qui suit `--` d'`avec-env.mjs` ou d'`env-session.mjs` se juge à son tour
 *     (`-- cat .env` affichait le fichier entier : le masquage ne couvre que les valeurs passées).
 *
 * 07/12/2026 (campagne n, TF-3127) — le hook juge AUSSI la sortie d'un outil (PostToolUse, `jugerSortie`) : la valeur d'un `.env` du produit
 * qui paraît dans ce que `Read`, `Grep`, `Bash` ou `PowerShell` ont rendu est signalée (clé et fichier, jamais la valeur), quelle que soit la
 * commande ; voir la section « LA SORTIE D'UN OUTIL » plus bas. C'est le seul endroit où le hook LIT un `.env` : en mémoire, jamais affiché.
 *
 * LA VOIE PERMISE. Le message de refus nomme `node scripts\env-masque.mjs <fichier>` (chaque valeur remplacée
 * par `********`) et `--cles` (les seules clés). Le script lit le fichier lui-même : la session ne voit que
 * le masqué. Le banc joue ce remède (TF-1013) : la commande proposée passe le hook, et le script ne rend
 * aucune valeur.
 *
 * NON JUGÉ (déclaré) :
 *   · un fichier lu par un script dont le texte n'est pas dans la commande (`node outil.mjs`, `python x.py`) ;
 *     une commande construite par variable ou encodée (`-EncodedCommand`, `base64 -d | sh`) ; un alias ;
 *   · un `Grep` qui vise un DOSSIER sans `glob` : l'outil descend peut-être dans les fichiers cachés et
 *     rendrait la ligne d'un `.env` rencontré — le hook ne sait pas ce que le dossier contient et ne
 *     refuse pas toute recherche de dossier ;
 *   · un `.env` désigné par une sous-expression dont le lecteur ne porte pas le nom (`Get-Content
 *     (Get-ChildItem -Filter .env*)`) ; `xargs -a .env` ; `source .env` suivi d'un `echo "$CLE"` ; `printenv`,
 *     `env`, `set` (variables déjà chargées, pas un fichier) ;
 *   · les autres porteurs de secrets que `.env*` : `.envrc`, `prod.env`, `secrets.json`, fichiers `.pem` ;
 *   · l'écriture (`Write`, `Edit`) : elle exige une lecture préalable, que ce hook refuse.
 *
 * Usage : node oracles\hook-fichiers-env.mjs      (stdin : JSON du hook PreToolUse)
 * Exit : 0 laisse passer · 2 refuse (motif sur stderr).
 * Jamais de lecture de fichier avant l'outil : le hook décide sur des NOMS, jamais sur un contenu. Après l'outil (PostToolUse, TF-3127), il lit les
 * `.env` du projet en mémoire pour y chercher leurs valeurs dans la sortie ; il rend alors exit 0 et un `additionalContext` qui ne porte aucune valeur.
 */
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync, readdirSync, statSync } from "node:fs";

export const OUTILS = new Set(["Read", "Grep", "Bash", "PowerShell"]);
const ICI = dirname(fileURLToPath(import.meta.url));
/** Le script de masquage, chemin absolu depuis le pilot : atteignable de même depuis un produit. */
export const SCRIPT_MASQUE = resolve(ICI, "..", "scripts", "env-masque.mjs");
/** Le geste qui passe une clé à un processus sans l'afficher (TF-2861), même chemin absolu depuis le pilot. */
export const SCRIPT_AVEC_ENV = resolve(ICI, "..", "scripts", "avec-env.mjs");
/** Le même geste à l'appel court : les variables NOMMÉES d'un `.env` au seul processus lancé (TF-3099, RP-235). */
export const SCRIPT_ENV_SESSION = resolve(ICI, "..", "scripts", "env-session.mjs");

// ---------------------------------------------------------------------------------------------------
// Les noms
// ---------------------------------------------------------------------------------------------------

/** Un nom de fichier `.env`, `.env.xxx` ou `.env*` (jamais `.environment`, `.envrc`, `a.env`). */
const NOM_ENV = /^\.env(?:\.[\w.\-*?[\]]*|[*?][\w.\-*?[\]]*)?$/i;
/** Les modèles sans secret : le dernier composant dit ce que c'est. */
const NOM_MODELE = /\.(?:example|sample|template)$/i;
/** Le même nom retrouvé DANS un texte libre (code en ligne, glob à accolades). */
const NOM_ENV_DANS_TEXTE = /(?<![\w.\-])\.env(?:\.[\w.\-*?]*[\w*?])?(?![\w\-\/\\])/gi;
/**
 * Les fichiers de configuration qui portent des secrets hors `.env` (TF-2971, R-58 du 01/12/2026) : le 30/11/2026,
 * des agents en lecture seule sur le code d'une cible ont affiché les clés de chiffrement d'un `local.settings.json`
 * par une recherche. Familles : `local.settings*.json`, `appsettings*.json`, `web.config` et `web.<env>.config`,
 * `*.publishsettings`. Un modèle (`.example`, `.sample`, `.template` en dernier composant) reste exempt.
 */
const NOM_CONFIG = /^(?:local\.settings[\w.\-*?]*\.json|appsettings[\w.\-*?]*\.json|web(?:\.[\w\-*?]+)?\.config|[\w.\-*?]+\.publishsettings)(?:\.(?:example|sample|template))?$/i;
const NOM_CONFIG_DANS_TEXTE = /(?<![\w.\-])(?:local\.settings[\w.\-*?]*\.json|appsettings[\w.\-*?]*\.json|web(?:\.[\w\-*?]+)?\.config|[\w\-*?][\w.\-*?]*\.publishsettings)(?:\.(?:example|sample|template))?(?![\w\-])/gi;
/**
 * La fiche d'accès LOCALE d'un produit (TF-2990, 05/12/2026) : `docs/projet/ACCES-TEST.local.md`, que
 * `scripts/generer-acces-local.mjs` écrit avec les identifiants ET les mots de passe en clair (TF-2605). Le
 * 01/12/2026, un agent qui y cherchait un compte de démonstration en a affiché 2 mots de passe dans sa transcription.
 * Un modèle (`.example`, `.sample`, `.template` en dernier composant) reste exempt.
 */
const NOM_ACCES = /^acc[eè]s[\w\-*?]*\.local\.md(?:\.(?:example|sample|template))?$/i;
const NOM_ACCES_DANS_TEXTE = /(?<![\w.\-])acc[eè]s[\w\-*?]*\.local\.md(?:\.(?:example|sample|template))?(?![\w\-])/gi;
/**
 * Le DOCUMENT MARKDOWN QUI SE DÉCLARE SECRET (TF-3266, R-58 du 18/12/2026) : la marque est le NOM, comme pour `.env` et `ACCES-*.local.md`,
 * parce que le hook décide sur des noms, jamais sur un contenu. Un nom qui porte le mot `secrets` entre séparateurs (`-`, `_`, `.`) ou en
 * bord de nom : `SECRETS.md`, `SECRETS-ROTATION.md`, `rotation-secrets.md`, `remediation.secrets.md`. Le 17/12/2026, chez un produit, un
 * document de rotation (valeurs avant et après) s'est lu sans garde ; les valeurs sont entrées dans la transcription. Un nom qui contient
 * « secrets » sans séparateur (`insecrets.md`) ou avec une espace ne se juge pas ; un modèle (`.example`, `.sample`, `.template`) reste exempt.
 * Le front matter `secrets: true` n'est PAS une marque : le lire exigerait d'ouvrir le fichier avant l'outil.
 */
const NOM_SECRETS = /^(?:[\w\-.*?]*[\-._*?])?secrets(?:[\-._*?][\w\-.*?]*)?\.md(?:\.(?:example|sample|template))?$/i;
const NOM_SECRETS_DANS_TEXTE = /(?<![\w.\-])(?:[\w\-.*?]*[\-._*?])?secrets(?:[\-._*?][\w\-.*?]*)?\.md(?:\.(?:example|sample|template))?(?![\w\-])/gi;

/**
 * Le nom `.env` que désigne un mot de commande, ou null. Rend { nom, exempt }. Un mot peut porter une
 * option (`--include=.env`, `if=.env`), une référence git (`HEAD:.env`) ou une liste (`a,.env`).
 */
export function nomEnv(mot) {
  for (const brut of String(mot ?? "").split(",")) {
    if (/^\s*--exclude/.test(brut)) continue;                      // `--exclude=.env` : exclusion, pas lecture
    let m = brut.trim().replace(/^(?:--?[\w-]+|[A-Za-z]\w*)=/, "").replace(/^["']|["']$/g, "");
    if (!m || m.startsWith("!")) continue;                          // exclusion d'un glob : `!.env`
    if (/^\\\./.test(m)) continue;                                  // `\.env` : échappement d'expression régulière
    m = m.replace(/^[A-Za-z0-9_.\-\/^~@]+:(?![\\/])/, "");         // `HEAD:.env` (mais pas `C:\…`)
    const base = m.split(/[\\/]/).pop();
    if (NOM_ENV.test(base) || NOM_CONFIG.test(base) || NOM_ACCES.test(base) || NOM_SECRETS.test(base)) return { nom: base, exempt: NOM_MODELE.test(base) };
  }
  return null;
}
const estEnv = (mot) => { const n = nomEnv(mot); return !!n && !n.exempt; };
const premierEnv = (mots) => mots.map(nomEnv).find((n) => n && !n.exempt) || null;

/** Les noms `.env` non exempts qu'un texte libre contient. */
function nomsDansTexte(texte) {
  const trouves = [];
  for (const m of String(texte || "").matchAll(NOM_ENV_DANS_TEXTE)) if (!NOM_MODELE.test(m[0])) trouves.push(m[0]);
  for (const m of String(texte || "").matchAll(NOM_CONFIG_DANS_TEXTE)) if (!NOM_MODELE.test(m[0])) trouves.push(m[0]);
  for (const m of String(texte || "").matchAll(NOM_ACCES_DANS_TEXTE)) if (!NOM_MODELE.test(m[0])) trouves.push(m[0]);
  for (const m of String(texte || "").matchAll(NOM_SECRETS_DANS_TEXTE)) if (!NOM_MODELE.test(m[0])) trouves.push(m[0]);
  return trouves;
}

/**
 * Les appels qui OUVRENT un fichier dans un code en ligne ou un script d'entrée standard (TF-2844, 05/12/2026). Le
 * 23/11/2026, trois commandes qui n'ouvraient aucun fichier d'environnement ont été refusées parce que leur TEXTE citait
 * son nom : un script de remplacement dans des documents Markdown, un heredoc d'écriture de section, `ledger.py retour
 * --resume` dont le texte nommait le fichier. Le nom ne vaut faute que s'il est l'argument d'un de ces appels.
 */
const APPELS_LECTURE = /\b(?:ReadAll(?:Text|Lines|Bytes)|ReadLines|OpenText|OpenRead|StreamReader|readFileSync|readFile|readTextFile|readTextFileSync|createReadStream|file_get_contents|fopen|read_text|read_bytes|readlines?|read|open|Path|File|Paths\.get|dotenv_values|load_dotenv|loadEnvFile|config)\s*\(/gi;

/**
 * Les appels qui LANCENT une commande depuis un code en ligne (`execSync('cat .env')`, `subprocess.run(['cat', '.env'])`, `os.system`).
 * Leurs arguments se jugent autrement qu'un chemin de lecture : un littéral qui est à lui seul un nom de fichier d'environnement vaut
 * faute, un littéral qui est une ligne de commande (avec des espaces) se juge comme une commande ; un texte de prose qui cite le nom
 * ne vaut pas faute (`subprocess.run([... '--resume', 'le hook refuse .env'])`).
 */
const APPELS_LANCEUR = /\b(?:exec|execSync|execFile|execFileSync|spawn|spawnSync|system|popen|run|call|check_output|check_call|Popen|shell_exec|passthru|Invoke-Expression|iex)\s*\(/gi;

/** Le texte entre la parenthèse ouvrante d'index `i` et sa fermante (borné à 400 caractères). */
function argumentsDe(texte, i) {
  let prof = 0;
  for (let k = i; k < texte.length && k < i + 400; k++) {
    if (texte[k] === "(") prof++;
    else if (texte[k] === ")" && --prof === 0) return texte.slice(i + 1, k);
  }
  return texte.slice(i + 1, i + 400);
}

/**
 * Les noms de fichiers à secrets qu'un CODE ouvre : le nom est dans les arguments d'un appel de lecture
 * (`readFileSync('.env')`, `open(".env")`, `Path(".env.local").read_text()`, `[IO.File]::ReadAllText('.env')`), ou dans une
 * variable que l'argument d'un appel reprend (`f = '.env'; open(f)`). Un nom cité dans une chaîne de texte, un
 * `replace`, une liste ou un commentaire n'est pas une lecture.
 */
export function nomsLusParCode(code, profondeur = 0) {
  const texte = String(code || "");
  const trouves = [];
  const appels = [];
  for (const m of texte.matchAll(APPELS_LECTURE)) {
    const args = argumentsDe(texte, m.index + m[0].length - 1);
    appels.push(args);
    trouves.push(...nomsDansTexte(args));
  }
  if (profondeur <= 3) {
    for (const m of texte.matchAll(APPELS_LANCEUR)) {
      const args = argumentsDe(texte, m.index + m[0].length - 1);
      for (const l of args.matchAll(/(["'`])((?:\\.|(?!\1).)*)\1/g)) {
        const n = nomEnv(l[2]);
        if (n && !n.exempt) { trouves.push(n.nom); continue; }
        if (/\s/.test(l[2]) && l[2].length < 400) {
          const sous = fautesCommande(l[2], profondeur + 1);
          if (sous.length) trouves.push(...nomsDansTexte(l[2]), sous[0]);
        }
      }
    }
  }
  if (trouves.length) return trouves;
  for (const m of texte.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)\s*=(?![=>])\s*(["'`])([^"'`\s]+)\2/g)) {
    const n = nomEnv(m[3]);
    if (!n || n.exempt) continue;
    const variable = new RegExp(`(?<![\\w$.])${m[1].replace(/\$/g, "\\$")}(?![\\w$])`);
    if (appels.some((a) => variable.test(a))) trouves.push(n.nom);
  }
  return trouves;
}

/** Pour chaque caractère du texte : 1 s'il est dans une chaîne entre apostrophes (texte littéral, rien ne s'y exécute). */
function dansApostrophes(texte) {
  const drapeaux = new Uint8Array(texte.length);
  let q = null;
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (q === "'") { if (c === "'") q = null; else drapeaux[i] = 1; continue; }
    if (q === '"') { if (c === "\\") i++; else if (c === '"') q = null; continue; }
    if (c === "\\" && (texte[i + 1] === "'" || texte[i + 1] === '"')) { i++; continue; }
    if (c === "'" || c === '"') q = c;
  }
  return drapeaux;
}

const SHELLS = /^(?:bash|sh|zsh|dash|ksh)$/;
const INTERPRETES_DE_CODE = /^(?:node|nodejs|deno|bun|python|python3|py|ruby|perl|php|lua)$/;
const FICHIER_DE_SCRIPT = /\.(?:sh|bash|zsh|mjs|cjs|js|py|rb|pl|php|ps1|cmd|bat)$/i;

/** Ce que reçoit le corps d'un heredoc : "shell", "code", ou null (une donnée : `cat > doc.md`, `git commit -F -`, `ledger.py … <<EOF`). */
function receveurDuCorps(avant) {
  const segment = avant.split(/&&|\|\||[;|(`]/).pop();
  const mots = segment.trim().split(/\s+/).filter(Boolean);
  const i = indiceCommande(mots);
  if (i >= mots.length) return null;
  const cmd = base(mots[i]);
  const reste = mots.slice(i + 1);
  const sansScript = reste.every((a) => /^-/.test(a) && !/^-[a-z]*[ce]/i.test(a) || a === "-");
  if (SHELLS.test(cmd)) return sansScript ? "shell" : null;
  if (INTERPRETES_DE_CODE.test(cmd)) return sansScript ? "code" : null;
  // Un corps écrit dans un fichier de script (`cat > x.sh <<EOF`, `tee x.py`) est du code que la même commande peut jouer ensuite.
  const sortie = /(?:>>?|\btee(?:\s+-a)?)\s*["']?([^\s"'|;&]+)/.exec(avant);
  if (sortie && FICHIER_DE_SCRIPT.test(sortie[1])) return /\.(?:sh|bash|zsh|ps1|cmd|bat)$/i.test(sortie[1]) ? "shell" : "code";
  return null;
}

/**
 * Sépare d'une commande les CORPS de heredoc (`<<'EOF'` … `EOF`) et de here-string PowerShell (`@'` … `'@`). Un corps est de la
 * donnée tant que son receveur n'est pas un interpréteur ou un fichier de script : le texte d'un document, d'un message de
 * commit, d'un rapport n'est pas une commande, et ses lignes ne se jugent pas comme telles (TF-2844). Rend le texte sans les
 * corps et la liste des corps qui sont du code, à juger à part.
 */
export function separerCorps(texte) {
  const lignes = String(texte || "").replace(/@(["'])[ \t]*\r?\n[\s\S]*?\r?\n\1@/g, "@$1$1@").split("\n");
  const sortie = [], codes = [];
  for (let i = 0; i < lignes.length; i++) {
    sortie.push(lignes[i]);
    const m = /(?<!<)<<(-?)[ \t]*(?:(["'])([\w.\-]+)\2|\\?([A-Za-z_][\w.\-]*))/.exec(lignes[i]);
    if (!m) continue;
    const delim = m[3] ?? m[4];
    let fin = -1;
    for (let j = i + 1; j < lignes.length; j++) if (lignes[j].replace(/\r$/, "").trim() === delim) { fin = j; break; }
    if (fin < 0) continue;                                    // pas de délimiteur final : pas un heredoc (`1<<3`)
    const apres = lignes[i].slice(m.index + m[0].length);
    const tuyau = /\|\s*(?:sudo\s+)?(?:\S*[\\/])?(bash|sh|zsh|dash|ksh|node|nodejs|deno|bun|python3?|py|ruby|perl|php|lua)(?:\.exe)?\b/.exec(apres);
    const genre = tuyau ? (SHELLS.test(tuyau[1]) ? "shell" : "code") : receveurDuCorps(lignes[i].slice(0, m.index));
    if (genre) codes.push({ genre, corps: lignes.slice(i + 1, fin).join("\n") });
    i = fin - 1;                                              // la ligne du délimiteur est ajoutée au tour suivant
  }
  return { texte: sortie.join("\n"), codes };
}

// ---------------------------------------------------------------------------------------------------
// La découpe d'une commande : étages, chaînes, mots (guillemets compris)
// ---------------------------------------------------------------------------------------------------

/**
 * Découpe une commande en CHAÎNES (séparées par `&&`, `||`, `;`, saut de ligne, parenthèses) faites d'ÉTAGES
 * (séparés par `|`), chaque étage étant une liste de MOTS. Sensible aux guillemets : `grep -E "(A|B)" f` ne
 * se coupe pas dans ses guillemets. `<` et `>` hors guillemets sont des mots à part. Avec `aplatir`, les
 * parenthèses ne coupent plus : `Get-Content (Join-Path $PWD '.env')` reste UNE commande dont `.env` est un mot.
 */
export function decouper(commande, aplatir = false) {
  const chaines = [];
  let etages = [], mots = [], mot = null, q = null;
  const finMot = () => { if (mot !== null) { mots.push(mot); mot = null; } };
  const finEtage = () => { finMot(); etages.push(mots); mots = []; };
  const finChaine = () => { finEtage(); if (etages.some((e) => e.length)) chaines.push(etages); etages = []; };
  const s = String(commande || "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === q) { q = null; continue; }
      if (q === '"' && c === "\\" && s[i + 1] === '"') { mot += '"'; i++; continue; }
      mot += c; continue;
    }
    if (c === '"' || c === "'") { q = c; if (mot === null) mot = ""; continue; }
    if (/\s/.test(c)) { if (c === "\n") finChaine(); else finMot(); continue; }
    if (c === "&" && s[i + 1] === "&") { finChaine(); i++; continue; }
    if (c === "|" && s[i + 1] === "|") { finChaine(); i++; continue; }
    if (c === "|") { finEtage(); continue; }
    if (aplatir && (c === "(" || c === ")")) { finMot(); continue; }
    if (c === ";" || c === "(" || c === ")" || c === "`") { finChaine(); continue; }
    if (c === "<" || c === ">") {
      finMot();
      let op = c;
      while (s[i + 1] === c || (c === ">" && s[i + 1] === "&")) { op += s[i + 1]; i++; }
      mots.push(op);
      continue;
    }
    mot = (mot ?? "") + c;
  }
  finChaine();
  return chaines;
}

// ---------------------------------------------------------------------------------------------------
// Les commandes
// ---------------------------------------------------------------------------------------------------

/** Les lecteurs : ils affichent le contenu du fichier qu'on leur donne. */
const LECTEURS = new Set([
  "cat", "tac", "type", "gc", "get-content", "head", "tail", "less", "more", "most", "bat", "view",
  "grep", "egrep", "fgrep", "rg", "ag", "ack", "findstr", "select-string", "sls",
  "sed", "awk", "gawk", "mawk", "nl", "xxd", "od", "hexdump", "strings", "base64",
  "sort", "uniq", "cut", "paste", "column", "tee", "diff", "comm", "fc", "jq", "yq",
  "import-csv", "convertfrom-stringdata",
]);
/** Parmi eux, ceux dont le premier mot libre est un MOTIF et non un fichier. */
const FAMILLE_GREP = new Set(["grep", "egrep", "fgrep", "rg", "ag", "ack"]);
const FAMILLE_SLS = new Set(["select-string", "sls"]);
const COPIEURS = new Set(["cp", "copy", "copy-item", "cpi", "xcopy"]);
const SORTIES_STANDARD = /^(?:\/dev\/(?:stdout|stderr|tty|fd\/[12])|\/proc\/self\/fd\/[12]|con:?|\\\\\.\\con)$/i;
/** Les mots qui précèdent la vraie commande. */
const PREFIXES = new Set(["if", "then", "else", "elif", "do", "while", "until", "!", "{", "}", "time", "sudo", "nohup",
  "command", "builtin", "exec", "env", "nice", "call", "&", "&&", "xargs", "stdbuf"]);
const SOUS_GIT_LECTEURS = new Set(["show", "diff", "blame", "annotate", "cat-file", "grep", "difftool", "whatchanged"]);
const GIT_SANS_CONTENU = /^--(?:name-only|name-status|stat|shortstat|numstat|quiet|exit-code|summary|raw)$|^-q$/;
const INTERPRETEURS_EN_LIGNE = new Map([
  ["node", /^(?:-e|--eval|-p|--print)$/], ["nodejs", /^(?:-e|--eval|-p|--print)$/], ["deno", /^(?:eval)$/], ["bun", /^(?:-e|--eval|-p)$/],
  ["python", /^-c$/], ["python3", /^-c$/], ["py", /^-c$/],
  ["perl", /^-[a-zA-Z]*[eE][a-zA-Z]*$/], ["ruby", /^-[a-zA-Z]*e[a-zA-Z]*$/], ["php", /^-r$/], ["lua", /^-e$/],
]);
/**
 * Les options de `docker compose config` qui ne rendent aucune valeur : `--quiet` (valide, n'affiche rien), les listes de noms
 * (`--services`, `--volumes`, `--profiles`, `--images`, `--hash`) et `--no-interpolate` (le compose tel qu'écrit : `${CLE}` reste
 * `${CLE}` et un `env_file` reste son chemin). Mesuré le 05/12/2026 avec Docker Compose v5.1.3 sur un compose d'essai : sans
 * option, les valeurs du `.env` voisin et de l'`env_file` s'écrivent en clair ; avec chacune de ces options, aucune.
 */
const COMPOSE_SANS_VALEUR = /^(?:-q|--quiet|--services|--volumes|--profiles|--images|--hash(?:=.*)?|--no-interpolate|-h|--help)$/;

const base = (m) => String(m).split(/[\\/]/).pop().replace(/\.(?:exe|cmd|bat|ps1)$/i, "").toLowerCase();

/** L'indice de la commande réelle d'un étage : après affectations (`A=1`) et préfixes (`sudo`, `if`…). */
function indiceCommande(mots) {
  let i = 0;
  while (i < mots.length) {
    const m = mots[i];
    if (/^[A-Za-z_]\w*=/.test(m) || PREFIXES.has(m.toLowerCase())) { i++; continue; }
    if (/^\$[\w:]+$/.test(m) && mots[i + 1] === "=") { i += 2; continue; }        // PowerShell : `$x = Get-Content …`
    if (/^-/.test(m) && i > 0 && PREFIXES.has(String(mots[i - 1]).toLowerCase())) { i++; continue; } // `sudo -u x`, `xargs -0`
    break;
  }
  return i;
}

/**
 * Les commandes qu'un `xargs` peut lancer sur des NOMS de fichiers sans en afficher le contenu (TF-3076, 05/12/2026) : lister, compter,
 * supprimer, mesurer, donner les noms. `find <copie> -name ".env*" | xargs ls` est la vérification que le contrat d'agent prescrit
 * (TF-2619) ; le hook la refusait parce que `xargs` comptait comme lecteur quelle que soit la commande qu'il lance. Toute autre commande
 * (lecteur, coque, interpréteur, commande inconnue) garde le refus.
 */
const XARGS_SANS_CONTENU = new Set(["ls", "dir", "rm", "del", "wc", "stat", "basename", "dirname", "realpath", "readlink", "du", "test", "[", "echo", "printf", "chmod", "chown", "touch", "true"]);
/** Les options de `xargs` qui prennent leur valeur dans le mot suivant (`-n 1`, `-I {}`, `-P 4`, `-d '\n'`). */
const XARGS_OPTIONS_A_VALEUR = /^(?:-[nPILsEdla]|--(?:max-args|max-procs|replace|max-lines|max-chars|eof|delimiter|arg-file))$/;

/** Vrai quand les mots qui suivent `xargs` lancent une commande de XARGS_SANS_CONTENU (ou aucune : `xargs` seul répète `echo`). */
function xargsSansContenu(mots) {
  let k = 0;
  while (k < mots.length && /^-/.test(mots[k])) k += XARGS_OPTIONS_A_VALEUR.test(mots[k]) ? 2 : 1;
  if (k >= mots.length) return true;
  return XARGS_SANS_CONTENU.has(base(mots[k]));
}

/** Retire des arguments d'un lecteur le MOTIF de recherche (un mot libre qui n'est pas un fichier). */
function sansMotif(cmd, args) {
  const sortie = [];
  if (FAMILLE_GREP.has(cmd)) {
    let motifPris = args.some((a) => /^(?:-e|--regexp|-f|--file)$/.test(a));  // motif nommé : tout mot libre est un fichier
    for (let k = 0; k < args.length; k++) {
      const a = args[k];
      if (a === "-e" || a === "--regexp") { k++; continue; }                 // la valeur de -e est un motif
      if (a.startsWith("-")) { sortie.push(a); continue; }
      if (!motifPris) { motifPris = true; continue; }                          // premier mot libre : le motif
      sortie.push(a);
    }
    return sortie;
  }
  if (FAMILLE_SLS.has(cmd)) {
    const nomme = args.some((a) => /^-pattern$/i.test(a));
    let motifPris = nomme;
    for (let k = 0; k < args.length; k++) {
      const a = args[k];
      if (/^-pattern$/i.test(a)) { k++; continue; }
      if (/^-(?:path|literalpath|include|exclude|context|encoding)$/i.test(a)) { sortie.push(a, args[k + 1] ?? ""); k++; continue; }
      if (a.startsWith("-")) { sortie.push(a); continue; }
      if (!motifPris) { motifPris = true; continue; }
      sortie.push(a);
    }
    return sortie;
  }
  if (cmd === "findstr") {
    const motifNomme = args.some((a) => /^\/c:/i.test(a));
    let motifPris = motifNomme;
    for (const a of args) {
      if (a.startsWith("/")) { sortie.push(a); continue; }
      if (!motifPris) { motifPris = true; continue; }
      sortie.push(a);
    }
    return sortie;
  }
  return args;
}

/**
 * Juge UNE commande complète (texte d'un outil Bash ou PowerShell). Rend la liste des fautes : phrases courtes
 * qui nomment le geste et le fichier.
 */
export function fautesCommande(commande, profondeur = 0) {
  const fautes = [];
  if (profondeur > 3) return fautes;
  // Les corps de heredoc et de here-string sont de la donnée, sauf ceux qu'un interpréteur ou un fichier de script reçoit (TF-2844).
  const { texte, codes } = separerCorps(commande);
  for (const c of codes) {
    if (c.genre === "shell") fautes.push(...fautesCommande(c.corps, profondeur + 1));
    else { const n = nomsLusParCode(c.corps, profondeur + 1); if (n.length) fautes.push(`un script reçu sur l'entrée standard ouvre \`${n[0]}\``); }
  }
  // Un `.env`, un fichier de configuration à secrets (TF-2971), la fiche d'accès locale (TF-2990) ou un compose (TF-2996)
  // doit apparaître quelque part ; sinon rien à juger (chemin rapide).
  if (!/\.env|local\.settings|appsettings|\.config\b|\.publishsettings|\bcompose\b|acc[eè]s[\w\-]*\.local\.md|secrets/i.test(texte)) return fautes;

  // Les sous-commandes `$( … )` et les accents graves, y compris dans des guillemets doubles. Entre apostrophes, c'est du
  // texte littéral que Bash n'exécute pas (TF-2844 : `ledger.py retour --resume '… `cat .env` …'`).
  const litteral = dansApostrophes(texte);
  for (const m of texte.matchAll(/\$\(([^()]*)\)/g)) if (!litteral[m.index]) fautes.push(...fautesCommande(m[1], profondeur + 1));
  for (const m of texte.matchAll(/`([^`]*)`/g)) if (!litteral[m.index]) fautes.push(...fautesCommande(m[1], profondeur + 1));

  // Une lecture par code (`[IO.File]::ReadAllText('.env')`, `readFileSync('.env')`) dont l'argument est un `.env` ; un nom
  // cité dans un texte ne vaut pas faute (TF-2844).
  const lus = nomsLusParCode(texte, profondeur + 1);
  if (lus.length) fautes.push(`un code de lecture de fichier ouvre \`${lus[0]}\``);

  for (const aplati of [false, true]) for (const etages of decouper(texte, aplati)) {
    for (let e = 0; e < etages.length; e++) {
      const mots = etages[e];
      // Redirection d'entrée : le contenu du fichier est donné en entrée à une commande dont la sortie est lue.
      for (let k = 0; k < mots.length - 1; k++) {
        if (mots[k] === "<" && estEnv(mots[k + 1])) fautes.push(`redirection d'entrée \`< ${mots[k + 1]}\` : le contenu du fichier est lu`);
      }
      // Les redirections ne sont pas des arguments.
      const utiles = [];
      for (let k = 0; k < mots.length; k++) {
        if (/^[<>]/.test(mots[k])) { k++; continue; }
        utiles.push(mots[k]);
      }
      const i = indiceCommande(utiles);
      if (i >= utiles.length) continue;
      const cmd = base(utiles[i]);
      const args = utiles.slice(i + 1);

      // Passe aplatie : seule la lecture d'une sous-expression entre parenthèses se juge ici.
      if (aplati) {
        const envA = LECTEURS.has(cmd) ? premierEnv(sansMotif(cmd, args)) : null;
        if (envA) fautes.push(`\`${cmd}\` lit et affiche \`${envA.nom}\``);
        continue;
      }

      // Les coques et interpréteurs avec script en ligne : le script se juge à son tour.
      if (/^(?:bash|sh|zsh|dash|ksh)$/.test(cmd)) {
        const k = args.findIndex((a) => /^-[a-z]*c[a-z]*$/.test(a));
        if (k >= 0 && args[k + 1] !== undefined) fautes.push(...fautesCommande(args[k + 1], profondeur + 1));
      } else if (/^(?:powershell|pwsh)$/.test(cmd)) {
        const k = args.findIndex((a) => /^-(?:command|c|cmd)$/i.test(a));
        if (k >= 0) fautes.push(...fautesCommande(args.slice(k + 1).join(" "), profondeur + 1));
      } else if (cmd === "cmd") {
        const k = args.findIndex((a) => /^\/[ck]$/i.test(a));
        if (k >= 0) fautes.push(...fautesCommande(args.slice(k + 1).join(" "), profondeur + 1));
      } else if (INTERPRETEURS_EN_LIGNE.has(cmd)) {
        if (args.some((a) => INTERPRETEURS_EN_LIGNE.get(cmd).test(a))) {
          // Le code ne vaut faute que s'il OUVRE le fichier (TF-2844) ; un fichier d'environnement donné en argument à
          // l'interpréteur (`perl -ne 'print' .env`) reste une lecture.
          const n = nomsLusParCode(args.join(" "), profondeur + 1);
          const f = premierEnv(args);
          if (n.length) fautes.push(`\`${cmd}\` avec code en ligne qui ouvre \`${n[0]}\``);
          else if (f) fautes.push(`\`${cmd}\` avec code en ligne et \`${f.nom}\` en argument`);
        }
      }

      // Un geste qui PASSE une clé à une commande (`avec-env.mjs <fichier> -- cmd`, `env-session.mjs --executer NOM -- cmd`, TF-3099) : la
      // commande qui suit `--` se juge à son tour. Le masquage ne couvre que les valeurs passées : `-- cat .env` rendrait le reste du fichier.
      if (INTERPRETES_DE_CODE.test(cmd)) {
        const s = args.findIndex((a) => /^(?:avec-env|env-session)\.mjs$/.test(base(a)));
        const sep = s >= 0 ? args.indexOf("--", s + 1) : -1;
        if (sep >= 0) fautes.push(...fautesCommande(args.slice(sep + 1).map((a) => (/[\s"'`$;&|<>()]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a)).join(" "), profondeur + 1));
      }

      // `docker compose config` rend le compose RÉSOLU : les valeurs des `.env` qu'il charge, et celles des `env_file`, s'y écrivent
      // en clair (TF-2996 : un mot de passe réel d'une boîte d'envoi est entré dans une transcription le 01/12/2026).
      if (cmd === "docker" || cmd === "docker-compose") {
        const reste = cmd === "docker" ? (args.indexOf("compose") >= 0 ? args.slice(args.indexOf("compose") + 1) : null) : args;
        if (reste) {
          let sous = null, k = 0;
          for (; k < reste.length; k++) {
            if (/^(?:-f|--file|-p|--project-name|--profile|--env-file|--project-directory|--parallel|--ansi|--progress|--context|-H|--host|-c|--config)$/.test(reste[k])) { k++; continue; }
            if (reste[k].startsWith("-")) continue;
            sous = reste[k]; break;
          }
          if ((sous === "config" || sous === "convert") && !reste.slice(k + 1).some((a) => COMPOSE_SANS_VALEUR.test(a)))
            fautes.push(`\`docker compose ${sous}\` sans \`--quiet\` ni \`--no-interpolate\` affiche en clair les valeurs des fichiers d'environnement que le compose charge`);
        }
      }

      const cibles = LECTEURS.has(cmd) ? sansMotif(cmd, args) : args;
      const env = premierEnv(cibles);
      if (!env) continue;

      if (LECTEURS.has(cmd)) {
        fautes.push(`\`${cmd}\` lit et affiche \`${env.nom}\``);
      } else if (COPIEURS.has(cmd) && args.some((a) => SORTIES_STANDARD.test(a))) {
        fautes.push(`\`${cmd}\` copie \`${env.nom}\` vers la sortie standard`);
      } else if (cmd === "dd" && !args.some((a) => /^of=/.test(a) && !SORTIES_STANDARD.test(a.slice(3)))) {
        fautes.push(`\`dd\` sans fichier de sortie rend \`${env.nom}\` sur la sortie standard`);
      } else if (cmd === "git") {
        let k = 0;
        while (k < args.length && args[k].startsWith("-")) k += /^(?:-C|-c|--git-dir|--work-tree|--namespace|--exec-path)$/.test(args[k]) ? 2 : 1;
        const sous = args[k];
        const reste = args.slice(k + 1);
        const montre = SOUS_GIT_LECTEURS.has(sous) || (sous === "log" && reste.some((a) => /^(?:-p|--patch|-u|--cc|--textconv)$/.test(a)));
        if (montre && !reste.some((a) => GIT_SANS_CONTENU.test(a))) fautes.push(`\`git ${sous}\` affiche le contenu de \`${env.nom}\``);
      } else if (cmd === "find" && args.some((a) => /^-(?:exec|execdir|ok|okdir)$/.test(a))) {
        const k = args.findIndex((a) => /^-(?:exec|execdir|ok|okdir)$/.test(a));
        if (LECTEURS.has(base(args[k + 1] ?? ""))) fautes.push(`\`find … -exec ${args[k + 1]}\` lit \`${env.nom}\``);
      }
    }

    // Un `.env` produit par un étage et passé par tuyau à un lecteur qui lit les fichiers qu'on lui envoie.
    const PRODUCTEURS = new Set(["get-item", "gi", "get-childitem", "gci", "ls", "dir", "resolve-path", "rvpa", "find", "fd", "echo", "write-output", "printf"]);
    const CONSOMMATEURS = new Set(["get-content", "gc", "cat", "type", "select-string", "sls", "xargs"]);
    for (let e = 0; e < etages.length - 1 && !aplati; e++) {
      const m = etages[e].filter((x) => !/^[<>]/.test(x));
      const i = indiceCommande(m);
      if (i >= m.length || !PRODUCTEURS.has(base(m[i]))) continue;
      const env = premierEnv(m.slice(i + 1));
      if (!env) continue;
      const lecteur = etages.slice(e + 1).flat().find((x, k, tous) => CONSOMMATEURS.has(base(x)) && !(base(x) === "xargs" && xargsSansContenu(tous.slice(k + 1))));
      if (lecteur) fautes.push(`\`${env.nom}\` passé par tuyau à \`${lecteur}\``);
    }
  }
  return [...new Set(fautes)];
}

// ---------------------------------------------------------------------------------------------------
// Le jugement d'un appel d'outil
// ---------------------------------------------------------------------------------------------------

/** Juge l'entrée d'un hook PreToolUse. */
export function juger(entree) {
  const outil = entree?.tool_name;
  if (!OUTILS.has(outil)) return { decision: "laisse" };
  const e = entree?.tool_input || {};
  let fautes = [];
  if (outil === "Read") {
    const n = typeof e.file_path === "string" ? nomEnv(e.file_path) : null;
    if (n && !n.exempt) fautes.push(`\`Read\` de \`${n.nom}\``);
  } else if (outil === "Grep") {
    const n = typeof e.path === "string" ? nomEnv(e.path) : null;
    if (n && !n.exempt) fautes.push(`\`Grep\` sur \`${n.nom}\``);
    if (typeof e.glob === "string") {
      const g = nomsDansTexte(e.glob.replace(/(^|[,{ ])!\S*/g, "$1"));
      if (g.length) fautes.push(`\`Grep\` dont le filtre \`${e.glob}\` désigne \`${g[0]}\``);
    }
  } else {
    const commande = e.command;
    if (typeof commande === "string") fautes = fautesCommande(commande);
  }
  if (!fautes.length) return { decision: "laisse" };
  const compose = fautes.some((f) => /^`docker compose /.test(f));
  return {
    decision: "refuse",
    motif: `LECTURE DE .env REFUSÉE (D-106 (b)) — ${fautes.join(" ; ")}. Les .env ne transitent jamais : le 21/10/2026, une clé d'un `
      + "`.env` a été affichée en clair dans une session, et tout ce qu'un outil affiche entre dans la transcription. "
      + `Voie permise : \`node ${SCRIPT_MASQUE} <fichier>\` (chaque valeur remplacée par ********) ou \`node ${SCRIPT_MASQUE} <fichier> --cles\` `
      + "(la liste des seules clés). "
      // D-303 (a) du 24/12/2026 : la seule voie de lecture en clair, bornée à la liste fermée du pilot. La garde ne change pas : elle la nomme.
      + `Pour la VALEUR d'une clé sans secret par nature (un chemin, un port, un mode), liste fermée \`references/CLES-ENV-LISIBLES.json\` du pilot `
      + `(D-303 (a) du 24/12/2026) : \`node ${SCRIPT_MASQUE} <fichier> --valeur <CLE>\` ; toute autre clé y est refusée. `
      + "Les modèles `.env.example`, `.env.sample` et `.env.template` se lisent librement. "
      + "Les fichiers de configuration à secrets (`local.settings*.json`, `appsettings*.json`, `web.config`, `*.publishsettings`) "
      + "sont gardés de même (TF-2971) : le même script masque leurs valeurs JSON et XML. "
      + "La fiche d'accès locale d'un produit (`ACCES-*.local.md`, TF-2990) l'est aussi : le même script en rend les comptes et les rôles, "
      + "les mots de passe masqués. "
      + "Un document Markdown qui se déclare secret par son nom (`SECRETS*.md`, `*-secrets.md`, `*.secrets.md`, TF-3266) l'est aussi : le même script rend sa structure, "
      + "les valeurs de ses tableaux, de ses blocs de code et de ses couples clé-valeur masquées ; pour qu'un document de valeurs soit gardé, nomme-le ainsi. "
      + (compose ? "Pour un compose : `docker compose config --quiet` valide sans rien afficher, `docker compose config --no-interpolate` rend le fichier tel qu'écrit (TF-2996). " : "")
      + `Pour PASSER une clé à un processus sans l'afficher (banc, corpus d'évaluation, essai réel, TF-2861) : \`node ${SCRIPT_AVEC_ENV} <fichier> [--cles A,B] -- <commande>\` `
      + "met la valeur dans l'environnement du processus, et masque dans sa sortie toute valeur qu'il rendrait ; pour un compte d'une fiche d'accès locale, "
      + `\`node ${SCRIPT_AVEC_ENV} --fiche-acces <fiche> --compte <identifiant> -- <commande>\` pose ACCES_IDENTIFIANT et ACCES_MOT_DE_PASSE. `
      + `Pour une ou deux variables NOMMÉES du \`.env\` du dossier courant (un jeton de compte) : \`node ${SCRIPT_ENV_SESSION} --executer NOM[,NOM] [--depuis <fichier>] -- <commande>\` `
      + "(TF-3099) ne passe que ces variables au seul processus lancé et en masque la valeur dans sa sortie ; la commande qui suit `--` se juge comme toute autre.",
  };
}

// ---------------------------------------------------------------------------------------------------
// TF-3127 (07/12/2026) — LA SORTIE D'UN OUTIL (PostToolUse) : une valeur d'un `.env` du produit qui y paraît est signalée
// ---------------------------------------------------------------------------------------------------
// LE FAIT. Un script maison qui lisait `.env` a imprimé un mot de passe rangé en commentaire : le refus d'avant l'outil (PreToolUse) ne
// voit que des NOMS dans la commande, jamais ce qu'un script écrit à l'écran. Après l'outil, le hook LIT les `.env` du produit en mémoire,
// cherche chaque valeur dans la sortie et SIGNALE (contexte de la session, exit 0 : l'outil a déjà tourné) la clé et le fichier,
// JAMAIS la valeur, ni sa longueur, ni un fragment. Quelle que soit la commande : la valeur est cherchée dans tout ce que l'outil rend.
//
// NON JUGÉ (dit) : une valeur de moins de 8 caractères ; une valeur courte sans nom de secret (`NODE_ENV=production`, `PORT=3000`, un URL
// sans identifiants) ; une valeur sur plusieurs lignes (certificat) ; un commentaire libre qui n'est pas une affectation `# CLE=valeur` ;
// une valeur réécrite par la commande (encodée, tronquée, coupée en deux) ; un `.env` hors du dossier du projet et de ses sous-dossiers directs.
export const OUTILS_SORTIE = new Set(["Read", "Grep", "Bash", "PowerShell"]);
const CLE_SECRETE = /KEY|SECRET|TOKEN|PASS|PWD|CREDENTIAL|PRIVATE|AUTH|SALT|DSN|CERT|SIGN/i;
const VALEUR_VIDE_DE_SENS = /^(?:\*+|<.*>|x{3,}|\.{3}|change-?me|todo|true|false|null|undefined|your[-_].*)$/i;
const DOSSIERS_IGNORES = new Set(["node_modules", ".git", ".venv", "venv", "dist", "build", "__pycache__", ".next", "target", "coverage"]);
const AFFECTATION_ENV = /^\s*(#\s*)?(?:export\s+)?([A-Za-z_][A-Za-z0-9_.\-]*)\s*=(.*)$/;

/** Une valeur vaut-elle d'être cherchée dans une sortie ? Pur. */
export function valeurSecrete(cle, valeur) {
  if (valeur.length < 8 || VALEUR_VIDE_DE_SENS.test(valeur)) return false;
  if (CLE_SECRETE.test(cle)) return true;
  if (/\/\/[^\/\s:@]+:[^\/\s@]+@/.test(valeur)) return true;                  // un URL à identifiants
  if (valeur.includes("://") || /\s/.test(valeur)) return false;
  return valeur.length >= 20 && [/[a-z]/, /[A-Z]/, /[0-9]/].filter((re) => re.test(valeur)).length >= 2;
}

/** Les affectations d'un contenu de `.env` retenues : [{ cle, valeur, commentee }]. Pur : rien n'est lu ici. */
export function valeursDeEnv(contenu) {
  const trouvees = [];
  for (const ligne of String(contenu).replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const a = AFFECTATION_ENV.exec(ligne);
    if (!a) continue;
    let v = a[3].trim();
    const guillemet = /^(["'])(.*)\1/.exec(v);
    v = guillemet ? guillemet[2] : v.replace(/\s+#.*$/, "").trim();
    if (valeurSecrete(a[2], v)) trouvees.push({ cle: a[2], valeur: v, commentee: !!a[1] });
  }
  return trouvees;
}

/** Les fichiers `.env` non exempts du dossier du projet et de ses sous-dossiers directs (au plus 40). */
export function fichiersEnvDuProjet(dossiers) {
  const fichiers = [];
  const vus = new Set();
  const lister = (dir) => {
    let noms = [];
    try { noms = readdirSync(dir, { withFileTypes: true }); } catch { return []; }
    return noms;
  };
  for (const racine of dossiers.filter(Boolean).map((d) => resolve(d))) {
    for (const e of lister(racine)) {
      const sous = e.isDirectory() && !DOSSIERS_IGNORES.has(e.name) && !e.name.startsWith(".") ? join(racine, e.name) : null;
      const candidats = [];
      if (e.isFile()) candidats.push([racine, e.name]);
      if (sous) for (const f of lister(sous)) if (f.isFile()) candidats.push([sous, f.name]);
      for (const [dir, nom] of candidats) {
        const n = nomEnv(nom);
        if (!n || n.exempt || !NOM_ENV.test(nom)) continue;
        const chemin = join(dir, nom);
        if (vus.has(chemin.toLowerCase())) continue;
        vus.add(chemin.toLowerCase());
        fichiers.push({ chemin, affiche: relative(racine, chemin).split("\\").join("/") });
        if (fichiers.length >= 40) return fichiers;
      }
    }
  }
  return fichiers;
}

/** Toutes les chaînes d'une réponse d'outil (chaîne, tableau ou objet de profondeur quelconque), jointes par des sauts de ligne. */
export function texteDeReponse(reponse) {
  const morceaux = [];
  const parcourir = (x, profondeur) => {
    if (profondeur > 8 || x == null) return;
    if (typeof x === "string") morceaux.push(x);
    else if (Array.isArray(x)) x.forEach((y) => parcourir(y, profondeur + 1));
    else if (typeof x === "object") Object.values(x).forEach((y) => parcourir(y, profondeur + 1));
  };
  parcourir(reponse, 0);
  return morceaux.join("\n");
}

/**
 * Juge la sortie d'un outil (entrée d'un hook PostToolUse) contre les `.env` du projet. Rend { decision: "laisse" } ou
 * { decision: "signale", cles: [{ cle, fichier, commentee }], message } ; le message ne porte JAMAIS une valeur.
 * `dossiers` : où chercher les `.env` (par défaut le dossier du projet de la session et le répertoire de l'appel).
 */
export function jugerSortie(entree, dossiers = [process.env.CLAUDE_PROJECT_DIR, entree?.cwd]) {
  const outil = entree?.tool_name;
  if (!OUTILS_SORTIE.has(outil)) return { decision: "laisse" };
  const texte = texteDeReponse(entree?.tool_response);
  if (texte.length < 8) return { decision: "laisse" };
  const cles = [];
  for (const f of fichiersEnvDuProjet(dossiers)) {
    let contenu;
    try { if (statSync(f.chemin).size > 256 * 1024) continue; contenu = readFileSync(f.chemin, "utf8"); } catch { continue; }
    for (const v of valeursDeEnv(contenu)) {
      if (texte.includes(v.valeur) && !cles.some((c) => c.cle === v.cle && c.fichier === f.affiche)) cles.push({ cle: v.cle, fichier: f.affiche, commentee: v.commentee });
    }
  }
  if (!cles.length) return { decision: "laisse" };
  const liste = cles.slice(0, 5).map((c) => `\`${c.cle}\` de \`${c.fichier}\`${c.commentee ? " (clé rangée en commentaire)" : ""}`).join(", ") + (cles.length > 5 ? `, et ${cles.length - 5} autre(s)` : "");
  return {
    decision: "signale", cles,
    message: `VALEUR DE .env DANS LA SORTIE DE \`${outil}\` (TF-3127) — la sortie qui vient de s'afficher contient la valeur de ${liste}. Elle est entrée dans la transcription de la session, en clair : `
      + "ne la répète dans aucun message, fichier ni commande, et traite-la comme exposée (la rotation d'un secret réel revient au porteur). "
      + `Pour lire ou passer une clé sans la montrer : \`node ${SCRIPT_MASQUE} <fichier> --cle <NOM>\`, \`node ${SCRIPT_AVEC_ENV} <fichier> --cles NOM -- <commande>\` ou \`node ${SCRIPT_ENV_SESSION} --executer NOM -- <commande>\`. `
      + "La commande qui a imprimé la valeur est à corriger (elle lit le `.env` et l'écrit à l'écran).",
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let brut = "";
  try { brut = readFileSync(0, "utf8"); } catch { /* pas de stdin */ }
  let entree = {};
  try { entree = JSON.parse(brut || "{}"); } catch { /* entrée illisible : pas un appel d'outil */ }
  if (entree?.hook_event_name === "PostToolUse") {
    // TF-3127 : après l'outil, on signale (contexte de la session), on ne refuse jamais ; une panne du juge se tait.
    try {
      const s = jugerSortie(entree);
      if (s.decision === "signale") process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: s.message } }) + "\n");
    } catch { /* une panne du juge ne gêne jamais la session */ }
    process.exit(0);
  }
  let v = { decision: "laisse" };
  try { v = juger(entree); } catch { /* une panne du juge ne bloque jamais un outil */ }
  if (v.decision === "refuse") { process.stderr.write(v.motif + "\n"); process.exit(2); }
  process.exit(0);
}
