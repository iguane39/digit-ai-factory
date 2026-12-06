#!/usr/bin/env node
/**
 * publier-version-stable.mjs — publie une VERSION STABLE de la Factory : le même tag `stable-AAAAMMJJx` sur le pilot
 * et sur les 13 forges publiques, et une release GitHub sur le pilot (D-262 (a) du 01/12/2026).
 *
 *   node scripts/publier-version-stable.mjs --essai      construit le candidat et joue la porte, sans rien publier ;
 *   node scripts/publier-version-stable.mjs --publier    idem, puis pose et envoie les tags, puis crée la release.
 *
 * Le candidat est l'état PUBLIÉ de chaque dépôt (`origin/main` après `fetch`), jamais son arbre de travail : le
 * travail en cours d'une session n'entre dans aucune version. Il se monte dans un dossier jetable, par des clones
 * partagés au commit exact.
 *
 * LA PORTE, jouée sur le candidat :
 *   P1 installabilité — `installer-projet.mjs --sans-bootstrap` sur un projet vide, avec FORGE_ROOT = le candidat :
 *      la bannière doit dire OPÉRATIONNELLE (le défaut qui faisait dire INCOMPLÈTE ne peut plus venir d'un état
 *      intermédiaire, puisque le candidat n'en a pas) ;
 *   P2 recette du pilot — `oracles/self-tests.mjs` sur le candidat : le nombre d'échecs ne dépasse pas celui de la
 *      version stable précédente (cliquet, lu dans sa release). La première version pose la référence. La recette
 *      hébergée du pilot rend « failure » depuis au moins 200 exécutions (mesuré le 01/12/2026) : exiger zéro
 *      bloquerait toute version, le cliquet empêche au moins la régression.
 *
 * Envoi : `git push origin refs/tags/<version>` dépôt par dépôt, sortie dans un fichier, jamais filtrée (TF-1360),
 * puis vérifié par `git ls-remote`. Le feu vert est D-262 (a), cité dans FORGE_PUSH_GO.
 *
 * Exit : 0 porte verte (et publiée sous --publier) · 1 porte rouge ou envoi refusé · 2 usage.
 */
import { existsSync, mkdtempSync, writeFileSync, readFileSync, rmSync, mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { depotsDuParc, versionSuivante, plusRecente, dossierCanal, journaliser, racineDuPoste, adresseDe, MOTIF_VERSION, rejouerLesRouges, ecrireRouges, facteurDeCharge } from "./lib-canal-stable.mjs";
import { nodeAVide } from "../oracles/lib-charge-poste.mjs";
import { versionsPubliees } from "./canal-stable.mjs";
import { PILOT } from "./lib-parc.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const publier = args.includes("--publier");
// `--reprendre <version>` achève une publication interrompue (un envoi refusé, mesuré le 01/12/2026 : la porte de
// publication a refusé le tag d'une forge pour un nom de produit) : un dépôt qui porte déjà le tag au distant garde ce
// commit, les autres prennent leur origin/main ; P1 se rejoue ; P2 se reprend du rapport enregistré si le pilot n'a pas
// changé de commit, puisqu'elle juge la recette du pilot.
const reprendre = opt("--reprendre");
if (!publier && !args.includes("--essai")) { console.error("usage : node scripts/publier-version-stable.mjs --essai | --publier [--reprendre stable-AAAAMMJJx] [--racine <dossier>] [--garder-candidat]"); process.exit(2); }
const racine = resolve(opt("--racine") || racineDuPoste(resolve(ICI, "..")));
const GO = "D-262 (a) du 01/12/2026 : les produits utilisent une version stable publiée (tag et release GitHub)";
const t0 = Date.now();
const dire = (m) => console.log(`[${Math.round((Date.now() - t0) / 1000)} s] ${m}`);

const lancer = (cmd, argv, o = {}) => {
  const r = spawnSync(cmd, argv, { encoding: "utf8", windowsHide: true, maxBuffer: 64 * 1024 * 1024, ...o, env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GCM_INTERACTIVE: "never", ...(o.env || {}) } });
  return { status: r.error ? 127 : r.status ?? 1, out: (r.stdout || "").trim(), err: (r.stderr || "").trim() };
};
const git = (argv, cwd) => lancer("git", argv, { cwd });
const echouer = (m, extra = []) => { console.log(`[FAIL] ${m}`); for (const x of extra) console.log(`  - ${x}`); process.exit(1); };

