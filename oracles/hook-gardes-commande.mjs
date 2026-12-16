#!/usr/bin/env node
/**
 * hook-gardes-commande.mjs — DEUX GESTES DE COMMANDE QUE LE CONTRAT INTERDISAIT SANS QUE RIEN LES REFUSE (TF-2721, TF-2689, 22/11/2026).
 *
 * 1. UN RELEVÉ NON FILTRÉ DE L'ENVIRONNEMENT N'AFFICHE PAS UN JETON (TF-2721, constat du 15/11/2026).
 *    Le fait : un agent `constructeur` a affiché `CLAUDE_CODE_MESSAGING_TOKEN` dans sa transcription par un relevé non filtré de l'environnement ; tout ce
 *    qu'un outil affiche entre dans la transcription locale, en clair. Le hook REFUSE (exit 2) : `env` et `printenv` sans nom de variable, `set`, `export` et
 *    `declare -x|-p` sans affectation, `cat /proc/<pid>/environ`, `Get-ChildItem|Get-Item env:` (liste entière), `[Environment]::GetEnvironmentVariables()`,
 *    un code en ligne (`node -e`, `python -c`) qui imprime `process.env` ou `os.environ` en entier, et l'affichage d'UNE variable dont le nom évoque un
 *    secret (`printenv X_TOKEN`, `echo $X_API_KEY`, `Write-Host $env:X_SECRET`). Il LAISSE PASSER la lecture d'une variable ordinaire (`printenv FORGE_ROOT`,
 *    `$env:FORGE_ROOT`), `env A=1 commande`, `set -e`, un test de présence qui n'affiche rien. La voie permise : `node scripts\env-session.mjs`
 *    (jetons masqués), avec `--noms`, `--var NOM`, `--presente NOM`.
 *
 * 2. UN PROCESSUS SE VISE PAR LE PID NOTÉ À SON LANCEMENT, JAMAIS PAR LE MOTIF DE SA LIGNE DE COMMANDE (TF-2689, constat du 16/11/2026, lot fws).
 *    Le fait : pour arrêter sa propre recette, un agent de campagne a tué 3 processus dont la ligne contenait `oracles/self-test.mjs` ; 2 n'étaient pas les
 *    siens (recettes d'autres agents). Le contrat n'interdisait pas l'arrêt par motif. Le hook REFUSE : `taskkill` sans `/PID`, `Stop-Process -Name` ou `Stop-Process
 *    <nom>`, un `Stop-Process` ou `kill` alimenté par un tuyau (sauf d'un PID lu : `Get-Content`, `echo`), `Stop-Process -Id (Get-Process …)`, `pkill`, `killall`,
 *    `kill $(pgrep …)`, `… | xargs kill`, `.Terminate()`, `wmic process … delete|terminate`. Il LAISSE PASSER `taskkill /PID <n> [/T] [/F]`, `Stop-Process -Id <n>`,
 *    `kill <n>`. Le remède est joué par le banc : `node scripts\processus-par-pid.mjs arreter --pid <n> --arbre` arrête le processus et ses enfants, puis VÉRIFIE
 *    par la liste des processus (TF-2731) ; `lancer` en note le PID au lancement.
 *
 * 3. UN HEREDOC À CONTENU ACCENTUÉ, CHEZ UN AGENT DE LA FLOTTE (TF-2828, constat du 15/11/2026). Le contrat d'agent de campagne interdit d'écrire un fichier par heredoc quand son contenu est
 *    accentué ; l'agent du lot L5 l'a fait, déclaré en écart, sans qu'aucun hook l'arrête. Le hook REFUSE, quand l'entrée porte un `agent_id`, un document ici ou un here-string PowerShell dont
 *    le corps a un caractère hors ASCII, hors message de commit. La session (sans `agent_id`) n'est pas jugée. Le remède : l'outil Write, puis le fichier lancé par son chemin.
 *
 * 4. UNE TÂCHE DE FOND SE LANCE PAR L'OUTIL COMMUN (TF-3094, constat du 06/12/2026). Des recettes lancées sans console ont ouvert jusqu'à 4 fenêtres DOS par seconde et
 *    tournaient 30 minutes après leur agent. Le hook REFUSE `Start-Process` d'un programme console sans `-Wait` ou sans masque, `start` de cmd sans `/b /wait`, et sous Bash
 *    `&` sans `wait`, `nohup`, `setsid`, `disown`. Détail et cas laissés passer : section 4 plus bas. Rejoué le 06/12/2026 sur 46 794 commandes de 7 jours : 361 refus, tous de
 *    vrais lancements de fond.
 *
 * NON JUGÉ (déclaré) : un arrêt par un script dont le texte n'est pas dans la commande ; un nom de variable de jeton assemblé à l'exécution ; un secret porté par une
 * variable au nom banal ; une commande encodée (`-EncodedCommand`, `base64 -d | sh`) ; un PID noté à tort (le hook décide sur la FORME de la cible, pas sur son
 * exactitude). Hook `PreToolUse` sur `Bash` et `PowerShell`. Jamais de lecture de fichier : le hook décide sur le texte de la commande.
 *
 * Usage : node oracles\hook-gardes-commande.mjs      (stdin : JSON du hook PreToolUse)
 * Exit : 0 laisse passer · 2 refuse (motif sur stderr).
 */
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { decouper } from "./hook-fichiers-env.mjs";
import { nomSecret } from "../scripts/env-session.mjs";

