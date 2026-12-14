#!/usr/bin/env node
/**
 * canal-stable.mjs — tire, montre et rebascule la VERSION STABLE de la Factory sur ce poste (D-262 (a), 01/12/2026).
 *
 *   node scripts/canal-stable.mjs --etat [--json] [--hors-ligne]
 *       la version lue par les produits, la dernière publiée, les versions présentes sur disque ;
 *   node scripts/canal-stable.mjs --mettre-a-jour [--version stable-AAAAMMJJx] [--json]
 *       tire la dernière version publiée (ou celle nommée) dans `<racine>\_stable\<version>\`, la vérifie,
 *       puis fait basculer le pointeur ; la version précédente reste sur disque pour le retour arrière ;
 *   node scripts/canal-stable.mjs --revenir [--json]
 *       rebascule le pointeur sur la version précédente.
 *
 * Options communes : `--racine <dossier>` (défaut : la racine du poste, lib-canal-stable `racineDuPoste`),
 * `--source <adresse ou dossier>` (miroir ou recette : `<source>/<dépôt>`).
 *
 * Une version arrive COMPLÈTE ou pas du tout : chaque dépôt se clone au tag dans un dossier de construction,
 * chaque preuve de lib-parc est vérifiée, et le pointeur ne bascule qu'à la fin, d'une écriture suivie d'un
 * renommage. Un échec laisse le pointeur où il était et le dit. Un verrou empêche deux sessions de construire
 * en même temps. Après une bascule, seules la courante et la précédente restent sur disque : les plus anciennes se
 * retirent sans suivre les jonctions vers les données vivantes (D-285 (a) du 14/12/2026) ;
 *   node scripts/canal-stable.mjs --purger [--json]   retire maintenant les versions plus anciennes que la précédente.
 *
 * Exit : 0 à jour ou basculé · 1 échec (rien n'a basculé) · 2 rien à faire faute de version publiée.
 */
import { existsSync, readdirSync, rmSync, renameSync, mkdirSync, symlinkSync, statSync, writeFileSync, unlinkSync, lstatSync, chmodSync, rmdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  depotsDuParc, DONNEES_VIVANTES, dossierCanal, lireCourante, ecrireCourante, journaliser, adresseDe,
  plusRecente, comparerVersions, MOTIF_VERSION, racineDuPoste,
} from "./lib-canal-stable.mjs";
import { PILOT } from "./lib-parc.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const json = args.includes("--json");
const racine = resolve(opt("--racine") || racineDuPoste(resolve(ICI, "..")));
const source = opt("--source");
const VERROU_PERIME_MS = 20 * 60 * 1000;

const git = (argv, cwd) => {
  const r = spawnSync("git", argv, { cwd, encoding: "utf8", windowsHide: true, env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GCM_INTERACTIVE: "never" } });
  return { status: r.error ? 127 : r.status ?? 1, out: (r.stdout || "").trim(), err: (r.stderr || "").trim() };
};

/** Les versions publiées, lues aux tags du pilot distant. `null` si le dépôt distant ne répond pas. */
export function versionsPubliees({ racine: r = racine, source: s = source } = {}) {
  const l = git(["ls-remote", "--tags", "--refs", adresseDe(PILOT, { racine: r, source: s }), "refs/tags/stable-*"]);
  if (l.status !== 0) return null;
  return l.out.split(/\r?\n/).map((x) => x.split("refs/tags/")[1]).filter((v) => MOTIF_VERSION.test(v || "")).sort(comparerVersions);
}

const presentes = () => {
  const d = dossierCanal(racine);
  return existsSync(d) ? readdirSync(d).filter((n) => MOTIF_VERSION.test(n) && statSync(join(d, n)).isDirectory()).sort(comparerVersions) : [];
};

/** Une version sur disque est saine quand chaque dépôt porte sa preuve, est au tag et n'a rien de modifié. */
export function verifierVersion(parc, version) {
  const defauts = [];
  const shas = {};
  for (const d of depotsDuParc()) {
    const rep = join(parc, d.nom);
    if (!existsSync(join(rep, d.preuve))) { defauts.push(`${d.nom} : preuve absente (${d.preuve})`); continue; }
    // Tous les tags du commit, pas le premier : une forge inchangée porte deux versions sur le même commit, et
    // `describe --exact-match` rendait la plus ancienne (tirage de stable-20261203a refusé le 04/12/2026).
    const tags = git(["tag", "--points-at", "HEAD"], rep);
    if (tags.status !== 0 || !tags.out.split(/\r?\n/).includes(version)) defauts.push(`${d.nom} : HEAD n'est pas au tag ${version} (${tags.out.replace(/\r?\n/g, ", ") || tags.err.slice(0, 80) || "aucun tag"})`);
    const st = git(["status", "--porcelain"], rep);
    if (st.out) defauts.push(`${d.nom} : ${st.out.split(/\r?\n/).length} fichier(s) modifié(s) dans la version`);
    shas[d.nom] = git(["rev-parse", "HEAD"], rep).out;
  }
  return { ok: defauts.length === 0, defauts, shas };
}

