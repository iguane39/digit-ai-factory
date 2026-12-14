#!/usr/bin/env node
// git-sans-fenetre-identifiants.mjs — empêche la fenêtre de connexion du gestionnaire d'identifiants de Git pour Windows
// de s'ouvrir sur les dépôts Azure DevOps du poste (TF-3206, 14/12/2026).
//
//   node scripts/poste/git-sans-fenetre-identifiants.mjs --verifier    exit 0 réglage posé ; 1 sinon
//   node scripts/poste/git-sans-fenetre-identifiants.mjs --installer   pose le réglage dans le gitconfig global, sans rien retirer d'autre
//   node scripts/poste/git-sans-fenetre-identifiants.mjs --self-test   joue installation, idempotence et vérification sur un gitconfig jetable
//
// Le fait : le 14/12/2026, le porteur voyait encore surgir la fenêtre « Se connecter » du compte du client. TF-2953 avait posé
// GCM_INTERACTIVE=never dans 3 scripts du pilot ; tout autre appelant de git (rafraîchissement de VS Code, sessions et scripts
// des produits) l'ouvrait. 58 distants du poste visent dev.azure.com ; github.com passe par gh et n'ouvre rien.
// Le réglage vit donc au poste, dans le gitconfig global, borné à https://dev.azure.com :
//   1. credential.https://dev.azure.com.interactive = never : le gestionnaire ne demande jamais rien à l'écran ;
//   2. si Azure CLI est présent, la liste des assistants est vidée pour dev.azure.com puis remplacée par un assistant qui
//      rend le jeton d'Azure CLI (jamais écrit sur disque) : git s'authentifie sans fenêtre, ou échoue sans fenêtre.
// Le fichier visé est celui de `git config --global` : GIT_CONFIG_GLOBAL le déplace, ce que fait l'auto-essai.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const CLE = "credential.https://dev.azure.com";
const URL_ESSAI = "https://dev.azure.com/organisation/projet/_git/depot";
// Ressource Azure DevOps (identifiant public, le même pour tous les locataires).
export const ASSISTANT = '!f() { test "$1" = get && { echo username=azcli; echo "password=$(az account get-access-token --resource 499b84ac-1321-427f-aa17-267ca6975798 --query accessToken -o tsv 2>/dev/null)"; }; }; f';

const git = (argv, env = process.env) => spawnSync("git", argv, { encoding: "utf8", windowsHide: true, env });
const azPresent = () => {
  const r = spawnSync(process.platform === "win32" ? "where" : "which", ["az"], { encoding: "utf8", windowsHide: true });
  return r.status === 0;
};

export function etat(env = process.env, avecAz = azPresent()) {
  const interactif = git(["config", "--global", "--get-urlmatch", "credential.interactive", URL_ESSAI], env).stdout.trim();
  const assistants = git(["config", "--global", "--get-all", `${CLE}.helper`], env).stdout.split(/\r?\n/);
  if (assistants.at(-1) === "") assistants.pop();
  const assistantPose = assistants.length === 2 && assistants[0] === "" && assistants[1] === ASSISTANT;
  const manques = [];
  if (interactif !== "never") manques.push(`${CLE}.interactive vaut « ${interactif || "(absent)"} », attendu « never »`);
  if (avecAz && !assistantPose) manques.push(`${CLE}.helper n'est pas l'assistant par jeton d'Azure CLI seul (${assistants.length} entrée(s))`);
  return { statut: manques.length ? "FAIL" : "PASS", az: avecAz, interactif, assistant_pose: assistantPose, manques };
}

export function installer(env = process.env, avecAz = azPresent()) {
  const e = git(["config", "--global", `${CLE}.interactive`, "never"], env);
  if (e.status !== 0) return { statut: "FAIL", motif: (e.stderr || "").trim() };
  if (avecAz) {
    // --unset-all rend 5 quand la clé est absente : ce n'est pas une erreur.
    const u = git(["config", "--global", "--unset-all", `${CLE}.helper`], env);
    if (u.status !== 0 && u.status !== 5) return { statut: "FAIL", motif: (u.stderr || "").trim() };
    for (const v of ["", ASSISTANT]) {
      const a = git(["config", "--global", "--add", `${CLE}.helper`, v], env);
      if (a.status !== 0) return { statut: "FAIL", motif: (a.stderr || "").trim() };
    }
  }
  return etat(env, avecAz);
}

function autoEssai() {
  const dossier = mkdtempSync(join(tmpdir(), "git-sans-fenetre-"));
  const fichier = join(dossier, "gitconfig");
  const env = { ...process.env, GIT_CONFIG_GLOBAL: fichier };
  const cas = [];
  const veut = (nom, ok) => cas.push({ cas: nom, statut: ok ? "PASS" : "FAIL" });
  const assistants = () => git(["config", "--global", "--get-all", `${CLE}.helper`], env).stdout.split(/\r?\n/).slice(0, -1);
  try {
    writeFileSync(fichier, "[user]\n\tname = essai\n[credential \"https://dev.azure.com\"]\n\thelper = manager\n");
    veut("rouge : un gitconfig sans le réglage est jugé FAIL", etat(env, true).statut === "FAIL");
    veut("installation : le réglage posé est jugé PASS", installer(env, true).statut === "PASS");
    veut("idempotence : une 2e installation reste PASS", installer(env, true).statut === "PASS");
    veut("idempotence : 2 entrées d'assistant après 2 installations (vidage puis jeton)", assistants().length === 2);
    veut("non-destruction : user.name conservé", git(["config", "--global", "user.name"], env).stdout.trim() === "essai");
    veut("portée : le réglage ne touche pas github.com", git(["config", "--global", "--get-urlmatch", "credential.interactive", "https://github.com/x/y"], env).stdout.trim() === "");
    writeFileSync(fichier, "");
    veut("sans Azure CLI : interactive=never seul suffit", installer(env, false).statut === "PASS");
    veut("sans Azure CLI : aucun assistant posé", assistants().length === 0);
  } finally { rmSync(dossier, { recursive: true, force: true }); }
  return { statut: cas.every((c) => c.statut === "PASS") ? "PASS" : "FAIL", cas };
}

const mode = process.argv[2];
if (process.argv.includes("--self-test") || ["--verifier", "--installer"].includes(mode)) {
  const r = process.argv.includes("--self-test") ? autoEssai() : mode === "--installer" ? installer() : etat();
  console.log(JSON.stringify({ outil: "git-sans-fenetre-identifiants", mode, ...r }, null, 1));
  process.exit(r.statut === "PASS" ? 0 : 1);
} else if (mode) {
  console.error("usage : node scripts/poste/git-sans-fenetre-identifiants.mjs --verifier | --installer | --self-test");
  process.exit(2);
}
