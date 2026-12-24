#!/usr/bin/env node
/**
 * processus-par-pid.mjs — LANCER UN PROCESSUS EN NOTANT SON PID, L'ARRÊTER PAR CE PID, ET VÉRIFIER L'ARRÊT PAR LA LISTE DES PROCESSUS (TF-2731, TF-2689, 22/11/2026).
 *
 * LE FAIT, le 14/11/2026 (TF-2731). Une tâche d'arrière-plan qui avait lancé une session `claude -p` a été déclarée arrêtée à 17:46 ; à 18:15, le processus node de la
 * session (début 16:52) tournait encore et sa transcription s'écrivait toujours. L'arrêt de la tâche n'arrête pas le processus qu'elle a lancé, et le statut de la tâche
 * n'est pas la liste des processus. LE FAIT, le 16/11/2026 (TF-2689) : pour arrêter sa recette, un agent a tué 3 processus par un motif de ligne de commande, dont 2
 * qui n'étaient pas les siens. Le remède est le même : un PID noté au lancement, un arrêt par ce PID, une vérification par la liste.
 *
 * Usage :
 *   node scripts\processus-par-pid.mjs lancer --fichier-pid <fichier.json> [--cwd <dossier>] [--sortie <fichier>] -- <commande> [arguments…]
 *        lance la commande détachée, écrit { pid, commande, debut } dans le fichier et imprime le PID ; avec --sortie (TF-3081), la sortie standard et d'erreur de la
 *        commande vont dans ce fichier (repris à zéro, dossier existant exigé, chemin noté en plus au fichier de PID), sinon elles sont perdues ;
 *   node scripts\processus-par-pid.mjs arreter (--pid <n> | --fichier-pid <fichier.json>) [--arbre] [--attente-s <n>]
 *        arrête le processus (avec ses descendants si --arbre) puis VÉRIFIE par la liste des processus que ni lui ni ses descendants n'y figurent encore ;
 *   node scripts\processus-par-pid.mjs verifier (--pid <n> | --fichier-pid <fichier.json>)
 *        dit « présent » ou « absent » d'après la liste des processus (jamais d'après le statut d'une tâche).
 *   node scripts\processus-par-pid.mjs lister          les tâches lancées par `lancer` encore vivantes sur le poste (registre des tâches) ;
 *   node scripts\processus-par-pid.mjs tout-arreter    arrête chacune avec ses descendants et le vérifie par la liste : l'arrêt d'urgence du poste.
 * Exit : 0 arrêt vérifié, ou lancement fait, ou « absent » · 1 un processus reste dans la liste (ou « présent ») · 2 usage, ou cible refusée (ce processus lui-même ou son parent)
 *        · 3 lancement refusé : le plafond de tâches simultanées du poste est atteint.
 *
 * LE RELAIS (06/12/2026). Le PID noté est celui d'un relais Node détaché, qui lance la commande et l'attend. Deux faits l'imposent :
 * - FENÊTRES : un processus détaché (DETACHED_PROCESS) n'a PAS de console ; chaque programme console qu'il lance sans drapeau (python subprocess, py.exe,
 *   bash de Git, cmd) en reçoit une NEUVE, que Windows Terminal affiche. Le 06/12/2026, 4 recettes lancées par ce script ont ouvert jusqu'à 4 fenêtres vides
 *   par seconde. Le relais lance la commande avec `windowsHide` (CREATE_NO_WINDOW) : elle reçoit une console MASQUÉE, que tous ses descendants héritent.
 * - EMBALLEMENT : les mêmes recettes tournaient encore 30 minutes après la fin de l'agent qui les avait lancées. Le relais coupe la commande et ses
 *   descendants passé `--duree-max-min` (défaut FORGE_TACHE_DUREE_MAX_MIN, sinon 90), s'inscrit au registre des tâches du poste (FORGE_TACHES_DIR, sinon
 *   %LOCALAPPDATA%\digit-ai\taches), et `lancer` refuse une tâche de plus que FORGE_TACHES_MAX (défaut 8) tâches vivantes.
 * LE MASQUE PYTHON (07/12/2026, TF-3094 reste 2). `lancer` met `scripts\poste\masque-python` en tête de PYTHONPATH de la commande (sous Windows) : le `sitecustomize.py` de ce
 *   dossier charge `scripts\poste\sans-fenetre-python.py`, qui pose CREATE_NO_WINDOW sur les programmes console que le Python de la commande, ou ceux de ses descendants qui héritent de l'environnement,
 *   lancent par subprocess. Rien n'est écrit dans l'installation de Python ni dans le dossier utilisateur. `FORGE_SANS_FENETRE_PYTHON=0` le retire ; un sitecustomize déjà présent sur le
 *   PYTHONPATH est chargé à son tour. Non couvert : `python -I`, `-S`, un Python qui vide son environnement.
 * Le relais écrit à la fin, au fichier de PID, `fin`, `code_sortie` (null si la commande n'a pas démarré) et `arret: "duree_max"` quand il a coupé.
 * LE JOURNAL (07/12/2026, TF-3140). `journal.jsonl`, dans le dossier du registre, reçoit une ligne par fin de tâche (`code_sortie`, `signal`, `arret`, durée) et par inscription effacée ou gardée
 *   malgré une liste incomplète, avec sa raison. Une liste des processus vide ou illisible n'efface plus aucune inscription ; un relais absent de la liste mais connu du système est gardé.
 * Le script ne vise JAMAIS un processus par son nom ni par sa ligne de commande : seulement un PID donné ou lu dans le fichier noté au lancement.
 * NON JUGÉ : la réutilisation d'un PID par un autre processus entre le lancement et l'arrêt (le fichier note la date de début ; un PID réutilisé se voit à une date de
 * création postérieure, que la liste de Windows donne et que ce script compare).
 */
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const attendre = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const SCRIPT = fileURLToPath(import.meta.url);
/** Le dossier dont le `sitecustomize.py` pose CREATE_NO_WINDOW sur les enfants console d'un Python (TF-3094, reste 2) : mis en tête de PYTHONPATH de la commande lancée. */
export const MASQUE_PYTHON = join(dirname(SCRIPT), "poste", "masque-python");
/**
 * L'environnement de la commande lancée. Sous Windows, PYTHONPATH reçoit le masque Python en tête (le PYTHONPATH d'origine suit) : le Python de la commande et ceux de ses descendants
 * ne font plus ouvrir de fenêtre à leurs enfants console, sans rien écrire dans l'installation de Python. `FORGE_SANS_FENETRE_PYTHON=0` le retire. Une copie : `env` n'est jamais modifié.
 */
