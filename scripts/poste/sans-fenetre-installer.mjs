#!/usr/bin/env node
// sans-fenetre-installer.mjs — pose, vérifie ou retire le masque des consoles enfants sur le poste Windows.
//
//   node scripts/poste/sans-fenetre-installer.mjs --installer   copie sans-fenetre.cjs hors dépôt et l'ajoute à NODE_OPTIONS (utilisateur)
//   node scripts/poste/sans-fenetre-installer.mjs --verifier    exit 0 posé et à jour, 1 sinon
//   node scripts/poste/sans-fenetre-installer.mjs --retirer     l'ôte de NODE_OPTIONS (la copie reste : un Node déjà lancé la lit encore)
//   node scripts/poste/sans-fenetre-installer.mjs --self-test   cas unitaires + essai bout en bout (0 console neuve attendue)
//                                                  --temoin     ajoute le témoin SANS masque : il ouvre UNE fenêtre, c'est sa preuve
//
// Pourquoi hors dépôt : NODE_OPTIONS qui désigne un fichier absent empêche TOUT Node du poste de démarrer. La copie vit dans
// %LOCALAPPDATA%\digit-ai\, qu'aucun git ne déplace ni ne supprime. Nouvelle valeur lue par les processus lancés APRÈS : VS Code
// et les terminaux ouverts gardent l'ancienne jusqu'à leur redémarrage.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, mkdtempSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(ICI, "sans-fenetre.cjs");
// CA2 d'oracle-chemin-ancre (TF-1297), relevé le 15/12/2026 : le répertoire personnel se résout dans une fonction, jamais au niveau module.
const cibleDuPoste = () => join(process.env.LOCALAPPDATA || join(process.env.USERPROFILE || tmpdir(), "AppData", "Local"), "digit-ai", "sans-fenetre.cjs");
// NODE_OPTIONS lit l'antislash comme un échappement entre guillemets (mesuré : « c:\dev\x.cjs » devient « c:devx.cjs » et
// AUCUN Node ne démarre) : le chemin s'y écrit en barres obliques.
const enOption = (chemin) => `--require "${chemin.replace(/\\/g, "/")}"`;
const optionDuPoste = () => enOption(cibleDuPoste());

const ps = (script) => execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], { encoding: "utf8", windowsHide: true }).trim();
const lireNodeOptions = () => ps("[Environment]::GetEnvironmentVariable('NODE_OPTIONS','User')");
const ecrireNodeOptions = (v) => ps(`[Environment]::SetEnvironmentVariable('NODE_OPTIONS', ${v ? `'${v.replace(/'/g, "''")}'` : "$null"}, 'User')`);
const sansOption = (v) => (v || "").split(/\s*--require\s+"[^"]*sans-fenetre\.cjs"\s*/).join(" ").trim();

function etat() {
  const CIBLE = cibleDuPoste(), OPTION = optionDuPoste();
  const no = lireNodeOptions();
  const copie = existsSync(CIBLE) && readFileSync(CIBLE, "utf8") === readFileSync(SOURCE, "utf8");
  return { cible: CIBLE, copie_a_jour: copie, node_options: no, option_posee: no.includes(OPTION) };
}

function installer() {
  const CIBLE = cibleDuPoste(), OPTION = optionDuPoste();
  mkdirSync(dirname(CIBLE), { recursive: true });
  copyFileSync(SOURCE, CIBLE);
  // La copie doit se charger AVANT d'être désignée à tout le poste : un fichier cassé bloquerait chaque Node.
  // L'essai joue la valeur EXACTE qui sera écrite, par NODE_OPTIONS et non par l'argument : c'est elle que chaque Node lira.
  const avant = lireNodeOptions();
  const apres = [sansOption(avant), OPTION].filter(Boolean).join(" ");
  const essai = spawnSync(process.execPath, ["-e", "process.stdout.write(String(require('node:child_process').__sansFenetre === true))"], { encoding: "utf8", windowsHide: true, env: { ...process.env, NODE_OPTIONS: apres } });
  if (essai.status !== 0 || essai.stdout !== "true") return { statut: "FAIL", motif: `NODE_OPTIONS « ${apres} » ne charge pas la copie, rien n'est écrit : ${(essai.stderr || essai.stdout).slice(0, 300)}` };
  if (apres !== avant) ecrireNodeOptions(apres);
  return { statut: "PASS", ...etat(), avant };
}

