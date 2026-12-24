#!/usr/bin/env node
/**
 * retirer-arbres-campagne.mjs — LE RETRAIT DES ARBRES DE CAMPAGNE PROPRES ET PUBLIÉS (D-281 (a) du 14/12/2026, TF-3174).
 *
 * LE FAIT. Chaque campagne d'agents crée sous la racine du parc un arbre lié `_wt-<campagne>` par `git worktree add`, et rien
 * ne le retirait : 79 arbres le 08/12/2026, du 16/11 au 08/12. Le relevé d'ouverture les parcourt tous ; sa recette a pris
 * 2552 s sur les 6780 s de la recette entière du pilot ce jour-là. Le porteur a répondu « 281a » le 14/12/2026 : les arbres
 * propres dont la branche est publiée se retirent maintenant, puis à la clôture de chaque campagne ; les autres restent, nommés.
 *
 * CE QUE FAIT L'OUTIL. Il relève chaque dossier `_wt-*` de la racine du parc et en retire un seulement quand TOUT est vrai :
 *   1. c'est un arbre lié (`.git` est un fichier), pas un clone : un clone ne se retire pas par `git worktree remove` ;
 *   2. `git status --porcelain` est vide : aucun fichier modifié ni non suivi ;
 *   3. son HEAD est contenu dans la branche par défaut du distant (`origin/HEAD`, sinon `origin/main`), après `git fetch` ;
 *   4. aucune AUTRE session vivante n'y a posé son marqueur d'occupation (`scripts/occuper-copie.mjs`, TF-2621) ;
 *   5. son répertoire git n'a pas bougé depuis `--age-min` minutes (60 par défaut) : un arbre neuf, encore au commit du
 *      distant, attend peut-être l'agent qui va y travailler.
 * Le retrait est `git worktree remove` sans `--force`, puis `git worktree prune` sur le dépôt principal. Les commits restent
 * dans leur dépôt ; un arbre se recrée par `git worktree add`. La branche locale de l'arbre n'est pas supprimée.
 *
 * Usage : node scripts/retirer-arbres-campagne.mjs [--racine <dossier>] [--retirer] [--arbre <chemin>]… [--age-min <n>]
 *                                                  [--depot <dépôt>]… [--sans-fetch] [--json] [--temporaire <dossier>]
 *   sans --retirer : relevé seul, rien n'est touché ;  --arbre : borne le relevé aux arbres nommés (clôture d'une campagne) ;
 *   --depot : relève les arbres liés que ce dépôt enregistre, où qu'ils soient (D-286 (a)) ; avec --arbre, il ne fait que les
 *   relever : seuls les arbres nommés se retirent, les autres retirables sont dits « hors borne » (24/12/2026) ;
 *   --temporaire : le dossier temporaire du poste (défaut : celui du système), seul lieu où un arbre vidé se retire de force.
 * D-286 (a) du 14/12/2026 ajoute 2 cas retirables : une branche intégrée par rebase (chaque commit a un équivalent publié,
 * `git cherry` sans ligne « + »), et un arbre sous le dossier temporaire que le nettoyage de ce dossier a vidé.
 * Exit : 0 relevé ou retrait fait · 1 un retrait demandé a échoué (nommé) · 2 usage invalide ou racine absente.
 * NON JUGÉ (déclaré) : une session d'un autre poste (son marqueur ne se lit pas comme vivant ici) ; un fichier ignoré par
 * `.gitignore` dans l'arbre (il part avec lui, comme il le ferait d'un clone jeté) ; la suppression de la branche locale.
 */
import { existsSync, lstatSync, readdirSync, rmdirSync, statSync, unlinkSync } from "node:fs";
import { dirname, join, resolve, basename } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { ageTranscription, lireOccupation, SEUIL_OCCUPATION_MS } from "../oracles/hook-flotte.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const MOTIF_ARBRE = /^_wt-/;

/** L'arbre est-il sous le dossier temporaire du poste ? Seul cas où un arbre vidé se retire de force. */
export const sousTemporaire = (chemin, temporaire = tmpdir()) => resolve(chemin).toLowerCase().startsWith(resolve(temporaire).toLowerCase());

