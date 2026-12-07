#!/usr/bin/env node
/**
 * rejouer-livrables-recents.mjs — UNE RÈGLE NOUVELLE D'UN ORACLE REFUSE UN LIVRABLE DÉJÀ REMIS PASS, ET LE PRODUIT
 * DOIT LE SAVOIR (TF-3130, décision R-58 du 07/12/2026, retour RP-239 de digit-ai-marketing).
 *
 * LE FAIT. Un deck, jugé CONFORME le 01/12/2026, a rendu 12 constats majeurs le 06/12/2026 : une règle de
 * `oracle-document-imprime` était née entre-temps, et rien ne rejouait les livrables remis pour le dire au
 * produit. Le défaut a été vu 5 jours plus tard, par hasard. `relever-empreintes-skills.mjs` voit déjà, à chaque
 * ouverture, qu'une règle du socle a changé (TF-0788) ; il ne disait pas ce que ce changement fait aux livrables.
 *
 * CE QUE FAIT CE SCRIPT. À un changement d'empreinte, l'ouverture le lance DÉTACHÉ (le hook d'ouverture ne l'attend
 * pas). Il choisit, sous `output\`, la DERNIÈRE version de chaque livrable écrit dans les 7 derniers jours qui porte un
 * compagnon `.oracles.json` au verdict PASS, le rejoue par le lanceur de quality-oracles, et LISTE ceux qui passent
 * de PASS à FAIL, avec le domaine et le constat. Le résultat est une trace d'état machine
 * (`.oracles/rejeu-livrables.json`), que l'ouverture relit et dit en tête de la section « Skills installés ».
 *
 * LECTURE SEULE, et c'est la propriété qui compte. Le lanceur écrit un journal à côté de ce qu'il juge : le rejeu
 * juge donc une COPIE, posée dans un miroir jetable hors du dépôt (même chemin relatif sous `output\`, pour que les
 * règles qui lisent le dossier jugent comme en place), jamais l'original. `output\` et ses compagnons sont intacts
 * (la recette le prouve par empreinte). Le miroir est supprimé à la fin.
 *
 * BORNÉ ET DIT. Le rejeu a un budget (55 s par défaut, 60 s tenus par l'ouverture asynchrone) : les livrables que le
 * budget n'a pas permis de rejouer sont COMPTÉS dans la trace et dits à l'ouverture, jamais passés sous silence.
 *
 * CE QU'IL NE JUGE PAS (déclaré, `NON_JUGE`) : la fidélité du jugement sur une copie au jugement en place (une règle
 * qui lirait un voisin du livrable ou l'histoire git peut différer) ; un livrable sans compagnon ou dont le dernier
 * verdict n'est pas PASS (il n'a pas de « passage de PASS à FAIL ») ; les livrables de plus de 7 jours.
 *
 * Usage :
 *   node scripts\rejouer-livrables-recents.mjs --executer [--racine <dossier>] [--trace <fichier>] [--jours 7] [--budget-s 55] [--runner <run-oracles.mjs>]
 *   node scripts\rejouer-livrables-recents.mjs --lire [--racine <dossier>] [--trace <fichier>]
 * Exit : 0 trace écrite (ou lue), 2 usage ou dossier sans `output\`.
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, copyFileSync, rmSync, renameSync, mkdtempSync } from "node:fs";
import { dirname, join, relative, basename, resolve, sep } from "node:path";
import { tmpdir } from "node:os";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { cheminSkillsInstalles } from "./lib-config-installee.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const PILOT = resolve(join(ICI, ".."));

export const JOURS_PAR_DEFAUT = 7;
export const BUDGET_S_PAR_DEFAUT = 55;
const DELAI_UNE_EXECUTION_S = 40;
const MARGE_VERROU_MS = 5 * 60 * 1000;
export const SCHEMA = "pilot/rejeu-livrables@1";
export const NON_JUGE = [
  "la fidélité du jugement sur une COPIE (miroir jetable, même chemin relatif sous output\\) au jugement en place : une règle qui lirait un voisin du livrable ou l'histoire git peut différer",
  "un livrable sans compagnon `.oracles.json`, ou dont le dernier verdict n'est pas PASS : il n'a pas de « passage de PASS à FAIL » à dire",
  "les livrables de plus de 7 jours, et les versions plus anciennes d'un même livrable (seule la dernière est rejouée)",
];

const lireJson = (f) => { try { const s = readFileSync(f, "utf8"); return JSON.parse(s.charCodeAt(0) === 0xFEFF ? s.slice(1) : s); } catch { return null; } };
export const cheminTrace = (racine) => join(racine, ".oracles", "rejeu-livrables.json");
const cheminVerrou = (trace) => `${trace}.verrou`;

/** Le compagnon `.oracles.json` d'un livrable : sous `.oracles\` (le rangement du dépôt), sinon à côté du fichier. */
export function compagnonDe(racine, rel) {
  const rangé = join(racine, ".oracles", dirname(rel), `${basename(rel)}.oracles.json`);
  if (existsSync(rangé)) return rangé;
  const voisin = join(racine, `${rel}.oracles.json`);
  return existsSync(voisin) ? voisin : null;
}

