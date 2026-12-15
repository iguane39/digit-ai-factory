#!/usr/bin/env node
/**
 * hook-connexion-cli.mjs — UNE CONNEXION D'UN CLI À SESSION GLOBALE SE DEMANDE : projet ou poste ? (TF-3044,
 * lot RETOURS 20261203a de Client-A, RT-1 ; décision du porteur du 03/12/2026).
 *
 * LE FAIT. Le 03/12/2026, `az login --tenant <tenant>` a été lancé sur la configuration par défaut du poste
 * (`%USERPROFILE%\.azure`) : `az account show` rendait avant un compte de développement, après un compte
 * d'administration, et TOUS les projets du poste ont changé de compte actif. La doctrine n'imposait une
 * configuration propre au produit que pour gcloud (`CLOUDSDK_CONFIG`, TF-1848), et sans laisser le choix à
 * l'utilisateur. Le porteur : « Remonte ce principe à la Factory, générique aux différentes connexions, type
 * Azure, GCP... en laissant le choix à l'utilisateur quand il demande ce type de connexion. »
 *
 * CE QUE FAIT CE HOOK. Hook `PreToolUse` sur `Bash` et `PowerShell`. Devant une commande de connexion d'un
 * CLI à session globale, il REFUSE (exit 2, motif sur stderr) tant que la portée n'est pas tranchée, et le
 * motif dit à la session de poser à l'utilisateur UNE question fermée : (a) local au projet, ou (b) tout le
 * poste. La table des CLI et de leur variable est `CLI` ci-dessous, jumelle de la table de
 * `references/INTEGRATIONS-FOURNISSEURS.md` (section « Connexion d'un CLI à session globale »), dont une
 * recette garde la parité.
 *   Commandes jugées : `az login`, `az account set` · `gcloud auth login`, `gcloud auth application-default
 *   login`, `gcloud config set account` · `aws configure` (nu, `set`, `import`, `sso`, `sso-session`),
 *   `aws sso login` · `kubectl config use-context` · `gh auth login`, `gh auth switch`.
 *
 * LA PORTÉE EST TRANCHÉE, la commande passe, dans deux cas et deux seulement :
 *   (a) LOCAL — chaque variable du CLI est posée, dans l'environnement du hook ou en préfixe de la commande
 *       (`VAR=… cmd`, `export VAR=…`, `set VAR=…`, `$env:VAR = "…"`, `kubectl --kubeconfig …`), en chemin
 *       ABSOLU et HORS du dépôt. Un chemin relatif fait naître le profil dans le répertoire courant (TF-1284 :
 *       `AZURE_CONFIG_DIR=C`, profil commité à la racine d'un produit) ; un chemin dans le dépôt y met les
 *       identifiants à portée d'un commit.
 *   (b) POSTE — la réponse « tout le poste » de l'utilisateur est consignée par le marqueur
 *       `FORGE_CONNEXION_PORTEE=poste`, en préfixe de la commande ou dans l'environnement. MÉCANISME CHOISI :
 *       un marqueur par commande, sans fichier de consignation, parce que la question se pose à CHAQUE
 *       demande de connexion (consigne du porteur) : une réponse « poste » qui survivrait à la commande
 *       réduirait la question au silence dès la première fois. La session n'écrit ce marqueur qu'après la
 *       réponse (b) de l'utilisateur ; le hook ne peut pas le vérifier, et le dit (non_juge).
 *
 * UN CAS PARTICULIER. La variable posée dans `.claude/settings.local.json` du produit (bloc `env`) n'entre
 * pas dans l'environnement d'une session déjà ouverte (non vérifié : le réglage se lit à l'ouverture). Le
 * hook le sait : il relit ce fichier pour DIRE que la variable y est et qu'il faut quand même préfixer la
 * commande, au lieu de redemander la question déjà posée.
 *
 * JAMAIS BLOQUÉ : les commandes de lecture (`az account show|list|get-access-token`, `gcloud config list`,
 * `gcloud auth list`, `aws configure list|get|list-profiles|export-credentials`, `kubectl config
 * get-contexts|current-context|view`, `gh auth status|token`) ne sont pas dans la liste jugée. Une LECTURE D'AIDE
 * non plus (TF-3223, retour RT-63 de Produit-84 du 15/12/2026 : `az login --help`, lancé par un agent vérificateur pour
 * juger une consigne, avait été refusé comme une connexion) : `--help` partout ; `-h`, sauf chez gh où `-h <hôte>` est
 * `--hostname` ; `help` en argument chez aws (`aws sso login help`), et chez az et gh juste après la commande. Chez
 * gcloud et kubectl, un `help` après la commande est la valeur d'un compte ou d'un contexte : il reste jugé.
 *
 * NON JUGÉ (déclaré). Une connexion lancée par un script dont le texte n'est pas dans la commande ; un alias ;
 * une commande construite par variable ; `Start-Process az -ArgumentList login` ; un fichier de commandes ; la
 * valeur d'une variable calculée (`$HOME/x`, `(Join-Path …)`, `%X%`) : posée, donc acceptée, sans être résolue ;
 * l'autre commande du même genre (`az logout`, `gcloud auth activate-service-account`, `gcloud auth revoke`,
 * `gcloud config configurations activate`, `kubectl config set-context --current`, `gh auth logout|refresh`,
 * `aws sso logout`) ; que le marqueur `poste` suive bien une réponse de l'utilisateur ; chez AWS, que
 * `AWS_CONFIG_FILE` déplace aussi le cache `~/.aws/sso/cache` d'`aws sso login` (la documentation le nomme sous
 * ce chemin sans dire qu'il suit la variable) ; chez gh, que le jeton, rangé par défaut dans le magasin de
 * crédentiels du système, suive `GH_CONFIG_DIR` (`gh auth login --insecure-storage` l'écrit dans le répertoire).
 *
 * Usage : node oracles\hook-connexion-cli.mjs      (stdin : JSON du hook PreToolUse)
 * Exit : 0 laisse passer · 2 refuse (motif sur stderr). Une panne du juge ne bloque jamais un outil.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { mots } from "./hook-remisage.mjs";

export const OUTILS = new Set(["Bash", "PowerShell"]);
export const MARQUEUR = "FORGE_CONNEXION_PORTEE";
export const REFERENCE = "references/INTEGRATIONS-FOURNISSEURS.md, section « Connexion d'un CLI à session globale »";

/** La table des CLI à session globale. `options_a_valeur` : options globales dont le mot suivant est leur valeur. */
export const CLI = {
  az: { nom: "Azure CLI", variables: ["AZURE_CONFIG_DIR"], suffixe: "az", options_a_valeur: [] },
  gcloud: {
    nom: "Google Cloud (gcloud)", variables: ["CLOUDSDK_CONFIG"], suffixe: "gcloud",
    options_a_valeur: ["--project", "--account", "--configuration", "--verbosity", "--format", "--billing-project", "--impersonate-service-account", "--log-http"],
  },
  aws: {
    nom: "AWS CLI", variables: ["AWS_CONFIG_FILE", "AWS_SHARED_CREDENTIALS_FILE"], suffixe: "aws",
    options_a_valeur: ["--profile", "--region", "--output", "--endpoint-url", "--query", "--ca-bundle", "--cli-read-timeout", "--cli-connect-timeout", "--color"],
  },
  kubectl: {
    nom: "kubectl", variables: ["KUBECONFIG"], drapeau: "--kubeconfig", suffixe: "kubectl",
    options_a_valeur: ["--kubeconfig", "--context", "--namespace", "-n", "--cluster", "--user", "--server", "-s", "--token", "--as", "--as-group", "--certificate-authority", "--client-certificate", "--client-key", "--request-timeout", "--cache-dir", "--tls-server-name", "--username", "--password"],
  },
  gh: { nom: "GitHub CLI", variables: ["GH_CONFIG_DIR"], suffixe: "gh", options_a_valeur: ["-R", "--repo", "--hostname"] },
};

