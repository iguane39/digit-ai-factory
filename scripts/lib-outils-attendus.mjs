#!/usr/bin/env node
// lib-outils-attendus.mjs — les outils qu'une forge attend sur le poste, lus au référentiel daté
// `references/OUTILS-ATTENDUS.json` et cherchés au chemin (ACT-07, TF-3338).
//
// POURQUOI. Le 23/12/2026, 5 outils attendus par 4 forges manquaient au chemin du poste (jq, semgrep, zap,
// osv-scanner, conftest) et rien ne le disait à l'ouverture : l'absence se découvrait quand un contrôle se
// taisait ou rendait SKIP. `bootstrap.mjs` lit ce référentiel à chaque exécution (loi n° 4 : une donnée
// volatile est une donnée, datée et sourcée, pas une liste en dur) et dit en une ligne chaque outil absent.
//
// LA PRÉSENCE SE LIT SANS LANCER DE PROCESSUS. Parcours du chemin, un fichier par candidat : `where` ou
// `command -v` coûtent un processus par outil, et un `--version` « pour voir » confond une commande absente
// avec une commande qui sort en 1 (défaut constaté chez forge-websec le 14/08/2026). Sous Windows, un nom sans
// extension se cherche avec chaque extension de PATHEXT ; un nom qui porte une extension (`zap.bat`,
// `zap-baseline.py`) se cherche tel quel.
//
// Usage : node scripts/lib-outils-attendus.mjs [--json] [--verifier-sources [--racine <parc>]]
//   (sans option)       relève les outils attendus au chemin du poste, exit 0
//   --verifier-sources  relit, dans chaque forge du parc, la ligne que le référentiel cite : exit 1 si
//                       une ligne ne contient plus le mot attendu (le référentiel est alors à relire)
// Env : BOOTSTRAP_OUTILS_REFERENTIEL  chemin d'un autre référentiel (recette)
//       BOOTSTRAP_OUTILS_CHEMIN       chemin de recherche à la place de PATH (recette)

import { existsSync, readFileSync, readdirSync, statSync, accessSync, constants } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
export const CHEMIN_REFERENTIEL = path.join(ICI, "..", "references", "OUTILS-ATTENDUS.json");
export const SCHEMA = "pilot/outils-attendus@1";
const ATTENTES = ["appelee", "a_envelopper"];
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const dateValide = (s) => typeof s === "string" && ISO.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;

/** Les défauts de forme d'un référentiel déjà lu ; liste vide = exploitable. */
export function defautsReferentiel(ref) {
  const d = [];
  if (!ref || typeof ref !== "object" || Array.isArray(ref)) return ["le contenu n'est pas un objet"];
  if (ref.schema !== SCHEMA) d.push(`schéma « ${ref.schema} » au lieu de « ${SCHEMA} »`);
  for (const cle of ["date", "verifie_le", "revue_prevue"]) {
    if (!(cle in ref)) d.push(`clé « ${cle} » absente`);
    else if (!dateValide(ref[cle])) d.push(`« ${cle} » n'est pas une date AAAA-MM-JJ`);
  }
  if (!Array.isArray(ref.outils) || !ref.outils.length) { d.push("liste « outils » absente ou vide"); return d; }
  ref.outils.forEach((o, i) => {
    const qui = o && typeof o.nom === "string" && o.nom ? o.nom : `outils[${i}]`;
    if (!o || typeof o !== "object") { d.push(`${qui} : entrée illisible`); return; }
    if (typeof o.nom !== "string" || !o.nom) d.push(`${qui} : « nom » absent`);
    if (!Array.isArray(o.executables) || !o.executables.length || !o.executables.every((e) => typeof e === "string" && e)) d.push(`${qui} : « executables » absent ou vide`);
    if (!ATTENTES.includes(o.attente)) d.push(`${qui} : « attente » vaut « ${o.attente} », attendu ${ATTENTES.join(" ou ")}`);
    if (typeof o.consequence !== "string" || !o.consequence) d.push(`${qui} : « consequence » absente`);
    for (const cle of ["repli", "installation"]) if (!(cle in o) || (o[cle] !== null && typeof o[cle] !== "string")) d.push(`${qui} : « ${cle} » doit être un texte ou null`);
    if (!Array.isArray(o.forges) || !o.forges.length) { d.push(`${qui} : aucune forge qui l'attende`); return; }
    for (const f of o.forges) {
      if (!f || typeof f.nom !== "string" || !f.nom) { d.push(`${qui} : forge sans nom`); continue; }
      if (!Array.isArray(f.fondements) || !f.fondements.length) { d.push(`${qui} / ${f.nom} : aucun fondement (fichier et ligne)`); continue; }
      for (const x of f.fondements) {
        if (!x || typeof x.fichier !== "string" || !x.fichier || !Number.isInteger(x.ligne) || x.ligne < 1 || typeof x.contient !== "string" || !x.contient) d.push(`${qui} / ${f.nom} : fondement sans fichier, ligne ou mot attendu`);
      }
    }
  });
  return d;
}