export function envDuLancement(env = process.env, plateforme = process.platform) {
  const sortie = { ...env };
  if (plateforme !== "win32" || String(env.FORGE_SANS_FENETRE_PYTHON ?? "") === "0") return sortie;
  const deja = String(env.PYTHONPATH ?? "").split(delimiter).filter(Boolean);
  if (!deja.some((d) => resolve(d).toLowerCase() === MASQUE_PYTHON.toLowerCase())) sortie.PYTHONPATH = [MASQUE_PYTHON, ...deja].join(delimiter);
  return sortie;
}
const nombrePositif = (v) => /^\d+(\.\d+)?$/.test(String(v ?? "")) && Number(v) > 0;
const entierPositif = (v, defaut) => (nombrePositif(v) ? Number(v) : defaut);
/** Le registre des tâches du poste : un fichier <pid du relais>.json par tâche vivante. */
export const dossierTaches = () => process.env.FORGE_TACHES_DIR || join(process.env.LOCALAPPDATA || join(homedir(), ".local", "state"), "digit-ai", "taches");
export const tachesMax = () => entierPositif(process.env.FORGE_TACHES_MAX, 8);
export const dureeMaxMinParDefaut = () => entierPositif(process.env.FORGE_TACHE_DUREE_MAX_MIN, 90);
/** Relectures de la liste au moins, avant de conclure qu'un arrêt n'est pas vérifié, quel que soit le délai (TF-2900). */
export const MIN_LECTURES = 3;

