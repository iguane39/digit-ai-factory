#!/usr/bin/env node
/**
 * boussole.mjs — LA BOUSSOLE DU NOUVEAU VENU : son niveau, sa note sur 100 et l'état du projet ouvert,
 * calculés sur les traces, jamais déclarés (étude 20261121h, démarche 20261121i, GO du porteur « Go L01 à L06 »
 * du 21/11/2026, lots L-01 à L-06 ; référence : references/BOUSSOLE.md).
 *
 * LE FAIT. Après la bannière « FACTORY DIGIT-AI OPÉRATIONNELLE », un nouvel utilisateur lit « Pour commencer,
 * dites ce que vous voulez obtenir » et doit deviner la suite ; sa progression est éparse dans des journaux de
 * run qu'il ne lit pas ; et chaque nouveau projet le traiterait en débutant. Mesuré le 21/11/2026 : 50 sessions
 * de produit sur 76 avaient leur premier tour refusé (journal des hooks du pilot, 22/10 au 21/11).
 *
 * CE QUE FAIT CE MODULE, en lecture seule sur les projets :
 *   · il lit les journaux de run (`forge/ledger.jsonl`) de TOUS les projets instrumentés du poste, plus le
 *     projet ouvert, dédoublonnés par leur début (copies d'un même projet), et en tire 30 jalons datés ;
 *   · niveau prouvé (5 niveaux), note = jalons prouvés / 30, ramenée sur 100 ; un niveau ANNONCÉ par
 *     l'utilisateur change ce que la boussole dit, jamais la note ;
 *   · il garde la progression de l'UTILISATEUR (pas d'un projet) dans `~/.digit-ai/progression.json`, sans nom
 *     de projet ni chemin, et la synchronise avec un dossier synchronisé déclaré (`canal.json`), sur le modèle
 *     du canal de reprise R-64 : union des jalons, un jalon prouvé ne se perd jamais ;
 *   · il rend les lignes du relevé d'ouverture et le détail de « où en suis-je ? ».
 *
 * Usage :
 *   node scripts/boussole.mjs                 lignes du relevé d'ouverture (défaut)
 *   node scripts/boussole.mjs --detail        détail « où en suis-je ? »
 *   node scripts/boussole.mjs --json          état complet
 *   node scripts/boussole.mjs --annoncer <1-5> | --debutant | --contredire
 *   node scripts/boussole.mjs --declarer-canal <dossier synchronisé> | --recuperer
 *   node scripts/boussole.mjs --noter <J-xx>  jalon prouvé par un autre hook (ex. J-07, skill appelé)
 *   node scripts/boussole.mjs --astuces off|on  coupe ou rallume l'astuce « Le saviez-vous ? » (« plus d'astuces », « remets les astuces »)
 * Options : --pilot <dossier> --cwd <dossier> --racine <dossier des projets> ; FORGE_UTILISATEUR_DIR remplace
 * `~/.digit-ai` (recettes) ; FORGE_TRANSCRIPTS_DIR remplace `~/.claude/projects`, où J-07 se prouve par un appel de
 * skill passé (recettes) ; FORGE_SANS_OBSERVATION=1 n'écrit rien.
 *
 * MANDAT DU 30/11/2026 (« boussole au premier tour et astuces », D-249 (a)) : la boussole sort une fois, au premier tour d'une
 * session neuve, injectée par le hook du premier message (`servirPremierTour`, appelé par oracles/hook-lexique.mjs sur le marqueur
 * de oracles/lib-marqueurs-session.mjs) ; une astuce du référentiel catalogues/astuces.jsonl la suit. Toute écriture de la
 * progression prend le verrou `progression.json.lock` (`ecrireProgression`).
 *
 * D-296 (b), 16/12/2026 : cette ligne ne sort plus que si le score, le niveau ou le reste à faire a changé depuis la dernière servie sur ce poste
 * (`signatureBoussole`, `boussole_servie` de la progression) ; l'astuce ne sort qu'avec elle.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync, openSync, writeSync, closeSync, renameSync, unlinkSync, linkSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { homedir } from "node:os";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dossierUtilisateur } from "../oracles/lib-marqueurs-session.mjs";
import { skillsInstalles } from "./lib-config-installee.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
export const PILOT_PAR_DEFAUT = resolve(ICI, "..");
export const SCHEMA = "progression-utilisateur/1";
export const FICHIER_CANAL = "digit-ai-progression.json";

export const FORGES = ["conception", "design", "development", "tests", "ops", "data", "observability", "agents",
  "seo-geo", "audit", "organization", "agents-security", "websec"];
export const ETAPES = ["conception", "design", "development", "tests", "mep"];
export const TYPES_RUN = ["complet", "version", "mandat", "conseil"];

/** Les 30 jalons, dans l'ordre où la boussole propose le suivant. */
export const JALONS = [
  // Mandat du 30/11/2026 : l'apport ne porte aucun mot que le hook de fin de tour lit comme un verdict (« conforme ») : la boussole de niveau 1,
  // recopiée en tête d'une réponse courte, la faisait juger en restitution, donc refuser.
  { id: "J-01", libelle: "premier livrable vert", famille: "geste", court: "un livrable vert", apport: "un livrable accepté par ses oracles, prêt à être remis" },
  { id: "J-02", libelle: "première décision tranchée", famille: "geste", court: "une décision tranchée", apport: "vous gardez la main sur ce que la Factory ne tranche jamais seule" },
  { id: "J-03", libelle: "premier run clos", famille: "geste", court: "un run clos", apport: "un run mené jusqu'à sa synthèse, avec ses retours remontés" },
  { id: "J-04", libelle: "premier lot de retours remis", famille: "geste", court: "un lot de retours", apport: "ce que votre projet a appris améliore la Factory pour les suivants" },
  { id: "J-05", libelle: "premier audit complet", famille: "geste", court: "un audit complet", apport: "un état chiffré de votre produit et la liste de ses corrections" },
  { id: "J-06", libelle: "première publication sur GO", famille: "geste", court: "une publication sur GO", apport: "un livrable mis en ligne sous votre accord explicite" },
  { id: "J-07", libelle: "premier skill appelé par sa formule", famille: "geste", court: "un skill appelé par sa formule", apport: "une tâche courante lancée en une phrase, sans détailler la méthode" },
  { id: "J-08", libelle: "second run ouvert", famille: "geste", court: "un second run", apport: "votre progression vous suit d'un projet à l'autre" },
  ...ETAPES.map((e, i) => ({ id: `J-${String(9 + i).padStart(2, "0")}`, libelle: `première étape ${e === "mep" ? "de mise en production" : e} close`, famille: "etape", cle: e,
    court: `l'étape ${e === "mep" ? "de mise en production" : e}`, apport: "une étape du parcours menée jusqu'à ses oracles verts" })),
  ...TYPES_RUN.map((t, i) => ({ id: `J-${14 + i}`, libelle: `premier run ${t === "complet" ? "complet (nouveau produit)" : `de ${t}`}`, famille: "type", cle: t,
    court: `un run ${t === "complet" ? "complet" : `de ${t}`}`, apport: "un autre usage de la Factory, avec sa propre séquence" })),
  ...FORGES.map((f, i) => ({ id: `J-${18 + i}`, libelle: `forge-${f} mobilisée`, famille: "forge", cle: f, court: `forge-${f}`, apport: `les services de forge-${f} sur votre projet` })),
];
export const POINTS_PAR_JALON = Math.round(100 / JALONS.length);
const PAR_ID = new Map(JALONS.map((j) => [j.id, j]));
const idEtape = (e) => JALONS.find((j) => j.famille === "etape" && j.cle === e).id;
const idType = (t) => JALONS.find((j) => j.famille === "type" && j.cle === t).id;
const idForge = (f) => JALONS.find((j) => j.famille === "forge" && j.cle === f).id;

export const NIVEAUX = [
  null,
  { n: 1, nom: "Découverte", passage: "J-01" },
  { n: 2, nom: "Premiers résultats", passage: "J-02" },
  { n: 3, nom: "Décideur", passage: "J-03" },
  { n: 4, nom: "Praticien", passage: "J-04 ou J-08" },
  { n: 5, nom: "Autonome", passage: null },
];