/** Lit et juge un référentiel. Rend { etat: "ok" | "absent" | "illisible" | "invalide", referentiel, detail }. */
export function lireReferentiel(chemin = process.env.BOOTSTRAP_OUTILS_REFERENTIEL || CHEMIN_REFERENTIEL) {
  if (!existsSync(chemin)) return { etat: "absent", referentiel: null, detail: `${chemin} est absent`, chemin };
  let ref;
  try { ref = JSON.parse(readFileSync(chemin, "utf8").replace(/^\uFEFF/, "")); }
  catch (e) { return { etat: "illisible", referentiel: null, detail: String(e.message || e).slice(0, 160), chemin }; }
  const defauts = defautsReferentiel(ref);
  if (defauts.length) return { etat: "invalide", referentiel: null, detail: defauts.slice(0, 3).join(" ; ") + (defauts.length > 3 ? ` ; … (${defauts.length} défauts)` : ""), chemin };
  return { etat: "ok", referentiel: ref, detail: "", chemin };
}

/** Les dossiers du chemin de recherche, sans guillemets ni vides. */
export function dossiersDuChemin(chemin, plateforme = process.platform) {
  const sep = plateforme === "win32" ? ";" : ":";
  return String(chemin || "").split(sep).map((d) => d.trim().replace(/^"(.*)"$/, "$1")).filter(Boolean);
}

/** Les noms de fichier qu'un exécutable peut avoir dans un dossier du chemin. */
export function candidats(nom, { plateforme = process.platform, pathext } = {}) {
  if (plateforme !== "win32") return [nom];
  if (/\.[A-Za-z0-9]+$/.test(nom)) return [nom];
  const exts = String(pathext || ".COM;.EXE;.BAT;.CMD").split(";").map((e) => e.trim()).filter(Boolean);
  return exts.map((e) => nom + e);
}

const estExecutable = (fichier, plateforme) => {
  try {
    if (!statSync(fichier).isFile()) return false;
    if (plateforme !== "win32") accessSync(fichier, constants.X_OK);
    return true;
  } catch { return false; }
};

/** Les noms que contient un dossier, une seule lecture par dossier (clés en minuscules sous Windows, où la casse ne compte pas). */
function nomsDuDossier(dossier, plateforme, cache) {
  if (cache.has(dossier)) return cache.get(dossier);
  let noms = new Map();
  try {
    for (const n of readdirSync(dossier)) noms.set(plateforme === "win32" ? n.toLowerCase() : n, n);
  } catch { noms = new Map(); } // dossier absent ou illisible : il ne contient rien
  cache.set(dossier, noms);
  return noms;
}

/**
 * Le fichier d'un exécutable trouvé au chemin, ou null. Aucun processus lancé.
 * Un dossier du chemin se lit UNE fois (`cache`) : 38 dossiers × 49 noms candidats faisaient 1 862 appels
 * `stat` et 530 ms mesurés le 23/12/2026 ; une lecture par dossier tient sous la seconde exigée à l'ouverture.
 * `existe` remplace la lecture du disque (recette de la logique des candidats).
 */
export function trouverAuChemin(nom, { chemin = process.env.BOOTSTRAP_OUTILS_CHEMIN ?? process.env.PATH, plateforme = process.platform, pathext = process.env.PATHEXT, existe, cache = new Map() } = {}) {
  const ps = plateforme === "win32" ? path.win32 : path.posix;
  for (const dossier of dossiersDuChemin(chemin, plateforme)) {
    for (const c of candidats(nom, { plateforme, pathext })) {
      const f = ps.join(dossier, c);
      if (existe) { if (existe(f)) return f; continue; }
      const reel = nomsDuDossier(dossier, plateforme, cache).get(plateforme === "win32" ? c.toLowerCase() : c);
      if (reel !== undefined && estExecutable(ps.join(dossier, reel), plateforme)) return ps.join(dossier, reel);
    }
  }
  return null;
}