function retirer() {
  const avant = lireNodeOptions();
  const apres = sansOption(avant);
  if (apres !== avant) ecrireNodeOptions(apres);
  return { statut: "PASS", avant, ...etat() };
}

// Compte les consoles que le terminal par défaut a reçues : OpenConsole né de svchost (passage à Windows Terminal) et
// les processus WindowsTerminal. Un conhost masqué n'est pas une fenêtre et n'est pas compté.
const consoles = () => new Set(ps("$a = Get-CimInstance Win32_Process; $s = @($a | ? { $_.Name -eq 'svchost.exe' } | % { $_.ProcessId }); (@($a | ? { $_.Name -eq 'OpenConsole.exe' -and $s -contains $_.ParentProcessId } | % { 'OpenConsole:' + $_.ProcessId }) + @($a | ? { $_.Name -eq 'WindowsTerminal.exe' } | % { 'WT:' + $_.ProcessId })) -join ';'").split(";").filter(Boolean));
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

// Un parent DÉTACHÉ (sans console, comme une tâche de fond) lance un enfant node SANS windowsHide.
async function essaiBoutEnBout(avecMasque, dossier) {
  const parent = join(dossier, "parent.mjs");
  const res = join(dossier, `res-${avecMasque}.txt`);
  writeFileSync(parent, `import { spawnSync } from "node:child_process"; import { writeFileSync } from "node:fs";
const r = spawnSync(process.execPath, ["-e", "setTimeout(()=>{},2500)"], { encoding: "utf8" });
writeFileSync(process.argv[2], String(r.status));\n`);
  const env = { ...process.env, NODE_OPTIONS: avecMasque ? enOption(SOURCE) : "" };
  const avant = consoles();
  spawn(process.execPath, [parent, res], { detached: true, stdio: "ignore", windowsHide: true, env }).unref();
  await attendre(1500);
  const neuves = [...consoles()].filter((x) => !avant.has(x));
  for (let k = 0; k < 20 && !existsSync(res); k++) await attendre(250);
  return { neuves: neuves.length, enfant_fini: existsSync(res) ? readFileSync(res, "utf8") : null };
}