// ---------------------------------------------------------------------------------------------------------
// Normalisation des traces (L-03) : les journaux passés ne sont jamais réécrits, ils se LISENT normalisés.
// ---------------------------------------------------------------------------------------------------------
const sansAccent = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** Le nom normalisé d'une étape close, ou null : `etape_norme` d'abord, puis le premier mot de `etape`. */
export function normaliserEtape(entree) {
  const brut = sansAccent(entree?.etape_norme || entree?.etape);
  if (!brut) return null;
  const tete = brut.split(/[^a-z-]+/).filter(Boolean)[0] || "";
  if (tete === "developpement") return "development";
  return ETAPES.includes(tete) ? tete : null;
}

/** Le type d'un run à son ouverture : `type_run` d'abord, puis ce que disent ses champs. */
export function typeDeRun(entree) {
  const declare = sansAccent(entree?.type_run);
  if (TYPES_RUN.includes(declare)) return declare;
  const t = sansAccent(JSON.stringify(entree || {}));
  if (/run de conseil|run-conseil/.test(t)) return "conseil";
  if (/run de mandat|run-mandat|mandat transverse/.test(t)) return "mandat";
  if (/run de version|run-version/.test(t)) return "version";
  if (/nouveau produit|run complet|prompt-produit\.md/.test(t)) return "complet";
  return null;
}

/** Les forges nommées dans une chaîne ou une liste (« digit-ai-forge-audit (…) », « conception »…). */
export function forgesNommees(valeur) {
  const textes = (Array.isArray(valeur) ? valeur : [valeur]).map((v) => sansAccent(typeof v === "string" ? v : JSON.stringify(v)));
  const trouvees = new Set();
  for (let t of textes) {
    t = t.replace(/(digit-ai-)?forge-/g, " ");
    for (const f of [...FORGES].sort((a, b) => b.length - a.length)) {
      const re = new RegExp(`(^|[^a-z-])${f.replace("-", "\\-")}(?![a-z-])`);
      if (re.test(t)) { trouvees.add(f); t = t.replace(new RegExp(f.replace("-", "\\-"), "g"), " "); }
    }
  }
  return [...trouvees];
}

// ---------------------------------------------------------------------------------------------------------
// Lecture des projets du poste
// ---------------------------------------------------------------------------------------------------------
function lireJsonl(chemin) {
  try {
    return readFileSync(chemin, "utf8").split(/\r?\n/).filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  } catch { return []; }
}
const jour = (ts) => { const d = new Date(ts); return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10); };
function plusTot(carte, id, le, preuve) {
  if (!le || !PAR_ID.has(id)) return;
  const avant = carte.get(id);
  if (!avant || le < avant.le) carte.set(id, { le, preuve });
}

/** Les jalons prouvés par UN projet : son journal de run, sa mobilisation, ses lots de retours, son audit. */
export function jalonsDuProjet(dossier) {
  const carte = new Map();
  const journal = lireJsonl(join(dossier, "forge", "ledger.jsonl"));
  const ouvertures = [];
  for (const e of journal) {
    const le = jour(e.ts);
    if (!le) continue;
    if (e.type === "oracles_verdict" && Array.isArray(e.oracles) && e.oracles.length && e.oracles.every((o) => /PASS/i.test(String(o?.verdict || ""))))
      plusTot(carte, "J-01", le, "oracles_verdict PASS");
    else if (e.type === "oracles_verdict" && typeof e.verdict === "string" && /^PASS/i.test(e.verdict)) plusTot(carte, "J-01", le, "oracles_verdict PASS");
    if (e.type === "reponse_humain") plusTot(carte, "J-02", le, "reponse_humain");
    if (e.type === "run_close") plusTot(carte, "J-03", le, "run_close");
    if (e.type === "lot_remis") plusTot(carte, "J-04", le, "lot_remis");
    if (e.type === "go_publication") plusTot(carte, "J-06", le, "go_publication");
    if (e.type === "run_open") {
      ouvertures.push(e.ts);
      const t = typeDeRun(e);
      if (t) plusTot(carte, idType(t), le, `run_open ${t}`);
      for (const f of forgesNommees(e.forges_mobilisees || [])) plusTot(carte, idForge(f), le, "run_open forges_mobilisees");
      if (/audit complet|audit de la plateforme|chef de file forge-audit/.test(sansAccent(JSON.stringify(e)))) plusTot(carte, "J-05", le, "run_open audit");
    }
    if (e.type === "invocation" && e.forge) for (const f of forgesNommees(e.forge)) plusTot(carte, idForge(f), le, "invocation");
    if (e.type === "etape_close") { const et = normaliserEtape(e); if (et) plusTot(carte, idEtape(et), le, `etape_close ${et}`); }
  }
  for (const m of lireJsonl(join(dossier, "forge", "mobilisation.jsonl"))) {
    const le = jour(m.ts);
    for (const [f, v] of Object.entries(m.verdicts || {})) if (/^mobilis/.test(String(v?.verdict || ""))) for (const g of forgesNommees(f)) plusTot(carte, idForge(g), le, "mobilisation");
  }
  const retours = join(dossier, "forge", "retours");
  try {
    for (const n of readdirSync(retours)) if (/ - RETOURS - \d{8}/.test(n)) plusTot(carte, "J-04", jour(statSync(join(retours, n)).mtime), "lot de retours");
  } catch { /* pas de lots */ }
  const audit = join(dossier, "forge", "audit");
  try { if (readdirSync(audit).length) plusTot(carte, "J-05", jour(statSync(audit).mtime), "forge/audit"); } catch { /* pas d'audit */ }
  return { carte, ouvertures };
}

/** Les projets instrumentés : sous-dossiers directs de la racine portant `forge/ledger.jsonl`, plus `extra`, dédoublonnés. */
export function projetsDuPoste(racine, extra = []) {
  const candidats = [];
  try { for (const d of readdirSync(racine, { withFileTypes: true })) if (d.isDirectory() && !d.name.startsWith(".")) candidats.push(join(racine, d.name)); } catch { /* racine illisible */ }
  for (const e of extra) if (e) candidats.push(resolve(e));
  const vus = new Set(), empreintes = new Set(), garde = [];
  for (const c of candidats) {
    const cle = resolve(c).toLowerCase();
    if (vus.has(cle)) continue;
    vus.add(cle);
    const j = join(c, "forge", "ledger.jsonl");
    if (!existsSync(j)) continue;
    let debut = "";
    try { debut = readFileSync(j, "utf8").split(/\r?\n/).slice(0, 3).join("\n"); } catch { continue; }
    const h = createHash("sha1").update(debut).digest("hex");
    if (empreintes.has(h)) continue;
    empreintes.add(h);
    garde.push(c);
  }
  return garde;
}

/** Les jalons du poste : union des projets, la date la plus ancienne gagne ; J-08 au second run ouvert. */
export function jalonsDuPoste(projets) {
  const carte = new Map();
  const ouvertures = [];
  for (const p of projets) {
    const r = jalonsDuProjet(p);
    for (const [id, v] of r.carte) plusTot(carte, id, v.le, v.preuve);
    ouvertures.push(...r.ouvertures);
  }
  const triees = ouvertures.map(jour).filter(Boolean).sort();
  if (triees.length >= 2) plusTot(carte, "J-08", triees[1], "second run_open");
  return carte;
}

// ---------------------------------------------------------------------------------------------------------
// Niveau et note
// ---------------------------------------------------------------------------------------------------------
export function niveauProuve(ids) {
  const a = (id) => ids.has(id);
  if (!a("J-01")) return 1;
  if (!a("J-02")) return 2;
  if (!a("J-03")) return 3;
  if (!(a("J-04") || a("J-08"))) return 4;
  return 5;
}
export const noteSur100 = (n) => Math.round((n * 100) / JALONS.length);