export const OUTILS = new Set(["Bash", "PowerShell"]);
const ICI = dirname(fileURLToPath(import.meta.url));
export const SCRIPT_ENV = resolve(ICI, "..", "scripts", "env-session.mjs");
export const SCRIPT_PROCESSUS = resolve(ICI, "..", "scripts", "processus-par-pid.mjs");

const base = (m) => String(m).split(/[\\/]/).pop().replace(/\.(?:exe|cmd|bat|ps1)$/i, "").toLowerCase();
const PREFIXES = new Set(["sudo", "command", "builtin", "exec", "nohup", "time", "nice", "call", "&", "then", "else", "do", "if", "while", "until", "!", "{", "}"]);

/**
 * La commande sans le CORPS de ses documents ici (`<<'EOF' … EOF`, `<<EOF`, `<<-EOF`) : un message de commit ou un fichier écrit par `cat <<EOF` n'est pas une suite de commandes, et
 * ses lignes ne se jugent pas comme telles (un message qui cite « pkill -f » en début de ligne serait refusé à tort). La ligne qui ouvre le document reste jugée.
 */
export function sansHeredoc(commande) {
  const lignes = String(commande || "").split("\n");
  const sortie = [];
  let fin = null;
  for (const l of lignes) {
    if (fin !== null) { if (l.trim() === fin) fin = null; continue; }
    sortie.push(l);
    const m = /<<-?\s*(?:'([^']+)'|"([^"]+)"|\\?([A-Za-z_][\w]*))/.exec(l);
    if (m) fin = m[1] || m[2] || m[3];
  }
  return sortie.join("\n");
}

/** Le texte sans ses chaînes entre guillemets : une charge qui n'est qu'un mot dans un message ne se juge pas comme une commande. */
const sansGuillemets = (t) => String(t).replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, '""');

/** Les étages d'une commande, chacun réduit à { cmd, args } (affectations et préfixes sautés ; `env` reste une commande). */
function etagesDe(texte) {
  const sortie = [];
  for (const chaine of decouper(texte)) {
    chaine.forEach((mots, rang) => {
      const utiles = [];
      for (let k = 0; k < mots.length; k++) { if (/^[<>]/.test(mots[k])) { k++; continue; } utiles.push(mots[k]); }
      let i = 0;
      while (i < utiles.length && (/^[A-Za-z_]\w*=/.test(utiles[i]) || PREFIXES.has(utiles[i].toLowerCase()))) i++;
      if (i >= utiles.length) return;
      sortie.push({ cmd: base(utiles[i]), args: utiles.slice(i + 1), rang, amont: chaine.slice(0, rang).map((m) => base(m[0] ?? "")) });
    });
  }
  return sortie;
}

// ---------------------------------------------------------------------------------------------------
// 1. L'environnement
// ---------------------------------------------------------------------------------------------------
const AFFICHEURS = "echo|printf|write-output|write-host|write-error|write-warning|out-host|print";
const NOM_ENV_PS = /^\$?\{?env:\\?(\*?)([A-Za-z_][\w.\-]*)?\}?$/i;

