#!/usr/bin/env node
/**
 * rejouer-preuves-forges.mjs — REJOUER LA PREUVE PROPRE DE CHAQUE FORGE SUR SON COMMIT PUBLIÉ, ET AJOUTER UN VERDICT DATÉ PAR FORGE
 * AU JOURNAL DU POSTE (TF-3339, ACT-08 du diagnostic « SWOT Actions de la Factory », 23/12/2026).
 *
 * LE FAIT. Le 23/12/2026, 12 forges sur 13 n'avaient aucune preuve exécutée de moins de 7 jours (diagnostic 20261223a, section 5, M-43),
 * et la porte de version stable ne rejoue que la recette du pilot (M-45) : une forge pouvait casser et entrer dans une version sans que
 * personne le voie.
 *
 * CE QUE FAIT LE SCRIPT. Il lit `references/PREUVES-FORGES.json` (la preuve propre de chaque forge, datée et sourcée), monte d'abord le
 * parc ENTIER (le pilot et les 13 forges, jouées ou non) en clones jetables partagés du dépôt local de chaque dépôt, chacun au commit
 * publié (`main` récupéré depuis son dépôt distant dans le clone, jamais l'arbre de travail), puis, forge par forge et l'une après
 * l'autre, joue les étapes de la preuve, chacune bornée par son délai, et ajoute une ligne au journal
 * `todo/observabilite/preuves-forges-<poste>.jsonl`. Le journal ne se réécrit jamais : on y ajoute. Le script n'écrit rien dans le
 * dépôt local d'une forge : ni son arbre, ni son `.git` (le `fetch` se fait dans le clone). `FORGE_ROOT` désigne ce montage, comme
 * `scripts/publier-version-stable.mjs` monte son candidat : une forge qui lit une forge sœur la trouve au commit publié.
 * LE MOTIF d'un FAIL est le premier cas rouge de la sortie entière (`CAS_ROUGE` : une ligne qui commence par une étiquette d'échec) ;
 * sans cas rouge reconnu, il le dit et garde la dernière ligne.
 *
 * LES 4 VERDICTS. `PASS` : toutes les étapes rendent 0. `FAIL` : une étape rend un autre code. `PREREQUIS_ABSENT` : une commande de
 * `prerequis` manque au PATH, le dépôt manque au parc, ou une étape rend un code que la forge réserve à un préalable manquant
 * (`codes_prerequis_absent`) ; le prérequis est nommé. `DELAI` : une étape dépasse son `delai_s` ; elle est arrêtée avec ses
 * descendants par son PID, et l'arrêt se vérifie par la liste des processus (`scripts/processus-par-pid.mjs`). La première étape qui ne
 * rend pas PASS décide, et les suivantes ne se jouent pas.
 *
 * APPELS PAYANTS. Chaque étape se joue avec l'environnement de la session moins toute variable que `scripts/env-session.mjs` masquerait
 * (nom ou valeur de jeton, de clé, de mot de passe) : une recette qui appellerait un fournisseur payant n'en trouve pas la clé.
 *
 * Usage :
 *   node scripts/rejouer-preuves-forges.mjs [--forge <nom>]… [--reprendre <instant ISO>] [--json]
 *        joue les preuves (toutes, ou celles nommées, dans l'ordre donné) ; `--reprendre` saute une forge que le journal du poste juge
 *        déjà depuis cet instant (la reprise d'un relevé interrompu) ;
 *   node scripts/rejouer-preuves-forges.mjs --etat [--json]
 *        ne joue rien : l'âge du dernier verdict et du dernier PASS de chaque forge, sur les journaux de tous les postes, et le compte
 *        « N forges sur 13 à preuve de moins de 7 jours » (dernier verdict PASS et daté de moins de 7 jours) ;
 *   node scripts/rejouer-preuves-forges.mjs --verifier-referentiel [--json]
 *        juge le référentiel (schéma, dates, les 13 forges attendues, étapes bornées et sourcées) sans rien jouer.
 *   Options : --racine <parc> (défaut : la racine du poste) · --referentiel <fichier> · --journal <fichier> (relevé) ·
 *   --dossier-journaux <dossier> (état) · --dossier <dossier jetable> (défaut : un dossier neuf du dossier temporaire du système) ·
 *   --garder-clones · --forges-attendues <a,b,…> (défaut : les 13 forges publiques de lib-parc ; la recette la donne pour ses forges fictives).
 * Exit : 0 tout PASS (ou état lu, ou référentiel valide) · 1 au moins un FAIL ou un DELAI · 2 usage, référentiel invalide ·
 *        3 aucun FAIL ni DELAI, mais au moins un PREREQUIS_ABSENT.
 *
 * NON JUGÉ : que la preuve déclarée par une forge couvre tout ce qu'elle livre (la ligne `non_couvert` du référentiel le dit forge par
 * forge) ; un échec qu'une recette dit autrement que par une étiquette en début de ligne (le motif garde alors sa dernière ligne) ; un
 * appel payant fait par une recette avec une clé lue dans un fichier, hors de l'environnement ; la cadence hebdomadaire, qui
 * attend la décision sur ACT-17 (`--etat` suffit pour qu'un rappel la lise).
 */