// ---------------------------------------------------------------------------------------------------------
// Progression de l'utilisateur et canal synchronisé (L-02, L-04)
// ---------------------------------------------------------------------------------------------------------
// Le dossier de l'utilisateur vit dans oracles/lib-marqueurs-session.mjs, que le hook `sessions` charge sans ce module : une seule source.
export { dossierUtilisateur };
const vide = () => ({ schema: SCHEMA, mise_a_jour: null, jalons: [] });

export function lireProgression(chemin) {
  try { const p = JSON.parse(readFileSync(chemin, "utf8")); return p && p.schema === SCHEMA ? { ...vide(), ...p, jalons: Array.isArray(p.jalons) ? p.jalons : [] } : vide(); }
  catch { return vide(); }
}

/** Union de deux progressions : jalons par id (le plus ancien gagne), annonce la plus récente, question la plus ancienne. */
export function fusionner(a, b) {
  const carte = new Map();
  for (const j of [...(a.jalons || []), ...(b.jalons || [])]) if (j?.id && PAR_ID.has(j.id) && (!carte.has(j.id) || j.le < carte.get(j.id).le)) carte.set(j.id, { id: j.id, libelle: PAR_ID.get(j.id).libelle, le: j.le, preuve: j.preuve });
  const annonces = [a, b].filter((p) => p.niveau_annonce).sort((x, y) => String(y.annonce_le || "").localeCompare(String(x.annonce_le || "")));
  const questions = [a.question_posee_le, b.question_posee_le].filter(Boolean).sort();
  const r = { schema: SCHEMA, mise_a_jour: [a.mise_a_jour, b.mise_a_jour].filter(Boolean).sort().pop() || null,
    jalons: [...carte.values()].sort((x, y) => x.id.localeCompare(y.id)) };
  const lus = [a.historique_lu_le, b.historique_lu_le].filter(Boolean).sort();
  if (lus.length) r.historique_lu_le = lus.pop();
  if (annonces[0]) { r.niveau_annonce = annonces[0].niveau_annonce; r.annonce_le = annonces[0].annonce_le; }
  if (questions[0]) r.question_posee_le = questions[0];
  if (a.debutant || b.debutant) r.debutant = true;
  // Mandat du 30/11/2026 : les astuces vues s'unissent par identifiant, la date la plus ancienne gardée ; la coupure la plus récente l'emporte.
  const vues = new Map();
  for (const v of [...(a.astuces_vues || []), ...(b.astuces_vues || [])]) {
    if (v?.id && (!vues.has(v.id) || String(v.le || "") < String(vues.get(v.id).le || ""))) vues.set(v.id, { id: v.id, le: v.le });
  }
  if (vues.size) r.astuces_vues = [...vues.values()].sort((x, y) => x.id.localeCompare(y.id));
  const etats = [a, b].filter((p) => p.astuces_etat === "off" || p.astuces_etat === "on").sort((x, y) => String(y.astuces_etat_le || "").localeCompare(String(x.astuces_etat_le || "")));
  if (etats[0]) { r.astuces_etat = etats[0].astuces_etat; r.astuces_etat_le = etats[0].astuces_etat_le; }
  // D-296 (b), 16/12/2026 : le dernier état servi de la boussole (voir `signatureBoussole`) ; le plus récent des deux l'emporte. Il reste propre au poste :
  // `calculer` ne le lit pas dans le dossier synchronisé et ne l'y écrit pas.
  const servies = [a.boussole_servie, b.boussole_servie].filter((s) => s && typeof s === "object" && s.le).sort((x, y) => String(y.le).localeCompare(String(x.le)));
  if (servies[0]) r.boussole_servie = servies[0];
  return r;
}

// ---------------------------------------------------------------------------------------------------------
// Le verrou de la progression (mandat du 30/11/2026, partie B)
// ---------------------------------------------------------------------------------------------------------
/**
 * LE FAIT. Deux sessions ouvertes ensemble (deux fenêtres, une session et son relevé d'ouverture asynchrone) lisaient puis
 * réécrivaient `progression.json` chacune de son côté : la dernière écriture effaçait ce que l'autre venait d'ajouter. Avec
 * l'astuce, la perte se voit : une astuce notée vue par l'une disparaît, et l'autre la resert.
 *
 * LE VERROU. Un fichier `progression.json.lock` créé en exclusif, qui porte le PID de son écrivain et un jeton. Il s'attend 1 s au
 * plus. Un écrivain vivant n'est jamais évincé. Un verrou dont le processus n'existe plus (ou vide depuis plus de 5 s) se reprend par
 * un renommage atomique vers un nom propre au repreneur, qui relit ce qu'il a pris : de deux repreneurs, un seul renomme ; et si le
 * renommage a pris un verrou vivant posé entre-temps, il le rend à sa place. L'écrivain relit, fusionne, écrit un temporaire, vérifie
 * qu'il tient encore le verrou, puis renomme : l'exclusion tient jusqu'au renommage.
 */
export const ATTENTE_VERROU_MS = 1000;
export const TEMOIN_VERROU_OCCUPE = "verrou occupé";
const PAS_VERROU_MS = 20;
const VIDE_ORPHELIN_MS = 5000;
const dormir = (ms) => { try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); } catch { const t = Date.now() + ms; while (Date.now() < t) { /* attente active */ } } };
/** Le processus existe-t-il ? `kill(pid, 0)` n'envoie rien : il dit seulement si le processus est là (EPERM : là, sans droit). */
export function processusVivant(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e?.code === "EPERM"; }
}
const lireVerrou = (chemin) => { try { const v = JSON.parse(readFileSync(chemin, "utf8")); return v && Number.isInteger(v.pid) ? v : null; } catch { return null; } };
const ageMs = (chemin) => { try { return Date.now() - statSync(chemin).mtimeMs; } catch { return Infinity; } };