// 1. L'état publié de chaque dépôt -------------------------------------------------------------
const depots = depotsDuParc();
const shas = {};
const dejaPublies = new Set();
for (const d of depots) {
  const rep = join(racine, d.nom);
  if (!existsSync(join(rep, ".git"))) echouer(`${d.nom} absent de ${racine} : la version doit couvrir le pilot et les 13 forges`);
  const f = git(["fetch", "--quiet", "--tags", "origin"], rep);
  if (f.status !== 0) echouer(`${d.nom} : fetch refusé (${f.err.slice(0, 160)})`);
  const t = reprendre ? git(["ls-remote", "--tags", "--refs", "origin", `refs/tags/${reprendre}`], rep).out.split(/\s+/)[0] : "";
  if (t) { shas[d.nom] = t; dejaPublies.add(d.nom); continue; }
  const s = git(["rev-parse", "origin/main"], rep);
  if (s.status !== 0) echouer(`${d.nom} : origin/main introuvable`);
  shas[d.nom] = s.out;
}
const publiees = (versionsPubliees({ racine }) || []).filter((v) => v !== reprendre);
const precedente = plusRecente(publiees);
if (reprendre && !MOTIF_VERSION.test(reprendre)) echouer(`--reprendre : nom de version invalide (${reprendre})`);
const version = reprendre || versionSuivante(publiees);
const fichierPublication = join(dossierCanal(racine), `publication-${version}.json`);
dire(`candidat ${version} : ${depots.length} dépôts${reprendre ? `, dont ${dejaPublies.size} déjà au tag (${[...dejaPublies].join(", ") || "aucun"})` : " à leur origin/main"} ; version stable précédente : ${precedente || "aucune"}`);

// 2. Le candidat, dans un dossier jetable --------------------------------------------------------
const base = mkdtempSync(join(tmpdir(), "candidat-stable-"));
const cand = join(base, "parc");
mkdirSync(cand);
const nettoyer = () => { if (!args.includes("--garder-candidat")) try { rmSync(base, { recursive: true, force: true }); } catch { /* jetable */ } };
for (const d of depots) {
  const c = git(["clone", "--quiet", "--shared", "--no-checkout", join(racine, d.nom), join(cand, d.nom)]);
  const k = c.status === 0 ? git(["-c", "advice.detachedHead=false", "checkout", "--quiet", "--detach", shas[d.nom]], join(cand, d.nom)) : c;
  if (k.status !== 0) { nettoyer(); echouer(`${d.nom} : candidat non monté (${k.err.slice(0, 160)})`); }
  if (!existsSync(join(cand, d.nom, d.preuve))) { nettoyer(); echouer(`${d.nom} : preuve absente au commit publié (${d.preuve})`); }
}
dire(`candidat monté sous ${cand}`);

