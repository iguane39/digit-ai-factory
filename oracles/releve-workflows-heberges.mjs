#!/usr/bin/env node
/**
 * releve-workflows-heberges.mjs — UN WORKFLOW HÉBERGÉ QUI ÉCHOUE SE DIT À L'OUVERTURE DU PILOT (TF-2442, RP-26, 12/11/2026).
 *
 * LE FAIT. Du 03 au 12/11/2026, le workflow de programmation des publications d'un produit a échoué sur 5 exécutions
 * de suite : 3 publications du client ne sont pas parties, 4 autres étaient bloquées, et personne ne l'a su pendant 9 jours
 * ; le défaut a été vu par hasard à l'affichage d'un calendrier. Ni le poste ni la session ne regardaient les automatisations
 * hébergées d'un produit : elles tournent chez l'hébergeur, hors de tout ce que le relevé d'ouverture lisait.
 *
 * LA RÈGLE (décision du pilot sous R-58, 12/11/2026). Le relevé d'ouverture du pilot lit, EN LECTURE SEULE et EN ARRIÈRE-PLAN, les
 * dernières exécutions des workflows hébergés des produits du parc, et signale tout workflow en échec 2 fois de suite ou plus. Le hook
 * d'ouverture est synchrone et sa coupure est à 60 s (TF-1635) : il ne lit ici qu'un fichier de trace local et, quand elle est périmée,
 * lance ce script DÉTACHÉ (même modèle que le rejeu hebdomadaire, D-135 (a)). Le résultat se lit à l'ouverture suivante, avec sa date.
 *
 * CE QUE LE RELEVÉ LIT. Pour chaque produit du parc qui porte `.github/workflows/*.yml` ET un remote `origin` GitHub : `gh run list`
 * (lecture), sur la branche par défaut quand le dépôt local la connaît (un échec de CI sur une branche de travail n'est pas une
 * automatisation en panne). Rien n'est écrit chez le produit, rien n'est relancé, aucun secret n'est lu.
 *
 * LA SÉRIE. Par workflow, les exécutions terminées de la plus récente à la plus ancienne : `failure`, `timed_out` et `startup_failure`
 * comptent, `success` arrête la série, une exécution en cours, annulée ou sautée est ignorée (elle ne dit rien du code).
 *
 * NON JUGÉ (déclaré). Qu'un workflow SANS exécution récente soit mort (planifié mais jamais déclenché) : le relevé ne voit que les
 * échecs enregistrés. Un produit sans `gh` authentifié sur ce poste : dit comme « NON relevé », jamais comme « sain ». Un dépôt
 * dont l'origine n'est pas GitHub : hors relevé. La cause de l'échec : le relevé donne l'adresse de l'exécution, il ne lit pas ses journaux.
 *
 * Usage : node oracles/releve-workflows-heberges.mjs --executer [--trace <fichier>] [--racine <dossier du parc>]
 */
