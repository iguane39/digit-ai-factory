#!/usr/bin/env node
/**
 * env-session.mjs — LIRE L'ENVIRONNEMENT D'UNE SESSION SANS EN AFFICHER UN JETON (TF-2721, 22/11/2026).
 *
 * LE FAIT, le 15/11/2026 : un agent `constructeur` a affiché `CLAUDE_CODE_MESSAGING_TOKEN` dans sa transcription par un relevé non filtré de
 * l'environnement (`env`, `printenv`, `Get-ChildItem env:`). Il ne l'a écrit nulle part ailleurs, mais tout ce qu'un outil affiche entre dans la
 * transcription locale, lisible en clair. `oracles\hook-gardes-commande.mjs` refuse ces relevés ; ce script est la voie qu'il propose à la place,
 * comme `scripts\env-masque.mjs` l'est pour un fichier `.env`.
 *
 * Usage :
 *   node scripts\env-session.mjs                  chaque variable, NOM=valeur ; la valeur d'une variable de jeton est remplacée par ******** (jamais sa longueur)
 *   node scripts\env-session.mjs --noms           la liste des seuls noms, une par ligne
 *   node scripts\env-session.mjs --var NOM        la valeur d'UNE variable, sauf si c'est un jeton (alors ********)
 *   node scripts\env-session.mjs --presente NOM   « oui » ou « non », exit 0 ou 1 : la présence d'une variable, jamais sa valeur
 *   node scripts\env-session.mjs --filtre <motif> seules les variables dont le NOM contient le motif (insensible à la casse), valeurs masquées de même
 *
 * Ce qui est masqué : une variable dont le NOM évoque un secret (TOKEN, SECRET, PASSWORD, KEY, CREDENTIAL, AUTH, COOKIE, BEARER, SESSION_ACCESS, DATABASE_URL, CONNECTION_STRING, DSN, SAS, `_PWD`…), ou dont la
 * VALEUR a la forme d'un jeton (préfixes `ghp_`, `github_pat_`, `sk-`, `xox…-`, `AKIA…`, `eyJ…`, ou 32 caractères et plus sans espace ni séparateur de chemin), ou porte un
 * secret (`://utilisateur:mdp@`, `AccountKey=`, `sig=`, `password=`, `pwd=`, C-04 du 16/12/2026).
 * Le masquage se trompe du côté sûr : une valeur longue d'apparence anodine peut être masquée à tort, jamais l'inverse. Jamais une valeur masquée sur la
 * sortie standard ni sur la sortie d'erreur. NON JUGÉ : une valeur secrète courte portée par une variable au nom banal (`X=abc123`).
 *   node scripts\env-session.mjs --executer NOM[,NOM…] [--depuis <fichier>] [--coque] -- <commande> [arguments…]
 *                                                 (TF-3099) la valeur de la ou des variables NOMMÉES, lue par ce script dans un fichier d'environnement
 *                                                 (`.env` du dossier courant par défaut), va à ce seul processus ; sa sortie standard et d'erreur la rendent masquée
 *
 * `--executer` est la voie permise de RP-235 (06/12/2026) : un jeton rangé dans un `.env` (jeton de compte Railway) doit atteindre un sous-processus sans que la
 * session le lise ni l'affiche, et `oracles\hook-fichiers-env.mjs` refuse toute commande qui lit le fichier. La commande ne nomme aucun `.env` ; seules les variables
 * nommées passent, jamais le reste du fichier ; toute valeur passée de 4 caractères et plus est masquée dans la sortie, quel que soit le nom de la variable (celle qu'on
 * nomme est celle qu'on veut cacher). Le geste est celui de `scripts\avec-env.mjs`, à l'appel plus court (variables nommées, fichier par défaut) ; mêmes limites dites
 * (valeur transformée par le processus, écrite ailleurs que sur sa sortie). `--coque` : nécessaire pour un `.cmd` sous Windows (`railway` installé par npm est un `railway.cmd`).
 *
 * Exit : 0 rendu · 1 `--presente` sur une variable absente ; avec `--executer`, nom absent ou vide, fichier illisible, commande non lançable · 2 usage ;
 * avec `--executer`, le code de sortie du processus.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

export const MASQUE = "********";
const NOM_SECRET = /TOKEN|SECRET|PASSW(?:OR)?D|PASSWD|API[_-]?KEY|ACCESS[_-]?KEY|PRIVATE[_-]?KEY|CREDENTIAL|AUTH(?!OR)|COOKIE|BEARER|SIGNATURE|SESSION_ACCESS|(?:^|_)PAT$|(?:^|_)KEY$|CERT_?KEY|CONNECTION_?STRING|DATABASE_URL|(?:^|_)DSN(?:_|$)|(?:^|_)SAS(?:_|$)|_PWD(?:_|$)/i;
// C-04 (œil critique du 16/12/2026) : une valeur qui PORTE un secret sous un nom banal — `://utilisateur:mdp@hôte`, `AccountKey=`, `sig=` (URL à signature d'accès), `password=`, `pwd=`.
const VALEUR_SECRETE = /:\/\/[^\s\/:@]+:[^\s\/@]+@|AccountKey=|(?:^|[?&;\s])(?:sig|password|pwd)=/i;
const VALEUR_JETON = /^(?:gh[pousr]_|github_pat_|sk-|sk_|xox[abprs]-|AKIA[0-9A-Z]{8}|eyJ[\w-]{8,}\.)/;
const VALEUR_LONGUE_OPAQUE = /^[A-Za-z0-9+=_\-.~]{32,}$/;

/** Le NOM d'une variable évoque-t-il un secret ? */
export const nomSecret = (nom) => NOM_SECRET.test(String(nom));
/** La VALEUR a-t-elle la forme d'un jeton ? (une valeur qui contient un séparateur de chemin n'en est pas une) */
export const valeurJeton = (valeur) => { const v = String(valeur ?? ""); return VALEUR_JETON.test(v) || (VALEUR_LONGUE_OPAQUE.test(v) && !/[\\/:]/.test(v)); };
/** Faut-il masquer la valeur de cette variable ? */
export const aMasquer = (nom, valeur) => nomSecret(nom) || valeurJeton(valeur) || VALEUR_SECRETE.test(String(valeur ?? ""));
/** La valeur à afficher : masquée ou telle quelle. Une valeur vide reste vide (savoir qu'une variable est vide n'est pas un secret). */
export const valeurAffichable = (nom, valeur) => (valeur === "" || valeur === undefined ? "" : aMasquer(nom, valeur) ? MASQUE : valeur);