import { spawn, spawnSync } from "node:child_process";
import { closeSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync, rmSync, statSync, writeSync, appendFileSync } from "node:fs";
import { hostname, homedir, tmpdir } from "node:os";
import { delimiter, dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { FORGES, PILOT } from "./lib-parc.mjs";
import { depotsDuParc, racineDuPoste } from "./lib-canal-stable.mjs";
import { arreter } from "./processus-par-pid.mjs";
import { aMasquer } from "./env-session.mjs";
import { instantAvecFuseau } from "./avancement.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
export const PILOT_ICI = resolve(ICI, "..");
export const SCHEMA_REFERENTIEL = "pilot/preuves-forges@1";
export const SCHEMA_LIGNE = "pilot/preuve-forge@1";
export const VERDICTS = ["PASS", "FAIL", "PREREQUIS_ABSENT", "DELAI"];
export const REFERENTIEL = join(PILOT_ICI, "references", "PREUVES-FORGES.json");
export const DOSSIER_JOURNAUX = join(PILOT_ICI, "todo", "observabilite");
export const JOURS_FRAICHEUR = 7;
const JOUR_MS = 86400000;
const ISO_JOUR = /^\d{4}-\d{2}-\d{2}$/;

/** Le nom du poste dans un nom de fichier, normalisé comme `scripts/relever-couts.mjs` : un journal par poste, pour que 2 postes n'écrivent jamais la même ligne. */
export const nomPoste = (nom = hostname()) => String(nom).replace(/[^A-Za-z0-9_-]/g, "-");
export const journalDuPoste = (dossier = DOSSIER_JOURNAUX, poste = nomPoste()) => join(dossier, `preuves-forges-${poste}.jsonl`);
/** Les forges attendues au référentiel : les forges publiques de lib-parc, dans son ordre (la lecture de `depotsDuParc`, pilot retiré). */
export const forgesAttendues = (forges = FORGES) => depotsDuParc(forges).filter((d) => d.nom !== PILOT).map((d) => d.nom);

const dateValide = (s) => ISO_JOUR.test(String(s ?? "")) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
const jourDe = (d) => instantAvecFuseau(d).slice(0, 10);

/** Juge le référentiel ; rend { erreurs, avertissements } (listes de phrases). Une erreur interdit de jouer ; un avertissement se dit. */
export function jugerReferentiel(ref, { attendues = forgesAttendues(), maintenant = new Date() } = {}) {
  const erreurs = [], avertissements = [];
  if (!ref || typeof ref !== "object") return { erreurs: ["référentiel illisible : un objet JSON est attendu"], avertissements };
  if (ref.schema !== SCHEMA_REFERENTIEL) erreurs.push(`schema « ${ref.schema} » : « ${SCHEMA_REFERENTIEL} » attendu`);
  const jour = jourDe(maintenant);
  for (const cle of ["verifie_le", "revue_prevue"]) if (!dateValide(ref[cle])) erreurs.push(`${cle} « ${ref[cle] ?? ""} » n'est pas une date AAAA-MM-JJ`);
  if (dateValide(ref.verifie_le) && ref.verifie_le > jour) erreurs.push(`verifie_le ${ref.verifie_le} est dans le futur (jour : ${jour})`);
  if (dateValide(ref.verifie_le) && dateValide(ref.revue_prevue) && ref.revue_prevue <= ref.verifie_le) erreurs.push(`revue_prevue ${ref.revue_prevue} ne suit pas verifie_le ${ref.verifie_le}`);
  if (dateValide(ref.revue_prevue) && ref.revue_prevue < jour) avertissements.push(`revue dépassée : prévue le ${ref.revue_prevue} ; relire chaque source contre le commit publié de sa forge, puis inscrire verifie_le et une nouvelle revue_prevue`);
  if (!Array.isArray(ref.sources) || !ref.sources.length) erreurs.push("sources : une liste non vide est attendue (loi n° 4 : une donnée volatile est sourcée)");
  const forges = Array.isArray(ref.forges) ? ref.forges : [];
  if (!Array.isArray(ref.forges)) erreurs.push("forges : une liste est attendue");
  const vus = new Set();
  for (const f of forges) {
    const n = f?.nom;
    if (typeof n !== "string" || !n) { erreurs.push("une forge sans nom"); continue; }
    if (vus.has(n)) erreurs.push(`${n} : forge écrite deux fois`);
    vus.add(n);
    if (!attendues.includes(n)) erreurs.push(`${n} : forge hors des ${attendues.length} attendues`);
    if (!Array.isArray(f.prerequis) || f.prerequis.some((p) => typeof p !== "string" || !p.trim())) erreurs.push(`${n} : prerequis doit être une liste de noms de commande`);
    if (!Array.isArray(f.etapes) || !f.etapes.length) { erreurs.push(`${n} : aucune étape`); continue; }
    if (typeof f.non_couvert !== "string" || !f.non_couvert.trim()) erreurs.push(`${n} : non_couvert doit dire ce que la preuve omet, ou « aucune étape omise »`);
    f.etapes.forEach((e, i) => {
      const q = `${n}, étape ${i + 1}`;
      if (!Array.isArray(e?.commande) || !e.commande.length || e.commande.some((x) => typeof x !== "string" || !x)) erreurs.push(`${q} : commande doit être une liste d'arguments non vides`);
      if (!(Number.isFinite(e?.delai_s) && e.delai_s > 0)) erreurs.push(`${q} : delai_s doit être un nombre de secondes positif`);
      const d = e?.dossier ?? ".";
      if (typeof d !== "string" || isAbsolute(d) || /^\.\.([\\/]|$)/.test(d) || /[\\/]\.\.([\\/]|$)/.test(d)) erreurs.push(`${q} : dossier « ${d} » doit rester dans le clone (chemin relatif, sans ..)`);
      const s = e?.source;
      if (!s || typeof s.fichier !== "string" || !s.fichier || !Number.isInteger(s.ligne) || s.ligne < 1 || typeof s.commit !== "string" || !s.commit || typeof s.cite !== "string" || !s.cite.trim()) erreurs.push(`${q} : source doit porter fichier, ligne, commit et cite (ce que la forge écrit elle-même)`);
      if (e?.codes_prerequis_absent !== undefined && (typeof e.codes_prerequis_absent !== "object" || Object.keys(e.codes_prerequis_absent).some((k) => !/^\d+$/.test(k) || k === "0"))) erreurs.push(`${q} : codes_prerequis_absent doit associer un code de sortie non nul à un prérequis nommé`);
    });
  }
  for (const n of attendues) if (!vus.has(n)) erreurs.push(`${n} : forge attendue absente du référentiel`);
  return { erreurs, avertissements };
}

export function lireReferentiel(fichier = REFERENTIEL) {
  try { return JSON.parse(readFileSync(fichier, "utf8").replace(/^\uFEFF/, "")); } catch (e) { return { illisible: `${fichier} : ${e.message}` }; }
}

/** Le chemin d'une commande du PATH, ou null. Sous Windows, seules les extensions de PATHEXT comptent : `npm` sans extension est un script POSIX. */
export function trouverCommande(nom, env = process.env, plateforme = process.platform) {
  if (nom === "node") return process.execPath;
  const estFichier = (p) => { try { return statSync(p).isFile(); } catch { return false; } };
  if (/[\\/]/.test(nom)) return estFichier(nom) ? resolve(nom) : null;
  const exts = plateforme === "win32" ? String(env.PATHEXT || ".COM;.EXE;.BAT;.CMD").split(";").filter(Boolean) : [""];
  const aDejaExt = plateforme === "win32" && exts.some((x) => nom.toLowerCase().endsWith(x.toLowerCase()));
  const chemin = env.PATH ?? env.Path ?? "";
  for (const d of String(chemin).split(delimiter).filter(Boolean)) {
    for (const x of aDejaExt ? ["", ...exts] : exts) {
      const p = join(d, nom + x);
      if (estFichier(p)) return p;
    }
  }
  return null;
}

/** L'environnement d'une étape : celui de la session, moins toute variable qu'`env-session.mjs` masquerait. Rend { env, retirees } (un nombre, jamais un nom ni une valeur). */
export function envDeLaPreuve(base = process.env, ajouts = {}) {
  const env = {};
  let retirees = 0;
  for (const [k, v] of Object.entries(base)) { if (aMasquer(k, v)) retirees++; else env[k] = v; }
  return { env: { ...env, PYTHONUTF8: "1", GIT_TERMINAL_PROMPT: "0", GCM_INTERACTIVE: "never", ...ajouts }, retirees };
}

/** Une ligne de commande à donner à `cmd.exe /d /s /c` : chaque argument qui porte une espace ou un caractère spécial est entre guillemets. */
const lignePourCmd = (args) => args.map((a) => (/^[\w.:\\/=+-]+$/.test(a) ? a : `"${a.replace(/"/g, '""')}"`)).join(" ");

/** Remplace dans un texte les chemins propres au poste (clone, dossier temporaire, dossier personnel) par des repères : le journal est versionné dans un dépôt public. */
export function neutraliser(texte, chemins = []) {
  let t = String(texte ?? "");
  const paires = [...chemins.map((c) => [c.chemin, c.repere]), [tmpdir(), "<temp>"], [homedir(), "<home>"]].filter(([c]) => c);
  for (const [c, r] of paires) for (const forme of new Set([c, c.replace(/\\/g, "/"), c.replace(/\//g, "\\")])) {
    t = t.replace(new RegExp(forme.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), r);
  }
  return t;
}

/**
 * Un cas rouge dans la sortie d'une recette : une ligne qui COMMENCE par une étiquette d'échec (`[FAIL]`, `ECHEC`, `FAILED`, `not ok`,
 * `AssertionError`, une trace Python, une croix). Une ligne `[PASS] … → FAIL` est un cas rouge ATTENDU d'une fixture : elle ne commence
 * pas par l'étiquette et ne compte pas. Reconnaissance par forme : une recette qui dit son échec autrement n'a aucun cas reconnu.
 */
export const CAS_ROUGE = /^\s*(?:\[(?:FAIL|FAILED|ECHEC|\u00c9CHEC|KO|ERROR|ERREUR)\]|(?:FAIL|FAILED|ECHEC|\u00c9CHEC|ERROR|ERREUR)(?:\s|:|$)|[\u2717\u2718\u2716]|not ok\b|AssertionError\b|Traceback \(most recent call last\))/;
const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g;

/** Le premier cas rouge d'un texte (lignes complètes), ou null. */
export const premierCasRouge = (texte) => { for (const l of String(texte ?? "").split(/\r?\n/)) { const n = l.replace(ANSI, ""); if (CAS_ROUGE.test(n)) return n.trim(); } return null; };

/**
 * Joue une étape bornée par son délai. Rend une promesse de { code, duree_s, delai_depasse, arret_verifie, demarree, erreur, fin, rouge }.
 * `fin` : la dernière ligne non vide de la sortie. `rouge` : le PREMIER cas rouge de toute la sortie (pas seulement de sa fin), ou null.
 * La sortie entière s'ajoute au fichier `log` quand il est donné.
 */
export function jouerEtape({ commande, cwd, env, delaiS, log = null, arreterPid = arreter }) {
  return new Promise((rendre) => {
    const t0 = Date.now();
    const [nom, ...args] = commande;
    const chemin = trouverCommande(nom, env);
    if (!chemin) { rendre({ code: null, duree_s: 0, delai_depasse: false, demarree: false, erreur: `commande « ${nom} » absente du PATH`, fin: "" }); return; }
    const parCmd = process.platform === "win32" && /\.(cmd|bat)$/i.test(chemin);
    const [exe, argv, opts] = parCmd
      ? [env.ComSpec || env.COMSPEC || "cmd.exe", ["/d", "/s", "/c", `"${lignePourCmd([chemin, ...args])}"`], { windowsVerbatimArguments: true }]
      : [chemin, args, {}];
    const fd = log ? openSync(log, "a") : null;
    let queue = "", reste = "", rouge = null;
    // Le balayage du premier cas rouge suit le flux entier : `queue` ne garde que la fin, un cas rouge d'il y a 2 Mo y serait perdu.
    const balayer = (s) => {
      if (rouge) return;
      const lignes = (reste + s).split(/\r?\n/);
      reste = lignes.pop().slice(-4096);
      rouge = premierCasRouge(lignes.join("\n"));
      if (rouge) reste = "";
    };
    const garder = (b) => { const s = b.toString("utf8"); queue = (queue + s).slice(-8192); balayer(s); if (fd !== null) writeSync(fd, s); };
    let enfant;
    try { enfant = spawn(exe, argv, { cwd, env, windowsHide: true, stdio: ["ignore", "pipe", "pipe"], ...opts }); } catch (e) {
      if (fd !== null) closeSync(fd);
      rendre({ code: null, duree_s: 0, delai_depasse: false, demarree: false, erreur: `commande « ${nom} » non démarrée : ${e.code || e.message}`, fin: "" }); return;
    }
    let delaiDepasse = false, arretVerifie = null, erreur = null, fini = false, secours = null, drain = null;
    enfant.stdout.on("data", garder);
    enfant.stderr.on("data", garder);
    const finir = (code) => {
      if (fini) return; fini = true;
      clearTimeout(minuteur); clearTimeout(secours); clearTimeout(drain);
      enfant.stdout.destroy(); enfant.stderr.destroy();
      if (fd !== null) closeSync(fd);
      const fin = queue.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).pop() || "";
      balayer("\n"); // la dernière ligne, sans saut de ligne final
      rendre({ code, duree_s: Math.round((Date.now() - t0) / 100) / 10, delai_depasse: delaiDepasse, arret_verifie: arretVerifie, demarree: !erreur, erreur, fin, rouge });
    };
    const minuteur = setTimeout(() => {
      delaiDepasse = true;
      const r = enfant.pid ? arreterPid(enfant.pid, { arbre: true, attenteS: 20 }) : { code: 1, dits: ["PID inconnu"] };
      arretVerifie = r.code === 0;
      if (fd !== null) writeSync(fd, `\n== délai de ${delaiS} s dépassé : ${(r.dits || []).join(" ; ")}\n`);
      // Un arrêt non vérifié ne doit pas suspendre le relevé : la ligne se rend 30 s plus tard, arrêt dit « NON vérifié ».
      secours = setTimeout(() => finir(null), 30000);
    }, delaiS * 1000);
    enfant.on("error", (e) => { erreur = `commande « ${nom} » non démarrée : ${e.code || e.message}`; finir(null); });
    // `exit` décide ; `close` attend la fin des flux, qu'un descendant détaché peut tenir ouverts : 5 s de grâce au plus.
    enfant.on("exit", (code) => { drain = setTimeout(() => finir(code), 5000); enfant.on("close", () => finir(code)); });
  });
}

const git = (argv, cwd) => {
  const r = spawnSync("git", argv, { cwd, encoding: "utf8", windowsHide: true, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GCM_INTERACTIVE: "never" } });
  return { status: r.error ? 127 : r.status ?? 1, out: (r.stdout || "").trim(), err: (r.stderr || "").trim() };
};

/**
 * Monte le clone jetable d'un dépôt au commit publié : clone partagé SANS extraction du dépôt local (lecture seule de son `.git`), `fetch`
 * de `main` depuis son dépôt distant DANS le clone, puis extraction. Rend { ok, clone, commit, fetch, motif }.
 * `fetch` : « ok », ou « refusé : … » quand le distant ne répond pas (le commit est alors l'`origin/main` déjà connu du dépôt local).
 */
export function monterClone(source, clone) {
  if (!existsSync(join(source, ".git"))) return { ok: false, motif: `dépôt absent du parc : ${source} (node bootstrap.mjs --pull le clone)` };
  const c = git(["clone", "--quiet", "--shared", "--no-checkout", "-c", "core.longpaths=true", source, clone]);
  if (c.status !== 0) return { ok: false, motif: `clone refusé : ${c.err.slice(0, 200)}` };
  const url = git(["remote", "get-url", "origin"], source);
  let commit = null, fetch = "ok";
  if (url.status === 0 && url.out) {
    const f = git(["fetch", "--quiet", "--no-tags", url.out, "refs/heads/main"], clone);
    if (f.status === 0) commit = git(["rev-parse", "FETCH_HEAD"], clone).out || null;
    else fetch = `refusé : ${f.err.split(/\r?\n/).pop().slice(0, 160)}`;
  } else fetch = "refusé : aucun dépôt distant origin";
  if (!commit) {
    const local = git(["rev-parse", "--verify", "--quiet", "refs/remotes/origin/main"], source);
    if (local.status !== 0 || !local.out) return { ok: false, clone, fetch, motif: `commit publié introuvable : ${fetch}, et aucun origin/main local` };
    commit = local.out;
  }
  const k = git(["-c", "advice.detachedHead=false", "checkout", "--quiet", "--detach", commit], clone);
  if (k.status !== 0) return { ok: false, clone, commit, fetch, motif: `extraction refusée au commit ${commit.slice(0, 8)} : ${k.err.slice(0, 160)}` };
  return { ok: true, clone, commit, fetch };
}

/**
 * Monte le parc ENTIER au commit publié : un clone par dépôt de `noms`, l'un après l'autre. Une forge qui lit une forge sœur (son
 * chemin sous `FORGE_ROOT`) la trouve ainsi au commit publié, jamais dans l'arbre de travail. Rend { nom: résultat de `monterClone` }.
 * `dire` reçoit une phrase par dépôt monté.
 */
export function monterParc(racine, parc, noms, dire = () => {}) {
  const montage = {};
  for (const nom of noms) {
    const m = monterClone(join(racine, nom), join(parc, nom));
    montage[nom] = m;
    dire(m.ok ? `${nom} monté (${m.commit.slice(0, 8)}, fetch ${m.fetch})` : `${nom} non monté : ${neutraliser(m.motif || "", [{ chemin: racine, repere: "<racine>" }, { chemin: parc, repere: "<parc>" }])}`);
  }
  return montage;
}

const effacer = (d) => { try { rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 400 }); return true; } catch { return false; } };