const NOM_VERSIONNE = /^(.*) - (\d{8})([a-z]{1,2})(\.[^.]+)$/;
const INDEX = new Set(["README.md", "LISEZMOI.md"]);

/**
 * Les livrables à rejouer : sous `output\`, la DERNIÈRE version de chaque livrable (même dossier, même radical, même
 * extension), écrite depuis `jours` jours, portant un compagnon. Rend `{ choisis: [{ rel, mtime, avant }], ecartes: { sansCompagnon, pasPass } }`,
 * du plus récent au plus ancien. Lecture seule.
 */
export function choisirLivrables(racine, { jours = JOURS_PAR_DEFAUT, maintenant = Date.now() } = {}) {
  const sortie = join(racine, "output");
  const derniers = new Map();   // clé du livrable → { rel, ordre, mtime }
  const marcher = (d) => {
    let es = [];
    try { es = readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of es) {
      const p = join(d, e.name);
      if (e.isDirectory()) { if (!e.name.startsWith(".")) marcher(p); continue; }
      if (INDEX.has(e.name) || /\.oracles[\w-]*\.jsonl?$/.test(e.name) || /\.oracles\.json$/.test(e.name)) continue;
      const rel = relative(racine, p).split(sep).join("/");
      const m = NOM_VERSIONNE.exec(e.name);
      const cle = m ? `${dirname(rel)}/${m[1]}${m[4]}` : rel;
      const ordre = m ? `${m[2]}${m[3].padStart(2, "a")}` : "";
      const mtime = statSync(p).mtimeMs;
      const vu = derniers.get(cle);
      if (!vu || ordre > vu.ordre || (ordre === vu.ordre && mtime > vu.mtime)) derniers.set(cle, { rel, ordre, mtime });
    }
  };
  if (existsSync(sortie)) marcher(sortie);
  const limite = maintenant - jours * 86400000;
  const choisis = [];
  const ecartes = { sansCompagnon: 0, pasPass: 0 };
  for (const v of derniers.values()) {
    if (v.mtime < limite) continue;
    const c = compagnonDe(racine, v.rel);
    if (!c) { ecartes.sansCompagnon++; continue; }
    const avant = (lireJson(c) || {}).verdict || null;
    if (avant !== "PASS") { ecartes.pasPass++; continue; }
    choisis.push({ rel: v.rel, mtime: v.mtime, avant });
  }
  choisis.sort((a, b) => b.mtime - a.mtime);
  return { choisis, ecartes };
}

/** Le lanceur de quality-oracles installé : `<skills>/quality-oracles/scripts/run-oracles.mjs`, ou `null`. */
export function lanceurInstalle() {
  try {
    const r = cheminSkillsInstalles();
    const dossier = typeof r === "string" ? r : r && (r.chemin || r.dossier);
    const f = dossier ? join(dossier, "quality-oracles", "scripts", "run-oracles.mjs") : null;
    return f && existsSync(f) ? f : null;
  } catch { return null; }
}

/** Joue le lanceur sur UN fichier (la copie) : `{ verdict, constats[] }` ou `{ erreur }`. Injectable en recette. */
export function jouerLanceur(runner, fichier, { delaiS = DELAI_UNE_EXECUTION_S } = {}) {
  const r = spawnSync(process.execPath, [runner, fichier, "--json", "--no-cache"], { encoding: "utf8", timeout: delaiS * 1000, maxBuffer: 64e6, windowsHide: true });
  if (r.error && r.error.code === "ETIMEDOUT") return { erreur: `délai de ${delaiS} s dépassé` };
  const sortie = r.stdout || "";
  let j = null;
  try { j = JSON.parse(sortie.slice(sortie.indexOf("{"))); } catch { /* dit ci-dessous */ }
  if (!j || !j.verdict) return { erreur: `sortie illisible (exit ${r.status})` };
  const constats = (j.resultats || []).filter((x) => x.verdict === "FAIL")
    .map((x) => `${x.domaine || "?"} : ${String(x.detail || "").replace(/\s+/g, " ").slice(0, 220)}`);
  return { verdict: j.verdict, constats };
}