/** Les lignes du relevé : { lignes, total }. Pur : l'environnement est un argument. */
export function releve(env, { filtre = null, noms = false } = {}) {
  const f = filtre ? String(filtre).toLowerCase() : null;
  const cles = Object.keys(env).filter((k) => !f || k.toLowerCase().includes(f)).sort((a, b) => a.localeCompare(b));
  return { lignes: cles.map((k) => (noms ? k : `${k}=${valeurAffichable(k, env[k])}`)), total: cles.length };
}

export function principal(argv, env = process.env, sortie = (t) => process.stdout.write(t + "\n"), erreur = (t) => process.stderr.write(t + "\n")) {
  const i = (opt) => argv.indexOf(opt);
  const valeur = (opt) => { const k = i(opt); const v = k >= 0 ? argv[k + 1] : undefined; return v === undefined || v.startsWith("--") ? null : v; };
  for (const opt of ["--var", "--presente", "--filtre"]) if (i(opt) >= 0 && valeur(opt) === null) { erreur(`${opt} attend une valeur`); return 2; }
  const inconnues = argv.filter((a) => a.startsWith("--") && !["--noms", "--var", "--presente", "--filtre"].includes(a));
  if (inconnues.length) { erreur(`option inconnue : ${inconnues[0]} — usage : node scripts\\env-session.mjs [--noms | --var NOM | --presente NOM | --filtre <motif>]`); return 2; }
  if (i("--presente") >= 0) {
    const nom = valeur("--presente");
    const presente = Object.prototype.hasOwnProperty.call(env, nom) && env[nom] !== "";
    sortie(presente ? "oui" : "non");
    return presente ? 0 : 1;
  }
  if (i("--var") >= 0) {
    const nom = valeur("--var");
    if (!Object.prototype.hasOwnProperty.call(env, nom)) { sortie(`${nom} : absente`); return 0; }
    sortie(`${nom}=${valeurAffichable(nom, env[nom])}`);
    return 0;
  }
  const r = releve(env, { filtre: valeur("--filtre"), noms: i("--noms") >= 0 });
  for (const l of r.lignes) sortie(l);
  return 0;
}