const git = (dossier, ...args) => {
  const r = spawnSync("git", ["--no-optional-locks", "-C", dossier, ...args], { encoding: "utf8", timeout: 120000 });
  return { code: r.status, sortie: String(r.stdout || "").trim(), erreur: String(r.stderr || "").trim() };
};

/** Dernière activité du répertoire git de l'arbre (HEAD, index, journal de HEAD), en ms depuis l'époque, ou null. */
function derniereActivite(dirGit) {
  let max = null;
  for (const f of ["HEAD", "index", join("logs", "HEAD")]) {
    try { const t = statSync(join(dirGit, f)).mtimeMs; if (max === null || t > max) max = t; } catch { /* absent */ }
  }
  return max;
}

/** Occupation qui bloque : une session AUTRE que la courante, encore vivante (même lecture que occuper-copie.mjs). */
function occupationBloquante(arbre, env, maintenant) {
  const m = lireOccupation(arbre);
  if (!m || !m.session) return null;
  if (env.CLAUDE_CODE_SESSION_ID && m.session === env.CLAUDE_CODE_SESSION_ID) return null;
  const age = ageTranscription(m.session, { env, maintenant });
  const ageMarqueur = maintenant - Date.parse(m.date);
  const vivante = age !== null ? age < SEUIL_OCCUPATION_MS : Number.isFinite(ageMarqueur) && ageMarqueur < SEUIL_OCCUPATION_MS;
  return vivante ? m : null;
}

/** Juge un arbre : { arbre, nom, retirable, motif, principal }. */
export function jugerArbre(arbre, { env = process.env, maintenant = Date.now(), ageMinMs = 60 * 60000, fetch = true, fetches = new Set(), temporaire = tmpdir() } = {}) {
  const nom = basename(arbre);
  const base = { arbre, nom, retirable: false, principal: null };
  const lien = join(arbre, ".git");
  if (!existsSync(lien)) return { ...base, motif: "pas un dépôt git" };
  if (statSync(lien).isDirectory()) return { ...base, motif: "clone complet, pas un arbre lié : hors du retrait par git worktree remove" };
  const commun = git(arbre, "rev-parse", "--path-format=absolute", "--git-common-dir");
  const dirGit = git(arbre, "rev-parse", "--path-format=absolute", "--git-dir");
  if (commun.code !== 0 || dirGit.code !== 0) return { ...base, motif: `dépôt illisible (${commun.erreur || dirGit.erreur})` };
  const principal = dirname(commun.sortie);
  base.principal = principal;
  if (!existsSync(principal)) return { ...base, motif: `dépôt principal introuvable (${principal})` };
  const etat = git(arbre, "status", "--porcelain");
  if (etat.code !== 0) return { ...base, motif: `git status en échec (${etat.erreur})` };
  // D-286 (a) du 14/12/2026 : un arbre enregistré sous le dossier temporaire du poste, que le nettoyage de ce dossier a vidé,
  // ne porte que des suppressions de fichiers suivis ; il ne contient rien qui ne soit dans son dépôt et se retire de force.
  const lignes = etat.sortie ? etat.sortie.split(/\r?\n/) : [];
  const vide = lignes.length > 0 && lignes.every((l) => /^ ?D /.test(l)) && sousTemporaire(arbre, temporaire);
  if (lignes.length && !vide) return { ...base, motif: `${lignes.length} fichier(s) modifié(s) ou non suivi(s)` };
  if (fetch && !fetches.has(principal)) { git(principal, "fetch", "--quiet", "origin"); fetches.add(principal); }
  const tete = git(principal, "rev-parse", "--abbrev-ref", "origin/HEAD");
  const ref = tete.code === 0 && tete.sortie && tete.sortie !== "origin/HEAD" ? tete.sortie : "origin/main";
  if (git(principal, "rev-parse", "--verify", "--quiet", ref).code !== 0) return { ...base, motif: `branche distante ${ref} introuvable` };
  let equivalents = 0;
  if (git(arbre, "merge-base", "--is-ancestor", "HEAD", ref).code !== 0) {
    // D-286 (a) : une branche intégrée par rebase n'est pas ancêtre de la branche publiée, mais chacun de ses commits y a
    // un équivalent (`git cherry` ne rend aucune ligne « + »). Elle ne porte alors rien qui ne soit publié.
    const n = git(arbre, "rev-list", "--count", `${ref}..HEAD`).sortie || "?";
    const ch = git(arbre, "cherry", ref, "HEAD");
    const propres = ch.code === 0 ? ch.sortie.split(/\r?\n/).filter((l) => l.startsWith("+")).length : null;
    if (propres !== 0) return { ...base, motif: `${n} commit(s) non contenus dans ${ref}${propres ? `, dont ${propres} sans équivalent publié` : ""}` };
    equivalents = Number(n) || 0;
  }
  const occ = occupationBloquante(arbre, env, maintenant);
  if (occ) return { ...base, motif: `occupé par la session ${occ.session}, encore vivante${occ.run ? ` (run ${occ.run})` : ""}` };
  const act = derniereActivite(dirGit.sortie);
  if (ageMinMs > 0 && act !== null && maintenant - act < ageMinMs) return { ...base, motif: `actif il y a ${Math.round((maintenant - act) / 60000)} min (borne : ${Math.round(ageMinMs / 60000)} min)` };
  const motif = vide ? `vidé par le nettoyage du dossier temporaire (${lignes.length} fichier(s) suivi(s) supprimé(s)), HEAD publié`
    : equivalents ? `propre, ${equivalents} commit(s) intégrés par rebase dans ${ref}` : `propre, contenu dans ${ref}`;
  return { ...base, retirable: true, force: vide, motif };
}

