#!/usr/bin/env node
/**
 * oracle-pieges-windows.mjs — LES TROIS PIÈGES DU POSTE WINDOWS D'UN SCRIPT DE DÉPLOIEMENT (TF-3101, RP-237).
 *
 * LE FAIT. Le 06/12/2026, un produit a repris trois fois, dans une même session, un script de déploiement : le CLI `railway`
 * (un raccourci `railway.cmd` quand npm l'installe) lancé sans coque, un `.ps1` écrit sans BOM, un `tar` qui prend `C:\…` pour
 * un hôte distant. Chacun est mesuré (ETAPE-MEP.md §4 ter, gabarits\docs-projet\COMMANDES.md) et chacun revenait : le piège
 * était écrit en prose, aucun contrôle ne le refusait (TF-3101, récidive de 7 sujets : TF-1495, TF-1586, TF-1782, TF-1880,
 * TF-1899, TF-1927, TF-1930). Ce contrôle est la barrière exécutable : il lit les scripts d'un dossier et refuse ceux qui
 * portent l'un des trois.
 *
 * RÈGLES (chacune a sa fixture rouge et sa fixture verte, `--self-test`) :
 *   W1  un CLI installé par npm (railway, npm, npx, pnpm, yarn, wrangler, vercel…) ou un `.cmd`/`.bat` lancé par `execFile*`,
 *       `spawn*`, `execa` (JS) ou `subprocess.*` (Python) SANS coque : ENOENT pour `railway`, EINVAL pour `railway.cmd` (Node
 *       refuse un `.cmd` sans coque). Remède : `{ shell: process.platform === "win32" }` (arguments fixes, jamais une saisie).
 *   W2  un `.ps1` écrit sans BOM : PowerShell 5.1 le lit en ANSI (« café » sort « cafÃ© »). Deux formes : un script qui ÉCRIT un
 *       `.ps1` sans `\uFEFF` ni `utf-8-sig` (W2a), et un `.ps1` versionné dont le code (hors commentaires) porte un octet hors ASCII sans BOM (W2b).
 *       Remède : écrire `"\uFEFF" + texte` (Python : `encoding="utf-8-sig"`).
 *   W3  `tar` : un `tar` suivi d'un chemin `C:\…` ou `C:/…` sans `--force-local` (le tar de Git, GNU, lit `C:` comme un hôte : « Cannot
 *       connect to C: », W3a), ou un `tar` NU lancé par `execFile*`/`spawn*` dans un fichier qui ne nomme ni `System32`,
 *       ni `SystemRoot`, ni `tar.exe`, ni `--force-local` (selon le PATH, c'est celui de Git, W3b). Remède : nommer
 *       `join(process.env.SystemRoot, "System32", "tar.exe")` (bsdtar lit `C:/…` ; il refuse `--force-local`), ou garder le tar
 *       de Git avec `--force-local` et des barres obliques dans les deux chemins. W3 ne vise qu'un `tar` qui NOMME une archive (`-f`,
 *       `-xzf`, `--file`) : un `tar -x` qui lit l'entrée standard, ou une archive en chemin relatif, n'a pas d'hôte à confondre.
 *
 * MESURÉ LE 06/12/2026 sur 8 dépôts du parc (1 130 scripts lus) : 4 constats, tous vrais et hors du périmètre de ce lot (2 `spawn('npx')`
 * sans coque, 2 `.ps1` à chaînes accentuées sans BOM, chez forge-agents) ; trois faux positifs vus au premier essai (appel cité dans un
 * commentaire, `tar -x` sur entrée standard, archive relative) sont devenus des cas verts. L'oracle ne se juge pas lui-même.
 *
 * EXEMPTION. Un commentaire `piege-windows-ok : <motif>` sur la ligne de l'appel (ou la précédente) l'écarte ; l'exemption est
 * COMPTÉE et NOMMÉE au rapport, jamais silencieuse.
 *
 * NON JUGÉ (déclaré) : un CLI ou un chemin donné par une variable (`execFileSync(CLI, …)`) ; un CLI npm hors de la liste de
 * `CLI_NPM` (la liste est un référentiel qui se complète, pas une preuve d'exhaustivité) ; un `.ps1` écrit par redirection de shell
 * (`cat > x.ps1`) ou par PowerShell 7 ; un BOM cherché dans le fichier entier, non suivi jusqu'au contenu écrit ; les arguments d'un
 * appel sur plusieurs niveaux de parenthèses au-delà de 4 000 caractères ; ce que fait réellement le poste (voir `--rejouer`).
 *
 * Usage :
 *   node oracles\oracle-pieges-windows.mjs <dossier ou fichier>... [--json]     juge les scripts (.mjs .js .cjs .ts .py .sh .ps1 .cmd .bat)
 *   node oracles\oracle-pieges-windows.mjs --rejouer                            mesure sur CE poste les trois prémisses (Windows seulement)
 *   node oracles\oracle-pieges-windows.mjs --self-test
 * Dossiers ignorés : node_modules, .git, .venv, dist, build, output, old, coverage. Exit : 0 PASS · 1 FAIL · 2 illisible/SKIP · 3 prémisse non vérifiée (--rejouer).
 */
