#!/usr/bin/env node
// sans-fenetre-python-installer.mjs — pose, vérifie ou retire le masque des consoles enfants de Python sur le poste Windows (TF-3094, 06/12/2026).
//
//   node scripts/poste/sans-fenetre-python-installer.mjs --installer   copie sans-fenetre-python.py en usercustomize.py du Python par défaut
//   node scripts/poste/sans-fenetre-python-installer.mjs --verifier    exit 0 posé, à jour et chargé ; 1 sinon
//   node scripts/poste/sans-fenetre-python-installer.mjs --retirer     efface la copie, si c'est la nôtre
//   node scripts/poste/sans-fenetre-python-installer.mjs --self-test   chargement réel + essai bout en bout (0 console neuve attendue)
//
// Pendant de sans-fenetre.cjs (Node). Le 06/12/2026, des recettes Python lancées sans console ont ouvert une fenêtre DOS par programme lancé.
// Portée : le Python désigné par `python` sur le chemin, et ses usages qui chargent le dossier utilisateur (ni `-I`, ni `-s`, ni un venv isolé).
// Une racine lancée par `processus-par-pid.mjs lancer` est déjà couverte par sa console masquée ; ce masque couvre les autres chemins.
// Un usercustomize.py qui n'est pas le nôtre n'est jamais écrasé : l'installation est refusée et le dit.
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(ICI, "sans-fenetre-python.py");
const MARQUE = "# digit-ai sans-fenetre-python (TF-3094)";
const PYTHON = process.env.FORGE_PYTHON || "python";

const py = (code, env = process.env) => spawnSync(PYTHON, ["-c", code], { encoding: "utf8", windowsHide: true, env });
function dossierUtilisateur() {
  const r = py("import site; print(site.ENABLE_USER_SITE); print(site.getusersitepackages())");
  if (r.status !== 0) return { erreur: `\`${PYTHON}\` ne démarre pas : ${(r.stderr || r.error?.message || "").slice(0, 200)}` };
  const [actif, dossier] = r.stdout.trim().split(/\r?\n/);
  return actif === "True" ? { dossier } : { erreur: "le dossier utilisateur de Python est désactivé (ENABLE_USER_SITE faux)" };
}
const cible = (d) => join(d, "usercustomize.py");
const charge = () => { const r = py("import subprocess; print(getattr(subprocess.Popen, '_sans_fenetre', False))"); return r.status === 0 && r.stdout.trim() === "True"; };

function etat() {
  const d = dossierUtilisateur();
  if (d.erreur) return { statut: "FAIL", motif: d.erreur };
  const f = cible(d.dossier);
  const present = existsSync(f);
  const contenu = present ? readFileSync(f, "utf8") : "";
  return { cible: f, present, notre: contenu.startsWith(MARQUE), a_jour: contenu === readFileSync(SOURCE, "utf8"), charge: charge() };
}

function installer() {
  const e = etat();
  if (e.motif) return e;
  if (e.present && !e.notre) return { statut: "FAIL", motif: `${e.cible} existe et n'est pas le nôtre : rien n'est écrit (le fusionner à la main)`, ...e };
  mkdirSync(dirname(e.cible), { recursive: true });
  const avant = e.present ? readFileSync(e.cible, "utf8") : null;
  copyFileSync(SOURCE, e.cible);
  // La copie doit laisser Python démarrer : sinon, on remet l'état d'avant.
  const essai = py("print('ok')");
  if (essai.status !== 0 || essai.stdout.trim() !== "ok") {
    if (avant === null) rmSync(e.cible, { force: true }); else writeFileSync(e.cible, avant);
    return { statut: "FAIL", motif: `Python ne démarre plus avec la copie, état d'avant remis : ${(essai.stderr || "").slice(0, 300)}` };
  }
  const apres = etat();
  return { statut: apres.charge && apres.a_jour ? "PASS" : "FAIL", ...apres };
}

function retirer() {
  const e = etat();
  if (e.motif) return e;
  if (e.present && !e.notre) return { statut: "FAIL", motif: `${e.cible} n'est pas le nôtre : rien n'est effacé`, ...e };
  if (e.present) rmSync(e.cible, { force: true });
  return { statut: "PASS", ...etat() };
}

const ps = (script) => execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], { encoding: "utf8", windowsHide: true }).trim();
const consoles = () => new Set(ps("$a = Get-CimInstance Win32_Process; $s = @($a | ? { $_.Name -eq 'svchost.exe' } | % { $_.ProcessId }); @($a | ? { $_.Name -eq 'OpenConsole.exe' -and $s -contains $_.ParentProcessId } | % { $_.ProcessId }) -join ';'").split(";").filter(Boolean));
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