/**
 * Retire un dossier sans jamais suivre un lien (D-285 (a), 14/12/2026). Une version porte des jonctions vers les données
 * vivantes du poste (`_confidentiel`, `digit-ai-queue`) : un lien se défait, sa cible n'est pas lue. Les objets git en
 * lecture seule reprennent le droit d'écriture avant d'être retirés.
 */
export function retirerSansSuivre(dossier) {
  for (const n of readdirSync(dossier)) {
    const p = join(dossier, n);
    const l = lstatSync(p);
    if (l.isSymbolicLink()) unlinkSync(p);
    else if (l.isDirectory()) retirerSansSuivre(p);
    else { try { chmodSync(p, 0o666); } catch { /* déjà inscriptible */ } unlinkSync(p); }
  }
  rmdirSync(dossier);
}

/**
 * Le canal garde la version courante et la précédente ; toute autre version sur disque se retire (D-285 (a) du 14/12/2026 :
 * 3 versions et 2,0 Go le 14/12/2026, le dossier grossissait d'environ 600 Mo à chaque publication).
 */
export function purgerAnciennes(r = racine) {
  const c = lireCourante(r);
  if (!c) return { retirees: [], defauts: [] };
  const garder = new Set([c.dossier, c.precedente && c.precedente.dossier].filter(Boolean));
  const d = dossierCanal(r);
  const versions = existsSync(d) ? readdirSync(d).filter((n) => MOTIF_VERSION.test(n) && statSync(join(d, n)).isDirectory()) : [];
  const retirees = [], defauts = [];
  for (const n of versions.filter((v) => !garder.has(v))) {
    try { retirerSansSuivre(join(d, n)); retirees.push(n); } catch (e) { defauts.push(`${n} : retrait inachevé (${e.code || e.message})`); }
  }
  if (retirees.length || defauts.length) journaliser(r, { geste: "purge", retirees, gardees: [...garder], defauts });
  return { retirees, defauts };
}

function prendreVerrou() {
  const v = join(dossierCanal(racine), ".maj.verrou");
  mkdirSync(dirname(v), { recursive: true });
  if (existsSync(v) && Date.now() - statSync(v).mtimeMs > VERROU_PERIME_MS) { try { unlinkSync(v); } catch { /* repris par un autre */ } }
  try { writeFileSync(v, `${process.pid} ${new Date().toISOString()}\n`, { flag: "wx" }); } catch { return null; }
  return () => { try { unlinkSync(v); } catch { /* déjà retiré */ } };
}

/** Construit `version` à côté, la vérifie, puis la rend à sa place. Rend `{ ok, parc, shas, defauts }`. */
export function construire(version) {
  const canal = dossierCanal(racine);
  const cible = join(canal, version);
  if (existsSync(cible)) {
    const v = verifierVersion(cible, version);
    return { ok: v.ok, parc: cible, shas: v.shas, defauts: v.defauts, reprise: true };
  }
  const chantier = join(canal, `${version}.construction-${process.pid}`);
  mkdirSync(chantier, { recursive: true });
  const defauts = [];
  for (const d of depotsDuParc()) {
    const c = git(["-c", "advice.detachedHead=false", "clone", "--quiet", "--depth", "1", "--branch", version, "--single-branch",
      adresseDe(d.nom, { racine, source }), join(chantier, d.nom)]);
    if (c.status !== 0) { defauts.push(`${d.nom} : clone au tag ${version} refusé (${c.err.split(/\r?\n/).pop().slice(0, 160)})`); break; }
  }
  const v = defauts.length ? { ok: false, defauts, shas: {} } : verifierVersion(chantier, version);
  if (!v.ok) {
    // Le chantier est le nôtre, créé par ce processus : il se retire. Le pointeur n'a pas bougé.
    try { rmSync(chantier, { recursive: true, force: true }); } catch { /* reste visible, sans pointeur */ }
    return { ok: false, parc: null, shas: {}, defauts: v.defauts };
  }
  // Les données vivantes ne se figent pas : une jonction vers le dossier du poste, quand il existe.
  for (const n of DONNEES_VIVANTES) {
    const vivant = join(racine, n);
    if (existsSync(vivant)) { try { symlinkSync(vivant, join(chantier, n), "junction"); } catch (e) { defauts.push(`jonction ${n} refusée (${e.code})`); } }
  }
  renameSync(chantier, cible);
  return { ok: true, parc: cible, shas: v.shas, defauts };
}