/** Prend le verrou de la progression : { tenu: true, repris, chemin, jeton, liberer() } ou { tenu: false, raison }. */
export function prendreVerrou(dir, { attenteMs = ATTENTE_VERROU_MS, pid = process.pid } = {}) {
  const chemin = join(dir, "progression.json.lock");
  try { mkdirSync(dir, { recursive: true }); } catch { /* l'ouverture ci-dessous le dira */ }
  const jeton = `${pid}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const fin = Date.now() + attenteMs;
  let repris = false;
  for (let essai = 0; ; essai++) {
    if (essai > 0 && Date.now() >= fin) return { tenu: false, raison: TEMOIN_VERROU_OCCUPE };
    try {
      const fd = openSync(chemin, "wx");
      try { writeSync(fd, JSON.stringify({ pid, jeton, depuis: new Date().toISOString() })); } finally { closeSync(fd); }
      return { tenu: true, repris, chemin, jeton,
        liberer: () => { try { if (lireVerrou(chemin)?.jeton === jeton) unlinkSync(chemin); } catch { /* déjà libéré */ } } };
    } catch (e) {
      if (e?.code !== "EEXIST") return { tenu: false, raison: `verrou impossible (${e?.code || e?.message || e})` };
    }
    const occupant = lireVerrou(chemin);
    const orphelin = occupant ? !processusVivant(occupant.pid) : ageMs(chemin) > VIDE_ORPHELIN_MS;
    if (orphelin) {
      // Un seul repreneur à la fois, par une garde créée en exclusif (« wx ») : sous Windows, Node renomme par un descripteur ouvert, et
      // deux renommages du même fichier peuvent réussir tous les deux (mesuré le 30/11/2026 sur le marqueur de session, recette 14).
      const garde = `${chemin}.reprise`;
      let fdg = null;
      try { fdg = openSync(garde, "wx"); } catch (e) {
        if (e?.code === "EEXIST" && ageMs(garde) > VIDE_ORPHELIN_MS) { try { unlinkSync(garde); } catch { /* reprise par un autre */ } }
        dormir(PAS_VERROU_MS); continue;
      }
      try {
        closeSync(fdg);
        const pris = `${chemin}.reprise-${jeton}`;
        let renomme = false;
        if ((lireVerrou(chemin)?.jeton ?? null) === (occupant?.jeton ?? null)) { try { renameSync(chemin, pris); renomme = true; } catch { /* disparu entre-temps */ } }
        if (renomme) {
          const vu = lireVerrou(pris);
          if (occupant ? vu?.jeton === occupant.jeton : !vu) { try { unlinkSync(pris); } catch { /* déjà effacé */ } repris = true; }
          else {
            // Le renommage a pris un verrou VIVANT posé entre la lecture et le renommage : il retourne à sa place s'il la trouve libre.
            try { linkSync(pris, chemin); } catch { /* place prise : son porteur le verra avant de renommer */ }
            try { unlinkSync(pris); } catch { /* déjà effacé */ }
          }
        }
      } finally { try { unlinkSync(garde); } catch { /* déjà retirée */ } }
      continue;
    }
    dormir(PAS_VERROU_MS);
  }
}

/**
 * Toute écriture de la progression : sous verrou, `transformer(relue)` rend la progression à écrire (ou null : rien à écrire), écrite
 * dans un temporaire puis renommée. `apres(p)` se joue sous le même verrou (l'envoi vers le dossier synchronisé). Rend
 * { ecrit, verrou: "obtenu" | "verrou occupé" | …, progression, repris }.
 */
export function ecrireProgression(dir, transformer, { attenteMs = ATTENTE_VERROU_MS, apres = null } = {}) {
  if (process.env.FORGE_SANS_OBSERVATION === "1") return { ecrit: false, verrou: "sans observation", progression: null, repris: false };
  const v = prendreVerrou(dir, { attenteMs });
  if (!v.tenu) return { ecrit: false, verrou: v.raison, progression: null, repris: false };
  try {
    const fichier = join(dir, "progression.json");
    const relue = lireProgression(fichier);
    const p = transformer(relue);
    if (!p) return { ecrit: false, verrou: "obtenu", progression: relue, repris: v.repris };
    const tmp = `${fichier}.${v.jeton}.tmp`;
    writeFileSync(tmp, JSON.stringify(p, null, 2) + "\n", "utf8");
    if (lireVerrou(v.chemin)?.jeton !== v.jeton) { try { unlinkSync(tmp); } catch { /* rien */ } return { ecrit: false, verrou: "perdu", progression: relue, repris: v.repris }; }
    for (let i = 0; ; i++) {
      try { renameSync(tmp, fichier); break; }
      catch (e) { if (i >= 4 || !["EPERM", "EBUSY", "EACCES"].includes(e?.code)) { try { unlinkSync(tmp); } catch { /* rien */ } throw e; } dormir(PAS_VERROU_MS); }
    }
    if (apres) { try { apres(p); } catch { /* l'envoi est secondaire : la copie locale est écrite */ } }
    return { ecrit: true, verrou: "obtenu", progression: p, repris: v.repris };
  } catch (e) {
    return { ecrit: false, verrou: "obtenu", erreur: String(e?.message || e), progression: null, repris: v.repris };
  } finally { v.liberer(); }
}

function ecrireJson(chemin, objet) {
  if (process.env.FORGE_SANS_OBSERVATION === "1") return false;
  try { mkdirSync(dirname(chemin), { recursive: true }); writeFileSync(chemin, JSON.stringify(objet, null, 2) + "\n", "utf8"); return true; }
  catch { return false; }
}
export function lireCanal(dir) {
  try { const c = JSON.parse(readFileSync(join(dir, "canal.json"), "utf8")); return typeof c?.dossier === "string" && c.dossier.trim() ? c.dossier : null; }
  catch { return null; }
}

// ---------------------------------------------------------------------------------------------------------
// J-07 prouvé par l'historique (GO du porteur « A1 » du 22/11/2026, synthèse 20261122a)
// ---------------------------------------------------------------------------------------------------------
/**
 * LE FAIT. Le hook du lexique ne note J-07 que depuis le 21/11/2026 et ne tient aucun journal des appels plus anciens :
 * un utilisateur qui appelle des skills chaque jour voyait « Prochain jalon : premier skill appelé par sa formule ».
 * Un appel du skill (`"name":"Skill","input":{"skill":…`) dans une transcription de session du poste le prouve.
 * Le poste en porte 1,2 Go (mesuré le 22/11/2026) : la lecture va du plus ancien au plus récent, s'arrête au premier
 * appel, ne dépasse pas `budgetMs` par ouverture, et reprend la fois suivante après le dernier fichier lu en entier
 * (`historique_lu_le`). Seuls une date et un nom de fichier anonyme sont gardés, jamais le contenu.
 */
export const dossierTranscripts = (env = process.env) => env.FORGE_TRANSCRIPTS_DIR || join(homedir(), ".claude", "projects");
const MARQUE_SKILL = '"name":"Skill","input":{"skill":"';
export function skillDansHistorique(dossier, depuis = null, budgetMs = 400) {
  const fichiers = [];
  try {
    for (const d of readdirSync(dossier, { withFileTypes: true })) {
      const sous = d.isDirectory() ? join(dossier, d.name) : null;
      const noms = sous ? readdirSync(sous).map((n) => join(sous, n)) : [join(dossier, d.name)];
      for (const f of noms) {
        if (!f.endsWith(".jsonl")) continue;
        try { const m = statSync(f).mtime.toISOString(); if (!depuis || m > depuis) fichiers.push({ f, m }); } catch { /* disparu */ }
      }
    }
  } catch { return { trouve: null, lu_jusqu_au: depuis }; }
  fichiers.sort((x, y) => x.m.localeCompare(y.m));
  const debut = Date.now();
  let lu = depuis;
  for (const { f, m } of fichiers) {
    if (Date.now() - debut > budgetMs) break;
    let texte = "";
    try { texte = readFileSync(f, "utf8"); } catch { continue; }
    const i = texte.indexOf(MARQUE_SKILL);
    if (i >= 0) {
      const fin = texte.indexOf("\n", i);
      const ligne = texte.slice(texte.lastIndexOf("\n", i) + 1, fin < 0 ? undefined : fin);
      let le = null;
      try { le = jour(JSON.parse(ligne).timestamp); } catch { /* ligne illisible */ }
      return { trouve: { le: le || m.slice(0, 10) }, lu_jusqu_au: m };
    }
    lu = m;
  }
  return { trouve: null, lu_jusqu_au: lu };
}

/**
 * Le prochain jalon, choisi par pertinence (synthèse 20261122a). Jusqu'au niveau 3, l'ordre de la liste : les gestes
 * de base d'abord, c'est le vrai pas suivant d'un débutant. À partir du niveau 4 : d'abord un jalon que le projet
 * ouvert peut prouver, puis une forge jamais mobilisée, puis le reste, les gestes de débutant en dernier.
 */
const PROUVABLES = {
  run: ["J-09", "J-10", "J-11", "J-12", "J-13", "J-03"],
  existant: ["J-15", "J-05", "J-16"],
  neuf: ["J-14"],
  pilot: ["J-17", "J-16"],
};
export function prochainJalon(manquants, niveau, situation) {
  if (!manquants.length) return null;
  if (niveau < 4) return manquants[0];
  const ids = new Set(manquants.map((j) => j.id));
  const ici = (PROUVABLES[situation] || []).find((id) => ids.has(id));
  if (ici) return PAR_ID.get(ici);
  return manquants.find((j) => j.famille === "forge") || manquants.find((j) => j.famille !== "geste") || manquants[0];
}

// ---------------------------------------------------------------------------------------------------------
// État du projet ouvert, phrases d'intention, services utiles
// ---------------------------------------------------------------------------------------------------------
const HORS_CODE = new Set([".git", "forge", "input", "output", ".claude", "node_modules", ".vscode", ".idea"]);
export function etatProjet(cwd, pilot) {
  const ici = resolve(cwd);
  if (ici.toLowerCase() === resolve(pilot).toLowerCase()) return { situation: "pilot", texte: "le pilot de la Factory" };
  const journal = lireJsonl(join(ici, "forge", "ledger.jsonl"));
  let profil = null;
  try { const p = JSON.parse(readFileSync(join(ici, "forge", "PROFIL.json"), "utf8")); profil = p.type || p.profil || null; } catch { /* sans profil */ }
  const ouverts = [];
  for (const e of journal) {
    if (e.type === "run_open") ouverts.push(e.run || "run");
    if (e.type === "run_close") ouverts.pop();
  }
  if (ouverts.length) return { situation: "run", texte: `run en cours (${ouverts[ouverts.length - 1]})`, profil };
  let fichiers = 0;
  try { for (const d of readdirSync(ici)) if (!HORS_CODE.has(d) && !/^(README|LISEZMOI|CLAUDE|AGENTS)\.md$/i.test(d) && !d.startsWith(".")) fichiers++; } catch { /* illisible */ }
  if (journal.length) return { situation: "existant", texte: "produit existant, aucun run ouvert", profil };
  return fichiers ? { situation: "existant", texte: "code présent, aucun run ouvert", profil } : { situation: "neuf", texte: "neuf, aucun run ouvert", profil };
}

const MOTIFS_SITUATION = {
  neuf: [/^cr[ée]er un produit/i, /^concevoir pour un type/i, /^obtenir un conseil/i],
  existant: [/^faire [ée]voluer/i, /^auditer le produit/i, /^tester et corriger/i],
  run: [/^tester et corriger/i, /^revoir le design/i, /^d[ée]ployer/i],
  pilot: [/^cr[ée]er un produit/i, /^obtenir un conseil/i, /^auditer le produit/i],
};
/** Trois phrases d'intention LUES dans le tableau de routage de references/ACCUEIL.md, jamais recopiées ici. */
export function phrasesIntention(pilot, situation) {
  let texte = "";
  try { texte = readFileSync(join(pilot, "references", "ACCUEIL.md"), "utf8"); } catch { return []; }
  const section = texte.split(/\n(?=## )/).find((b) => /^## Routage intention/m.test(b)) || "";
  const intentions = section.split(/\r?\n/).filter((l) => /^\|/.test(l) && !/^\|[\s:|-]+\|?\s*$/.test(l)).slice(1)
    .map((l) => l.split("|")[1].replace(/\*\*/g, "").trim());
  const motifs = MOTIFS_SITUATION[situation] || MOTIFS_SITUATION.neuf;
  return motifs.map((m) => intentions.find((i) => m.test(i))).filter(Boolean)
    .map((i) => `« Je veux ${i.split(/\s[(—]/)[0].replace(/[,;.]\s*$/, "").trim()} : … »`);
}

/** Cinq services prouvés du catalogue, pris dans les forges que l'utilisateur n'a pas encore mobilisées. */
export function servicesUtiles(pilot, ids, n = 5) {
  const deja = new Set(FORGES.filter((f) => ids.has(idForge(f))));
  const pris = new Set(), r = [];
  for (const s of lireJsonl(join(pilot, "catalogues", "catalogue.jsonl"))) {
    if (!s.id || !s.forge || !/^prouv/i.test(String(s.statut || ""))) continue;
    const f = forgesNommees(s.forge)[0];
    if (!f || deja.has(f) || pris.has(f)) continue;
    pris.add(f);
    r.push({ id: s.id, forge: f, nom: s.nom, intention: s.intention });
    if (r.length >= n) break;
  }
  return r;
}

// ---------------------------------------------------------------------------------------------------------
// Calcul complet
// ---------------------------------------------------------------------------------------------------------
export function calculer({ pilot = PILOT_PAR_DEFAUT, cwd = process.cwd(), racine = null, dir = dossierUtilisateur(), ecrire = true, transcripts = dossierTranscripts() } = {}) {
  const projets = projetsDuPoste(racine || dirname(resolve(pilot)), [cwd]);
  const carte = jalonsDuPoste(projets);
  const fichier = join(dir, "progression.json");
  const locale = lireProgression(fichier);
  const canal = lireCanal(dir);
  let distante = vide(), canalEtat = null;
  if (canal) {
    const f = join(canal, FICHIER_CANAL);
    if (existsSync(f)) { distante = lireProgression(f); delete distante.boussole_servie; canalEtat = "lu"; } else canalEtat = existsSync(canal) ? "vide" : "introuvable";
  }
  const duPoste = { ...vide(), jalons: [...carte].map(([id, v]) => ({ id, le: v.le, preuve: v.preuve })) };
  const avant = new Set((locale.jalons || []).map((j) => j.id));
  let p = fusionner(fusionner(locale, distante), duPoste);
  const luAvant = p.historique_lu_le || null;
  if (transcripts && !p.jalons.some((j) => j.id === "J-07")) {
    const h = skillDansHistorique(transcripts, luAvant);
    if (h.trouve) { carte.set("J-07", { le: h.trouve.le, preuve: "appel de skill (transcription de session)" }); p = fusionner(p, { jalons: [{ id: "J-07", le: h.trouve.le, preuve: "appel de skill (transcription de session)" }] }); }
    if (h.lu_jusqu_au) p.historique_lu_le = h.lu_jusqu_au;
  }
  const prouvesIci = new Set(carte.keys());
  const repris = p.jalons.filter((j) => !prouvesIci.has(j.id) && (distante.jalons || []).some((d) => d.id === j.id)).length;
  const ids = new Set(p.jalons.map((j) => j.id));
  const prouve = niveauProuve(ids);
  let niveau = prouve, statut = repris && niveauProuve(prouvesIci) < prouve ? "prouvé sur un autre poste" : "prouvé";
  if (p.niveau_annonce && p.niveau_annonce > prouve) { niveau = p.niveau_annonce; statut = "annoncé"; }
  const vierge = !ids.size && !p.niveau_annonce && !p.debutant && !canal;
  // TF-2944 (05/12/2026) : la date de la question unique mesurait l'injection au relevé d'ouverture, pas son affichage ; une session fermée avant sa
  // première réponse la consommait sans l'avoir montrée. Le calcul dit seulement qu'elle est due ; `servirPremierTour` la sert avec la boussole et la note.
  const poserQuestion = vierge && !p.question_posee_le;
  p.niveau = niveau;
  p.note = noteSur100(ids.size);
  const change = p.jalons.some((j) => !avant.has(j.id)) || locale.niveau !== p.niveau || locale.note !== p.note
    || (locale.historique_lu_le || null) !== (p.historique_lu_le || null);
  if (change) p.mise_a_jour = new Date().toISOString();
  let ecrit = false, envoye = false;
  // Mandat du 30/11/2026 : l'écriture locale passe par le verrou, relit et fusionne ; la copie du dossier synchronisé se met à jour
  // aussi quand elle ignore des astuces vues ou la coupure, sans quoi un autre poste resservirait une astuce déjà vue.
  const vuesDe = (x) => (x.astuces_vues || []).map((v) => v.id).sort().join();
  const canalEnRetard = canalEtat === "lu" && (vuesDe(distante) !== vuesDe(p) || (distante.astuces_etat || null) !== (p.astuces_etat || null));
  if (ecrire && (change || !existsSync(fichier))) {
    const r = ecrireProgression(dir, (relue) => { const f = fusionner(relue, p); f.niveau = p.niveau; f.note = noteSur100(f.jalons.length); return f; });
    ecrit = r.ecrit;
  }
  if (ecrire && canal && existsSync(canal) && (change || canalEtat !== "lu" || canalEnRetard)) { const { boussole_servie: _propreAuPoste, ...pCanal } = p; envoye = ecrireJson(join(canal, FICHIER_CANAL), pCanal); }
  const etat = etatProjet(cwd, pilot);
  const manquants = JALONS.filter((j) => !ids.has(j.id));
  return { pilot, projets: projets.length, progression: p, ids, niveau, prouve, statut, note: p.note, jalons_prouves: ids.size,
    repris, canal, canal_etat: canalEtat, ecrit, envoye, vierge, poser_question: poserQuestion, etat, manquants, prochain: prochainJalon(manquants, niveau, etat.situation),
    phrases: phrasesIntention(pilot, etat.situation), services: servicesUtiles(pilot, ids) };
}

// ---------------------------------------------------------------------------------------------------------
// L'astuce « Le saviez-vous ? » (mandat du 30/11/2026, partie B ; fréquence : D-249 (a), une fois par session neuve)
// ---------------------------------------------------------------------------------------------------------
/**
 * LE FAIT. Une demande du porteur du 30/11/2026 : proposer, court, « une astuce, une fonctionnalité, un comportement de la Factory ou
 * de ses forges en lien avec les utilisations précédentes de l'utilisateur ». Les utilisations se lisent sans rien lire de plus que
 * la boussole : son niveau et ses jalons absents (les forges jamais mobilisées, les types de run jamais joués en sont).
 *
 * LA DONNÉE. `catalogues/astuces.jsonl`, une astuce par ligne : id, texte (45 mots au plus depuis D-261 (a) du 01/12/2026, qui nomme le geste), domaine, niveaux,
 * signal (`jalon_absent:J-NN` ou `toujours`), preuve typée (chemin, skill ou documentation), source, verifie_le, apport (factory et forges). Aucune astuce n'est
 * composée en séance ; aucune commande du catalogue ne s'exécute ; seule une preuve chemin ou skill se vérifie en servant, par
 * existence locale. Le juge du catalogue : oracles/oracle-astuces.mjs.
 *
 * LA SÉLECTION. Parmi les astuces au signal vrai, au niveau couvert, jamais vues, vérifiées depuis 90 jours au plus (90 compris) et à
 * la preuve résolue : les `jalon_absent` d'abord, puis les `toujours`. Dans chaque classe, le plancher le plus haut passe devant (le
 * plus petit des `niveaux` : une astuce écrite pour les niveaux 4 et 5 avant une astuce ouverte dès le niveau 1), puis l'ordre du
 * fichier. Rien d'éligible : aucune ligne.
 *
 * LE GRADUÉ (demande du porteur du 01/12/2026). Au niveau 5, à 97/100, la boussole servait « où en suis-je ? », /clear et /compact :
 * toutes les astuces `toujours` couvraient les cinq niveaux et sortaient dans l'ordre du fichier, celles de débutant en tête. Un expert
 * attend un geste qu'il ne connaît pas. Le plancher ordonne ici ; la règle AS8 de oracles/oracle-astuces.mjs interdit au catalogue
 * une astuce `toujours` qui couvre le niveau 5 sans commencer au niveau 4 au plus tôt.
 */
export const FICHIER_ASTUCES = join("catalogues", "astuces.jsonl");
export const DELAI_VERIFICATION_JOURS = 90;
export const astucesCoupees = (p) => p?.astuces_etat === "off";
const dateDuJour = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });

/** Les astuces du référentiel du pilot, dans l'ordre du fichier ; une ligne illisible ou incomplète est sautée (l'oracle la juge). */
export function lireAstuces(pilot = PILOT_PAR_DEFAUT) {
  return lireJsonl(join(pilot, FICHIER_ASTUCES)).filter((a) => a && typeof a.id === "string" && typeof a.texte === "string"
    && Array.isArray(a.niveaux) && typeof a.signal === "string" && a.preuve && typeof a.preuve === "object");
}

/** La preuve d'une astuce se résout-elle sur ce poste ? Chemin : un fichier du parc (racine = parent du pilot) ; skill : un skill installé ; documentation : non vérifiée en servant. */
export function preuveResolue(astuce, { pilot = PILOT_PAR_DEFAUT, env = process.env } = {}) {
  const p = astuce?.preuve || {};
  const valeur = String(p.valeur || "");
  if (p.type === "chemin") return Boolean(valeur) && !/(^|[\\/])\.\.([\\/]|$)/.test(valeur) && existsSync(join(dirname(resolve(pilot)), valeur));
  if (p.type === "skill") { const d = skillsInstalles(env).chemin; return Boolean(d && /^[a-z0-9][a-z0-9-]*$/i.test(valeur)) && existsSync(join(d, valeur, "SKILL.md")); }
  if (p.type === "documentation") return true;
  return false;
}

const joursEntre = (de, a) => Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`)) / 86400000);
/** Les astuces éligibles, dans l'ordre de service : `jalon_absent` d'abord, puis `toujours` ; dans chacune, le plancher le plus haut d'abord, puis l'ordre du fichier. */
export function astucesEligibles(astuces, { niveau, ids = new Set(), vues = new Set(), aujourdhui = dateDuJour(), pilot = PILOT_PAR_DEFAUT, env = process.env } = {}) {
  const classe = (a) => (/^jalon_absent:J-\d{2}$/.test(a.signal) ? 0 : a.signal === "toujours" ? 1 : -1);
  const signalVrai = (a) => (classe(a) === 0 ? !ids.has(a.signal.slice("jalon_absent:".length)) : classe(a) === 1);
  const frais = (a) => /^\d{4}-\d{2}-\d{2}$/.test(String(a.verifie_le || "")) && joursEntre(a.verifie_le, aujourdhui) >= 0 && joursEntre(a.verifie_le, aujourdhui) <= DELAI_VERIFICATION_JOURS;
  const retenues = astuces.filter((a) => signalVrai(a) && a.niveaux.includes(niveau) && !vues.has(a.id) && frais(a) && preuveResolue(a, { pilot, env }));
  // Tri stable (Array.prototype.sort l'est depuis ES2019) : à plancher égal, l'ordre du fichier reste.
  const parPlancher = (liste) => liste.map((a, i) => ({ a, i, p: Math.min(...a.niveaux) })).sort((x, y) => y.p - x.p || x.i - y.i).map((x) => x.a);
  return [...parPlancher(retenues.filter((a) => classe(a) === 0)), ...parPlancher(retenues.filter((a) => classe(a) === 1))];
}