/** La liste des processus du poste : Map pid → { ppid, debut }. `debut` est une chaîne comparable (date de création Windows, ou rien sous POSIX). */
export function listerProcessus() {
  const table = new Map();
  if (process.platform === "win32") {
    const r = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", "Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,@{n='D';e={$_.CreationDate.ToString('o')}} | ConvertTo-Json -Compress"], { encoding: "utf8", windowsHide: true, maxBuffer: 64 * 1024 * 1024, timeout: 60000 });
    let lignes = []; try { lignes = JSON.parse(r.stdout || "[]"); } catch { /* liste illisible : table vide, dite par l'appelant */ }
    for (const l of [].concat(lignes)) if (l && Number.isInteger(l.ProcessId)) table.set(l.ProcessId, { ppid: l.ParentProcessId, debut: l.D || "" });
  } else {
    const r = spawnSync("ps", ["-eo", "pid=,ppid=,stat="], { encoding: "utf8" });
    return tableDepuisPs(r.stdout);
  }
  return table;
}

/**
 * La table des processus lue dans la sortie de `ps -eo pid=,ppid=,stat=` (POSIX) : Map pid → { ppid, debut }. Un processus FINI que son parent n'a pas encore relevé (état « Z », défunt) ne
 * tourne plus : il n'entre pas dans la table. Hypothèse du 24/12/2026, à confirmer par la recette hébergée (Linux) : un enfant arrêté par SIGKILL restait dans la liste tant que son parent, occupé
 * dans la boucle synchrone d'`arreter`, ne l'avait pas relevé, et un arrêt réussi y était dit « non vérifié » (2 cas rouges de `rejouer-preuves-forges.test.mjs` sur la machine hébergée,
 * verts sur un poste Windows, où cet état n'existe pas). Une ligne sans colonne d'état reste lue : l'ancienne forme de la commande.
 */
export function tableDepuisPs(texte) {
  const table = new Map();
  for (const l of String(texte || "").split("\n")) {
    const m = /^\s*(\d+)\s+(\d+)(?:\s+(\S+))?\s*$/.exec(l);
    if (m && !/^Z/i.test(m[3] || "")) table.set(Number(m[1]), { ppid: Number(m[2]), debut: "" });
  }
  return table;
}

/** Les descendants d'un PID dans une table (enfants, petits-enfants…), sans lui. */
export function descendants(table, pid) {
  const sortie = [];
  const vus = new Set([pid]);
  let front = [pid];
  while (front.length) {
    const suivant = [];
    for (const [p, v] of table) if (!vus.has(p) && front.includes(v.ppid)) { vus.add(p); sortie.push(p); suivant.push(p); }
    front = suivant;
  }
  return sortie;
}

/** Le processus de ce PID est-il dans la liste ? Si `debut` est donné et que la liste date le processus, un début différent désigne un PID réutilisé : absent. */
export function present(table, pid, debut = null) {
  const v = table.get(pid);
  if (!v) return false;
  if (debut && v.debut && String(v.debut) !== String(debut)) return false;
  return true;
}

function tuer(pid) {
  if (process.platform === "win32") return spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { encoding: "utf8", windowsHide: true });
  try { process.kill(pid, "SIGKILL"); } catch { /* déjà parti */ }
  return { status: 0 };
}

/**
 * Arrête `pid` ET ses descendants. Sous Windows, `taskkill /T` le fait d'un geste. Ailleurs, un signal ne vise qu'un processus : les descendants se relèvent
 * par la liste, AVANT l'arrêt du parent (orphelins, ils changent de parent et ne se retrouvent plus), et s'arrêtent du plus profond au plus proche.
 * Le fait (TF-3427, machine hébergée, du 14/12 au 24/12/2026) : passé sa durée maximale, le relais n'arrêtait que la commande ; son petit-enfant vivait encore.
 */
function tuerArbre(pid) {
  if (process.platform === "win32") return tuer(pid);
  for (const p of descendants(listerProcessus(), pid).reverse()) tuer(p);
  return tuer(pid);
}

