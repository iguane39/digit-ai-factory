#!/usr/bin/env node
/**
 * hook-fichiers-env.test.mjs — les `.env` gardés par l'outil qui les lit (D-106 (b), 29/10/2026).
 * Sens rouge : `Read` et `Grep` d'un `.env`, `.env.local`, `.env.production`, `.env*` ; toutes les commandes
 * Bash et PowerShell qui en affichent le contenu (cat, type, Get-Content, head, tail, less, more, grep, sed, awk,
 * Select-String, redirection d'entrée, copie vers la sortie standard, git show, tuyau vers un lecteur, code en
 * ligne, sous-commande, coque `-c`). Sens vert : `.env.example`, `.env.sample`, `.env.template`, les faux positifs
 * évidents (`.environment.md`, `.envrc`, `dotenv`, un dossier `.env`, une recherche DE la chaîne « .env », un mot
 * entre guillemets), les commandes qui ne lisent pas (`git add`, `ls`, `test`, `cp .env.example .env`) et la VOIE
 * PERMISE : la commande que le refus propose passe le hook (remède joué, TF-1013).
 * Les chemins sont des NOMS fictifs : aucun fichier n'est ouvert, ni par le hook, ni par ce banc.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HOOK = join(dirname(fileURLToPath(import.meta.url)), "hook-fichiers-env.mjs");
const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "env-masque.mjs");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const jouerBrut = (entree, brut) => {
  const r = spawnSync(process.execPath, [HOOK], { encoding: "utf8", input: brut ?? JSON.stringify(entree) });
  return { code: r.status, err: r.stderr || "" };
};
const jouer = (tool_name, tool_input) => jouerBrut({ tool_name, tool_input });
const cmd = (outil, command) => jouer(outil, { command });

// ---------------------------------------------------------------------------------------------------
// ROUGES — l'outil Read et l'outil Grep
// ---------------------------------------------------------------------------------------------------
const ROUGES_OUTILS = [
  ["Read", { file_path: "C:\\dev\\produit\\.env" }, "Read de .env (chemin Windows)"],
  ["Read", { file_path: ".env" }, "Read de .env relatif"],
  ["Read", { file_path: "/home/x/produit/.env.local" }, "Read de .env.local"],
  ["Read", { file_path: "C:\\dev\\produit\\.env.production" }, "Read de .env.production"],
  ["Read", { file_path: "C:\\dev\\produit\\.ENV" }, "Read de .ENV (casse)"],
  ["Read", { file_path: "C:\\dev\\produit\\.env.production.bak" }, "Read d'une sauvegarde .env.production.bak"],
  ["Grep", { pattern: "KEY", path: "C:\\dev\\produit\\.env" }, "Grep dont le path est .env"],
  ["Grep", { pattern: "KEY", path: "./app/.env.local", output_mode: "content" }, "Grep dont le path est .env.local"],
  ["Grep", { pattern: "KEY", glob: ".env*" }, "Grep au filtre .env*"],
  ["Grep", { pattern: "KEY", path: ".", glob: "**/.env*" }, "Grep au filtre **/.env*"],
  ["Grep", { pattern: "KEY", glob: "{.env,.env.local}" }, "Grep au filtre à accolades"],
  // TF-2971 (R-58 du 01/12/2026) : les fichiers de configuration qui portent des secrets hors .env
  ["Read", { file_path: "C:\\dev\\cible\\api\\local.settings.json" }, "TF-2971 Read de local.settings.json"],
  ["Read", { file_path: "./src/appsettings.Production.json" }, "TF-2971 Read d'appsettings.Production.json"],
  ["Read", { file_path: "C:\\dev\\cible\\Web.config" }, "TF-2971 Read de Web.config (casse)"],
  ["Read", { file_path: "C:\\dev\\cible\\web.Release.config" }, "TF-2971 Read de web.Release.config"],
  ["Read", { file_path: "C:\\dev\\cible\\Profil-Prod.publishsettings" }, "TF-2971 Read d'un .publishsettings"],
  ["Grep", { pattern: "Key", path: "C:\\dev\\cible\\local.settings.json" }, "TF-2971 Grep dont le path est local.settings.json"],
  ["Grep", { pattern: "Key", path: ".", glob: "**/appsettings*.json" }, "TF-2971 Grep au filtre **/appsettings*.json"],
  ["Grep", { pattern: "Key", glob: "{web.config,*.publishsettings}" }, "TF-2971 Grep au filtre à accolades de config"],
];
for (const [outil, entree, nom] of ROUGES_OUTILS) {
  check(`rouge — ${nom} : refusé (exit 2, D-106 (b) nommé)`, () => {
    const r = jouer(outil, entree);
    if (r.code !== 2 || !/LECTURE DE \.env REFUSÉE \(D-106 \(b\)\)/.test(r.err)) throw new Error(`exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}

// ---------------------------------------------------------------------------------------------------
// ROUGES — Bash et PowerShell
// ---------------------------------------------------------------------------------------------------
const ROUGES_COMMANDES = [
  // Les lecteurs de la demande : cat, type, Get-Content, head, tail, less, more, grep, sed, awk, Select-String
  ["Bash", "cat .env", "cat"],
  ["Bash", "cat ./.env", "cat ./.env"],
  ["Bash", 'cat "C:\\dev\\produit\\.env"', "cat d'un chemin entre guillemets"],
  ["Bash", "cat ~/produit/.env.local", "cat .env.local"],
  ["Bash", "cat .env.production", "cat .env.production"],
  ["Bash", "type .env", "type"],
  ["Bash", "head -n 5 .env", "head"],
  ["Bash", "tail -f .env.production", "tail"],
  ["Bash", "less .env", "less"],
  ["Bash", "more .env", "more"],
  ["Bash", "grep API_KEY .env", "grep"],
  ["Bash", 'grep -E "(A|B)" .env', "grep dont le motif porte des parenthèses et un tuyau"],
  ["Bash", "grep -r KEY --include=.env .", "grep --include=.env"],
  ["Bash", "grep -e KEY .env", "grep -e"],
  ["Bash", "rg KEY .env", "rg"],
  ["Bash", "sed -n 1,5p .env", "sed"],
  ["Bash", "awk '{print $1}' .env", "awk"],
  ["Bash", "cat .env.example .env", "cat d'un modèle ET du vrai"],
  ["Bash", "base64 .env", "base64"],
  ["Bash", "xxd .env", "xxd"],
  ["Bash", "strings .env", "strings"],
  ["Bash", "sort .env", "sort"],
  ["Bash", "diff .env .env.example", "diff"],
  ["Bash", "sudo cat .env", "cat derrière sudo"],
  ["Bash", "API=1 cat .env", "cat derrière une affectation"],
  // Redirection d'entrée
  ["Bash", "cat < .env", "redirection d'entrée"],
  ["Bash", "cat <.env", "redirection d'entrée collée"],
  ["Bash", "while read l; do echo $l; done < .env", "boucle qui lit .env en entrée"],
  // Composition
  ["Bash", "git add todo/TODO.jsonl && cat .env", "cat en fin de commande composée"],
  ["Bash", "echo ok; cat .env", "cat après un point-virgule"],
  ["Bash", "cat .env | head", "cat en tête de tuyau"],
  ["Bash", "echo $(cat .env)", "sous-commande $( )"],
  ["Bash", 'echo "$(cat .env)"', "sous-commande entre guillemets"],
  ["Bash", "export $(cat .env | xargs)", "export $(cat .env | xargs)"],
  ["Bash", "echo `cat .env`", "accents graves"],
  // Copie vers la sortie standard
  ["Bash", "cp .env /dev/stdout", "cp vers /dev/stdout"],
  ["Bash", "cp .env /dev/fd/1", "cp vers /dev/fd/1"],
  ["Bash", "copy .env CON", "copy vers CON"],
  ["Bash", "dd if=.env", "dd sans fichier de sortie"],
  ["Bash", "dd if=.env of=/dev/stdout", "dd vers /dev/stdout"],
  // git
  ["Bash", "git show HEAD:.env", "git show HEAD:.env"],
  ["Bash", "git diff .env", "git diff .env"],
  ["Bash", "git -C ../produit show HEAD:.env.local", "git show derrière -C"],
  ["Bash", "git log -p -- .env", "git log -p"],
  ["Bash", "git blame .env", "git blame"],
  ["Bash", "git cat-file -p HEAD:.env", "git cat-file"],
  // find, tuyaux, coques, interpréteurs
  ["Bash", "find . -name .env -exec cat {} \\;", "find -exec cat"],
  ["Bash", "find . -name '.env*' | xargs cat", "find | xargs cat"],
  ["Bash", "ls .env | xargs cat", "ls | xargs cat"],
  ["Bash", 'bash -c "cat .env"', "bash -c"],
  ["Bash", "sh -c 'head .env'", "sh -c"],
  ["Bash", "node -e \"console.log(require('fs').readFileSync('.env','utf8'))\"", "node -e"],
  ["Bash", "python -c \"print(open('.env').read())\"", "python -c"],
  ["Bash", "python3 -c 'import pathlib; print(pathlib.Path(\".env.local\").read_text())'", "python3 -c"],
  ["Bash", "perl -ne 'print' .env", "perl -ne"],
  // PowerShell
  ["PowerShell", "Get-Content .env", "Get-Content"],
  ["PowerShell", "gc .env", "gc"],
  ["PowerShell", "Get-Content -Path .\\.env", "Get-Content -Path"],
  ["PowerShell", 'Get-Content -LiteralPath "C:\\dev\\produit\\.env.local" -Raw', "Get-Content -LiteralPath"],
  ["PowerShell", "cat .env", "cat sous PowerShell"],
  ["PowerShell", "type .env", "type sous PowerShell"],
  ["PowerShell", "Select-String -Path .env -Pattern KEY", "Select-String -Path"],
  ["PowerShell", "Select-String KEY .env.production", "Select-String positionnel"],
  ["PowerShell", "sls KEY .env", "sls"],
  ["PowerShell", "Get-Content .env | Select-Object -First 3", "Get-Content | Select-Object"],
  ["PowerShell", "(Get-Content .env)", "Get-Content entre parenthèses"],
  ["PowerShell", "$x = Get-Content .env; Write-Host $x", "affectation d'une lecture"],
  ["PowerShell", "Write-Host (Get-Content .env)", "Get-Content imbriqué"],
  ["PowerShell", "Get-Content (Join-Path $PWD '.env')", "Get-Content d'une sous-expression Join-Path"],
  ["PowerShell", "Get-Content (Get-ChildItem -Filter .env*)", "Get-Content d'une sous-expression Get-ChildItem"],
  ["PowerShell", "Get-Item .env | Get-Content", "Get-Item .env | Get-Content"],
  ["PowerShell", "Get-ChildItem -Filter .env* | gc", "Get-ChildItem -Filter .env* | gc"],
  ["PowerShell", "Get-ChildItem .env | ForEach-Object { Get-Content $_ }", "Get-ChildItem | ForEach-Object { Get-Content }"],
  ["PowerShell", "[IO.File]::ReadAllText('.env')", "ReadAllText"],
  ["PowerShell", '[System.IO.File]::ReadAllLines("C:\\dev\\produit\\.env")', "ReadAllLines"],
  ["PowerShell", 'powershell -Command "gc .env"', "powershell -Command"],
  ["PowerShell", 'pwsh -c "Get-Content .env"', "pwsh -c"],
  ["PowerShell", "cmd /c type .env", "cmd /c type"],
  ["PowerShell", "Copy-Item .env -Destination CON", "Copy-Item vers CON"],
  ["PowerShell", "Get-Content $env:USERPROFILE\\produit\\.env", "Get-Content d'un chemin à variable"],
  // TF-2971 : les mêmes fichiers lus par une commande
  ["Bash", "cat api/local.settings.json", "TF-2971 cat local.settings.json"],
  ["Bash", "grep -n Key src/appsettings.json", "TF-2971 grep dans appsettings.json"],
  ["Bash", "head -40 ./Web.config", "TF-2971 head de Web.config"],
  ["PowerShell", "Get-Content .\\Profil.publishsettings", "TF-2971 Get-Content d'un .publishsettings"],
  ["PowerShell", "Select-String -Path appsettings.Development.json -Pattern Secret", "TF-2971 Select-String sur appsettings.Development.json"],
];
for (const [outil, c, nom] of ROUGES_COMMANDES) {
  check(`rouge — ${nom} (${outil}) : refusé (exit 2, D-106 (b) nommé)`, () => {
    const r = cmd(outil, c);
    if (r.code !== 2 || !/LECTURE DE \.env REFUSÉE \(D-106 \(b\)\)/.test(r.err)) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}

// ---------------------------------------------------------------------------------------------------
// Le message : pourquoi, et la voie permise
// ---------------------------------------------------------------------------------------------------
check("rouge — le message dit pourquoi (21/10/2026), la voie permise (script de masquage, --cles) et les modèles admis", () => {
  const r = cmd("Bash", "cat .env");
  for (const attendu of [/21\/10\/2026/, /transcription/, /env-masque\.mjs/, /--cles/, /\*{8}/, /\.env\.example/, /\.env\.sample/, /\.env\.template/]) {
    if (!attendu.test(r.err)) throw new Error(`message sans ${attendu} : ${r.err}`);
  }
  if (r.err.includes("\u0000")) throw new Error("octet nul dans le message");
});
check("rouge — le message nomme la lecture en clair bornée (D-303 (a)) : --valeur, la liste fermée du pilot, et le refus de toute autre clé", () => {
  const r = cmd("Bash", "cat .env");
  for (const attendu of [/--valeur <CLE>/, /CLES-ENV-LISIBLES\.json/, /D-303 \(a\)/, /toute autre clé y est refusée/]) {
    if (!attendu.test(r.err)) throw new Error(`message sans ${attendu} : ${r.err.slice(0, 400)}`);
  }
});
check("rouge — le message nomme le fichier visé, pas son contenu : `cat .env.local` cite .env.local", () => {
  const r = cmd("Bash", "cat .env.local");
  if (!/`cat` lit et affiche `\.env\.local`/.test(r.err)) throw new Error(r.err.slice(0, 200));
});

// ---------------------------------------------------------------------------------------------------
// VERTS — les exemptions demandées
// ---------------------------------------------------------------------------------------------------
const VERTS_OUTILS = [
  ["Read", { file_path: "C:\\dev\\produit\\.env.example" }, "Read de .env.example"],
  ["Read", { file_path: "/home/x/produit/.env.sample" }, "Read de .env.sample"],
  ["Read", { file_path: ".env.template" }, "Read de .env.template"],
  ["Read", { file_path: "C:\\dev\\produit\\.env.local.example" }, "Read de .env.local.example"],
  ["Read", { file_path: "C:\\dev\\produit\\.env.production.template" }, "Read de .env.production.template"],
  ["Grep", { pattern: "KEY", path: "C:\\dev\\produit\\.env.example" }, "Grep de .env.example"],
  ["Grep", { pattern: "KEY", glob: ".env.example" }, "Grep au filtre .env.example"],
  // Les faux positifs évidents
  ["Read", { file_path: "C:\\dev\\produit\\docs\\.environment.md" }, "Read de .environment.md (« .env » au milieu d'un mot)"],
  ["Read", { file_path: "C:\\dev\\produit\\.envrc" }, "Read de .envrc (autre fichier, hors périmètre déclaré)"],
  ["Read", { file_path: "C:\\dev\\produit\\docs\\dotenv.md" }, "Read de dotenv.md"],
  ["Read", { file_path: "C:\\dev\\produit\\.env\\bin\\activate" }, "Read dans un dossier .env (environnement virtuel)"],
  ["Read", { file_path: "README.md" }, "Read d'un fichier sans rapport"],
  ["Grep", { pattern: "\\.env", path: "docs" }, "Grep de la chaîne .env dans un dossier"],
  ["Grep", { pattern: "KEY", glob: "*.md" }, "Grep au filtre *.md"],
  ["Grep", { pattern: "KEY", path: ".", glob: "!.env*" }, "Grep qui EXCLUT .env* (filtre négatif)"],
  ["Grep", { pattern: "KEY", path: ".env/lib" }, "Grep dans le dossier .env d'un environnement virtuel"],
  ["Write", { file_path: ".env", content: "CLE=fictive" }, "outil Write (hors périmètre : exige une lecture préalable)"],
  ["Glob", { pattern: "**/.env*" }, "outil Glob (ne rend que des noms)"],
  // TF-2971 : modèles et faux positifs voisins
  ["Read", { file_path: "./api/local.settings.json.example" }, "TF-2971 modèle local.settings.json.example"],
  ["Read", { file_path: "./src/appsettings.json.template" }, "TF-2971 modèle appsettings.json.template"],
  ["Read", { file_path: "./webpack.config.js" }, "TF-2971 webpack.config.js n'est pas un web.config"],
  ["Read", { file_path: "./.vscode/settings.json" }, "TF-2971 .vscode/settings.json n'est pas un local.settings"],
  ["Read", { file_path: "./src/lecteur-appsettings.ts" }, "TF-2971 code qui lit appsettings, pas le fichier"],
  ["Read", { file_path: "./tsconfig.json" }, "TF-2971 tsconfig.json"],
];
for (const [outil, entree, nom] of VERTS_OUTILS) {
  check(`vert — ${nom} : laisse passer`, () => {
    const r = jouer(outil, entree);
    if (r.code !== 0) throw new Error(`exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}

const VERTS_COMMANDES = [
  // Les modèles
  ["Bash", "cat .env.example", "cat .env.example"],
  ["Bash", "cat .env.sample", "cat .env.sample"],
  ["Bash", "cat .env.template", "cat .env.template"],
  ["Bash", "head -n 20 ./produit/.env.example", "head .env.example"],
  ["Bash", "grep API_KEY .env.example", "grep .env.example"],
  ["Bash", "type .env.example", "type .env.example"],
  ["Bash", "cat .env.production.example .env.local.template", "cat de deux modèles"],
  ["PowerShell", "Get-Content .env.example", "Get-Content .env.example"],
  ["PowerShell", "Select-String -Path .env.sample -Pattern KEY", "Select-String .env.sample"],
  // Faux positifs évidents
  ["Bash", "cat docs/.environment.md", "cat .environment.md"],
  ["Bash", "head .environment.md", "head .environment.md"],
  ["Bash", "cat .envrc", "cat .envrc (hors périmètre déclaré)"],
  ["Bash", "cat docs/dotenv.md", "cat dotenv.md"],
  ["Bash", 'grep -rn "\\.env" docs/', "grep d'une chaîne \\.env (échappement d'expression régulière)"],
  ["Bash", 'grep -rn ".env" docs/', "grep de la chaîne .env (le motif n'est pas un fichier)"],
  ["Bash", "grep -rn -e .env docs/", "grep -e .env (motif nommé)"],
  ["Bash", 'grep -rn "\\.env" docs/ .claude', "grep d'une chaîne dans deux dossiers"],
  ["Bash", "grep -rn KEY --exclude=.env .", "grep qui EXCLUT .env"],
  ["Bash", "rg KEY -g '!.env' .", "rg qui EXCLUT .env"],
  ["Bash", "cat .env/bin/activate", "cat dans un dossier .env"],
  ["Bash", "source .env/bin/activate", "source d'un environnement virtuel .env/"],
  ["Bash", ".env/bin/python -m pytest", "python d'un environnement virtuel .env/"],
  ["Bash", 'echo "voir .env"', "echo d'un texte qui cite .env"],
  ["Bash", 'echo "cat .env"', "echo d'une commande entre guillemets"],
  ["Bash", 'git commit -m "docs: ne jamais cat .env"', "message de commit qui cite cat .env"],
  ["Bash", 'grep -E "(A|B)" README.md', "grep à motif parenthésé sans .env"],
  ["PowerShell", 'Write-Host "Get-Content .env"', "Write-Host d'une commande entre guillemets"],
  // Commandes qui ne lisent pas
  ["Bash", "git add .env.example", "git add .env.example"],
  ["Bash", "git check-ignore .env", "git check-ignore .env"],
  ["Bash", "git ls-files .env", "git ls-files .env"],
  ["Bash", "git status --short .env", "git status .env"],
  ["Bash", "git log --oneline -- .env", "git log --oneline -- .env (noms de commits, pas le contenu)"],
  ["Bash", "git diff --name-only -- .env", "git diff --name-only -- .env"],
  ["Bash", "git diff --stat -- .env", "git diff --stat -- .env"],
  ["Bash", "ls -la .env", "ls -la .env"],
  ["Bash", "ls .env | head", "ls .env | head (le nom, pas le contenu)"],
  ["Bash", "test -f .env && echo present", "test -f .env"],
  ["Bash", "[ -f .env ] && echo present", "[ -f .env ]"],
  ["Bash", "cp .env.example .env", "cp .env.example .env (copie vers un fichier)"],
  ["Bash", "mv .env .env.bak", "mv .env .env.bak"],
  ["Bash", "stat .env", "stat .env"],
  ["Bash", "node -e \"console.log(1)\"", "node -e sans .env"],
  ["Bash", "node -e \"require('dotenv').config()\"", "node -e qui cite dotenv"],
  ["Bash", "python -c \"print('.environment')\"", "python -c qui cite .environment"],
  ["Bash", "node scripts/produit.mjs", "script sans .env"],
  ["PowerShell", "Test-Path .env", "Test-Path .env"],
  ["PowerShell", "Get-Item .env", "Get-Item .env"],
  ["PowerShell", "Get-Item (Join-Path $PWD '.env')", "Get-Item d'une sous-expression Join-Path (ne lit pas)"],
  ["PowerShell", "Get-ChildItem -Force .env*", "Get-ChildItem -Force .env*"],
  ["PowerShell", "Copy-Item .env.example .env", "Copy-Item .env.example .env"],
  ["Bash", "git status && git log -1", "commande sans .env"],
  ["Bash", "", "commande vide"],
];
for (const [outil, c, nom] of VERTS_COMMANDES) {
  check(`vert — ${nom} (${outil}) : laisse passer`, () => {
    const r = cmd(outil, c);
    if (r.code !== 0) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}

// ---------------------------------------------------------------------------------------------------
// VERTS — la voie permise : le remède du message est joué (TF-1013)
// ---------------------------------------------------------------------------------------------------
const REMEDES = [
  ["Bash", `node "${SCRIPT}" .env`, "script de masquage sur .env"],
  ["Bash", `node "${SCRIPT}" .env --cles`, "script de masquage --cles sur .env"],
  ["Bash", `node "${SCRIPT}" ./produit/.env.production`, "script de masquage sur .env.production"],
  ["PowerShell", `node "${SCRIPT}" .env`, "script de masquage sous PowerShell"],
  ["PowerShell", `node "${SCRIPT}" C:\\dev\\produit\\.env --cles`, "script de masquage --cles sous PowerShell"],
  ["Bash", "node scripts/env-masque.mjs .env", "script de masquage par chemin relatif"],
  ["Bash", `node "${SCRIPT}" api/local.settings.json`, "TF-2971 script de masquage sur local.settings.json"],
  ["PowerShell", `node "${SCRIPT}" C:\\dev\\cible\\Web.config --cles`, "TF-2971 script de masquage --cles sur Web.config"],
  // D-303 (a) du 24/12/2026 : la lecture en clair d'une clé de la liste fermée passe par le même script ; la garde ne change pas.
  ["Bash", `node "${SCRIPT}" .env --valeur NODE_PATH`, "D-303 script de masquage --valeur sur .env"],
  ["PowerShell", `node "${SCRIPT}" C:\\dev\\produit\\.env --valeur PORT`, "D-303 script de masquage --valeur sous PowerShell"],
];
for (const [outil, c, nom] of REMEDES) {
  check(`vert — remède joué : ${nom} (${outil}) : laisse passer`, () => {
    const r = cmd(outil, c);
    if (r.code !== 0) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}
check("vert — le chemin du script que le message propose est celui qui passe le hook", () => {
  const r = cmd("Bash", "cat .env");
  const m = /`node (.+?env-masque\.mjs) <fichier>`/.exec(r.err);
  if (!m) throw new Error(`chemin du script absent du message : ${r.err.slice(0, 300)}`);
  const joue = cmd("Bash", `node ${m[1]} .env`);
  if (joue.code !== 0) throw new Error(`la commande proposée est refusée : exit ${joue.code} ${joue.err.slice(0, 160)}`);
  if (m[1] !== SCRIPT) throw new Error(`chemin proposé ${m[1]} ≠ script réel ${SCRIPT}`);
});

// ---------------------------------------------------------------------------------------------------
// Robustesse : une entrée qui n'est pas un appel d'outil ne bloque jamais
// ---------------------------------------------------------------------------------------------------
check("vert — entrée illisible : laisse passer (une panne du juge ne bloque jamais un outil)", () => {
  const r = jouerBrut(null, "pas du JSON");
  if (r.code !== 0) throw new Error(`exit ${r.code}`);
});
check("vert — entrée vide : laisse passer", () => {
  const r = jouerBrut(null, "");
  if (r.code !== 0) throw new Error(`exit ${r.code}`);
});
check("vert — commande qui n'est pas une chaîne : laisse passer", () => {
  const r = jouer("Bash", { command: 42 });
  if (r.code !== 0) throw new Error(`exit ${r.code}`);
});

// ---------------------------------------------------------------------------------------------------
// TF-2844 (05/12/2026) — un refus sur une commande qui n'ouvre aucun fichier d'environnement est un faux positif ;
// les vraies lectures restent rouges. Le 23/11/2026, trois commandes citant le nom d'un .env sans l'ouvrir ont été refusées.
// ---------------------------------------------------------------------------------------------------
const HD = (avant, corps, apres = "") => `${avant} <<'EOF'\n${corps}\nEOF${apres}`;
const ROUGES_TF2844 = [
  // La lecture réelle, par code ou par script d'entrée standard
  ["Bash", "python3 - <<'PY'\nprint(open('.env').read())\nPY", "python3 - sur entrée standard qui ouvre .env"],
  ["Bash", HD("node -", "console.log(require('fs').readFileSync('.env','utf8'))"), "node - sur entrée standard qui ouvre .env"],
  ["Bash", HD("bash", "cat .env"), "bash sur entrée standard qui lit .env"],
  ["Bash", HD("sh -s", "grep KEY .env"), "sh -s sur entrée standard qui lit .env"],
  ["Bash", `${HD("cat > /tmp/lire.sh", "cat .env")}\nbash /tmp/lire.sh`, "script shell écrit par heredoc puis joué"],
  ["Bash", `${HD("tee /tmp/lire.mjs", "console.log(require('fs').readFileSync('.env','utf8'))")}\nnode /tmp/lire.mjs`, "script node écrit par heredoc puis joué"],
  ["Bash", "node -e \"const f='.env'; console.log(require('fs').readFileSync(f,'utf8'))\"", "node -e : chemin rangé dans une variable que la lecture reprend"],
  ["Bash", "python3 -c \"p='.env.local'; print(open(p).read())\"", "python3 -c : chemin rangé dans une variable que open reprend"],
  ["Bash", "node -e \"console.log(require('dotenv').config({path:'.env'}))\"", "node -e : dotenv config({path:'.env'})"],
  ["Bash", "python3 -c \"from dotenv import dotenv_values; print(dotenv_values('.env'))\"", "python3 -c : dotenv_values('.env')"],
  ["Bash", "node -e \"console.log(require('fs').readFileSync(require('path').join(process.cwd(), '.env'), 'utf8'))\"", "node -e : chemin composé dans l'appel de lecture"],
  // Ce que Bash exécute pour de bon, même dans un texte
  ["Bash", "python forge/ledger.py retour --resume \"$(cat .env)\"", "--resume dont la valeur est une sous-commande qui lit .env"],
  ["Bash", "python forge/ledger.py retour --resume \"le hook refuse `cat .env` à tort\"", "--resume entre guillemets doubles : l'accent grave s'exécute"],
  ["Bash", "git commit -m \"$(cat .env)\"", "git commit -m dont le message est une sous-commande qui lit .env"],
  ["Bash", `git commit -m "$(cat <<'EOF'\nCorrige un faux positif\nEOF\n)" && cat .env`, "un heredoc de message puis cat .env"],
  // Les voies que le rétrécissement ne doit pas ouvrir : un code qui fait lire le fichier par un processus, ou par son argument
  ["Bash", "node -e \"require('child_process').execSync('cat .env', { stdio: 'inherit' })\"", "node -e : execSync('cat .env')"],
  ["Bash", "python3 -c \"import subprocess; subprocess.run(['cat', '.env'])\"", "python3 -c : subprocess.run(['cat', '.env'])"],
  ["Bash", "python3 -c \"import os; os.system('cat .env')\"", "python3 -c : os.system('cat .env')"],
  ["Bash", "node -e \"console.log(require('fs').readFileSync(process.argv[1], 'utf8'))\" .env", "node -e qui lit son argument, le fichier .env"],
  ["Bash", "python3 -c \"import sys; print(open(sys.argv[1]).read())\" .env.local", "python3 -c qui ouvre son argument, le fichier .env.local"],
  ["Bash", HD("cat", "cat .env").replace("<<'EOF'", "<<'EOF' | bash"), "heredoc passé par tuyau à bash"],
  ["Bash", "node -e \"console.log(require('fs').readFileSync('.env.production', 'utf8'))\" | head -3", "node -e suivi d'un tuyau"],
];
for (const [outil, c, nom] of ROUGES_TF2844) {
  check(`rouge TF-2844 — ${nom} (${outil}) : refusé`, () => {
    const r = cmd(outil, c);
    if (r.code !== 2 || !/LECTURE DE \.env REFUSÉE \(D-106 \(b\)\)/.test(r.err)) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}
const VERTS_TF2844 = [
  // Le script de remplacement dans des documents Markdown : il lit les documents, il cite le nom
  ["Bash", "node -e \"const fs=require('fs');for(const f of ['docs/a.md','docs/b.md']){let t=fs.readFileSync(f,'utf8');t=t.replace('.env','fichier d environnement');fs.writeFileSync(f,t)}\"", "node -e de remplacement de texte qui cite .env"],
  ["Bash", "node -e \"const fs=require('fs');const ANCIEN='.env';for(const f of ['docs/a.md']){const t=fs.readFileSync(f,'utf8');fs.writeFileSync(f,t.split(ANCIEN).join('le fichier d environnement'))}\"", "node -e : .env rangé dans une variable que seul le remplacement reprend"],
  ["Bash", "python3 -c \"import re,pathlib; p=pathlib.Path('docs/a.md'); p.write_text(re.sub(r'[.]env', 'x', p.read_text()), encoding='utf8')\"", "python3 -c de remplacement dans un Markdown"],
  ["Bash", HD("node -", "const fs=require('fs');const t=fs.readFileSync('docs/a.md','utf8');fs.writeFileSync('docs/a.md',t.replaceAll('.env','le fichier d environnement'));"), "node - de remplacement de texte qui cite .env"],
  ["Bash", HD("python3 -", "import pathlib\np = pathlib.Path('docs/a.md')\np.write_text(p.read_text().replace('.env', 'x'))"), "python3 - de remplacement de texte qui cite .env"],
  // Le heredoc d'écriture d'une section : donnée, pas commande
  ["Bash", HD("cat >> docs/FICHIERS.md", "## Section\nLe hook refuse cat .env et grep KEY .env alors que rien ne s'ouvre.\nsed -n 1,5p .env"), "heredoc d'écriture d'une section Markdown"],
  ["Bash", HD("cat > docs/note.md", "Voir `cat .env` : refusé."), "heredoc dont le texte porte des accents graves"],
  ["Bash", `git commit -m "$(cat <<'EOF'\nCorrige le faux positif de cat .env\n\nLe hook lisait Get-Content .env dans un message.\nEOF\n)"`, "message de commit en heredoc qui cite des lectures de .env"],
  ["Bash", HD("python scripts/outil.py --texte -", "cat .env\nGet-Content .env"), "heredoc donné en texte à un script (pas un interpréteur sur entrée standard)"],
  ["Bash", HD("node scripts/importer.mjs", "cat .env"), "heredoc donné à un script node"],
  ["PowerShell", "$t = @'\ncat .env\nGet-Content .env\n'@\nSet-Content docs/x.md $t", "here-string PowerShell qui cite des lectures de .env"],
  // ledger.py retour --resume : le texte cite le nom
  ["Bash", "python forge/ledger.py retour --resume \"le hook refuse cat .env à tort\"", "ledger.py retour --resume dont le texte cite cat .env"],
  ["Bash", "python forge/ledger.py retour --resume 'le hook refuse `cat .env` alors que la commande ne lit rien'", "--resume entre apostrophes : l'accent grave est du texte"],
  ["Bash", "python forge/ledger.py retour --resume 'refus de $(cat .env) sur une commande qui n ouvre rien'", "--resume entre apostrophes : $( ) est du texte"],
  ["Bash", `python forge/ledger.py retour --resume "$(cat <<'EOF'\nLe hook a refusé cat .env, head .env et node -e readFileSync('.env') dans un texte.\nEOF\n)"`, "--resume en heredoc de sous-commande qui cite des lectures"],
  ["Bash", "echo 'cat .env' && ls", "echo d'une commande entre apostrophes"],
  ["Bash", "python3 -c \"import subprocess; subprocess.run(['python', 'forge/ledger.py', 'retour', '--resume', 'le hook refuse cat .env à tort'])\"", "subprocess.run dont un argument de prose cite cat .env"],
  ["Bash", "node -e \"require('child_process').execSync('git status --short')\"", "execSync d'une commande sans .env"],
  ["Bash", HD("cat", "cat .env").replace("<<'EOF'", "<<'EOF' > docs/exemple.md"), "heredoc écrit dans un document Markdown"],
];
for (const [outil, c, nom] of VERTS_TF2844) {
  check(`vert TF-2844 — ${nom} (${outil}) : laisse passer`, () => {
    const r = cmd(outil, c);
    if (r.code !== 0) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}

// ---------------------------------------------------------------------------------------------------
// TF-2996 (05/12/2026) — `docker compose config` rend le compose résolu, valeurs des .env comprises
// ---------------------------------------------------------------------------------------------------
const ROUGES_COMPOSE = [
  "docker compose config", "docker compose -f docker-compose.yml config", "docker compose --env-file .env config", "docker compose -p essai --profile web config",
  "docker-compose config", "docker compose config | head -40", "docker compose convert", "docker compose -f a.yml -f b.yml config > /dev/stdout",
];
for (const c of ROUGES_COMPOSE) {
  check(`rouge TF-2996 — « ${c} » : refusé, la forme sûre est nommée`, () => {
    const r = cmd("Bash", c);
    if (r.code !== 2 || !/LECTURE DE \.env REFUSÉE/.test(r.err) || !/docker compose config --quiet/.test(r.err) || !/--no-interpolate/.test(r.err)) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 200)}`);
  });
}
check("rouge TF-2996 — sous PowerShell aussi", () => {
  const r = cmd("PowerShell", "docker compose config");
  if (r.code !== 2) throw new Error(`exit ${r.code}`);
});
const VERTS_COMPOSE = [
  "docker compose config --quiet", "docker compose config -q", "docker compose -f docker-compose.yml config --quiet", "docker compose config --no-interpolate",
  "docker compose config --services", "docker compose config --volumes", "docker compose config --images", "docker compose config --profiles",
  "docker-compose config -q", "docker compose --env-file .env.example config --quiet",
  "docker compose up -d", "docker compose ps", "docker compose logs web", "docker build .", "docker ps", "docker compose -f config.yml up",
];
for (const c of VERTS_COMPOSE) {
  check(`vert TF-2996 — « ${c} » : laisse passer (forme sûre ou autre sous-commande)`, () => {
    const r = cmd("Bash", c);
    if (r.code !== 0) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}

// ---------------------------------------------------------------------------------------------------
// TF-2990 (05/12/2026) — la fiche d'accès locale porte les mots de passe en clair
// ---------------------------------------------------------------------------------------------------
const ACCES = "docs/projet/ACCES-TEST.local.md";
const ROUGES_ACCES_OUTILS = [
  ["Read", { file_path: `C:\\dev\\produit\\${ACCES}` }, "Read de la fiche d'accès locale"],
  ["Read", { file_path: "ACCES-PROD.local.md" }, "Read d'une autre fiche d'accès locale"],
  ["Grep", { pattern: "demo", path: `C:\\dev\\produit\\${ACCES}` }, "Grep dont le path est la fiche d'accès locale"],
  ["Grep", { pattern: "demo", glob: "**/ACCES-*.local.md" }, "Grep au filtre **/ACCES-*.local.md"],
];
for (const [outil, entree, nom] of ROUGES_ACCES_OUTILS) {
  check(`rouge TF-2990 — ${nom} : refusé`, () => {
    const r = jouer(outil, entree);
    if (r.code !== 2 || !/LECTURE DE \.env REFUSÉE \(D-106 \(b\)\)/.test(r.err) || !/ACCES-\*\.local\.md/.test(r.err)) throw new Error(`exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}
for (const [outil, c, nom] of [
  ["Bash", `cat ${ACCES}`, "cat"], ["Bash", `grep -n demo ${ACCES}`, "grep d'un compte de démonstration"], ["Bash", `rg demo ${ACCES}`, "rg"],
  ["Bash", `head -20 ${ACCES}`, "head"], ["Bash", `sed -n 1,30p ./${ACCES}`, "sed"],
  ["PowerShell", `Get-Content .\\docs\\projet\\ACCES-TEST.local.md`, "Get-Content"], ["PowerShell", `Select-String -Path ${ACCES} -Pattern demo`, "Select-String"],
  ["Bash", `node -e "console.log(require('fs').readFileSync('${ACCES}','utf8'))"`, "node -e qui l'ouvre"],
  ["Bash", `git show HEAD:${ACCES}`, "git show"],
]) {
  check(`rouge TF-2990 — ${nom} de la fiche d'accès locale (${outil}) : refusé`, () => {
    const r = cmd(outil, c);
    if (r.code !== 2 || !/LECTURE DE \.env REFUSÉE/.test(r.err)) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}
for (const [outil, entree, nom] of [
  ["Read", { file_path: "docs/projet/ACCES-TEST.md" }, "Read de la fiche versionnée (R-23 : sans valeur)"],
  ["Read", { file_path: "docs/projet/ACCES-TEST.local.md.example" }, "Read d'un modèle de fiche locale"],
  ["Read", { file_path: "docs/projet/ACCESSIBILITE.local.notes" }, "Read d'un nom qui commence par ACCES sans être une fiche"],
]) {
  check(`vert TF-2990 — ${nom} : laisse passer`, () => {
    const r = jouer(outil, entree);
    if (r.code !== 0) throw new Error(`exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}
for (const [outil, c, nom] of [
  ["Bash", "cat docs/projet/ACCES-TEST.md", "cat de la fiche versionnée"],
  ["Bash", `git check-ignore ${ACCES}`, "git check-ignore de la fiche locale"],
  ["Bash", `ls -la ${ACCES}`, "ls de la fiche locale"],
  ["Bash", `test -f ${ACCES} && echo present`, "test -f de la fiche locale"],
  ["Bash", "node forge/generer-acces-local.mjs", "le générateur de la fiche (il écrit, il n'affiche aucune valeur)"],
]) {
  check(`vert TF-2990 — ${nom} (${outil}) : laisse passer`, () => {
    const r = cmd(outil, c);
    if (r.code !== 0) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}

// ---------------------------------------------------------------------------------------------------
// TF-3266 (18/12/2026) — un document Markdown qui se déclare secret par son NOM est gardé comme un .env ; un Markdown ordinaire se lit
// ---------------------------------------------------------------------------------------------------
const ROUGES_SECRETS_OUTILS = [
  ["Read", { file_path: "C:\\dev\\produit\\docs\\SECRETS-ROTATION.md" }, "Read de SECRETS-ROTATION.md"],
  ["Read", { file_path: "docs/remediation.secrets.md" }, "Read de remediation.secrets.md"],
  ["Read", { file_path: "docs/rotation-secrets.md" }, "Read de rotation-secrets.md"],
  ["Read", { file_path: "SECRETS.md" }, "Read de SECRETS.md"],
  ["Grep", { pattern: "mot", path: "C:\\dev\\produit\\docs\\SECRETS-ROTATION.md" }, "Grep dont le path est le document de secrets"],
  ["Grep", { pattern: "mot", glob: "**/SECRETS*.md" }, "Grep au filtre **/SECRETS*.md"],
  ["Grep", { pattern: "mot", glob: "**/*secrets*.md" }, "Grep au filtre **/*secrets*.md"],
];
for (const [outil, entree, nom] of ROUGES_SECRETS_OUTILS) {
  check(`rouge TF-3266 — ${nom} : refusé, le refus nomme la voie env-masque.mjs et la marque`, () => {
    const r = jouer(outil, entree);
    if (r.code !== 2 || !/LECTURE DE \.env REFUSÉE \(D-106 \(b\)\)/.test(r.err) || !/env-masque\.mjs/.test(r.err) || !/SECRETS\*\.md/.test(r.err)) throw new Error(`exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}
for (const [outil, c, nom] of [
  ["Bash", "cat docs/SECRETS-ROTATION.md", "cat"], ["Bash", "grep -n motdepasse docs/SECRETS-ROTATION.md", "grep"], ["Bash", "head -20 ./docs/remediation.secrets.md", "head"],
  ["Bash", "sed -n 1,30p docs/rotation-secrets.md", "sed"], ["Bash", "rg valeur SECRETS.md", "rg"], ["Bash", "git show HEAD:docs/SECRETS-ROTATION.md", "git show"],
  ["PowerShell", "Get-Content .\\docs\\SECRETS-ROTATION.md", "Get-Content"], ["PowerShell", "Select-String -Path docs/SECRETS-ROTATION.md -Pattern valeur", "Select-String"],
  ["Bash", `node -e "console.log(require('fs').readFileSync('docs/SECRETS-ROTATION.md','utf8'))"`, "node -e qui l'ouvre"],
]) {
  check(`rouge TF-3266 — ${nom} du document de secrets (${outil}) : refusé`, () => {
    const r = cmd(outil, c);
    if (r.code !== 2 || !/LECTURE DE \.env REFUSÉE/.test(r.err)) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}
for (const [outil, entree, nom] of [
  ["Read", { file_path: "docs/README.md" }, "Read d'un Markdown ordinaire"],
  ["Read", { file_path: "references/FICHIERS-ENV.md" }, "Read de la doctrine des fichiers d'environnement"],
  ["Read", { file_path: "docs/SECRETS-ROTATION.md.example" }, "Read d'un modèle de document de secrets"],
  ["Read", { file_path: "docs/insecrets.md" }, "Read d'un nom qui contient secrets sans séparateur"],
  ["Read", { file_path: "docs/secrets-guide.txt" }, "Read d'un fichier secrets non Markdown"],
  ["Grep", { pattern: "mot", glob: "**/*.md" }, "Grep au filtre **/*.md"],
]) {
  check(`vert TF-3266 — ${nom} : laisse passer`, () => {
    const r = jouer(outil, entree);
    if (r.code !== 0) throw new Error(`exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}
for (const [outil, c, nom] of [
  ["Bash", "cat docs/README.md", "cat d'un Markdown ordinaire"],
  ["Bash", "git check-ignore docs/SECRETS-ROTATION.md", "git check-ignore du document de secrets"],
  ["Bash", "ls -la docs/SECRETS-ROTATION.md", "ls du document de secrets"],
  ["Bash", `node "${join(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "env-masque.mjs")}" docs/SECRETS-ROTATION.md`, "le remède : env-masque.mjs sur le document de secrets"],
  ["Bash", `node "${join(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "env-masque.mjs")}" docs/SECRETS-ROTATION.md --cles`, "le remède : env-masque.mjs --cles"],
]) {
  check(`vert TF-3266 — ${nom} (${outil}) : laisse passer`, () => {
    const r = cmd(outil, c);
    if (r.code !== 0) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}

// ---------------------------------------------------------------------------------------------------
// TF-2861 (05/12/2026) — la voie qui passe une clé à un processus sans l'afficher est citée par le refus, et le remède passe
// ---------------------------------------------------------------------------------------------------
const AVEC_ENV = join(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "avec-env.mjs");
check("rouge TF-2861 — le refus cite la voie qui PASSE une clé à un processus sans l'afficher (avec-env.mjs)", () => {
  const r = cmd("Bash", "cat .env");
  for (const attendu of [/avec-env\.mjs/, /--cles A,B/, /--fiche-acces/, /ACCES_MOT_DE_PASSE/, /sans l'afficher/]) {
    if (!attendu.test(r.err)) throw new Error(`message sans ${attendu} : ${r.err.slice(0, 300)}`);
  }
});
for (const [outil, c, nom] of [
  ["Bash", `node "${AVEC_ENV}" .env -- python smoke.py`, "avec-env sur .env, commande Python"],
  ["Bash", `node "${AVEC_ENV}" .env --cles API_KEY,API_URL -- node banc.mjs --reel`, "avec-env --cles"],
  ["Bash", `node "${AVEC_ENV}" ./produit/.env.production -- npm run evaluer`, "avec-env sur .env.production"],
  ["PowerShell", `node "${AVEC_ENV}" C:\\dev\\produit\\.env -- python corpus.py`, "avec-env sous PowerShell"],
  ["Bash", `node "${AVEC_ENV}" --fiche-acces ${ACCES} --compte demo -- node essai.mjs`, "avec-env --fiche-acces d'une fiche d'accès locale"],
  ["Bash", "node scripts/avec-env.mjs .env -- python smoke.py", "avec-env par chemin relatif"],
]) {
  check(`vert TF-2861 — remède joué : ${nom} (${outil}) : laisse passer`, () => {
    const r = cmd(outil, c);
    if (r.code !== 0) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}

// ---------------------------------------------------------------------------------------------------
// TF-3076 (05/12/2026) — la vérification que le contrat d'agent prescrit (TF-2619) passe ; le vrai positif reste refusé
// ---------------------------------------------------------------------------------------------------
// Le contrat prescrit `find <destination> -name ".env*"` ; un agent y a ajouté `| xargs ls` ou `| xargs wc -l`, et le hook
// refusait : `xargs` comptait comme lecteur quelle que soit la commande qu'il lance. Les fixtures n'ouvrent aucun fichier.
const VERTS_TF3076 = [
  ["Bash", 'find /c/dev/copie -name ".env*"', "find -name sans tuyau (la forme du contrat)"],
  ["Bash", 'find /c/dev/copie -name ".env*" | xargs ls', "find | xargs ls"],
  ["Bash", 'find /c/dev/copie -name ".env*" -print0 | xargs -0 ls -l', "find -print0 | xargs -0 ls -l"],
  ["Bash", 'find /c/dev/copie -name ".env*" | xargs wc -l', "find | xargs wc -l"],
  ["Bash", 'find /c/dev/copie -name ".env*" | xargs -r rm', "find | xargs -r rm"],
  ["Bash", 'find /c/dev/copie -name ".env*" | xargs -n 1 stat', "find | xargs -n 1 stat (option à valeur)"],
  ["Bash", 'find /c/dev/copie -name ".env*" | xargs -I {} basename {}', "find | xargs -I {} basename"],
  ["Bash", 'find /c/dev/copie -name ".env*" | xargs', "find | xargs seul (répète echo)"],
  ["Bash", 'find /c/dev/copie -name ".env*" -exec ls -l {} +', "find -exec ls"],
  ["PowerShell", 'Get-ChildItem -Recurse -Force -Filter ".env*" C:\\dev\\copie', "Get-ChildItem -Filter (la forme du contrat)"],
  ["PowerShell", 'Get-ChildItem -Recurse -Force -Filter ".env*" C:\\dev\\copie | Select-Object -ExpandProperty FullName', "Get-ChildItem | Select-Object FullName"],
  ["PowerShell", '(Get-ChildItem -Recurse -Force -Filter ".env*" C:\\dev\\copie).Count', "Get-ChildItem .Count"],
];
for (const [outil, c, nom] of VERTS_TF3076) {
  check(`vert TF-3076 — ${nom} (${outil}) : laisse passer`, () => {
    const r = cmd(outil, c);
    if (r.code !== 0) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}
const ROUGES_TF3076 = [
  ["Bash", 'find /c/dev/copie -name ".env*" | xargs cat', "find | xargs cat"],
  ["Bash", 'find /c/dev/copie -name ".env*" -print0 | xargs -0 cat', "find -print0 | xargs -0 cat"],
  ["Bash", 'find /c/dev/copie -name ".env*" | xargs -I {} cat {}', "find | xargs -I {} cat (option à valeur sautée, lecteur trouvé)"],
  ["Bash", 'find /c/dev/copie -name ".env*" | xargs -n 1 head', "find | xargs -n 1 head"],
  ["Bash", 'find /c/dev/copie -name ".env*" | xargs sort', "find | xargs sort"],
  ["Bash", "find /c/dev/copie -name '.env*' | xargs sh -c 'cat \"$0\"'", "find | xargs sh -c (commande non listée : refus conservé)"],
  ["Bash", 'find /c/dev/copie -name ".env*" | xargs ls | xargs cat', "find | xargs ls | xargs cat"],
  ["Bash", 'find /c/dev/copie -name ".env*" -exec cat {} +', "find -exec cat"],
  ["PowerShell", 'Get-ChildItem -Recurse -Force -Filter ".env*" C:\\dev\\copie | Get-Content', "Get-ChildItem | Get-Content"],
  ["PowerShell", 'Get-ChildItem -Recurse -Force -Filter ".env*" C:\\dev\\copie | Select-String KEY', "Get-ChildItem | Select-String"],
];
for (const [outil, c, nom] of ROUGES_TF3076) {
  check(`rouge TF-3076 — ${nom} (${outil}) : refusé (le vrai positif reste)`, () => {
    const r = cmd(outil, c);
    if (r.code !== 2 || !/LECTURE DE \.env REFUSÉE/.test(r.err)) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}

// ---------------------------------------------------------------------------------------------------
// TF-3099 (06/12/2026) — `env-session.mjs --executer NOM -- <commande>` : la voie permise passe ; la commande qu'elle lance se juge
// ---------------------------------------------------------------------------------------------------
// RP-235 : un jeton rangé dans un `.env` doit atteindre un sous-processus sans que la session le lise. La commande ne nomme aucun `.env`
// (fichier par défaut) ou le nomme comme valeur de `--depuis` : le hook la laisse passer. Mais ce qui suit `--` est une commande à son
// tour : `-- cat .env` affichait le fichier ENTIER (le masquage ne couvre que les valeurs passées), le hook ne le voyait pas.
const ENV_SESSION = join(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "env-session.mjs");
for (const [outil, c, nom] of [
  ["Bash", `node "${ENV_SESSION}" --executer RAILWAY_API_TOKEN -- railway whoami`, "env-session --executer, fichier par défaut"],
  ["Bash", `node scripts/env-session.mjs --executer RAILWAY_API_TOKEN --depuis ./produit/.env -- railway status`, "env-session --executer --depuis un .env"],
  ["Bash", `node scripts/env-session.mjs --executer RAILWAY_API_TOKEN,AUTRE --depuis .env.production --coque -- railway up`, "env-session --executer deux noms, --coque"],
  ["PowerShell", `node "${ENV_SESSION}" --executer RAILWAY_API_TOKEN --depuis C:\\dev\\produit\\.env -- railway whoami`, "env-session --executer sous PowerShell"],
  ["Bash", `node "${AVEC_ENV}" .env --cles RAILWAY_API_TOKEN -- railway whoami`, "avec-env --cles, commande sans .env"],
  ["Bash", `node "${AVEC_ENV}" .env -- node banc.mjs --reel --sortie rapport.txt`, "avec-env, commande à options"],
  ["Bash", `node "${AVEC_ENV}" .env -- grep -rn motif docs/`, "avec-env, grep d'un dossier sans .env"],
]) {
  check(`vert TF-3099 — remède joué : ${nom} (${outil}) : laisse passer`, () => {
    const r = cmd(outil, c);
    if (r.code !== 0) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}
for (const [outil, c, nom] of [
  ["Bash", `node scripts/env-session.mjs --executer RAILWAY_API_TOKEN --depuis .env -- cat .env`, "env-session --executer -- cat .env"],
  ["Bash", `node "${ENV_SESSION}" --executer X -- grep KEY .env.production`, "env-session --executer -- grep sur .env.production"],
  ["PowerShell", `node "${ENV_SESSION}" --executer X --depuis .env -- Get-Content .env`, "env-session --executer -- Get-Content .env"],
  ["Bash", `node "${AVEC_ENV}" .env --cles X -- cat .env`, "avec-env -- cat .env (le masquage ne couvre que les clés passées)"],
  ["Bash", `node "${AVEC_ENV}" .env -- bash -c "cat .env"`, "avec-env -- bash -c cat .env"],
  ["Bash", `node scripts/avec-env.mjs ./produit/.env -- node -e "console.log(require('fs').readFileSync('.env','utf8'))"`, "avec-env -- node -e qui ouvre .env"],
  ["Bash", `node "${AVEC_ENV}" .env -- python smoke.py && cat .env`, "avec-env, puis cat .env dans la même ligne"],
]) {
  check(`rouge TF-3099 — ${nom} (${outil}) : refusé (le vrai positif reste)`, () => {
    const r = cmd(outil, c);
    if (r.code !== 2 || !/LECTURE DE \.env REFUSÉE/.test(r.err)) throw new Error(`« ${c} » : exit ${r.code} : ${r.err.slice(0, 160)}`);
  });
}
check("rouge TF-3099 — le refus cite la voie `env-session.mjs --executer`", () => {
  const r = cmd("Bash", "cat .env");
  for (const attendu of [/env-session\.mjs/, /--executer/]) if (!attendu.test(r.err)) throw new Error(`message sans ${attendu} : ${r.err.slice(0, 300)}`);
});

// ---------------------------------------------------------------------------------------------------
// TF-3127 (07/12/2026) — la SORTIE d'un outil (PostToolUse) : une valeur d'un `.env` du produit qui y paraît est signalée.
// Les `.env` ci-dessous sont FICTIFS, écrits dans un dossier temporaire du poste : aucun vrai `.env` n'est lu.
// ---------------------------------------------------------------------------------------------------
const PROJET = mkdtempSync(join(tmpdir(), "hook-env-sortie-"));
try {
  const V = { cle: "sk-fictif-A1b2C3d4E5f6", commentee: "hunter2-fictif-Zz91", sous: "motdepasse-sous-dossier-77", court: "abc123", port: "3000", example: "exemple-fictif-Q9w8E7r6" };
  writeFileSync(join(PROJET, ".env"), [`API_KEY=${V.cle}`, `# DB_PASS=${V.commentee}`, `PIN=${V.court}`, `PORT=${V.port}`, "NODE_ENV=production"].join("\n") + "\n", "utf8");
  writeFileSync(join(PROJET, ".env.example"), `EXEMPLE_KEY=${V.example}\n`, "utf8");
  mkdirSync(join(PROJET, "backend"));
  writeFileSync(join(PROJET, "backend", ".env"), `ADMIN_PASSWORD="${V.sous}"\n`, "utf8");
  const apres = (tool_name, tool_response, extra = {}) => {
    const r = spawnSync(process.execPath, [HOOK], { encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: PROJET },
      input: JSON.stringify({ hook_event_name: "PostToolUse", tool_name, cwd: PROJET, tool_input: {}, tool_response, ...extra }) });
    let contexte = "";
    try { contexte = JSON.parse(r.stdout || "{}")?.hookSpecificOutput?.additionalContext || ""; } catch { /* sortie non JSON */ }
    return { code: r.status, out: r.stdout || "", err: r.stderr || "", contexte };
  };
  const sansValeur = (r) => { for (const v of Object.values(V)) for (const Produit-94 of [v, v.slice(0, 6), v.slice(-6)]) if (Produit-94.length >= 6 && (r.out + r.err).includes(Produit-94)) return false; return true; };
  for (const [nom, outil, reponse, cle, fichier] of [
    ["clé active imprimée par une commande Bash", "Bash", { stdout: `chargé : ${V.cle}\n`, stderr: "", interrupted: false }, "API_KEY", ".env"],
    ["mot de passe rangé en COMMENTAIRE, imprimé par un script maison (le constat)", "Bash", { stdout: `ancien mot de passe : ${V.commentee}\n` }, "DB_PASS", ".env"],
    ["valeur d'un `.env` de sous-dossier, rendue par PowerShell", "PowerShell", { stdout: `x ${V.sous} y`, stderr: "" }, "ADMIN_PASSWORD", "backend/.env"],
    ["valeur rendue par Read (réponse imbriquée)", "Read", { type: "text", file: { filePath: "x.log", content: `ligne\n${V.cle}\n` } }, "API_KEY", ".env"],
    ["valeur rendue par Grep (chaîne seule)", "Grep", `x.log:3:${V.cle}`, "API_KEY", ".env"],
  ]) {
    check(`rouge TF-3127 — ${nom} : signalée (exit 0), clé et fichier nommés, aucune valeur dans le signalement`, () => {
      const r = apres(outil, reponse);
      if (r.code !== 0 || !r.contexte.includes(`\`${cle}\``) || !r.contexte.includes(`\`${fichier}\``) || !/TF-3127/.test(r.contexte)) throw new Error(`exit ${r.code} : ${r.out.slice(0, 200)} ${r.err.slice(0, 120)}`);
      if (!sansValeur(r)) throw new Error("le signalement porte une valeur ou un fragment de valeur");
    });
  }
  check("rouge TF-3127 — la clé rangée en commentaire est dite « en commentaire »", () => {
    if (!/en commentaire/.test(apres("Bash", { stdout: V.commentee }).contexte)) throw new Error("mention absente");
  });
  for (const [nom, outil, reponse] of [
    ["une sortie sans aucune valeur", "Bash", { stdout: "build ok, 12 fichiers\n", stderr: "" }],
    ["une valeur de moins de 8 caractères (« abc123 », « 3000 »)", "Bash", { stdout: `${V.court} ${V.port} production\n` }],
    ["la valeur du seul modèle `.env.example`", "Bash", { stdout: `EXEMPLE_KEY=${V.example}\n` }],
    ["un outil qui n'est pas jugé (Write)", "Write", { stdout: V.cle }],
    ["une réponse vide ou absente", "Bash", undefined],
  ]) {
    check(`vert TF-3127 — ${nom} : rien n'est signalé`, () => {
      const r = apres(outil, reponse);
      if (r.code !== 0 || r.out !== "" || r.err !== "") throw new Error(`exit ${r.code} : ${r.out.slice(0, 200)} ${r.err.slice(0, 120)}`);
    });
  }
  check("vert TF-3127 — le remède joué : la sortie de `env-masque.mjs --cle` (chemins, aucune valeur) ne déclenche rien, et masque bien la valeur", () => {
    const m = spawnSync(process.execPath, [SCRIPT, join(PROJET, ".env"), "--cle", "API_KEY"], { encoding: "utf8" });
    if (m.status !== 0 || m.stdout.includes(V.cle)) throw new Error(`remède : exit ${m.status} ${m.stdout}`);
    const m2 = spawnSync(process.execPath, [SCRIPT, join(PROJET, ".env")], { encoding: "utf8" });
    const r = apres("Bash", { stdout: m.stdout + m2.stdout });
    if (r.code !== 0 || r.out !== "") throw new Error(`le remède déclenche le signalement : ${r.out.slice(0, 200)}`);
  });
  check("vert TF-3127 — l'appel AVANT l'outil (sans hook_event_name) est jugé comme avant : `cat .env` refusé, jamais signalé comme une sortie", () => {
    const r = spawnSync(process.execPath, [HOOK], { encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: PROJET },
      input: JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "Bash", cwd: PROJET, tool_input: { command: "cat .env" } }) });
    if (r.status !== 2 || !/LECTURE DE \.env REFUSÉE/.test(r.stderr)) throw new Error(`exit ${r.status} ${r.stderr.slice(0, 120)}`);
  });
  check("vert TF-3127 — un projet sans `.env`, ou une entrée illisible : exit 0, rien", () => {
    const vide = mkdtempSync(join(tmpdir(), "hook-env-vide-"));
    try {
      const r = spawnSync(process.execPath, [HOOK], { encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: vide },
        input: JSON.stringify({ hook_event_name: "PostToolUse", tool_name: "Bash", cwd: vide, tool_response: { stdout: V.cle } }) });
      if (r.status !== 0 || r.stdout !== "") throw new Error(`exit ${r.status} ${r.stdout}`);
      const b = spawnSync(process.execPath, [HOOK], { encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: vide }, input: "{ pas du json" });
      if (b.status !== 0 || b.stdout !== "") throw new Error(`entrée illisible : exit ${b.status}`);
    } finally { rmSync(vide, { recursive: true, force: true }); }
  });
} finally { rmSync(PROJET, { recursive: true, force: true }); }

console.log(`\nhook-fichiers-env : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