/**
 * Joue la preuve d'une forge et rend la ligne de journal (sans l'écrire). `racine` : le parc où vit le dépôt local de la forge ;
 * `parc` : le dossier jetable des clones (et du pilot publié) ; `sorties` : le dossier des sorties entières, une par forge ;
 * `montage` : le parc déjà monté par `monterParc` (le clone de la forge y est alors réutilisé et reste en place pour ses sœurs, c'est
 * l'appelant qui efface le parc) ; sans `montage`, la forge monte et efface son seul clone.
 */
export async function jouerForge(forge, { racine, parc, sorties = null, montage = null, envBase = process.env, ajoutsEnv = {}, garder = false, versionReferentiel = null, maintenant = () => new Date(), arreterPid = arreter } = {}) {
  const debut = maintenant();
  const t0 = Date.now();
  const clone = join(parc, forge.nom);
  const log = sorties ? join(sorties, `${forge.nom}.log`) : null;
  const ligne = { schema: SCHEMA_LIGNE, ts: null, poste: nomPoste(), forge: forge.nom, commit: null, fetch: null, commande: null, code: null, duree_s: 0, verdict: null, prerequis_absent: null, motif: null, etapes: [], sources_a_relire: [], referentiel: versionReferentiel };
  const conclure = (verdict, champs = {}) => {
    Object.assign(ligne, champs, { verdict, ts: instantAvecFuseau(debut), duree_s: Math.round((Date.now() - t0) / 100) / 10 });
    if (!garder && !montage) effacer(clone);
    return ligne;
  };
  const absentes = (forge.prerequis || []).filter((p) => !trouverCommande(p, envBase));
  if (absentes.length) return conclure("PREREQUIS_ABSENT", { prerequis_absent: absentes.map((p) => `commande « ${p} » absente du PATH`).join(" ; ") });
  const m = montage?.[forge.nom] ?? monterClone(join(racine, forge.nom), clone);
  ligne.commit = m.commit || null;
  ligne.fetch = m.fetch || null;
  if (!m.ok) {
    if (/^dépôt absent du parc/.test(m.motif || "")) return conclure("PREREQUIS_ABSENT", { prerequis_absent: neutraliser(m.motif, [{ chemin: racine, repere: "<racine>" }]) });
    return conclure("FAIL", { motif: neutraliser(m.motif, [{ chemin: clone, repere: "<clone>" }, { chemin: racine, repere: "<racine>" }]) });
  }
  for (const e of forge.etapes) {
    const s = e.source;
    try { if (!readFileSync(join(clone, s.fichier), "utf8").includes(s.cite)) ligne.sources_a_relire.push(`${s.fichier}:${s.ligne}`); } catch { ligne.sources_a_relire.push(`${s.fichier}:${s.ligne} (fichier absent au commit joué)`); }
  }
  const { env, retirees } = envDeLaPreuve(envBase, ajoutsEnv);
  ligne.cles_retirees = retirees;
  const reperes = [{ chemin: clone, repere: "<clone>" }, { chemin: parc, repere: "<parc>" }, ...(sorties ? [{ chemin: sorties, repere: "<sorties>" }] : [])];
  const jouees = [];
  for (const [i, e] of forge.etapes.entries()) {
    const texte = e.commande.join(" ");
    jouees.push(texte);
    const cwd = join(clone, e.dossier || ".");
    if (!existsSync(cwd)) return conclure("FAIL", { commande: jouees.join(" && "), motif: `dossier « ${e.dossier} » absent au commit joué` });
    if (log) appendFileSync(log, `\n== ${forge.nom}, étape ${i + 1}/${forge.etapes.length} : ${texte} (dossier ${e.dossier || "."}, délai ${e.delai_s} s, commit ${String(m.commit).slice(0, 12)})\n`);
    const r = await jouerEtape({ commande: e.commande, cwd, env, delaiS: e.delai_s, log, arreterPid });
    const prerequisCode = r.code !== null && e.codes_prerequis_absent ? e.codes_prerequis_absent[String(r.code)] : undefined;
    const verdict = r.delai_depasse ? "DELAI" : !r.demarree ? "PREREQUIS_ABSENT" : prerequisCode ? "PREREQUIS_ABSENT" : r.code === 0 ? "PASS" : "FAIL";
    ligne.etapes.push({ commande: texte, dossier: e.dossier || ".", code: r.code, duree_s: r.duree_s, verdict, ...(r.delai_depasse ? { delai_s: e.delai_s, arret_verifie: r.arret_verifie } : {}) });
    ligne.commande = jouees.join(" && ");
    ligne.code = r.code;
    if (verdict === "PASS") continue;
    const fin = neutraliser(r.fin, reperes).slice(0, 240);
    const rouge = r.rouge ? neutraliser(r.rouge, reperes).slice(0, 240) : null;
    if (verdict === "DELAI") return conclure("DELAI", { motif: `étape ${i + 1} au-delà de ${e.delai_s} s : arrêtée avec ses descendants par son PID, arrêt ${r.arret_verifie ? "vérifié" : "NON vérifié"} par la liste des processus` });
    if (verdict === "PREREQUIS_ABSENT") return conclure("PREREQUIS_ABSENT", { prerequis_absent: prerequisCode ? `${prerequisCode} — ${fin}` : neutraliser(r.erreur, reperes) });
    // Le motif est le premier cas rouge de la sortie ; sans cas reconnu, il le dit et garde la dernière ligne.
    const cause = rouge ? `premier cas rouge : ${rouge}` : `${fin ? `${fin} ` : ""}(aucun cas rouge reconnu : ${fin ? "dernière ligne de la sortie" : "sortie vide"})`;
    return conclure("FAIL", { motif: `étape ${i + 1} : code ${r.code} — ${cause}` });
  }
  return conclure("PASS");
}