/** Arrête `pid` (et ses descendants avec `arbre`), puis vérifie par la liste. Rend { code, dits: [lignes] }. */
export function arreter(pid, { arbre = false, attenteS = 10, debut = null, lister = listerProcessus, tuerPid = tuer } = {}) {
  const dits = [];
  if (!Number.isInteger(pid) || pid <= 1) return { code: 2, dits: [`PID refusé : « ${pid} »`] };
  if (pid === process.pid || pid === process.ppid) return { code: 2, dits: [`PID ${pid} refusé : c'est ce script ou son parent`] };
  const avant = lister();
  const cibles = [pid, ...(arbre ? descendants(avant, pid) : [])];
  if (!present(avant, pid, debut)) {
    dits.push(`PID ${pid} : déjà absent de la liste des processus${debut ? " (ou réutilisé par un autre processus : début différent)" : ""}`);
    // Ses descendants éventuels sont orphelins : sans --arbre on ne les touche pas, avec --arbre on les arrête (collectés avant).
  }
  for (const p of [...cibles].reverse()) if (present(avant, p, p === pid ? debut : null)) tuerPid(p);
  // TF-2900 (27/11/2026) : une lecture de la liste par PowerShell peut prendre plusieurs secondes sous charge (banc Lighthouse) ; le délai seul laissait
  // alors UNE relecture, faite trop tôt, et un arrêt réussi était dit non vérifié. Le délai ne coupe donc qu'après MIN_LECTURES relectures au moins.
  const t0 = Date.now(), limite = t0 + attenteS * 1000;
  let restants = cibles, lectures = 0;
  for (;;) {
    const apres = lister();
    lectures++;
    restants = cibles.filter((p) => present(apres, p, p === pid ? debut : null));
    if (!restants.length || (lectures >= MIN_LECTURES && Date.now() >= limite)) break;
    attendre(500);
  }
  const duree = ((Date.now() - t0) / 1000).toFixed(1);
  if (restants.length) {
    const qui = restants.map((p) => (p === pid ? `${p} (le processus visé)` : `${p} (descendant)`)).join(", ");
    dits.push(`ENCORE DANS LA LISTE DES PROCESSUS après ${lectures} relecture(s) en ${duree} s (attente demandée : ${attenteS} s) : ${qui} — l'arrêt n'est PAS vérifié ; relancer \`verifier\` pour relire la liste`);
    return { code: 1, dits, cibles, restants, lectures };
  }
  dits.push(`arrêt vérifié par la liste des processus : ${cibles.join(", ")} absent(s)${arbre ? ` (le processus et ${cibles.length - 1} descendant(s))` : ""}`);
  return { code: 0, dits, cibles, restants };
}

/** Le journal des tâches du poste (TF-3140) : une ligne JSON par fin de tâche et par inscription effacée, ajoutée au dossier du registre. Jamais bloquant. */
export const journalTaches = () => join(dossierTaches(), "journal.jsonl");
export function journaliser(evenement) {
  try { mkdirSync(dossierTaches(), { recursive: true }); appendFileSync(journalTaches(), JSON.stringify({ ts: new Date().toISOString(), ...evenement }) + "\n"); } catch { /* journal inaccessible : la tâche n'en dépend pas */ }
}
/** Le système connaît-il ce PID ? Seconde voie, indépendante de la liste PowerShell (EPERM : le processus existe, il n'est pas à nous). */
export function pidVivantSysteme(pid) {
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; }
}

/**
 * Les tâches du registre dont le relais est encore dans la liste. TF-3140 (07/12/2026) : le registre s'était vidé vers 16:15 alors que des processus vivaient — une liste
 * des processus vide ou tronquée (PowerShell coupé à 60 s sous charge) faisait effacer toutes les inscriptions. Une inscription ne s'efface plus que si la liste est lisible
 * ET que le relais en est absent ET que le système ne le connaît pas, ou que la liste le date autrement (PID réutilisé) ; une liste illisible n'efface rien ; chaque
 * effacement est journalisé avec sa raison.
 */