/**
 * Le rejeu. `jouer(copie, rel)` rend `{ verdict, constats }` ou `{ erreur }` (injectable). Écrit la trace. Rend la trace.
 * Ne touche JAMAIS à `output\` : chaque livrable est copié dans un miroir jetable, jugé là, et le miroir est supprimé.
 */
export function rejouer({ racine, trace = cheminTrace(racine), jours = JOURS_PAR_DEFAUT, budgetS = BUDGET_S_PAR_DEFAUT, jouer, maintenant = () => Date.now(), declencheur = null }) {
  const debut = maintenant();
  const { choisis, ecartes } = choisirLivrables(racine, { jours, maintenant: debut });
  const miroir = mkdtempSync(join(tmpdir(), "rejeu-livrables-"));
  const passesAFail = [];
  const non = { budget: [], erreurs: [], sans_compagnon_pass: ecartes.sansCompagnon, dernier_verdict_pas_pass: ecartes.pasPass };
  let rejoues = 0;
  try {
    for (const c of choisis) {
      if (maintenant() - debut > budgetS * 1000) { non.budget.push(c.rel); continue; }
      const copie = join(miroir, ...c.rel.split("/"));
      mkdirSync(dirname(copie), { recursive: true });
      copyFileSync(join(racine, ...c.rel.split("/")), copie);
      const r = jouer(copie, c.rel);
      if (r.erreur) { non.erreurs.push({ fichier: c.rel, motif: r.erreur }); continue; }
      rejoues++;
      if (r.verdict === "FAIL") passesAFail.push({ fichier: c.rel, avant: c.avant, apres: r.verdict, constats: (r.constats || []).slice(0, 6) });
    }
  } finally { rmSync(miroir, { recursive: true, force: true }); }
  const t = {
    schema: SCHEMA, debut: new Date(debut).toISOString(), fin: new Date(maintenant()).toISOString(), racine, jours, budget_s: budgetS,
    declencheur, choisis: choisis.length, rejoues, passes_a_fail: passesAFail,
    non_rejoues: { faute_de_temps: non.budget, en_erreur: non.erreurs, sans_compagnon: non.sans_compagnon_pass, dernier_verdict_pas_pass: non.dernier_verdict_pas_pass },
    non_juge: NON_JUGE,
  };
  mkdirSync(dirname(trace), { recursive: true });
  const tmp = `${trace}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(t, null, 1) + "\n", "utf8");
  renameSync(tmp, trace);
  return t;
}

const pidVivant = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; } };

/** Faut-il lancer ? Non si un rejeu tourne (verrou vivant et récent). */
export function decisionRejeu(trace, { maintenant = Date.now(), vivant = pidVivant } = {}) {
  const v = lireJson(cheminVerrou(trace));
  if (v && vivant(v.pid) && maintenant - Date.parse(v.ts) <= MARGE_VERROU_MS) return { lancer: false, raison: "en-cours", pid: v.pid };
  return { lancer: true, raison: "a-lancer" };
}

/**
 * Lance le rejeu DÉTACHÉ et rend la main aussitôt (l'ouverture ne l'attend jamais). `spawner` est injectable.
 * Un lancement impossible est rendu `lance: false` avec sa cause, jamais tu.
 */
export function lancerRejeu({ racine, trace = cheminTrace(racine), declencheur = null, spawner = spawn, maintenant = Date.now(), vivant = pidVivant } = {}) {
  const d = decisionRejeu(trace, { maintenant, vivant });
  if (!d.lancer) return { ...d, lance: false };
  try {
    const args = [join(ICI, "rejouer-livrables-recents.mjs"), "--executer", "--racine", racine, "--trace", trace];
    if (declencheur) args.push("--declencheur", String(declencheur).slice(0, 300));
    const enfant = spawner(process.execPath, args, { cwd: racine, detached: true, stdio: "ignore", windowsHide: true, env: process.env });
    enfant.on?.("error", () => { /* lu sur `pid` ci-dessous */ });
    if (!enfant.pid) return { ...d, lance: false, erreur: "aucun processus n'a démarré (pas de pid)" };
    enfant.unref?.();
    return { ...d, lance: true, pid: enfant.pid };
  } catch (e) { return { ...d, lance: false, erreur: e.code || e.message }; }
}

/** À un changement d'empreinte seulement : `verdict` est celui de `relever-empreintes-skills.mjs`. */
export function declencherSiChange(verdict, options) {
  if (verdict !== "change") return { lance: false, raison: "pas-de-changement" };
  return lancerRejeu(options);
}

/** Ce que l'ouverture dit du dernier rejeu : vide si aucun rejeu, ou trace de plus de `jours` jours. */
export function lignesRejeu(trace, { maintenant = Date.now(), jours = JOURS_PAR_DEFAUT } = {}) {
  const t = lireJson(trace);
  if (!t || t.schema !== SCHEMA) return [];
  const age = maintenant - Date.parse(t.fin);
  if (!Number.isFinite(age) || age > jours * 86400000) return [];
  const jour = String(t.fin).slice(0, 10);
  const nonRejoues = (t.non_rejoues?.faute_de_temps || []).length;
  const erreurs = (t.non_rejoues?.en_erreur || []).length;
  const reste = [nonRejoues ? `${nonRejoues} non rejoué(s) faute de temps` : null, erreurs ? `${erreurs} en erreur` : null].filter(Boolean).join(", ");
  const tete = `- rejeu en lecture seule du ${jour} (règles du socle changées) : ${t.rejoues} livrable(s) des ${t.jours} derniers jours rejoué(s)${reste ? `, ${reste}` : ""} — `;
  const f = t.passes_a_fail || [];
  if (!f.length) return [tete + "**aucun passé de PASS à FAIL**"];
  const out = [tete + `**${f.length} livrable(s) passé(s) de PASS à FAIL**, à relire avant tout envoi :`];
  for (const x of f.slice(0, 8)) out.push(`  - \`${x.fichier}\` : ${(x.constats || []).slice(0, 2).join(" ; ") || "constat non détaillé"}`);
  if (f.length > 8) out.push(`  - … et ${f.length - 8} autre(s) : lire ${trace}`);
  return out;
}