function rendre(o, code) {
  if (json) console.log(JSON.stringify({ outil: "canal-stable", racine, ...o }));
  else {
    console.log(`[${o.verdict}] ${o.message}`);
    for (const d of o.defauts || []) console.log(`  - ${d}`);
  }
  process.exit(code);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (args.includes("--etat")) {
    const c = lireCourante(racine);
    const pub = args.includes("--hors-ligne") ? undefined : versionsPubliees();
    const derniere = pub ? plusRecente(pub) : null;
    const message = (c ? `version lue par les produits : ${c.version} (depuis ${c.bascule_le})` : "aucune version stable sur ce poste : les produits lisent l'arbre de travail du pilot")
      + (pub === null ? " ; dépôt distant injoignable" : pub === undefined ? "" : derniere ? ` ; dernière publiée : ${derniere}${c && c.version === derniere ? " (à jour)" : ""}` : " ; aucune version publiée")
      + ` ; sur disque : ${presentes().join(", ") || "aucune"}`;
    rendre({ verdict: "ok", message, courante: c && c.version, derniere, presentes: presentes() }, 0);
  }

  if (args.includes("--revenir")) {
    const c = lireCourante(racine);
    const p = c && c.precedente;
    if (!p || !existsSync(join(dossierCanal(racine), p.dossier, PILOT, "bootstrap.mjs")))
      rendre({ verdict: "FAIL", message: "aucune version précédente présente sur disque : rien n'a basculé" }, 1);
    const v = verifierVersion(join(dossierCanal(racine), p.dossier), p.version);
    if (!v.ok) rendre({ verdict: "FAIL", message: `la version précédente ${p.version} n'est plus saine : rien n'a basculé`, defauts: v.defauts }, 1);
    ecrireCourante(racine, { version: p.version, dossier: p.dossier, bascule_le: new Date().toISOString(), shas: v.shas, precedente: { version: c.version, dossier: c.dossier }, motif: "retour arrière" });
    journaliser(racine, { geste: "retour", de: c.version, vers: p.version });
    rendre({ verdict: "ok", message: `retour arrière : les produits lisent ${p.version} (au lieu de ${c.version})`, courante: p.version }, 0);
  }

  if (args.includes("--mettre-a-jour")) {
    const c = lireCourante(racine);
    let version = opt("--version");
    if (!version) {
      const pub = versionsPubliees();
      if (pub === null) rendre({ verdict: c ? "avert" : "FAIL", message: `dépôt distant injoignable : ${c ? `version ${c.version} gardée` : "aucune version stable sur ce poste"}`, courante: c && c.version }, c ? 0 : 1);
      version = plusRecente(pub);
      if (!version) rendre({ verdict: "SKIP", message: "aucune version stable publiée : les produits lisent l'arbre de travail du pilot", courante: c && c.version }, 2);
    }
    if (!MOTIF_VERSION.test(version)) rendre({ verdict: "FAIL", message: `nom de version invalide : ${version} (attendu stable-AAAAMMJJx)` }, 1);
    if (c && c.version === version) rendre({ verdict: "ok", message: `à jour : les produits lisent ${version}`, courante: version, bascule: false }, 0);
    const liberer = prendreVerrou();
    if (!liberer) rendre({ verdict: "avert", message: `une autre session construit déjà une version (verrou ${join(dossierCanal(racine), ".maj.verrou")}) : rien n'a basculé`, courante: c && c.version }, 0);
    let r;
    try { r = construire(version); } finally { liberer(); }
    if (!r.ok) {
      journaliser(racine, { geste: "echec", version, defauts: r.defauts });
      rendre({ verdict: "FAIL", message: `version ${version} incomplète : rien n'a basculé${c ? `, les produits lisent toujours ${c.version}` : ""}`, defauts: r.defauts, courante: c && c.version }, 1);
    }
    ecrireCourante(racine, { version, dossier: version, bascule_le: new Date().toISOString(), shas: r.shas, precedente: c ? { version: c.version, dossier: c.dossier } : null });
    journaliser(racine, { geste: "bascule", de: c ? c.version : null, vers: version });
    const p = purgerAnciennes(racine);
    rendre({
      verdict: "ok", bascule: true, courante: version, precedente: c && c.version, defauts: [...r.defauts, ...p.defauts], purgees: p.retirees,
      message: `les produits lisent désormais ${version}${c ? ` (avant : ${c.version}, gardée pour le retour arrière)` : ""}`
        + (p.retirees.length ? ` ; ${p.retirees.length} version(s) plus ancienne(s) retirée(s) : ${p.retirees.join(", ")}` : ""),
    }, 0);
  }

  if (args.includes("--purger")) {
    const p = purgerAnciennes(racine);
    rendre({ verdict: p.defauts.length ? "FAIL" : "ok", purgees: p.retirees, defauts: p.defauts,
      message: p.retirees.length ? `${p.retirees.length} version(s) retirée(s) : ${p.retirees.join(", ")} ; restent la courante et la précédente` : "rien à retirer : seules la courante et la précédente sont sur disque" }, p.defauts.length ? 1 : 0);
  }

  console.error("usage : node scripts/canal-stable.mjs --etat | --mettre-a-jour [--version stable-AAAAMMJJx] | --revenir | --purger  [--racine <dossier>] [--source <adresse>] [--json]");
  process.exit(1);
}