export function tachesActives(lister = listerProcessus, vivantSysteme = pidVivantSysteme) {
  const d = dossierTaches();
  if (!existsSync(d)) return [];
  const table = lister();
  const vivantes = [];
  const efface = (f, j, raison) => { try { rmSync(join(d, f), { force: true }); } catch { /* repris au prochain passage */ } journaliser({ evenement: "inscription_effacee", pid: j?.pid ?? Number(f.slice(0, -5)), commande: String(j?.commande ?? "?").slice(0, 160), raison }); };
  let illisibleDit = false;
  for (const f of readdirSync(d).filter((x) => /^\d+\.json$/.test(x))) {
    let j = null;
    try { j = JSON.parse(readFileSync(join(d, f), "utf8")); } catch { /* inscription en cours d'écriture : comptée vivante par prudence */ vivantes.push({ pid: Number(f.slice(0, -5)), commande: "?" }); continue; }
    if (!Number.isInteger(j.pid)) { efface(f, j, "inscription sans PID"); continue; }
    if (!table.size) {
      vivantes.push(j);
      if (!illisibleDit) { illisibleDit = true; journaliser({ evenement: "liste_illisible", raison: "la liste des processus est vide ou illisible : aucune inscription effacée" }); }
    } else if (present(table, j.pid, j.debut_systeme)) vivantes.push(j);
    else if (table.has(j.pid)) efface(f, j, "PID réutilisé : la liste le date autrement que l'inscription");
    else if (vivantSysteme(j.pid)) { vivantes.push(j); journaliser({ evenement: "inscription_gardee", pid: j.pid, raison: "absent de la liste des processus mais connu du système : liste incomplète, inscription gardée" }); }
    else efface(f, j, "relais absent de la liste des processus et du système");
  }
  return vivantes;
}

/** Fusionne `ajout` dans le fichier de PID, une fois que `lancer` l'a écrit avec CE relais pour PID (au plus 15 s d'attente). */
function completerFichierPid(chemin, pidRelais, ajout) {
  for (let i = 0; i < 60; i++) {
    try { const j = JSON.parse(readFileSync(chemin, "utf8")); if (j.pid === pidRelais) { writeFileSync(chemin, JSON.stringify({ ...j, ...ajout }, null, 1) + "\n"); return; } } catch { /* pas encore écrit */ }
    attendre(250);
  }
}

/** Le relais : lance la commande avec une console MASQUÉE, l'inscrit au registre, la coupe passé la durée maximale, note sa fin. Ne rend la main qu'à la fin de la commande. */
function relais(argv) {
  const sep = argv.indexOf("--");
  const val = (nom) => { const i = argv.slice(0, sep).indexOf(nom); return i >= 0 ? argv[i + 1] : null; };
  const fichierPid = val("--fichier-pid");
  const dureeMin = entierPositif(val("--duree-max-min"), dureeMaxMinParDefaut());
  const [cmd, ...args] = argv.slice(sep + 1);
  const enfant = spawn(cmd, args, { stdio: "inherit", windowsHide: true, cwd: process.cwd() });
  const d = dossierTaches();
  const inscription = join(d, `${process.pid}.json`);
  try {
    mkdirSync(d, { recursive: true });
    writeFileSync(inscription, JSON.stringify({ pid: process.pid, pid_commande: enfant.pid ?? null, commande: [cmd, ...args].join(" "), debut: new Date().toISOString(), debut_systeme: listerProcessus().get(process.pid)?.debut || null, duree_max_min: dureeMin, fichier_pid: fichierPid }, null, 1) + "\n");
  } catch { /* registre inaccessible : la tâche tourne, sans compter au plafond */ }
  let coupe = false, fini = false;
  const minuteur = setTimeout(() => { coupe = true; if (enfant.pid) tuerArbre(enfant.pid); }, dureeMin * 60000);
  const debutMs = Date.now();
  const finir = (code, erreur, signal) => {
    if (fini) return; fini = true;
    clearTimeout(minuteur);
    try { rmSync(inscription, { force: true }); } catch { /* effacée au prochain relevé du registre */ }
    // TF-3140 : la fin de chaque tâche est journalisée (code, signal), pour que la fin d'une tâche ne se déduise plus de l'absence de son inscription.
    journaliser({ evenement: "fin_de_tache", pid: process.pid, pid_commande: enfant.pid ?? null, commande: [cmd, ...args].join(" ").slice(0, 160), code_sortie: code ?? null, signal: signal ?? null, duree_s: Math.round((Date.now() - debutMs) / 1000), ...(coupe ? { arret: "duree_max" } : {}), ...(erreur ? { erreur } : {}) });
    if (fichierPid) completerFichierPid(fichierPid, process.pid, { fin: new Date().toISOString(), code_sortie: code, ...(signal ? { signal } : {}), ...(coupe ? { arret: "duree_max", duree_max_min: dureeMin } : {}), ...(erreur ? { erreur } : {}) });
    process.exit(code ?? 127);
  };
  enfant.on("error", (e) => finir(null, `la commande « ${cmd} » n'a pas démarré : ${e.code || e.message}`));
  enfant.on("exit", (code, signal) => finir(code, undefined, signal));
}