/**
 * D-296 (b), 16/12/2026 — LA BOUSSOLE NE SORT QUE SI ELLE A CHANGÉ.
 * Le fait : du 24/11 au 15/12/2026, la même ligne « Boussole — niveau 5 · 97/100 · reste : un run de conseil » ouvre de 6 à 11 réponses par lot.
 * La règle : au premier tour d'une session neuve, la boussole (et l'astuce, qui ne sort qu'avec elle : une astuce notée vue sans être montrée serait
 * perdue) ne s'injecte que si le niveau, la note ou le reste à faire diffère du dernier servi sur CE poste (`boussole_servie` de la progression,
 * écrit sous le verrou avec ce qui est servi, jamais envoyé au dossier synchronisé). Aucun dernier servi (poste neuf, progression d'avant la règle) :
 * elle sort. Verrou non obtenu : elle sort, faute de pouvoir relire ni noter. La question du poste vierge (TF-2944) l'emporte : due, tout sort.
 * Non jugé : le texte « Ce projet : … » et le statut (annoncé, autre poste) ne comptent pas ; la décision nomme le score, le niveau et le reste.
 * Un dernier servi noté avant l'affichage vaut comme la vue de l'astuce : un arrêt du hook entre les deux le perd, perte acceptée.
 */
export const signatureBoussole = (e) => ({ niveau: e.niveau, note: e.note, reste: (e.manquants || []).map((j) => j.id) });
export const memeBoussole = (x, y) => Boolean(x && y) && x.niveau === y.niveau && x.note === y.note
  && Array.isArray(x.reste) && Array.isArray(y.reste) && x.reste.join() === y.reste.join();