/** Ajoute une ligne au journal (jamais réécrit) ; crée le dossier au besoin. */
export function ajouterAuJournal(fichier, ligne) {
  mkdirSync(dirname(resolve(fichier)), { recursive: true });
  appendFileSync(fichier, JSON.stringify(ligne) + "\n", "utf8");
}

/** Les lignes de tous les journaux `preuves-forges-*.jsonl` d'un dossier (tous les postes) ; une ligne illisible est sautée et comptée. */
export function lireJournaux(dossier = DOSSIER_JOURNAUX) {
  const lignes = [];
  let illisibles = 0;
  let fichiers = [];
  try { fichiers = readdirSync(dossier).filter((f) => /^preuves-forges-.+\.jsonl$/.test(f)); } catch { return { lignes, illisibles, fichiers }; }
  for (const f of fichiers) for (const l of readFileSync(join(dossier, f), "utf8").split(/\r?\n/)) {
    if (!l.trim()) continue;
    try { const o = JSON.parse(l); if (o && o.schema === SCHEMA_LIGNE && o.forge && VERDICTS.includes(o.verdict) && Number.isFinite(Date.parse(o.ts))) lignes.push(o); else illisibles++; } catch { illisibles++; }
  }
  return { lignes, illisibles, fichiers };
}

/**
 * L'état des preuves : par forge attendue, le dernier verdict et le dernier PASS avec leur âge en jours. Une forge est « à jour » quand son
 * dernier verdict est PASS et date de moins de `jours` jours : un PASS ancien suivi d'un FAIL ne compte pas, la forge est cassée.
 */