function lirePid(a) {
  const f = a.indexOf("--fichier-pid");
  if (f >= 0 && a[f + 1]) {
    const chemin = resolve(a[f + 1]);
    if (!existsSync(chemin)) return { erreur: `fichier de PID absent : ${chemin}` };
    try { const j = JSON.parse(readFileSync(chemin, "utf8")); if (Number.isInteger(j.pid)) return { pid: j.pid, debut: j.debut_systeme || null }; } catch { /* dit ci-dessous */ }
    return { erreur: `fichier de PID illisible : ${chemin}` };
  }
  const k = a.indexOf("--pid");
  if (k >= 0 && /^\d+$/.test(a[k + 1] || "")) return { pid: Number(a[k + 1]), debut: null };
  return { erreur: "attend --pid <n> (entier) ou --fichier-pid <fichier>" };
}

export function principal(argv, sortie = (t) => process.stdout.write(t + "\n"), erreur = (t) => process.stderr.write(t + "\n")) {
  const mode = argv[0];
  const usage = (m) => { erreur(`processus-par-pid : ${m}\nusage : lancer --fichier-pid <f> [--sortie <fichier>] [--duree-max-min <n>] -- <commande> | arreter (--pid <n> | --fichier-pid <f>) [--arbre] [--attente-s <n>] | verifier (--pid <n> | --fichier-pid <f>) | lister | tout-arreter`); return 2; };
  if (mode === "lister" || mode === "tout-arreter") {
    const actives = tachesActives();
    if (mode === "lister" || !actives.length) { sortie(actives.length ? actives.map((t) => `${t.pid} depuis ${t.debut || "?"} (coupée après ${t.duree_max_min ?? "?"} min) : ${String(t.commande).slice(0, 160)}`).join("\n") : "aucune tâche vivante au registre"); return 0; }
    let code = 0;
    for (const t of actives) { const r = arreter(t.pid, { arbre: true, debut: t.debut_systeme || null }); if (r.code) code = 1; for (const d of r.dits) (r.code === 0 ? sortie : erreur)(`${t.pid} : ${d}`); }
    tachesActives(); // efface les inscriptions des relais arrêtés
    return code;
  }
  if (mode === "lancer") {
    const sep = argv.indexOf("--");
    const f = argv.indexOf("--fichier-pid");
    if (sep < 0 || sep === argv.length - 1) return usage("lancer attend `-- <commande> [arguments]` après les options");
    if (f < 0 || !argv[f + 1] || argv[f + 1] === "--") return usage("lancer attend --fichier-pid <fichier> : un PID qui n'est pas noté ne s'arrête pas par son PID");
    const c = argv.indexOf("--cwd");
    const [cmd, ...args] = argv.slice(sep + 1);
    // TF-3081 : `--sortie <fichier>` (cherchée avant `--` seulement : après, c'est un argument de la commande) redirige sa sortie standard et d'erreur vers ce fichier, repris à zéro.
    const s = argv.slice(0, sep).indexOf("--sortie");
    let sortieFichier = null, fd = null;
    if (s >= 0) {
      const v = argv[s + 1];
      if (!v || v === "--" || v.startsWith("--")) return usage("--sortie attend un fichier : `--sortie <fichier>` avant le `--`");
      sortieFichier = resolve(v);
      try { fd = openSync(sortieFichier, "w"); } catch (e) { return usage(`--sortie : fichier « ${sortieFichier} » non ouvrable (${e.code || e.message})`); }
    }
    const dm = argv.slice(0, sep).indexOf("--duree-max-min");
    if (dm >= 0 && !nombrePositif(argv[dm + 1])) { if (fd !== null) closeSync(fd); return usage("--duree-max-min attend un nombre de minutes positif (0.5 = 30 s)"); }
    const dureeMin = dm >= 0 ? Number(argv[dm + 1]) : dureeMaxMinParDefaut();
    const actives = tachesActives();
    if (actives.length >= tachesMax()) {
      if (fd !== null) closeSync(fd);
      erreur(`processus-par-pid : lancement REFUSÉ — ${actives.length} tâche(s) déjà vivante(s) au registre du poste, plafond ${tachesMax()} (FORGE_TACHES_MAX). Attendre leur fin, ou les voir par \`lister\` et les arrêter par \`arreter --pid <n> --arbre\` ou \`tout-arreter\`.\n${actives.map((t) => `  ${t.pid} : ${String(t.commande).slice(0, 140)}`).join("\n")}`);
      return 3;
    }
    const fichierPid = resolve(argv[f + 1]);
    // Le relais, détaché, survit à ce script ; la commande, lancée par lui avec windowsHide, a une console masquée que ses descendants héritent.
    const enfant = spawn(process.execPath, [SCRIPT, "relais", "--fichier-pid", fichierPid, "--duree-max-min", String(dureeMin), "--", cmd, ...args],
      { detached: true, stdio: fd === null ? "ignore" : ["ignore", fd, fd], windowsHide: true, cwd: c >= 0 ? resolve(argv[c + 1]) : process.cwd(), env: envDuLancement() });
    if (fd !== null) closeSync(fd);
    if (!enfant.pid) return usage(`le relais de la commande « ${cmd} » n'a pas démarré`);
    const table = listerProcessus();
    writeFileSync(fichierPid, JSON.stringify({ pid: enfant.pid, commande: [cmd, ...args].join(" "), debut: new Date().toISOString(), debut_systeme: table.get(enfant.pid)?.debut || null, relais: true, duree_max_min: dureeMin, ...(sortieFichier ? { sortie: sortieFichier } : {}) }, null, 1) + "\n");
    enfant.unref();
    sortie(String(enfant.pid));
    return 0;
  }
  if (mode === "arreter" || mode === "verifier") {
    const p = lirePid(argv);
    if (p.erreur) return usage(p.erreur);
    if (mode === "verifier") { const la = present(listerProcessus(), p.pid, p.debut); sortie(la ? `présent : PID ${p.pid} figure dans la liste des processus` : `absent : PID ${p.pid} ne figure pas dans la liste des processus`); return la ? 1 : 0; }
    const i = argv.indexOf("--attente-s");
    const attenteS = i >= 0 && /^\d+$/.test(argv[i + 1] || "") ? Number(argv[i + 1]) : 10;
    const r = arreter(p.pid, { arbre: argv.includes("--arbre"), attenteS, debut: p.debut });
    for (const d of r.dits) (r.code === 0 ? sortie : erreur)(d);
    return r.code;
  }
  return usage(`mode inconnu « ${mode ?? ""} »`);
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === resolve(SCRIPT).toLowerCase()) {
  if (process.argv[2] === "relais") relais(process.argv.slice(3)); // rend la main par process.exit à la fin de la commande
  else process.exit(principal(process.argv.slice(2)));
}