/**
 * Le premier tour d'une session neuve : la boussole calculée, puis l'astuce choisie SOUS LE VERROU, sur les vues relues — relire,
 * choisir, noter vue, écrire, puis rendre. Une seule prise du verrou : la progression calculée et l'astuce vue s'écrivent ensemble.
 * Verrou non obtenu : la boussole sort seule, avec le témoin « verrou occupé ». Boussole inchangée depuis la dernière servie (D-296 (b), `signatureBoussole`) :
 * rien ne sort, ni ligne ni astuce. Rend { lignes, astuce, temoin, motif, inchangee? }.
 */
export function servirPremierTour({ pilot = PILOT_PAR_DEFAUT, cwd = process.cwd(), racine = null, dir = dossierUtilisateur(), transcripts = dossierTranscripts(),
  aujourdhui = dateDuJour(), attenteMs = ATTENTE_VERROU_MS, env = process.env } = {}) {
  const e = calculer({ pilot, cwd, racine, dir, transcripts, ecrire: false });
  const lignes = ligneBoussole(e);
  const catalogue = lireAstuces(pilot);
  let choix = null, coupees = false, poserQuestion = false, inchangee = false;
  const signature = signatureBoussole(e);
  const r = ecrireProgression(dir, (relue) => {
    const f = fusionner(relue, e.progression);
    f.niveau = e.progression.niveau; f.note = noteSur100(f.jalons.length);
    if (e.progression.mise_a_jour) f.mise_a_jour = e.progression.mise_a_jour;
    // TF-2944 : la question unique du poste vierge est servie avec la boussole, et sa date s'écrit ici, dans la même écriture que ce qui est servi,
    // jamais au relevé d'ouverture. Relue sous le verrou : deux sessions neuves ensemble ne la servent pas deux fois.
    poserQuestion = Boolean(e.vierge) && !relue.question_posee_le;
    if (poserQuestion) f.question_posee_le = new Date().toISOString();
    // D-296 (b) : le dernier servi se relit sous le verrou, sur la progression du poste (`relue`), jamais sur ce que le calcul sans verrou en a vu :
    // de deux sessions neuves simultanées, la seconde le trouve écrit par la première. La question due fait tout sortir.
    inchangee = !poserQuestion && memeBoussole(relue.boussole_servie, signature);
    if (inchangee) return f;
    f.boussole_servie = { ...signature, le: new Date().toISOString() };
    coupees = astucesCoupees(f);
    if (!coupees) {
      choix = astucesEligibles(catalogue, { niveau: e.niveau, ids: e.ids, vues: new Set((f.astuces_vues || []).map((v) => v.id)), aujourdhui, pilot, env })[0] || null;
      if (choix) f.astuces_vues = [...(f.astuces_vues || []), { id: choix.id, le: aujourdhui }];
    }
    return f;
  }, { attenteMs });
  if (!r.ecrit) return { lignes, astuce: null, question: null, temoin: r.verrou === "obtenu" ? `progression non écrite (${r.erreur || "inconnu"})` : r.verrou, motif: "astuce et question non notées servies, donc non servies", etat: e };
  if (inchangee) return { lignes: [], astuce: null, question: null, temoin: null, motif: "boussole inchangée depuis la dernière servie sur ce poste (D-296 (b))", inchangee: true, etat: e };
  const question = poserQuestion ? QUESTION_POSTE_VIERGE : null;
  if (coupees) return { lignes, astuce: null, question, temoin: null, motif: "astuces coupées (« plus d'astuces »)", etat: e };
  if (!choix) return { lignes, astuce: null, question, temoin: null, motif: "aucune astuce éligible", etat: e };
  return { lignes, astuce: { id: choix.id, texte: choix.texte }, question, temoin: null, motif: null, etat: e };
}