import { readFileSync, readdirSync, statSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, extname, basename, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";

export const VERSION = "1.0.0";
const SOI = resolve(fileURLToPath(import.meta.url));
const IGNORES = new Set(["node_modules", ".git", ".venv", "venv", "dist", "build", "output", "old", "__pycache__", "coverage"]);
const EXT_JS = new Set([".mjs", ".js", ".cjs", ".ts", ".mts", ".cts"]);
const EXT_SOURCES = new Set([...EXT_JS, ".py", ".sh", ".bash", ".ps1", ".psm1", ".cmd", ".bat"]);

/** Les CLI que npm installe sous Windows en raccourci `.cmd` : un référentiel qui se complète. */
export const CLI_NPM = new Set(["railway", "npm", "npx", "pnpm", "yarn", "corepack", "vercel", "wrangler", "netlify", "firebase"]);

export const NON_JUGE = [
  "un CLI ou un chemin donné par une variable (execFileSync(CLI, …)) : le littéral n'est pas lisible",
  "un CLI npm hors de CLI_NPM (la liste se complète, elle ne prouve pas l'exhaustivité)",
  "un .ps1 écrit par redirection de shell ou par PowerShell 7 ; le BOM est cherché dans le fichier entier, non suivi jusqu'au contenu écrit",
  "des arguments d'appel au-delà de 4 000 caractères, ou un tar dont les chemins viennent de variables (W3b le dit sans le prouver)",
  "ce que fait réellement le poste : `--rejouer` le mesure, ce contrôle ne lit que du texte",
];

// ---------------------------------------------------------------------------------------------------
// Lecture d'un appel
// ---------------------------------------------------------------------------------------------------

/** Le texte entre la parenthèse ouvrante (à `ouvrante`) et sa fermante, en respectant les chaînes. */
export function argumentsDe(texte, ouvrante) {
  let prof = 0, quote = null;
  const fin = Math.min(texte.length, ouvrante + 4000);
  for (let i = ouvrante; i < fin; i++) {
    const c = texte[i];
    if (quote) { if (c === "\\") { i++; continue; } if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'" || c === "`") { quote = c; continue; }
    if (c === "(" || c === "[" || c === "{") prof++;
    else if (c === ")" || c === "]" || c === "}") { prof--; if (prof === 0) return texte.slice(ouvrante + 1, i); }
  }
  return texte.slice(ouvrante + 1, fin);
}

/** Le premier argument de plus haut niveau (jusqu'à la première virgule hors parenthèses et chaînes). */
export function premierArgument(args) {
  let prof = 0, quote = null;
  for (let i = 0; i < args.length; i++) {
    const c = args[i];
    if (quote) { if (c === "\\") { i++; continue; } if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'" || c === "`") { quote = c; continue; }
    if (c === "(" || c === "[" || c === "{") prof++;
    else if (c === ")" || c === "]" || c === "}") { prof--; if (prof < 0) return args.slice(0, i); }
    else if (c === "," && prof === 0) return args.slice(0, i);
  }
  return args;
}

/** Le littéral qui ouvre un texte d'arguments (JS : `"railway"` ; Python : `["railway", …`), ou null. */
export function litteralInitial(args) {
  const m = /^\s*(?:\[\s*)?(["'`])((?:\\.|(?!\1)[^\\])*)\1/.exec(args);
  return m ? m[2] : null;
}

const ligneDe = (texte, index) => texte.slice(0, index).split("\n").length;
const NU = (s) => basename(String(s).replace(/\\/g, "/")).toLowerCase();

/** Vrai si la ligne de l'appel ou la précédente porte l'exemption. */
function exempte(lignes, numero) {
  const re = /piege-windows-ok\s*:?\s*(.*)/;
  for (const n of [numero, numero - 1]) { const m = re.exec(lignes[n - 1] || ""); if (m) return m[1].trim() || "(sans motif)"; }
  return null;
}

const APPELS_JS = /\b(execFileSync|execFile|spawnSync|spawn|execaSync|execa)\s*\(/g;
const APPELS_PY = /\bsubprocess\.(run|call|check_call|check_output|Popen)\s*\(/g;
const ECRITURES_JS = /\b(writeFileSync|writeFile|appendFileSync|appendFile)\s*\(/g;
const MARQUE_BOM = /\\u\{?feff|\\xef\\xbb\\xbf|0xfeff|utf-?8-?sig|utf8bom|\bbom\b/i;
const LECTEUR_TAR_DE_GIT = /System32|SystemRoot|windir|tar\.exe|--force-local/i;
/** Un indicateur de tar qui nomme une archive : `-f`, `-xzf`, `-cf`, `--file`. */
const NOMME_ARCHIVE = /(?:^|[\s"'`,[])-[A-Za-z]*f[A-Za-z]*(?=[\s"'`,\]=]|$)|--file\b/;

/** L'archive nommée par `-f` est-elle un chemin RELATIF écrit (« a.tgz », join("..", "a.tar")) ? Le remède des bancs du parc : sans lecteur `C:`, tar n'a pas d'hôte à confondre. */
function archiveRelative(args) {
  const mf = NOMME_ARCHIVE.exec(args);
  if (!mf) return false;
  const suite = args.slice(mf.index + mf[0].length).replace(/^["'`]?\s*,\s*/, "");
  const arg = premierArgument(suite).trim();
  return /^(["'`])(?![A-Za-z]:|[\\/])[^"'`$]*\1$/.test(arg) || /^join\(\s*(["'`])\.\.?\1/.test(arg);
}

/** L'index est-il dans un commentaire de ligne (`//`, `*`, `/*` ; Python : `#`) ? */
function enCommentaire(texte, index, python) {
  const debut = texte.lastIndexOf("\n", index - 1) + 1;
  const avant = texte.slice(debut, index);
  return python ? /(^|\s)#/.test(avant) : /^\s*(?:\*|\/\*)|(^|\s)\/\//.test(avant);
}

/** Juge un texte de source : rend les constats { regle, ou (ligne), message, exemption? }. Pur : aucune lecture. */
export function jugerTexte(texte, nomFichier) {
  const ext = extname(nomFichier).toLowerCase();
  const lignes = texte.split("\n");
  const constats = [];
  const dire = (regle, index, message) => {
    const l = ligneDe(texte, index);
    const ex = exempte(lignes, l);
    constats.push({ regle, ligne: l, message, ...(ex ? { exemption: ex } : {}) });
  };

  const estJs = EXT_JS.has(ext), estPy = ext === ".py";
  if (estJs || estPy) {
    const motif = estJs ? APPELS_JS : APPELS_PY;
    motif.lastIndex = 0;
    let m;
    while ((m = motif.exec(texte))) {
      if (enCommentaire(texte, m.index, estPy)) continue;   // un appel cité dans un commentaire n'est pas joué (mesuré sur le parc : oracle-serveur-de-banc.mjs)
      const args = argumentsDe(texte, m.index + m[0].length - 1);
      const lit = litteralInitial(args);
      if (lit === null) continue;
      const nu = NU(lit);
      const sansExe = nu.replace(/\.exe$/, "");
      const avecCoque = estJs ? /\bshell\s*:\s*(?!false\b)\S/.test(args) : /\bshell\s*=\s*True\b/.test(args);
      // W1 : un CLI npm ou un .cmd/.bat sans coque
      if (!avecCoque && (CLI_NPM.has(nu) || /\.(cmd|bat)$/.test(nu))) {
        dire("W1", m.index, `\`${m[1]}("${lit}")\` sans coque : sous Windows, ${/\.(cmd|bat)$/.test(nu) ? "un `.cmd` sans coque rend EINVAL (Node le refuse)" : "le CLI est un raccourci `.cmd` que Node ne trouve pas sans coque (ENOENT)"}. Remède : ${estJs ? "`{ shell: process.platform === \"win32\" }` en dernier argument" : "`shell=True` (arguments fixes)"}, arguments fixes, jamais une saisie`);
      }
      // W3a (appel) : tar d'un chemin C: sans --force-local ; W3b : tar nu dans un fichier qui ne nomme pas celui du système
      // Seul un tar qui NOMME une archive (`-f`, `-xzf`, `--file`) est exposé : `tar -x -C <dossier>` qui lit son entrée standard n'a pas d'hôte à confondre (mesuré sur le parc : porte-ledger-pilot-publie.mjs).
      if (sansExe === "tar" && lit === "tar" && NOMME_ARCHIVE.test(args)) {
        if (/[A-Za-z]:[\\/]/.test(args) && !/--force-local/.test(args)) {
          dire("W3a", m.index, `\`tar\` nu avec un chemin \`C:\\…\` sans \`--force-local\` : le tar de Git lit \`C:\` comme un hôte distant (« Cannot connect to C: »). Remède : \`%SystemRoot%\\System32\\tar.exe\`, ou \`--force-local\` et des barres obliques`);
        } else if (!LECTEUR_TAR_DE_GIT.test(texte) && !archiveRelative(args)) {
          dire("W3b", m.index, "`tar` nu : selon le PATH c'est le tar de Git, qui lit `C:\\…` comme un hôte distant. Remède : nommer `join(process.env.SystemRoot, \"System32\", \"tar.exe\")` (bsdtar lit `C:/…`) quand la plateforme est Windows");
        }
      }
    }
  }

  // W2a : un script qui écrit un .ps1 sans BOM
  if (estJs) {
    ECRITURES_JS.lastIndex = 0;
    let m;
    while ((m = ECRITURES_JS.exec(texte))) {
      const args = argumentsDe(texte, m.index + m[0].length - 1);
      if (/\.ps1\b/i.test(premierArgument(args)) && !MARQUE_BOM.test(args) && !MARQUE_BOM.test(texte)) {
        dire("W2a", m.index, `\`${m[1]}\` d'un \`.ps1\` sans BOM : PowerShell 5.1 le lit en ANSI (« café » sort « cafÃ© »). Remède : écrire \`"\\uFEFF" + texte\``);
      }
    }
  } else if (estPy) {
    const re = /\bopen\s*\(/g;
    let m;
    while ((m = re.exec(texte))) {
      const args = argumentsDe(texte, m.index + m[0].length - 1);
      if (/\.ps1\b/i.test(premierArgument(args)) && /["'][wa]\+?b?["']/.test(args) && !MARQUE_BOM.test(args)) {
        dire("W2a", m.index, "`open(… .ps1, \"w\")` sans `encoding=\"utf-8-sig\"` : PowerShell 5.1 lit le fichier en ANSI. Remède : `encoding=\"utf-8-sig\"`");
      }
    }
  }

  // W3a (ligne) : un `tar -…` jouable en coque avec un chemin C: et sans --force-local
  if (EXT_SOURCES.has(ext)) {
    const TAR_COQUE = /(^|[\s"'`;&|(])tar\s+-?[a-zA-Z]/;
    const LECTEUR = /(?<![\w])[A-Za-z]:[\\/]/;
    let offset = 0;
    for (const l of lignes) {
      const m = TAR_COQUE.exec(l);
      if (m) {
        const apres = l.slice(m.index + m[0].length - 1);
        if (NOMME_ARCHIVE.test(l.slice(m.index)) && LECTEUR.test(apres) && !/--force-local/.test(l) && !/System32|SystemRoot|tar\.exe/i.test(l.slice(0, m.index + 1))) {
          dire("W3a", offset + m.index, "`tar … C:\\…` sans `--force-local` : le tar de Git lit `C:` comme un hôte distant (« Cannot connect to C: »). Remède : `%SystemRoot%\\System32\\tar.exe`, ou `--force-local` et des barres obliques");
        }
      }
      offset += l.length + 1;
    }
  }
  return constats;
}

/** W2b : un `.ps1` versionné aux octets hors ASCII, sans BOM. Pur sur un Buffer. */
export function jugerOctetsPs1(buf) {
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) return null;
  if (buf.length >= 2 && ((buf[0] === 0xff && buf[1] === 0xfe) || (buf[0] === 0xfe && buf[1] === 0xff))) return null;
  // Un accent dans un commentaire (`# …`, `<# … #>`) est lu de travers sans conséquence : seuls le code et ses chaînes cassent.
  let bloc = false;
  const lignes = buf.toString("utf8").split("\n");
  for (let i = 0; i < lignes.length; i++) {
    const l = lignes[i], t = l.trim();
    if (bloc) { if (t.includes("#>")) bloc = false; continue; }
    if (t.startsWith("<#")) { if (!t.includes("#>")) bloc = true; continue; }
    if (t.startsWith("#")) continue;
    if (/[^\x00-\x7f]/.test(l)) return { regle: "W2b", ligne: i + 1, message: "`.ps1` non ASCII sans BOM : PowerShell 5.1 le lit en ANSI (« café » sort « cafÃ© »). Remède : l'enregistrer en UTF-8 avec BOM (EF BB BF en tête)" };
  }
  return null;
}

// ---------------------------------------------------------------------------------------------------
// Le balayage
// ---------------------------------------------------------------------------------------------------

export function fichiersDe(chemins) {
  const sortie = [];
  const visiter = (p) => {
    let st; try { st = statSync(p); } catch { return; }
    if (st.isDirectory()) {
      for (const e of readdirSync(p, { withFileTypes: true })) {
        if (e.isDirectory() && IGNORES.has(e.name)) continue;
        visiter(join(p, e.name));
      }
    // L'oracle ne se juge pas lui-même : ses fixtures citent les trois pièges, c'est leur raison d'être.
    } else if (EXT_SOURCES.has(extname(p).toLowerCase()) && resolve(p).toLowerCase() !== SOI.toLowerCase()) sortie.push(p);
  };
  chemins.forEach(visiter);
  return sortie;
}

/** Juge des chemins : { verdict, findings, lus }. */
export function juger(chemins) {
  const fichiers = fichiersDe(chemins);
  const findings = [];
  for (const f of fichiers) {
    let buf; try { buf = readFileSync(f); } catch { findings.push({ regle: "W0", statut: "ILLISIBLE", ou: f, message: "fichier illisible" }); continue; }
    const ext = extname(f).toLowerCase();
    const constats = jugerTexte(buf.toString("utf8"), f);
    if (ext === ".ps1" || ext === ".psm1") { const c = jugerOctetsPs1(buf); if (c) constats.push(c); }
    for (const c of constats) findings.push({ regle: c.regle, statut: c.exemption ? "EXEMPTE" : "FAIL", ou: `${f}:${c.ligne}`, message: c.message, ...(c.exemption ? { exemption: c.exemption } : {}) });
  }
  const echecs = findings.filter((x) => x.statut === "FAIL");
  const illisibles = findings.filter((x) => x.statut === "ILLISIBLE");
  const verdict = echecs.length ? "FAIL" : fichiers.length === 0 ? "SKIP" : "PASS";
  if (!echecs.length && fichiers.length) findings.push({ regle: "W1+W2+W3", statut: "PASS", ou: chemins.join(", "), message: `${fichiers.length} script(s) lus : aucun des trois pièges du poste Windows` });
  if (!fichiers.length) findings.push({ regle: "W0", statut: "SANS_OBJET", ou: chemins.join(", "), message: "aucun script (.mjs .js .py .sh .ps1 .cmd .bat) dans le périmètre : rien à juger" });
  return { oracle: "oracle-pieges-windows", version: VERSION, verdict, lus: fichiers.length, illisibles: illisibles.length, findings, non_juge: NON_JUGE };
}

// ---------------------------------------------------------------------------------------------------
// Rejouer : mesurer sur CE poste les trois prémisses
// ---------------------------------------------------------------------------------------------------

export function rejouer() {
  const rendu = [];
  const dire = (nom, ok, detail) => rendu.push({ nom, ok, detail });
  if (process.platform !== "win32") return { sansObjet: true, rendu };
  const dossier = mkdtempSync(join(tmpdir(), "pieges-windows-"));
  try {
    // 1. un CLI en raccourci .cmd
    writeFileSync(join(dossier, "faux-cli.cmd"), "@echo off\r\necho ok-cli\r\n");
    const env = { ...process.env, PATH: dossier + ";" + process.env.PATH };
    const essai = (cmd, opts) => { try { return { sortie: String(execFileSync(cmd, [], { env, stdio: ["ignore", "pipe", "pipe"], ...opts })).trim() }; } catch (e) { return { code: e.code || `exit ${e.status}` }; } };
    const sans = essai("faux-cli", {}), avecCmd = essai("faux-cli.cmd", {}), avecCoque = essai("faux-cli", { shell: true });
    dire("W1 sans coque, nom nu : ENOENT", sans.code === "ENOENT", sans.code || sans.sortie);
    dire("W1 sans coque, nom en .cmd : EINVAL", avecCmd.code === "EINVAL", avecCmd.code || avecCmd.sortie);
    dire("W1 avec coque : le raccourci s'exécute", /ok-cli/.test(avecCoque.sortie || ""), avecCoque.sortie || avecCoque.code);

    // 2. un .ps1 sans BOM sous PowerShell 5.1
    const sansBom = join(dossier, "sans-bom.ps1"), avecBom = join(dossier, "avec-bom.ps1");
    // la longueur de « café » ne dépend pas de la page de code de la console : 4 caractères lus en UTF-8, 5 relus en ANSI
    const corps = "$s = 'caf\u00e9'; Write-Output $s.Length\r\n";
    writeFileSync(sansBom, corps, "utf8");
    writeFileSync(avecBom, "\uFEFF" + corps, "utf8");
    const ps = (f) => { const r = spawnSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", f], { encoding: "utf8" }); return (r.stdout || "").trim(); };
    const a = ps(sansBom), b = ps(avecBom);
    dire("W2 sans BOM : PowerShell 5.1 lit en ANSI (« café » compte 5 caractères au lieu de 4)", a === "5", `longueur lue : ${a}`);
    dire("W2 avec BOM : le même texte est lu en UTF-8 (« café » compte 4 caractères)", b === "4", `longueur lue : ${b}`);

    // 3. tar de Git et chemin C:
    // Le tar de Git : variable FORGE_TAR_GIT d'abord, puis les dossiers de programmes du poste lus dans l'environnement.
    const tarGit = [
      process.env.FORGE_TAR_GIT,
      process.env.ProgramFiles && join(process.env.ProgramFiles, "Git", "usr", "bin", "tar.exe"),
      process.env["ProgramFiles(x86)"] && join(process.env["ProgramFiles(x86)"], "Git", "usr", "bin", "tar.exe"),
    ].filter(Boolean).find(existsSync);
    const tarSys = join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe");
    if (!tarGit || !existsSync(tarSys)) {
      dire("W3 (tar de Git et tar du système présents)", null, `non mesurable : tar de Git ${tarGit ? "présent" : "absent"}, tar du système ${existsSync(tarSys) ? "présent" : "absent"}`);
    } else {
      mkdirSync(join(dossier, "src")); writeFileSync(join(dossier, "src", "a.txt"), "a");
      const archive = join(dossier, "a.tgz");
      spawnSync(tarSys, ["-cf", archive.replace(/\\/g, "/"), "-C", join(dossier, "src").replace(/\\/g, "/"), "a.txt"]);
      const dest = join(dossier, "dest"); mkdirSync(dest);
      const git = spawnSync(tarGit, ["-xf", archive, "-C", dest], { encoding: "utf8" });
      const ligneC = (git.stderr || "").split("\n").find((l) => /Cannot connect to C|resolve failed/i.test(l));
      dire("W3 le tar de Git prend C:\\… pour un hôte distant", git.status !== 0 && !!ligneC, ligneC ? ligneC.trim() : `exit ${git.status}, aucune ligne « Cannot connect to C »`);
      const sys = spawnSync(tarSys, ["-xf", archive.replace(/\\/g, "/"), "-C", dest.replace(/\\/g, "/")], { encoding: "utf8" });
      dire("W3 le tar du système lit C:/… (exit 0)", sys.status === 0 && existsSync(join(dest, "a.txt")), `exit ${sys.status}`);
    }
  } finally { rmSync(dossier, { recursive: true, force: true }); }
  return { sansObjet: false, rendu };
}

// ---------------------------------------------------------------------------------------------------
// Recette : les deux sens
// ---------------------------------------------------------------------------------------------------

function autoTest() {
  let pass = 0; const echecs = [];
  const att = (quoi, cond) => { if (cond) { pass++; console.log(`  [PASS] ${quoi}`); } else { echecs.push(quoi); console.log(`  [FAIL] ${quoi}`); } };
  const regles = (texte, nom) => jugerTexte(texte, nom).filter((c) => !c.exemption).map((c) => c.regle);
  const a = (texte, nom) => regles(texte, nom || "x.mjs");
  const BOM = "\\uFEFF";   // la séquence écrite, telle qu'un script la porte

  console.log("Recette d'oracle-pieges-windows — fixtures rouge puis verte par règle\n");

  // W1
  att("W1 rouge — execFileSync(\"railway\", …) sans coque", a('execFileSync("railway", ["status"]);').includes("W1"));
  att("W1 rouge — execFileSync(\"railway.cmd\", …) : EINVAL", a('execFileSync("railway.cmd", ["status"]);').includes("W1"));
  att("W1 rouge — spawnSync(\"npm\", …) avec seulement stdio", a('spawnSync("npm", ["run", "build"], { stdio: "inherit" });').includes("W1"));
  att("W1 rouge — un .bat nommé par chemin", a('execFileSync("C:\\\\outils\\\\deploy.bat", []);').includes("W1")); // outil-en-dur-ok : texte jugé par le banc, jamais exécuté
  att("W1 rouge — shell: false écrit : toujours sans coque", a('execFileSync("railway", ["up"], { shell: false });').includes("W1"));
  att("W1 rouge — l'appel sur plusieurs lignes, coque absente", a('execFileSync(\n  "railway",\n  ["up"],\n  { stdio: "inherit" }\n);').includes("W1"));
  att("W1 rouge — Python subprocess.run([\"railway\", …]) sans shell", a('subprocess.run(["railway", "up"], check=True)', "d.py").includes("W1"));
  att("W1 vert — la ligne du gabarit COMMANDES.md : shell: process.platform === \"win32\"", !a('execFileSync("railway", args, { shell: process.platform === "win32" });').includes("W1"));
  att("W1 vert — shell: true", !a('spawnSync("npm", ["ci"], { shell: true });').includes("W1"));
  att("W1 vert — un exécutable ordinaire (git, node) sans coque", a('execFileSync("git", ["status"]); spawnSync("node", ["x.mjs"]);').length === 0);
  att("W1 vert — Python shell=True", !a('subprocess.run(["railway", "up"], shell=True)', "d.py").includes("W1"));
  att("W1 vert — un CLI donné par une variable n'est pas jugé (déclaré)", a("execFileSync(CLI, [\"up\"]);").length === 0);
  att("W1 exemption — piege-windows-ok : l'appel est écarté, compté", jugerTexte('// piege-windows-ok : script réservé à Linux\nexecFileSync("npm", ["ci"]);', "x.mjs").every((c) => c.exemption));
  // Mesuré le 06/12/2026 sur le parc (oracle-serveur-de-banc.mjs) : un appel CITÉ dans un commentaire n'est pas joué.
  att("W1 vert — un appel cité dans un commentaire de ligne ou de bloc", a("// la commande se lit comme au clavier (spawn('npx', ['wrangler']))\n/**\n * execFileSync(\"railway\", [\"up\"])\n */").length === 0);
  att("W1 sans objet — un .sh qui lance railway n'est pas jugé en W1 (la coque le résout)", !a("railway up", "d.sh").includes("W1"));

  // W2a
  att("W2a rouge — writeFileSync(\"verifier.ps1\", texte, \"utf8\") sans BOM", a('writeFileSync("verifier.ps1", texte, "utf8");').includes("W2a"));
  att("W2a rouge — join(dossier, \"x.ps1\") écrit par writeFile", a('writeFile(join(dossier, "x.ps1"), contenu, cb);').includes("W2a"));
  att("W2a rouge — Python open(\"x.ps1\", \"w\", encoding=\"utf-8\")", a('with open("x.ps1", "w", encoding="utf-8") as f:\n    f.write(t)', "d.py").includes("W2a"));
  att("W2a vert — la ligne du gabarit COMMANDES.md : \"\\uFEFF\" + texte", !a(`writeFileSync("verifier-poste.ps1", "${BOM}" + texte, "utf8");`).includes("W2a"));
  att("W2a vert — Python utf-8-sig", !a('with open("x.ps1", "w", encoding="utf-8-sig") as f:\n    f.write(t)', "d.py").includes("W2a"));
  att("W2a vert — l'écriture d'un autre fichier (.json) n'est pas jugée", a('writeFileSync("plan.json", JSON.stringify(x));').length === 0);

  // W2b
  const avecAccent = Buffer.from("Write-Output 'caf\u00e9'\r\n", "utf8");
  att("W2b rouge — un .ps1 non ASCII sans BOM", jugerOctetsPs1(avecAccent)?.regle === "W2b");
  att("W2b vert — le même .ps1 avec BOM (EF BB BF)", jugerOctetsPs1(Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), avecAccent])) === null);
  att("W2b vert — un .ps1 ASCII sans BOM : rien à relire de travers", jugerOctetsPs1(Buffer.from("Write-Output 'ok'\r\n")) === null);
  // Mesuré le 06/12/2026 sur le parc (ocr-windows.ps1) : un accent dans un commentaire n'est pas un défaut, un accent dans une chaîne l'est toujours.
  att("W2b vert — des accents seulement dans des commentaires (`# …` et `<# … #>`) sans BOM", jugerOctetsPs1(Buffer.from("param($x)\r\n# moteur livré avec Windows\r\n<#\r\n  écrit pour le poste\r\n#>\r\nWrite-Output 'ok'\r\n")) === null);
  att("W2b rouge — l'accent d'une chaîne après un commentaire accentué : accusé à SA ligne (3)", jugerOctetsPs1(Buffer.from("param($x)\r\n# livré\r\nWrite-Output 'café'\r\n"))?.ligne === 3);
  att("W2b vert — un .ps1 en UTF-16 avec sa marque (FF FE)", jugerOctetsPs1(Buffer.from([0xff, 0xfe, 0x41, 0x00])) === null);

  // W3
  att("W3a rouge — `tar -xzf C:\\dossier\\a.tgz` dans un script shell", a("tar -xzf C:\\dossier\\a.tgz -C /tmp/x", "d.sh").includes("W3a"));
  att("W3a rouge — execFileSync(\"tar\", [\"-xzf\", \"C:/d/a.tgz\"]) avec un chemin C:", a('execFileSync("tar", ["-xzf", "C:/d/a.tgz", "-C", "C:/d/out"]);').includes("W3a"));
  att("W3a rouge — un tar de chaîne de commande (execSync) avec chemin C:", a("execSync(`tar -xzf C:/d/a.tgz`);").includes("W3a"));
  att("W3a vert — --force-local", !a("tar --force-local -xzf C:/d/a.tgz", "d.sh").includes("W3a"));
  att("W3a vert — des chemins relatifs", a("tar -xzf archive.tgz -C dossier", "d.sh").length === 0);
  att("W3a vert — la ligne du gabarit COMMANDES.md : le tar du système par son chemin", a('execFileSync(join(process.env.SystemRoot, "System32", "tar.exe"), ["-xzf", archive, "-C", dossier]);').length === 0);
  att("W3a vert — le tar du système nommé par un chemin C:", a('execFileSync("C:\\\\Windows\\\\System32\\\\tar.exe", ["-xzf", "C:/d/a.tgz"]);').length === 0); // outil-en-dur-ok : texte jugé par le banc, jamais exécuté
  // Mesuré le 06/12/2026 sur le parc (porte-ledger-pilot-publie.mjs) : un tar qui lit son entrée standard ne nomme aucune archive, donc aucun hôte à confondre.
  att("W3b vert — spawnSync(\"tar\", [\"-x\", \"-C\", dest], { input }) : entrée standard, aucune archive nommée", a('spawnSync("tar", ["-x", "-C", dest], { input: archive });').length === 0);
  att("W3b vert — le remède des bancs du parc : l'archive en chemin RELATIF (join(\"..\", \"a.tar\") avec cwd)", a('spawnSync("tar", ["-xf", join("..", "a.tar")], { cwd: x });').length === 0 && a('execFileSync("tar", ["-xzf", "archive.tgz"]);').length === 0);
  att("W3b rouge — execFileSync(\"tar\", [\"-xzf\", archive]) nu, sans nom du tar du système", a('execFileSync("tar", ["-xzf", archive, "-C", dossier]);').includes("W3b"));
  att("W3b vert — le même appel dans un fichier qui choisit tar.exe du système", !a('const TAR = process.platform === "win32" ? join(process.env.SystemRoot, "System32", "tar.exe") : "tar";\nexecFileSync("tar", ["-xzf", a]);').includes("W3b"));
  att("W3b vert — le tar nu d'un script Python Linux exempté", jugerTexte('# piege-windows-ok : conteneur Linux\nsubprocess.run(["tar", "-xzf", a])', "d.py").every((c) => c.exemption));

  // Le remède du gabarit lui-même se joue : les 3 lignes de COMMANDES.md passent (TF-1013)
  const gabarit = join(dirname(fileURLToPath(import.meta.url)), "..", "gabarits", "docs-projet", "COMMANDES.md");
  if (existsSync(gabarit)) {
    const t = readFileSync(gabarit, "utf8");
    const bloc = /## Scripts de déploiement sous Windows[\s\S]*?```js\r?\n([\s\S]*?)```/.exec(t);
    att("remède — les trois lignes de gabarits\\docs-projet\\COMMANDES.md (section Windows) ne portent aucun piège", !!bloc && jugerTexte(bloc[1], "gabarit.mjs").length === 0);
  } else console.log("  [SKIP] remède — gabarits\\docs-projet\\COMMANDES.md absent de cette copie");

  // Balayage de dossiers : verte et rouge sur des fichiers
  const tmp = mkdtempSync(join(tmpdir(), "oracle-pieges-windows-"));
  try {
    mkdirSync(join(tmp, "vert")); mkdirSync(join(tmp, "rouge")); mkdirSync(join(tmp, "rouge", "node_modules"));
    writeFileSync(join(tmp, "vert", "deploy.mjs"), 'import { execFileSync } from "node:child_process";\nexecFileSync("railway", ["up"], { shell: process.platform === "win32" });\n');
    writeFileSync(join(tmp, "vert", "verifier.ps1"), Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), avecAccent]));
    writeFileSync(join(tmp, "rouge", "deploy.mjs"), 'import { execFileSync } from "node:child_process";\nexecFileSync("railway", ["up"]);\n');
    writeFileSync(join(tmp, "rouge", "verifier.ps1"), avecAccent);
    writeFileSync(join(tmp, "rouge", "node_modules", "dep.mjs"), 'execFileSync("railway", ["up"]);\n');
    const v = juger([join(tmp, "vert")]), r = juger([join(tmp, "rouge")]);
    att("balayage vert — un dossier propre rend PASS (2 scripts lus)", v.verdict === "PASS" && v.lus === 2);
    att("balayage rouge — W1 sur deploy.mjs:2 et W2b sur verifier.ps1 : FAIL", r.verdict === "FAIL" && r.findings.some((f) => f.regle === "W1" && /deploy\.mjs:2$/.test(f.ou)) && r.findings.some((f) => f.regle === "W2b"));
    att("balayage rouge — node_modules est ignoré (2 scripts lus, pas 3)", r.lus === 2);
    att("balayage — un dossier sans script rend SKIP, jamais un PASS creux", juger([join(tmp, "vert", "inexistant")]).verdict === "SKIP");
    const r1 = juger([join(tmp, "rouge", "deploy.mjs")]);
    att("balayage — un fichier nommé seul se juge", r1.verdict === "FAIL" && r1.lus === 1);
    att("balayage — l'oracle ne se juge pas lui-même (le dossier des oracles ne le compte pas)", !fichiersDe([dirname(SOI)]).some((f) => resolve(f).toLowerCase() === SOI.toLowerCase()));
  } finally { rmSync(tmp, { recursive: true, force: true }); }

  console.log(`\noracle-pieges-windows : ${pass} PASS, ${echecs.length} FAIL`);
  return echecs.length ? 1 : 0;
}

const lanceEnDirect = process.argv[1] && resolve(fileURLToPath(import.meta.url)).toLowerCase() === resolve(process.argv[1]).toLowerCase();
if (lanceEnDirect) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) process.exit(autoTest());
  if (args.includes("--rejouer")) {
    const r = rejouer();
    if (r.sansObjet) { console.log(JSON.stringify({ oracle: "oracle-pieges-windows", verdict: "SKIP", message: "--rejouer ne mesure que sous Windows" })); process.exit(2); }
    for (const x of r.rendu) console.log(`  [${x.ok === null ? "NON MESURÉ" : x.ok ? "PRÉMISSE TENUE" : "PRÉMISSE FAUSSE"}] ${x.nom} — ${x.detail}`);
    process.exit(r.rendu.some((x) => x.ok === false) ? 1 : r.rendu.some((x) => x.ok === null) ? 3 : 0);
  }
  const chemins = args.filter((a) => !a.startsWith("--"));
  if (!chemins.length) { console.error("usage : node oracles\\oracle-pieges-windows.mjs <dossier ou fichier>... [--json] | --rejouer | --self-test"); process.exit(2); }
  const r = juger(chemins);
  if (args.includes("--json")) console.log(JSON.stringify(r, null, 1));
  else {
    console.log(`oracle-pieges-windows ${VERSION} — ${r.verdict} (${r.lus} script(s) lu(s))`);
    for (const f of r.findings) console.log(`  [${f.statut}] ${f.regle} ${f.ou} — ${f.message}${f.exemption ? ` (exemption : ${f.exemption})` : ""}`);
    console.log("  non jugé : " + r.non_juge.join(" ; "));
  }
  process.exit(r.verdict === "FAIL" ? 1 : r.verdict === "SKIP" ? 2 : 0);
}