// ---- CLI ---------------------------------------------------------------------------------------
const lanceEnDirect = process.argv[1] && fileURLToPath(import.meta.url).toLowerCase().replaceAll("\\", "/") === process.argv[1].toLowerCase().replaceAll("\\", "/");
if (lanceEnDirect) {
  const args = process.argv.slice(2);
  const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
  const racine = resolve(val("--racine") || process.cwd());
  const trace = val("--trace") ? resolve(val("--trace")) : cheminTrace(racine);
  if (args.includes("--lire")) {
    const l = lignesRejeu(trace, { jours: 3650 });
    console.log(l.length ? l.join("\n") : `aucun rejeu consigné (${trace})`);
    process.exit(0);
  }
  if (!args.includes("--executer")) { console.error("usage : node scripts\\rejouer-livrables-recents.mjs --executer|--lire [--racine <dossier>] [--trace <fichier>] [--jours 7] [--budget-s 55] [--runner <run-oracles.mjs>]"); process.exit(2); }
  if (!existsSync(join(racine, "output"))) { console.error(`aucun output\\ sous ${racine} : rien à rejouer`); process.exit(2); }
  const runner = val("--runner") ? resolve(val("--runner")) : (process.env.FORGE_REJEU_RUNNER ? resolve(process.env.FORGE_REJEU_RUNNER) : lanceurInstalle());
  if (!runner || !existsSync(runner)) { console.error("lanceur de quality-oracles introuvable (run-oracles.mjs) : le rejeu ne dit rien plutôt que de mentir"); process.exit(2); }
  // Le verrou : un seul rejeu à la fois ; la trace d'avant reste lisible tant que la nouvelle n'est pas écrite.
  mkdirSync(dirname(trace), { recursive: true });
  const verrou = cheminVerrou(trace);
  writeFileSync(verrou, JSON.stringify({ pid: process.pid, ts: new Date().toISOString() }), "utf8");
  // Garde-fou : le processus s'arrête de lui-même passé le budget et une marge, même si un oracle se bloque.
  const minuteur = setTimeout(() => { try { rmSync(verrou, { force: true }); } catch { /* rien */ } process.exit(3); }, ((Number(val("--budget-s")) || BUDGET_S_PAR_DEFAUT) + 40) * 1000);
  try {
    const t = rejouer({
      racine, trace, jours: Number(val("--jours")) || JOURS_PAR_DEFAUT, budgetS: Number(val("--budget-s")) || BUDGET_S_PAR_DEFAUT,
      jouer: (copie) => jouerLanceur(runner, copie), declencheur: val("--declencheur"),
    });
    console.log(`rejeu : ${t.rejoues}/${t.choisis} rejoué(s), ${t.passes_a_fail.length} passé(s) de PASS à FAIL — ${trace}`);
  } finally { clearTimeout(minuteur); try { rmSync(verrou, { force: true }); } catch { /* rien */ } }
  process.exit(0);
}
