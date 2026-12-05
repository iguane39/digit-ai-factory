#!/usr/bin/env node
/**
 * renommer-livrable.mjs — RENOMMER UN LIVRABLE SOUS output/, LE TRACER ET LAISSER UN RENVOI (TF-2737, D-236 (a) du 23/11/2026).
 *
 * Pourquoi il existe. `oracles\hook-renommage-livrable.mjs` refuse `mv`, `git mv`, `Move-Item` et `Rename-Item` sur un livrable sous `output/` : un renommage sans trace casse le lien
 * « Livré : » d'une restitution qui nomme l'ancien chemin (14/11/2026 : la revue de l'indice g renommée en k, la restitution suivante liait un chemin disparu). Ce script est la voie
 * qui reste : il renomme, trace, et le renvoi que la trace porte (ancien chemin → nouveau) est celui que `oracles\hook-restitution.mjs` suit (`oracles\lib-renommages-livrables.mjs`).
 *
 * Ce qu'il fait, dans cet ordre, et rien d'autre.
 *   1. Il juge : la source est un FICHIER sous `output/` (pas un README), la destination reste sous `output/` et n'existe pas, aucun compagnon ne trouverait sa place prise.
 *   2. Il déplace le livrable et ses compagnons : les fichiers du même dossier dont le nom prolonge le sien (`<nom>.jugement.json`, `<nom>.boucle.json`) et ses caches d'oracle
 *      `.oracles\<dossier>\<nom>.oracles*` (le sceau se lit à côté du livrable, il reste valide). `git mv` pour un fichier suivi, un renommage simple pour un fichier non suivi.
 *   3. Il TRACE. Au pilot : `references\RENOMMAGES-LIVRABLES.jsonl`, une ligne par fichier déplacé (le journal que `ranger-dossiers.mjs` écrit déjà). Chez un produit : une entrée
 *      `deplacement_effectue` (`ancien`, `nouveau`, `motif`, `compagnons`) au ledger, par SON écrivain : `forge\ledger.py` quand il y est, sinon `ledger.mjs` de forge-agents ; un produit
 *      sans ledger de run écrit `forge\renommages-livrables.jsonl` (repli dit à l'écran). Le type existe aux deux écrivains : R-7 bis l'utilise déjà pour le déplacement vers `old\`.
 *   4. Une trace qui échoue défait le déplacement : un fichier renommé sans trace est précisément le défaut que ce script corrige.
 *
 * Le renvoi n'est PAS un fichier laissé sous l'ancien nom : il rouvrirait deux versions du même livrable dans le dossier (R-4, R-7 bis) et rendrait le nom à nouveau indisponible.
 * `--suivre <ancien chemin>` lit le renvoi et rend le chemin courant.
 *
 * Usage : node scripts\renommer-livrable.mjs --de <chemin> --vers <chemin | dossier\> [--motif <texte>] [--racine <dossier>] [--sec]
 *         node scripts\renommer-livrable.mjs --plan <fichier.tsv> [--motif <texte>] [--racine <dossier>] [--sec]
 *         node scripts\renommer-livrable.mjs --suivre <ancien chemin> [--racine <dossier>]
 *         node scripts\renommer-livrable.mjs --reproduire <arbre> [--de <ancien chemin>] [--racine <dossier>] [--sec]
 *   `--sans-ledger` (TF-3020) : chez un produit, la trace va au repli `forge\renommages-livrables.jsonl` au lieu du ledger, et le script dit la commande de ledger à jouer ; pour l'agent délégué
 *   à qui son contrat interdit le ledger. Le renvoi se lit des deux (`--suivre`, hook de restitution) ; la session porte l'entrée au ledger. Au pilot, la trace est déjà un fichier : sans effet.
 *   `--reproduire <arbre>` (TF-2807) : rejoue, dans un AUTRE arbre du même dépôt (un worktree propre où l'on commite), les renommages déjà tracés de `--racine` (par défaut le dépôt de
 *   l'appel) : pour chaque renvoi dont l'ancien chemin existe dans `<arbre>` et le nouveau non, le livrable et ses compagnons y sont déplacés (`git mv`, la voie que le hook refuse à la main),
 *   sans nouvelle trace dans la racine. Au pilot, les lignes absentes du journal de `<arbre>` y sont ajoutées, pour que le commit porte déplacement et trace. `--de` n'en reproduit qu'un.
 *   `--plan` (TF-2924) : une ligne « source<TAB>destination[<TAB>motif] » par livrable, CRLF admis ; toutes les lignes sont jugées avant le premier déplacement, une trace par livrable.
 *   Tout chemin reçu se rogne de ses blancs et de son retour chariot de fin (TF-2924) ; un caractère de contrôle au milieu est refusé.
 *   `--vers` terminé par une barre oblique, ou qui désigne un dossier existant : le livrable garde son nom (`--vers output\04-plans\old\` pour une version remplacée, R-7 bis).
 *   `--racine` : le dépôt du livrable ; sans elle, le dépôt git qui contient la source. `--sec` dit ce qui serait fait et ne touche à rien.
 * Exit : 0 fait (ou à blanc) · 1 refus ou erreur (rien n'est laissé à moitié : le déplacement est défait).
 *
 * NON JUGÉ, dit : le nom de destination n'est pas jugé contre R-4 (nommage daté) ni le plafond de chemin, c'est le rôle de `oracle-conformite-projet` ; un dossier entier ne se renomme pas ici ;
 * les restitutions déjà écrites qui citent l'ancien chemin ne sont pas réécrites (un livrable remis ne se réécrit pas), elles se suivent par le renvoi.
 */