import { existsSync, readFileSync, readdirSync, writeFileSync, renameSync, mkdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { retirer } from "./hook-ecriture.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
export const SEUIL_ECHECS = 2;
export const REFRAICHIR_MIN = 60;           // minutes : une trace plus récente que ça n'est pas relevée de nouveau
export const PERIME_H = 48;                  // heures : au-delà, l'ouverture dit que la trace est ancienne
const MARGE_VERROU_MS = 15 * 60000;          // un relevé qui dure plus que ça est tenu pour coupé, même si son pid répond
const DELAI_GH_MS = Number(process.env.FORGE_DELAI_GH_MS) || 30000;   // la recette l'allonge : son faux gh attend qu'on le libère, après plusieurs ouvertures
const FORMAT = "pilot/workflows-heberges@1";
const ECHEC = new Set(["failure", "timed_out", "startup_failure"]);

export function cheminTrace(pilot) {
  if (process.env.FORGE_TRACE_WORKFLOWS) return process.env.FORGE_TRACE_WORKFLOWS;
  // Métadonnées LOCALES de git : rien de suivi, rien de publié (même place que la trace des gestes d'avant relevé).
  const r = spawnSync("git", ["rev-parse", "--git-common-dir"], { encoding: "utf8", cwd: pilot, windowsHide: true });
  const d = (r.stdout || "").trim();
  return join(d ? (d.startsWith("/") || /^[A-Za-z]:/.test(d) ? d : join(pilot, d)) : join(pilot, ".claude"), "digit-ai-workflows-heberges.json");
}
const cheminVerrou = (trace) => `${trace}.verrou`;
const lireJson = (c) => { try { return JSON.parse(readFileSync(c, "utf8")); } catch { return null; } };
export const lireTrace = (trace) => lireJson(trace);
function ecrireAtomique(chemin, objet) {
  mkdirSync(dirname(chemin), { recursive: true });
  const tmp = `${chemin}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(objet, null, 1) + "\n", "utf8");
  renameSync(tmp, chemin);
}
export function pidVivant(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; }
}

/** `gh` réel, ou le script que `FORGE_GH_SCRIPT` désigne (recette seulement : un faux `gh`, jamais le réseau).
 * `windowsHide` est obligatoire ici : ce module tourne DÉTACHÉ (sans console), et sous Windows un programme
 * console lancé sans lui ouvre sa propre fenêtre noire, titrée du chemin de gh.exe (constaté le 30/11/2026). */
export function lanceurGh(args, { cwd } = {}) {
  const faux = process.env.FORGE_GH_SCRIPT;
  return faux ? spawnSync(process.execPath, [faux, ...args], { encoding: "utf8", timeout: DELAI_GH_MS, cwd, windowsHide: true })
    : spawnSync("gh", args, { encoding: "utf8", timeout: DELAI_GH_MS, cwd, windowsHide: true });
}
const lanceurGit = (args, cwd) => spawnSync("git", args, { encoding: "utf8", cwd, timeout: 10000, windowsHide: true });

/** « propriétaire/dépôt » d'une adresse GitHub (https ou ssh), ou null pour tout autre hébergeur. */
export function slugGithub(url) {
  const m = /github\.com[:/]+([^/\s]+)\/([^/\s]+?)(?:\.git)?\/?\s*$/i.exec(String(url || "").trim());
  return m ? `${m[1]}/${m[2]}` : null;
}

export function aDesWorkflows(dossier) {
  try { return readdirSync(join(dossier, ".github", "workflows")).some((f) => /\.ya?ml$/i.test(f)); } catch { return false; }
}

/**
 * Les workflows en échec `seuil` fois de suite ou plus, d'après une liste d'exécutions (`gh run list --json`).
 * Rend { workflows_vus, en_echec: [{ workflow, consecutifs, depuis, dernier, url }] }.
 */
export function seriesEnEchec(executions, seuil = SEUIL_ECHECS) {
  const parWorkflow = new Map();
  for (const e of Array.isArray(executions) ? executions : []) {
    const nom = String(e.workflowName || e.name || "").trim();
    if (!nom) continue;
    if (!parWorkflow.has(nom)) parWorkflow.set(nom, []);
    parWorkflow.get(nom).push(e);
  }
  const en_echec = [];
  for (const [workflow, runs] of parWorkflow) {
    runs.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    let n = 0, depuis = null, dernier = null, url = null;
    for (const r of runs) {
      if (r.status && r.status !== "completed") continue;                 // en cours ou en file : ne dit rien du code
      if (ECHEC.has(r.conclusion)) { n++; depuis = r.createdAt; if (!dernier) { dernier = r.createdAt; url = r.url || null; } continue; }
      if (r.conclusion === "success") break;
      /* annulée, sautée, neutre, périmée, action requise : ignorée */
    }
    if (n >= seuil) en_echec.push({ workflow, consecutifs: n, depuis, dernier, url });
  }
  en_echec.sort((a, b) => b.consecutifs - a.consecutifs || a.workflow.localeCompare(b.workflow));
  return { workflows_vus: parWorkflow.size, en_echec };
}

/** Relève un produit : { produit, slug, workflows_vus, en_echec } ou { produit, ..., non_releve: <cause> } ; null si le produit n'a rien d'hébergé. */
export function releverProduit(dossier, base, { gh = lanceurGh, git = lanceurGit } = {}) {
  const produit = relative(base, dossier).replaceAll("\\", "/") || dossier;
  if (!aDesWorkflows(dossier)) return null;
  const slug = slugGithub(git(["remote", "get-url", "origin"], dossier).stdout);
  if (!slug) return null;
  const tete = (git(["symbolic-ref", "--short", "refs/remotes/origin/HEAD"], dossier).stdout || "").trim().replace(/^origin\//, "");
  const r = gh(["run", "list", "--repo", slug, "--limit", "30", ...(tete ? ["--branch", tete] : []), "--json", "databaseId,workflowName,status,conclusion,createdAt,url"], { cwd: dossier });
  if (r.error || r.status !== 0) return { produit, slug, non_releve: String(r.error?.code || (r.stderr || "").trim().split(/\r?\n/)[0] || `exit ${r.status}`).slice(0, 140) };
  let liste; try { liste = JSON.parse(r.stdout); } catch { return { produit, slug, non_releve: "sortie de gh illisible" }; }
  return { produit, slug, ...seriesEnEchec(liste) };
}

/** Relève tous les produits du parc (lecture seule). `produits` : liste de dossiers, par défaut ceux de `produitsDuParc(base)`. */
export async function releverParc(base, { produits = null, gh = lanceurGh, git = lanceurGit } = {}) {
  const liste = produits || (await import("../scripts/relever-heritage.mjs")).produitsDuParc(base);
  const out = [];
  for (const d of liste) { const p = releverProduit(d, base, { gh, git }); if (p) out.push(p); }
  return out;
}

/** Faut-il lancer un relevé ? Non si un relevé tourne (verrou vivant) ou si la dernière trace a moins de REFRAICHIR_MIN minutes. */
export function decisionReleve(trace, { maintenant = new Date(), vivant = pidVivant } = {}) {
  const v = lireJson(cheminVerrou(trace));
  if (v && vivant(v.pid) && maintenant - Date.parse(v.ts) <= MARGE_VERROU_MS) return { lancer: false, raison: "en-cours", pid: v.pid };
  const fin = Date.parse(lireTrace(trace)?.fin);
  if (Number.isFinite(fin) && maintenant - fin < REFRAICHIR_MIN * 60000) return { lancer: false, raison: "a-jour", age_min: Math.round((maintenant - fin) / 60000) };
  return { lancer: true, raison: Number.isFinite(fin) ? "echu" : "jamais" };
}

/** Lance le relevé DÉTACHÉ et rend la main aussitôt (aucun résultat attendu). `spawner` est injectable. Un lancement impossible est rendu `lance: false`. */
export function lancerReleve({ trace, pilot, racine = null, maintenant = new Date(), vivant = pidVivant, spawner = spawn } = {}) {
  const d = decisionReleve(trace, { maintenant, vivant });
  if (!d.lancer) return { ...d, lance: false };
  const t0 = Date.now();
  try {
    const enfant = spawner(process.execPath, [join(ICI, "releve-workflows-heberges.mjs"), "--executer", "--trace", trace, ...(racine ? ["--racine", racine] : [])],
      { cwd: pilot, detached: true, stdio: "ignore", windowsHide: true, env: process.env });
    enfant.on?.("error", () => { /* lu sur `pid` ci-dessous */ });
    if (!enfant.pid) return { ...d, lance: false, erreur: "aucun processus n'a démarré (pas de pid)", duree_ms: Date.now() - t0 };
    enfant.unref?.();
    return { ...d, lance: true, pid: enfant.pid, duree_ms: Date.now() - t0 };
  } catch (e) { return { ...d, lance: false, erreur: e.code || e.message, duree_ms: Date.now() - t0 }; }
}

/** Ce que le relevé dit à l'ouverture : la trace lue (jamais un réseau), puis le lancement éventuel. Vide quand il n'y a rien à dire. */
export function lignesOuverture(trace, { maintenant = new Date(), lancer = null } = {}) {
  const t = lireTrace(trace);
  const out = [];
  const jour = (ts) => String(ts || "?").slice(0, 10);
  if (t && Array.isArray(t.produits)) {
    const age_h = Math.round((maintenant - Date.parse(t.fin)) / 3600000);
    const vus = t.produits.reduce((s, p) => s + (p.workflows_vus || 0), 0);
    const echecs = t.produits.flatMap((p) => (p.en_echec || []).map((e) => ({ ...e, produit: p.produit })));
    const manques = t.produits.filter((p) => p.non_releve);
    out.push(`- relevé du ${jour(t.fin)} (il y a ${Number.isFinite(age_h) ? age_h : "?"} h${age_h > PERIME_H ? ` — ANCIEN, plus de ${PERIME_H} h` : ""}) : ${vus} workflow(s) chez ${t.produits.length} produit(s) hébergé(s), `
      + (echecs.length ? `**${echecs.length} en échec ${SEUIL_ECHECS} fois de suite ou plus**` : `aucun en échec ${SEUIL_ECHECS} fois de suite`));
    for (const e of echecs.slice(0, 8)) out.push(`  - ${e.produit} : \`${e.workflow}\` en échec ${e.consecutifs} fois de suite, depuis le ${jour(e.depuis)} (dernière exécution le ${jour(e.dernier)})${e.url ? ` — ${e.url}` : ""}`);
    if (echecs.length > 8) out.push(`  - … et ${echecs.length - 8} autre(s) : lire ${trace}`);
    if (manques.length) out.push(`- NON relevé (≠ sain) : ${manques.slice(0, 6).map((p) => `${p.produit} (${p.non_releve})`).join(" ; ")}${manques.length > 6 ? ` ; … ${manques.length - 6} autre(s)` : ""}`);
  } else if (t === null && lancer) out.push("- aucun relevé encore sur ce poste : le premier est lancé en arrière-plan, son résultat se lit à l'ouverture suivante.");
  const l = lancer ? lancer() : null;
  if (l?.lance) out.push(`- relevé relancé en arrière-plan (${l.raison === "jamais" ? "jamais fait" : `trace de plus de ${REFRAICHIR_MIN} min`}, pid ${l.pid}, lancement en ${l.duree_ms} ms, sans attente) : résultat à l'ouverture suivante.`);
  else if (l?.erreur) out.push(`- relevé NON lancé (${l.erreur}) : les workflows hébergés des produits ne sont pas relevés cette fois.`);
  return out.length ? ["", "## Workflows hébergés des produits (TF-2442, RP-26 — relevé en lecture seule, oracles/releve-workflows-heberges.mjs)", ...out] : [];
}