// 3. La porte -----------------------------------------------------------------------------------
const envCand = { FORGE_ROOT: cand, FORGE_RACINE_POSTE: cand, FORGE_SANS_PATH_PERSISTANT: "1", FORGE_SANS_CANAL_STABLE: "1" };
const projet = join(base, "projet-essai");
mkdirSync(projet);
const p1 = lancer(process.execPath, [join(cand, PILOT, "scripts", "installer-projet.mjs"), projet, "--sans-bootstrap", "--json"], { cwd: projet, env: envCand });
let r1 = null;
try { r1 = JSON.parse(p1.out); } catch { /* dit ci-dessous */ }
// `--sans-bootstrap` ne dit jamais OPÉRATIONNELLE (le poste n'est pas joué, par construction) : la porte exige
// qu'aucun contrôle EXÉCUTÉ ne soit rouge, et que forges, skills, adoption et hameçons en fassent partie.
// « pilot trouvable aux sessions suivantes » juge l'endroit où le candidat est MONTÉ (un dossier jetable, hors des
// chemins du lanceur), pas la version : installée sous `<racine>\_stable`, le lanceur la trouve par son pointeur.
// Mesuré au premier essai du 01/12/2026 : seul ce contrôle était rouge, 6 verts sur 7.
const HORS_PORTE = new Set(["pilot trouvable aux sessions suivantes"]);
const p1ok = Boolean(r1 && r1.controles.every((c) => c.ok !== false || HORS_PORTE.has(c.quoi))
  && ["forges", "skills", "adoption du projet", "hameçons du projet"].every((q) => r1.controles.some((c) => c.quoi === q && c.ok === true)));
const p1rouges = r1 ? r1.controles.filter((c) => c.ok === false && !HORS_PORTE.has(c.quoi)).map((c) => `${c.quoi} : ${c.detail}`.slice(0, 220)) : [`sortie illisible (exit ${p1.status}) : ${(p1.out + p1.err).slice(0, 200)}`];
dire(`P1 installabilité : ${p1ok ? "verte" : "ROUGE"}${r1 ? ` (${r1.controles.filter((c) => c.ok).length}/${r1.controles.filter((c) => c.ok !== null).length} contrôles verts)` : ""}`);