export function etatDesPreuves(lignes, { attendues = forgesAttendues(), maintenant = new Date(), jours = JOURS_FRAICHEUR } = {}) {
  const t = new Date(maintenant).getTime();
  const age = (ts) => Math.round(((t - Date.parse(ts)) / JOUR_MS) * 10) / 10;
  const forges = attendues.map((nom) => {
    const siennes = lignes.filter((l) => l.forge === nom).sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts));
    const dernier = siennes.at(-1) || null;
    const pass = siennes.filter((l) => l.verdict === "PASS").at(-1) || null;
    const resume = (l) => (l ? { verdict: l.verdict, ts: l.ts, age_j: age(l.ts), commit: l.commit ? String(l.commit).slice(0, 12) : null, poste: l.poste || null } : null);
    const aJour = Boolean(dernier && dernier.verdict === "PASS" && age(dernier.ts) < jours);
    return { forge: nom, a_jour: aJour, dernier: resume(dernier), dernier_pass: resume(pass) };
  });
  const n = forges.filter((f) => f.a_jour).length;
  return { a_jour: n, total: attendues.length, jours, phrase: `${n} forges sur ${attendues.length} à preuve de moins de ${jours} jours`, forges };
}

const lirePositionnel = (args, nom) => { const i = args.indexOf(nom); return i >= 0 ? args[i + 1] : undefined; };
const lireTous = (args, nom) => args.flatMap((a, i) => (a === nom && args[i + 1] ? args[i + 1].split(",").map((x) => x.trim()).filter(Boolean) : []));