/** Retire un arbre jugé retirable ; rend { ok, erreur }. */
export function retirerArbre(j) {
  const r = git(j.principal, "worktree", "remove", ...(j.force ? ["--force"] : []), j.arbre);
  if (r.code !== 0) return { ok: false, erreur: r.erreur || `git worktree remove exit ${r.code}` };
  git(j.principal, "worktree", "prune");
  return existsSync(j.arbre) ? defaireRestes(j.arbre) : { ok: true };
}

/**
 * Le 14/12/2026, `_wt-c06-h5` a survécu à `git worktree remove` : il ne restait qu'une jonction `node_modules` vers celle du
 * dépôt principal, que git ne suit pas. Un lien se défait sans toucher à sa cible ; tout autre reste arrête le retrait.
 */
export function defaireRestes(dossier) {
  const restes = readdirSync(dossier);
  const liens = restes.filter((n) => { try { return lstatSync(join(dossier, n)).isSymbolicLink(); } catch { return false; } });
  if (liens.length !== restes.length) return { ok: false, erreur: `le dossier subsiste après git worktree remove (${restes.length - liens.length} entrée(s) qui ne sont pas des liens)` };
  try { for (const n of liens) unlinkSync(join(dossier, n)); rmdirSync(dossier); }
  catch (e) { return { ok: false, erreur: `lien restant non défait : ${e.message}` }; }
  return { ok: true, liens: liens.length };
}