import { existsSync, mkdirSync, readdirSync, renameSync, statSync, appendFileSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { homedir } from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { JOURNAL_PILOT, JOURNAL_PRODUIT, LEDGER_PRODUIT, cleDeRenvoi, estPilot, lireRenvois, relatifSousOutput, suivreRenommage } from "../oracles/lib-renommages-livrables.mjs";

const NOM_NON_LIVRABLE = /^(?:README|LISEZMOI)\.md$/i;
const versSlash = (p) => String(p || "").replace(/\\/g, "/");

/**
 * TF-2924 (30/11/2026) : un chemin reçu se rogne de ses blancs de tête et de fin, retour chariot compris. Le fait : 183 renommages refusés en ENOENT chez un produit, parce que le plan
 * TSV écrit en CRLF laissait un « \r » après la barre oblique finale de --vers ; le script n'y voyait plus un dossier. Un caractère de contrôle qui reste au milieu est refusé, nommé.
 */
export function cheminPropre(valeur, option) {
  const v = String(valeur ?? "").trim();
  const controle = /[\u0000-\u001f\u007f]/.exec(v);
  if (controle) throw new Error(`${option} porte un caractère de contrôle (code ${controle[0].charCodeAt(0)}) au milieu du chemin : « ${JSON.stringify(v)} »`);
  if (!v) throw new Error(`${option} est vide`);
  return v;
}
const OPTIONS_CHEMIN = new Set(["--de", "--vers", "--racine", "--suivre", "--plan", "--reproduire"]);

function lireArguments(argv) {
  const sortie = { sec: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--sec") sortie.sec = true;
    else if (a === "--sans-ledger") sortie.sansLedger = true;
    else if (["--de", "--vers", "--motif", "--racine", "--suivre", "--plan", "--reproduire"].includes(a)) {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${a} sans valeur`);
      sortie[a.slice(2)] = OPTIONS_CHEMIN.has(a) ? cheminPropre(v, a) : v;
    }
    else throw new Error(`argument inconnu : ${a}`);
  }
  return sortie;
}

/**
 * Le mode lot (TF-2924) : `--plan <fichier>`, une ligne par livrable, « source<TAB>destination[<TAB>motif] » ; lignes vides et lignes en « # » ignorées, fins de ligne CRLF admises.
 * TOUTES les lignes sont jugées avant le premier déplacement : une seule refusée, rien n'est déplacé. Ensuite chaque livrable se déplace et se trace comme par un appel seul
 * (une entrée de trace par livrable, la traçabilité ne se regroupe pas) ; un échec en cours de lot défait ce livrable, s'arrête, et nomme ce qui est fait et ce qui reste.
 */
function lirePlan(fichier, motifCommun) {
  if (!estFichier(resolve(fichier))) throw new Error(`le plan n'est pas un fichier existant : ${fichier}`);
  const lignes = readFileSync(resolve(fichier), "utf8").split(/\r?\n/);
  const plan = [];
  lignes.forEach((brute, i) => {
    if (!brute.trim() || brute.trim().startsWith("#")) return;
    const [de, vers, motif] = brute.split("\t");
    if (vers === undefined) throw new Error(`plan, ligne ${i + 1} : « source<TAB>destination » attendu, aucune tabulation lue`);
    plan.push({ ligne: i + 1, de: cheminPropre(de, `plan ligne ${i + 1}, source`), vers: cheminPropre(vers, `plan ligne ${i + 1}, destination`), motif: (motif || "").trim() || motifCommun });
  });
  if (!plan.length) throw new Error(`le plan ${fichier} ne porte aucune ligne à renommer`);
  return plan;
}

/**
 * La racine du dépôt d'un fichier : le dossier qui contient son premier segment `output` (un livrable est `<racine>/output/…`, dépôt git ou non), à défaut le dépôt git qui contient le
 * fichier, à défaut son dossier. `--racine` désigne la racine quand l'arbre porte un autre dossier `output` plus haut.
 */
function racineDe(complet) {
  const m = /^(.*?)[\\/]output[\\/]/i.exec(complet);
  if (m) return resolve(m[1]);
  const r = spawnSync("git", ["-C", dirname(complet), "rev-parse", "--show-toplevel"], { encoding: "utf8" });
  return r.status === 0 && r.stdout.trim() ? resolve(r.stdout.trim()) : resolve(dirname(complet));
}
const estFichier = (p) => { try { return statSync(p).isFile(); } catch { return false; } };
const estDossier = (p) => { try { return statSync(p).isDirectory(); } catch { return false; } };
const relatif = (racine, p) => versSlash(relative(racine, p));

/** Les compagnons d'un livrable : { de, vers } en chemins complets, pour une destination donnée. */
function compagnonsDe(racine, source, destination) {
  const paires = [];
  const dossier = dirname(source), nom = basename(source), nomNeuf = basename(destination);
  for (const n of readdirSync(dossier)) {
    if (n === nom || !n.startsWith(nom + ".")) continue;
    if (estFichier(join(dossier, n))) paires.push({ de: join(dossier, n), vers: join(dirname(destination), nomNeuf + n.slice(nom.length)) });
  }
  const cacheDe = join(racine, ".oracles", dirname(relatif(racine, source)));
  if (estDossier(cacheDe)) {
    const cacheVers = join(racine, ".oracles", dirname(relatif(racine, destination)));
    for (const n of readdirSync(cacheDe)) {
      if (n.startsWith(nom + ".oracles") && estFichier(join(cacheDe, n))) paires.push({ de: join(cacheDe, n), vers: join(cacheVers, nomNeuf + n.slice(nom.length)) });
    }
  }
  return paires;
}

const suivis = (racine, fichiers) => {
  const r = spawnSync("git", ["-C", racine, "ls-files", "-z", "--", ...fichiers.map((f) => relatif(racine, f))], { encoding: "utf8", maxBuffer: 1 << 24 });
  return r.status === 0 ? new Set(r.stdout.split("\0").filter(Boolean).map((p) => p.toLowerCase())) : new Set();
};

/** Le canal de trace, jugé AVANT le déplacement. */
function canalDeTrace(racine, { sansLedger = false } = {}) {
  if (estPilot(racine)) return { type: "journal-pilot", fichier: join(racine, JOURNAL_PILOT), libelle: `journal du pilot ${JOURNAL_PILOT}` };
  // TF-3020 : un agent délégué n'écrit pas au ledger (son contrat le lui interdit) ; la trace va au repli, que le renvoi lit, et la session porte l'entrée au ledger.
  if (sansLedger) return { type: "journal-produit", fichier: join(racine, JOURNAL_PRODUIT), libelle: `repli ${JOURNAL_PRODUIT} (--sans-ledger : la session porte l'entrée au ledger)`, sansLedger: true };
  const ledger = join(racine, LEDGER_PRODUIT);
  let rempli = false;
  try { rempli = existsSync(ledger) && readFileSync(ledger, "utf8").trim().length > 0; } catch { /* illisible : repli */ }
  if (rempli && existsSync(join(racine, "forge", "ledger.py"))) {
    const python = ["python", "py", "python3"].find((p) => spawnSync(p, ["--version"], { encoding: "utf8" }).status === 0);
    if (python) return { type: "ledger-py", python, ledger: join(racine, "forge", "ledger.py"), libelle: "ledger du produit, par forge/ledger.py" };
  }
  if (rempli) {
    const racines = [process.env.FORGE_ROOT, dirname(racine), "c:\\dev", join(homedir(), ".digit-ai-forge")].filter(Boolean);
    for (const r of racines) {
      const mjs = join(r, "digit-ai-forge-agents", ".claude", "skills", "forge-agents", "scripts", "ledger.mjs");
      if (existsSync(mjs)) return { type: "ledger-mjs", mjs, ledger, libelle: "ledger du produit, par ledger.mjs de forge-agents" };
    }
  }
  return { type: "journal-produit", fichier: join(racine, JOURNAL_PRODUIT), libelle: `repli ${JOURNAL_PRODUIT} (aucun ledger de run exploitable chez ce produit)` };
}

/** Écrit la trace ; lève en cas d'échec. `deplaces` : [{ ancien, nouveau }] relatifs, le livrable en premier. */
function tracer(canal, deplaces, motif) {
  const ts = new Date().toISOString();
  if (canal.type === "journal-pilot" || canal.type === "journal-produit") {
    mkdirSync(dirname(canal.fichier), { recursive: true });
    appendFileSync(canal.fichier, deplaces.map((d) => JSON.stringify({ ts, ancien: d.ancien, nouveau: d.nouveau, motif })).join("\n") + "\n", "utf8");
    return;
  }
  const [principal, ...compagnons] = deplaces;
  if (canal.type === "ledger-py") {
    const r = spawnSync(canal.python, [canal.ledger, "deplacement_effectue", "--ancien", principal.ancien, "--nouveau", principal.nouveau, "--motif", motif,
      "--compagnons", JSON.stringify(compagnons), "--par", "scripts/renommer-livrable.mjs"], { encoding: "utf8", env: { ...process.env, PYTHONUTF8: "1" } });
    if (r.status !== 0) throw new Error(`l'écrivain du ledger (forge/ledger.py) a refusé l'entrée (sortie ${r.status}) : ${(r.stderr || r.stdout || "").trim().slice(0, 300)}`);
    return;
  }
  const entree = JSON.stringify({ type: "deplacement_effectue", ancien: principal.ancien, nouveau: principal.nouveau, motif, compagnons, par: "scripts/renommer-livrable.mjs" });
  const r = spawnSync(process.execPath, [canal.mjs, "append", canal.ledger, entree], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`l'écrivain du ledger (ledger.mjs) a refusé l'entrée (sortie ${r.status}) : ${(r.stderr || r.stdout || "").trim().slice(0, 300)}`);
}

function suivre(args) {
  const complet = resolve(args.suivre);
  const racine = args.racine ? resolve(args.racine) : racineDe(complet);
  const rel = relatif(racine, complet);
  const r = suivreRenommage(racine, rel);
  if (!r) {
    const existe = estFichier(complet);
    console.log(existe ? `${rel} : aucun renvoi, le fichier est à son chemin.` : `${rel} : aucun renvoi connu (ni fichier à ce chemin) — ni ${JOURNAL_PILOT}, ni ${LEDGER_PRODUIT}, ni ${JOURNAL_PRODUIT} ne le nomment.`);
    return existe ? 0 : 1;
  }
  console.log(`${rel} → ${r.chemin} (${r.etapes} renommage${r.etapes > 1 ? "s" : ""})${estFichier(r.complet) ? "" : " — ATTENTION : le fichier n'est pas à ce chemin"}`);
  return estFichier(r.complet) ? 0 : 1;
}

/**
 * TF-2807 (23/11/2026, Produit-64) : rejouer, dans un autre arbre du dépôt, un renommage déjà tracé. Le fait : une version remplacée déplacée vers `output/old` par ce script, trace au ledger ;
 * le commit se fait dans un worktree propre tiré de l'origine, où le fichier est encore à l'ancien chemin ; le hook refuse `git mv`, le script n'offrait aucune voie, et la session a contourné par
 * `cp` puis `git rm`, que le hook ne voit pas. Ici le déplacement est refait par la voie du script, à partir des renvois que la racine porte : rien ne se déplace sans trace.
 */
function reproduire(args) {
  const arbre = resolve(args.reproduire);
  if (!estDossier(arbre)) throw new Error(`l'arbre à rejouer n'est pas un dossier existant : ${args.reproduire}`);
  const racine = args.racine ? resolve(args.racine) : racineDe(join(process.cwd(), "x"));
  if (racine.toLowerCase() === arbre.toLowerCase()) throw new Error("l'arbre à rejouer est la racine qui porte les traces : rien à reproduire (c'est l'arbre où le renommage a eu lieu)");
  const lignesTrace = (d) => (estPilot(d) ? lignesJournal(join(d, JOURNAL_PILOT)) : []);
  let renvois = [...lireRenvois(racine).values()].sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));
  if (args.de) {
    const voulu = cleDeRenvoi(relatifSousOutput(versSlash(args.de)) || versSlash(args.de));
    renvois = renvois.filter((r) => cleDeRenvoi(r.ancien) === voulu);
    if (!renvois.length) throw new Error(`aucun renvoi tracé ne part de « ${args.de} » dans ${racine} : rien ne se reproduit sans trace`);
  }
  const faits = [], sautes = [], emportes = new Set();
  for (const r of renvois) {
    const de = join(arbre, ...r.ancien.split("/")), vers = join(arbre, ...r.nouveau.split("/"));
    if (emportes.has(de.toLowerCase())) continue;   // un compagnon déjà emporté avec son livrable : sa ligne de trace n'a rien à rejouer
    if (!/^output\//i.test(r.ancien) || !/^output\//i.test(r.nouveau) || r.ancien.includes("..") || r.nouveau.includes("..")) { sautes.push(`${r.ancien} : hors output/, jamais rejoué ici`); continue; }
    if (!estFichier(de)) { sautes.push(`${r.ancien} : absent de l'arbre (déjà déplacé, ou jamais livré là)`); continue; }
    if (existsSync(vers)) { sautes.push(`${r.ancien} : la destination ${r.nouveau} existe déjà dans l'arbre — un livrable n'en écrase jamais un autre`); continue; }
    const paires = [{ de, vers }, ...compagnonsDe(arbre, de, vers).filter((c) => !existsSync(c.vers))];
    for (const p of paires) emportes.add(p.de.toLowerCase());
    faits.push({ r, paires });
    if (args.sec) continue;
    const suivi = suivis(arbre, paires.map((p) => p.de));
    const defaits = [];
    try {
      for (const p of paires) {
        mkdirSync(dirname(p.vers), { recursive: true });
        const git = suivi.has(relatif(arbre, p.de).toLowerCase());
        if (git) execFileSync("git", ["-C", arbre, "mv", "--", relatif(arbre, p.de), relatif(arbre, p.vers)], { stdio: "pipe" });
        else renameSync(p.de, p.vers);
        defaits.push({ ...p, git });
      }
    } catch (e) {
      for (const d of defaits.reverse()) { try { if (d.git) execFileSync("git", ["-C", arbre, "mv", "--", relatif(arbre, d.vers), relatif(arbre, d.de)], { stdio: "ignore" }); else renameSync(d.vers, d.de); } catch { /* défaire au mieux */ } }
      throw new Error(`${r.ancien} : ${e.message} — ce déplacement est défait`);
    }
    console.log(`REPRODUIT : ${r.ancien} → ${r.nouveau}${paires.length > 1 ? ` (+ ${paires.length - 1} compagnon${paires.length > 2 ? "s" : ""})` : ""}`);
  }
  if (args.de && !faits.length) throw new Error(`rien à reproduire pour « ${args.de} » : ${sautes.join(" ; ")}`);
  if (args.sec) {
    console.log(`À BLANC — ${faits.length} renommage(s) à reproduire dans ${arbre}`);
    for (const f of faits) console.log(`  ${f.r.ancien} → ${f.r.nouveau} (+ ${f.paires.length - 1} compagnon(s))`);
    for (const x of sautes.slice(0, 5)) console.log(`  sauté : ${x}`);
    return 0;
  }
  // Au pilot, la trace est un fichier suivi : le commit de l'arbre porte déplacement ET trace. Chez un produit, le ledger est celui de la session, il n'est pas copié.
  if (estPilot(arbre) && estPilot(racine) && faits.length) {
    const deja = new Set(lignesTrace(arbre).map((e) => `${cleDeRenvoi(e.ancien)}>${cleDeRenvoi(e.nouveau)}`));
    const manque = lignesJournal(join(racine, JOURNAL_PILOT)).filter((e) => e.ancien && e.nouveau && faits.some((f) => f.paires.some((p) => relatif(arbre, p.de).toLowerCase() === cleDeRenvoi(e.ancien)))
      && !deja.has(`${cleDeRenvoi(e.ancien)}>${cleDeRenvoi(e.nouveau)}`));
    if (manque.length) {
      mkdirSync(dirname(join(arbre, JOURNAL_PILOT)), { recursive: true });
      appendFileSync(join(arbre, JOURNAL_PILOT), manque.map((e) => JSON.stringify(e)).join("\n") + "\n", "utf8");
      console.log(`TRACE : ${manque.length} ligne(s) ajoutée(s) à ${JOURNAL_PILOT} de l'arbre`);
    }
  }
  console.log(`REPRODUCTION : ${faits.length} livrable(s) rejoué(s) dans ${arbre}${sautes.length ? `, ${sautes.length} renvoi(s) sauté(s)` : ""} ; aucune trace nouvelle côté ${racine}.`);
  return 0;
}

const lignesJournal = (fichier) => {
  let t = "";
  try { t = readFileSync(fichier, "utf8"); } catch { return []; }
  return t.split(/\r?\n/).filter((l) => l.trim()).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
};

/** Juge un renommage sans rien toucher ; rend ce qu'il faut pour l'exécuter, ou lève. */
function preparer(args) {
  if (!args.de || !args.vers) throw new Error("--de et --vers sont exigés (usage en tête du script)");
  const source = resolve(args.de);
  if (!estFichier(source)) throw new Error(`la source n'est pas un fichier existant : ${args.de} (un dossier entier ne se renomme pas ici)`);
  const racine = args.racine ? resolve(args.racine) : racineDe(source);
  const relSource = relatif(racine, source);
  if (relSource.startsWith("../") || !/^output\//i.test(relSource)) throw new Error(`la source n'est pas sous output/ de ${racine} : ${relSource} — ce script ne renomme que les livrables`);
  if (NOM_NON_LIVRABLE.test(basename(source))) throw new Error(`${basename(source)} est régénéré par hook, ce n'est pas un livrable`);
  const versBrut = args.vers;
  const vaDansDossier = /[\\/]$/.test(versBrut) || estDossier(resolve(versBrut));
  const destination = vaDansDossier ? join(resolve(versBrut), basename(source)) : resolve(versBrut);
  const relDestination = relatif(racine, destination);
  if (relDestination.startsWith("../") || !/^output\//i.test(relDestination)) throw new Error(`la destination n'est pas sous output/ de ${racine} : ${relDestination}`);
  if (resolve(destination).toLowerCase() === source.toLowerCase()) throw new Error("la destination est la source : rien à renommer");
  if (existsSync(destination)) throw new Error(`la destination existe déjà : ${relDestination} — un livrable n'en écrase jamais un autre`);
  const compagnons = compagnonsDe(racine, source, destination);
  const pris = compagnons.filter((c) => existsSync(c.vers));
  if (pris.length) throw new Error(`la place d'un compagnon est prise : ${pris.map((c) => relatif(racine, c.vers)).join(" ; ")} — rien n'est déplacé`);
  const motif = (args.motif || "").trim() || "renommage d'un livrable par scripts/renommer-livrable.mjs";
  const canal = canalDeTrace(racine, { sansLedger: args.sansLedger });
  const paires = [{ de: source, vers: destination }, ...compagnons];
  const deplaces = paires.map((p) => ({ ancien: relatif(racine, p.de), nouveau: relatif(racine, p.vers) }));
  return { racine, canal, paires, deplaces, motif };
}

function aBlanc({ canal, deplaces }) {
  console.log(`À BLANC — ${deplaces.length} fichier(s) à déplacer, trace : ${canal.libelle}`);
  for (const d of deplaces) console.log(`  ${d.ancien} → ${d.nouveau}`);
}

function renommer(args) {
  const prep = preparer(args);
  if (args.sec) { aBlanc(prep); return 0; }
  executer(prep);
  console.log(`RENVOI : \`node ${versSlash(fileURLToPath(import.meta.url))} --suivre "${prep.deplaces[0].ancien}"\` rend le chemin courant ; la ligne « Livré : » de la restitution lie le NOUVEAU chemin, le hook de restitution suit l'ancien.`);
  return 0;
}

function renommerLot(args) {
  if (args.de || args.vers) throw new Error("--plan s'emploie sans --de ni --vers : chaque ligne du plan porte sa source et sa destination");
  const plan = lirePlan(args.plan, (args.motif || "").trim());
  const preps = [], refus = [];
  for (const l of plan) {
    try { preps.push({ ligne: l.ligne, ...preparer({ de: l.de, vers: l.vers, motif: l.motif, racine: args.racine, sansLedger: args.sansLedger }) }); }
    catch (e) { refus.push(`ligne ${l.ligne} : ${e.message}`); }
  }
  // Deux lignes qui visent la même destination, ou déplacent le même fichier, se contrediraient : le jugement ligne par ligne ne le voit pas.
  const vues = new Map();
  for (const p of preps) for (const c of p.paires) for (const [cle, quoi] of [[c.vers.toLowerCase(), "destination"], [c.de.toLowerCase(), "source"]]) {
    const k = `${quoi}:${cle}`;
    if (vues.has(k)) refus.push(`lignes ${vues.get(k)} et ${p.ligne} : même ${quoi} (${relatif(p.racine, quoi === "source" ? c.de : c.vers)})`);
    else vues.set(k, p.ligne);
  }
  if (refus.length) throw new Error(`plan refusé, rien n'est déplacé — ${refus.length} refus :\n  ${refus.join("\n  ")}`);
  if (args.sec) { for (const p of preps) aBlanc(p); console.log(`À BLANC — plan de ${preps.length} livrable(s), toutes les lignes jugées recevables`); return 0; }
  let faits = 0;
  for (const p of preps) {
    try { executer(p); faits++; }
    catch (e) { throw new Error(`plan arrêté à la ligne ${p.ligne} : ${e.message}\n  faits : ${faits} livrable(s) sur ${preps.length}, tracés ; reste : ${preps.length - faits}, à partir de la ligne ${p.ligne}`); }
  }
  console.log(`PLAN : ${faits} livrable(s) renommé(s) et tracé(s) sur ${preps.length} ; \`--suivre <ancien chemin>\` rend le chemin courant de chacun.`);
  return 0;
}

function executer({ racine, canal, paires, deplaces, motif }) {
  const suivi = suivis(racine, paires.map((p) => p.de));
  const faits = [];
  const defaire = () => { for (const f of faits.reverse()) { try { if (f.git) execFileSync("git", ["-C", racine, "mv", "--", relatif(racine, f.vers), relatif(racine, f.de)], { stdio: "ignore" }); else renameSync(f.vers, f.de); } catch { /* défaire au mieux */ } } };
  try {
    for (const p of paires) {
      mkdirSync(dirname(p.vers), { recursive: true });
      const git = suivi.has(relatif(racine, p.de).toLowerCase());
      if (git) execFileSync("git", ["-C", racine, "mv", "--", relatif(racine, p.de), relatif(racine, p.vers)], { stdio: "pipe" });
      else renameSync(p.de, p.vers);
      faits.push({ ...p, git });
    }
    tracer(canal, deplaces, motif);
  } catch (e) {
    defaire();
    throw new Error(`${e.message} — le déplacement est défait, rien n'est renommé`);
  }
  console.log(`RENOMMÉ : ${deplaces[0].ancien} → ${deplaces[0].nouveau}${deplaces.length > 1 ? ` (+ ${deplaces.length - 1} compagnon${deplaces.length > 2 ? "s" : ""})` : ""}`);
  console.log(`TRACE : ${canal.libelle}`);
  if (canal.sansLedger) {
    const compagnons = deplaces.slice(1);
    console.log(`À PORTER AU LEDGER (par la session) : python forge/ledger.py deplacement_effectue --ancien ${JSON.stringify(deplaces[0].ancien)} --nouveau ${JSON.stringify(deplaces[0].nouveau)} --motif ${JSON.stringify(motif)} --compagnons ${JSON.stringify(JSON.stringify(compagnons))} --par scripts/renommer-livrable.mjs`);
  }
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === resolve(fileURLToPath(import.meta.url)).toLowerCase()) {
  try {
    const args = lireArguments(process.argv.slice(2));
    process.exit(args.suivre ? suivre(args) : args.reproduire ? reproduire(args) : args.plan ? renommerLot(args) : renommer(args));
  } catch (e) {
    console.error(`renommer-livrable : ${e.message}`);
    process.exit(1);
  }
}