/** Les fautes d'un relevé d'environnement dans une commande (liste de phrases courtes). */
export function fautesEnvironnement(commande, profondeur = 0) {
  const fautes = [];
  if (profondeur > 3) return fautes;
  const texte = sansHeredoc(commande);
  if (!/env|set|export|declare|typeset|environ|Environment|Get-ChildItem|gci|\bls\b|\bdir\b|Get-Item|\bgi\b|TOKEN|SECRET|KEY|PASS|AUTH|CREDENTIAL/i.test(texte)) return fautes;

  for (const m of texte.matchAll(/\$\(([^()]*)\)/g)) fautes.push(...fautesEnvironnement(m[1], profondeur + 1));
  // Le texte brut : les formes qu'aucun découpage de mots ne voit.
  if (/\/proc\/[^\s/]+\/environ\b/.test(texte)) fautes.push("lecture de `/proc/<pid>/environ` (l'environnement entier d'un processus)");
  if (/\[\s*(?:System\.)?Environment\s*\]\s*::\s*GetEnvironmentVariables\s*\(\s*\)/i.test(texte)) fautes.push("`[Environment]::GetEnvironmentVariables()` (l'environnement entier)");

  for (const { cmd, args } of etagesDe(texte)) {
    const libres = args.filter((a) => !a.startsWith("-") && !a.startsWith("/"));
    if (/^(?:bash|sh|zsh|dash|ksh)$/.test(cmd)) {
      const k = args.findIndex((a) => /^-[a-z]*c[a-z]*$/.test(a));
      if (k >= 0 && args[k + 1] !== undefined) fautes.push(...fautesEnvironnement(args[k + 1], profondeur + 1));
    } else if (/^(?:powershell|pwsh)$/.test(cmd)) {
      const k = args.findIndex((a) => /^-(?:command|c|cmd)$/i.test(a));
      if (k >= 0) fautes.push(...fautesEnvironnement(args.slice(k + 1).join(" "), profondeur + 1));
    } else if (cmd === "cmd") {
      const k = args.findIndex((a) => /^\/[ck]$/i.test(a));
      if (k >= 0) fautes.push(...fautesEnvironnement(args.slice(k + 1).join(" "), profondeur + 1));
    } else if (cmd === "env") {
      if (!libres.some((a) => !/^\w+=/.test(a))) fautes.push("`env` sans commande liste tout l'environnement");
    } else if (cmd === "printenv") {
      if (!libres.length) fautes.push("`printenv` sans nom liste tout l'environnement");
      for (const n of libres) if (nomSecret(n)) fautes.push(`\`printenv ${n}\` affiche une variable de jeton`);
    } else if (cmd === "set") {
      if (!args.length) fautes.push("`set` sans argument liste les variables, l'environnement compris");
    } else if (cmd === "export") {
      if (!libres.length && (!args.length || args.every((a) => /^-[a-z]*p[a-z]*$/.test(a)))) fautes.push("`export` sans affectation liste l'environnement exporté");
    } else if (cmd === "declare" || cmd === "typeset") {
      if (!libres.length && args.some((a) => /^-[a-z]*[xp][a-z]*$/.test(a))) fautes.push(`\`${cmd} -x|-p\` sans nom liste l'environnement`);
    } else if (/^(?:get-childitem|gci|ls|dir|get-item|gi)$/.test(cmd)) {
      for (const a of args) {
        const m = NOM_ENV_PS.exec(a.replace(/^-path$/i, ""));
        if (!m) continue;
        if (m[1] === "*" || !m[2]) fautes.push(`\`${cmd} env:\` liste tout l'environnement`);
        else if (nomSecret(m[2])) fautes.push(`\`${cmd} env:${m[2]}\` affiche une variable de jeton`);
      }
    } else if (/^(?:node|nodejs|bun|deno)$/.test(cmd) || /^(?:python|python3|py)$/.test(cmd)) {
      const enLigne = /^(?:node|nodejs|bun|deno)$/.test(cmd) ? /^(?:-e|--eval|-p|--print|eval)$/ : /^-c$/;
      if (args.some((a) => enLigne.test(a))) {
        const code = args.join(" ");
        // C-03 : `-p` et `--print` impriment la valeur de l'expression, un puits implicite (`node -p process.env`).
        const imprime = /^(?:node|nodejs|bun|deno)$/.test(cmd) && args.some((a) => /^(?:-p|--print)$/.test(a));
        const puits = /console\.(?:log|error|info|dir|warn)|process\.std(?:out|err)\.write|JSON\.stringify|util\.inspect|Object\.(?:entries|values)|\bprint\s*\(|pprint|json\.dumps/;
        const entier = /process\.env(?![\w.\[])|(?<![\w.])os\.environ(?![\w.\[])|os\.environ\.(?:items|values|copy)\s*\(|dict\s*\(\s*os\.environ\s*\)/;
        if (entier.test(code) && (imprime || puits.test(code))) fautes.push(`\`${cmd}\` avec un code en ligne qui imprime tout l'environnement`);
      }
    }
  }
  // L'affichage d'UNE variable de jeton : `echo $X_TOKEN`, `Write-Host $env:X_SECRET`, `echo ${X_API_KEY}`.
  const reAffiche = new RegExp(`\\b(?:${AFFICHEURS})\\b[^\\n;|&]*?\\$\\{?(?:env:)?([A-Za-z_][\\w.]*)\\}?`, "gi");
  for (const m of texte.matchAll(reAffiche)) if (nomSecret(m[1])) fautes.push(`affichage de la variable de jeton \`${m[1]}\``);
  return [...new Set(fautes)];
}

// ---------------------------------------------------------------------------------------------------
// 2. L'arrêt d'un processus
// ---------------------------------------------------------------------------------------------------
const SOURCES_DE_PID_LU = new Set(["get-content", "gc", "cat", "echo", "write-output", "printf", "type"]);
const ARRETEURS = new Set(["stop-process", "spps", "kill", "taskkill", "pkill", "killall"]);

/** Les fautes d'un arrêt de processus par motif dans une commande. */
export function fautesArretParMotif(commande, profondeur = 0) {
  const fautes = [];
  if (profondeur > 3) return fautes;
  const texte = sansHeredoc(commande);
  if (!/kill|Stop-Process|spps|Terminate|wmic/i.test(texte)) return fautes;

  for (const m of texte.matchAll(/\$\(([^()]*)\)/g)) fautes.push(...fautesArretParMotif(m[1], profondeur + 1));
  const hors = sansGuillemets(texte);
  if (/\bStop-Process\b[^|;\n]*\(\s*(?:Get-(?:Process|CimInstance|WmiObject)|gps|gcim)/i.test(hors)) fautes.push("`Stop-Process` dont la cible est une requête de processus");
  if (/\bkill\b[^|;\n]*(?:\$\(|`)\s*(?:pgrep|ps|pidof)\b/.test(hors)) fautes.push("`kill` dont la cible est la sortie de `pgrep` ou `ps`");
  if (/\|\s*xargs\s+(?:-\S+\s+)*kill\b/.test(hors)) fautes.push("`… | xargs kill` : la cible vient d'un filtre");
  if (/\|\s*(?:ForEach-Object|ForEach|%)(?![\w-])[^|]*\b(?:Stop-Process|spps|taskkill)\b/i.test(hors) && !/^\s*(?:Get-Content|gc|cat|echo|Write-Output|type)\b/i.test(hors))
    fautes.push("`Stop-Process` ou `taskkill` dans un `ForEach-Object` alimenté par un tuyau : la cible est celle d'un filtre, pas un PID noté");
  if (/\.Terminate\s*\(|Invoke-CimMethod[^|;\n]*Terminate|\bwmic\b[^|;\n]*\bprocess\b[^|;\n]*\b(?:delete|call\s+terminate)\b/i.test(hors)) fautes.push("arrêt par la méthode `Terminate` ou `wmic process … delete` sur une sélection");

  for (const { cmd, args, amont } of etagesDe(texte)) {
    const bas = args.map((a) => a.toLowerCase());
    if (/^(?:bash|sh|zsh|dash|ksh)$/.test(cmd)) {
      const k = args.findIndex((a) => /^-[a-z]*c[a-z]*$/.test(a));
      if (k >= 0 && args[k + 1] !== undefined) fautes.push(...fautesArretParMotif(args[k + 1], profondeur + 1));
      continue;
    }
    if (/^(?:powershell|pwsh)$/.test(cmd)) {
      const k = args.findIndex((a) => /^-(?:command|c|cmd)$/i.test(a));
      if (k >= 0) fautes.push(...fautesArretParMotif(args.slice(k + 1).join(" "), profondeur + 1));
      continue;
    }
    if (cmd === "cmd") {
      const k = args.findIndex((a) => /^\/[ck]$/i.test(a));
      if (k >= 0) fautes.push(...fautesArretParMotif(args.slice(k + 1).join(" "), profondeur + 1));
      continue;
    }
    if (!ARRETEURS.has(cmd)) continue;
    if (cmd === "pkill" || cmd === "killall") { fautes.push(`\`${cmd}\` arrête par nom ou par motif de ligne de commande`); continue; }
    if (cmd === "taskkill") {
      if (!bas.some((a) => /^[/-]pid$/.test(a))) fautes.push("`taskkill` sans `/PID` (arrêt par nom d'image `/IM` ou par filtre `/FI`)");
      continue;
    }
    // Stop-Process, spps, kill
    // C-02 : `-Name:node` vaut `-Name node` ; le paramètre se compare sans son suffixe `:valeur`.
    const parNom = bas.some((a) => /^-(?:name|processname|n)$/.test(a.replace(/:[\s\S]*$/, "")));
    if (parNom) { fautes.push(`\`${cmd} -Name\` arrête par nom de processus`); continue; }
    const libres = args.filter((a) => !a.startsWith("-"));
    const idDonne = bas.some((a) => /^-id$/.test(a));
    if (cmd !== "kill" && !idDonne && libres.some((a) => !/^\d+$/.test(a) && !a.startsWith("$"))) fautes.push(`\`${cmd} <nom>\` arrête par nom de processus`);
    if (amont.length && !amont.every((c) => SOURCES_DE_PID_LU.has(c))) fautes.push(`\`${cmd}\` alimenté par un tuyau (\`${amont.join(" | ")}\`) : la cible est celle d'un filtre, pas un PID noté`);
  }
  return [...new Set(fautes)];
}

// ---------------------------------------------------------------------------------------------------
// 4. Le lancement d'une tâche hors de l'outil commun (TF-3094, 06/12/2026)
// ---------------------------------------------------------------------------------------------------
// Le fait : le 06/12/2026, des recettes lancées sans console ont ouvert jusqu'à 4 fenêtres DOS vides par seconde, et tournaient encore 30 minutes après leur agent.
// `processus-par-pid.mjs lancer` les lance désormais par un relais (console masquée, durée bornée, plafond du poste) ; les autres voies de lancement contournent ces trois
// garanties. Le hook REFUSE : `Start-Process` (ou ses alias `start`, `saps` sous PowerShell) d'un programme console sans `-Wait` (tâche de fond) ou sans `-NoNewWindow` /
// `-WindowStyle Hidden` (fenêtre visible) ; `start` de cmd d'un programme console sans `/b` et `/wait` ; sous Bash, une commande mise en fond par `&` sans `wait` dans la même
// commande, `nohup`, `setsid`, `disown`. Il LAISSE PASSER : `Start-Process` d'une application à fenêtre (Docker Desktop, Word, un navigateur, une adresse), `Start-Process -Wait
// -NoNewWindow`, `start /b /wait`, `a & b & wait` (parallélisme borné par la commande), `&&`, `2>&1`, `&>`, l'opérateur d'appel `&` de PowerShell.
// 07/12/2026 (TF-3094, reste 1, « toute commande qui ouvre une console visible ») : la liste des programmes console s'étend (terminal `wt`, docker, dotnet, ssh, make, cargo, go…), un script
// lancé par son extension (`.bat`, `.cmd`, `.ps1`, `.sh`, `.py`, `.js`, `.mjs`, `.cjs`) vaut un programme console, et la création de processus par l'API est refusée hors guillemets :
// `[Diagnostics.Process]::Start` (sauf une adresse), `ProcessStartInfo`, `Win32_Process` avec `Create` (CIM, WMI), `wmic process call create`. Rejoué le 07/12/2026 sur 44 701 commandes
// distinctes de 7 jours (777 transcriptions) : 0 refus de plus que le garde d'avant (202 des deux côtés).
// NON JUGÉ (déclaré) : un lancement écrit dans un script dont le texte n'est pas dans la commande, ou entre guillemets (`bash -c "x &"`) ; `Start-Job` (son processus meurt avec
// l'appel d'outil) ; un programme console absent de la liste ci-dessous.
const PROGRAMMES_CONSOLE = new Set(["node", "nodejs", "python", "python3", "py", "bash", "sh", "cmd", "powershell", "pwsh", "git", "npm", "npx", "pnpm", "yarn", "uv", "uvx",
  "claude", "pytest", "deno", "bun", "gh", "az", "wsl", "conhost", "ping", "curl", "wrangler", "codex", "gemini",
  // 07/12/2026 (TF-3094, reste 1) : « toute commande qui ouvre une console visible » — les autres programmes console courants du parc, et le terminal lui-même
  "wt", "docker", "dotnet", "ssh", "scp", "make", "cargo", "rustc", "go", "java", "ruby", "perl", "php", "tsc", "tsx", "ts-node", "vite", "terraform", "kubectl", "railway", "vercel",
  "supabase", "gcloud", "aws", "psql", "ruff", "mypy", "pip", "pip3", "poetry", "cscript"]);
/** Un script lancé par son extension ouvre l'interpréteur associé, donc une console (`Start-Process recette.bat`, `start self_test.py`). */
const EST_SCRIPT = /\.(?:bat|cmd|ps1|sh|py|js|mjs|cjs)$/i;
const sansQuotes = (m) => String(m ?? "").replace(/^["']|["']$/g, "");
const estConsole = (cible) => PROGRAMMES_CONSOLE.has(base(sansQuotes(cible))) || EST_SCRIPT.test(sansQuotes(cible));

/** Les fautes de lancement hors de l'outil commun dans une commande ; `outil` vaut "Bash" ou "PowerShell". */
export function fautesLancementHorsOutil(commande, outil = "Bash", profondeur = 0) {
  const fautes = [];
  if (profondeur > 3) return fautes;
  let texte = sansHeredoc(commande);
  // PowerShell : `$p = Start-Process …` — l'affectation n'est pas la commande.
  if (outil === "PowerShell") texte = texte.replace(/(^|[;\n(|{])\s*\$[\w:.]+\s*=\s*/g, "$1 ");
  if (outil === "Bash") {
    const hors = sansGuillemets(texte);
    if (/(?<![&|<>0-9])&(?![&>])/.test(hors) && !/\bwait\b/.test(hors)) fautes.push("une commande mise en fond par `&` sans `wait` dans le même appel");
    if (/(?:^|[;&|\n(])\s*(?:nohup|setsid)\s/.test(hors) || /(?:^|[;&|\n(])\s*disown\b/.test(hors)) fautes.push("`nohup`, `setsid` ou `disown` : une tâche détachée de l'appel");
  }
  for (const { cmd, args } of etagesDe(texte)) {
    const bas = args.map((a) => a.toLowerCase());
    if (/^(?:bash|sh|zsh|dash|ksh)$/.test(cmd)) {
      const k = args.findIndex((a) => /^-[a-z]*c[a-z]*$/.test(a));
      if (k >= 0 && args[k + 1] !== undefined) fautes.push(...fautesLancementHorsOutil(args[k + 1], "Bash", profondeur + 1));
      continue;
    }
    if (/^(?:powershell|pwsh)$/.test(cmd)) {
      const k = args.findIndex((a) => /^-(?:command|c|cmd)$/i.test(a));
      if (k >= 0) fautes.push(...fautesLancementHorsOutil(args.slice(k + 1).join(" "), "PowerShell", profondeur + 1));
      continue;
    }
    if (cmd === "cmd") {
      const k = args.findIndex((a) => /^\/[ck]$/i.test(a));
      if (k >= 0) fautes.push(...fautesLancementHorsOutil(args.slice(k + 1).join(" "), "cmd", profondeur + 1));
      continue;
    }
    const facon = cmd === "start-process" || cmd === "saps" || (cmd === "start" && (outil === "PowerShell" || args.some((a) => /^-[a-z]/i.test(a)))) ? "ps"
      : cmd === "start" ? "cmd" : null;
    if (facon === "ps") continue;   // jugé plus bas sur le texte de l'instruction : le découpage en mots coupe aux parenthèses (`-ArgumentList ($a -join ',')`)
    if (facon === "cmd") {
      const libres = args.filter((a) => !a.startsWith("/"));
      const cible = libres.find((a) => a !== "");   // le titre `""` de start est vide
      if (!estConsole(cible)) continue;
      if (!(bas.includes("/b") && bas.includes("/wait"))) fautes.push(`\`start ${base(sansQuotes(cible))}\` sans \`/b\` et \`/wait\` : une fenêtre visible ou une tâche de fond`);
    }
  }
  // Start-Process (alias saps, et start sous PowerShell) : l'instruction entière, de son nom à la fin de ligne ou au `;`, chaînes neutralisées pour les drapeaux.
  const reSp = outil === "PowerShell" ? /(?:\bStart-Process\b|\bsaps\b|(?:^|[;\n|{(])\s*start(?=\s+-?[\w"'$]))([^\n;]*)/gi : /(?:\bStart-Process\b|\bsaps\b)([^\n;]*)/gi;
  for (const m of texte.matchAll(reSp)) {
    const instruction = m[1];
    const drapeaux = sansGuillemets(instruction).toLowerCase();
    const fp = /-(?:filepath|fp)\s+("[^"]*"|'[^']*'|\S+)/i.exec(instruction);
    let cible = fp ? fp[1] : null;
    if (!cible) {
      const mots = instruction.trim().match(/"[^"]*"|'[^']*'|\S+/g) || [];
      for (let i = 0; i < mots.length; i++) { if (/^-/.test(mots[i])) { if (!/^-(?:wait|nonewwindow|passthru|usenewenvironment)$/i.test(mots[i])) i++; continue; } cible = mots[i]; break; }
    }
    const nom = base(sansQuotes(cible));
    if (!estConsole(cible)) continue;
    const masque = /-nonewwindow\b/.test(drapeaux) || /-windowstyle\s+hidden\b/.test(sansGuillemets(instruction.replace(/["']hidden["']/gi, "hidden")).toLowerCase());
    if (!/-wait\b/.test(drapeaux)) fautes.push(`\`Start-Process ${nom}\` sans \`-Wait\` : une tâche de fond hors de l'outil commun`);
    else if (!masque) fautes.push(`\`Start-Process ${nom}\` sans \`-NoNewWindow\` ni \`-WindowStyle Hidden\` : une fenêtre visible`);
  }
  // Création de processus par l'API (07/12/2026, TF-3094 reste 1) : ni masque de console ni borne de durée, comme `Start-Process` sans drapeau. Jugée hors guillemets : un message de commit
  // qui cite ces noms n'est pas un lancement ; `Process.Start` d'une adresse (ouvre le navigateur) et la lecture de `Win32_Process` passent.
  const hors = sansGuillemets(texte);
  if (/\[(?:system\.)?diagnostics\.process\]\s*::\s*start\b/i.test(hors) && !/https?:/i.test(texte)) fautes.push("`[Diagnostics.Process]::Start` : un processus créé sans masque de console ni borne de durée");
  if (/\bProcessStartInfo\b/i.test(hors)) fautes.push("`ProcessStartInfo` : un processus créé sans masque de console ni borne de durée");
  if (/\bWin32_Process\b/i.test(hors) && /\bCreate\b/i.test(hors)) fautes.push("`Win32_Process` `Create` (CIM ou WMI) : un processus créé hors de l'outil commun, sans masque ni borne");
  if (/\bwmic\b[^\n]*\bprocess\b[^\n]*\bcall\b[^\n]*\bcreate\b/i.test(hors)) fautes.push("`wmic process call create` : un processus créé hors de l'outil commun, sans masque ni borne");
  return [...new Set(fautes)];
}

/** Juge l'entrée d'un hook PreToolUse : { decision: "laisse" } ou { decision: "refuse", motif }. */
// ---- TF-2828 (15/11/2026) : UN HEREDOC À CONTENU ACCENTUÉ, CHEZ UN AGENT DE LA FLOTTE -----------------------------------------------------------------------------------
// Le fait : l'agent du lot L5 a écrit un script de mesure jetable par heredoc, contenu accentué compris, alors que le contrat d'agent de campagne l'interdit (« écrire les fichiers via les
// outils du harnais, pas de heredoc shell pour du contenu accentué », AGENT-CAMPAGNE.md, section Environnement) ; il l'a déclaré en écart et a vérifié la sortie, mais aucun hook ne l'a arrêté.
// Le dégât que la règle prévient est connu : un heredoc long ou porteur d'antislashs arrive tronqué ou amputé d'un antislash sans erreur (leçon L-001, TF-1300 : une mesure à 0/20 au lieu de 17/20).
// Le hook REFUSE, quand l'entrée porte un `agent_id` (un sous-agent : le harnais le donne à tout hook qu'il déclenche), un document ici (`<<EOF`, `<<'EOF'`) ou un here-string PowerShell
// (`@' … '@`) dont le corps porte un caractère hors ASCII, SAUF un message de commit (`git commit`, `git tag`, `git notes`, `git merge` : le contrat veut des messages en français, accentués, et
// `-F` ne vaut pas mieux ici). La session elle-même (sans `agent_id`) n'est pas jugée : le contrat est celui de l'agent.
// NON JUGÉ (déclaré) : un heredoc ASCII (un antislash y reste exposé : la leçon L-001 le rappelle) ; un contenu accentué écrit par `echo` ou `printf` ; une exception pour les scripts jetables
// hors dépôt dont la sortie est vérifiée (l'autre branche de la proposition) : elle ne s'écrit pas, parce que la voie sûre (l'outil d'écriture, puis `node <chemin>`) ne coûte rien de plus.
const COMMANDES_DE_MESSAGE = /\bgit\b[^\n]*\b(?:commit|tag|notes|merge)\b/i;
/** Les documents ici d'une commande : { ouverture (la ligne qui l'ouvre), corps }. Bash `<<[-]TAG`, PowerShell `@'`/`@"` fermé par `'@`/`"@` en début de ligne. */
export function documentsIci(commande) {
  const lignes = String(commande || "").split("\n");
  const documents = [];
  for (let i = 0; i < lignes.length; i++) {
    const l = lignes[i];
    const bash = /<<-?\s*(?:'([^']+)'|"([^"]+)"|\\?([A-Za-z_]\w*))/.exec(l);
    if (bash) {
      const fin = bash[1] || bash[2] || bash[3];
      let j = i + 1; const corps = [];
      while (j < lignes.length && lignes[j].trim() !== fin) corps.push(lignes[j++]);
      documents.push({ ouverture: l, corps: corps.join("\n") });
      i = j;
      continue;
    }
    const ps = /@(['"])\s*$/.exec(l);
    if (ps) {
      let j = i + 1; const corps = [];
      while (j < lignes.length && !lignes[j].startsWith(`${ps[1]}@`)) corps.push(lignes[j++]);
      documents.push({ ouverture: l, corps: corps.join("\n") });
      i = j;
    }
  }
  return documents;
}
export function fautesHeredocAccentue(commande) {
  return documentsIci(commande)
    .filter((d) => /[^\u0000-\u007f]/.test(d.corps) && !COMMANDES_DE_MESSAGE.test(d.ouverture))
    .map((d) => `un document ici ouvert par « ${d.ouverture.trim().slice(0, 70)} » porte un caractère hors ASCII (${(/[^\u0000-\u007f]/.exec(d.corps) || [""])[0]})`);
}

export function juger(entree) {
  if (!OUTILS.has(entree?.tool_name)) return { decision: "laisse" };
  const commande = entree?.tool_input?.command;
  if (typeof commande !== "string" || !commande.trim()) return { decision: "laisse" };
  const env = fautesEnvironnement(commande), arret = fautesArretParMotif(commande);
  const heredoc = entree?.agent_id ? fautesHeredocAccentue(commande) : [];   // TF-2828 : le contrat est celui de l'agent, la session n'est pas jugée
  const lancement = fautesLancementHorsOutil(commande, entree.tool_name);
  const motifs = [];
  if (lancement.length) motifs.push(`LANCEMENT HORS DE L'OUTIL COMMUN REFUSÉ (TF-3094) — ${lancement.join(" ; ")}. Le 06/12/2026, des recettes lancées sans console ont ouvert jusqu'à 4 fenêtres DOS vides par seconde `
    + `et tournaient encore 30 minutes après leur agent. Une tâche de fond se lance par \`node ${SCRIPT_PROCESSUS} lancer --fichier-pid <fichier> [--sortie <fichier>] -- <commande>\` : `
    + "console masquée, durée bornée (`--duree-max-min`, 90 par défaut), plafond de tâches du poste. Une commande courte se joue au premier plan, ou par le paramètre `run_in_background` de l'outil.");
  if (env.length) motifs.push(`RELEVÉ DE L'ENVIRONNEMENT REFUSÉ (TF-2721) — ${env.join(" ; ")}. Le 15/11/2026, un agent a affiché CLAUDE_CODE_MESSAGING_TOKEN dans sa transcription par un relevé non filtré : `
    + `tout ce qu'un outil affiche entre dans la transcription locale, en clair. Voie permise : \`node ${SCRIPT_ENV}\` (valeurs de jeton masquées), \`--noms\` (les seuls noms), \`--var NOM\`, \`--presente NOM\` (oui ou non).`);
  if (arret.length) motifs.push(`ARRÊT DE PROCESSUS PAR MOTIF REFUSÉ (TF-2689) — ${arret.join(" ; ")}. Le 16/11/2026, un agent de campagne a tué 3 processus dont la ligne contenait oracles/self-test.mjs : 2 n'étaient pas les siens (recettes d'autres agents). `
    + `Un processus se vise par le PID noté à son lancement : \`node ${SCRIPT_PROCESSUS} lancer --fichier-pid <fichier> -- <commande>\` le note, \`node ${SCRIPT_PROCESSUS} arreter --pid <n> --arbre\` arrête ce processus et ses enfants puis VÉRIFIE par la liste des processus (TF-2731).`);
  if (heredoc.length) motifs.push(`HEREDOC À CONTENU ACCENTUÉ REFUSÉ (TF-2828, contrat d'agent de campagne) — ${heredoc.join(" ; ")}. Le contrat veut les fichiers écrits par les outils du harnais : un heredoc long ou porteur `
    + "d'antislashs arrive tronqué ou amputé d'un antislash sans erreur (leçon L-001 : une mesure à 0/20 au lieu de 17/20). Le 15/11/2026, l'agent du lot L5 a écrit ainsi un script de mesure et l'a déclaré en écart. "
    + "Remède : écris le fichier avec l'outil Write, dans ton dossier temporaire, puis lance-le par son chemin (`node <dossier temporaire>/mesure.mjs`) ; un message de commit accentué par heredoc reste permis.");
  return motifs.length ? { decision: "refuse", motif: motifs.join("\n") } : { decision: "laisse" };
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === resolve(fileURLToPath(import.meta.url)).toLowerCase()) {
  let brut = "";
  try { brut = readFileSync(0, "utf8"); } catch { /* pas de stdin */ }
  let entree = {};
  try { entree = JSON.parse(brut || "{}"); } catch { /* entrée illisible : pas un appel d'outil */ }
  let v = { decision: "laisse" };
  try { v = juger(entree); } catch { /* une panne du juge ne bloque jamais un outil */ }
  if (v.decision === "refuse") { process.stderr.write(v.motif + "\n"); process.exit(2); }
  process.exit(0);
}