export function executer(argv, env = process.env, maintenant = Date.now()) {
  const a = { racine: resolve(ICI, "..", ".."), retirer: false, arbres: [], depots: [], ageMin: 60, fetch: true, json: false, temporaire: tmpdir() };
  const usage = (m) => ({ code: 2, sortie: `retirer-arbres-campagne : ${m}` });
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    const val = () => { const v = argv[++i]; if (v === undefined || v.startsWith("--")) throw new Error(`${x} attend une valeur`); return v; };
    try {
      if (x === "--racine") a.racine = resolve(val());
      else if (x === "--retirer") a.retirer = true;
      else if (x === "--arbre") a.arbres.push(resolve(val()));
      else if (x === "--depot") a.depots.push(resolve(val()));
      else if (x === "--age-min") { a.ageMin = Number(val()); if (!Number.isFinite(a.ageMin) || a.ageMin < 0) throw new Error("--age-min attend un nombre de minutes"); }
      else if (x === "--sans-fetch") a.fetch = false;
      else if (x === "--temporaire") a.temporaire = resolve(val());
      else if (x === "--json") a.json = true;
      else return usage(`option inconnue : ${x}`);
    } catch (e) { return usage(e.message); }
  }
  if (!existsSync(a.racine)) return usage(`racine absente : ${a.racine}`);
  // --arbre BORNE LE RETRAIT, MÊME AVEC --depot (24/12/2026). Le fait : `--depot . --arbre <4 arbres> --age-min 0 --retirer` a retiré 8 arbres,
  // dont 4 qu'une autre session venait de créer pour ses agents, sans marqueur d'occupation. --depot ajoutait à la liste tous les arbres
  // enregistrés, et la borne de --arbre, tenue sans --depot, ne tenait plus. Les arbres que --depot ajoute se relèvent ; dès qu'un arbre est
  // nommé, seuls les arbres nommés se retirent, et les autres retirables sont dits « hors borne ».
  const nommes = new Set(a.arbres.map((c) => c.toLowerCase()));
  // --depot (D-286 (a)) : les arbres liés que ce dépôt enregistre, où qu'ils soient (dossier du dépôt, dossier temporaire).
  for (const d of a.depots) {
    const l = git(d, "worktree", "list", "--porcelain");
    if (l.code !== 0) return usage(`--depot ${d} : git worktree list en échec (${l.erreur})`);
    const chemins = l.sortie.split(/\r?\n/).filter((x) => x.startsWith("worktree ")).map((x) => resolve(x.slice(9)));
    a.arbres.push(...chemins.slice(1));
  }
  const vus = new Set();
  const cibles = a.arbres.length ? a.arbres.filter((c) => existsSync(c) && !vus.has(c.toLowerCase()) && vus.add(c.toLowerCase()))
    : readdirSync(a.racine, { withFileTypes: true }).filter((e) => e.isDirectory() && MOTIF_ARBRE.test(e.name)).map((e) => join(a.racine, e.name));
  const fetches = new Set();
  const juges = cibles.map((c) => jugerArbre(c, { env, maintenant, ageMinMs: a.ageMin * 60000, fetch: a.fetch, fetches, temporaire: a.temporaire }));
  let echecs = 0;
  for (const j of juges) if (j.retirable && nommes.size && !nommes.has(resolve(j.arbre).toLowerCase())) j.hors_borne = true;
  if (a.retirer) for (const j of juges.filter((x) => x.retirable && !x.hors_borne)) {
    const r = retirerArbre(j);
    j.retire = r.ok;
    if (!r.ok) { j.erreur = r.erreur; echecs++; }
  }
  const retirables = juges.filter((j) => j.retirable);
  const gardes = juges.filter((j) => !j.retirable);
  const horsBorne = retirables.filter((j) => j.hors_borne).length;
  const resume = { racine: a.racine, mode: a.retirer ? "retrait" : "releve", arbres: juges.length,
    retirables: retirables.length, retires: juges.filter((j) => j.retire).length, gardes: gardes.length, hors_borne: horsBorne, echecs };
  if (a.json) return { code: echecs ? 1 : 0, sortie: JSON.stringify({ ...resume, detail: juges }) };
  const portee = a.arbres.length ? "arbre(s) nommé(s) ou enregistré(s)" : `arbre(s) _wt-* sous ${a.racine}`;
  const lignes = [`retirer-arbres-campagne (${resume.mode}) : ${juges.length} ${portee} ; ` +
    (a.retirer ? `${resume.retires} retiré(s), ${echecs} échec(s), ${gardes.length} gardé(s)` : `${retirables.length} retirable(s), ${gardes.length} gardé(s)`) +
    (horsBorne ? `, dont ${horsBorne} hors borne` : "")];
  for (const j of gardes) lignes.push(`  [gardé]   ${j.nom} — ${j.motif}`);
  for (const j of retirables) lignes.push(`  [${j.retire ? "retiré" : j.erreur ? "ÉCHEC" : j.hors_borne ? "hors borne" : "retirable"}] ${j.nom} — ${j.erreur || j.motif}${j.hors_borne ? " ; non nommé par --arbre, laissé en place" : ""}`);
  if (horsBorne) lignes.push(`  → --arbre borne le retrait aux arbres nommés : ${horsBorne} autre(s) arbre(s) retirable(s) restent en place. Sans --arbre, ils se retirent.`);
  if (!a.retirer && retirables.length > horsBorne) lignes.push("  → relancer avec --retirer pour les retirer (D-281 (a)).");
  return { code: echecs ? 1 : 0, sortie: lignes.join("\n") };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = executer(process.argv.slice(2));
  console.log(r.sortie);
  process.exit(r.code);
}
