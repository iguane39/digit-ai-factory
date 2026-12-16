#!/usr/bin/env node
/**
 * hook-gardes-commande.test.mjs — deux gestes de commande refusés : le relevé non filtré de l'environnement (TF-2721) et l'arrêt d'un processus par motif (TF-2689).
 *
 * Sens rouge : chaque forme que le hook déclare refuser (liste de ses en-têtes) est refusée, avec le motif qui nomme le geste ; sens vert : chaque forme proche
 * qu'il déclare laisser passer passe (lire UNE variable ordinaire, `env A=1 cmd`, `set -e`, `taskkill /PID 12`, `Stop-Process -Id 12`, `kill 12`). Le remède est JOUÉ
 * (TF-1013) : les commandes que le motif de refus propose passent le hook, et le script d'environnement ne rend aucune valeur de jeton. Entrées illisibles, outils
 * étrangers, commande vide : silence. Aucun processus réel n'est arrêté ici : le hook décide sur le texte. Joué par `oracles\self-tests.mjs` (I2).
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fautesArretParMotif, fautesEnvironnement, fautesHeredocAccentue, juger, sansHeredoc, SCRIPT_ENV, SCRIPT_PROCESSUS } from "./hook-gardes-commande.mjs";

const HOOK = join(dirname(fileURLToPath(import.meta.url)), "hook-gardes-commande.mjs");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const att = (c, m) => { if (!c) throw new Error(m); };

// ---- TF-2721 : l'environnement ----
const ENV_ROUGES = [
  ["env", "`env` seul"], ["env | sort", "`env` dans un tuyau"], ["printenv", "`printenv` seul"], ["printenv | grep -i claude", "`printenv` filtré par grep (la sortie a déjà tout lu)"],
  ["set", "`set` seul"], ["export -p", "`export -p`"], ["export", "`export` seul"], ["declare -x", "`declare -x`"], ["declare -p", "`declare -p`"],
  ["cat /proc/self/environ | tr '\\0' '\\n'", "/proc/self/environ"], ["Get-ChildItem env:", "Get-ChildItem env:"], ["gci Env:\\", "gci Env:\\"], ["ls env:*", "ls env:*"], ["dir env:", "dir env:"],
  ["Get-Item env:*", "Get-Item env:*"], ["Get-ChildItem -Path env:", "Get-ChildItem -Path env:"], ["[Environment]::GetEnvironmentVariables()", "GetEnvironmentVariables()"],
  ["[System.Environment]::GetEnvironmentVariables() | Format-List", "System.Environment GetEnvironmentVariables"],
  ["node -e \"console.log(process.env)\"", "node -e qui imprime process.env"], ["node -p \"JSON.stringify(process.env)\"", "node -p JSON.stringify(process.env)"],
  ["node -e \"for (const [k,v] of Object.entries(process.env)) console.log(k, v)\"", "node -e Object.entries(process.env)"], ["python -c \"import os; print(os.environ)\"", "python -c print(os.environ)"],
  ["python3 -c \"import os; print(dict(os.environ))\"", "python3 dict(os.environ)"],
  // C-03 (œil critique du 16/12/2026) : `-p` et `--print` impriment la valeur de l'expression, puits implicite.
  ["node -p process.env", "node -p process.env (puits implicite, C-03)"], ["node --print process.env", "node --print process.env (C-03)"], ["node -p \"process.env\"", "node -p \"process.env\" (C-03)"],
  ["bun -p process.env", "bun -p process.env (C-03)"],
  ["printenv CLAUDE_CODE_MESSAGING_TOKEN", "printenv d'une variable de jeton"], ["echo $GITHUB_TOKEN", "echo $GITHUB_TOKEN"], ["echo \"clé : ${ANTHROPIC_API_KEY}\"", "echo ${ANTHROPIC_API_KEY}"],
  ["Write-Host $env:CLAUDE_CODE_MESSAGING_TOKEN", "Write-Host $env:…TOKEN"], ["Get-Item env:MA_PASSWORD", "Get-Item env:MA_PASSWORD"],
  ["bash -c 'env | grep TOKEN'", "env sous bash -c"], ["cmd /c set", "cmd /c set"], ["powershell -Command \"Get-ChildItem env:\"", "powershell -Command"], ["echo $(printenv)", "printenv dans $( )"],
];
for (const [commande, nom] of ENV_ROUGES) {
  check(`rouge (TF-2721) — ${nom} : refusé`, () => {
    const f = fautesEnvironnement(commande);
    att(f.length > 0, `aucune faute pour « ${commande} »`);
    const v = juger({ tool_name: commande.startsWith("Get-") || commande.startsWith("Write-") || /^(?:gci|ls|dir|\[)/.test(commande) ? "PowerShell" : "Bash", tool_input: { command: commande } });
    att(v.decision === "refuse" && /RELEVÉ DE L'ENVIRONNEMENT REFUSÉ \(TF-2721\)/.test(v.motif) && /env-session\.mjs/.test(v.motif), `pas de refus motivé : ${JSON.stringify(v).slice(0, 200)}`);
  });
}
const ENV_VERTS = [
  "printenv FORGE_ROOT", "printenv HOME PATH", "echo $FORGE_ROOT", "echo $env:FORGE_ROOT", "Write-Host $env:USERNAME", "env FORGE_ROOT=C:/dev node x.mjs", "env -i PATH=/usr/bin ls", "set -e", "set -euo pipefail", "export FORGE_ROOT=C:/dev",
  "declare -x FORGE_ROOT=C:/dev", "Get-ChildItem env:FORGE_ROOT", "(Get-Item env:FORGE_ROOT).Value", "gci .", "ls -la", "dir C:\\dev", "node -e \"console.log(process.env.FORGE_ROOT)\"", "node -e \"spawn('x', [], { env: { ...process.env, A: '1' } })\"",
  "node -p \"process.env.FORGE_ROOT\"", "node -p 1+1", "node --print \"process.env['FORGE_ROOT']\"", "node -e \"process.env\"",   // témoins C-03 : une variable ordinaire, un calcul, une évaluation sans impression
  "python -c \"import os; print(os.environ['FORGE_ROOT'])\"", "python -c \"import os; print(os.environ.get('HOME'))\"", "echo $GIT_AUTHOR_NAME", "git log --format=%an", "cat README.md", "echo \"pas de jeton ici\"",
  `node ${SCRIPT_ENV}`, `node ${SCRIPT_ENV} --noms`, `node ${SCRIPT_ENV} --presente ANTHROPIC_API_KEY`, `node ${SCRIPT_ENV} --var FORGE_ROOT`,
];
for (const commande of ENV_VERTS) check(`vert (TF-2721) — « ${commande.slice(0, 70)} » : laisse passer`, () => { const f = fautesEnvironnement(commande); att(f.length === 0, `faux refus : ${f.join(" ; ")}`); });

// ---- TF-2689 : l'arrêt d'un processus ----
const ARRET_ROUGES = [
  ["taskkill /IM node.exe /F", "taskkill /IM"], ["taskkill /F /FI \"IMAGENAME eq node.exe\"", "taskkill /FI"], ["taskkill /F /IM node.exe /T", "taskkill /IM /T"],
  ["Stop-Process -Name node -Force", "Stop-Process -Name"], ["Stop-Process node", "Stop-Process <nom>"], ["spps -Name node", "spps -Name"], ["Get-Process node | Stop-Process", "Get-Process | Stop-Process"],
  ["Get-Process -Name node | Where-Object { $_.CommandLine -match 'self-test' } | Stop-Process -Force", "filtre sur la ligne de commande"],
  ["Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*self-test.mjs*' } | ForEach-Object { Stop-Process -Id $_.ProcessId }", "CIM filtré par la ligne de commande puis Stop-Process"],
  ["Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | ForEach-Object { $_.Terminate() }", "Terminate() sur une sélection"], ["wmic process where \"commandline like '%self-test%'\" delete", "wmic process where … delete"],
  ["Stop-Process -Id (Get-Process node).Id", "Stop-Process -Id (Get-Process …)"], ["pkill -f self-test", "pkill -f"], ["killall node", "killall"], ["kill $(pgrep -f self-test)", "kill $(pgrep …)"], ["kill -9 $(ps aux | grep self-test | awk '{print $2}')", "kill $(ps … | grep …)"],
  ["pgrep -f self-test | xargs kill", "pgrep | xargs kill"], ["ps aux | grep node | awk '{print $2}' | xargs -r kill -9", "ps | grep | xargs kill"], ["bash -c 'pkill -f self-test'", "pkill sous bash -c"], ["cmd /c taskkill /IM node.exe /F", "taskkill sous cmd /c"],
  ["powershell -Command \"Stop-Process -Name node\"", "Stop-Process -Name sous powershell -Command"],
  // C-01 (œil critique du 16/12/2026) : l'alias `%` de ForEach-Object n'était jamais suivi d'une frontière de mot, la forme `ForEach-Object` seule était refusée.
  ["Get-Process node | % { Stop-Process -Id $_.Id }", "alias `%` de ForEach-Object (C-01)"], ["Get-Process node |% { Stop-Process -Id $_.Id }", "alias `%` collé au tuyau (C-01)"],
  ["Get-Process node | %{ Stop-Process -Id $_.Id }", "alias `%{` sans espace (C-01)"], ["Get-Process node | ForEach { taskkill /PID $_.Id }", "alias ForEach + taskkill (déjà refusé avant C-01 : garde la forme de mot)"],
  // C-02 : le paramètre à valeur collée `-Name:node` n'était pas reconnu comme `-Name node`.
  ["Stop-Process -Name:node", "Stop-Process -Name:node (C-02)"], ["Stop-Process -ProcessName:node -Force", "Stop-Process -ProcessName:node (C-02)"], ["spps -Name:node", "spps -Name:node (C-02)"],
];
for (const [commande, nom] of ARRET_ROUGES) {
  check(`rouge (TF-2689) — ${nom} : refusé`, () => {
    const f = fautesArretParMotif(commande);
    att(f.length > 0, `aucune faute pour « ${commande} »`);
    const v = juger({ tool_name: "Bash", tool_input: { command: commande } });
    att(v.decision === "refuse" && /ARRÊT DE PROCESSUS PAR MOTIF REFUSÉ \(TF-2689\)/.test(v.motif) && /processus-par-pid\.mjs/.test(v.motif) && /PID noté/.test(v.motif), `pas de refus motivé : ${JSON.stringify(v).slice(0, 200)}`);
  });
}
const ARRET_VERTS = [
  "taskkill /PID 6972 /T /F", "taskkill /F /PID 6972", "Stop-Process -Id 6972", "Stop-Process -Id 6972 -Force", "Stop-Process 6972", "Stop-Process -Id $pidNote", "spps -Id 6972", "kill 6972", "kill -9 6972", "kill -TERM $PID_NOTE", "kill %1",
  "Get-Content pid.txt | Stop-Process", "echo 6972 | kill", "Get-Process -Id 6972", "Get-Process node", "ps aux | grep node", "pgrep -f self-test", "tasklist /FI \"PID eq 6972\"", "git commit -m \"ne plus faire pkill -f ni taskkill /IM\"",
  "Stop-Process -Id:6972", "Stop-Process -Id:6972 -Force", "Get-Content pid.txt | % { Stop-Process -Id $_ }", "Get-Process -Id 6972 | % { $_.Id }", "Get-ChildItem . | % { $_.Name }",   // témoins C-01 et C-02 : un PID, un PID lu, un `%` sans arrêt
  "echo \"killall est refusé\"", "grep -rn \"Stop-Process -Name\" oracles/", `node ${SCRIPT_PROCESSUS} arreter --pid 6972 --arbre`, `node ${SCRIPT_PROCESSUS} verifier --fichier-pid pid.json`,
];
for (const commande of ARRET_VERTS) check(`vert (TF-2689) — « ${commande.slice(0, 70)} » : laisse passer`, () => { const f = fautesArretParMotif(commande); att(f.length === 0, `faux refus : ${f.join(" ; ")}`); });

check("vert — le corps d'un document ici (message de commit, fichier écrit par cat) n'est pas une suite de commandes : ses lignes ne sont pas jugées ; la ligne qui l'ouvre l'est encore", () => {
  const msg = "git commit -F - <<'EOF'\nUn correctif.\npkill -f self-test\nprintenv\nenv\nTaskkill /IM node.exe\nEOF";
  att(fautesArretParMotif(msg).length === 0 && fautesEnvironnement(msg).length === 0, `faux refus : ${[...fautesArretParMotif(msg), ...fautesEnvironnement(msg)].join(" ; ")}`);
  att(juger({ tool_name: "Bash", tool_input: { command: msg } }).decision === "laisse", "le hook refuse un message de commit");
  att(fautesEnvironnement("cat <<EOF > notes.txt\nligne\nEOF\nprintenv").length === 1, "une commande APRÈS le document ici n'est plus jugée");
  att(fautesArretParMotif("pkill -f x <<EOF\nrien\nEOF").length === 1, "la ligne qui ouvre le document n'est plus jugée");
  att(sansHeredoc("a <<-'FIN'\nx\n\tFIN\nb") === "a <<-'FIN'\nb", `sansHeredoc : ${JSON.stringify(sansHeredoc("a <<-'FIN'\nx\n\tFIN\nb"))}`);
});
check("remède joué (TF-1013) — les commandes que les deux motifs de refus proposent passent le hook, bouclée sur le texte du motif", () => {
  const refus = juger({ tool_name: "Bash", tool_input: { command: "env | grep TOKEN; taskkill /IM node.exe /F" } });
  att(refus.decision === "refuse" && /RELEVÉ/.test(refus.motif) && /ARRÊT/.test(refus.motif), "un refus double est attendu");
  for (const m of refus.motif.matchAll(/`(node [^`]+)`/g)) {
    const cmd = m[1].replace(/<[^>]+>/g, "123");
    att(juger({ tool_name: "Bash", tool_input: { command: cmd } }).decision === "laisse", `le remède « ${cmd} » est refusé`);
  }
});
// ---- TF-2828 (15/11/2026) : un heredoc à contenu accentué, chez un agent de la flotte ----
// Le fait : l'agent du lot L5 a écrit un script de mesure jetable par heredoc, contenu accentué compris ; le contrat d'agent l'interdit, aucun hook ne l'a arrêté. Rouge : le même geste, avec
// `agent_id` (un sous-agent), sous Bash et sous PowerShell, avec chaque ouverture de document ici. Vert : la session (sans `agent_id`), un heredoc ASCII, un message de commit accentué, un accent
// hors de tout document ici, et le remède joué (le fichier écrit par l'outil Write, puis lancé par son chemin).
const AGENT = { agent_id: "a1b2c3d4e5f6a7b8", agent_type: "campagne" };
const HEREDOC_ROUGES = [
  ["Bash", "cat > mesure.mjs <<'EOF'\nconsole.log('éàù');\nEOF\nnode mesure.mjs", "un script écrit par `cat > … <<'EOF'`"],
  ["Bash", "node - <<EOF\nconsole.log('é');\nEOF", "`node - <<EOF` : le code lui-même en heredoc"],
  ["Bash", "python - <<-FIN\nprint('café')\n\tFIN", "`python - <<-FIN`"],
  ["Bash", "cat <<\"X\" > notes.md\nrésumé\nX", "un document ici dont la balise est entre guillemets doubles"],
  ["PowerShell", "@'\nécrit en français\n'@ | Set-Content -Encoding utf8 mesure.ps1", "un here-string PowerShell `@'` … `'@`"],
  ["PowerShell", "@\"\nlignes accentuées : é\n\"@ | Out-File x.txt", "un here-string PowerShell `@\"` … `\"@`"],
];
for (const [outil, commande, nom] of HEREDOC_ROUGES) {
  check(`rouge (TF-2828) — ${nom}, chez un agent : refusé, le remède nomme l'outil Write`, () => {
    att(fautesHeredocAccentue(commande).length === 1, `aucune faute pour « ${commande.slice(0, 50)} »`);
    const v = juger({ tool_name: outil, tool_input: { command: commande }, ...AGENT });
    att(v.decision === "refuse" && /HEREDOC À CONTENU ACCENTUÉ REFUSÉ \(TF-2828/.test(v.motif) && /outil Write/.test(v.motif), `pas de refus motivé : ${JSON.stringify(v).slice(0, 200)}`);
  });
}
const HEREDOC_VERTS = [
  ["Bash", "cat > mesure.mjs <<'EOF'\nconsole.log('x');\nEOF\nnode mesure.mjs", "un heredoc ASCII", AGENT],
  ["Bash", "git commit -m \"$(cat <<'EOF'\nCorrige l'écart décrit par le rapport\n\nTF-2828\nEOF\n)\"", "un message de commit accentué par heredoc", AGENT],
  ["Bash", "git tag -a v1 -m \"$(cat <<EOF\nVersion « un »\nEOF\n)\"", "un message d'étiquette accentué", AGENT],
  ["Bash", "echo \"résumé accentué\" > notes.txt", "un accent hors de tout document ici", AGENT],
  ["Bash", "node C:/Users/x/Temp/agent-p1b/mesure.mjs", "le remède : le fichier écrit par Write, lancé par son chemin", AGENT],
  ["Bash", "cat > mesure.mjs <<'EOF'\nconsole.log('éàù');\nEOF", "la SESSION (sans agent_id) n'est pas jugée : le contrat est celui de l'agent", {}],
  ["PowerShell", "@'\nécrit\n'@ | Set-Content x.ps1", "la session sous PowerShell", {}],
];
for (const [outil, commande, nom, extra] of HEREDOC_VERTS) {
  check(`vert (TF-2828) — ${nom} : laisse passer`, () => {
    const v = juger({ tool_name: outil, tool_input: { command: commande }, ...extra });
    att(v.decision === "laisse", `faux refus : ${(v.motif || "").slice(0, 200)}`);
  });
}
check("TF-2828 — le hook en ligne de commande refuse (exit 2, motif sur stderr) un agent qui écrit un script accentué par heredoc, et laisse passer la session", () => {
  const jouer = (entree) => spawnSync(process.execPath, [HOOK], { encoding: "utf8", input: JSON.stringify(entree) });
  const r = jouer({ tool_name: "Bash", tool_input: { command: "cat > m.mjs <<'EOF'\nconsole.log('é');\nEOF" }, ...AGENT });
  att(r.status === 2 && /TF-2828/.test(r.stderr), `agent : exit ${r.status} ${r.stderr.slice(0, 120)}`);
  const s = jouer({ tool_name: "Bash", tool_input: { command: "cat > m.mjs <<'EOF'\nconsole.log('é');\nEOF" } });
  att(s.status === 0 && !s.stderr.trim(), `session : exit ${s.status} ${s.stderr.slice(0, 120)}`);
});
// ---- TF-3094 : le lancement hors de l'outil commun ----
const LANCEMENT_ROUGES = [
  ["PowerShell", "Start-Process node -ArgumentList 'x.mjs'", "Start-Process node sans -Wait (tâche de fond)"],
  ["PowerShell", "Start-Process -FilePath 'python' -ArgumentList 'self_test.py' -WindowStyle Hidden", "Start-Process python masqué mais sans -Wait"],
  ["PowerShell", "Start-Process -FilePath npx.cmd -ArgumentList 'wrangler pages dev' -Wait", "Start-Process npx -Wait sans masque (fenêtre visible)"],
  ["PowerShell", "start python -ArgumentList x.py", "alias start de Start-Process"],
  ["PowerShell", "$p = Start-Process node -PassThru; Write-Output $p.Id", "Start-Process node -PassThru"],
  ["Bash", "cmd.exe /c start \"\" node x.mjs", "start de cmd sans /b"],
  ["Bash", "cmd /c start /b node x.mjs", "start /b de cmd sans /wait (tâche de fond)"],
  ["Bash", "node oracles/self-test.mjs > sortie.txt 2>&1 &", "& final"],
  ["Bash", "python self_test.py & echo lancé", "& au milieu sans wait"],
  ["Bash", "nohup node x.mjs > log 2>&1", "nohup"],
  ["Bash", "setsid python serveur.py", "setsid"],
  ["Bash", "node x.mjs & disown", "disown"],
  ["Bash", "bash -c 'node x.mjs &'", "& sous bash -c"],
  ["PowerShell", "powershell -Command \"Start-Process node -ArgumentList x\"", "Start-Process sous powershell -Command"],
  // 07/12/2026 (TF-3094, reste 1) : toute commande qui ouvre une console visible, au-delà de la liste des programmes console
  ["PowerShell", "Start-Process docker -ArgumentList 'compose up'", "Start-Process docker (programme console hors de la première liste)"],
  ["PowerShell", "Start-Process dotnet -ArgumentList 'run'", "Start-Process dotnet"],
  ["PowerShell", "Start-Process cargo -ArgumentList build -WindowStyle Normal -Wait", "Start-Process cargo -Wait en fenêtre normale"],
  ["PowerShell", "Start-Process wt -ArgumentList 'x'", "Start-Process wt (Windows Terminal : une console visible par construction)"],
  ["PowerShell", "Start-Process .\\recette.bat", "Start-Process d'un script .bat"],
  ["PowerShell", "Start-Process -FilePath 'C:\\x\\recette.cmd' -ArgumentList a", "Start-Process d'un script .cmd"],
  ["PowerShell", "Start-Process .\\banc.ps1", "Start-Process d'un script .ps1"],
  ["PowerShell", "Start-Process self_test.py", "Start-Process d'un script .py"],
  ["Bash", "cmd /c start recette.bat", "start de cmd d'un script .bat"],
  ["Bash", "cmd /c start docker compose up", "start de cmd d'un programme console hors de la première liste"],
  ["PowerShell", "[System.Diagnostics.Process]::Start('node','x.mjs')", "Process.Start de .NET (aucun masque, aucune borne)"],
  ["PowerShell", "$i = New-Object System.Diagnostics.ProcessStartInfo; $i.FileName = 'node'", "ProcessStartInfo de .NET"],
  ["PowerShell", "Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{CommandLine='node x.mjs'}", "Win32_Process Create par CIM"],
  ["PowerShell", "Invoke-WmiMethod -Class Win32_Process -Name Create -ArgumentList 'node x.mjs'", "Win32_Process Create par WMI"],
  ["Bash", "wmic process call create 'node x.mjs'", "wmic process call create"],
];
for (const [outil, commande, nom] of LANCEMENT_ROUGES) {
  check(`rouge (TF-3094) — ${nom} : refusé`, () => {
    const v = juger({ tool_name: outil, tool_input: { command: commande } });
    att(v.decision === "refuse" && /LANCEMENT HORS DE L'OUTIL COMMUN REFUSÉ \(TF-3094\)/.test(v.motif) && /processus-par-pid\.mjs lancer/.test(v.motif), `pas de refus motivé : ${JSON.stringify(v).slice(0, 240)}`);
  });
}
const LANCEMENT_VERTS = [
  ["PowerShell", "Start-Process 'C:\\Program Files\\Docker\\Docker\\Docker Desktop.exe'", "Start-Process d'une application à fenêtre"],
  ["PowerShell", "Start-Process -FilePath 'POWERPNT.EXE' -ArgumentList 'x.pptx' -WindowStyle Minimized -PassThru", "Start-Process de PowerPoint"],
  ["PowerShell", "Start-Process https://example.invalid/page", "Start-Process d'une adresse"],
  ["PowerShell", "Start-Process node -ArgumentList 'x.mjs' -Wait -NoNewWindow", "Start-Process -Wait -NoNewWindow"],
  ["PowerShell", "Start-Process powershell.exe -ArgumentList '-File','x.ps1' -WindowStyle Hidden -Wait -PassThru", "Start-Process -WindowStyle Hidden -Wait"],
  ["PowerShell", "& \"C:\\Program Files\\nodejs\\node.exe\" x.mjs", "opérateur d'appel & de PowerShell"],
  ["PowerShell", "Start-Process powershell.exe -ArgumentList \"-File\",\"x.ps1\",($c -join ',') -WindowStyle Hidden -Wait", "drapeaux après une parenthèse (-ArgumentList ($c -join ','))"],
  ["Bash", "cmd /c start /b /wait node x.mjs", "start /b /wait"],
  ["Bash", "node a.mjs & node b.mjs & wait", "parallélisme borné par wait"],
  ["Bash", "npm test && echo ok 2>&1 | tail -3", "&& et 2>&1"],
  ["Bash", "node x.mjs &> sortie.txt; cat f >&2", "&> et >&2"],
  ["Bash", "echo \"a & b\" && grep -c 'x&y' f", "& entre guillemets"],
  ["Bash", "grep -rn nohup scripts/ | head", "le mot nohup en argument"],
  ["Bash", `node ${SCRIPT_PROCESSUS} lancer --fichier-pid p.json --sortie s.txt -- python self_test.py`, "le remède : processus-par-pid lancer"],
  ["Bash", "git commit -F - <<'EOF'\nFond : nohup x &\nEOF", "un message de commit qui cite nohup et &"],
  // 07/12/2026 (TF-3094, reste 1) : les cas que l'élargissement laisse passer
  ["PowerShell", "Start-Process docker -ArgumentList 'compose up' -Wait -WindowStyle Hidden", "Start-Process docker masqué et borné par -Wait"],
  ["PowerShell", "Start-Process .\\recette.bat -Wait -NoNewWindow", "Start-Process d'un script -Wait -NoNewWindow"],
  ["PowerShell", "Start-Process rapport.html", "Start-Process d'une page"],
  ["PowerShell", "Start-Process 'C:\\x\\note.docx'", "Start-Process d'un document Word"],
  ["PowerShell", "Start-Process notepad", "Start-Process d'une application à fenêtre"],
  ["PowerShell", "[System.Diagnostics.Process]::Start('https://example.invalid/page')", "Process.Start d'une adresse"],
  ["PowerShell", "Get-CimInstance Win32_Process | Select-Object ProcessId", "Win32_Process en lecture"],
  ["PowerShell", "Get-CimInstance -ClassName Win32_Process -Filter \"Name='node.exe'\"", "Win32_Process en lecture, filtre cité"],
  ["Bash", "wmic process get name,processid", "wmic process en lecture"],
  ["Bash", "git commit -m \"garde : Win32_Process Create et ProcessStartInfo refusés\"", "un message de commit entre guillemets qui cite ces API"],
  ["Bash", "cmd /c start /b /wait recette.bat", "start /b /wait d'un script"],
];
for (const [outil, commande, nom] of LANCEMENT_VERTS) {
  check(`vert (TF-3094) — ${nom} : passe`, () => {
    const v = juger({ tool_name: outil, tool_input: { command: commande } });
    att(v.decision === "laisse", `refusé à tort : ${JSON.stringify(v).slice(0, 240)}`);
  });
}
check("câblage — le hook est au PreToolUse de `.claude/settings.json` du pilot, sur Bash ET PowerShell (une affordance câblée ou inexistante)", () => {
  const reglages = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", ".claude", "settings.json"), "utf8"));
  const groupe = (reglages.hooks?.PreToolUse || []).find((g) => (g.hooks || []).some((h) => /hook-gardes-commande\.mjs/.test(h.command || "")));
  att(groupe, "hook-gardes-commande.mjs n'est câblé à aucun PreToolUse");
  att(/\bBash\b/.test(groupe.matcher) && /\bPowerShell\b/.test(groupe.matcher), `le matcher « ${groupe.matcher} » ne couvre pas Bash et PowerShell`);
});
check("hook en ligne de commande : exit 2 et motif sur stderr au refus, exit 0 muet pour une commande permise, un outil étranger, une entrée illisible ou vide", () => {
  const jouer = (stdin) => spawnSync(process.execPath, [HOOK], { encoding: "utf8", input: stdin });
  const r = jouer(JSON.stringify({ tool_name: "PowerShell", tool_input: { command: "Get-ChildItem env:" } }));
  att(r.status === 2 && /TF-2721/.test(r.stderr), `refus : exit ${r.status} ${r.stderr.slice(0, 120)}`);
  for (const ok of [JSON.stringify({ tool_name: "Bash", tool_input: { command: "printenv FORGE_ROOT" } }), JSON.stringify({ tool_name: "Read", tool_input: { file_path: "x" } }), "{pas du json", "", JSON.stringify({ tool_name: "Bash", tool_input: { command: "   " } })]) {
    const s = jouer(ok); att(s.status === 0 && !s.stdout.trim() && !s.stderr.trim(), `« ${ok.slice(0, 40)} » : exit ${s.status} ${s.stderr.slice(0, 80)}`);
  }
});

console.log(`\nhook-gardes-commande (TF-2721, TF-2689) : ${pass} PASS, ${fail} FAIL — cas rouges : relevés d'environnement entiers, affichage d'une variable de jeton, arrêts par nom, par filtre, par motif de ligne de commande`);
process.exit(fail ? 1 : 0);
