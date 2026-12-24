#!/usr/bin/env node
/**
 * processus-par-pid.test.mjs — lancer en notant le PID, arrêter par ce PID, vérifier par la liste des processus (TF-2731, TF-2689, 22/11/2026).
 *
 * Processus RÉELS, tous lancés par ce banc et visés par leur seul PID noté (jamais par un nom ni un motif de ligne de commande, c'est la règle même
 * qu'il éprouve) : un enfant node qui lance lui-même un petit-enfant node. Sens vert : `lancer` note le PID, `verifier` le voit présent, `arreter --arbre`
 * arrête l'enfant ET le petit-enfant et le dit vérifié par la liste, un PID déjà parti est « déjà absent » (exit 0). Sens rouge : un arrêt qui ne marche pas
 * (la tâche déclarée arrêtée, le processus vivant : TF-2731) rend exit 1 « ENCORE DANS LA LISTE » et non un faux succès ; ce script refuse de viser lui-même ou
 * son parent ; un lancement sans fichier de PID, un PID absent des arguments, un mode inconnu sont refusés (exit 2). Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn, spawnSync } from "node:child_process";
import { arreter, descendants, envDuLancement, listerProcessus, MASQUE_PYTHON, present, tableDepuisPs, tachesActives } from "./processus-par-pid.mjs";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "processus-par-pid.mjs");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const att = (c, m) => { if (!c) throw new Error(m); };
const jouer = (...args) => { const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", windowsHide: true, timeout: 120000 }); return { code: r.status, out: r.stdout || "", err: r.stderr || "" }; };
const attendre = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

const base = mkdtempSync(join(tmpdir(), "processus-par-pid-"));
process.env.FORGE_TACHES_DIR = join(base, "taches");   // registre des tâches du banc, jamais celui du poste
delete process.env.FORGE_TACHES_MAX; delete process.env.FORGE_TACHE_DUREE_MAX_MIN;
const aTuer = new Set();   // les PID que CE banc a lancés : nettoyés à la fin, par PID
const ENFANT = join(base, "enfant.js"), PETIT = join(base, "petit-enfant.pid");
writeFileSync(ENFANT, `
const { spawn } = require("node:child_process");
const { writeFileSync } = require("node:fs");
const p = spawn(process.execPath, ["-e", "setInterval(()=>{},1000)"], { stdio: "ignore", windowsHide: true });
writeFileSync(${JSON.stringify(PETIT)}, String(p.pid));
setInterval(() => {}, 1000);
`, "utf8");

try {
  const fichierPid = join(base, "pid.json");
  let pid = null, petit = null;
  check("vert — `lancer` note le PID dans le fichier, l'imprime, et le processus est dans la liste des processus", () => {
    const r = jouer("lancer", "--fichier-pid", fichierPid, "--", process.execPath, ENFANT);
    att(r.code === 0 && /^\d+$/.test(r.out.trim()), `exit ${r.code} : ${r.out}${r.err}`);
    pid = Number(r.out.trim()); aTuer.add(pid);
    const note = JSON.parse(readFileSync(fichierPid, "utf8"));
    att(note.pid === pid && /enfant\.js/.test(note.commande) && !Number.isNaN(Date.parse(note.debut)), `fichier de PID : ${JSON.stringify(note)}`);
    for (let i = 0; i < 40 && !existsSync(PETIT); i++) attendre(250);
    att(existsSync(PETIT), "le petit-enfant ne s'est pas lancé");
    petit = Number(readFileSync(PETIT, "utf8")); aTuer.add(petit);
    const t = listerProcessus();
    att(present(t, pid) && present(t, petit), "l'enfant ou le petit-enfant est absent de la liste juste après le lancement");
    att(descendants(t, pid).includes(petit), "le petit-enfant n'est pas un descendant de l'enfant dans la liste");
  });
  check("vert — `verifier` dit « présent » (exit 1) tant que le processus vit : le statut d'une tâche n'est pas la liste des processus", () => {
    const r = jouer("verifier", "--fichier-pid", fichierPid);
    att(r.code === 1 && /présent/.test(r.out), `exit ${r.code} : ${r.out}${r.err}`);
  });
  check("rouge — un arrêt qui ne marche pas (la tâche « arrêtée », le processus vivant, TF-2731) rend exit 1 « ENCORE DANS LA LISTE », jamais un faux succès", () => {
    const r = arreter(pid, { arbre: true, attenteS: 1, tuerPid: () => {} });
    att(r.code === 1 && r.restants.includes(pid) && /ENCORE DANS LA LISTE DES PROCESSUS/.test(r.dits.join("\n")) && /n'est PAS vérifié/.test(r.dits.join("\n")), `${r.code} ${r.dits.join(" | ")}`);
    att(present(listerProcessus(), pid), "le banc a tué le processus alors que l'arrêt était un faux");
  });
  check("vert — TF-2900 : une liste qui se met à jour avec retard (présent aux 2 premières relectures, absent à la 3e) rend l'arrêt vérifié, même sans délai d'attente", () => {
    let n = 0;
    const lister = () => { n++; return n <= 3 ? new Map([[4242, { ppid: 1, debut: "" }]]) : new Map(); };   // 1 lecture avant l'arrêt, puis 2 relectures en retard
    const r = arreter(4242, { attenteS: 0, lister, tuerPid: () => {} });
    att(r.code === 0 && /arrêt vérifié/.test(r.dits.join("\n")), `${r.code} ${r.dits.join(" | ")} (lectures : ${n})`);
  });
  check("rouge — TF-2900 : un processus qui reste rend exit 1 après au moins 3 relectures, et le message dit le nombre de relectures et qui reste", () => {
    const lister = () => new Map([[4243, { ppid: 1, debut: "" }]]);
    const r = arreter(4243, { attenteS: 0, lister, tuerPid: () => {} });
    att(r.code === 1 && r.lectures >= 3 && /3 relecture\(s\)/.test(r.dits.join("\n")) && /le processus visé/.test(r.dits.join("\n")), `${r.code} ${r.dits.join(" | ")}`);
  });
  check("vert — `arreter --pid <n> --arbre` arrête l'enfant ET le petit-enfant, puis le vérifie par la liste (exit 0) ; le remède se joue sur de vrais processus", () => {
    const r = jouer("arreter", "--fichier-pid", fichierPid, "--arbre", "--attente-s", "20");
    att(r.code === 0 && /arrêt vérifié par la liste des processus/.test(r.out), `exit ${r.code} : ${r.out}${r.err}`);
    const t = listerProcessus();
    att(!present(t, pid) && !present(t, petit), `l'enfant ${pid} ou le petit-enfant ${petit} figure encore dans la liste`);
    const v = jouer("verifier", "--fichier-pid", fichierPid);
    att(v.code === 0 && /absent/.test(v.out), `verifier après l'arrêt : exit ${v.code} ${v.out}`);
  });
  check("vert — arrêter un PID déjà parti est « déjà absent » (exit 0), sans erreur ni arrêt d'un autre processus", () => {
    const r = jouer("arreter", "--pid", String(pid));
    att(r.code === 0 && /déjà absent/.test(r.out + r.err), `exit ${r.code} : ${r.out}${r.err}`);
  });
  // TF-3081 : `--sortie <fichier>` garde la sortie standard et d'erreur de la commande détachée (sans elle, elles étaient perdues : 8 minutes d'un agent).
  const BAVARD = join(base, "bavard.js");
  writeFileSync(BAVARD, `console.log("SORTIE-STANDARD " + process.argv.slice(2).join(" "));\nconsole.error("SORTIE-ERREUR");\n`, "utf8");
  const lireQuand = (f, motifs) => { for (let i = 0; i < 40; i++) { const t = existsSync(f) ? readFileSync(f, "utf8") : ""; if (motifs.every((m) => m.test(t))) return t; attendre(250); } return existsSync(f) ? readFileSync(f, "utf8") : ""; };
  check("vert — TF-3081 : `lancer --sortie <fichier>` recueille la sortie standard ET d'erreur de la commande, et la note au fichier de PID", () => {
    const sortie = join(base, "sortie.log"), pidS = join(base, "pid-sortie.json");
    writeFileSync(sortie, "ANCIEN-CONTENU\n", "utf8");
    const r = jouer("lancer", "--fichier-pid", pidS, "--sortie", sortie, "--", process.execPath, BAVARD, "un", "deux");
    att(r.code === 0 && /^\d+$/.test(r.out.trim()), `exit ${r.code} : ${r.out}${r.err}`);
    aTuer.add(Number(r.out.trim()));
    const t = lireQuand(sortie, [/SORTIE-STANDARD un deux/, /SORTIE-ERREUR/]);
    att(/SORTIE-STANDARD un deux/.test(t) && /SORTIE-ERREUR/.test(t), `la sortie n'a pas été recueillie : « ${t} »`);
    att(!/ANCIEN-CONTENU/.test(t), "le fichier de sortie n'est pas repris à zéro à chaque lancement");
    const note = JSON.parse(readFileSync(pidS, "utf8"));
    att(note.pid === Number(r.out.trim()) && note.sortie === sortie, `fichier de PID : ${JSON.stringify(note)}`);
  });
  check("vert — TF-3081 : sans `--sortie`, rien ne change (pas de fichier créé, pas de clé `sortie` au fichier de PID), et un `--sortie` placé après `--` reste un argument de la commande", () => {
    const pidN = join(base, "pid-nu.json"), piege = join(base, "ne-doit-pas-exister.log");
    const r = jouer("lancer", "--fichier-pid", pidN, "--", process.execPath, BAVARD, "--sortie", piege);
    att(r.code === 0 && /^\d+$/.test(r.out.trim()), `exit ${r.code} : ${r.out}${r.err}`);
    aTuer.add(Number(r.out.trim()));
    attendre(2000);
    const note = JSON.parse(readFileSync(pidN, "utf8"));
    const permises = new Set(["commande", "debut", "debut_systeme", "pid", "relais", "duree_max_min", "fin", "code_sortie"]);
    att(!("sortie" in note) && Object.keys(note).every((k) => permises.has(k)), `fichier de PID modifié : ${JSON.stringify(note)}`);
    att(!existsSync(piege), "un `--sortie` placé après `--` a été pris pour l'option de l'outil");
  });
  check("rouge — TF-3081 : `--sortie` sans valeur, ou vers un dossier qui n'existe pas, est refusé (exit 2) et ne lance rien", () => {
    const pidR = join(base, "pid-refus.json");
    const sansValeur = jouer("lancer", "--fichier-pid", pidR, "--sortie", "--", process.execPath, BAVARD);
    att(sansValeur.code === 2 && /--sortie/.test(sansValeur.err), `sans valeur : exit ${sansValeur.code} ${sansValeur.err}`);
    const dossierAbsent = jouer("lancer", "--fichier-pid", pidR, "--sortie", join(base, "absent", "s.log"), "--", process.execPath, BAVARD);
    att(dossierAbsent.code === 2 && /--sortie/.test(dossierAbsent.err), `dossier absent : exit ${dossierAbsent.code} ${dossierAbsent.err}`);
    att(!existsSync(pidR), "un lancement refusé a quand même écrit le fichier de PID");
  });
  // 06/12/2026 : le relais. Une commande détachée n'avait pas de console ; ses enfants console ouvraient une fenêtre chacun, et rien ne bornait sa durée.
  const lireNote = (f, cle) => { for (let i = 0; i < 80; i++) { try { const j = JSON.parse(readFileSync(f, "utf8")); if (cle in j) return j; } catch { /* pas encore */ } attendre(250); } return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {}; };
  if (process.platform === "win32") {
    const consoles = () => { const r = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", "$a = Get-CimInstance Win32_Process; $s = @($a | ? { $_.Name -eq 'svchost.exe' } | % { $_.ProcessId }); @($a | ? { $_.Name -eq 'OpenConsole.exe' -and $s -contains $_.ParentProcessId } | % { $_.ProcessId }) -join ';'"], { encoding: "utf8", windowsHide: true }); return new Set(String(r.stdout || "").trim().split(";").filter(Boolean)); };
    check("vert — 06/12/2026 : une commande lancée qui lance elle-même un programme console SANS le masquer n'ouvre AUCUNE fenêtre (console masquée héritée), et son code de sortie est noté", () => {
      const pidF = join(base, "pid-fenetre.json");
      const avant = consoles();
      const r = jouer("lancer", "--fichier-pid", pidF, "--", "cmd.exe", "/d", "/c", "cmd.exe /d /c ping -n 3 127.0.0.1 >nul & exit 7");
      att(r.code === 0, `exit ${r.code} : ${r.out}${r.err}`);
      aTuer.add(Number(r.out.trim()));
      attendre(1500);
      const neuves = [...consoles()].filter((x) => !avant.has(x));
      const note = lireNote(pidF, "code_sortie");
      att(neuves.length === 0, `${neuves.length} fenêtre(s) de console neuve(s) pendant la commande (OpenConsole ${neuves.join(", ")})`);
      att(note.code_sortie === 7 && note.relais === true, `fichier de PID : ${JSON.stringify(note)}`);
    });
  }
  // 07/12/2026 (TF-3094, reste 2) : le masque Python, activé par l'environnement de la commande lancée, jamais par une écriture dans l'installation de Python.
  // TF-3427 (24/12/2026) : un cas que ce système ne joue pas se déclare, pour que le cliquet du harnais ne le compte pas perdu (TF-1434).
  if (process.platform !== "win32") console.log("  [NON JOUÉ] 1 cas — console masquée héritée (06/12/2026) : une fenêtre de console ne se masque que sous Windows");
  check("vert — 07/12/2026 : `envDuLancement` met le masque Python en tête de PYTHONPATH sous Windows (celui d'origine suit, une seule fois), sans modifier l'environnement reçu ; `FORGE_SANS_FENETRE_PYTHON=0` et un autre système le laissent intact", () => {
    const origine = { PYTHONPATH: ["/autre", "/encore"].join(delimiter), PATH: "x" };
    const w = envDuLancement(origine, "win32");
    att(w.PYTHONPATH === [MASQUE_PYTHON, "/autre", "/encore"].join(delimiter) && w.PATH === "x", `en-tête ou reste perdu : ${w.PYTHONPATH}`);
    att(origine.PYTHONPATH === ["/autre", "/encore"].join(delimiter), "l'environnement reçu a été modifié");
    att(w.PYTHONPATH.split(MASQUE_PYTHON).length === 2 && envDuLancement(w, "win32").PYTHONPATH === w.PYTHONPATH, "le masque est posé deux fois");
    att(envDuLancement({}, "win32").PYTHONPATH === MASQUE_PYTHON, "sans PYTHONPATH d'origine, le masque seul");
    att(envDuLancement({ FORGE_SANS_FENETRE_PYTHON: "0" }, "win32").PYTHONPATH === undefined, "FORGE_SANS_FENETRE_PYTHON=0 n'a pas retiré le masque");
    att(envDuLancement({ PYTHONPATH: "/a" }, "linux").PYTHONPATH === "/a", "le masque est posé hors Windows");
    att(existsSync(join(MASQUE_PYTHON, "sitecustomize.py")), `le dossier du masque n'a pas de sitecustomize.py : ${MASQUE_PYTHON}`);
  });
  if (process.platform === "win32") {
    const python = process.env.FORGE_PYTHON || "python";
    const marqueur = (nom, env) => {
      // `-s` : pas de dossier utilisateur, donc aucun usercustomize.py installé sur le poste ne masque la mesure ; seul PYTHONPATH peut charger le masque.
      const pidP = join(base, `pid-${nom}.json`), sortieP = join(base, `sortie-${nom}.txt`);
      const r = spawnSync(process.execPath, [SCRIPT, "lancer", "--fichier-pid", pidP, "--sortie", sortieP, "--", python, "-s", "-c", "import subprocess; print('MASQUE=' + str(getattr(subprocess.Popen, '_sans_fenetre', False)))"], { encoding: "utf8", windowsHide: true, env });
      att(r.status === 0, `lancer : exit ${r.status} ${r.stdout}${r.stderr}`);
      aTuer.add(Number(r.stdout.trim()));
      return lireQuand(sortieP, [/MASQUE=/]).trim();
    };
    const sansTache = { ...process.env }; delete sansTache.PYTHONPATH; delete sansTache.FORGE_SANS_FENETRE_PYTHON;
    check("vert — 07/12/2026 : un Python lancé par `lancer` charge le masque par PYTHONPATH (subprocess.Popen enveloppé), sans dossier utilisateur ni écriture dans Python", () => {
      const t = marqueur("masque-actif", sansTache);
      att(t === "MASQUE=True", `le masque n'est pas chargé : « ${t} »`);
    });
    check("rouge — 07/12/2026 : avec `FORGE_SANS_FENETRE_PYTHON=0` le même Python ne charge pas le masque (le témoin : sans la variable, rien d'autre ne le charge)", () => {
      const t = marqueur("masque-coupe", { ...sansTache, FORGE_SANS_FENETRE_PYTHON: "0" });
      att(t === "MASQUE=False", `le masque est chargé malgré FORGE_SANS_FENETRE_PYTHON=0 : « ${t} »`);
    });
    check("vert — 07/12/2026 : un sitecustomize déjà présent sur le PYTHONPATH d'origine est chargé à son tour (le masque ne le recouvre pas)", () => {
      const autre = join(base, "autre-sitecustomize"), preuve = join(base, "autre-charge.txt");
      mkdirSync(autre);
      writeFileSync(join(autre, "sitecustomize.py"), `open(${JSON.stringify(preuve)}, "w").write("charge")\n`, "utf8");
      const t = marqueur("masque-chaine", { ...sansTache, PYTHONPATH: autre });
      att(t === "MASQUE=True" && existsSync(preuve) && readFileSync(preuve, "utf8") === "charge", `masque : « ${t} », sitecustomize d'origine chargé : ${existsSync(preuve)}`);
    });
    check("vert — 07/12/2026 : avec le masque, la sortie d'un programme console lancé par le Python de la commande, non redirigée, reste dans `--sortie`, et son code de retour passe", () => {
      const pidE = join(base, "pid-enfant-sortie.json"), sortieE = join(base, "enfant-sortie.txt");
      const code = "import subprocess; r = subprocess.run(['cmd.exe', '/d', '/c', 'echo ENFANT-VU & exit 5']); print('CODE=' + str(r.returncode))";
      const r = spawnSync(process.execPath, [SCRIPT, "lancer", "--fichier-pid", pidE, "--sortie", sortieE, "--", python, "-s", "-c", code], { encoding: "utf8", windowsHide: true, env: sansTache });
      att(r.status === 0, `lancer : exit ${r.status} ${r.stdout}${r.stderr}`);
      aTuer.add(Number(r.stdout.trim()));
      const t = lireQuand(sortieE, [/ENFANT-VU/, /CODE=5/]);
      att(/ENFANT-VU/.test(t) && /CODE=5/.test(t), `sortie de l'enfant perdue ou code faux : « ${t.trim()} »`);
    });
    check("vert — 07/12/2026 : bout en bout, un Python SANS console (une racine lancée hors de `lancer`, la condition du défaut) qui reçoit `envDuLancement()` lance un Python enfant SANS fenêtre de console ; témoin : sans le masque, l'enfant en a une", () => {
      // Observable : `GetConsoleWindow` de l'enfant. Un enfant lancé sans CREATE_NO_WINDOW par une racine sans console reçoit une console neuve (la fenêtre vide du défaut) ; avec le drapeau, aucune.
      // Le compte des OpenConsole sous svchost, que le banc d'installation utilise, ne voit le défaut que sous Windows Terminal : le 07/12/2026 il rendait 0 sans masque, donc ne prouvait rien.
      const enfantAUneFenetre = (env, nom) => {
        const script = join(base, `racine-${nom}.py`), res = join(base, `racine-${nom}.txt`);
        writeFileSync(script, `import subprocess, sys\nr = subprocess.run([sys.executable, "-c", "import ctypes; print(ctypes.windll.kernel32.GetConsoleWindow() != 0)"], capture_output=True, text=True)\nopen(sys.argv[1], "w").write(r.stdout.strip())\n`, "utf8");
        spawn(python, ["-s", script, res], { detached: true, stdio: "ignore", windowsHide: true, env }).unref();
        return lireQuand(res, [/True|False/]).trim();
      };
      const avec = enfantAUneFenetre(envDuLancement(sansTache), "avec");
      att(avec === "False", `avec le masque, l'enfant a une fenêtre de console : « ${avec} »`);
      const sans = enfantAUneFenetre(sansTache, "sans");
      att(sans === "True", `témoin sans masque : « ${sans} » (le défaut ne se reproduit pas : la mesure ne prouve rien)`);
    });
  }
  if (process.platform !== "win32") console.log("  [NON JOUÉ] 5 cas — masque Python par PYTHONPATH (07/12/2026) : le masque ne se pose que sous Windows");
  check("vert — 06/12/2026 : passé `--duree-max-min`, le relais coupe la commande ET ses descendants, et le note (`arret: duree_max`)", () => {
    const pidD = join(base, "pid-duree.json"), petitD = join(base, "petit-duree.pid");
    const enfantD = join(base, "enfant-duree.js");
    writeFileSync(enfantD, `const p = require("node:child_process").spawn(process.execPath, ["-e", "setInterval(()=>{},1000)"], { stdio: "ignore" }); require("node:fs").writeFileSync(${JSON.stringify(petitD)}, String(p.pid)); setInterval(() => {}, 1000);\n`, "utf8");
    const r = jouer("lancer", "--fichier-pid", pidD, "--duree-max-min", "0.05", "--", process.execPath, enfantD);
    att(r.code === 0, `exit ${r.code} : ${r.out}${r.err}`);
    const relaisPid = Number(r.out.trim()); aTuer.add(relaisPid);
    for (let i = 0; i < 40 && !existsSync(petitD); i++) attendre(250);
    const petitPid = Number(readFileSync(petitD, "utf8")); aTuer.add(petitPid);
    const note = lireNote(pidD, "fin");
    att(note.arret === "duree_max", `le relais n'a pas coupé la commande : ${JSON.stringify(note)}`);
    attendre(1000);
    const t = listerProcessus();
    att(!present(t, relaisPid) && !present(t, petitPid), `encore dans la liste : relais ${present(t, relaisPid)}, petit-enfant ${present(t, petitPid)}`);
  });
  check("rouge — 06/12/2026 : au plafond de tâches vivantes (FORGE_TACHES_MAX), `lancer` refuse (exit 3) sans rien lancer ; `lister` les nomme, `tout-arreter` les arrête et le vérifie", () => {
    const longue = (n) => jouer("lancer", "--fichier-pid", join(base, `pid-plafond-${n}.json`), "--", process.execPath, "-e", "setInterval(()=>{},1000)");
    const a = longue(1), b = longue(2);
    att(a.code === 0 && b.code === 0, `lancements : ${a.code} ${a.err} / ${b.code} ${b.err}`);
    aTuer.add(Number(a.out.trim())); aTuer.add(Number(b.out.trim()));
    attendre(2500); // les relais s'inscrivent au registre
    process.env.FORGE_TACHES_MAX = "2";
    try {
      const c = longue(3);
      att(c.code === 3 && /REFUSÉ/.test(c.err) && !existsSync(join(base, "pid-plafond-3.json")), `au plafond : exit ${c.code} ${c.err}`);
    } finally { delete process.env.FORGE_TACHES_MAX; }
    const l = jouer("lister");
    att(l.code === 0 && l.out.includes(a.out.trim()) && l.out.includes(b.out.trim()), `lister : ${l.out}${l.err}`);
    const s = jouer("tout-arreter");
    att(s.code === 0 && /arrêt vérifié/.test(s.out), `tout-arreter : exit ${s.code} ${s.out}${s.err}`);
    const t = listerProcessus();
    att(!present(t, Number(a.out.trim())) && !present(t, Number(b.out.trim())), "une tâche survit à tout-arreter");
    att(/aucune tâche vivante/.test(jouer("lister").out), "le registre garde une tâche arrêtée");
  });
  // TF-3140 (07/12/2026) : le registre des tâches s'était vidé vers 16:15 alors que des processus vivaient. Un registre à part, `FORGE_TACHES_DIR` posé le temps du cas.
  const avecRegistre = (nom, fn) => {
    const dossier = join(base, `taches-${nom}`), ancien = process.env.FORGE_TACHES_DIR;
    mkdirSync(dossier, { recursive: true }); process.env.FORGE_TACHES_DIR = dossier;
    try { fn(dossier); } finally { process.env.FORGE_TACHES_DIR = ancien; }
  };
  const inscrire = (dossier, pid, debut_systeme) => { const f = join(dossier, `${pid}.json`); writeFileSync(f, JSON.stringify({ pid, commande: "relais du banc", debut: new Date().toISOString(), debut_systeme }) + "\n"); return f; };
  const lignesJournal = (dossier) => (existsSync(join(dossier, "journal.jsonl")) ? readFileSync(join(dossier, "journal.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
  check("rouge — 07/12/2026 (TF-3140) : une liste des processus vide ou tronquée n'efface PAS l'inscription d'un relais vivant (le registre ne se vide pas pendant que des processus vivent)", () => {
    avecRegistre("liste-vide", (dossier) => {
      const f = inscrire(dossier, process.pid, "debut-quelconque");
      const vide = tachesActives(() => new Map());
      att(vide.length === 1 && existsSync(f), `liste vide : ${vide.length} tâche(s) rendue(s), inscription ${existsSync(f) ? "gardée" : "EFFACÉE alors que le relais vit"}`);
      const tronquee = tachesActives(() => new Map([[4242424, { ppid: 1, debut: "d" }]]));
      att(tronquee.length === 1 && existsSync(f), `liste tronquée (le relais n'y figure pas, le système le connaît) : ${tronquee.length} tâche(s), inscription ${existsSync(f) ? "gardée" : "EFFACÉE alors que le relais vit"}`);
    });
  });
  check("vert — 07/12/2026 (TF-3140) : un relais mort (absent de la liste lisible et du système) et un PID réutilisé (la liste le date autrement) voient toujours leur inscription effacée", () => {
    avecRegistre("mort", (dossier) => {
      const mort = spawnSync(process.execPath, ["-e", "1"], { windowsHide: true }).pid;
      const fMort = inscrire(dossier, mort, "d1"), fReutilise = inscrire(dossier, process.pid, "debut-d-avant");
      const vivantes = tachesActives(() => new Map([[process.pid, { ppid: 1, debut: "debut-d-aujourd-hui" }], [4242424, { ppid: 1, debut: "d" }]]));
      att(vivantes.length === 0 && !existsSync(fMort) && !existsSync(fReutilise), `${vivantes.length} vivante(s) ; relais mort ${existsSync(fMort) ? "gardé" : "effacé"}, PID réutilisé ${existsSync(fReutilise) ? "gardé" : "effacé"}`);
    });
  });
  check("rouge — 07/12/2026 (TF-3140) : un effacement d'inscription et une inscription gardée malgré une liste incomplète sont journalisés avec leur raison", () => {
    avecRegistre("journal-registre", (dossier) => {
      const mort = spawnSync(process.execPath, ["-e", "1"], { windowsHide: true }).pid;
      inscrire(dossier, mort, "d1"); inscrire(dossier, process.pid, "d2");
      tachesActives(() => new Map([[4242424, { ppid: 1, debut: "d" }]]));
      const l = lignesJournal(dossier);
      att(l.some((x) => x.evenement === "inscription_effacee" && x.pid === mort && /absent de la liste/.test(x.raison)), `effacement non journalisé : ${JSON.stringify(l)}`);
      att(l.some((x) => x.evenement === "inscription_gardee" && x.pid === process.pid && /liste incomplète/.test(x.raison)), `inscription gardée non journalisée : ${JSON.stringify(l)}`);
    });
  });
  check("rouge — 07/12/2026 (TF-3140) : la fin de chaque tâche est journalisée (code de sortie, signal, durée), la coupe passé la durée maximale aussi", () => {
    const pidF = join(base, "pid-fin-7.json");
    const r = jouer("lancer", "--fichier-pid", pidF, "--", process.execPath, "-e", "process.exit(7)");
    att(r.code === 0, `lancer : exit ${r.code} ${r.err}`);
    const relaisPid = Number(r.out.trim()); aTuer.add(relaisPid);
    const note = lireNote(pidF, "fin");
    att(note.code_sortie === 7, `fichier de PID : ${JSON.stringify(note)}`);
    const dossier = process.env.FORGE_TACHES_DIR;
    let ligne = null;
    for (let i = 0; i < 40 && !ligne; i++) { ligne = lignesJournal(dossier).find((x) => x.evenement === "fin_de_tache" && x.pid === relaisPid); if (!ligne) attendre(250); }
    att(ligne && ligne.code_sortie === 7 && "signal" in ligne && Number.isInteger(ligne.duree_s), `fin non journalisée : ${JSON.stringify(lignesJournal(dossier).slice(-3))}`);
    const pidC = join(base, "pid-fin-coupee.json");
    const c = jouer("lancer", "--fichier-pid", pidC, "--duree-max-min", "0.05", "--", process.execPath, "-e", "setInterval(()=>{},1000)");
    att(c.code === 0, `lancer : exit ${c.code} ${c.err}`);
    const coupePid = Number(c.out.trim()); aTuer.add(coupePid);
    lireNote(pidC, "fin");
    let coupee = null;
    for (let i = 0; i < 40 && !coupee; i++) { coupee = lignesJournal(dossier).find((x) => x.evenement === "fin_de_tache" && x.pid === coupePid); if (!coupee) attendre(250); }
    att(coupee && coupee.arret === "duree_max", `coupe non journalisée : ${JSON.stringify(coupee)}`);
  });
  check("rouge — le script refuse de viser lui-même ou son parent (exit 2), un PID invalide, et un usage incomplet", () => {
    const parent = jouer("arreter", "--pid", String(process.pid));
    att(parent.code === 2 && /son parent/.test(parent.err), `parent : exit ${parent.code} ${parent.err}`);
    att(arreter(1, {}).code === 2 && arreter(Number.NaN, {}).code === 2, "un PID 1 ou invalide n'est pas refusé");
    att(jouer("arreter").code === 2, "arreter sans PID accepté");
    att(jouer("arreter", "--pid", "abc").code === 2, "un PID non numérique accepté");
    att(jouer("lancer", "--", process.execPath, "-e", "1").code === 2, "lancer sans --fichier-pid accepté (un PID non noté ne s'arrête pas par son PID)");
    att(jouer("lancer", "--fichier-pid", join(base, "x.json")).code === 2, "lancer sans commande accepté");
    att(jouer("tuer").code === 2, "un mode inconnu accepté");
  });

  check("POSIX — un processus défunt (état Z de `ps`) n'entre pas dans la table : un enfant arrêté que son parent n'a pas encore relevé ne fait pas dire « arrêt non vérifié » ; rouge : le même PID à l'état S y reste, et `arreter` le dit encore dans la liste", () => {
    const t = tableDepuisPs("  10     1 S\n  11    10 Z\n  12    10 R+\n  13    10 Zs\n  14    10\n");
    att(t.has(10) && t.has(12) && t.has(14) && t.get(12).ppid === 10, `processus vivants perdus : ${[...t.keys()].join(",")}`);
    att(!t.has(11) && !t.has(13), `un processus défunt est resté dans la table : ${[...t.keys()].join(",")}`);
    // `arreter` sur une liste fabriquée : la cible devenue défunte après l'arrêt est vérifiée absente ; restée à l'état S, elle ne l'est pas.
    let tue = false;
    const liste = (etatApres) => () => tableDepuisPs(`  ${process.pid} 1 S\n  999990 ${process.pid} ${tue ? etatApres : "S"}\n`);
    const tuerFaux = () => { tue = true; return { status: 0 }; };
    const defunt = arreter(999990, { attenteS: 0, lister: liste("Z"), tuerPid: tuerFaux });
    att(defunt.code === 0 && /arrêt vérifié/.test(defunt.dits.join(" ")), `défunt : ${JSON.stringify(defunt.dits)}`);
    tue = false;
    const vivant = arreter(999990, { attenteS: 0, lister: liste("S"), tuerPid: tuerFaux });
    att(vivant.code === 1 && /ENCORE DANS LA LISTE/.test(vivant.dits.join(" ")), `vivant : ${JSON.stringify(vivant.dits)}`);
  });
} finally {
  for (const p of aTuer) { try { if (present(listerProcessus(), p)) arreter(p, { arbre: true, attenteS: 5 }); } catch { /* déjà parti */ } }
  try { rmSync(base, { recursive: true, force: true }); } catch { /* dossier occupé : repris par le nettoyage du système */ }
}

console.log(`\nprocessus-par-pid (TF-2731, TF-2689) : ${pass} PASS, ${fail} FAIL — cas rouges : arrêt sans effet, cible refusée (soi, parent, PID invalide), usage incomplet`);
process.exit(fail ? 1 : 0);