/** La question unique du poste vierge (L-02), servie avec la boussole au premier tour d'une session neuve (TF-2944). */
export const QUESTION_POSTE_VIERGE = "Avez-vous déjà utilisé la Factory ailleurs ? Répondez « non », « oui, niveau <1 à 5> », ou « oui, récupère ma progression »";

/** « plus d'astuces » (`off`) et « remets les astuces » (`on`) : l'état et sa date, fusionnés comme le reste de la progression. */
export function couperAstuces(dir, etat) {
  if (etat !== "off" && etat !== "on") throw new Error(`--astuces attend off ou on, reçu : ${etat}`);
  return modifier(dir, (p) => { p.astuces_etat = etat; p.astuces_etat_le = new Date().toISOString(); });
}

// ---------------------------------------------------------------------------------------------------------
// Rendus
// ---------------------------------------------------------------------------------------------------------
const enSlash = (p) => String(p).replace(/\\/g, "/");
/**
 * LA RÈGLE, EN UNE FORMULE (mandat du 30/11/2026, partie A). Le relevé d'ouverture, la ligne du hook du premier message
 * (oracles/hook-lexique.mjs) et references/BOUSSOLE.md (section 1) la citent mot pour mot ; la recette le vérifie.
 */
export const REGLE_BOUSSOLE = "La boussole s'affiche une fois par session neuve, au premier tour après un démarrage ou un /clear, et seulement si son score, son niveau ou son reste à faire ont changé depuis la dernière fois (D-296 (b)). "
  + "Seul le hook du premier message humain l'injecte ; la reprise, le compactage et les tours suivants ne la redisent pas.";
/**
 * Ce que la boussole dit, selon le niveau (synthèse 20261122a, GO « A1 » du 22/11/2026). Le fait : au niveau 5 et à
 * 87/100, la boussole expliquait encore comment formuler une demande, parce que les phrases d'exemple s'affichaient dans
 * tout produit neuf ou existant, quel que soit le niveau. Désormais : niveaux 1 et 2, phrases d'exemple ; niveau 3, la
 * façon de trancher ; niveau 4, les services des forges jamais mobilisées ; niveau 5, une seule ligne.
 */
export function ligneBoussole(e) {
  const statut = e.statut === "prouvé" ? "" : ` (${e.statut})`;
  if (e.niveau >= 5) {
    const reste = e.manquants || [];
    const liste = reste.length ? `reste : ${reste.slice(0, 3).map((j) => j.court || j.libelle).join(", ")}${reste.length > 3 ? ` et ${reste.length - 3} autres` : ""}` : "tous les jalons sont prouvés";
    return [`Boussole — niveau 5${statut} · ${e.note}/100 · ${liste}.`];
  }
  const lignes = [`Boussole — vous : niveau ${e.niveau}${statut} · ${e.note}/100. Ce projet : ${e.etat.texte}.`];
  if (e.niveau === 2) lignes.push("Dans chaque compte rendu, lisez d'abord le bloc 0 (ce qui a été fait) et le bloc 3 (ce que vous décidez) ; vos livrables sont dans output/.");
  if (e.niveau <= 2 && e.phrases.length) lignes.push(`Dites par exemple : ${e.phrases.join(" · ")}`);
  if (e.niveau === 3) lignes.push("Une décision se tranche par sa lettre collée au numéro, par exemple « 3a ».");
  if (e.niveau === 4 && e.services.length) lignes.push(`Services utiles pour aller plus loin : ${e.services.map((s) => `${s.nom} (forge-${s.forge})`).join(" · ")}.`);
  if (e.prochain) lignes.push(`Prochain jalon : ${e.prochain.libelle} (+${POINTS_PAR_JALON})${e.niveau <= 1 && e.prochain.apport ? ` : ${e.prochain.apport}` : ""}.`);
  return lignes;
}

/** Les lignes du relevé d'ouverture : la boussole POUR INFORMATION (mandat du 30/11/2026 : le hook du premier message la sert), puis les gestes. */
export function lignesReleve(e) {
  const cmd = `node "${enSlash(join(e.pilot, "scripts", "boussole.mjs"))}"`;
  const out = ["", "## Boussole de l'utilisateur (references/BOUSSOLE.md, lots L-01 à L-06 du 21/11/2026)", ...ligneBoussole(e).map((l) => `> ${l}`),
    `- Pour information, sans la recopier : ${REGLE_BOUSSOLE} « où en suis-je ? » appelle le skill \`ou-en-suis-je\` (\`${cmd} --detail\`) ; « plus d'astuces » : \`${cmd} --astuces off\`, « remets les astuces » : \`--astuces on\`.`,
    `- L'utilisateur annonce son niveau (« j'ai déjà mené trois runs ») : joue \`${cmd} --annoncer <1-5>\` ; il demande de récupérer sa progression : \`${cmd} --recuperer\`, et \`--declarer-canal "<dossier synchronisé>"\` s'il nomme son dossier Drive, OneDrive ou Dropbox.`];
  if (e.poser_question) out.push("- **Poste vierge** (aucune trace, aucune progression) : la question « Avez-vous déjà utilisé la Factory ailleurs ? » est servie avec la boussole par le hook du premier message de la session neuve, et notée posée à ce moment seulement ; ne la pose pas depuis ce relevé. Elle ne sera plus posée une fois servie.");
  if (e.canal && e.canal_etat === "introuvable") out.push(`- Dossier de progression synchronisé introuvable sur ce poste : ${enSlash(e.canal)} — rien n'a été lu ni envoyé.`);
  return out;
}

