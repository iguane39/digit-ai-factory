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
 * LA MÉMOIRE DES VOIES DE CONNEXION (TF-3224, retour RT-64 de Produit-84 du 15/12/2026). Le 15/12/2026, la connexion
 * par code de la CLI Azure a été refusée par l'accès conditionnel du client, la connexion par navigateur avec lien
 * affiché a réussi, et rien ne l'a gardé. Consigne du porteur : « si une certaine façon de se connecter échoue, ça ne
 * sert à rien de réessayer 10 fois, et si une autre fonctionne, la conserver comme fonctionnement fructueux de
 * connexion pour les prochaines fois ».
 *   ÉCRITURE, par le même hook en PostToolUse et PostToolUseFailure : chaque connexion observée ajoute une ligne à la
 *   mémoire du projet. Elle porte le CLI, le geste, le compte que la commande nomme (`--tenant`, `--account`,
 *   `--profile`, `--hostname`…), la voie (code d'appareil, fenêtre de comptes de Windows, navigateur avec ou sans
 *   lien affiché…), l'issue, la date, les variables de configuration et la commande REBÂTIE sur liste blanche.
 *   L'issue vaut `reussie`, `refusee` (signature d'une règle de sécurité reconnue dans la sortie), `echouee`,
 *   `interrompue` ou `en_cours` (tâche d'arrière-plan). Jamais un secret ni un jeton : la valeur d'une option hors
 *   liste est masquée, une variable hors liste est retirée, une chaîne de forme de jeton est masquée, et l'extrait
 *   d'erreur saute une ligne qui parle de mot de passe ou de jeton. Une issue n'est prêtée à la connexion que si elle
 *   est la dernière commande jouée (suivie de `&&` seulement quand l'outil a réussi) : `az login; echo fini` ou
 *   `az login | tee x` ne disent rien d'elle. Une tâche d'arrière-plan se résout plus tard, à la commande suivante
 *   du même CLI, par la sortie que le harnais en écrit (`<temp>/claude/<dossier>/<session>/tasks/<tâche>.output`) ; sinon la
 *   session consigne l'issue par `--consigner`, comme le refus que le porteur a vu dans son navigateur le 15/12.
 *   EMPLACEMENT : `forge/connexions-cli.jsonl` chez un produit, `.claude/connexions-cli.jsonl` au pilot, dans l'arbre
 *   PRINCIPAL d'un dépôt à arbres liés. Le fichier est ignoré par git (motif exigé du `.gitignore` socle, journal de
 *   hook de `gabarits/HERITAGE.json`), et son dossier n'est jamais créé par le hook.
 *   LECTURE, en PreToolUse : quand la dernière issue d'une voie, pour le même CLI, le même geste et le même compte,
 *   est `refusee` ou `echouee`, elle est refusée (exit 2) avec son motif et la voie qui a réussi. Une autre voie que
 *   celle qui a réussi pour ce compte est refusée, avec la commande de la voie réussie à rejouer d'abord. Le refus
 *   de portée (TF-3044) cite aussi la voie réussie. Pour passer outre, le marqueur `FORGE_CONNEXION_REESSAI=1` se
 *   met en préfixe : l'issue du nouvel essai s'inscrit et remplace l'ancienne.
 *   NON JUGÉ (déclaré) : une issue que la sortie ne dit pas (refus vu dans le navigateur, tâche arrêtée) tant que la
 *   session ne la consigne pas ; le compte réellement choisi dans le navigateur quand la commande n'en nomme aucun ;
 *   la disposition des sorties de tâche du harnais, non documentée (introuvable, la tentative reste `en_cours`).
 *
 * LES AUTRES PRODUITS DU MÊME CLIENT (TF-3239, décidé le 15/12/2026). Un refus de l'accès conditionnel d'un client vaut pour tous
 * ses produits, et la mémoire propre à un projet ne le disait pas au second produit, qui réessayait la voie refusée chez le premier.
 * Devant une connexion à la portée tranchée, quand la mémoire PROPRE ne dit rien de cette voie ni de ce compte, le hook lit aussi les mémoires
 * des autres produits du dossier `_<client>` (`memoiresVoisines` ; dossier trouvé par `racineDuPoste` et `dossierClientDe`, jamais recalculé ici).
 * LECTURE SEULE, BORNÉE (`VOISINS_MAX` mémoires, `VOISINS_EXAMINES_MAX` dossiers, `VOISIN_OCTETS_MAX` octets lus par mémoire, la FIN du fichier ;
 * une borne atteinte est dite au pied du motif). Une voie `refusee` chez un voisin est refusée comme chez soi, avec le produit d'origine, la date,
 * le motif et le même passe-outre ; une autre voie `reussie` chez un voisin se rappelle en avis. Un simple échec, un compte non nommé et un autre
 * client ne comptent pas. Les lignes d'un voisin sont une donnée d'un autre dépôt : chaque champ lu est borné et assaini, et la commande rejouée
 * est rebâtie sur la portée de ce produit, jamais sur le profil du voisin.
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
 * Usage : node oracles\hook-connexion-cli.mjs      (stdin : JSON du hook PreToolUse, PostToolUse ou PostToolUseFailure)
 *         node oracles\hook-connexion-cli.mjs --consigner reussie|refusee|echouee (--tache <id> | --commande "<commande>")
 *              [--motif "<ce qui a été vu>"] [--projet <dossier>]      (une issue que le hook n'a pas vue, TF-3224)
 *         node oracles\hook-connexion-cli.mjs --lister [--projet <dossier>]      (l'état des voies du projet)
 * Exit : 0 laisse passer · 2 refuse (motif sur stderr). Une panne du juge ne bloque jamais un outil.
 *        `--consigner` et `--lister` : 0 fait · 1 mémoire indisponible, tâche inconnue ou commande sans connexion · 2 usage.
 */
import { appendFileSync, closeSync, existsSync, fstatSync, openSync, readFileSync, readSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { homedir, tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { mots } from "./hook-remisage.mjs";
import { racineDuProjet } from "./lib-racine-projet.mjs";
import { valeurJeton } from "../scripts/env-session.mjs";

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

/** Les segments d'une commande composée (`&&`, `||`, `;`, `|`, saut de ligne), avec leur position et le séparateur qui les suit. */
export function segmenter(commande) {
  const out = [];
  const re = /&&|\|\||[;|\n]/g;
  let debut = 0, m;
  while ((m = re.exec(commande))) { out.push({ texte: commande.slice(debut, m.index), debut, sep: m[0] }); debut = m.index + m[0].length; }
  out.push({ texte: commande.slice(debut), debut, sep: null });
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
  // `args` : les mots qui suivent l'exécutable, que la mémoire des voies lit (voie, compte, commande rebâtie, TF-3224).
  return [{ cli: exe, geste, drapeau, args: m.slice(i + 1) }];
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

/**
 * Juge l'entrée d'un hook PreToolUse ; en PostToolUse et PostToolUseFailure, consigne l'issue à la mémoire des voies
 * (TF-3224). `env`, `projet`, `taches` (dossier des sorties de tâche du harnais) et `maintenant` s'injectent pour la recette.
 */
export function juger(entree, { env = process.env, projet, taches, maintenant = new Date() } = {}) {
  if (!OUTILS.has(entree?.tool_name)) return { decision: "laisse" };
  const commande = entree?.tool_input?.command;
  if (typeof commande !== "string" || !/\b(az|gcloud|aws|kubectl|gh)\b/i.test(commande)) return { decision: "laisse" };
  const racine = projet ?? env.CLAUDE_PROJECT_DIR ?? entree?.cwd ?? process.cwd();
  if (entree?.hook_event_name === "PostToolUse" || entree?.hook_event_name === "PostToolUseFailure") return consigner(entree, { env, racine, taches, maintenant });
  const nu = sansTextesCites(commande);
  const motifs = [];
  // TF-3224 : la mémoire des voies du projet, relue avant toute nouvelle tentative (ses tâches d'arrière-plan résolues d'abord).
  const memoire = ouvrirMemoire(racine, { env, taches, maintenant });
  // TF-3239 : la mémoire des autres produits du même client, lue une fois et seulement devant une connexion à la portée tranchée.
  const voisins = new Map();   // une lecture des voisins par compte nommé, faite seulement si la mémoire propre ne dit rien
  const voisinsDuClient = (t) => { const k = `${t.cli}|${t.geste}|${t.compte}`; if (!voisins.has(k)) voisins.set(k, voisinage(racine, env, t)); return voisins.get(k); };
  const rappels = [];
  for (const seg of segmenter(nu)) {
    for (const h of analyserSegment(seg.texte)) {
      // Un shell imbriqué se juge sur SON texte ; ce qui précède dans la commande externe reste lu pour les affectations.
      const imbrique = h.interne !== undefined;
      const ctx = imbrique
        ? { commande: h.interne, texteAvant: nu.slice(0, seg.debut + seg.texte.length) + " ; ", env, projet: racine }
        : { commande: nu, texteAvant: "", env, projet: racine };
      const hh = imbrique ? h : { ...h, fin: seg.debut + seg.texte.length };
      const etat = jugerPortee(hh, ctx);
      const tentative = tentativeDe(hh, { avant: ctx.texteAvant + ctx.commande.slice(0, hh.fin), env });
      if (etat) motifs.push(motif(h, etat) + (memoire ? rappelPortee(tentative, memoire) : ""));
      else {
        const m = memoire ? jugerMemoire(tentative, memoire) : null;
        if (m) motifs.push(m);
        else { const v = jugerVoisins(tentative, memoire, voisinsDuClient); if (v?.refus) motifs.push(v.refus); else if (v?.rappel) rappels.push(v.rappel); }
      }
    }
  }
  const avis = [avisCodeAppareil(nu), ...rappels].filter(Boolean).join("\n---\n") || null;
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

// ===================================================================================================================
// TF-3224 — LA MÉMOIRE DES VOIES DE CONNEXION (retour RT-64 de Produit-84, 15/12/2026 ; voir l'en-tête de ce fichier)
// ===================================================================================================================
export const MARQUEUR_REESSAI = "FORGE_CONNEXION_REESSAI";
export const FICHIER_MEMOIRE = "connexions-cli.jsonl";
export const SCHEMA_MEMOIRE = "connexions-cli@1";
export const MASQUE = "<masqué>";
const HOOK_FICHIER = fileURLToPath(import.meta.url);
/** Les issues qui décident d'une voie ; `interrompue` et `en_cours` n'en décident pas. */
const DECISIVES = new Set(["reussie", "refusee", "echouee"]);
/** Une tâche d'arrière-plan restée sans issue plus de 24 h n'est plus cherchée. */
const ATTENTE_MAX_MS = 24 * 3600 * 1000;
const VRAI = /^(?:1|oui|true|yes|on)$/i;
const FAUX = /^(?:0|non|false|no|off)$/i;
/** Une valeur de `BROWSER` qui n'ouvre aucun navigateur : le lien s'affiche dans la sortie de la commande. */
const NAVIGATEUR_MUET = new Set(["echo", "none", "true", "false", ":", "printf", "cat"]);

/**
 * La commande REBÂTIE pour la mémoire, sur liste blanche. `publiques` : options dont la valeur se garde (un nom, un identifiant,
 * jamais un secret) ; `drapeaux` : options sans valeur. Toute autre option est tenue pour une option À VALEUR, et sa valeur est
 * masquée : `az login -p <secret>`, `--federated-token <jeton>` ou `--password=<secret>` n'entrent jamais à la mémoire.
 */
const MEMOIRE_CLI = {
  az: {
    publiques: ["--tenant", "-t", "--username", "-u", "--subscription", "-s", "--name", "-n", "--scope", "--output", "-o"],
    drapeaux: ["--use-device-code", "--allow-no-subscriptions", "--service-principal", "--identity", "--debug", "--verbose", "--only-show-errors"],
  },
  gcloud: {
    publiques: ["--account", "--project", "--configuration", "--billing-project", "--impersonate-service-account", "--verbosity", "--format", "--scopes"],
    drapeaux: ["--no-browser", "--no-launch-browser", "--launch-browser", "--brief", "--update-adc", "--force", "--activate", "--no-activate", "--enable-gdrive-access", "--quiet", "-q", "--disable-quota-project"],
  },
  aws: { publiques: ["--profile", "--region", "--output", "--sso-session"], drapeaux: ["--use-device-code", "--no-browser", "--debug", "--no-cli-pager"] },
  kubectl: { publiques: ["--context", "--kubeconfig", "--namespace", "-n", "--cluster", "--user"], drapeaux: [] },
  gh: {
    publiques: ["--hostname", "-h", "--git-protocol", "-p", "--scopes", "-s", "--user", "-u"],
    drapeaux: ["--web", "-w", "--with-token", "--insecure-storage", "--clipboard", "-c", "--skip-ssh-key"],
  },
};
/** Les mots qui suivent le geste et se gardent : un compte gcloud, un contexte kubectl, la clé d'`aws configure set` (pas sa valeur). */
const POSITIONNELS_GARDES = { "gcloud auth login": 1, "gcloud config set account": 1, "kubectl config use-context": 1, "aws configure set": 1 };

/**
 * Une règle de sécurité du fournisseur, reconnue à sa signature dans la sortie : la voie ne passera pas en la rejouant. Les codes
 * AADSTS53xxx et AADSTS530xxx sont ceux de l'accès conditionnel d'Entra ID. Le 15/12/2026, l'écran vu par le porteur disait
 * « Accès impossible … flux d'authentification restreint par votre administrateur ».
 */
const SIGNATURES_REFUS = [
  [/\bAADSTS53\d{3}\b|\bAADSTS530\d{3}\b/i, "accès conditionnel d'Entra ID"],
  [/\bAADSTS50097\b/i, "authentification de l'appareil exigée par Entra ID"],
  [/\bAADSTS50005\b/i, "plateforme refusée par l'accès conditionnel d'Entra ID"],
  [/conditional access|acc[eè]s conditionnel/i, "accès conditionnel"],
  [/restreint par votre administrateur|restricted by your administrator|blocked by your administrator/i, "flux restreint par l'administrateur"],
  [/access has been blocked|acc[eè]s impossible|acc[eè]s bloqu[ée]/i, "accès bloqué par le fournisseur"],
  [/admin_policy_enforced|app(?:lication)? is blocked|org_internal/i, "règle de l'organisation Google"],
  [/\bauthorization_declined\b|\baccess_denied\b/i, "autorisation refusée par le fournisseur"],
];
/** Les signes de réussite dans la sortie d'une tâche d'arrière-plan, par CLI (az rend la liste des abonnements). */
const SIGNES_REUSSITE = {
  az: /"tenantId"\s*:/,
  gcloud: /You are now logged in as|Credentials saved to file/i,
  aws: /Successfully logged into Start URL/i,
  kubectl: /Switched to context/i,
  gh: /Logged in as\b/i,
};

/** La racine de l'arbre PRINCIPAL quand `racine` est un arbre lié (`.git` y est un fichier) ; sinon `racine`. Lecture seule, sans git. */
export function racinePrincipale(racine) {
  try {
    const g = join(racine, ".git");
    if (!statSync(g).isFile()) return racine;
    const m = /^gitdir:\s*(.+?)\s*$/m.exec(readFileSync(g, "utf8"));
    if (!m) return racine;
    const gitdir = resolve(racine, m[1]);
    let commun = gitdir;
    try { commun = resolve(gitdir, readFileSync(join(gitdir, "commondir"), "utf8").trim()); } catch { /* sans commondir : un sous-module, pas un arbre lié */ }
    return basename(commun).toLowerCase() === ".git" ? dirname(commun) : racine;
  } catch { return racine; }
}

/** Le fichier de la mémoire : `.claude/` au pilot (qui porte `todo/TODO.jsonl`), `forge/` chez un produit ; `null` si ce dossier manque. */
export function cheminMemoire(racine) {
  if (!racine) return null;
  const r = racinePrincipale(resolve(racine));
  const dossier = join(r, existsSync(join(r, "todo", "TODO.jsonl")) ? ".claude" : "forge");
  try { return statSync(dossier).isDirectory() ? join(dossier, FICHIER_MEMOIRE) : null; } catch { return null; }
}

/** Les lignes lisibles d'un texte de mémoire ; une ligne illisible est ignorée. */
const lignesLisibles = (texte) => {
  const out = [];
  for (const l of String(texte).split(/\r?\n/)) {
    if (!l.trim()) continue;
    try { const o = JSON.parse(l); if (o && typeof o === "object" && o.cli && o.issue) out.push(o); } catch { /* ligne illisible */ }
  }
  return out;
};
/** Les lignes lisibles de la mémoire ; une ligne illisible est ignorée. */
export function lireMemoire(chemin) {
  if (!chemin || !existsSync(chemin)) return [];
  return lignesLisibles(readFileSync(chemin, "utf8"));
}

// ===================================================================================================================
// TF-3239 — LA MÉMOIRE SE LIT AUSSI CHEZ LES AUTRES PRODUITS DU MÊME CLIENT (décidé le 15/12/2026, suite de TF-3224)
// ===================================================================================================================
/** Les mémoires voisines lues au plus (une mémoire = un produit), les dossiers examinés au plus, et les octets lus au plus par mémoire (la FIN du fichier). */
export const VOISINS_MAX = 40;
export const VOISINS_EXAMINES_MAX = 120;
export const VOISIN_OCTETS_MAX = 65536;
const PILOT_ICI = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Les deux fonctions du pilot qui disent où est le dossier client (`racineDuPoste` de scripts/lib-canal-stable.mjs, `dossierClientDe` de
// oracles/lib-mobilisation.mjs : celles du hook d'ouverture, jamais recopiées ici). Chargées À LA DEMANDE : ce hook tourne devant CHAQUE commande
// Bash et PowerShell, et leur import coûte ~9 ms (médiane, mesuré le 15/12/2026) qu'une commande sans CLI de connexion n'a aucune raison de payer.
// Le point d'entrée les charge avant de juger une commande qui nomme un CLI ; sans elles, `dossierClientDuProjet` rend `null` (pas de voisins).
let AIDES_CLIENT = null;
export async function chargerAidesClient() {
  if (!AIDES_CLIENT) {
    const [canal, mobilisation] = await Promise.all([import("../scripts/lib-canal-stable.mjs"), import("./lib-mobilisation.mjs")]);
    AIDES_CLIENT = { racineDuPoste: canal.racineDuPoste, dossierClientDe: mobilisation.dossierClientDe };
  }
  return AIDES_CLIENT;
}

/**
 * Le dossier `_<client>` du projet, ou `null` : un produit hors client n'a pas de voisins. La racine du poste se lit comme à l'ouverture :
 * `racineDuPoste(pilot)`, puis le parent du pilot. Exige `chargerAidesClient()` déjà attendue.
 */
export function dossierClientDuProjet(racine, env = process.env) {
  if (!AIDES_CLIENT) return null;
  try {
    const projet = racinePrincipale(resolve(racine));
    for (const poste of [AIDES_CLIENT.racineDuPoste(PILOT_ICI, env), dirname(PILOT_ICI)]) {
      const client = AIDES_CLIENT.dossierClientDe(projet, poste);
      if (client) return client;
    }
  } catch { /* un dossier illisible : pas de voisins */ }
  return null;
}

/** La fin d'un fichier de mémoire, bornée à `octets` : `{ lignes, coupee }` ; la première ligne, coupée par la borne, est écartée. */
function lireFinMemoire(chemin, octets, contient) {
  const coupee = statSync(chemin).size > octets;
  let texte = finDeFichier(chemin, octets);
  if (coupee) texte = texte.slice(texte.indexOf("\n") + 1);
  // `contient` : seules les lignes qui portent ce texte (le compte cherché) sont analysées ; les autres ne coûtent ni analyse ni assainissement.
  if (contient) texte = texte.split(/\r?\n/).filter((l) => l.includes(contient)).join("\n");
  return { lignes: lignesLisibles(texte), coupee };
}

/**
 * Les mémoires des AUTRES produits du même dossier `_<client>` : `{ client, memoires: [{ produit, chemin, lignes, coupee }], non_lues, non_examines }`,
 * ou `null` hors d'un dossier client ou sans mémoire voisine. LECTURE SEULE : rien n'est écrit ni créé. Bornes dites, jamais silencieuses :
 * `plafond` mémoires lues au plus (`non_lues` compte les mémoires laissées), `VOISINS_EXAMINES_MAX` dossiers examinés (`non_examines` compte le reste), `octets`
 * lus par mémoire (`coupee` dit que le début du fichier n'a pas été lu).
 */
export function memoiresVoisines(racine, { env = process.env, plafond = VOISINS_MAX, octets = VOISIN_OCTETS_MAX, contient = null } = {}) {
  try {
    const client = dossierClientDuProjet(racine, env);
    if (!client) return null;
    const moi = norm(racinePrincipale(resolve(racine)));
    const memoires = [];
    let non_lues = 0, non_examines = 0, examines = 0;
    for (const e of readdirSync(client, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name.startsWith(".")) continue;
      const dossier = join(client, e.name);
      if (norm(dossier) === moi) continue;
      if (++examines > VOISINS_EXAMINES_MAX) { non_examines++; continue; }
      // Un voisin est un produit : sa mémoire est à `forge/`. Un seul test d'existence écarte vite les produits qui n'ont jamais tenté de connexion (la plupart).
      const chemin = join(dossier, "forge", FICHIER_MEMOIRE);
      if (!existsSync(chemin)) continue;
      if (memoires.length >= plafond) { non_lues++; continue; }
      try { memoires.push({ produit: e.name, chemin, ...lireFinMemoire(chemin, octets, contient) }); } catch { /* mémoire illisible : ce voisin est ignoré */ }
    }
    return memoires.length ? { client, memoires, non_lues, non_examines } : null;
  } catch { return null; }
}
const ajouterMemoire = (chemin, ligne) => appendFileSync(chemin, JSON.stringify(ligne) + "\n", "utf8");

const GUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const PREFIXES_JETON = /^(?:gh[pousr]_|github_pat_|sk-|sk_|xox[abprs]-|AKIA|eyJ)/;
/** Un mot de forme de jeton (préfixe connu, ou chaîne opaque longue) ; un GUID, un domaine, une adresse ou un chemin n'en sont pas. */
export function formeDeJeton(mot) {
  const v = String(mot ?? "").replace(/^["'(<«]+|["')>»,;.:]+$/g, "");
  if (!v || GUID.test(v)) return false;
  if (PREFIXES_JETON.test(v)) return true;
  if (/[.@]/.test(v)) return false;
  return valeurJeton(v);
}
const propre = (v) => (formeDeJeton(v) ? MASQUE : String(v));
/** Un texte libre (motif, extrait d'erreur) : adresses web retirées, mots de forme de jeton masqués, `max` caractères au plus. */
export function texteSur(texte, max = 200) {
  const t = String(texte ?? "").replace(/https?:\/\/\S+/gi, "<url>").split(/\s+/).filter(Boolean).map((m) => (formeDeJeton(m) ? MASQUE : m)).join(" ");
  return t.length > max ? t.slice(0, max - 1) + "…" : t;
}

/** Les arguments d'une connexion lus pour la mémoire : options `{ nom, valeur }` (valeur `null` pour un drapeau) et positionnels. */
function lireArguments(cli, args) {
  const t = MEMOIRE_CLI[cli] || { publiques: [], drapeaux: [] };
  const options = [], positionnels = [];
  for (let j = 0; j < args.length; j++) {
    const x = String(args[j]);
    // Une redirection et sa cible ne sont pas des arguments (`> journal.txt`, `2>&1`).
    if (/^\d*(?:>>?|<)/.test(x)) { if (/^\d*(?:>>?|<)$/.test(x)) j++; continue; }
    if (x.startsWith("-") && x.length > 1) {
      const eq = x.indexOf("=");
      if (eq > 0) { options.push({ nom: x.slice(0, eq), valeur: x.slice(eq + 1) }); continue; }
      if (t.drapeaux.includes(x)) { options.push({ nom: x, valeur: null }); continue; }
      const suivant = args[j + 1];
      if (suivant !== undefined && !String(suivant).startsWith("-")) { options.push({ nom: x, valeur: String(suivant) }); j++; }
      else options.push({ nom: x, valeur: null });
      continue;
    }
    positionnels.push(x);
  }
  return { options, positionnels };
}
const valeurDe = (lus, ...noms) => { for (const o of lus.options) if (noms.includes(o.nom) && o.valeur !== null) return o.valeur; return null; };
const aOption = (lus, ...noms) => lus.options.some((o) => noms.includes(o.nom));
const nbMotsGeste = (geste) => geste.split(" ").length - 1;
/** La valeur d'une variable pour cette commande : affectée en préfixe d'abord, sinon celle de l'environnement ; `null` sans valeur. */
const valeurLue = (avant, env, nom) => valeurPrefixee(avant, nom) ?? (env?.[nom] !== undefined && env[nom] !== "" ? String(env[nom]) : null);
const cheminLocal = (p) => (process.platform === "win32" ? String(p).replace(/^\/([a-zA-Z])\//, "$1:/") : String(p));

/**
 * Le courtier de comptes de Windows (WAM) d'Azure CLI pour cette commande : `{ etat: "coupe" | "actif" | "sans_objet", source }`.
 * Ordre d'az : la variable `AZURE_CORE_ENABLE_BROKER_ON_WINDOWS`, puis le fichier `config` du profil (qu'écrit `az config set`, lu
 * aussi plus tôt dans la même commande), puis le défaut, actif sous Windows (Azure CLI 2.61 et suivantes, d'après sa documentation).
 */
export function courtierWindows({ avant = "", env = {}, configuration = {}, plateforme = process.platform } = {}) {
  const variable = valeurLue(avant, env, "AZURE_CORE_ENABLE_BROKER_ON_WINDOWS");
  if (variable !== null && (VRAI.test(variable.trim()) || FAUX.test(variable.trim()))) return { etat: FAUX.test(variable.trim()) ? "coupe" : "actif", source: "variable", variable: variable.trim() };
  const reglages = [...String(avant).matchAll(/\baz(?:\.cmd)?["']?\s+config\s+set\s+[^\n;&|]*?\bcore\.enable_broker_on_windows\s*=\s*["']?(\w+)/gi)];
  const dernier = reglages.length ? reglages[reglages.length - 1][1] : null;
  if (dernier && (VRAI.test(dernier) || FAUX.test(dernier))) return { etat: FAUX.test(dernier) ? "coupe" : "actif", source: "az config set" };
  const dossier = configuration.AZURE_CONFIG_DIR && !estCalculee(configuration.AZURE_CONFIG_DIR) ? cheminLocal(configuration.AZURE_CONFIG_DIR) : join(homedir(), ".azure");
  try {
    let section = "", valeur = null;
    for (const l of readFileSync(join(dossier, "config"), "utf8").split(/\r?\n/)) {
      const s = /^\s*\[([^\]]+)\]/.exec(l);
      if (s) { section = s[1].trim().toLowerCase(); continue; }
      const kv = /^\s*enable_broker_on_windows\s*=\s*(\S+)/i.exec(l);
      if (section === "core" && kv) valeur = kv[1];
    }
    if (valeur && (VRAI.test(valeur) || FAUX.test(valeur))) return { etat: FAUX.test(valeur) ? "coupe" : "actif", source: "réglage du profil" };
  } catch { /* pas de fichier de réglages : le défaut */ }
  return plateforme === "win32" ? { etat: "actif", source: "défaut" } : { etat: "sans_objet" };
}

/** La voie d'une tentative : `{ cle, libelle, environnement, preparatifs }`. La clé ne porte que des traits, jamais une valeur. */
function voieDe(h, lus, { avant, env, configuration }) {
  const a = (...noms) => aOption(lus, ...noms);
  const voie = (cle, libelle, plus = {}) => ({ cle, libelle, environnement: {}, preparatifs: [], ...plus });
  switch (h.geste) {
    case "az login": {
      if (a("--use-device-code")) return voie("code-appareil", "code d'appareil (`--use-device-code`)");
      if (a("--service-principal")) return voie("principal-service", "principal de service (`--service-principal`)");
      if (a("--identity")) return voie("identite-geree", "identité managée (`--identity`)");
      if (a("--federated-token")) return voie("jeton-federe", "jeton fédéré (`--federated-token`)");
      if (a("--username", "-u") && a("--password", "-p")) return voie("mot-de-passe", "nom d'utilisateur et mot de passe");
      const courtier = courtierWindows({ avant, env, configuration });
      if (courtier.etat === "actif") return voie("courtier-windows", `fenêtre de comptes de Windows (courtier WAM, ${courtier.source === "défaut" ? "actif par défaut" : `actif par ${courtier.source}`})`);
      const navigateur = valeurLue(avant, env, "BROWSER");
      const lien = navigateur !== null && NAVIGATEUR_MUET.has(navigateur.trim().toLowerCase());
      const sans = courtier.etat === "coupe";
      const environnement = {};
      if (lien) environnement.BROWSER = navigateur.trim();
      if (courtier.variable) environnement.AZURE_CORE_ENABLE_BROKER_ON_WINDOWS = courtier.variable;
      return voie(["navigateur", lien ? "lien" : "ouvert", sans ? "sans-courtier" : null].filter(Boolean).join("+"),
        `navigateur, ${lien ? `lien affiché (\`BROWSER=${navigateur.trim()}\`)` : "ouvert sur le poste"}${sans ? ", sans courtier Windows" : ""}`,
        { environnement, preparatifs: sans && !courtier.variable ? ["az config set core.enable_broker_on_windows=false"] : [] });
    }
    case "az account set": return voie("abonnement", "choix de l'abonnement actif");
    case "gcloud auth login":
    case "gcloud auth application-default login":
      if (a("--cred-file")) return voie("fichier-identifiants", "fichier d'identifiants (`--cred-file`)");
      if (a("--login-config")) return voie("federation", "fédération d'identités (`--login-config`)");
      if (a("--no-browser")) return voie("autre-poste", "navigateur d'un autre poste (`--no-browser`)");
      if (a("--no-launch-browser")) return voie("lien", "lien affiché (`--no-launch-browser`)");
      return voie("navigateur", "navigateur ouvert sur le poste");
    case "gcloud config set account": return voie("compte-actif", "choix du compte actif");
    case "aws sso login":
      if (a("--use-device-code")) return voie("code-appareil", "code d'appareil (`--use-device-code`)");
      if (a("--no-browser")) return voie("lien", "lien affiché (`--no-browser`)");
      return voie("navigateur", "navigateur ouvert sur le poste");
    case "aws configure": return voie("cles-saisies", "saisie des clés (`aws configure`)");
    case "aws configure set": return voie("reglage", "réglage écrit (`aws configure set`)");
    case "aws configure import": return voie("import-cles", "import de clés (`aws configure import`)");
    case "aws configure sso":
    case "aws configure sso-session": return voie("configuration-sso", "configuration SSO");
    case "kubectl config use-context": return voie("contexte", "changement de contexte");
    case "gh auth login":
      if (a("--with-token")) return voie("jeton", "jeton lu sur l'entrée standard (`--with-token`)");
      if (a("--web", "-w")) return voie("navigateur", "navigateur (`--web`)");
      return voie("interactif", "questions interactives");
    case "gh auth switch": return voie("changement-compte", "changement de compte");
    default: return voie("autre", h.geste);
  }
}

/** Le compte que la commande nomme, « » quand elle n'en nomme aucun ; une valeur de forme de jeton y est masquée. */
function compteDe(h, lus, { avant, env }) {
  const nomme = (nature, v) => (v === null || v === undefined || v === "" ? "" : `${nature} ${propre(v)}`);
  const apres = (k) => lus.positionnels[nbMotsGeste(h.geste) + k] ?? null;
  const val = (...noms) => valeurDe(lus, ...noms);
  switch (h.cli) {
    case "az": return h.geste === "az account set" ? nomme("abonnement", val("--subscription", "-s", "--name", "-n"))
      : (nomme("annuaire", val("--tenant", "-t")) || nomme("utilisateur", val("--username", "-u")));
    case "gcloud": return nomme("compte", val("--account") ?? (h.geste === "gcloud auth login" || h.geste === "gcloud config set account" ? apres(0) : null));
    case "aws": return nomme("profil", val("--profile") ?? valeurLue(avant, env, "AWS_PROFILE") ?? "default");
    case "kubectl": return nomme("contexte", apres(0));
    case "gh": return [nomme("hôte", val("--hostname", "-h") ?? "github.com"), nomme("utilisateur", val("--user", "-u"))].filter(Boolean).join(", ");
    default: return "";
  }
}

/** Les arguments rebâtis : les mots du geste, les positionnels gardés, chaque option avec sa valeur si elle est publique, sinon masquée. */
function argumentsAssainis(h, lus) {
  const t = MEMOIRE_CLI[h.cli] || { publiques: [] };
  const n = nbMotsGeste(h.geste), gardes = POSITIONNELS_GARDES[h.geste] || 0;
  const out = lus.positionnels.slice(0, n).concat(lus.positionnels.slice(n, n + gardes).map(propre), lus.positionnels.slice(n + gardes).map(() => MASQUE));
  for (const o of lus.options) {
    if (o.valeur === null) out.push(o.nom);
    else out.push(o.nom, t.publiques.includes(o.nom) ? propre(o.valeur) : MASQUE);
  }
  return out;
}

/**
 * La tentative que porte une connexion reconnue : CLI, geste, compte, voie, portée, variables de configuration, environnement de
 * la voie, préparatifs, arguments rebâtis et passe-outre. `avant` : le texte de la commande jusqu'à la connexion.
 */
export function tentativeDe(h, { avant = "", env = {} } = {}) {
  const lus = lireArguments(h.cli, h.args || []);
  const cli = CLI[h.cli];
  const configuration = {};
  for (const v of cli.variables) {
    let val = valeurPrefixee(avant, v);
    if (val === null && cli.drapeau && h.drapeau !== null && h.drapeau !== undefined && v === cli.variables[0]) val = h.drapeau;
    if (val === null && env[v] !== undefined && env[v] !== "") val = String(env[v]);
    if (val !== null && val !== "") configuration[v] = propre(val);
  }
  const poste = String(valeurLue(avant, env, MARQUEUR) || "").trim().toLowerCase() === "poste";
  const voie = voieDe(h, lus, { avant, env, configuration });
  return {
    cli: h.cli, geste: h.geste, compte: compteDe(h, lus, { avant, env }), voie: voie.libelle, cle_voie: voie.cle,
    portee: Object.keys(configuration).length ? "projet" : poste ? "poste" : null,
    configuration, environnement: voie.environnement, preparatifs: voie.preparatifs, arguments: argumentsAssainis(h, lus),
    reessai: VRAI.test(String(valeurLue(avant, env, MARQUEUR_REESSAI) || "").trim()),
  };
}

const cite = (v) => (/^[\w@%+=:,./-]+$/.test(String(v)) ? String(v) : `"${String(v).replace(/(["$`])/g, "\\$1")}"`);
/**
 * La commande à rejouer pour une voie consignée, en Bash et en PowerShell. `configuration` : les variables de portée à poser, par
 * défaut celles de la voie consignée ; celles de la tentative quand sa portée est tranchée, car la portée reste le choix de l'utilisateur.
 */
export function commandesDe(l, { configuration = l.configuration || {}, poste = false } = {}) {
  const portee = { ...(poste ? { [MARQUEUR]: "poste" } : {}), ...configuration };
  const vars = { ...portee, ...(l.environnement || {}) };
  const bash = (o) => Object.entries(o).map(([k, v]) => `${k}=${cite(v)} `).join("");
  const ps = (o) => Object.entries(o).map(([k, v]) => `$env:${k} = "${v}"; `).join("");
  const cmd = [l.cli, ...(l.arguments || []).map(cite)].join(" ");
  const prep = l.preparatifs || [];
  return {
    bash: prep.map((p) => `${bash(portee)}${p} && `).join("") + bash(vars) + cmd,
    powershell: ps(vars) + prep.map((p) => `${p}; `).join("") + cmd,
  };
}

const cleVoie = (t) => [t.cli, t.geste, t.compte, t.cle_voie].join("|");
const cleCompte = (t) => [t.cli, t.geste, t.compte].join("|");
/** Pour chaque voie, sa dernière issue décisive et ses échecs de suite ; pour chaque compte, la dernière voie réussie. */
export function etatDesVoies(lignes) {
  const voies = new Map(), echecs = new Map(), reussies = new Map();
  for (const l of lignes) {
    if (!DECISIVES.has(l.issue)) continue;
    voies.set(cleVoie(l), l);   // les lignes s'ajoutent dans l'ordre : la dernière l'emporte
    echecs.set(cleVoie(l), l.issue === "reussie" ? 0 : (echecs.get(cleVoie(l)) || 0) + 1);
  }
  for (const l of voies.values()) {
    if (l.issue !== "reussie") continue;
    const p = reussies.get(cleCompte(l));
    if (!p || String(l.ts) >= String(p.ts)) reussies.set(cleCompte(l), l);
  }
  return { voies, echecs, reussies };
}

const libelleCompte = (c) => c || "compte non précisé";
const quand = (ts) => {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} à ${p(d.getHours())}:${p(d.getMinutes())}`;
};
const rejouer = (reussie, t) => {
  const c = commandesDe(reussie, t.portee ? { configuration: t.configuration, poste: t.portee === "poste" } : {});
  return `Bash \`${c.bash}\` · PowerShell \`${c.powershell}\`.`;
};
const pied = (memoire) => `Mémoire des voies : ${memoire.chemin} (\`node "${HOOK_FICHIER}" --lister --projet "${memoire.racine}"\`).`;
const passeOutre = (quoi) => `${quoi} : préfixe la commande de \`${MARQUEUR_REESSAI}=1\` (PowerShell : \`$env:${MARQUEUR_REESSAI} = "1"; …\`) ; l'issue du nouvel essai s'inscrit à la mémoire et remplace celle-ci.`;

/** Le refus que la mémoire oppose à une tentative dont la portée est tranchée, ou `null`. */
function jugerMemoire(t, memoire) {
  if (t.reessai) return null;
  const { voies, echecs, reussies } = memoire.etat;
  const derniere = voies.get(cleVoie(t));
  const reussie = reussies.get(cleCompte(t)) || null;
  if (derniere && derniere.issue !== "reussie") {
    const n = echecs.get(cleVoie(t)) || 1;
    const refusee = derniere.issue === "refusee";
    return [`VOIE DE CONNEXION DÉJÀ ${refusee ? "REFUSÉE" : "EN ÉCHEC"} (TF-3224) — \`${t.geste}\` par la voie « ${t.voie} » (${libelleCompte(t.compte)}) : `
      + `${refusee ? "refusée" : "échouée"} le ${quand(derniere.ts)}${n > 1 ? `, ${n} fois de suite` : ""}${derniere.motif ? ` — ${derniere.motif}` : ""}. `
      + (refusee ? "La réessayer ne la fera pas passer." : "La rejouer sans changement donnera le même échec."),
    reussie ? `Voie qui a réussi pour ce compte le ${quand(reussie.ts)} : « ${reussie.voie} ». Rejoue-la : ${rejouer(reussie, t)}`
      : "Aucune voie n'a encore réussi pour ce compte : cherches-en une autre (references/INTEGRATIONS-FOURNISSEURS.md, section « Connexion d'un CLI à session globale ») ou demande à l'utilisateur laquelle il admet.",
    passeOutre("Pour passer outre (la règle a changé, l'utilisateur demande un nouvel essai)"), pied(memoire)].join("\n");
  }
  if (reussie && !derniere && reussie.cle_voie !== t.cle_voie) {
    return [`UNE AUTRE VOIE A DÉJÀ RÉUSSI POUR CE COMPTE (TF-3224) — \`${t.geste}\` (${libelleCompte(t.compte)}) : la voie tentée, « ${t.voie} », `
      + `n'est pas celle qui a réussi le ${quand(reussie.ts)}, « ${reussie.voie} ». Reprends d'abord la voie qui a réussi : ${rejouer(reussie, t)}`,
    passeOutre("Pour essayer quand même une autre voie"), pied(memoire)].join("\n");
  }
  return null;
}

/** La ligne que la mémoire ajoute au refus de portée (TF-3044) : la voie qui a réussi pour ce compte, la question restant posée. */
function rappelPortee(t, memoire) {
  const r = memoire.etat.reussies.get(cleCompte(t));
  if (!r) return "";
  const cfg = Object.entries(r.configuration || {}).map(([k, v]) => `${k}=${v}`).join(", ");
  return `\nMémoire des voies (TF-3224) : pour ${libelleCompte(t.compte)}, la voie qui a réussi le ${quand(r.ts)} est « ${r.voie} »`
    + `${r.portee ? `, en portée ${r.portee}${cfg ? ` (${cfg})` : ""}` : ""}. Une fois la portée tranchée par l'utilisateur, reprends cette voie.`;
}

// ---- TF-3239 : le jugement par les mémoires des produits du même client. Leurs fichiers sont une DONNÉE d'un autre dépôt : chaque champ lu est borné et assaini.
const REGLAGE_COURTIER = /^az config set core\.enable_broker_on_windows=\w{1,8}$/;
const court = (v, max) => texteSur(String(v ?? ""), max);
/** Une ligne d'un voisin, assainie : les champs de décision tels quels, les champs affichés ou rejoués bornés, jamais le profil du voisin. */
function ligneVoisine(l, produit) {
  const env = {};
  if (l.environnement && typeof l.environnement === "object")
    for (const [k, v] of Object.entries(l.environnement).slice(0, 8)) if (/^[A-Z][A-Z0-9_]{0,40}$/.test(k) && typeof v === "string" && v.length <= 120 && !formeDeJeton(v)) env[k] = v;
  return {
    cli: String(l.cli), geste: String(l.geste ?? ""), compte: String(l.compte ?? ""), cle_voie: String(l.cle_voie ?? ""), issue: String(l.issue), ts: String(l.ts ?? ""),
    voie: court(l.voie, 160), motif: l.motif ? court(l.motif, 200) : undefined, produit,
    configuration: {}, environnement: env,
    preparatifs: (Array.isArray(l.preparatifs) ? l.preparatifs : []).filter((p) => typeof p === "string" && REGLAGE_COURTIER.test(p)).slice(0, 2),
    arguments: (Array.isArray(l.arguments) ? l.arguments : []).slice(0, 40).filter((a) => typeof a === "string" && a.length <= 120 && !formeDeJeton(a)),
  };
}

/**
 * L'état des voies des produits voisins pour le CLI, le geste et le compte de la tentative `t` (issues décisives seulement) ; `null` sans mémoire voisine.
 * Seules les lignes qui portent le compte sont analysées (`contient`) : le coût suit le compte cherché, pas la taille des mémoires voisines.
 */
function voisinage(racine, env, t) {
  const v = memoiresVoisines(racine, { env, contient: JSON.stringify(t.compte).slice(1, -1) });
  if (!v) return null;
  const lignes = v.memoires.flatMap((m) => m.lignes.filter((l) => DECISIVES.has(l.issue) && l.cli === t.cli && l.geste === t.geste && l.compte === t.compte).map((l) => ({ ...l, produit: m.produit })));
  lignes.sort((a, b) => (String(a.ts) < String(b.ts) ? -1 : String(a.ts) > String(b.ts) ? 1 : 0));   // les mémoires de plusieurs produits se mêlent dans l'ordre du temps : la dernière issue l'emporte
  return { ...v, etat: etatDesVoies(lignes) };
}

const piedVoisins = (v) => `Mémoires des produits du même client lues, en lecture seule : ${v.memoires.map((m) => m.produit).join(", ")}${v.non_lues || v.non_examines ? ` (plafond atteint : ${v.non_lues} mémoire(s) non lue(s), ${v.non_examines} dossier(s) non examiné(s))` : ""}${v.memoires.some((m) => m.coupee) ? " ; le début d'une mémoire trop longue n'est pas lu" : ""}.`;

/**
 * La mémoire des produits du même client, relue quand la mémoire PROPRE ne dit rien de cette voie ni de ce compte : `{ refus }` pour une voie REFUSÉE
 * chez un voisin (un refus est la règle de sécurité du client, elle vaut pour tous ses produits ; un simple échec reste celui de son produit),
 * `{ rappel }` pour une autre voie RÉUSSIE chez un voisin (un avis : la réussite d'un autre produit n'interdit rien), sinon `null`.
 * Un compte que la commande ne nomme pas n'est pas jugé : le compte choisi dans le navigateur n'est pas connu, il peut différer d'un produit à l'autre.
 */
function jugerVoisins(t, memoire, lireVoisins) {
  if (t.reessai || !t.compte) return null;
  const propre = memoire?.etat;
  if (propre && (propre.voies.has(cleVoie(t)) || propre.reussies.has(cleCompte(t)))) return null;
  const vois = lireVoisins(t);
  if (!vois) return null;
  const { voies, reussies } = vois.etat;
  // Seules les deux lignes qui parlent sont assainies (bornées, sans profil du voisin) : ce sont elles qui s'affichent et dont la commande se rejoue.
  const assaini = (l) => (l ? ligneVoisine(l, l.produit) : null);
  const derniere = assaini(voies.get(cleVoie(t)));
  const reussie = assaini(reussies.get(cleCompte(t)));
  if (derniere && derniere.issue === "refusee") {
    return { refus: [`VOIE DE CONNEXION DÉJÀ REFUSÉE CHEZ UN PRODUIT DU MÊME CLIENT (TF-3239) — \`${t.geste}\` par la voie « ${t.voie} » (${libelleCompte(t.compte)}) : `
      + `refusée chez ${derniere.produit} le ${quand(derniere.ts)}${derniere.motif ? ` — ${derniere.motif}` : ""}. `
      + "Ce refus est celui de la règle de sécurité du client : il vaut pour tous ses produits, la réessayer ici ne la fera pas passer.",
    reussie ? `Voie qui a réussi pour ce compte chez ${reussie.produit} le ${quand(reussie.ts)} : « ${reussie.voie} ». Rejoue-la : ${rejouer(reussie, t)}`
      : "Aucune voie n'a encore réussi pour ce compte chez les produits de ce client : cherches-en une autre (references/INTEGRATIONS-FOURNISSEURS.md, section « Connexion d'un CLI à session globale ») ou demande à l'utilisateur laquelle il admet.",
    passeOutre("Pour passer outre (la règle du client a changé, l'utilisateur demande un nouvel essai)"), piedVoisins(vois)].join("\n") };
  }
  if (reussie && reussie.cle_voie !== t.cle_voie && !(derniere && derniere.issue === "reussie")) {
    return { rappel: `RAPPEL (TF-3239) — chez ${reussie.produit}, du même client, \`${t.geste}\` pour ${libelleCompte(t.compte)} a réussi le ${quand(reussie.ts)} par la voie « ${reussie.voie} » ; `
      + `ici tu tentes « ${t.voie} ». Si elle convient, reprends d'abord celle-là : ${rejouer(reussie, t)} ${piedVoisins(vois)}` };
  }
  return null;
}

/** Le dossier où le harnais écrit la sortie des tâches d'arrière-plan (`<dossier>/<session>/tasks/<tâche>.output`), non documenté. */
const dossierTaches = (env) => env?.FORGE_TACHES_HARNAIS || join(tmpdir(), "claude");

/** Les 64 derniers Kio d'un fichier. */
function finDeFichier(f, max = 65536) {
  const fd = openSync(f, "r");
  try {
    const taille = fstatSync(fd).size, n = Math.min(taille, max);
    const b = Buffer.alloc(n);
    readSync(fd, b, 0, n, taille - n);
    return b.toString("utf8");
  } finally { closeSync(fd); }
}

function signatureRefus(texte) {
  for (const [re, libelle] of SIGNATURES_REFUS) {
    const m = re.exec(String(texte || ""));
    if (m) return { libelle, code: /^AADSTS/i.test(m[0]) ? m[0].toUpperCase() : null };
  }
  return null;
}

/** Un extrait d'erreur sûr : la ligne qui dit l'erreur, sans adresse web ni jeton ; aucune ligne qui parle de mot de passe ou de jeton. */
export function extraitErreur(texte) {
  const lignes = String(texte || "").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !/^Exit code \d+$/.test(l));
  const l = lignes.find((x) => /AADSTS\d+|error|erreur|denied|refus|failed|échec|blocked|bloqu|impossible|unauthori|expired|expiré/i.test(x)) || lignes[0];
  // TF-3261 : `\bclé\b` ne matchait jamais (« é » n'est pas un caractère de mot pour \b) ; frontière Unicode à la place.
  if (!l || /pass(?:word|wd)?\b|mot de passe|secret|token|jeton|credential|cookie|\bkey\b|(?<![\wà-ÿ])clé(?![\wà-ÿ])|bearer/i.test(l)) return null;
  return texteSur(l, 160);
}

/** Le motif d'un refus ou d'un échec : signature reconnue, codes AADSTS, code de sortie et extrait d'erreur sûr. */
function motifDeSortie({ texte, code, signature }) {
  const parts = [];
  const codes = [...new Set((String(texte || "").match(/\bAADSTS\d+\b/gi) || []).map((c) => c.toUpperCase()))].slice(0, 3);
  if (signature) parts.push(signature.libelle);
  if (codes.length) parts.push(codes.join(", "));
  if (code) parts.push(`exit ${code}`);
  const extrait = extraitErreur(texte);
  if (extrait) parts.push(`« ${extrait} »`);
  return parts.join(" · ") || "sans motif lisible";
}

/** L'issue que dit la sortie d'une tâche : un signe de réussite d'abord (az liste aussi les annuaires qui ont refusé), puis un refus. */
function issueDeSortieTache(cli, texte) {
  if (SIGNES_REUSSITE[cli]?.test(texte)) return { issue: "reussie" };
  const signature = signatureRefus(texte);
  return signature ? { issue: "refusee", motif: motifDeSortie({ texte, signature, code: null }) } : null;
}

/** Résout les tentatives d'arrière-plan sans issue par la sortie que le harnais en écrit ; rend les lignes ajoutées. */
function resoudreEnAttente(chemin, lignes, { taches, maintenant }) {
  const sur = (x) => /^[\w-]{1,80}$/.test(String(x || ""));
  const closes = new Set(lignes.filter((l) => l.tache && l.issue !== "en_cours").map((l) => l.tache));
  const ouvertes = lignes.filter((l) => l.issue === "en_cours" && sur(l.tache) && sur(l.session) && !closes.has(l.tache)
    && maintenant.getTime() - Date.parse(l.ts) < ATTENTE_MAX_MS);
  if (!ouvertes.length || !taches) return [];
  let dossiers = [];
  try { dossiers = readdirSync(taches); } catch { return []; }
  const ajouts = [];
  for (const l of ouvertes) {
    if (closes.has(l.tache)) continue;
    const sortie = dossiers.map((d) => join(taches, d, l.session, "tasks", `${l.tache}.output`)).find((f) => existsSync(f));
    if (!sortie) continue;
    let r = null;
    try { r = issueDeSortieTache(l.cli, finDeFichier(sortie)); } catch { /* sortie illisible : la tentative reste en cours */ }
    if (!r) continue;
    const { motif: _ancien, ...reste } = l;
    const ligne = { ...reste, ts: maintenant.toISOString(), issue: r.issue, ...(r.motif ? { motif: r.motif } : {}), source: "sortie de la tâche" };
    ajouterMemoire(chemin, ligne);
    ajouts.push(ligne);
    closes.add(l.tache);
  }
  return ajouts;
}

/** La mémoire du projet pour un jugement : ses lignes (tâches d'arrière-plan résolues d'abord) et son état ; `null` si elle est vide. */
function ouvrirMemoire(racine, { env, taches, maintenant }) {
  const chemin = cheminMemoire(racine);
  if (!chemin || !existsSync(chemin)) return null;
  let lignes = lireMemoire(chemin);
  try { lignes = lignes.concat(resoudreEnAttente(chemin, lignes, { taches: taches ?? dossierTaches(env), maintenant })); } catch { /* une résolution impossible ne bloque rien */ }
  if (!lignes.length) return null;
  return { chemin, racine: racinePrincipale(resolve(racine)), lignes, etat: etatDesVoies(lignes) };
}

/** L'issue que l'outil rapporte : `{ issue, texte, code, signature, tache }`. */
function resultatOutil(entree) {
  const rep = entree.tool_response;
  if (entree.hook_event_name === "PostToolUseFailure" || typeof rep === "string") {
    if (entree.is_interrupt === true) return { issue: "interrompue" };
    const texte = String(entree.hook_event_name === "PostToolUseFailure" ? (entree.error ?? rep ?? "") : rep);
    const code = (/^Exit code (\d+)/m.exec(texte) || [])[1] ?? null;
    const signature = signatureRefus(texte);
    if (signature) return { issue: "refusee", texte, code, signature };
    if (/Command timed out|interrupted by user|\binterrompu/i.test(texte)) return { issue: "interrompue" };
    return { issue: "echouee", texte, code, signature: null };
  }
  if (rep && typeof rep === "object") {
    if (rep.backgroundTaskId) return { issue: "en_cours", tache: String(rep.backgroundTaskId) };
    if (rep.interrupted === true) return { issue: "interrompue" };
  }
  return { issue: "reussie" };
}

/**
 * L'issue de l'outil est celle de la connexion du segment `k` seulement si la connexion est la dernière commande jouée : rien
 * après elle, ou, quand l'outil a réussi, seulement des `&&` (chaque maillon a donc réussi). `az login; echo fini`,
 * `az login | tee x` et `az login || true` ne disent rien de la connexion.
 */
function attribuable(segs, k, issue) {
  let dernier = segs.length - 1;
  while (dernier > k && !segs[dernier].texte.trim()) dernier--;
  if (dernier === k) return true;
  if (issue !== "reussie") return false;
  for (let j = k; j < dernier; j++) if (segs[j].sep !== "&&") return false;
  return true;
}

/** L'avis que la session reçoit après l'outil : ce qui est consigné, et ce qu'il faut faire ensuite. */
function avisEcriture(l, etat, { chemin, racine }) {
  const qui = `${l.geste} · ${libelleCompte(l.compte)} · ${l.voie}`;
  const consigne = (quoi) => `\`node "${HOOK_FICHIER}" --consigner refusee ${quoi} --motif "<ce que l'utilisateur a vu>" --projet "${racine}"\``;
  if (l.issue === "reussie") return `TF-3224 — voie réussie consignée à la mémoire des voies (${chemin}) : ${qui}. Les prochaines connexions de ce compte la reprendront d'abord.`;
  if (l.issue === "refusee" || l.issue === "echouee") {
    const r = etat.reussies.get(cleCompte(l));
    return `TF-3224 — voie ${l.issue === "refusee" ? "refusée" : "en échec"} consignée à la mémoire des voies : ${qui} (${l.motif}). Ne la réessaie pas : `
      + (r ? `la voie qui a réussi pour ce compte le ${quand(r.ts)} est « ${r.voie} » : ${rejouer(r, l)}`
        : "aucune voie n'a encore réussi pour ce compte ; cherches-en une autre (references/INTEGRATIONS-FOURNISSEURS.md) ou demande à l'utilisateur laquelle il admet.")
      + ` Un nouvel essai de la même voie demande \`${MARQUEUR_REESSAI}=1\` en préfixe.`;
  }
  if (l.issue === "en_cours") return `TF-3224 — connexion lancée en arrière-plan (tâche ${l.tache}) : son issue sera lue dans la sortie de la tâche à la prochaine commande \`${l.cli}\`. `
    + `Si la sortie ne la dit pas (refus vu dans le navigateur, tâche arrêtée), consigne-la : ${consigne(`--tache ${l.tache}`)}, ou \`reussie\` à la place de \`refusee\`.`;
  if (l.issue === "interrompue") return `TF-3224 — connexion interrompue : elle n'est pas consignée comme un refus. Si l'utilisateur a vu un refus (dans le navigateur, par exemple), `
    + `consigne-le : ${consigne(`--commande "<la commande lancée>"`)}.`;
  return null;
}

/** PostToolUse et PostToolUseFailure : l'issue de chaque connexion observée s'inscrit à la mémoire du projet. */
export function consigner(entree, { env = process.env, racine, taches, maintenant = new Date() } = {}) {
  const chemin = cheminMemoire(racine);
  if (!chemin) return { decision: "laisse" };
  const avis = [];
  let lignes = lireMemoire(chemin);
  try {
    const resolues = resoudreEnAttente(chemin, lignes, { taches: taches ?? dossierTaches(env), maintenant });
    lignes = lignes.concat(resolues);
    for (const l of resolues) avis.push(`TF-3224 — la connexion lancée en arrière-plan (tâche ${l.tache}) est consignée ${l.issue === "reussie" ? "réussie" : "refusée"} d'après sa sortie : ${l.geste} · ${libelleCompte(l.compte)} · ${l.voie}${l.motif ? ` (${l.motif})` : ""}.`);
  } catch { /* une résolution impossible n'empêche pas de consigner */ }
  const nu = sansTextesCites(entree.tool_input.command);
  const segs = segmenter(nu);
  const resultat = resultatOutil(entree);
  const racineP = racinePrincipale(resolve(racine));
  for (let k = 0; k < segs.length; k++) {
    const seg = segs[k];
    for (const h of analyserSegment(seg.texte)) {
      const imbrique = h.interne !== undefined;
      // Une connexion au milieu d'un script imbriqué ne reçoit pas l'issue du script entier.
      if (imbrique && segmenter(h.interne).filter((s) => s.texte.trim()).length > 1) continue;
      if (resultat.issue !== "en_cours" && !attribuable(segs, k, resultat.issue)) continue;
      const avant = imbrique ? `${nu.slice(0, seg.debut + seg.texte.length)} ; ${h.interne.slice(0, h.fin)}` : nu.slice(0, seg.debut + seg.texte.length);
      const ligne = { schema: SCHEMA_MEMOIRE, ts: maintenant.toISOString(), ...tentativeDe(h, { avant, env }), issue: resultat.issue };
      if (resultat.issue === "refusee" || resultat.issue === "echouee") ligne.motif = motifDeSortie(resultat);
      if (resultat.tache) ligne.tache = resultat.tache;
      ligne.session = entree.session_id || null;
      ligne.outil = entree.tool_name;
      ligne.source = entree.hook_event_name;
      ajouterMemoire(chemin, ligne);
      lignes.push(ligne);
      const a = avisEcriture(ligne, etatDesVoies(lignes), { chemin, racine: racineP });
      if (a) avis.push(a);
    }
  }
  return avis.length ? { decision: "laisse", avis: avis.join("\n") } : { decision: "laisse" };
}

/** `--consigner` et `--lister` : la session consigne une issue que le hook n'a pas vue, ou lit l'état des voies du projet. */
export function principalMemoire(argv, { env = process.env, sortie = (t) => process.stdout.write(t + "\n"), erreur = (t) => process.stderr.write(t + "\n"), maintenant = new Date() } = {}) {
  const val = (o) => { const i = argv.indexOf(o); return i >= 0 && i + 1 < argv.length ? argv[i + 1] : null; };
  const usage = "usage : --consigner reussie|refusee|echouee (--tache <id> | --commande \"<commande>\") [--motif \"<texte>\"] [--projet <dossier>] · --lister [--projet <dossier>]";
  const racine = val("--projet") ? resolve(val("--projet")) : racineDuProjet(process.cwd(), env);
  const chemin = cheminMemoire(racine);
  if (!chemin) { erreur(`mémoire des voies indisponible : ni forge/ ni .claude/ sous ${racinePrincipale(racine)} (le hook ne crée jamais ce dossier)`); return 1; }
  const lignes = lireMemoire(chemin);
  if (argv.includes("--lister")) {
    const { voies } = etatDesVoies(lignes);
    const closes = new Set(lignes.filter((l) => l.tache && l.issue !== "en_cours").map((l) => l.tache));
    const attente = lignes.filter((l) => l.issue === "en_cours" && l.tache && !closes.has(l.tache));
    sortie(`Mémoire des voies : ${chemin} — ${voies.size} voie(s) jugée(s), ${attente.length} tentative(s) d'arrière-plan sans issue.`);
    for (const l of [...voies.values()].sort((a, b) => String(a.ts).localeCompare(String(b.ts))))
      sortie(`- ${l.geste} · ${libelleCompte(l.compte)} · ${l.voie} : ${l.issue} le ${quand(l.ts)}${l.motif ? ` (${l.motif})` : ""}`);
    for (const l of attente) sortie(`- ${l.geste} · ${libelleCompte(l.compte)} · ${l.voie} : en cours depuis le ${quand(l.ts)} (tâche ${l.tache})`);
    return 0;
  }
  const issue = val("--consigner");
  if (!DECISIVES.has(issue)) { erreur(usage); return 2; }
  let base = null;
  if (val("--tache")) {
    base = [...lignes].reverse().find((l) => l.tache === val("--tache")) || null;
    if (!base) { erreur(`tâche ${val("--tache")} absente de la mémoire ${chemin}`); return 1; }
  } else if (val("--commande")) {
    const nu = sansTextesCites(val("--commande"));
    for (const seg of segmenter(nu)) {
      const [h] = analyserSegment(seg.texte);
      if (h) { base = tentativeDe(h, { avant: nu.slice(0, seg.debut + seg.texte.length), env }); break; }
    }
    if (!base) { erreur("la commande ne porte aucune connexion jugée (az login, gcloud auth login, aws sso login, gh auth login…)"); return 1; }
  } else { erreur(usage); return 2; }
  const { schema: _s, ts: _t, issue: _i, motif: _m, source: _o, ...reste } = base;
  const ligne = { schema: SCHEMA_MEMOIRE, ts: maintenant.toISOString(), ...reste, issue, ...(val("--motif") ? { motif: texteSur(val("--motif")) } : {}), source: "consigné par la session" };
  ajouterMemoire(chemin, ligne);
  sortie(`Consigné à ${chemin} : ${ligne.geste} · ${libelleCompte(ligne.compte)} · ${ligne.voie} → ${issue}${ligne.motif ? ` (${ligne.motif})` : ""}.`);
  return 0;
}

// Le point d'entrée se compare sans la casse : une session qui tape `c:\dev\…` pour `C:\dev\…` lance bien `--consigner`.
if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === HOOK_FICHIER.toLowerCase()) {
  const argv = process.argv.slice(2);
  if (argv.includes("--consigner") || argv.includes("--lister")) {
    let code = 1;
    try { code = principalMemoire(argv); } catch (e) { process.stderr.write(`[hook-connexion-cli] ${e.message}\n`); }
    process.exit(code);
  }
  let brut = "";
  try { brut = readFileSync(0, "utf8"); } catch { /* pas de stdin */ }
  let entree = {};
  try { entree = JSON.parse(brut || "{}"); } catch { /* entrée illisible : pas un appel d'outil */ }
  let v = { decision: "laisse" };
  // TF-3239 : les aides du dossier client ne se chargent que devant une commande qui nomme un CLI, avant son jugement (pas pour consigner une issue).
  const cmd = entree?.tool_input?.command;
  if (OUTILS.has(entree?.tool_name) && typeof cmd === "string" && /\b(az|gcloud|aws|kubectl|gh)\b/i.test(cmd)
    && entree.hook_event_name !== "PostToolUse" && entree.hook_event_name !== "PostToolUseFailure") {
    try { await chargerAidesClient(); } catch { /* sans elles, pas de voisins : le reste du jugement tient */ }
  }
  try { v = juger(entree); } catch { /* une panne du juge ne bloque jamais un outil */ }
  if (v.decision === "refuse") { process.stderr.write(v.motif + "\n"); process.exit(2); }
  if (v.avis) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: entree?.hook_event_name || "PreToolUse", additionalContext: v.avis } }) + "\n");
  process.exit(0);
}