export async function principal(argv, { sortie = (t) => process.stdout.write(t + "\n"), erreur = (t) => process.stderr.write(t + "\n"), maintenant = () => new Date() } = {}) {
  const json = argv.includes("--json");
  const fichierRef = resolve(lirePositionnel(argv, "--referentiel") || REFERENTIEL);
  const attenduesOpt = lireTous(argv, "--forges-attendues");
  const attendues = attenduesOpt.length ? attenduesOpt : forgesAttendues();
  for (const o of ["--referentiel", "--racine", "--journal", "--dossier-journaux", "--dossier", "--reprendre", "--forge", "--forges-attendues"]) {
    const i = argv.indexOf(o);
    if (i >= 0 && (!argv[i + 1] || argv[i + 1].startsWith("--"))) { erreur(`rejouer-preuves-forges : ${o} attend une valeur`); return 2; }
  }

  if (argv.includes("--etat")) {
    const dossier = resolve(lirePositionnel(argv, "--dossier-journaux") || DOSSIER_JOURNAUX);
    const { lignes, illisibles, fichiers } = lireJournaux(dossier);
    const e = etatDesPreuves(lignes, { attendues, maintenant: maintenant() });
    const ref = lireReferentiel(fichierRef);
    const avert = ref.illisible ? [ref.illisible] : jugerReferentiel(ref, { attendues, maintenant: maintenant() }).avertissements;
    const rapport = { ...e, journaux: fichiers, lignes_illisibles: illisibles, referentiel_avertissements: avert };
    if (json) sortie(JSON.stringify(rapport));
    else {
      sortie(`ÉTAT DES PREUVES DES FORGES — ${e.phrase} (dernier verdict PASS et daté de moins de ${e.jours} jours ; ${lignes.length} verdict(s) lus dans ${fichiers.length} journal(aux))`);
      for (const f of e.forges) {
        const d = f.dernier ? `dernier verdict ${f.dernier.verdict} il y a ${f.dernier.age_j} j (${f.dernier.ts}, commit ${f.dernier.commit ?? "?"}, poste ${f.dernier.poste ?? "?"})` : "aucune preuve datée";
        const p = f.dernier_pass && f.dernier?.verdict !== "PASS" ? ` ; dernier PASS il y a ${f.dernier_pass.age_j} j` : "";
        sortie(`  [${f.a_jour ? "à jour" : "EN RETARD"}] ${f.forge} : ${d}${p}`);
      }
      if (illisibles) sortie(`  ${illisibles} ligne(s) de journal illisible(s), sautée(s)`);
      for (const a of avert) sortie(`  [avert] référentiel : ${a}`);
    }
    return 0;
  }

  const ref = lireReferentiel(fichierRef);
  const juge = ref.illisible ? { erreurs: [ref.illisible], avertissements: [] } : jugerReferentiel(ref, { attendues, maintenant: maintenant() });
  if (argv.includes("--verifier-referentiel")) {
    if (json) sortie(JSON.stringify({ verdict: juge.erreurs.length ? "FAIL" : "PASS", referentiel: fichierRef, ...juge }));
    else {
      sortie(`${juge.erreurs.length ? "[FAIL]" : "[PASS]"} référentiel ${fichierRef} : ${juge.erreurs.length} erreur(s), ${juge.avertissements.length} avertissement(s)`);
      for (const x of juge.erreurs) sortie(`  [erreur] ${x}`);
      for (const x of juge.avertissements) sortie(`  [avert] ${x}`);
    }
    return juge.erreurs.length ? 2 : 0;
  }
  if (juge.erreurs.length) { erreur(`rejouer-preuves-forges : référentiel invalide, rien n'est joué (${fichierRef})\n${juge.erreurs.map((x) => `  - ${x}`).join("\n")}`); return 2; }
  for (const a of juge.avertissements) erreur(`[avert] référentiel : ${a}`);

  const demandees = lireTous(argv, "--forge");
  const inconnues = demandees.filter((n) => !ref.forges.some((f) => f.nom === n));
  if (inconnues.length) { erreur(`rejouer-preuves-forges : forge(s) hors du référentiel : ${inconnues.join(", ")}`); return 2; }
  let aJouer = demandees.length ? demandees.map((n) => ref.forges.find((f) => f.nom === n)) : [...ref.forges];
  const racine = resolve(lirePositionnel(argv, "--racine") || racineDuPoste(PILOT_ICI));
  const journal = resolve(lirePositionnel(argv, "--journal") || journalDuPoste());
  const reprendre = lirePositionnel(argv, "--reprendre");
  if (reprendre !== undefined) {
    if (!Number.isFinite(Date.parse(reprendre))) { erreur(`rejouer-preuves-forges : --reprendre attend un instant ISO 8601 (reçu : ${reprendre})`); return 2; }
    // Le journal date une ligne à la seconde (`instantAvecFuseau`) ; l'instant se ramène à sa seconde avant la comparaison. Sans cela, une forge
    // jugée dans la seconde de l'instant semblait jugée avant lui et se rejouait : vu sur la machine hébergée le 24/12/2026, jamais sur le poste.
    const depuis = Math.floor(Date.parse(reprendre) / 1000) * 1000;
    const deja = new Set(lireJournaux(dirname(journal)).lignes.filter((l) => l.poste === nomPoste() && Date.parse(l.ts) >= depuis).map((l) => l.forge));
    const sautees = aJouer.filter((f) => deja.has(f.nom)).map((f) => f.nom);
    aJouer = aJouer.filter((f) => !deja.has(f.nom));
    if (sautees.length) sortie(`reprise depuis ${reprendre} : ${sautees.length} forge(s) déjà jugée(s) sautée(s) (${sautees.join(", ")})`);
  }
  const base = resolve(lirePositionnel(argv, "--dossier") || mkdtempSync(join(tmpdir(), "preuves-forges-")));
  const parc = join(base, "parc"), sorties = join(base, "sorties");
  mkdirSync(parc, { recursive: true });
  mkdirSync(sorties, { recursive: true });
  const garder = argv.includes("--garder-clones");
  const t0 = Date.now();
  const dire = (m) => { if (!json) sortie(`[${Math.round((Date.now() - t0) / 1000)} s] ${m}`); };
  // Le parc entier au commit publié (le pilot et toutes les forges attendues, jouées ou non) : `FORGE_ROOT` désigne ce montage, comme le
  // candidat de la version stable, pour qu'une forge qui lit une forge sœur la trouve.
  const noms = [...new Set([PILOT, ...attendues, ...aJouer.map((f) => f.nom)])];
  dire(`montage du parc au commit publié : ${noms.length} dépôt(s)`);
  const montage = monterParc(racine, parc, noms, dire);
  const pilot = montage[PILOT];
  dire(pilot.ok ? `pilot publié monté (${pilot.commit.slice(0, 8)}, fetch ${pilot.fetch}) : FORGE_ROOT = le dossier des clones` : `pilot publié non monté (${neutraliser(pilot.motif || "", [{ chemin: racine, repere: "<racine>" }])}) : FORGE_ROOT = le dossier des clones, sans pilot`);
  const ajoutsEnv = { FORGE_ROOT: parc, FORGE_RACINE_POSTE: parc, FORGE_SANS_PATH_PERSISTANT: "1", FORGE_SANS_CANAL_STABLE: "1" };
  dire(`${aJouer.length} forge(s) à jouer l'une après l'autre ; journal : ${journal} ; sorties entières : ${sorties}`);
  const lignes = [];
  for (const f of aJouer) {
    dire(`${f.nom} : ${f.etapes.length} étape(s), délai total ${f.etapes.reduce((s, e) => s + e.delai_s, 0)} s`);
    const l = await jouerForge(f, { racine, parc, sorties, montage, ajoutsEnv, garder, versionReferentiel: ref.version || null, maintenant });
    l.pilote_monte = pilot.ok ? String(pilot.commit).slice(0, 12) : null;
    ajouterAuJournal(journal, l);
    lignes.push(l);
    dire(`${f.nom} : ${l.verdict} en ${l.duree_s} s, commit ${l.commit ? l.commit.slice(0, 8) : "?"}${l.motif ? ` — ${l.motif}` : ""}${l.prerequis_absent ? ` — ${l.prerequis_absent}` : ""}${l.sources_a_relire.length ? ` — sources à relire : ${l.sources_a_relire.join(", ")}` : ""}`);
  }
  if (!garder) effacer(parc);
  const compte = Object.fromEntries(VERDICTS.map((v) => [v, lignes.filter((l) => l.verdict === v).length]));
  if (json) sortie(JSON.stringify({ journal, sorties, compte, lignes }));
  else sortie(`RELEVÉ DES PREUVES : ${lignes.length} verdict(s) ajouté(s) au journal — ${VERDICTS.map((v) => `${compte[v]} ${v}`).join(", ")}`);
  return compte.FAIL || compte.DELAI ? 1 : compte.PREREQUIS_ABSENT ? 3 : 0;
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === resolve(fileURLToPath(import.meta.url)).toLowerCase()) {
  principal(process.argv.slice(2)).then((code) => process.exit(code), (e) => { process.stderr.write(`rejouer-preuves-forges : ${e.stack || e.message}\n`); process.exit(2); });
}