/**
 * TF-2899 (27/11/2026, RU-26 de Produit-84) — CE QUE LE RELEVÉ DIT À L'OUVERTURE D'UN PRODUIT. Le fait : la sonde, la dérive nocturne et la sauvegarde
 * d'un produit ont échoué à chaque passage du 13 au 26/11/2026 (jeton de gestion expiré, 401) ; les ouvertures de session du produit des 25 et 26/11 n'en
 * ont rien dit, parce que le relevé ne s'affichait qu'à l'ouverture du PILOT, et le pilot ne s'ouvrait pas sur le poste du produit. La même trace se lit
 * donc chez le produit, filtrée sur lui seul, et le relevé détaché se relance d'ici quand elle est périmée. `produit` est son chemin relatif à la racine
 * du parc, comme la trace l'écrit (comparé sans la casse : Windows). Rend [] quand le produit n'a aucun workflow hébergé.
 * NON JUGÉ : un produit dont le dépôt n'est pas lisible par le `gh` du poste se dit « NON relevé », avec la cause rendue par `gh`, jamais « sain ».
 */
export function lignesOuvertureProduit(trace, produit, { maintenant = new Date(), lancer = null, aDesWorkflowsIci = true } = {}) {
  if (!aDesWorkflowsIci) return [];
  const t = lireTrace(trace);
  const cle = String(produit || "").replaceAll("\\", "/").toLowerCase();
  const p = t && Array.isArray(t.produits) ? t.produits.find((x) => String(x.produit || "").toLowerCase() === cle) : null;
  const jour = (ts) => String(ts || "?").slice(0, 10);
  const out = [];
  if (p) {
    const age_h = Math.round((maintenant - Date.parse(t.fin)) / 3600000);
    const quand = `relevé du ${jour(t.fin)} (il y a ${Number.isFinite(age_h) ? age_h : "?"} h${age_h > PERIME_H ? ` — ANCIEN, plus de ${PERIME_H} h` : ""})`;
    if (p.non_releve) out.push(`- **NON relevé (≠ sain)** au ${quand} : ${p.non_releve} — lire soi-même \`gh run list --repo ${p.slug || "<dépôt>"} --limit 10\``);
    else if ((p.en_echec || []).length) {
      out.push(`- **${p.en_echec.length} workflow(s) en échec ${SEUIL_ECHECS} fois de suite ou plus** (${quand}, ${p.workflows_vus || 0} workflow(s) vu(s)) :`);
      for (const e of p.en_echec.slice(0, 8)) out.push(`  - \`${e.workflow}\` en échec ${e.consecutifs} fois de suite, depuis le ${jour(e.depuis)} (dernière exécution le ${jour(e.dernier)})${e.url ? ` — ${e.url}` : ""}`);
    } else out.push(`- ${quand} : ${p.workflows_vus || 0} workflow(s) vu(s), aucun en échec ${SEUIL_ECHECS} fois de suite`);
  } else out.push(t ? `- ce produit n'est pas dans le relevé du ${jour(t.fin)} : ses workflows hébergés n'ont pas encore été lus sur ce poste (≠ sain)`
    : "- aucun relevé encore sur ce poste (≠ sain) : ses workflows hébergés n'ont pas été lus");
  const l = lancer ? lancer() : null;
  if (l?.lance) out.push(`- relevé relancé en arrière-plan (pid ${l.pid}, sans attente) : résultat à l'ouverture suivante.`);
  else if (l?.erreur) out.push(`- relevé NON lancé (${l.erreur}) : les workflows hébergés ne sont pas relevés cette fois.`);
  return ["", "## Workflows hébergés de ce produit (TF-2442, TF-2899 — relevé en lecture seule du pilot, oracles/releve-workflows-heberges.mjs)", ...out];
}