// Un Python DÉTACHÉ (sans console, comme une racine de tâche de fond) lance `cmd` par subprocess, SANS drapeau.
async function essaiBoutEnBout(avecMasque, dossier) {
  const script = join(dossier, "parent.py"), res = join(dossier, `res-${avecMasque}.txt`);
  writeFileSync(script, `import subprocess, sys\nr = subprocess.run(["cmd.exe", "/d", "/c", "ping -n 3 127.0.0.1 >nul"])\nimport ctypes
c = ctypes.windll.kernel32.GetConsoleWindow()
open(sys.argv[1], "w").write(str(r.returncode) + (" sans-console" if not c else " console"))\n`);
  const env = { ...process.env, PYTHONPATH: avecMasque ? join(dossier, "masque") : "" };
  if (avecMasque) { mkdirSync(join(dossier, "masque"), { recursive: true }); copyFileSync(SOURCE, join(dossier, "masque", "sitecustomize.py")); }
  const avant = consoles();
  spawn(PYTHON, ["-s", script, res], { detached: true, stdio: "ignore", windowsHide: true, env }).unref();
  await attendre(2000);
  const neuves = [...consoles()].filter((x) => !avant.has(x));
  for (let k = 0; k < 40 && !existsSync(res); k++) await attendre(250);
  return { neuves: neuves.length, enfant_fini: existsSync(res) ? readFileSync(res, "utf8") : null };
}

async function selfTest(temoin) {
  const resultats = [];
  // Chargement réel, hors du dossier utilisateur : le module en sitecustomize d'un PYTHONPATH jetable.
  const dossier = mkdtempSync(join(tmpdir(), "sans-fenetre-python-"));
  try {
    mkdirSync(join(dossier, "charge"));
    copyFileSync(SOURCE, join(dossier, "charge", "sitecustomize.py"));
    const r = py("import subprocess, sys; print(getattr(subprocess.Popen, '_sans_fenetre', False) == (sys.platform == 'win32'))", { ...process.env, PYTHONPATH: join(dossier, "charge") });
    resultats.push({ nom: "le module se charge et enveloppe subprocess.Popen", ok: r.stdout.trim() === "True", ...(r.stdout.trim() === "True" ? {} : { sortie: (r.stdout + r.stderr).slice(0, 300) }) });
    // Cas ROUGE (TF-3154, I6) : sans le module (`-s` écarte le dossier utilisateur, PYTHONPATH vide), Popen n'est PAS enveloppé : le contrôle de chargement sait refuser.
    const nu = spawnSync(PYTHON, ["-s", "-c", "import subprocess; print(getattr(subprocess.Popen, '_sans_fenetre', False))"], { encoding: "utf8", windowsHide: true, env: { ...process.env, PYTHONPATH: "" } });
    resultats.push({ nom: "cas ROUGE : sans le module (python -s, PYTHONPATH vide), subprocess.Popen n'est pas enveloppé", ok: nu.status === 0 && nu.stdout.trim() === "False", ...(nu.stdout.trim() === "False" ? {} : { sortie: (nu.stdout + nu.stderr).slice(0, 300) }) });
    const s = py("import subprocess, sys; r = subprocess.run([sys.executable, '-c', 'print(42)'], capture_output=True, text=True); print(r.stdout.strip())", { ...process.env, PYTHONPATH: join(dossier, "charge") });
    resultats.push({ nom: "un Python avec console garde la sortie de ses enfants", ok: s.stdout.trim() === "42", sortie: (s.stdout + s.stderr).slice(0, 200) });
    if (process.platform === "win32") {
      let avec = await essaiBoutEnBout(true, dossier);
      if (avec.neuves) avec = await essaiBoutEnBout(true, dossier);   // une console d'une autre session tombée dans la fenêtre de mesure : un second essai tranche
      resultats.push({ nom: "bout en bout AVEC masque : un Python SANS console (la condition du défaut) lance cmd, 0 console neuve", ok: avec.neuves === 0 && avec.enfant_fini === "0 sans-console", ...avec });
      if (temoin) {
        const sans = await essaiBoutEnBout(false, dossier);
        resultats.push({ nom: "témoin SANS masque : au moins 1 console neuve (le défaut se reproduit)", ok: sans.neuves >= 1, ...sans });
      }
    }
    // TF-3427 (24/12/2026) : hors de Windows, le cas de bout en bout se déclare non joué dans le compte rendu, pour que le cliquet du harnais ne le compte pas perdu.
    if (process.platform !== "win32") resultats.push({ nom: "bout en bout AVEC masque : NON JOUÉ hors de Windows, où aucune console ne s'ouvre", ok: true, non_joue: true });
  } finally { rmSync(dossier, { recursive: true, force: true }); }
  const echecs = resultats.filter((x) => !x.ok);
  return { statut: echecs.length ? "FAIL" : "PASS", cas: resultats.length, echecs: echecs.length, resultats };
}

const args = process.argv.slice(2);
let r;
if (args.includes("--installer")) r = installer();
else if (args.includes("--retirer")) r = retirer();
else if (args.includes("--verifier")) { const e = etat(); r = { statut: !e.motif && e.notre && e.a_jour && e.charge ? "PASS" : "FAIL", ...e }; }
else if (args.includes("--self-test")) r = await selfTest(args.includes("--temoin"));
else { process.stderr.write("usage : --installer | --verifier | --retirer | --self-test [--temoin]\n"); process.exit(2); }
process.stdout.write(JSON.stringify(r, null, 1) + "\n");
process.exit(r.statut === "PASS" ? 0 : 1);