async function selfTest(temoin) {
  const { masquer } = createRequire(import.meta.url)(SOURCE);
  const f = () => {};
  const cas = [
    ["spawn(cmd)", ["node"], (a) => a[1].windowsHide === true],
    ["spawn(cmd, args)", ["node", ["-v"]], (a) => Array.isArray(a[1]) && a[2].windowsHide === true],
    ["spawnSync(cmd, args, opts)", ["node", ["-v"], { cwd: "x" }], (a) => a[2].cwd === "x" && a[2].windowsHide === true],
    ["spawn(cmd, opts)", ["node", { cwd: "x" }], (a) => a[1].cwd === "x" && a[1].windowsHide === true && a.length === 2],
    ["spawn(cmd, undefined, opts)", ["node", undefined, { cwd: "x" }], (a) => a[2].cwd === "x" && a[2].windowsHide === true && a.length === 3],
    ["rouge — windowsHide:false explicite respecté, le masque ne l écrase pas", ["node", [], { windowsHide: false }], (a) => a[2].windowsHide === false],
    ["exec(cmd, cb)", ["dir", f], (a) => a[1].windowsHide === true && a[2] === f],
    ["execFile(file, args, cb)", ["node", ["-v"], f], (a) => a[2].windowsHide === true && a[3] === f],
    ["execFile(file, args, opts, cb)", ["node", ["-v"], { env: {} }, f], (a) => a[2].windowsHide === true && a[3] === f],
    ["options de l'appelant non mutées", null, () => { const o = { cwd: "x" }; masquer(["node", [], o]); return o.windowsHide === undefined; }],
  ];
  const resultats = cas.map(([nom, args, ok]) => { try { return { nom, ok: !!ok(args ? masquer(args) : null) }; } catch (e) { return { nom, ok: false, erreur: e.message }; } });
  // Chargement réel : un module ESM qui importe spawnSync reçoit l'enveloppe, et execFile garde sa version promise.
  const esm = spawnSync(process.execPath, ["--require", SOURCE, "--input-type=module", "-e",
    "import cp, { spawnSync, execFile } from 'node:child_process'; import { promisify } from 'node:util'; const r = await promisify(execFile)(process.execPath, ['-e', 'process.stdout.write(\"ok\")']); process.stdout.write([cp.__sansFenetre === true, spawnSync === cp.spawnSync, r.stdout === 'ok'].join(','))"],
    { encoding: "utf8", windowsHide: true });
  // Le masque ne se pose que sous Windows (`sans-fenetre.cjs`). Ailleurs, le chargement réel prouve l'inverse : aucune enveloppe, et le module ne change rien.
  // Vu rouge sur la machine hébergée du 14/12 au 24/12/2026 (TF-3427) : le cas attendait l'enveloppe sur un système qui n'en pose pas.
  const sousWindows = process.platform === "win32", attenduEsm = sousWindows ? "true,true,true" : "false,true,true";
  resultats.push({ nom: sousWindows ? "ESM : import nommé enveloppé, promisify(execFile) intact" : "ESM hors de Windows : aucune enveloppe posée, promisify(execFile) intact",
    ok: esm.stdout === attenduEsm, ...(esm.stdout === attenduEsm ? {} : { sortie: (esm.stdout + esm.stderr).slice(0, 300) }) });
  if (process.platform === "win32") {
    const dossier = mkdtempSync(join(tmpdir(), "sans-fenetre-"));
    try {
      const avec = await essaiBoutEnBout(true, dossier);
      resultats.push({ nom: "bout en bout AVEC masque : 0 console neuve", ok: avec.neuves === 0 && avec.enfant_fini === "0", ...avec });
      if (temoin) {
        const sans = await essaiBoutEnBout(false, dossier);
        resultats.push({ nom: "témoin SANS masque : au moins 1 console neuve (le défaut se reproduit)", ok: sans.neuves >= 1, ...sans });
      }
    } finally { rmSync(dossier, { recursive: true, force: true }); }
  }
  // TF-3427 (24/12/2026) : hors de Windows, le cas de bout en bout se déclare non joué dans le compte rendu, pour que le cliquet du harnais ne le compte pas perdu.
  if (process.platform !== "win32") resultats.push({ nom: "bout en bout AVEC masque : NON JOUÉ hors de Windows, où aucune console ne s'ouvre", ok: true, non_joue: true });
  const echecs = resultats.filter((r) => !r.ok);
  return { statut: echecs.length ? "FAIL" : "PASS", cas: resultats.length, echecs: echecs.length, resultats };
}

const args = process.argv.slice(2);
let r;
if (args.includes("--installer")) r = installer();
else if (args.includes("--retirer")) r = retirer();
else if (args.includes("--verifier")) { const e = etat(); r = { statut: e.copie_a_jour && e.option_posee ? "PASS" : "FAIL", ...e }; }
else if (args.includes("--self-test")) r = await selfTest(args.includes("--temoin"));
else { process.stderr.write("usage : --installer | --verifier | --retirer | --self-test [--temoin]\n"); process.exit(2); }
process.stdout.write(JSON.stringify(r, null, 1) + "\n");
process.exit(r.statut === "PASS" ? 0 : 1);