let enregistre = null;
try { enregistre = JSON.parse(readFileSync(fichierPublication, "utf8")); } catch { /* aucune porte enregistrée pour cette version */ }
const p2Repris = Boolean(reprendre && enregistre && enregistre.shas && enregistre.shas[PILOT] === shas[PILOT] && enregistre.p2);
let echecs;
let chargeDepart = null, chargeFin = null, rouges = [];
if (p2Repris) {
  echecs = enregistre.p2.liste;
  dire(`P2 reprise du rapport enregistré (${fichierPublication}) : le pilot est au même commit ${shas[PILOT].slice(0, 8)}`);
} else {
  chargeDepart = nodeAVide();
  const p2 = lancer(process.execPath, [join(cand, PILOT, "oracles", "self-tests.mjs")], { cwd: join(cand, PILOT), env: envCand });
  chargeFin = nodeAVide();
  echecs = (p2.out + "\n" + p2.err).split(/\r?\n/).filter((l) => /^\s*\[ECHEC\s*\]/.test(l)).map((l) => l.trim().replace(/\s+/g, " ").slice(0, 160));
}
// Une recette en échec dans la recette complète se rejoue SEULE, une fois, sur le même candidat. Verte seule, elle est
// INSTABLE (sensible à la charge du poste) : elle sort du compte du cliquet et la release la nomme. Le 03/12/2026, la
// même version a vu la recette des sessions (budget de 300 ms) rouge 2 fois sur 3 dans la recette complète, que P2 a
// mis jusqu'à 3 h 35 à jouer, et verte 3 fois sur 3 seule : trois portes rouges pour la charge du poste, pas pour le code.
// Un échec « parc réel » juge l'état du poste et ne se rejoue pas ; une recette rouge seule reste un échec.
// TF-3083 (05/12/2026) : la recette rouge se rejoue seule DEUX fois au plus, la seconde après une pause (FORGE_PAUSE_REJEU_S, 60 s par défaut), avant d'être accusée ; chaque rejeu garde
// sa sortie entière et la charge du poste mesurée avant lui (`<racine>\_stable\porte-<version>-rouges.json` et son dossier de journaux), car la recette complète n'imprime qu'une ligne par recette.
let instables = enregistre && p2Repris ? (enregistre.p2.instables || []) : [];
if (!p2Repris) {
  const pauseBrute = process.env.FORGE_PAUSE_REJEU_S;
  const pauseS = pauseBrute !== undefined && pauseBrute !== "" && Number(pauseBrute) >= 0 ? Number(pauseBrute) : 60;
  const rj = rejouerLesRouges({
    echecs,
    rejouer: (recette) => { const r = lancer(process.execPath, [join(cand, PILOT, recette)], { cwd: join(cand, PILOT), env: envCand }); return { status: r.status, sortie: `${r.out}\n${r.err}`.trim() + "\n" }; },
    mesurerCharge: () => nodeAVide(),
    pause: () => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, pauseS * 1000),
    dire,
  });
  echecs = rj.restants; instables = [...instables, ...rj.instables]; rouges = rj.rouges;
}
const fichierRouges = ecrireRouges(racine, version, rouges, { chargeDepart, chargeFin });
if (fichierRouges) dire(`P2 détail des recettes rouges (sortie entière et charge de chaque rejeu) : ${fichierRouges}`);
let reference = null;
if (precedente) {
  const v = lancer("gh", ["release", "view", precedente, "-R", adresseDe(PILOT, { racine }).replace(/^https:\/\/github\.com\//, "").replace(/\.git$/, ""), "--json", "body", "-q", ".body"]);
  const m = /echecs_recette_pilot:\s*(\d+)/.exec(v.out);
  reference = m ? Number(m[1]) : null;
}
const p2ok = reference === null ? true : echecs.length <= reference;
dire(`P2 recette du pilot : ${echecs.length} échec(s)${reference === null ? " — référence posée par cette version" : ` pour ${reference} à la version précédente`} → ${p2ok ? "verte" : "ROUGE (régression)"}`);

const rapport = {
  version, precedente, shas, p1: { ok: p1ok, rouges: p1rouges },
  p2: {
    ok: p2ok, echecs: echecs.length, reference, liste: echecs, instables,
    // TF-3083 : la charge du poste autour de la recette complète, et par recette rouge le rejeu (statut, durée, charge) ; les sorties entières sont dans `fichierRouges`.
    charge_depart: chargeDepart && { ...chargeDepart, facteur: facteurDeCharge(chargeDepart.mediane) }, charge_fin: chargeFin && { ...chargeFin, facteur: facteurDeCharge(chargeFin.mediane) },
    rouges: rouges.map((r) => ({ ...r, rejeux: r.rejeux.map(({ sortie, ...x }) => x) })), detail_rouges: fichierRouges,
  },
  duree_s: Math.round((Date.now() - t0) / 1000),
};
const fichierRapport = join(base, "rapport.json");
writeFileSync(fichierRapport, JSON.stringify(rapport, null, 1), "utf8");
if (!p1ok || !p2ok) {
  journaliser(racine, { geste: "porte_rouge", version, p1: p1ok, p2: p2ok, echecs: echecs.length, reference, detail_rouges: fichierRouges });
  nettoyer();
  echouer(`porte ROUGE pour ${version} : rien n'est publié`, [...(p1ok ? [] : p1rouges.map((x) => `P1 ${x}`)), ...(p2ok ? [] : echecs.map((x) => `P2 ${x}`))]);
}
if (!publier) {
  nettoyer();
  console.log(`[ok] porte verte pour ${version} (essai) : rien n'est publié ; --publier pose les tags et la release`);
  console.log(JSON.stringify(rapport));
  process.exit(0);
}

// 4. Publication : tags, envoi vérifié, release --------------------------------------------------
// Le rapport de la porte s'enregistre AVANT l'envoi : une publication interrompue se reprend sans rejouer P2.
mkdirSync(dossierCanal(racine), { recursive: true });
writeFileSync(fichierPublication, JSON.stringify(rapport, null, 1), "utf8");
const journalEnvoi = join(base, "envoi.log");
// Le pilot en DERNIER : les postes lisent les versions aux tags du pilot, qui n'en porte donc un qu'une fois les
// 13 forges servies. Une publication interrompue ne montre jamais une version incomplète.
for (const d of [...depots.filter((x) => x.nom !== PILOT), ...depots.filter((x) => x.nom === PILOT)]) {
  const rep = join(racine, d.nom);
  if (dejaPublies.has(d.nom)) { dire(`${d.nom} : ${version} déjà publié sur ${shas[d.nom].slice(0, 8)}`); continue; }
  const local = git(["rev-parse", "--verify", "--quiet", `refs/tags/${version}^{commit}`], rep).out;
  if (local && local !== shas[d.nom]) git(["tag", "-d", version], rep);   // tag local d'un essai interrompu, jamais envoyé
  const t = local === shas[d.nom] ? { status: 0 } : git(["tag", version, shas[d.nom]], rep);
  if (t.status !== 0) echouer(`${d.nom} : tag ${version} non posé (${t.err.slice(0, 160)})`);
  // Sortie dans un fichier, jamais dans un filtre : un filtre qui meurt fait publier sans la porte pre-push (TF-1360).
  const p = spawnSync("git", ["push", "origin", `refs/tags/${version}`], { cwd: rep, encoding: "utf8", windowsHide: true, env: { ...process.env, FORGE_PUSH_GO: GO, GIT_TERMINAL_PROMPT: "0" } });
  writeFileSync(journalEnvoi, `== ${d.nom} exit ${p.status}\n${p.stdout || ""}${p.stderr || ""}\n`, { flag: "a" });
  const l = git(["ls-remote", "--tags", "--refs", "origin", `refs/tags/${version}`], rep);
  if (!l.out.startsWith(shas[d.nom])) echouer(`${d.nom} : tag ${version} absent du dépôt distant après envoi (exit ${p.status}) — journal : ${journalEnvoi}`, [(p.stderr || "").trim().split(/\r?\n/).slice(-3).join(" | ")]);
  dire(`${d.nom} : ${version} publié sur ${shas[d.nom].slice(0, 8)}`);
}
const notes = [
  `Version stable de la Factory Digit-AI et de ses forges (D-262 (a) du 01/12/2026).`,
  ``,
  `Les produits la tirent par \`node scripts/canal-stable.mjs --mettre-a-jour\` (joué à chaque ouverture d'un produit) et la lisent sous \`<racine>\\_stable\\${version}\\\`.`,
  ``,
  `| Dépôt | Commit |`, `|---|---|`,
  ...depots.map((d) => `| ${d.nom} | ${shas[d.nom].slice(0, 12)} |`),
  ``,
  `Porte : P1 installabilité verte ; P2 recette du pilot ${echecs.length} échec(s)${reference === null ? " (référence posée)" : `, ${reference} à ${precedente}`}.`,
  ...(echecs.length ? ["", "Échecs connus de la recette du pilot (cliquet : la version suivante n'en aura pas plus) :", ...echecs.map((e) => `- ${e}`)] : []),
  ...(instables.length ? ["", "Recettes instables, rouges dans la recette complète et vertes rejouées seules (hors du cliquet) :", ...instables.map((e) => `- ${e}`)] : []),
  ``,
  `echecs_recette_pilot: ${echecs.length}`,
].join("\n");
const fichierNotes = join(base, "notes.md");
writeFileSync(fichierNotes, notes, "utf8");
const depotGh = adresseDe(PILOT, { racine }).replace(/^https:\/\/github\.com\//, "").replace(/\.git$/, "");
const rel = lancer("gh", ["release", "create", version, "-R", depotGh, "--title", `Factory ${version}`, "--notes-file", fichierNotes, "--verify-tag"]);
if (rel.status !== 0) echouer(`release ${version} non créée (${rel.err.slice(0, 200)}) ; les tags sont publiés : la rejouer par gh release create ${version} -R ${depotGh} --notes-file <notes>`);
journaliser(racine, { geste: "publication", version, shas, echecs: echecs.length });
nettoyer();
console.log(`[ok] ${version} publiée : ${depots.length} tags envoyés et vérifiés, release ${rel.out.split(/\r?\n/).pop()}`);
console.log(JSON.stringify(rapport));