/**
 * TF-2943 (30/11/2026, rejeu du 05/12/2026) · LA PRISE DU VERROU SE FAIT PAR CRÉATION EXCLUSIVE. Elle passait par `ecrireAtomique` (un temporaire renommé
 * sur le verrou), qui ne refuse rien : deux ouvertures simultanées lançaient deux relevés détachés, et les deux prenaient « le » verrou (rejoué sous
 * 2 processus : 2 relevés simultanés dans 12 manches sur 12). La création exclusive (`wx`) n'est réussie que par un seul. Un verrou dont le processus est
 * mort, ou plus vieux que la marge, se reprend sous une garde elle aussi créée en exclusif : de deux repreneurs, un seul efface le verrou périmé.
 * Rend true quand le verrou est tenu par ce processus, false quand un autre relevé vivant le tient (ou en reprend un périmé).
 */
function prendreVerrou(verrou, contenu) {
  mkdirSync(dirname(verrou), { recursive: true });
  const poser = () => { try { writeFileSync(verrou, JSON.stringify(contenu), { encoding: "utf8", flag: "wx" }); return true; } catch (e) { if (e?.code === "EEXIST") return false; throw e; } };
  if (poser()) return true;
  const v = lireJson(verrou);
  if (v && pidVivant(v.pid) && Date.now() - Date.parse(v.ts) <= MARGE_VERROU_MS) return false;
  // un verrou illisible peut être un verrou que son porteur est en train d'écrire : il ne se reprend qu'au bout de quelques secondes
  if (!v) { try { if (Date.now() - statSync(verrou).mtimeMs < 5000) return false; } catch { return poser(); } }
  const garde = `${verrou}.reprise`;
  try { writeFileSync(garde, "", { flag: "wx" }); }
  catch { try { if (Date.now() - statSync(garde).mtimeMs > MARGE_VERROU_MS) retirer(garde); } catch { /* disparue */ } return false; }
  try {
    const encore = lireJson(verrou);
    if (JSON.stringify(encore) === JSON.stringify(v) && !(encore && pidVivant(encore.pid) && Date.now() - Date.parse(encore.ts) <= MARGE_VERROU_MS)) { retirer(verrou); return poser(); }
    return false;
  } finally { retirer(garde); }
}