export function detail(e) {
  const p = e.progression;
  const l = [`Où en êtes-vous — ${new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris" })}`, "",
    `Niveau ${e.niveau} sur 5 — ${NIVEAUX[e.niveau].nom}${e.statut === "prouvé" ? "" : ` (${e.statut})`} · note ${e.note}/100 (${e.jalons_prouves} jalons prouvés sur ${JALONS.length}).`,
    `Ce projet : ${e.etat.texte}.`, "", "Jalons prouvés :"];
  for (const j of p.jalons) l.push(`  · ${j.id} ${PAR_ID.get(j.id).libelle} — le ${j.le} (${j.preuve})`);
  if (!p.jalons.length) l.push("  · aucun pour l'instant");
  if (e.prochain) l.push("", `Prochain jalon : ${e.prochain.libelle} (+${POINTS_PAR_JALON})${e.prochain.apport ? ` : ${e.prochain.apport}` : ""}.`);
  if (e.services.length) l.push("", "Services utiles pour vos prochains jalons :", ...e.services.map((s) => `  · ${s.nom} (forge-${s.forge}) : ${s.intention}`));
  if (e.niveau <= 2 && e.phrases.length) l.push("", `Pour commencer sur ce projet, dites par exemple : ${e.phrases.join(" · ")}`);
  l.push("", e.canal ? `Progression synchronisée avec : ${enSlash(e.canal)} (${e.canal_etat}).` : "Progression non synchronisée : dites « récupère ma progression depuis <dossier Drive> » pour la partager entre vos postes.");
  return l.join("\n");
}

/**
 * L-06 — LES PRÉFÉRENCES DE L'UTILISATEUR REMPLACENT CELLES DU PORTEUR quand il en a écrit (GO « Go L01 à L06 » du 21/11/2026).
 * Le fait : `references/PREFERENCES-PORTEUR.md` se chargeait à chaque ouverture, au pilot et chez les produits, quel que soit
 * l'utilisateur du poste ; un nouveau venu héritait de règles personnelles du porteur (« seul le compte du porteur publie »).
 * Le fichier de l'utilisateur vit hors de tout dépôt, dans son dossier `~/.digit-ai` : il ne voyage pas avec le pilot.
 */
export function fichierPreferences(pilot, dir = dossierUtilisateur()) {
  const perso = join(dir, "PREFERENCES-UTILISATEUR.md");
  if (existsSync(perso)) return { chemin: perso, titre: `Préférences de l'utilisateur (L-06, ${enSlash(perso)})`, utilisateur: true };
  const porteur = join(pilot, "references", "PREFERENCES-PORTEUR.md");
  return existsSync(porteur) ? { chemin: porteur, titre: "Préférences du porteur (T1, TF-1946 — references\\PREFERENCES-PORTEUR.md)", utilisateur: false } : null;
}

// ---------------------------------------------------------------------------------------------------------
// Gestes de l'utilisateur
// ---------------------------------------------------------------------------------------------------------
function modifier(dir, f) {
  // Mandat du 30/11/2026 : sous le verrou, sur la progression relue. Sans écriture (FORGE_SANS_OBSERVATION, verrou occupé), le geste
  // s'applique à la copie rendue, comme avant ; un verrou occupé se dit sur la sortie d'erreur, jamais en silence.
  const r = ecrireProgression(dir, (p) => { f(p); p.mise_a_jour = new Date().toISOString(); return p; });
  if (r.ecrit) return r.progression;
  if (r.verrou !== "sans observation") process.stderr.write(`[boussole] progression non écrite (${r.verrou}${r.erreur ? `, ${r.erreur}` : ""})\n`);
  const p = lireProgression(join(dir, "progression.json"));
  f(p); p.mise_a_jour = new Date().toISOString();
  return p;
}
export const annoncer = (dir, n) => modifier(dir, (p) => { p.niveau_annonce = Math.max(1, Math.min(5, Number(n) || 1)); p.annonce_le = new Date().toISOString(); delete p.debutant; });
export const debutant = (dir) => modifier(dir, (p) => { p.debutant = true; delete p.niveau_annonce; });
/** Une annonce contredite par l'usage redescend d'un niveau ; elle disparaît quand elle rejoint le prouvé. */
export function contredire(dir, prouve) {
  return modifier(dir, (p) => {
    if (!p.niveau_annonce) return;
    p.niveau_annonce -= 1;
    if (p.niveau_annonce <= prouve) delete p.niveau_annonce;
    p.contredit_le = new Date().toISOString();
  });
}
export function noter(dir, id, preuve = "hook") {
  if (!PAR_ID.has(id)) throw new Error(`jalon inconnu : ${id}`);
  return modifier(dir, (p) => { if (!p.jalons.some((j) => j.id === id)) p.jalons.push({ id, libelle: PAR_ID.get(id).libelle, le: new Date().toISOString().slice(0, 10), preuve }); });
}
export function declarerCanal(dir, dossier) {
  if (!existsSync(dossier)) throw new Error(`dossier synchronisé introuvable : ${dossier}`);
  return ecrireJson(join(dir, "canal.json"), { dossier: resolve(dossier), declare_le: new Date().toISOString() });
}

// ---------------------------------------------------------------------------------------------------------
// Ligne de commande
// ---------------------------------------------------------------------------------------------------------
const EST_CLI = Boolean(process.argv[1]) && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();
if (EST_CLI) {
  const a = process.argv.slice(2);
  const val = (o) => { const i = a.indexOf(o); return i >= 0 ? a[i + 1] : null; };
  const pilot = val("--pilot") || PILOT_PAR_DEFAUT;
  const cwd = val("--cwd") || process.cwd();
  const racine = val("--racine");
  const dir = dossierUtilisateur();
  try {
    if (a.includes("--annoncer")) { annoncer(dir, val("--annoncer")); }
    if (a.includes("--debutant")) debutant(dir);
    if (a.includes("--declarer-canal")) declarerCanal(dir, val("--declarer-canal"));
    if (a.includes("--noter")) noter(dir, val("--noter"), val("--preuve") || "hook");
    if (a.includes("--contredire")) { const e0 = calculer({ pilot, cwd, racine, dir, ecrire: false, transcripts: null }); contredire(dir, e0.prouve); }
    if (a.includes("--astuces")) {
      const etat = val("--astuces");
      couperAstuces(dir, etat);
      process.stdout.write(etat === "off" ? "Astuces « Le saviez-vous ? » coupées : « remets les astuces » les rallume (--astuces on).\n"
        : "Astuces « Le saviez-vous ? » rallumées : une au plus par session neuve, sous la boussole.\n");
      process.exit(0);
    }
    const e = calculer({ pilot, cwd, racine, dir });
    if (a.includes("--json")) process.stdout.write(JSON.stringify({ ...e, ids: [...e.ids] }, null, 1) + "\n");
    else if (a.includes("--detail") || a.includes("--recuperer")) {
      if (a.includes("--recuperer") && !e.canal) process.stdout.write("Aucun dossier synchronisé déclaré : nommez-le (« récupère ma progression depuis <dossier> »), la session jouera --declarer-canal \"<dossier>\".\n\n");
      process.stdout.write(detail(e) + "\n");
    } else if (a.some((x) => ["--annoncer", "--debutant", "--contredire", "--noter", "--declarer-canal"].includes(x))) process.stdout.write(ligneBoussole(e).join("\n") + "\n");
    else process.stdout.write(lignesReleve(e).join("\n") + "\n");
    process.exit(0);
  } catch (err) {
    process.stderr.write(`[boussole] ${String(err?.message || err)}\n`);
    process.exit(1);
  }
}