// Les shells qui prennent une commande en argument : leur texte se juge à son tour.
const SHELLS = new Set(["bash", "sh", "zsh", "dash", "cmd", "powershell", "pwsh"]);
const DRAPEAUX_COMMANDE = new Set(["-c", "-lc", "-ic", "-command", "-commandwithargs", "/c", "/k", "-cmd"]);
// Mots qui précèdent l'exécutable sans le changer.
const PREFIXES = new Set(["&", "call", "env", "sudo", "command", "nohup", "time", "exec", "export", "set"]);

/** Le nom d'un exécutable : sans dossier, sans extension de lancement, en minuscules. */
const nomExe = (mot) => String(mot || "").replace(/^.*[\\/]/, "").toLowerCase().replace(/\.(exe|cmd|bat|ps1)$/, "");

/** Retire le corps des heredocs et des here-strings : un texte cité n'est pas une commande jouée. */
export function sansTextesCites(commande) {
  return String(commande || "")
    .replace(/<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n[ \t]*\2[ \t]*(?=\r?\n|$)/g, (m) => m.slice(0, m.indexOf("\n")))
    .replace(/@(['"])[ \t]*\r?\n[\s\S]*?\r?\n\1@/g, "@''@");
}

/** Les segments d'une commande composée (`&&`, `||`, `;`, `|`, saut de ligne), avec leur position. */
export function segmenter(commande) {
  const out = [];
  const re = /&&|\|\||[;|\n]/g;
  let debut = 0, m;
  while ((m = re.exec(commande))) { out.push({ texte: commande.slice(debut, m.index), debut }); debut = m.index + m[0].length; }
  out.push({ texte: commande.slice(debut), debut });
  return out;
}

/**
 * Reconnaît, dans UN segment, les commandes de connexion jugées. Rend une liste (vide le plus souvent) de
 * `{ cli, geste, drapeau, interne }` : `geste` est la commande en clair, `drapeau` la valeur de
 * `--kubeconfig`, `interne` le texte du shell imbriqué (`bash -c "…"`) où la commande a été trouvée.
 */
export function analyserSegment(texte, profondeur = 0) {
  const m = mots(texte);
  let i = 0;
  while (i < m.length && (PREFIXES.has(m[i].toLowerCase()) || /^[A-Za-z_][A-Za-z0-9_]*=/.test(m[i]))) i++;
  if (i >= m.length) return [];
  const exe = nomExe(m[i]);
  if (SHELLS.has(exe)) {
    if (profondeur >= 2) return [];
    const k = m.findIndex((x, j) => j > i && DRAPEAUX_COMMANDE.has(x.toLowerCase()));
    if (k < 0) return [];
    const interne = sansTextesCites(m.slice(k + 1).join(" "));
    const hits = [];
    for (const seg of segmenter(interne)) {
      for (const h of analyserSegment(seg.texte, profondeur + 1)) hits.push({ ...h, interne: h.interne ?? interne, fin: h.interne ? h.fin : seg.debut + seg.texte.length });
    }
    return hits;
  }
  const cli = CLI[exe];
  if (!cli) return [];
  const positionnels = [];
  let drapeau = null;
  for (let j = i + 1; j < m.length; j++) {
    const x = m[j];
    if (x.startsWith("-")) {
      const eq = x.indexOf("=");
      if (eq > 0) { if (cli.drapeau && x.slice(0, eq) === cli.drapeau) drapeau = x.slice(eq + 1); continue; }
      if (cli.options_a_valeur.includes(x)) { if (cli.drapeau && x === cli.drapeau) drapeau = m[j + 1] ?? ""; j++; }
      continue;
    }
    positionnels.push(x);
  }
  const [a, b, c] = positionnels;
  let geste = null;
  if (exe === "az") {
    if (a === "login") geste = "az login";
    else if (a === "account" && b === "set") geste = "az account set";
  } else if (exe === "gcloud") {
    if (a === "auth" && b === "login") geste = "gcloud auth login";
    else if (a === "auth" && b === "application-default" && c === "login") geste = "gcloud auth application-default login";
    else if (a === "config" && b === "set" && /^(core\/)?account$/.test(c || "")) geste = "gcloud config set account";
  } else if (exe === "aws") {
    if (a === "configure" && (b === undefined || ["set", "import", "sso", "sso-session"].includes(b))) geste = b ? `aws configure ${b}` : "aws configure";
    else if (a === "sso" && b === "login") geste = "aws sso login";
  } else if (exe === "kubectl") {
    if (a === "config" && b === "use-context") geste = "kubectl config use-context";
  } else if (exe === "gh") {
    if (a === "auth" && (b === "login" || b === "switch")) geste = `gh auth ${b}`;
  }
  if (!geste || demandeAide(exe, m.slice(i + 1), positionnels, geste)) return [];
  return [{ cli: exe, geste, drapeau }];
}

/**
 * TF-3223 : une lecture d'aide n'est pas une connexion. `args` : les mots qui suivent l'exécutable ; `positionnels` :
 * ceux qui ne sont ni une option ni la valeur d'une option globale ; `geste` : la commande reconnue (« az login »).
 */
export function demandeAide(exe, args, positionnels, geste) {
  if (args.includes("--help")) return true;
  const h = args.indexOf("-h");
  // Chez gh, `-h <hôte>` est `--hostname` (`gh auth login -h github.com`) : seul un `-h` sans valeur y est une aide (ou une erreur).
  if (h >= 0 && (exe !== "gh" || h === args.length - 1 || args[h + 1].startsWith("-"))) return true;
  if (exe === "aws") return positionnels.includes("help");
  if (exe === "az" || exe === "gh") return positionnels[geste.split(" ").length - 1] === "help";
  return false;
}

/** La valeur d'une variable posée en préfixe, dans le texte qui précède la commande (la dernière affectation l'emporte). */
export function valeurPrefixee(texte, variable) {
  // `$env:VAR = "v"` admet des espaces autour du `=` ; `VAR=v` (Bash, `set`, `export`, `env`) n'en admet pas : `VAR= cmd` est une variable vide.
  const re = new RegExp(`(?<![\\w$-])(?:\\$env:${variable}\\s*=\\s*|${variable}=)(?:"([^"]*)"|'([^']*)'|([^\\s;&|"']+))`, "gi");
  let derniere = null, m;
  while ((m = re.exec(texte))) derniere = m[1] ?? m[2] ?? m[3] ?? "";
  return derniere;
}

const norm = (p) => String(p).replace(/^\/([a-zA-Z])\//, "$1:/").replace(/\//g, "\\").replace(/\\+$/, "").toLowerCase();
const estAbsolu = (p) => /^[A-Za-z]:[\\/]/.test(p) || /^\\\\/.test(p) || /^\/(?!\/)/.test(p);
// Une valeur calculée par le shell n'est pas résolue ici : elle est posée, donc acceptée.
const estCalculee = (p) => /^[$%(`~]/.test(p) || /\$\(|\$\{|`/.test(p);

/** Juge la valeur d'une variable : `null` si elle convient, sinon `{ raison, valeur }`. */
export function jugerValeur(valeur, projet) {
  if (!String(valeur).trim()) return { raison: "vide", valeur };
  for (const part of String(valeur).split(";").map((x) => x.trim()).filter(Boolean)) {
    if (estCalculee(part)) continue;
    if (!estAbsolu(part)) return { raison: "relatif", valeur: part };
    if (projet) {
      const p = norm(part), d = norm(projet);
      if (p === d || p.startsWith(d + "\\")) return { raison: "dans_depot", valeur: part };
    }
  }
  return null;
}

/** Les variables du bloc `env` de `.claude/settings.local.json` du produit. */
export function reglagesLocaux(projet) {
  try {
    const f = join(projet, ".claude", "settings.local.json");
    if (!existsSync(f)) return {};
    const env = JSON.parse(readFileSync(f, "utf8"))?.env;
    return env && typeof env === "object" ? env : {};
  } catch { return {}; }
}

const nomVar = (cli) => cli.variables.join(" + ");
const exemple = (cli, v) => {
  const dossier = `<dossier utilisateur>\\.digit-ai\\connexions\\<produit>\\${cli.suffixe}`;
  const chemin = v === "AWS_CONFIG_FILE" ? `${dossier}\\config` : v === "AWS_SHARED_CREDENTIALS_FILE" ? `${dossier}\\credentials` : v === "KUBECONFIG" ? `${dossier}\\config` : dossier;
  return { bash: `${v}="${chemin}"`, ps: `$env:${v} = "${chemin}"` };
};

/** Le motif du refus, qui dit à la session QUOI demander et QUOI rejouer selon la réponse. */
function motif(h, etat) {
  const cli = CLI[h.cli];
  const lignes = [];
  const vars = cli.variables;
  const prefBash = vars.map((v) => exemple(cli, v).bash).join(" ");
  const prefPs = vars.map((v) => exemple(cli, v).ps).join("; ");
  const manquantes = etat.manquantes || [];
  const fait = {
    question: `\`${h.geste}\` ouvre une session GLOBALE du poste : sans ${nomVar(cli)}, elle remplace le compte ou le contexte actif de TOUS les projets (le 03/12/2026, \`az login\` a changé le compte actif de tous les projets du poste).`,
    partiel: `\`${h.geste}\` : ${manquantes.join(" + ")} n'est pas posée alors que ${nomVar(cli)} va ensemble ; l'autre fichier resterait celui du poste.`,
    relatif: `\`${h.geste}\` : ${etat.valeur} est un chemin RELATIF (${etat.variable}). Le CLI le résout depuis le répertoire courant, donc dans le dépôt, où il peut être commité (TF-1284 : profil \`az\` commité à la racine d'un produit).`,
    dans_depot: `\`${h.geste}\` : ${etat.variable} désigne un chemin DANS le dépôt (${etat.valeur}) : les identifiants y seraient à portée d'un commit.`,
    vide: `\`${h.geste}\` : ${etat.variable} est posée mais VIDE.`,
    reglage_local: `\`${h.geste}\` : ${manquantes.join(" + ")} figure dans \`.claude/settings.local.json\` du produit, mais l'environnement d'une session déjà ouverte ne la porte pas (le réglage se lit à l'ouverture, non vérifié autrement) : la commande partirait sur la configuration du poste.`,
  }[etat.cas];
  lignes.push(`CONNEXION REFUSÉE (TF-3044) — ${fait}`);
  if (etat.cas === "question" || etat.cas === "partiel") {
    lignes.push(`Pose d'abord à l'utilisateur UNE question fermée, avant toute commande de connexion : « Connexion ${cli.nom} : (a) locale à ce projet, ou (b) pour tout le poste ? ». Ne tranche pas à sa place.`);
  } else {
    lignes.push("La portée (a) est choisie ; il reste à la rendre effective pour CETTE commande.");
  }
  const poser = etat.cas === "reglage_local" ? "reprends la valeur déjà consignée dans `.claude/settings.local.json` et préfixe la commande" : `pose ${nomVar(cli)} en chemin ABSOLU, hors du dépôt, propre à ce produit, dans \`.claude/settings.local.json\` du produit (bloc \`env\`), puis préfixe la commande`;
  lignes.push(`(a) LOCAL AU PROJET → ${poser} : Bash \`${prefBash} ${h.geste} …\` · PowerShell \`${prefPs}; ${h.geste} …\`.`);
  if (etat.cas === "question" || etat.cas === "partiel") {
    lignes.push(`(b) TOUT LE POSTE → consigne la réponse en préfixant la même commande de \`${MARQUEUR}=poste\` : Bash \`${MARQUEUR}=poste ${h.geste} …\` · PowerShell \`$env:${MARQUEUR} = "poste"; ${h.geste} …\`. Ce marqueur ne s'écrit qu'après la réponse (b) de l'utilisateur.`);
  }
  lignes.push(`Les commandes de lecture (\`az account show\`, \`gcloud config list\`, \`gh auth status\`…) ne sont pas concernées. Référence : ${REFERENCE}.`);
  return lignes.join("\n");
}

/** Juge UNE connexion : `null` si la portée est tranchée, sinon l'état du refus. */
function jugerPortee(h, ctx) {
  const cli = CLI[h.cli];
  const avant = ctx.texteAvant + ctx.commande.slice(0, h.fin);
  const poste = valeurPrefixee(avant, MARQUEUR) ?? ctx.env[MARQUEUR];
  if (String(poste || "").trim().toLowerCase() === "poste") return null;
  const manquantes = [];
  const locales = reglagesLocaux(ctx.projet);
  for (const v of cli.variables) {
    let valeur = valeurPrefixee(avant, v);
    if (valeur === null && cli.drapeau && h.drapeau !== null && v === cli.variables[0]) valeur = h.drapeau;
    if (valeur === null && ctx.env[v] !== undefined && ctx.env[v] !== "") valeur = ctx.env[v];
    if (valeur === null) { manquantes.push(v); continue; }
    const faute = jugerValeur(valeur, ctx.projet);
    if (faute) return { cas: faute.raison, variable: v, valeur: faute.valeur };
  }
  if (!manquantes.length) return null;
  if (manquantes.every((v) => locales[v] !== undefined)) return { cas: "reglage_local", manquantes };
  return { cas: manquantes.length === cli.variables.length ? "question" : "partiel", manquantes };
}

/** Juge l'entrée d'un hook PreToolUse. `env` et `projet` s'injectent pour la recette. */
export function juger(entree, { env = process.env, projet } = {}) {
  if (!OUTILS.has(entree?.tool_name)) return { decision: "laisse" };
  const commande = entree?.tool_input?.command;
  if (typeof commande !== "string" || !/\b(az|gcloud|aws|kubectl|gh)\b/i.test(commande)) return { decision: "laisse" };
  const racine = projet ?? env.CLAUDE_PROJECT_DIR ?? entree?.cwd ?? process.cwd();
  const nu = sansTextesCites(commande);
  const motifs = [];
  for (const seg of segmenter(nu)) {
    for (const h of analyserSegment(seg.texte)) {
      // Un shell imbriqué se juge sur SON texte ; ce qui précède dans la commande externe reste lu pour les affectations.
      const imbrique = h.interne !== undefined;
      const ctx = imbrique
        ? { commande: h.interne, texteAvant: nu.slice(0, seg.debut + seg.texte.length) + " ; ", env, projet: racine }
        : { commande: nu, texteAvant: "", env, projet: racine };
      const etat = jugerPortee(imbrique ? h : { ...h, fin: seg.debut + seg.texte.length }, ctx);
      if (etat) motifs.push(motif(h, etat));
    }
  }
  const avis = avisCodeAppareil(nu);
  if (!motifs.length) return avis ? { decision: "laisse", avis } : { decision: "laisse" };
  return { decision: "refuse", motif: motifs.join("\n---\n") + (avis ? `\n---\n${avis}` : "") };
}

// TF-3211 (14/12/2026, retour de Produit-90) : un tenant à accès conditionnel refuse le code d'appareil (« Accès impossible »), et le
// produit a perdu 2 allers-retours avec l'utilisateur avant de trouver la voie qui aboutit. Avis, jamais refus : le code d'appareil
// fonctionne sur la plupart des tenants. Il dit la voie de repli AVANT l'échec, pas après.
export const REFERENCE_CODE_APPAREIL = "references/INTEGRATIONS-FOURNISSEURS.md, section « az login sous accès conditionnel »";
export function avisCodeAppareil(commande) {
  // `az` en position de commande d'un segment (après d'éventuelles affectations) : un `grep "az login --use-device-code"` n'est pas une connexion.
  const enTete = /^\s*(?:[A-Za-z_][A-Za-z0-9_]*=\S*\s+)*(?:\$env:[A-Za-z_]+\s*=\s*"[^"]*"\s*;\s*)*(?:&\s*)?(?:"[^"]*[\\/])?az(?:\.cmd)?"?\s[^\n]*\blogin\b[^\n]*--use-device-code\b/i;
  // TF-3223 : une lecture d'aide (`az login --use-device-code --help`) n'est pas une connexion, elle ne reçoit pas l'avis.
  if (!segmenter(String(commande || "")).some((s) => enTete.test(s.texte) && !/(?:^|\s)(?:--help|-h)(?=\s|$)/.test(s.texte))) return null;
  return "AVIS (TF-3211) — `az login --use-device-code` est refusé par un tenant dont l'accès conditionnel exige un appareil conforme "
    + "(écran « Accès impossible »). Si c'est le cas, ne le relance pas : désactive le courtier Windows pour ce profil "
    + "(`az config set core.enable_broker_on_windows=false`), lance `az login --debug` en écrivant sa sortie hors du dépôt, et fais ouvrir "
    + `sur ce poste l'URL de la ligne « Open a browser on this device to visit: ». Référence : ${REFERENCE_CODE_APPAREIL}.`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let brut = "";
  try { brut = readFileSync(0, "utf8"); } catch { /* pas de stdin */ }
  let entree = {};
  try { entree = JSON.parse(brut || "{}"); } catch { /* entrée illisible : pas un appel d'outil */ }
  let v = { decision: "laisse" };
  try { v = juger(entree); } catch { /* une panne du juge ne bloque jamais un outil */ }
  if (v.decision === "refuse") { process.stderr.write(v.motif + "\n"); process.exit(2); }
  if (v.avis) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: v.avis } }) + "\n");
  process.exit(0);
}