/** Le relevé détaché : prend son verrou (un seul relevé à la fois), relève le parc, écrit la trace, retire le verrou. Rend null quand un autre relevé tient le verrou. */
export async function executer({ trace, base, gh = lanceurGh, git = lanceurGit, produits = null } = {}) {
  const verrou = cheminVerrou(trace);
  const debut = new Date().toISOString();
  if (!prendreVerrou(verrou, { pid: process.pid, ts: debut })) return null;
  try {
    const rel = await releverParc(base, { produits, gh, git });
    ecrireAtomique(trace, { format: FORMAT, debut, fin: new Date().toISOString(), seuil: SEUIL_ECHECS, produits: rel });
    return rel;
  } finally { retirer(verrou); } // TF-2597 : `rmSync` ne retire rien sous un chemin accentué (Node 25.2.1, Windows) : le verrou restait posé
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes("--executer")) {
  const a = process.argv.slice(2);
  const val = (nom) => { const i = a.indexOf(nom); return i >= 0 ? a[i + 1] : null; };
  const pilot = join(ICI, "..");
  const trace = val("--trace") || cheminTrace(pilot);
  const base = val("--racine") || process.env.FORGE_ROOT || join(pilot, "..");
  try { await executer({ trace, base }); process.exit(0); } catch (e) { console.error(`releve-workflows-heberges : ${e.message}`); process.exit(1); }
}