const USAGE_EXECUTER = "node scripts\\env-session.mjs --executer NOM[,NOM…] [--depuis <fichier>] [--coque] -- <commande> [arguments…]";

/**
 * `--executer` (TF-3099) : lit les variables nommées dans un fichier d'environnement, les met dans l'environnement du seul processus lancé et masque leur valeur
 * dans sa sortie. Le module de lancement (`avec-env.mjs`) se charge à l'appel : le relevé ordinaire, que le hook des gardes de commande importe, ne le paie pas.
 */
export async function executer(argv, erreur = (t) => process.stderr.write(t + "\n")) {
  const iSep = argv.indexOf("--");
  const avant = iSep >= 0 ? argv.slice(0, iSep) : argv;
  const commande = iSep >= 0 ? argv.slice(iSep + 1) : [];
  const usage = (m) => { erreur(`env-session : ${m}\nusage : ${USAGE_EXECUTER}`); return 2; };
  const valeur = (opt) => { const k = avant.indexOf(opt); const v = k >= 0 ? avant[k + 1] : undefined; return v === undefined || v.startsWith("--") ? null : v; };
  const inconnue = avant.find((a) => a.startsWith("--") && !["--executer", "--depuis", "--coque"].includes(a));
  if (inconnue) return usage(`option inconnue « ${inconnue.slice(0, 40)} »`);
  const noms = (valeur("--executer") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!noms.length) return usage("--executer demande au moins un nom de variable");
  if (avant.includes("--depuis") && valeur("--depuis") === null) return usage("--depuis demande un fichier");
  if (!commande.length) return usage("aucune commande après `--`");
  const fichier = valeur("--depuis") ?? ".env";
  let contenu;
  try { contenu = readFileSync(fichier, "utf8"); } catch { erreur(`env-session : fichier illisible : ${fichier}`); return 1; }
  const avec = await import("./avec-env.mjs");
  const r = avec.variablesDuFichier(contenu, noms);
  if (r.absentes.length) { erreur(`env-session : variable(s) absente(s) ou vide(s) dans ${fichier} : ${r.absentes.join(", ")}`); return 1; }
  const aCacher = [...r.variables.values()].filter((v) => v.length >= 4);
  erreur(`env-session : ${r.variables.size} variable(s) dans l'environnement du seul processus lancé (${[...r.variables.keys()].join(", ")}) ; ${aCacher.length} valeur(s) masquée(s) dans sa sortie`);
  const l = await avec.lancer(commande[0], commande.slice(1), r.variables, aCacher, { coque: avant.includes("--coque") });
  if (l.erreur) erreur(`env-session : commande non lançable (${l.erreur})`);
  return l.code;
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === resolve(fileURLToPath(import.meta.url)).toLowerCase()) {
  const argv = process.argv.slice(2);
  const iSep = argv.indexOf("--");
  process.exit((iSep >= 0 ? argv.slice(0, iSep) : argv).includes("--executer") ? await executer(argv) : principal(argv));
}