/** Relève chaque outil du référentiel : présent (avec son fichier) ou absent. */
export function releverOutils(referentiel, options = {}) {
  const presents = [], absents = [];
  const cache = options.cache || new Map();
  for (const o of referentiel.outils) {
    let trouve = null;
    for (const e of o.executables) { trouve = trouverAuChemin(e, { ...options, cache }); if (trouve) break; }
    (trouve ? presents : absents).push(trouve ? { ...o, trouve } : o);
  }
  return { presents, absents };
}

/** Le jour du référentiel est-il passé ? `jour` en AAAA-MM-JJ, par défaut celui du poste. */
export function revuePerimee(referentiel, jour = new Date().toLocaleDateString("sv-SE")) {
  return referentiel.revue_prevue < jour;
}

/** La phrase d'une ligne [avert] pour un outil absent (sans le statut). */
export function phraseOutilAbsent(o) {
  const forges = o.forges.map((f) => f.nom).join(", ");
  const attendu = o.attente === "a_envelopper"
    ? `attendu par ${forges} pour être enveloppé, pas encore appelé`
    : `attendu par ${forges}`;
  return `outil absent du chemin : ${o.nom} — ${attendu} ; sans lui : ${o.consequence}`
    + (o.repli ? ` ; repli prévu : ${o.repli}` : "")
    + (o.installation ? ` ; installation : ${o.installation}` : "")
    + " — n'affecte pas le verdict du poste";
}

/** Relit, dans le parc, la ligne que chaque fondement cite. Rend { verifies, ecarts, nonJuges }. */
export function verifierSources(referentiel, racine) {
  const ecarts = [], nonJuges = [];
  let verifies = 0;
  for (const o of referentiel.outils) for (const f of o.forges) {
    const dossier = path.join(racine, f.nom);
    if (!existsSync(dossier)) { nonJuges.push(`${o.nom} / ${f.nom} : dépôt absent de ${racine}`); continue; }
    for (const x of f.fondements) {
      const fichier = path.join(dossier, x.fichier);
      if (!existsSync(fichier)) { ecarts.push(`${o.nom} / ${f.nom} : ${x.fichier} n'existe plus`); continue; }
      const lignes = readFileSync(fichier, "utf8").split(/\r?\n/);
      const texte = lignes[x.ligne - 1];
      if (texte === undefined) ecarts.push(`${o.nom} / ${f.nom} : ${x.fichier} n'a que ${lignes.length} lignes, la ligne ${x.ligne} est citée`);
      else if (!texte.toLowerCase().includes(x.contient.toLowerCase())) ecarts.push(`${o.nom} / ${f.nom} : ${x.fichier}:${x.ligne} ne contient plus « ${x.contient} »`);
      else verifies++;
    }
  }
  return { verifies, ecarts, nonJuges };
}

// ---- ligne de commande -----------------------------------------------------------------------------------
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  const lu = lireReferentiel();
  if (lu.etat !== "ok") { console.error(`référentiel ${lu.etat} : ${lu.detail}`); process.exit(2); }
  if (args.includes("--verifier-sources")) {
    const i = args.indexOf("--racine");
    const racine = path.resolve(i >= 0 ? args[i + 1] : (process.env.FORGE_ROOT || path.join(ICI, "..", "..")));
    const r = verifierSources(lu.referentiel, racine);
    if (json) console.log(JSON.stringify(r));
    else {
      for (const n of r.nonJuges) console.log(`  NON JUGÉ — ${n}`);
      for (const e of r.ecarts) console.log(`  ÉCART — ${e}`);
      console.log(`${r.ecarts.length ? "FAIL" : "PASS"} — ${r.verifies} fondement(s) relu(s) dans ${racine}, ${r.ecarts.length} écart(s), ${r.nonJuges.length} non jugé(s)`);
    }
    process.exit(r.ecarts.length ? 1 : 0);
  }
  const t0 = process.hrtime.bigint();
  const r = releverOutils(lu.referentiel);
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  if (json) console.log(JSON.stringify({ presents: r.presents.map((o) => o.nom), absents: r.absents.map((o) => o.nom), ms }));
  else {
    for (const o of r.presents) console.log(`[ok] ${o.nom} — ${o.trouve}`);
    for (const o of r.absents) console.log(`[avert] ${phraseOutilAbsent(o)}`);
    console.log(`${r.presents.length} présent(s), ${r.absents.length} absent(s), relevé en ${ms.toFixed(1)} ms`);
  }
}
