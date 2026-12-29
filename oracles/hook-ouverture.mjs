#!/usr/bin/env node
/**
 * hook-ouverture.mjs — hook `SessionStart` de Claude Code : la règle de fraîcheur s'EXÉCUTE
 * au lieu d'être rappelée. À l'ouverture (ou la reprise) d'une session : `bootstrap.mjs --pull`
 * (pilot, treize forges, skills — versions affichées), contrôle des README d'input\/output\,
 * puis les gates actifs sont dits à l'assistant — ce que ce hook imprime entre dans son
 * contexte.
 *
 * Pourquoi (R-44, mandat humain du 20/08 : « les mises à jour des forges ne sont toujours pas
 * appliquées ») : CLAUDE.md disait « à l'ouverture de tout run — pull + bootstrap --pull » ;
 * aucune session ne le faisait sans y être invitée. La règle a désormais un exécutant.
 *
 * Options : --sans-bootstrap · --sans-readme (sessions produit : les README du pilot ne sont
 * pas leur affaire) · --pilot <dossier> (lanceur produit : chemin du pilot résolu) ·
 * --contexte-json (sortie `hookSpecificOutput.additionalContext`, exigée quand le hook est déclaré
 * `async` — voir la fin du fichier) · --recette-hebergee-seule (TF-3333 : les seules lignes de la
 * recette hébergée du pilot, sans tirage ni relevé — la recette du hook s'y appuie).
 */
import { existsSync, readFileSync, readdirSync, copyFileSync, mkdirSync, appendFileSync, writeFileSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir, hostname } from "node:os";
import { join, dirname, sep, isAbsolute, relative } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { passerOuvertureEnAsync, fusionnerHooksDuGabarit, ancrerCommandesFactory } from "./lib-ouverture-async.mjs";
import { borner, BUDGET_CONTEXTE_ASYNC } from "./lib-budget-contexte.mjs";
import { lireEntreeHook, gestesDansFenetre, lignesGestesAvant } from "./lib-gestes-avant-releve.mjs";
import { constatR47 } from "./lib-resume-r47.mjs";
import { lignesOuverture as lignesSuggestionSaisie } from "./oracle-suggestion-saisie.mjs";
import { lancerRejeuHebdomadaire, lignesOuverture as lignesConsommateursRouges, lignesRejeuOuverture, traceRouges } from "./consommateurs-skills.mjs";
import { skillsInstalles } from "../scripts/lib-config-installee.mjs";
import { racineDuPoste } from "../scripts/lib-canal-stable.mjs";
import { lignesEssaiNocturne, essaisNocturnes, dernierePose, versionsConnues, essaiEnCours, lireTache } from "../scripts/lib-essai-nocturne.mjs";
import { projetCommunDeclare } from "./lib-projet-commun-declare.mjs";
import { LECTEUR_MINUSCULE } from "./hook-flotte.mjs";
import { retirer } from "./hook-ecriture.mjs";
import { cheminTrace as cheminTraceWorkflows, lancerReleve as lancerReleveWorkflows, lignesOuverture as lignesWorkflowsHeberges, lignesOuvertureProduit as lignesWorkflowsProduit, aDesWorkflows as aDesWorkflowsHeberges } from "./releve-workflows-heberges.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
// TF-1635 (c) : l'instant où le relevé commence, et l'entrée du hook (chemin de la transcription),
// lue avant tout geste lent — elle sert à déclarer les gestes faits pendant le tirage.
const DEBUT_RELEVE = Date.now();
const ENTREE_HOOK = args.includes("--contexte-json") ? lireEntreeHook() : null;
const iPilot = args.indexOf("--pilot");
const PILOT = iPilot >= 0 ? args[iPilot + 1] : join(ICI, "..");
// TF-1887 (19/10/2026) : un chemin de COMMANDE prescrite s'écrit avec des barres obliques. Sous Git Bash, la
// barre inverse non protégée est avalée (`--racines output\03-Syntheses` devenait `output03-Syntheses`, exit 2) ;
// Node accepte la barre oblique sous Windows comme sous Bash. La prose des documents garde ses barres inverses.
const enSlash = (p) => String(p).replace(/\\/g, "/");
const lignes = [];

// TF-3330 (23/12/2026, réponse « A1, A2 » du porteur) — APRÈS UN COMPACTAGE, LES GATES SE REDISENT.
// Le fait, mesuré le 23/12/2026 (Claude Code 2.1.353, Opus 5.5, session d'essai de 159 914 jetons) : les
// gates entrent au contexte par le relevé d'ouverture, que le compactage remplace par un résumé. Quand le
// résumé reprend la consigne de suggestion de saisie (S175), elle tient (6 reprises des sélecteurs sur 6) ;
// quand il ne la reprend pas, elle est perdue (0 sur 6). Réinjectée par un hook SessionStart au matcher
// « compact » : 6 sur 6. `--gates-seuls` rend donc les seuls gates, sans tirage, sans fusion des réglages,
// sans relevé, en moins d'une seconde : c'est `hook-gates.mjs` qui l'appelle, en synchrone.
if (args.includes("--gates-seuls")) {
  console.log(["## Rappel après compactage (TF-3330) : le résumé ne garde pas les règles de session, les voici de nouveau.", ...lignesGates().slice(1)].join("\n"));
  process.exit(0);
}

// TF-3333 (ACT-02 du diagnostic « SWOT Actions de la Factory », 23/12/2026) — LE DERNIER VERDICT DE LA RECETTE HÉBERGÉE DU PILOT SE DIT À L'OUVERTURE, ET TROIS ÉCHECS DE SUITE
// OUVRENT UN CANDIDAT AU REGISTRE. Le fait, mesuré le 23/12/2026 : le workflow « Recette pilot (hébergée) » compte 0 succès sur 400 exécutions du 29/10 au 22/12, et aucun sujet
// n'en est né ; le relevé de TF-2442 ne lit que les produits du parc, jamais le pilot lui-même. La lecture est directe (`gh run list`, lecture seule, cwd du pilot, branche main,
// délai de 20 s : 1,8 s mesuré au repos le 23/12/2026, 22 à 119 s sous la charge d'une recette entière et de 6 agents) ; une lecture impossible (gh absent, non connecté, hors ligne, délai dépassé) se dit avec sa cause, jamais comme « sain ».
// LA SÉRIE : exécutions terminées de la plus récente à la plus ancienne ; failure, timed_out et startup_failure comptent, success l'arrête, le reste est ignoré (même règle que
// releve-workflows-heberges.mjs). LE CANDIDAT : à 3 échecs de suite, `todo/journaliser.mjs` (seul écrivain des sujets nés hors d'un lot) écrit une création de la classe
// `echec-de-workflow-heberge-sans-alerte`, marquée `mecanisme`. UNE SEULE FOIS PAR SÉRIE : aucun nouveau sujet tant qu'un sujet ouvert porte la marque, ni tant qu'un sujet marqué
// date d'après le dernier succès (la série n'a pas été interrompue, même si ce sujet est clos).
// LE DOUBLON : 2 sessions peuvent s'ouvrir ensemble, une autre peut ingérer un lot. Trois barrières. (1) Un verrou à création exclusive (`wx`) hors du dépôt : la seconde ouverture
// ne lit ni n'écrit, elle le dit. (2) Sous le verrou, le registre et son archive sont RELUS, le numéro est le plus grand TF + 1 au moment d'écrire, et la présence d'un sujet marqué
// se juge sur cette relecture. (3) `journaliser.mjs` rejoue `oracle-todo` après l'ajout et reprend le fichier à l'octet près si R2 (une seule création par id) échoue : un numéro pris entre
// la relecture et l'ajout par un écrivain hors verrou annule l'écriture, et une seconde tentative relit. NON JUGÉ (déclaré) : 2 postes qui frappent le même numéro sans se voir
// (le tirage `--pull` de cette ouverture les a rapatriés ; la collision restante se règle à la publication) ; une série de plus de 100 exécutions sans succès, dont le début échappe à la lecture.
// Variables de recette : FORGE_SANS_RECETTE_HEBERGEE=1 (rien n'est lu), FORGE_GH_SCRIPT (faux gh, déjà celui de TF-2442), FORGE_REGISTRE_TODO (registre jetable : sans lui, un faux gh
// n'écrit JAMAIS au registre réel), FORGE_DELAI_RECETTE_HEBERGEE_MS.
const RECETTE_HEBERGEE = { workflow: "Recette pilot (hébergée)", branche: "main", seuil: 3, limite: 100, mecanisme: "recette-hebergee-ouverture", classe: "echec-de-workflow-heberge-sans-alerte" };
const ECHECS_RECETTE = new Set(["failure", "timed_out", "startup_failure"]);
const MARQUE_CLOS = new Set(["corrige", "ecarte", "archive"]);

/** Lit les exécutions du workflow sur la branche : { runs } ou { non_relevee: <cause en clair> }. Jamais le compte connecté : la sortie d'erreur de gh est classée, pas recopiée. */
function lireRecetteHebergee(delaiMs) {
  const args = ["run", "list", "--workflow", RECETTE_HEBERGEE.workflow, "--branch", RECETTE_HEBERGEE.branche, "--limit", String(RECETTE_HEBERGEE.limite), "--json", "databaseId,status,conclusion,createdAt"];
  const faux = process.env.FORGE_GH_SCRIPT;
  if (faux && !existsSync(faux)) return { non_relevee: "gh absent du poste (le faux gh désigné n'existe pas)" };
  const opts = { encoding: "utf8", timeout: delaiMs, cwd: PILOT, windowsHide: true };
  const r = faux ? spawnSync(process.execPath, [faux, ...args], opts) : spawnSync("gh", args, opts);
  if (r.error?.code === "ENOENT") return { non_relevee: "gh absent du poste" };
  if (r.error?.code === "ETIMEDOUT" || (r.signal && !r.error)) return { non_relevee: `délai de ${Math.round(delaiMs / 1000)} s dépassé` };
  if (r.error) return { non_relevee: `gh n'a pas démarré (${r.error.code || "erreur"})` };
  if (r.status !== 0) {
    const e = String(r.stderr || "").toLowerCase();
    return { non_relevee: /auth login|not logged|authentication|bad credentials|http 401/.test(e) ? "gh non connecté"
      : /could not resolve|dial tcp|network|connection|no such host|unreachable|timed out/.test(e) ? "hors ligne ou GitHub injoignable" : `gh a rendu le code ${r.status}` };
  }
  try { const runs = JSON.parse(r.stdout); return Array.isArray(runs) ? { runs } : { non_relevee: "sortie de gh illisible" }; } catch { return { non_relevee: "sortie de gh illisible" }; }
}

/** La série d'échecs de suite d'une liste d'exécutions : { n, dernier, plusAncien, succes, lues, tronquee }. */
function serieRecetteHebergee(runs) {
  const tri = runs.filter((r) => r && r.createdAt).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  let n = 0, dernier = null, plusAncien = null, succes = null;
  for (const r of tri) {
    if (r.status && r.status !== "completed") continue;   // en cours ou en file : ne dit rien du code
    if (ECHECS_RECETTE.has(r.conclusion)) { n++; plusAncien = r; dernier = dernier || r; continue; }
    if (r.conclusion === "success") { succes = r; dernier = dernier || r; break; }
    /* annulée, sautée, neutre, périmée, action requise : ignorée */
  }
  return { n, dernier, plusAncien, succes, lues: tri.length, tronquee: !succes && tri.length >= RECETTE_HEBERGEE.limite };
}

/** Le registre et son archive, relus : le prochain numéro TF et les sujets portant la marque du mécanisme. */
function etatRegistreRecette(registre) {
  const lire = (f) => (existsSync(f) ? readFileSync(f, "utf8").split(/\r?\n/).filter((l) => l.trim()).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } }) : []);
  const actifs = lire(registre), archives = lire(join(dirname(registre), "TODO-ARCHIVE.jsonl"));
  const marques = new Map();
  for (const e of actifs) {
    if (e.ev === "creation" && e.mecanisme === RECETTE_HEBERGEE.mecanisme) marques.set(e.id, { id: e.id, statut: e.statut, ts: e.ts });
    else if (e.ev === "maj" && e.statut && marques.has(e.id)) marques.get(e.id).statut = e.statut;
  }
  for (const e of archives) if (e.ev === "creation" && e.mecanisme === RECETTE_HEBERGEE.mecanisme && !marques.has(e.id)) marques.set(e.id, { id: e.id, statut: "archive", ts: e.ts });
  const numeros = [...actifs, ...archives].map((e) => /^TF-(\d{4})$/.exec(String(e.id || ""))).filter(Boolean).map((m) => Number(m[1]));
  const creations = (id) => actifs.filter((e) => e.ev === "creation" && e.id === id).length;
  return { prochain: (numeros.length ? Math.max(...numeros) : 0) + 1, marques: [...marques.values()], creations };
}

/** Un sujet marqué qui empêche d'en ouvrir un autre : un sujet ouvert, ou un sujet daté d'après le dernier succès (la série est déjà proposée). */
function sujetDeLaSerie(marques, succes) {
  const ouvert = marques.find((m) => !MARQUE_CLOS.has(m.statut));
  if (ouvert) return { ...ouvert, raison: "ouvert" };
  const clos = marques.find((m) => !succes || Date.parse(m.ts) > Date.parse(succes.createdAt));
  return clos ? { ...clos, raison: "série déjà proposée, sujet clos" } : null;
}

const jourRecette = (ts) => String(ts || "?").slice(0, 10);
const heureRecette = (ts) => String(ts || "").slice(11, 16);

/** Écrit le candidat sous verrou. Rend { etat: "ecrit" | "present" | "verrou" | "refuse", id?, statut?, motif? }. */
function ecrireCandidatRecette(registre, serie) {
  const verrou = join(tmpdir(), `digit-ai-recette-hebergee-${registre.replace(/[^A-Za-z0-9]+/g, "_").slice(-100)}.verrou`);
  const prendre = () => { try { writeFileSync(verrou, JSON.stringify({ pid: process.pid, ts: new Date().toISOString() }), { encoding: "utf8", flag: "wx" }); return true; } catch (e) { if (e?.code === "EEXIST") return false; throw e; } };
  if (!prendre()) {
    let v = null; try { v = JSON.parse(readFileSync(verrou, "utf8")); } catch { /* illisible : tenu pour récent s'il vient d'être écrit */ }
    let vivant = true;
    if (v) { try { process.kill(v.pid, 0); } catch (e) { vivant = e.code === "EPERM"; } vivant = vivant && Date.now() - Date.parse(v.ts) <= 120000; }
    if (vivant || (!v && Date.now() - statSync(verrou).mtimeMs < 5000)) return { etat: "verrou" };
    retirer(verrou);                         // verrou d'une ouverture morte ou de plus de 2 min : repris
    if (!prendre()) return { etat: "verrou" };
  }
  let dossier = null;
  try {
    dossier = mkdtempSync(join(tmpdir(), "recette-hebergee-"));
    for (let essai = 1; essai <= 2; essai++) {
      const etat = etatRegistreRecette(registre);
      const deja = sujetDeLaSerie(etat.marques, serie.succes);
      if (deja) return { etat: "present", id: deja.id, statut: deja.statut, motif: deja.raison };
      const id = `TF-${String(etat.prochain).padStart(4, "0")}`;
      const jour = new Date();
      const date = `${jour.getFullYear()}-${String(jour.getMonth() + 1).padStart(2, "0")}-${String(jour.getDate()).padStart(2, "0")}`;
      const plus = serie.tronquee ? " ou plus" : "";   // la série atteint la limite de lecture sans succès : son début échappe
      const depuis = jourRecette(serie.plusAncien.createdAt), dernierJour = jourRecette(serie.dernier.createdAt);
      const auPlusTard = serie.tronquee ? " au plus tard" : "";   // série tronquée : la plus ancienne exécution lue n'est pas le début de la série
      const evenement = {
        ev: "creation", id,
        titre: `pilot : la recette hébergée échoue ${serie.n} fois de suite${plus} sur ${RECETTE_HEBERGEE.branche} depuis le ${depuis.split("-").reverse().join("/")}${auPlusTard}, sans sujet ouvert`,
        contenu: `Le workflow « ${RECETTE_HEBERGEE.workflow} » du pilot échoue ${serie.n} fois de suite${plus} sur ${RECETTE_HEBERGEE.branche}, depuis le ${depuis}${auPlusTard}. `
          + `La dernière exécution terminée date du ${dernierJour} : n° ${serie.dernier.databaseId}, conclusion ${serie.dernier.conclusion}. `
          + (serie.succes ? `Le dernier succès date du ${jourRecette(serie.succes.createdAt)}. ` : `Aucun succès dans les ${serie.lues} exécutions lues. `)
          + `Le relevé d'ouverture ouvre ce candidat au seuil de ${RECETTE_HEBERGEE.seuil} échecs de suite, parce qu'aucun sujet ouvert n'en suivait la panne. `
          + `Lire les journaux (gh run view ${serie.dernier.databaseId} --log-failed), trouver la cause, la corriger ou décider de retirer le workflow. `
          + `Le mécanisme n'ouvre qu'un sujet par série d'échecs : un succès de la recette remet le compteur à zéro.`,
        demandeur: "hook d'ouverture du pilot, relevé de la recette hébergée (TF-3333, ACT-02)",
        source: `oracles/hook-ouverture.mjs, lecture de gh run list sur « ${RECETTE_HEBERGEE.workflow} », branche ${RECETTE_HEBERGEE.branche}, le ${date}`,
        date_demande: date, forges_cibles_initiales: ["digit-ai-factory"],
        score: { gain: 4, preuve: 5, effort: 2, valeur: 10 }, statut: "candidat", classe: RECETTE_HEBERGEE.classe,
        preuve_du_cout: `${serie.n} échecs de suite${plus} de la recette hébergée sur ${RECETTE_HEBERGEE.branche}, du ${depuis} au ${dernierJour}, sans sujet au registre`,
        mecanisme: RECETTE_HEBERGEE.mecanisme, serie_depuis: serie.plusAncien.createdAt,
      };
      const fichier = join(dossier, `evenement-${essai}.json`);
      writeFileSync(fichier, JSON.stringify(evenement), "utf8");
      const r = spawnSync(process.execPath, [join(PILOT, "todo", "journaliser.mjs"), "--fichier", fichier, "--registre", registre], { encoding: "utf8", cwd: PILOT, timeout: 90000 });
      let corps = {}; try { corps = JSON.parse(r.stdout || "{}"); } catch { /* le code de sortie tranche */ }
      if (r.status === 0 && etatRegistreRecette(registre).creations(id) === 1) return { etat: "ecrit", id };
      if (essai === 2 || !/seconde creation|R2/.test(`${corps.message || ""} ${r.stdout || ""}`)) return { etat: "refuse", motif: String(corps.message || r.stderr || `exit ${r.status}`).slice(0, 220) };
    }
  } finally { if (dossier) retirer(dossier); retirer(verrou); }
  return { etat: "refuse", motif: "aucune tentative n'a abouti" };
}

/** Les lignes de la section : le dernier verdict, puis ce qui s'est écrit ou non au registre. */
function lignesRecetteHebergee() {
  const t0 = Date.now();
  const delai = Number(process.env.FORGE_DELAI_RECETTE_HEBERGEE_MS) > 0 ? Number(process.env.FORGE_DELAI_RECETTE_HEBERGEE_MS) : 20000;
  const out = ["", `## Recette hébergée du pilot (TF-3333, ACT-02 — « ${RECETTE_HEBERGEE.workflow} », branche ${RECETTE_HEBERGEE.branche}, lecture seule de \`gh run list\`)`];
  const lu = lireRecetteHebergee(delai);
  const duree = () => `lu en ${Date.now() - t0} ms`;
  if (lu.non_relevee) return [...out, `- NON relevée (≠ saine) : ${lu.non_relevee} — ni défaut constaté ni état sain ; lire soi-même \`gh run list --workflow "${RECETTE_HEBERGEE.workflow}" --branch ${RECETTE_HEBERGEE.branche} --limit 10\` (${duree()}).`];
  const s = serieRecetteHebergee(lu.runs);
  if (!s.dernier) return [...out, `- aucune exécution terminée, réussie ou en échec, parmi les ${s.lues} lue(s) (${duree()}).`];
  const quand = `le ${jourRecette(s.dernier.createdAt)} à ${heureRecette(s.dernier.createdAt)} UTC (exécution n° ${s.dernier.databaseId})`;
  if (s.n === 0) return [...out, `- dernier verdict : **succès** ${quand}, 0 échec de suite (${duree()}).`];
  out.push(`- dernier verdict : **échec** (${s.dernier.conclusion}) ${quand}, **${s.n} échec(s) de suite${s.tronquee ? " ou plus" : ""}** depuis le ${jourRecette(s.plusAncien.createdAt)}${s.tronquee ? " au plus tard" : ""}`
    + `${s.succes ? `, dernier succès le ${jourRecette(s.succes.createdAt)}` : s.tronquee ? `, série plus longue que les ${s.lues} exécutions lues` : ", aucun succès antérieur lu"} (${duree()}).`);
  if (s.n < RECETTE_HEBERGEE.seuil) return out;
  const registre = process.env.FORGE_REGISTRE_TODO || join(PILOT, "todo", "TODO.jsonl");
  if (process.env.FORGE_GH_SCRIPT && !process.env.FORGE_REGISTRE_TODO) return [...out, "- aucun candidat écrit : le gh est simulé (FORGE_GH_SCRIPT) et aucun registre jetable n'est désigné (FORGE_REGISTRE_TODO) ; le registre réel n'est jamais écrit sur une lecture simulée."];
  const r = ecrireCandidatRecette(registre, s);
  if (r.etat === "ecrit") out.push(`- **candidat ${r.id} ouvert au registre** (${s.n} échecs de suite, seuil de ${RECETTE_HEBERGEE.seuil}, classe \`${RECETTE_HEBERGEE.classe}\`) par \`todo/journaliser.mjs\` : non enregistré dans git, à lire et à trier avec les autres candidats.`);
  else if (r.etat === "present") out.push(`- aucun nouveau candidat : ${r.id} (${r.statut}) porte déjà cette série d'échecs (${r.motif}).`);
  else if (r.etat === "verrou") out.push("- aucun candidat écrit par cette ouverture : une autre ouverture tient le verrou d'écriture et propose le sien (un seul par série).");
  else out.push(`- candidat NON écrit (le registre est resté intact) : ${r.motif}`);
  return out;
}

// TF-3333 : `--recette-hebergee-seule` rend les seules lignes de la section « Recette hébergée du pilot » (lecture de `gh run list`, candidat éventuel), sans tirage, sans relevé,
// en moins de 2 s : c'est ce qui rend la recette de cette section jouable (une ouverture entière dure plusieurs minutes sous charge). Chez le pilot seulement.
if (args.includes("--recette-hebergee-seule")) {
  console.log(lignesRecetteHebergee().join("\n"));
  process.exit(0);
}

// TF-3337 (ACT-06 du diagnostic « SWOT Actions de la Factory », 23/12/2026) — L'ESSAI NOCTURNE DE LA PORTE DE VERSION STABLE SE LIT À L'OUVERTURE, ET LE PORTEUR N'EST APPELÉ QUE SUR PORTE VERTE.
// Le fait, mesuré le 23/12/2026 : une publication de version stable garde le porteur 197 minutes devant la porte, parce qu'elle se joue en session. Une tâche planifiée du poste joue chaque nuit
// `scripts/lancer-essai-nocturne.mjs` (l'essai de `publier-version-stable.mjs`, rien de publié), qui écrit au journal du canal stable ; cette section le lit. Quatre états, une ligne chacun :
// tâche absente → la commande qui la pose ; tâche posée sans essai depuis 48 h (2 nuits) → l'essai est muet ; dernier essai vert dont le candidat n'est pas publié → la version peut se publier ;
// dernier essai rouge → la ligne s'adresse à la session (nombre d'échecs, fichier de sortie), le porteur n'est pas appelé. Un dernier essai vert déjà publié se dit en une ligne plate.
// Chez le PILOT seulement (sans `--pilot`) : un produit ne publie pas de version. FORGE_SANS_ESSAI_NOCTURNE=1 : rien n'est lu (la recette du hook le pose par défaut ; son banc dédié l'ôte, sur un
// faux `schtasks` (FORGE_SCHTASKS_SCRIPT) et une racine du poste jetable (FORGE_RACINE_POSTE)). `--essai-nocturne-seul` rend les seules lignes de cette section, sans tirage ni relevé, en moins de 2 s.
function lignesEssaiNocturneOuverture() {
  const racine = racineDuPoste(PILOT);
  return ["", "## Essai nocturne de la version stable (TF-3337, ACT-06 — tâche planifiée du poste, journal du canal stable)",
    ...lignesEssaiNocturne({
      tache: lireTache(), essais: essaisNocturnes(racine), pose: dernierePose(racine), publiees: versionsConnues(racine), enCours: essaiEnCours(racine),
      commandePose: `node ${enSlash(join(PILOT, "scripts", "installer-essai-nocturne.mjs"))} --poser`, commandeEtat: `node ${enSlash(join(PILOT, "scripts", "installer-essai-nocturne.mjs"))} --etat`,
    })];
}
if (args.includes("--essai-nocturne-seul")) {
  console.log(lignesEssaiNocturneOuverture().join("\n"));
  process.exit(0);
}

// TF-3346 (ACT-15 du diagnostic « SWOT Actions de la Factory », décision du porteur D-324 (c) du 24/12/2026) — LA REVUE DE SOI HEBDOMADAIRE SE DIT À L'OUVERTURE DU PILOT,
// À LA SESSION QUI LA JOUE. `scripts/revue-de-soi.mjs` joue les capteurs du pilot et inscrit 5 candidats au plus par revue ; sans invocateur, sa cadence resterait une intention
// (même raison que la revue hebdomadaire et les revues datées). Une ligne : la revue est due le lundi, ou quand le dernier relevé du poste a plus de 7 jours ; elle dit le rang de
// la revue d'essai (1 à 4), la commande, et la pause ou l'arrêt quand ils tiennent. Elle s'adresse à la session : le porteur n'est pas appelé. Chez le pilot seulement. Lecture seule
// (journaux `todo/observabilite/revue-de-soi-*.jsonl`, registre filtré par chaîne). Recette : `--revue-de-soi-seule` (les seules lignes de la section, sans tirage),
// FORGE_REVUE_DE_SOI_JOURNAUX (dossier de journaux jetable), FORGE_REGISTRE_TODO (registre jetable, déjà celui de TF-3333), FORGE_REVUE_DE_SOI_MAINTENANT (un instant ISO, pour le lundi).
async function lignesRevueDeSoi() {
  const { lignesOuverture } = await import(pathToFileURL(join(PILOT, "scripts", "revue-de-soi.mjs")).href);
  const m = process.env.FORGE_REVUE_DE_SOI_MAINTENANT;
  return lignesOuverture({ racine: PILOT, dossierJournaux: process.env.FORGE_REVUE_DE_SOI_JOURNAUX || undefined, registre: process.env.FORGE_REGISTRE_TODO || undefined, maintenant: m ? new Date(m) : undefined });
}
if (args.includes("--revue-de-soi-seule")) {
  console.log((await lignesRevueDeSoi()).join("\n"));
  process.exit(0);
}

// TF-1635 (13/10/2026) — LE PRODUIT PASSE SON HOOK D'OUVERTURE EN ASYNC, AVANT TOUT GESTE LENT.
// Le gabarit `settings-produit.json` est corrigé, mais `.claude/settings.json` d'un produit n'est
// jamais recopié : mesuré le 13/10, 19 produits sur 19 gardaient le hook synchrone à 240 s, que
// l'extension VS Code coupe à 60 s. La réparation est faite ICI, en premier, parce qu'un hook
// synchrone coupé à 60 s ne laisse rien faire à ce qu'il aurait joué ensuite. Lancé en synchrone
// (sans `--contexte-json`), le hook rend aussitôt la main avec les seules règles de session : le
// relevé complet attend l'ouverture suivante, déjà asynchrone, plutôt que de faire échouer celle-ci.
// TF-1755 (15/10/2026) — ET TOUTE ENTRÉE DU GABARIT QUI MANQUE AU PRODUIT S'Y AJOUTE, au même moment et
// par le même principe : chirurgical, ajout seulement, exclusions déclarées par le produit dans le
// fichier (`_hooks_factory_exclus`). Seulement chez un produit qui porte le lanceur : sans lui, une
// entrée ajoutée appellerait un fichier absent.
const lignesFusion = [];
if (iPilot >= 0 && existsSync(join(process.cwd(), "forge", "hooks", "factory.mjs"))) {
  const fu = fusionnerHooksDuGabarit(join(process.cwd(), ".claude", "settings.json"), join(PILOT, "gabarits", "settings-produit.json"));
  if (fu.etat === "corrige") lignesFusion.push("## Câblage des hooks de la factory (TF-1755)",
    `- \`.claude/settings.json\` : ${fu.ajoutes.length} entrée(s) du gabarit ajoutée(s)${fu.ajoutes.length ? ` — ${fu.ajoutes.join(", ")}` : ""}`
      + (fu.elargis?.length ? `, ${fu.elargis.length} élargie(s) au matcher du gabarit — ${fu.elargis.join(", ")} (TF-2185)` : "") + ` ; rien d'autre n'est touché. Actives à la prochaine session. Enregistrer ce changement avec le travail du produit ; pour en écarter une, la déclarer sous \`_hooks_factory_exclus\` avec son motif.`
      + (fu.exclus.length ? ` Exclusion(s) déclarée(s) et respectée(s) : ${fu.exclus.join(", ")}.` : ""), "");
  else if (fu.etat === "illisible" || fu.etat === "gabarit_illisible") lignesFusion.push("## Câblage des hooks de la factory (TF-1755)", `- fusion NON jouée (${fu.etat} : ${fu.detail}) : les entrées neuves du gabarit n'atteignent pas ce produit.`, "");
  // TF-1903 (21/10/2026) — ET LA COMMANDE RELATIVE DU LANCEUR S'ANCRE EN PLACE sur la racine du projet : après un `cd`
  // dans un sous-dossier, `node forge/hooks/factory.mjs` ne se trouvait plus et le hook se taisait. Même nom, mêmes
  // options, aucune entrée ajoutée ni retirée : un produit ne se retrouve jamais avec les deux commandes.
  const an = ancrerCommandesFactory(join(process.cwd(), ".claude", "settings.json"));
  if (an.etat === "corrige") lignesFusion.push("## Câblage des hooks de la factory (TF-1903)",
    `- \`.claude/settings.json\` : ${an.ancres.length} commande(s) du lanceur ancrée(s) sur la racine du projet (\`node "\${CLAUDE_PROJECT_DIR}/forge/hooks/factory.mjs" <nom>\`) — ${an.ancres.join(", ")}. Le chemin relatif se résolvait depuis le répertoire courant : après un \`cd\` dans un sous-dossier, ces hooks ne se déclenchaient plus. Mêmes noms et options, permissions et autres réglages intacts. Actives à la prochaine session. Enregistrer ce changement avec le travail du produit.`, "");
}
if (iPilot >= 0) {
  const r = passerOuvertureEnAsync(join(process.cwd(), ".claude", "settings.json"));
  if (r.etat === "corrige" && !args.includes("--contexte-json")) {
    console.log([
      "## Ouverture de session (TF-1635)",
      "- `.claude/settings.json` de ce produit déclarait le hook d'ouverture en synchrone, que l'extension VS Code coupe à 60 s. Il vient d'être passé en `async` avec `--contexte-json` ; le reste du fichier est intact. Le relevé complet (fraîcheur, héritage, boîte d'entrée) arrivera à la prochaine ouverture : ne pas supposer le poste à jour d'ici là. Enregistrer ce changement avec le travail du produit.",
      ...lignesFusion,
      ...lignesGates(),
    ].join("\n"));
    process.exit(0);
  }
  lignes.push(...lignesFusion);
  if (r.etat === "corrige") lignes.push("## Ouverture de session (TF-1635)", "- `.claude/settings.json` de ce produit : hook d'ouverture complété (`async`, `--contexte-json`) ; le reste du fichier est intact. Enregistrer ce changement avec le travail du produit.", "");
  if (r.etat === "illisible") lignes.push("## Ouverture de session (TF-1635)", `- \`.claude/settings.json\` illisible (${r.detail}) : le hook d'ouverture n'a pas pu être vérifié en async. S'il est synchrone, l'extension VS Code coupera l'ouverture à 60 s.`, "");
}

if (!args.includes("--sans-bootstrap")) {
  // D-262 (a) du 01/12/2026 — SOUS LE CANAL STABLE, LA VERSION LUE NE SE TIRE PAS : elle est figée au tag. Le
  // `--pull` se joue depuis l'arbre de travail sur la racine vivante (forges, skills, canal confidentiel), puis
  // `canal-stable --mettre-a-jour` prend la version publiée suivante s'il y en a une.
  const stable = process.env.FORGE_CANAL_STABLE && iPilot >= 0;
  const pilotPull = stable ? process.env.FORGE_PILOT_DEV : PILOT;
  const racineVive = stable ? process.env.FORGE_RACINE_POSTE : null;
  const b = pilotPull ? join(pilotPull, "bootstrap.mjs") : "";
  if (stable && !existsSync(b)) lignes.push(`## Fraîcheur : canal stable ${process.env.FORGE_CANAL_STABLE}, arbre de travail du pilot introuvable — forges et skills NON tirés.`);
  else if (existsSync(b)) {
    // TF-1657 : chez un produit, un défaut du parc (canal confidentiel) n'empêche pas CE produit de
    // travailler — il est dit en avertissement, à relever au lot, sans rendre le poste « NON prêt ».
    const envPull = stable ? { ...process.env, FORGE_ROOT: racineVive } : process.env;
    const r = spawnSync(process.execPath, [b, "--pull", ...(iPilot >= 0 ? ["--pour-produit"] : []), ...(racineVive ? ["--racine", racineVive] : [])], { encoding: "utf8", timeout: 200000, cwd: pilotPull, env: envPull });
    const sortie = (r.stdout || "") + (r.stderr || "");
    const utiles = sortie.split(/\r?\n/).filter((l) => /^\[(DEFAUT|avert|relance)\]|^Poste|^Parc|^\s{2}digit-ai-/.test(l));
    lignes.push(`## Fraîcheur (bootstrap --pull, exit ${r.status ?? "?"})`, ...utiles.map((l) => l.trimEnd()));
    if (r.status !== 0) lignes.push("→ Poste NON prêt : appliquer les remèdes ci-dessus AVANT tout run (règle Fraîcheur, R-19).");
  } else lignes.push("## Fraîcheur : bootstrap.mjs introuvable dans le pilot — mise à jour NON jouée.");
  // D-262 (a) : chez un produit, la version stable suivante se tire ici (la première aussi : un produit qui lisait
  // l'arbre de travail passe au canal dès qu'une version est publiée). Elle sert à la PROCHAINE session.
  const canal = join(PILOT, "scripts", "canal-stable.mjs");
  if (iPilot >= 0 && existsSync(canal) && process.env.FORGE_SANS_CANAL_STABLE !== "1") {
    const c = spawnSync(process.execPath, [canal, "--mettre-a-jour", "--json", ...(racineVive ? ["--racine", racineVive] : [])], { encoding: "utf8", timeout: 180000, cwd: PILOT });
    let o = null;
    try { o = JSON.parse((c.stdout || "").trim().split(/\r?\n/).pop()); } catch { /* sortie illisible : dite ci-dessous */ }
    lignes.push("", `## Canal stable (D-262 (a), scripts/canal-stable.mjs, exit ${c.status ?? "?"})`,
      `- ${stable ? `ce produit lit la version stable ${process.env.FORGE_CANAL_STABLE}` : "ce produit lit l'arbre de travail du pilot"} ; ${o ? `[${o.verdict}] ${o.message}` : `sortie illisible : ${String(c.stderr || c.stdout || "").slice(0, 200)}`}`,
      ...((o && o.defauts) || []).map((d) => `  - ${d}`));
  }
  indicesApresRapatriement();
}

// TF-2048 (02/11/2026) — UN ROUGE NEUF DE CONSOMMATEUR, LAISSÉ PAR UNE PROPAGATION, SE RELIT À L'OUVERTURE du pilot. Le 02/11, la
// recette de forge-design rendait 2 échecs depuis 12 jours (V23, 21/10) : `oracle-skills --appliquer` le dit dans la sortie d'une
// commande, lue ce jour-là ou jamais. La trace est écrite par `oracle-skills.mjs` (voir `consommateurs-skills.mjs`) ; ici, on la lit.
// Chez le pilot seulement (sans `--pilot`) : un produit ne propage rien et ne peut pas réparer un consommateur. Aucun rejeu à
// l'ouverture (les suites vont jusqu'à vingt minutes) : le rejeu est le geste nommé, `--rejouer-consommateurs`.
// D-135 (a) du 02/11/2026 — SAUF UNE FOIS PAR SEMAINE, ET SANS L'ATTENDRE : l'ouverture lance le rejeu de TOUS les dépôts de la table
// dans un processus DÉTACHÉ (`oracle-skills --rejouer-tous-consommateurs`) et poursuit ; un rouge s'affiche à l'ouverture suivante, avec
// 7 jours de retard au plus. Pas de lancement si le dernier rejeu complet a moins de 7 jours ou si un rejeu tourne déjà. L'état se lit
// d'abord (un rejeu coupé, un dépôt sans jugement, 14 jours sans abouti se disent), le lancement vient après. FORGE_SANS_REJEU_HEBDOMADAIRE=1 :
// aucun rejeu n'est lancé (la recette du hook le pose par défaut ; seul son banc du rejeu l'ôte, sur une table factice et une trace jetable).
if (iPilot < 0) {
  try {
    const trace = traceRouges(skillsInstalles().chemin);
    lignes.push(...lignesConsommateursRouges(trace));
    try {
      const lancer = process.env.FORGE_SANS_REJEU_HEBDOMADAIRE === "1" ? null : () => lancerRejeuHebdomadaire({ trace, pilot: PILOT });
      lignes.push(...lignesRejeuOuverture(trace, { lancer }));
    } catch (e) { lignes.push("", `## Rejeu hebdomadaire des consommateurs : NON jugé (${String(e.message).slice(0, 120)}) — D-135 (a), TF-2048`); }
  } catch (e) { lignes.push("", `## Consommateurs des skills : trace NON lue (${String(e.message).slice(0, 120)}) — TF-2048`); }
}

// TF-1359 (D-21 (b), 26/09/2026) — L'UNICITÉ DES INDICES SE REJOUE APRÈS TOUT CE QUI A PU AMENER UN
// LIVRABLE : tirage de ce relevé, rebase ou fusion d'une session depuis l'ouverture précédente. Le
// 23/09, deux synthèses ont pris l'indice « d » sur les deux postes, et seul un passage à la main de
// R-4 l'a vu, seize heures plus tard. La tête relevée à chaque ouverture est gardée dans les
// métadonnées LOCALES de git (rien de suivi, rien de publié) ; seules les collisions qui touchent un
// livrable arrivé depuis sont rejugées — le passif ancien se compte, il ne s'accuse pas à chaque
// ouverture. Tant qu'une collision neuve reste, la tête n'avance pas : elle est redite à l'ouverture
// suivante au lieu de glisser dans le passif.
function indicesApresRapatriement() {
  const outil = join(PILOT, "scripts", "indices-uniques.mjs");
  const g = (...a) => spawnSync("git", ["-C", PILOT, ...a], { encoding: "utf8" });
  const tete = g("rev-parse", "HEAD").stdout.trim();
  const cheminEtat = (() => { const p = g("rev-parse", "--git-path", "digit-ai-derniere-ouverture.json").stdout.trim(); return p ? (isAbsolute(p) ? p : join(PILOT, p)) : null; })();
  if (!existsSync(outil) || !tete || !cheminEtat) return;
  let precedente = null;
  try { precedente = JSON.parse(readFileSync(cheminEtat, "utf8")).tete || null; } catch { /* première ouverture sur ce poste */ }
  const jouer = (...extra) => { const r = spawnSync(process.execPath, [outil, PILOT, "--json", ...extra], { encoding: "utf8", cwd: PILOT }); try { return JSON.parse(r.stdout); } catch { return null; } };
  const o = precedente && precedente !== tete ? jouer("--depuis", precedente) : jouer("--depuis", tete);
  if (!o || !Array.isArray(o.collisions)) { lignes.push("", "## Indices des livrables (R-4, TF-1359) : NON JUGÉ — R-4 illisible, ou tête de l'ouverture précédente introuvable."); return; }
  const passif = `passif : ${o.passif} indice(s) partagé(s) antérieur(s), non rejugé(s)`;
  if (o.collisions.length) {
    lignes.push("", `## Indices des livrables (R-4, TF-1359) : DÉFAUT — ${o.collisions.length} indice(s) partagé(s) par un livrable arrivé depuis l'ouverture précédente`,
      ...o.collisions.map((c) => `- ${c.ou} ${String(c.message).split(" : l'indice existe")[0]}`),
      // TF-2335 (10/11/2026) : le chemin se résout depuis le pilot. Chez un produit, `scripts/allouer-indice.mjs` n'existe pas (ls : No such file).
      `→ réindexer le plus récent : \`node "${enSlash(join(PILOT, "scripts", "allouer-indice.mjs"))}"\`, puis renommer ; la tête relevée n'avance pas avant.`);
    return;
  }
  lignes.push("", !precedente
    ? `## Indices des livrables (R-4, TF-1359) : tête de référence posée (${tete.slice(0, 8)}) ; ${passif}.`
    : precedente === tete
      ? `## Indices des livrables (R-4, TF-1359) : aucun enregistrement depuis l'ouverture précédente ; ${passif}.`
      : `## Indices des livrables (R-4, TF-1359) : uniques pour ce qui est arrivé depuis ${precedente.slice(0, 8)} ; ${passif}.`);
  try { writeFileSync(cheminEtat, JSON.stringify({ tete, releve_le: new Date().toISOString() }), "utf8"); } catch { /* état non écrit : la prochaine ouverture repartira de la référence */ }
}

// ---- L'HÉRITAGE SE VÉRIFIE À L'OUVERTURE, ET PLUS SEULEMENT QUAND UN LOT REMONTE (30/08/2026) --
//
// LE FAIT, mesuré le 30/08 : la règle qui compare les artefacts hérités d'un produit à leur source
// du pilot (R-47) EXISTE, elle est exacte, et elle nomme son remède — jouée sur un produit réel,
// elle rend « forge/RESTITUTION.md diverge de gabarits/RESTITUTION.md. Recopier depuis le pilot ».
// Elle n'était appelée qu'à DEUX moments : quand le pilot ingère un lot de retours de ce produit,
// et quand un humain la lance à la main.
//
// CE QUE ÇA PRODUISAIT : un produit qui consomme la Factory sans jamais renvoyer de lot n'était
// JAMAIS contrôlé. Relevé du parc le même jour — 6 produits instanciés, 2 portant les trois pièces
// de la doctrine, 4 n'en portant aucune. La redescente d'une doctrine dépendait donc du trafic
// sortant de chaque produit, ce que le destinataire a décrit d'un mot : « assez aléatoire ».
//
// CE QUI EST FAIT ICI (décision humaine du 30/08, voie « a ») : le contrôle RECOPIE lui-même les
// artefacts déclarés en COPIE IDENTIQUE, dit lesquels, puis se juge. Le signalement seul avait été
// livré d'abord et la mesure a tranché contre lui : quatre produits sur six vivaient depuis des
// jours avec un défaut que personne n'avait traité. Un signalement que personne ne traite est le
// même trou que l'absence de signalement, avec l'illusion en plus.
//
// POURQUOI CE N'EST PAS LE PILOT QUI ÉCRIT CHEZ LE PRODUIT, et c'est ce qui rend la voie légitime :
// ce hook s'exécute DANS le produit, lancé par la configuration du produit. C'est le produit qui se
// met à jour lui-même, ce que la doctrine autorise ; le pilot ne fait que fournir la source.
//
// TROIS BORNES, chacune posée contre un dégât précis :
//   · SEULS les artefacts en mode `copie_conforme` sont touchés. Ce mode dit littéralement que le
//     produit ne les personnalise JAMAIS et que les faire diverger casse le jugement rendu
//     ailleurs. Les modes `presence` et `presence_et_motif` couvrent au contraire des fichiers
//     légitimement adaptés — un `.gitignore`, un `CLAUDE.md` produit — et y toucher détruirait le
//     travail du produit ;
//   · RIEN si le produit n'a pas de `forge\` : il n'a jamais été instancié, et l'instancier par
//     surprise au démarrage d'une session serait une décision prise à la place de l'humain ;
//   · JAMAIS sur le pilot : `--pilot` n'est passé que par le lanceur d'un produit. Le pilot EST la
//     source, se recopier sur soi-même n'a pas de sens.
//
// L'ORDRE COMPTE : on recopie D'ABORD, on juge ENSUITE. Le compte rendu porte donc la liste de ce
// qui a changé ET le verdict de l'état FINAL — sans quoi il annoncerait un défaut déjà réparé, et
// l'agent qui le lit chercherait à corriger ce qui l'est.
if (iPilot >= 0) {
  const o = join(PILOT, "oracles", "oracle-conformite-projet.mjs");
  const PRODUIT = process.cwd();
  const recopies = [];
  const nes = [];
  const refus = [];
  try {
    const manifeste = join(PILOT, "gabarits", "HERITAGE.json");
    if (existsSync(manifeste) && existsSync(join(PRODUIT, "forge"))) {
      const h = JSON.parse(readFileSync(manifeste, "utf8"));
      const norme = (t) => t.replace(/\r\n/g, "\n");
      for (const a of (h.artefacts || [])) {
        // D-193 (a) du 10/11/2026 (TF-2330, TF-2333) — UN FICHIER À REMPLIR NAÎT À L'OUVERTURE, UNE FOIS. Le calendrier des séances et le
        // registre des engagements se personnalisent (mode `presence`) : ils ne se recopient jamais. Mais la place où inscrire une séance
        // doit exister avant la première séance, comme le `.env` avant le premier secret (TF-0869). `naissance: "si_absent"` : absent, le
        // fichier naît de son modèle, en-tête daté du jour (oracles/lib-calendrier.mjs) ; présent, il n'est jamais touché.
        if (a.naissance === "si_absent" && a.mode !== "copie_conforme") {
          const src = join(PILOT, a.source.replace(/\//g, sep));
          const dst = join(PRODUIT, a.cible.replace(/\//g, sep));
          if (existsSync(dst)) continue;
          if (!existsSync(src)) { refus.push(`${a.source} — modèle absent du pilot, ${a.cible} ne naît pas`); continue; }
          const { instancierNaissance, jourLocal } = await import(pathToFileURL(join(ICI, "lib-calendrier.mjs")).href);
          mkdirSync(dirname(dst), { recursive: true });
          writeFileSync(dst, instancierNaissance(readFileSync(src, "utf8"), jourLocal()), "utf8");
          nes.push(`${a.cible} — né de ${a.source}`);
          continue;
        }
        if (a.mode !== "copie_conforme") continue;
        const src = join(PILOT, a.source.replace(/\//g, sep));
        const dst = join(PRODUIT, a.cible.replace(/\//g, sep));
        if (!existsSync(src)) { refus.push(`${a.source} — source absente du pilot, rien à recopier`); continue; }
        const avant = existsSync(dst) ? norme(readFileSync(src, "utf8")) === norme(readFileSync(dst, "utf8")) : false;
        if (avant) continue;
        // TF-2408 (14/11/2026) — UN NOM DE HOOK QUE LE GABARIT NE PORTE PAS NE S'ÉCRASE PAS. Le 10/11/2026, la recopie du lanceur a retiré chez un produit le nom
        // `fichiers-env` posé par l'autre poste, et le hook de sécurité sautait en exit 0. Une copie qui déclare un nom qu'aucune version du gabarit ne déclare
        // reste en place et se SIGNALE ; le verdict R-47 ci-dessous la tient pour divergente et en dit la cause (relever-heritage.mjs, attribuerDivergence).
        if (existsSync(dst)) {
          const { nomsDeHookHorsGabarit } = await import(pathToFileURL(join(PILOT, "scripts", "relever-heritage.mjs")).href);
          const noms = nomsDeHookHorsGabarit(readFileSync(dst, "utf8"), a.source, PILOT);
          if (noms.length) {
            refus.push(`${a.cible} — déclare le(s) nom(s) de hook ${noms.map((n) => `« ${n} »`).join(", ")} qu'aucune version de ${a.source} ne déclare : l'écraser le retirerait (TF-2408). Remonter le hook au pilot (le nom dans le gabarit, son entrée dans settings-produit.json, son oracle), puis recopier`);
            continue;
          }
        }
        const etat = existsSync(dst) ? "remplacé" : "créé";
        mkdirSync(dirname(dst), { recursive: true });
        copyFileSync(src, dst);
        recopies.push(`${a.cible} — ${etat} depuis ${a.source}`);
      }
    }
  } catch (e) {
    refus.push(`recopie interrompue : ${e.message} — l'état du produit n'est pas garanti, le verdict ci-dessous fait foi`);
  }
  // TF-0869 — le `.env` local NAÎT à l'ouverture, vide, à côté de son exemple. Le fait mesuré le
  // 06/09 : aucun `.env` n'existait chez le produit et rien ne prescrivait d'en créer un ; le
  // commanditaire a donc saisi sa clé d'API dans le `.env.example`, VERSIONNÉ — un commit de plus
  // et le secret partait. Le fichier créé ici est gitignoré (R-14) : la place où poser une valeur
  // existe AVANT qu'on ait besoin d'en poser une. JAMAIS d'écrasement : un `.env` présent porte
  // des valeurs que personne d'autre ne connaît.
  try {
    const ex = [".env.example", ".env.exemple"].map((n) => join(PRODUIT, n)).find((f) => existsSync(f));
    const local = join(PRODUIT, ".env");
    if (ex && !existsSync(local)) {
      const squelette = readFileSync(ex, "utf8").split(/\r?\n/)
        // une variable déléguée à l'humain (« # à fournir : ») naît VIDE, quoi qu'en dise l'exemple
        .map((l) => (/^[A-Z][A-Z0-9_]*=/.test(l) && /#\s*à\s+fournir/i.test(l) ? l.replace(/^([A-Z][A-Z0-9_]*)=[^#]*/, "$1=") : l))
        .join("\n");
      writeFileSync(local, squelette);
      recopies.push(".env — créé depuis .env.example (valeurs « # à fournir : » vides) ; gitignoré, c'est LA place d'un secret — jamais l'exemple (TF-0869)");
    }
  } catch (e) {
    refus.push(`.env local non créé : ${e.message} — poser les valeurs dans un \`.env\` créé à la main, jamais dans \`.env.example\` (TF-0869)`);
  }
  if (existsSync(o)) {
    const r = spawnSync(process.execPath, [o, PRODUIT], { encoding: "utf8", timeout: 60000 });
    let f = null;
    try {
      const brut = r.stdout || "";
      const j = JSON.parse(brut.slice(brut.indexOf("{")));
      f = constatR47(j.findings); // TF-1829 : le pire constat R-47, pas le premier
    } catch { /* verdict illisible : on le dit, on n'invente pas */ }
    lignes.push("", "## Héritage du pilot (R-47)");
    // CE QUI A ÉTÉ ÉCRIT SE DIT AVANT LE VERDICT, toujours, et même quand tout est vert. Un fichier
    // remplacé sous les pieds d'une session sans que rien ne le dise est le pire des deux mondes :
    // l'agent lit un contenu qu'il n'a pas vu changer et n'a aucun moyen de savoir pourquoi.
    // TF-1942 (21/10/2026) : la phrase « modification locale écrasée » ne nommait pas ce qu'elle visait ; un produit a
    // cru ses permissions écrasées et renoncé à poser une règle de sécurité exigée par son client. Elle vise désormais
    // les seuls fichiers REMPLACÉS listés ci-dessus, et dit ce qui n'est jamais recopié.
    if (recopies.length) {
      const remplaces = recopies.filter((r) => / — remplacé depuis /.test(r)).length;
      lignes.push(`- **${recopies.length} artefact(s) MIS À JOUR à l'instant** depuis le pilot (mode « copie identique » — ces pièces ne se personnalisent pas) :`,
        ...recopies.map((r) => `  - ${r}`),
        (remplaces ? `  Une modification locale de l'un des ${remplaces} fichier(s) « remplacé » ci-dessus, et d'eux seuls, a été écrasée : c'est ce que leur mode déclare, et la version du pilot fait foi. ` : "  ")
          + "Rien d'autre n'est recopié : `.claude/settings.json` (permissions `allow`, `ask`, `deny`, `defaultMode`, serveurs MCP, hooks propres), `CLAUDE.md` et les autres fichiers que le produit personnalise ne le sont jamais — l'ouverture n'ajoute à `.claude/settings.json` que les entrées de hook manquantes du gabarit, et n'y réécrit que le chemin relatif du lanceur (TF-1903).");
    }
    if (nes.length) lignes.push(`- **${nes.length} fichier(s) NÉ(S) à l'instant** de leur modèle du pilot (D-193 (a)) : ce produit les remplit, et ils ne seront jamais recopiés ni écrasés :`,
      ...nes.map((r) => `  - ${r}`),
      "  Les enregistrer avec le travail du produit. Une séance datée s'inscrit au calendrier, un engagement d'un document remis au registre.");
    for (const r of refus) lignes.push(`- non recopié : ${r}`);
    if (!f) lignes.push("- verdict ILLISIBLE — le contrôle n'a pas rendu de résultat exploitable ; ce n'est pas un constat sur ce produit.");
    else if (f.statut === "PASS") lignes.push(`- à jour — ${f.message}`);
    else if (f.statut === "SANS_OBJET") lignes.push(`- sans objet — ${f.message}`);
    else {
      // Ce qui RESTE en défaut après la recopie ne peut être qu'un artefact des modes `presence` ou
      // `presence_et_motif` — des fichiers que le produit personnalise légitimement et auxquels ce
      // hook ne touche jamais. Le remède redevient donc un geste, et il est nommé.
      lignes.push(`- **DÉFAUT PERSISTANT après recopie** — ${f.message}`,
        "- Ce qui reste ne relève PAS de la copie identique : ce sont des pièces que ce produit personnalise",
        "  (fichier de consignes, câblage des hooks, exclusions git). Les compléter est un geste de ce produit,",
        `  la source de chacune étant déclarée dans ${join(PILOT, "gabarits", "HERITAGE.json")}. Puis rejouer :`,
        `  node "${enSlash(o)}" "${enSlash(PRODUIT)}"`,
        "- Non bloquant : ce contrôle DÉCLARE ce qu'il ne peut pas réparer, il n'arrête pas la session.");
    }
  }
}

// TF-1758 et TF-1760 (15/10/2026) — LE PRODUIT VOIT SES LOTS NON REMIS ET CE QUE SONT DEVENUS SES RETOURS.
// Mesuré le 15/10 : quatre lots `a_remettre` de 17 à 50 jours, absents du pilot, qu'aucun contrôle ne lisait ;
// et aucune des 24 sections de ce relevé ne disait au produit le sort de ses TF. Le registre public porte
// des pseudonymes : celui de CE produit se retrouve par la table (oracles/lib-retours-produit.mjs), et seul
// lui est imprimé. L'instant de l'ouverture précédente vit dans les métadonnées git LOCALES du produit.
if (iPilot >= 0 && existsSync(join(process.cwd(), "forge", "retours"))) {
  try {
    const t0 = Date.now();
    const { pseudonymesDuProduit, lotsARemettre, vosRetours, SEUIL_H } = await import(pathToFileURL(join(ICI, "lib-retours-produit.mjs")).href);
    const { pseudos, tables, anon } = await pseudonymesDuProduit(process.cwd(), PILOT);
    const enAttente = await lotsARemettre(process.cwd(), PILOT, { anon });
    if (enAttente.length) {
      const jamais = enAttente.filter((l) => l.parvenu === false), parvenus = enAttente.filter((l) => l.parvenu === true);
      lignes.push("", `## Lots de retours restés « a_remettre » plus de ${SEUIL_H} h (TF-1758)`);
      if (jamais.length) lignes.push(`- **${jamais.length} lot(s) JAMAIS parvenu(s) au pilot** — ${jamais.slice(0, 6).map((l) => `« ${l.nom} » (${l.jours} j)`).join(", ")}${jamais.length > 6 ? ", …" : ""} : remettre par \`node forge/retours/oracle-lot.mjs "<lot>.md" --remettre\` (il joue le contrôle, puis copie le lot et son sidecar dans \`${enSlash(join(PILOT, "input", "00-retours", "_arrivee"))}\` à exit 0 seulement, TF-2314), puis passer la ligne de statut à « remis le <date> ».`);
      if (parvenus.length) lignes.push(`- ${parvenus.length} lot(s) déjà reçu(s) par le pilot dont la ligne de statut dit encore « a_remettre » : la passer à « remis le <date> » (seule édition permise d'un lot remis).`);
      const inconnus = enAttente.length - jamais.length - parvenus.length;
      if (inconnus) lignes.push(`- ${inconnus} lot(s) dont l'arrivée au pilot n'a pas pu être vérifiée (boîte du pilot illisible).`);
    }
    const cheminEtat = (() => { const r = spawnSync("git", ["rev-parse", "--git-path", "digit-ai-vos-retours.json"], { encoding: "utf8", cwd: process.cwd() }); const p = (r.stdout || "").trim(); return r.status === 0 && p ? (isAbsolute(p) ? p : join(process.cwd(), p)) : null; })();
    let depuis = null;
    try { depuis = JSON.parse(readFileSync(cheminEtat, "utf8")).ouverture || null; } catch { /* première ouverture, ou hors dépôt git */ }
    const v = vosRetours(pseudos, PILOT, { depuis });
    if (v && v.total) {
      const comptes = Object.entries(v.parStatut).sort((a, b) => b[1] - a[1]).map(([s, n]) => `${n} ${s}`).join(", ");
      lignes.push("", `## Vos retours au registre du pilot (TF-1760)`,
        `- ${v.total} TF désignent ce produit au registre public (pseudonyme : ${pseudos.filter((p) => /^Produit-\d+$/.test(p)).join(", ") || pseudos.join(", ")}) : ${comptes}.`);
      if (depuis) lignes.push(v.closDepuis.length
        ? `- ${v.closDepuis.length} clos depuis votre ouverture précédente (${depuis.slice(0, 16).replace("T", " ")} UTC) : ${v.closDepuis.slice(0, 6).map((x) => `${x.id} ${x.statut} — ${String(x.titre || "").slice(0, 90)}`).join(" ; ")}${v.closDepuis.length > 6 ? " ; …" : ""}`
        : `- aucun clos depuis votre ouverture précédente (${depuis.slice(0, 16).replace("T", " ")} UTC).`);
      lignes.push(`- Détail : \`todo\\TODO.jsonl\` du pilot, ou les lots de travaux reçus sous \`forge\\travaux\\\`.`);
    }
    if (!tables) lignes.push(`- pseudonyme NON résolu (tables du canal confidentiel absentes) : le registre a été lu sous le nom brut seul, ses retours sous pseudonyme ne sont pas comptés.`);
    if (cheminEtat) { try { writeFileSync(cheminEtat, JSON.stringify({ ouverture: new Date().toISOString() }), "utf8"); } catch { /* état non écrit */ } }
    if (Date.now() - t0 > 5000) lignes.push(`- (relevé des retours : ${Date.now() - t0} ms)`);
  } catch (e) { lignes.push("", `- lots et retours du produit : NON relevés (${String(e.message).slice(0, 160)})`); }
}

// TF-1988 (29/10/2026, lot Produit-85 20261024a, RP-3) — LES RETOURS DU LEDGER RESTÉS SANS LOT SE COMPTENT À L'OUVERTURE.
// Mesuré le 24/10 : cinq entrées `type: retour` (seq 11, 12, 15, 20, 38), consignées depuis le 22/10, jamais compilées en
// lot ; aucune ouverture ni fin de tour ne l'avait dit, et leurs cinq classes n'étaient pas au référentiel du pilot. Une
// entrée qu'aucun lot de `forge/retours/` ne cite par son seq, vieille de plus de 24 h, est nommée ; une classe que le
// référentiel du pilot ne connaît pas l'est aussi. Lecture seule : rien n'est écrit au ledger ni au lot.
// TF-2260 (06/11/2026) : le journal hors run (`forge/hors-run.jsonl`, où `ledger.py` écrit quand aucun run n'est ouvert, TF-2223) compte aussi ; il a sa
// section, parce que son `seq` repart de 1 et ne se confond pas avec celui du ledger du run.
if (iPilot >= 0 && (existsSync(join(process.cwd(), "forge", "ledger.jsonl")) || existsSync(join(process.cwd(), "forge", "hors-run.jsonl")))) {
  try {
    const { retoursSansLot, SEUIL_H } = await import(pathToFileURL(join(ICI, "lib-retours-produit.mjs")).href);
    const tous = retoursSansLot(process.cwd(), PILOT);
    const sans = tous ? tous.filter((r) => !r.horsRun) : tous;
    const sansHorsRun = tous ? tous.filter((r) => r.horsRun) : [];
    if (sansHorsRun.length) {
      const plusVieuxHr = Math.max(0, ...sansHorsRun.map((r) => r.jours ?? 0));
      lignes.push("", `## Retours du journal hors run restés sans lot, plus de ${SEUIL_H} h (TF-2260)`,
        `- **${sansHorsRun.length} entrée(s) \`type: retour\`** de \`forge/hors-run.jsonl\` (inscrites hors run, TF-2223) qu'aucun lot de \`forge/retours/\` ne cite : hors-run seq ${sansHorsRun.slice(0, 12).map((r) => r.seq).join(", ")}${sansHorsRun.length > 12 ? ", …" : ""} (la plus ancienne : ${plusVieuxHr} j). `
        + "Les compiler en lot `<projet> - RETOURS - …` avec son sidecar (gabarits/RETOURS-FORGES.md) et les y citer par un segment qui nomme le journal, terminé par « ; » : `forge/hors-run.jsonl seq 1, 2` (leur seq n'est pas celui du ledger du run).");
    }
    if (sans && sans.length) {
      const inconnues = sans.filter((r) => r.classeInconnue);
      const plusVieux = Math.max(0, ...sans.map((r) => r.jours ?? 0));
      lignes.push("", `## Retours du ledger restés sans lot, plus de ${SEUIL_H} h (TF-1988)`,
        `- **${sans.length} entrée(s) \`type: retour\`** de \`forge/ledger.jsonl\` qu'aucun lot de \`forge/retours/\` ne cite : seq ${sans.slice(0, 12).map((r) => r.seq).join(", ")}${sans.length > 12 ? ", …" : ""} (la plus ancienne : ${plusVieux} j). `
        + "Les compiler en lot `<projet> - RETOURS - …` avec son sidecar (gabarits/RETOURS-FORGES.md), puis les remettre au sas du pilot ; hors run, le lot se fait dans le tour.");
      if (inconnues.length) lignes.push(`- ${inconnues.length} d'entre elles portent une classe que le référentiel du pilot ne connaît pas (seq ${inconnues.slice(0, 12).map((r) => r.seq).join(", ")} : ${[...new Set(inconnues.map((r) => `« ${r.classe} »`))].slice(0, 6).join(", ")}) : une classe se crée au pilot, jamais au ledger ; au sidecar, \`classe: classe-a-creer\` et \`classe_proposee\` {cle, famille, libelle}.`);
      const rectifies = sans.filter((r) => r.rectifie); // TF-2913 : une rectification de retour (`rectification_retour`) est DITE, la valeur rectifiée est celle qui compte
      if (rectifies.length) lignes.push(`- ${rectifies.length} d'entre elles portent une rectification (\`rectification_retour\`, TF-2913) appliquée à la lecture : ${rectifies.slice(0, 6).map((r) => `seq ${r.seq} (${r.rectifie.map((x) => `${x.champ} : « ${String(x.ancienne)} » → « ${String(x.valeur)} »`).join(", ")})`).join(" ; ")} — le lot cite la valeur rectifiée.`);
    }
  } catch (e) { lignes.push("", `- retours du ledger sans lot : NON relevés (${String(e.message).slice(0, 160)})`); }
}

// TF-2214 (06/11/2026, RP-34 de Produit-86) — LES DÉCISIONS POSÉES SANS RÉPONSE SE SIGNALENT À L'OUVERTURE. D-48 (réseau vide facturé en Europe du Nord), posée le 03/11, est restée sans réponse ni
// rappel ; les ressources qu'elle visait ont été facturées deux jours. Chaque D-N que `forge/ledger.jsonl` pose (`question_humain`) depuis 14 jours au plus, sans `reponse_humain` postérieure qui
// la nomme, est dite ici ; le bloc 3 de la restitution suivante la rappelle (règle S93 d'oracle-synthese). Lecture seule. Une réponse non consignée avec son numéro compte comme absente : le relevé la dit « sans réponse nommée ».
if (iPilot >= 0 && existsSync(join(process.cwd(), "forge", "ledger.jsonl"))) {
  try {
    const { decisionsSansReponse } = await import(pathToFileURL(join(ICI, "lib-decisions.mjs")).href);
    const ouvertes = decisionsSansReponse(process.cwd());
    if (ouvertes.length)
      lignes.push("", `## Décisions posées sans réponse nommée (TF-2214)`,
        `- **${ouvertes.length} décision(s)** de \`forge/ledger.jsonl\`, posée(s) depuis 14 jours au plus : ${ouvertes.slice(0, 8).map((d) => `${d.n} (posée le ${String(d.ts).slice(0, 10)}${d.seq != null ? `, seq ${d.seq}` : ""}${d.question ? ` — ${d.question.slice(0, 70)}` : ""})`).join(" ; ")}${ouvertes.length > 8 ? " ; …" : ""}. `
        + "Repose chacune EN ENTIER au bloc 3 de la prochaine restitution (format B, options et lien vers son fichier, S93), ou consigne sa réponse au ledger (`reponse_humain`, avec son numéro) : une décision sans réponse ni rappel laisse courir ce qu'elle devait arrêter.");
  } catch (e) { lignes.push("", `- décisions sans réponse : NON relevées (${String(e.message).slice(0, 160)})`); }
}

// ISTO 3.1.0, section 2 (D-312 (a) du 22/12/2026) — UN ACCORD QUI NE VIENT PAS SE RELANCE À 30 JOURS. Le fait : au passage d'ISTO 3.0 sur les 12 produits
// construits d'un poste, 9 avaient une décision bloquante sans réponse depuis plus d'un mois (un GO attendu depuis le 15/08, une interface ouverte sans clé
// depuis le 22/09), et le relevé ci-dessus, borné à 14 jours, ne les nommait plus. Ce relevé-ci nomme les décisions posées depuis plus de 30 jours sans
// réponse : chacune se repose, ou le travail qui en dépend se déclare « mis de côté » au ledger ; sauf risque actif, qui la fait reposer à chaque ouverture.
// Limite dite (celle de `decisionsSansReponse`) : une réponse consignée sans son numéro compte comme absente ; le relevé avertit, il ne bloque jamais.
const SEUIL_RELANCE_JOURS = 30;
const aRelancer = (liste, maintenant = Date.now()) => liste.filter((d) => Number.isFinite(Date.parse(d.ts)) && maintenant - Date.parse(d.ts) > SEUIL_RELANCE_JOURS * 86400000);
const ligneRelance = (d) => `${d.n} (posée le ${String(d.ts).slice(0, 10)}${d.seq != null ? `, seq ${d.seq}` : ""}${d.question ? ` — ${d.question.slice(0, 70)}` : ""})`;
const CONSIGNE_RELANCE = "Pour chacune : la reposer en entier au bloc 3, ou déclarer « mis de côté » le travail qui en dépend (ISTO 3.1.0, section 2, `references/INTENTION.md`) ; "
  + "une décision dont l'absence laisse un risque actif (sécurité, dépense, donnée personnelle) se repose à chaque ouverture.";
if (iPilot >= 0 && existsSync(join(process.cwd(), "forge", "ledger.jsonl"))) {
  try {
    const { decisionsSansReponse } = await import(pathToFileURL(join(ICI, "lib-decisions.mjs")).href);
    const vieilles = aRelancer(decisionsSansReponse(process.cwd(), { fenetreJours: 3650 }));
    if (vieilles.length)
      lignes.push("", `## Décisions à relancer : posées depuis plus de ${SEUIL_RELANCE_JOURS} jours sans réponse (ISTO 3.1.0)`,
        `- **${vieilles.length} décision(s)** de \`forge/ledger.jsonl\`, les plus anciennes d'abord : ${vieilles.slice(0, 8).map(ligneRelance).join(" ; ")}${vieilles.length > 8 ? ` (+${vieilles.length - 8})` : ""}. ` + CONSIGNE_RELANCE);
  } catch (e) { lignes.push("", `- décisions à relancer : NON relevées (${String(e.message).slice(0, 160)})`); }
}

// TF-2214 (16/11/2026), suite — AU PILOT AUSSI, LES DÉCISIONS POSÉES SANS RÉPONSE SE SIGNALENT À L'OUVERTURE. Le registre `decisions/REGISTRE.jsonl` ne consignait
// jamais une réponse ; `hook-lexique.mjs` écrit désormais la lettre du porteur (entrée `reponse`). Chaque D-N réservée depuis 14 jours au plus (et depuis l'entrée en service de
// cet écrivain, le 16/11/2026) sans réponse consignée est dite ici ; le bloc 3 de la restitution suivante la rappelle (S93). Lecture seule.
if (iPilot < 0) {
  try {
    const { decisionsPiloteSansReponse } = await import(pathToFileURL(join(ICI, "lib-decisions.mjs")).href);
    const ouvertes = decisionsPiloteSansReponse({ ...(process.env.FORGE_REGISTRE_DECISIONS_PILOT ? { fichier: process.env.FORGE_REGISTRE_DECISIONS_PILOT } : {}) });
    if (ouvertes.length)
      lignes.push("", `## Décisions posées sans réponse consignée (TF-2214, pilot)`,
        `- **${ouvertes.length} décision(s)** de \`decisions/REGISTRE.jsonl\`, réservée(s) depuis 14 jours au plus : ${ouvertes.slice(0, 8).map((d) => `${d.n} (posée le ${String(d.ts).slice(0, 10)}${d.question ? ` — ${d.question.slice(0, 70)}` : ""})`).join(" ; ")}${ouvertes.length > 8 ? ` (+${ouvertes.length - 8})` : ""}. `
        + "Repose chacune EN ENTIER au bloc 3 de la prochaine restitution (format B, options et lien vers son fichier, S93) : la lettre du porteur, collée au numéro (« 223a »), la consigne seule au registre ; une décision sans réponse ni rappel laisse courir ce qu'elle devait arrêter.");
  } catch (e) { lignes.push("", `- décisions du pilot sans réponse : NON relevées (${String(e.message).slice(0, 160)})`); }
  try {
    const { decisionsPiloteSansReponse } = await import(pathToFileURL(join(ICI, "lib-decisions.mjs")).href);
    const vieilles = aRelancer(decisionsPiloteSansReponse({ fenetreJours: 3650, ...(process.env.FORGE_REGISTRE_DECISIONS_PILOT ? { fichier: process.env.FORGE_REGISTRE_DECISIONS_PILOT } : {}) }));
    if (vieilles.length)
      lignes.push("", `## Décisions à relancer : posées depuis plus de ${SEUIL_RELANCE_JOURS} jours sans réponse (ISTO 3.1.0, pilot)`,
        `- **${vieilles.length} décision(s)** de \`decisions/REGISTRE.jsonl\`, les plus anciennes d'abord : ${vieilles.slice(0, 8).map(ligneRelance).join(" ; ")}${vieilles.length > 8 ? ` (+${vieilles.length - 8})` : ""}. ` + CONSIGNE_RELANCE);
  } catch (e) { lignes.push("", `- décisions du pilot à relancer : NON relevées (${String(e.message).slice(0, 160)})`); }
}

// D-193 (a) du 10/11/2026, TF-2330 (RP-07 du produit marketing, lot 20261109b, ledger seq 693) — UNE SÉANCE DATÉE NOMME SA REVUE DE
// PRÉPARATION, DE J-5 À J-0. La séance de formation du 13/11/2026 n'était inscrite dans aucun calendrier du produit, et sa revue de fond
// n'a eu lieu que sur demande humaine, le 09/11 : neuf défauts relevés à quatre jours de la séance. Le calendrier `forge/CALENDRIER.md`
// (né ci-dessus de son modèle) se lit ici : chaque séance proche nomme sa revue, ce qu'elle couvre et la commande qui la joue ; une séance
// passée ou à plus de 5 jours ne dit rien ; une ligne mal formée est dite. Lecture seule (`oracles/lib-calendrier.mjs`, R-67).
if (iPilot >= 0 && existsSync(join(process.cwd(), "forge", "CALENDRIER.md"))) {
  try {
    const { lireCalendrier, lignesSeances, jourLocal } = await import(pathToFileURL(join(ICI, "lib-calendrier.mjs")).href);
    const cal = lireCalendrier(readFileSync(join(process.cwd(), "forge", "CALENDRIER.md"), "utf8"));
    const l = lignesSeances(cal, jourLocal(), { oracleEngagements: enSlash(join(ICI, "oracle-engagements.mjs")), modele: enSlash(join(PILOT, "gabarits", "CALENDRIER-PRODUIT.md")) });
    if (l.length) lignes.push("", ...l);
  } catch (e) { lignes.push("", `- calendrier des séances : NON lu (${String(e.message).slice(0, 160)}) — D-193 (a), TF-2330`); }
}

// D-193 (a), TF-2333 (RP-10, ledger seq 694) — UN ENGAGEMENT NON TENU D'UN DOCUMENT REMIS SE REDIT À L'OUVERTURE. Des documents des 27
// et 28/10/2026 ont promis un QCM et une satisfaction en formulaires et une skill installée par le formateur ; aucune pièce n'a été produite
// avant que l'humain le voie, le 09/11. Le registre `forge/ENGAGEMENTS.md` est jugé à chaque livrable écrit (hook d'écriture) ; ici, ce qui
// reste non tenu se redit, une action échue comprise : une échéance passe sans que rien ne s'écrive. Silencieux quand tout est tenu.
if (iPilot >= 0 && existsSync(join(process.cwd(), "forge", "ENGAGEMENTS.md"))) {
  try {
    const { jugerRegistre, REMEDE } = await import(pathToFileURL(join(ICI, "oracle-engagements.mjs")).href);
    const ko = jugerRegistre(process.cwd()).findings.filter((f) => f.statut === "FAIL");
    if (ko.length) lignes.push("", "## Engagements des documents remis, NON tenus (D-193 (a), TF-2333 — forge/ENGAGEMENTS.md)",
      ...ko.slice(0, 8).map((f) => `- ${f.regle}${f.ligne ? ` (ligne ${f.ligne})` : ""} : ${f.message}`),
      ...(ko.length > 8 ? [`- … et ${ko.length - 8} autre(s)`] : []),
      `- Remède : ${REMEDE}. Rejouer : \`node "${enSlash(join(ICI, "oracle-engagements.mjs"))}" .\``);
  } catch (e) { lignes.push("", `- engagements des documents remis : NON jugés (${String(e.message).slice(0, 160)}) — D-193 (a), TF-2333`); }
}

// TF-3358 (ISTO 3.2, vague B, lot P, ligne F2 du fil ; D-320 (a) du 23/12/2026) — UNE CAPTURE SANS FIL SE DIT À L'OUVERTURE. Le fil d'un produit (une ligne F-n par effet
// visé chez une partie prenante : stratégie, tactique, opérations) vit dans la section « Le fil » de `forge/CAPTURE.md`, sous les pièces. Quand elle manque, ou qu'elle n'a
// aucune ligne F-n, une seule ligne le dit avec le geste : le premier travail qui modifie le produit l'y ajoute, avant sa première exigence ou sa première délégation.
// SEULEMENT SOUS LE RÉFÉRENTIEL 3.2 : la garde est celle de `hook-lexique.mjs` (`referentielIsto`, importée, non copiée) — le référentiel hérité `forge/INTENTION.md` doit dire
// la version 3.2 ou plus ; sous la 3.1.1, rien. Un produit sans `forge/CAPTURE.md` garde le comportement d'avant. AVERTIT, NE REFUSE JAMAIS : lecture seule, deux lectures
// de fichier et un import (hook-lexique, chargé seulement quand les deux fichiers existent), toute erreur est avalée en une ligne ; l'ouverture reste sous les 60 s de VS Code.
// Limite dite : une ligne F-n n'est pas jugée juste ; seul le test du lecteur, puis la mesure, disent qu'un fil sert (INTENTION.md, section 3).
if (iPilot >= 0 && existsSync(join(process.cwd(), "forge", "CAPTURE.md")) && existsSync(join(process.cwd(), "forge", "INTENTION.md"))) {
  try {
    const { referentielIsto } = await import(pathToFileURL(join(ICI, "hook-lexique.mjs")).href);
    if (referentielIsto(process.cwd()) === "forge\\INTENTION.md") {
      const modele = enSlash(join(PILOT, "gabarits", "CAPTURE-PRODUIT.md"));
      let capture = null;
      try { capture = readFileSync(join(process.cwd(), "forge", "CAPTURE.md"), "utf8"); }
      catch (e) { lignes.push("", `- **Capture sans fil ?** \`forge/CAPTURE.md\` NON lue (${String(e.message).slice(0, 120)}) : le fil (ISTO 3.2) n'a pas pu être vérifié.`); }
      if (capture !== null) {
        // La section et ses lignes se lisent par `lib-fil-capture.mjs`, la même lecture que le relevé mensuel, à la tolérance de la règle T9 de forge-conception
        // (identifiant en gras, ligne révisée, titre numéroté) : une capture que T9 lit ne reçoit pas ici « capture sans fil » (intégration de la vague B, 24/12/2026).
        const { capturePorteUnFil } = await import(pathToFileURL(join(ICI, "lib-fil-capture.mjs")).href);
        if (!capturePorteUnFil(capture))
          lignes.push("", `- **Capture sans fil (ISTO 3.2)** : \`forge/CAPTURE.md\` n'a pas de section « Le fil » portant au moins une ligne F-n ; le premier travail qui modifie le produit l'y ajoute, avant sa première exigence ou sa première délégation (modèle : \`${modele}\`, section « Le fil »).`);
      }
    }
  } catch (e) { lignes.push("", `- fil de la capture : NON vérifié (${String(e.message).slice(0, 160)}) — TF-3358`); }
}

// TF-1642 (14/10/2026) — LA FRAÎCHEUR NE SE JUGE PLUS SUR LES SEULS DÉPÔTS DE LA FACTORY. Le 12/10, un
// rapport a recommandé un correctif livré 13 jours plus tôt : le clone lu avait 290 commits de retard,
// et l'ouverture ne mesurait que le pilot et les forges. Chez un produit, son propre dépôt est mesuré
// contre son distant ; pour tout autre dépôt lu, la sonde se joue avant de citer son code.
if (iPilot >= 0) {
  try {
    const { mesurerFraicheur } = await import(pathToFileURL(join(PILOT, "scripts", "fraicheur-depot.mjs")).href);
    const f = mesurerFraicheur(process.cwd());
    lignes.push("", "## Fraîcheur du dépôt de ce produit (TF-1642)",
      f.etat === "non_jugeable" ? `- non jugeable — ${f.motif}` : `- ${f.etat === "en_retard" || f.etat === "diverge" ? "**" + f.etat.toUpperCase().replace("_", " ") + "** — " : ""}${f.citation}${f.retard ? ` ; ${f.geste}` : ""}${!f.retard && f.signal_branche ? ` ; ${f.signal_branche}` : ""}`,
      `- Tout AUTRE dépôt dont le code est lu ou cité se mesure avant : \`node "${enSlash(join(PILOT, "scripts", "fraicheur-depot.mjs"))}" <dépôt>\` (référence lue et écart au distant à citer ; en retard, lire la référence distante).`);
  } catch (e) { lignes.push("", `- fraîcheur du dépôt du produit : NON mesurée (${String(e.message).slice(0, 160)})`); }
}

// TF-1676 (14/10/2026) — LA RÈGLE HUMAINE DU 01/10/2026 SUR LES NOMS DESCEND CHEZ LES PRODUITS. Elle
// n'était écrite qu'au § 3 sexies de CONTRAT-INTERFACE.md : le même jour, chez un produit à dépôt privé,
// une session a anonymisé avant commit et une autre a proposé d'anonymiser la norme de rangement ;
// l'humain a refusé. Le CLAUDE.md d'un produit n'est jamais recopié : l'ouverture, elle, atteint
// chaque produit. La visibilité du dépôt se MESURE (gh), elle ne se suppose pas.
// TF-1955 (29/10/2026) — UN AVERTISSEMENT QUI REVIENT À CHAQUE OUVERTURE DEVIENT UN BRUIT DE FOND. Mesuré le 20/10 :
// « Visibilité NON mesurée » dans 30 des 55 sessions qui portent un relevé, après la clôture de TF-1676. Cause : un
// produit « git local dès la naissance » n'a AUCUN remote, et `gh repo view` y répond « no git remotes found » (mesuré
// le 29/10). Ce n'est pas une mesure manquée : un dépôt sans remote ne publie rien, la visibilité n'a pas d'objet. Le
// cas se DIT comme tel, une fois, au lieu de demander une mesure impossible ; une vraie panne de gh nomme sa cause.
if (iPilot >= 0) {
  const remotes = spawnSync("git", ["remote"], { encoding: "utf8", cwd: process.cwd(), timeout: 5000, windowsHide: true });
  const sansRemote = remotes.status === 0 && !(remotes.stdout || "").trim();
  const v = sansRemote ? null : spawnSync("gh", ["repo", "view", "--json", "visibility", "-q", ".visibility"], { encoding: "utf8", cwd: process.cwd(), timeout: 15000, windowsHide: true });
  const visibilite = v && v.status === 0 ? (v.stdout || "").trim().toUpperCase() : "";
  const cause = !v ? "" : v.error ? `gh n'a pas pu être lancé : ${v.error.code || v.error.message}` : ((v.stderr || "").trim().split("\n")[0] || `code de sortie ${v.status}`).slice(0, 140);
  const regle = "règle humaine du 01/10/2026 : « Les dépôts privés peuvent conserver des données de type nom » ; la pseudonymisation ne vaut que pour ce qui sort vers un dépôt PUBLIC (pilot, forge publique), lot de retours compris, que le pilot pseudonymise lui-même à l'accueil";
  lignes.push("", "## Noms réels dans ce dépôt (TF-1676)", visibilite === "PRIVATE"
    ? `- Dépôt PRIVÉ (mesuré par gh) : il versionne les noms réels de clients, de produits et de personnes, sans anonymiser avant commit — ${regle}.`
    : visibilite === "PUBLIC"
      ? `- Dépôt PUBLIC (mesuré par gh) : aucun nom réel de tiers n'y entre ; pseudonymiser avant commit — ${regle}.`
      : sansRemote
        ? `- Dépôt LOCAL, sans dépôt distant (\`git remote\` vide) : rien n'en sort, la visibilité n'a pas d'objet ; la mesurer par \`gh repo view --json visibility\` dès qu'un remote est posé, avant toute publication — ${regle}.`
        : `- Visibilité NON mesurée (\`gh repo view --json visibility\` sans réponse : ${cause}) : la mesurer avant de pseudonymiser quoi que ce soit — ${regle}.`);
}

// TF-1658 (14/10/2026) — UN SOCLE POSÉ À CÔTÉ DU DÉPÔT D'UN TIERS SE JUGE À CHAQUE OUVERTURE : rien
// de nouveau sous le clone du tiers depuis son relevé. Sans objet pour tout autre projet.
if (iPilot >= 0 && existsSync(join(process.cwd(), "forge", "DEPOT-TIERS.json"))) {
  try {
    const { verifierDepotTiers } = await import(pathToFileURL(join(PILOT, "scripts", "adopter-projet-existant.mjs")).href);
    const v = verifierDepotTiers(process.cwd());
    lignes.push("", "## Dépôt du tiers en lecture seule (TF-1658)", v.verdict === "FAIL" ? `- **DÉFAUT — ${v.message}**` : `- ${v.verdict === "PASS" ? "intact" : "sans objet"} — ${v.message}`);
  } catch (e) { lignes.push("", `- dépôt du tiers : NON jugé (${String(e.message).slice(0, 160)})`); }
}

if (!args.includes("--sans-readme")) {
  const g = join(PILOT, "scripts", "readme-dossiers.mjs");
  if (existsSync(g)) {
    const r = spawnSync(process.execPath, [g, "--check", "--base", PILOT], { encoding: "utf8" });
    lignes.push("", r.status === 0 ? "## README d'input\\ et output\\ : à jour." : `## README d'input\\ et output\\ : DÉFAUT — ${(r.stderr || "").trim().split("\n").slice(0, 4).join(" ")} → node scripts/readme-dossiers.mjs puis rédiger les rôles.`);
  }
}

// TF-0762 (02/09/2026) — L'HÉRITAGE DES PRODUITS SE LIT À L'OUVERTURE DU PILOT, PAS À L'INGESTION
// DE LEURS LOTS. Le fait : un produit a appris à l'ingestion de son lot que sept artefacts hérités
// lui manquaient — dont l'oracle de forme des lots, qu'il aurait voulu jouer AVANT de remettre.
// « Un avertissement juste, arrivé trop tard, est un avertissement perdu. » Le relevé existe
// (scripts/relever-heritage.mjs, lecture seule, TF-0626) ; il se joue ici, à chaque ouverture du
// pilot, et nomme les produits en défaut avec le geste qui les remet à niveau — geste du PRODUIT
// (son hook d'ouverture recopie les copies identiques) ou geste humain (poser le lanceur quand il
// n'existe pas). Chez le produit, le même contrôle se joue déjà à SON ouverture (30/08) quand le
// lanceur est présent ; ce relevé couvre le cas où il ne l'est pas.
if (iPilot < 0) {
  const relever = join(PILOT, "scripts", "relever-heritage.mjs");
  if (existsSync(relever)) {
    const r = spawnSync(process.execPath, [relever, "--json"], { encoding: "utf8", timeout: 90000 });
    let j = null;
    try { j = JSON.parse((r.stdout || "").slice((r.stdout || "").indexOf("{"))); } catch { /* relevé illisible : dit ci-dessous */ }
    lignes.push("", "## Héritage des produits (R-47, relevé en lecture seule)");
    if (!j) lignes.push("- relevé ILLISIBLE — le contrôle n'a pas rendu de résultat exploitable ; ce n'est pas un constat sur les produits.");
    else {
      const enDefaut = (j.lignes || []).filter((l) => (l.absents || 0) + (l.divergents || 0) + (l.incomplets || 0) > 0);
      lignes.push(`- ${j.produits} produit(s) relevé(s), ${j.manques} manque(s) — contrat ${j.contrat}`);
      // Mandat d'amélioration continue (03/09/2026) : (a) le relevé se JOURNALISE — c'est la seule
      // source du délai « clôture au pilot → descente constatée chez le produit » du tableau de
      // bord todo/RECIDIVES.md ; sans journal, la descente n'est jamais mesurée, seulement
      // supposée ; (b) chez un produit SANS lanceur, on nomme les FAMILLES de défaut dont il n'est
      // pas protégé (familles_protegees des artefacts absents, gabarits/HERITAGE.json) — « il lui
      // manque trois fichiers » ne dit rien à l'humain qui décide de poser le lanceur ; « il n'est
      // protégé ni des restitutions hors gabarit ni des lots hors forme » dit ce que coûte l'attente.
      let famillesDe = () => [];
      try {
        const her = JSON.parse(readFileSync(join(PILOT, "gabarits", "HERITAGE.json"), "utf8"));
        const parCible = new Map((her.artefacts || []).map((a) => [a.cible, a.familles_protegees || []]));
        famillesDe = (l) => [...new Set((l.artefacts || []).filter((a) => a.etat === "absent" || a.etat === "divergent" || a.etat === "incomplet").flatMap((a) => parCible.get(a.cible) || []))].sort();
      } catch { /* héritage illisible : les familles ne sont pas nommées, le manque l'est déjà */ }
      // D-1 (a) du 03/09/2026 — LE JOURNAL EST SUIVI PAR GIT, DONC IL NE PORTE QUE DES PSEUDONYMES.
      // Cinq ouvertures ont écrit ici le chemin RÉEL de chaque produit ; la porte de publication
      // (oracle-nom-client-publie) a rendu 21 constats C1 sur ce fichier et sur todo/RECIDIVES.md
      // qui en est généré — le matin même de la réécriture d'historique qui retirait ces noms.
      // Le pseudonyme sort de scripts/lib-pseudonyme-produit.mjs (référentiels hors dépôt) ; si un
      // référentiel manque, on ne journalise PAS et on le dit : un nom réel de plus n'est jamais
      // le moindre mal. L'affichage à l'écran, lui, garde les chemins réels — il n'est pas suivi.
      try {
        const { pseudonymeProduit } = await import("../scripts/lib-pseudonyme-produit.mjs");
        // TF-2067 : FORGE_HERITAGE_RELEVES désigne un autre journal (la recette du hook le pose sous un dossier
        // temporaire : une recette n'écrit pas le registre du dépôt qui la joue). Absent, le comportement est inchangé.
        appendFileSync(process.env.FORGE_HERITAGE_RELEVES || join(PILOT, "todo", "HERITAGE-RELEVES.jsonl"), JSON.stringify({
          ts: new Date().toISOString(), contrat: j.contrat, produits: (j.lignes || []).map((l) => ({
            produit: pseudonymeProduit(l.produit), absents: l.absents, divergents: l.divergents, incomplets: l.incomplets, total: l.total,
            artefacts: (l.artefacts || []).map((a) => ({ cible: a.cible, etat: a.etat })),
          })),
        }) + "\n", "utf8");
      } catch (e) { lignes.push(`- relevé NON journalisé (${e.message}) — le délai de descente ne se mesurera pas sur cette ouverture ; aucun nom réel n'a été écrit`); }
      for (const l of enDefaut.slice(0, 12)) {
        const lanceur = (l.artefacts || []).find((a) => /hooks\/factory\.mjs$/.test(a.cible || ""));
        const sansLanceur = lanceur && lanceur.etat === "absent";
        lignes.push(`  - ${l.produit} : ${l.absents} absent(s), ${l.divergents} divergent(s), ${l.incomplets} incomplet(s) sur ${l.total}` +
          (sansLanceur ? ` — SANS lanceur de hooks : rien ne se remettra à niveau tout seul ; poser gabarits/hooks-factory.mjs et settings-produit.json chez lui (geste humain, R-29)${famillesDe(l).length ? ` ; NON PROTÉGÉ des familles : ${famillesDe(l).join(", ")}` : ""}`
            : " — remis à niveau à sa prochaine ouverture (copies identiques) ; le reste est un geste du produit"));
      }
      if (enDefaut.length > 12) lignes.push(`  - … et ${enDefaut.length - 12} autre(s) — détail : node scripts/relever-heritage.mjs --md <fichier>`);
      if (!enDefaut.length) lignes.push("- tous les produits relevés portent leur héritage à jour");

      // TF-1758 (15/10/2026) — LES LOTS RESTÉS « a_remettre » CHEZ LES PRODUITS SE COMPTENT ICI AUSSI. La
      // boîte du pilot (B8, B9) ne voit que ce qui lui est arrivé : un lot écrit et jamais remis n'existait
      // pour personne. Comptes seulement, et le nom de chaque produit tel que le relevé l'affiche déjà.
      try {
        const { lotsARemettre, SEUIL_H } = await import(pathToFileURL(join(ICI, "lib-retours-produit.mjs")).href);
        const parProduit = [];
        for (const l of j.lignes || []) {
          if (!l.dossier || !existsSync(join(l.dossier, "forge", "retours"))) continue;
          const a = await lotsARemettre(l.dossier, PILOT);
          const jamais = a.filter((x) => x.parvenu === false);
          if (a.length) parProduit.push({ produit: l.produit, total: a.length, jamais: jamais.length, plusVieux: Math.max(0, ...jamais.map((x) => x.jours)) });
        }
        const total = parProduit.reduce((s, p) => s + p.total, 0), jamais = parProduit.reduce((s, p) => s + p.jamais, 0);
        lignes.push("", `## Lots restés « a_remettre » chez les produits, plus de ${SEUIL_H} h (TF-1758)`,
          !total ? "- aucun." : `- ${total} lot(s) chez ${parProduit.length} produit(s), dont **${jamais} jamais parvenu(s) au pilot** ; les autres sont reçus, leur ligne de statut n'a pas été mise à jour.`,
          ...parProduit.filter((p) => p.jamais).slice(0, 8).map((p) => `  - ${p.produit} : ${p.jamais} jamais parvenu(s), le plus ancien de ${p.plusVieux} j — nommé à sa prochaine ouverture`));
      } catch (e) { lignes.push(`- lots restés a_remettre chez les produits : NON comptés (${String(e.message).slice(0, 160)})`); }

      // TF-1988 (29/10/2026) — LES RETOURS DU LEDGER D'UN PRODUIT RESTÉS SANS LOT SE COMPTENT AUSSI ICI. Le pilot ne voit
      // que les lots arrivés dans sa boîte : une entrée `type: retour` jamais compilée n'existait pour personne. Lecture
      // seule du ledger et des lots de chaque produit ; comptes seulement, au nom que le relevé affiche déjà.
      try {
        const { retoursSansLot, SEUIL_H } = await import(pathToFileURL(join(ICI, "lib-retours-produit.mjs")).href);
        const parProduit = [];
        for (const l of j.lignes || []) {
          if (!l.dossier) continue;
          const s = retoursSansLot(l.dossier, PILOT);
          // TF-2260 : les retours du journal hors run (`forge/hors-run.jsonl`) se comptent avec ceux du ledger, et se disent à part.
          if (s && s.length) parProduit.push({ produit: l.produit, n: s.length, horsRun: s.filter((x) => x.horsRun).length, inconnues: s.filter((x) => x.classeInconnue).length, plusVieux: Math.max(0, ...s.map((x) => x.jours ?? 0)) });
        }
        const total = parProduit.reduce((t, p) => t + p.n, 0);
        const totalHr = parProduit.reduce((t, p) => t + p.horsRun, 0);
        lignes.push("", `## Retours du ledger restés sans lot chez les produits, plus de ${SEUIL_H} h (TF-1988)`,
          !total ? "- aucun." : `- ${total} entrée(s) \`type: retour\` chez ${parProduit.length} produit(s)${totalHr ? ` (dont ${totalHr} du journal hors run, TF-2260)` : ""}, qu'aucun lot de leur \`forge/retours/\` ne cite.`,
          ...parProduit.slice(0, 8).map((p) => `  - ${p.produit} : ${p.n} sans lot${p.horsRun ? ` (dont ${p.horsRun} hors run)` : ""}, la plus ancienne de ${p.plusVieux} j${p.inconnues ? `, dont ${p.inconnues} à classe inconnue du référentiel` : ""} — nommé à sa prochaine ouverture`));
      } catch (e) { lignes.push(`- retours du ledger sans lot chez les produits : NON comptés (${String(e.message).slice(0, 160)})`); }

      // TF-1521 (02/10/2026) — LE REJEU D'UN DÉPLACEMENT EN ATTENTE N'ÉTAIT CÂBLÉ NULLE PART. La
      // règle 7 bis (TF-1503) tolère qu'une version antérieure reste en place tant que le ledger du
      // produit porte un `deplacement_en_attente` non clos — mais rien ne RAPPELAIT cette attente
      // au tour suivant : une consignation oubliée garde deux versions côte à côte sans aucune
      // limite de durée (ce que le `non_juge` de l'oracle de conformité déclare déjà). Même algèbre
      // d'état que `oracle-conformite-projet.mjs` (R-7 bis) : le DERNIER événement du ledger pour un
      // chemin `ancien` donné fait foi, le ledger étant en ajout seul.
      const cheminNorme = (s) => String(s || "").replaceAll("\\", "/").replace(/^\.\//, "").toLowerCase();
      const attentesParProduit = [];
      for (const l of j.lignes || []) {
        const ledgerProduit = join(l.dossier, "forge", "ledger.jsonl");
        if (!existsSync(ledgerProduit)) continue;
        const deplacements = new Map();
        let brut = "";
        try { brut = readFileSync(ledgerProduit, "utf8"); } catch { continue; }
        for (const ligne of brut.split(/\r?\n/)) {
          if (!ligne.trim()) continue;
          let e; try { e = JSON.parse(ligne); } catch { continue; }
          const t = String(e.type || e.ev || "");
          if (t !== "deplacement_en_attente" && t !== "deplacement_effectue") continue;
          if (!cheminNorme(e.ancien)) continue;
          deplacements.set(cheminNorme(e.ancien), { attente: t === "deplacement_en_attente", ancien: e.ancien, nouveau: e.nouveau, ts: e.ts || null, motif: e.motif || null });
        }
        const enAttente = [...deplacements.values()].filter((d) => d.attente);
        if (enAttente.length) attentesParProduit.push({ produit: l.produit, dossier: l.dossier, enAttente });
      }
      if (attentesParProduit.length) {
        lignes.push("", "## Déplacements de version en attente (règle 7 bis, TF-1503) — à rejouer ce tour");
        for (const { produit, enAttente } of attentesParProduit) {
          for (const d of enAttente) {
            lignes.push(`  - ${produit} : \`${d.ancien}\`${d.ts ? ` (en attente depuis le ${d.ts})` : ""}` +
              `${d.motif ? ` — ${d.motif}` : ""} → rejouer : \`node scripts/renommer-livrable.mjs --de "${d.ancien}" --vers "${dirname(d.ancien)}/old/"\` du pilot chez le produit (le \`git mv\` nu est refusé sous output/, TF-2737), ` +
              "qui consigne `deplacement_effectue` à son ledger (`forge/ledger.jsonl`)");
          }
        }
      }
    }
  }
}

// TF-2442 (12/11/2026, RP-26) — UN WORKFLOW HÉBERGÉ QUI ÉCHOUE SE DIT À L'OUVERTURE DU PILOT. Le fait : du 03 au 12/11, le workflow de programmation des
// publications d'un produit a échoué 5 fois de suite ; 3 publications du client ne sont pas parties et personne ne l'a su pendant 9 jours. Le relevé des
// exécutions (`gh run list`, lecture seule) se joue EN ARRIÈRE-PLAN par `releve-workflows-heberges.mjs`, détaché comme le rejeu hebdomadaire (D-135 (a)) : ce
// hook synchrone ne lit qu'un fichier de trace locale et lance le relevé s'il est périmé ; son résultat se lit à l'ouverture suivante. Chez le pilot seulement.
// FORGE_SANS_RELEVE_WORKFLOWS=1 : aucun relevé n'est lancé (la recette du hook le pose par défaut ; son banc dédié l'ôte, sur un faux `gh` et une trace jetable).
if (iPilot < 0) {
  try {
    const trace = cheminTraceWorkflows(PILOT);
    const lancer = process.env.FORGE_SANS_RELEVE_WORKFLOWS === "1" ? null : () => lancerReleveWorkflows({ trace, pilot: PILOT });
    lignes.push(...lignesWorkflowsHeberges(trace, { lancer }));
  } catch (e) { lignes.push("", `## Workflows hébergés des produits : NON jugés (${String(e.message).slice(0, 120)}) — TF-2442`); }
}
// TF-2899 (27/11/2026, RU-26 de Produit-84) : chez un produit, la même trace filtrée sur lui seul ; le relevé détaché du parc se relance d'ici quand elle est
// périmée (le pilot ne s'ouvre pas toujours sur le poste du produit : 13 jours d'échecs sont passés sous 2 ouvertures du produit sans un mot).
if (iPilot >= 0 && existsSync(join(process.cwd(), "forge"))) {
  try {
    const trace = cheminTraceWorkflows(PILOT);
    const base = process.env.FORGE_ROOT || join(PILOT, "..");
    const produitRel = relative(base, process.cwd());
    const lancer = process.env.FORGE_SANS_RELEVE_WORKFLOWS === "1" ? null : () => lancerReleveWorkflows({ trace, pilot: PILOT });
    lignes.push(...lignesWorkflowsProduit(trace, produitRel, { lancer, aDesWorkflowsIci: aDesWorkflowsHeberges(process.cwd()) }));
  } catch (e) { lignes.push("", `## Workflows hébergés de ce produit : NON jugés (${String(e.message).slice(0, 120)}) — TF-2899`); }
}

// TF-3333 : la lecture de la recette hébergée du pilot (définitions en tête de fichier, après `--gates-seuls`) se joue ICI, APRÈS le tirage `--pull`, pour que le numéro du candidat
// se calcule sur un registre rapatrié.
if (iPilot < 0 && process.env.FORGE_SANS_RECETTE_HEBERGEE !== "1") {
  try { lignes.push(...lignesRecetteHebergee()); }
  catch (e) { lignes.push("", `## Recette hébergée du pilot : NON jugée (${String(e.message).slice(0, 120)}) — TF-3333`); }
}

// TF-3337 : l'essai nocturne de la porte de version stable (définitions en tête de fichier, après `--recette-hebergee-seule`). Chez le pilot seulement.
if (iPilot < 0 && process.env.FORGE_SANS_ESSAI_NOCTURNE !== "1") {
  try { lignes.push(...lignesEssaiNocturneOuverture()); }
  catch (e) { lignes.push("", `## Essai nocturne de la version stable : NON jugé (${String(e.message).slice(0, 120)}) — TF-3337`); }
}

// TF-0788 (décision D-3 (a), 03/09/2026) — UNE MONTÉE DE VERSION D'UN SKILL SE LIT CHEZ QUI LE
// CONSOMME. Le 02/09, une recette de forge-tests a changé de verdict entre deux exécutions sans
// qu'un octet bouge dans son dépôt : le socle installé sous ~/.claude/skills avait été monté de
// version pendant la session, et rien ne le disait côté consommateur. À chaque ouverture — pilot
// comme produit, puisque tous consomment les skills installés — l'empreinte de chaque skill est
// comparée à la dernière consignée sur ce poste, et l'écart est dit en une ligne. Jamais bloquant :
// une montée de version est un fait à lire avant de juger un verdict, pas une faute (R-29).
{
  const relever = join(PILOT, "scripts", "relever-empreintes-skills.mjs");
  lignes.push("", "## Skills installés (TF-0788 : l'empreinte des règles du socle, comparée à l'ouverture précédente)");
  if (!existsSync(relever)) lignes.push("- relevé des empreintes ABSENT du pilot — les montées de version ne sont pas vues");
  else {
    // TF-3130 : un changement d'empreinte lance, détaché, le rejeu en lecture seule des livrables récents du dossier où la session s'ouvre.
    const r = spawnSync(process.execPath, [relever, "--lancer-rejeu", process.cwd()], { encoding: "utf8", cwd: PILOT, timeout: 90000 });
    const sortie = (r.stdout || "").trim();
    if (r.status !== 0 || !sortie) lignes.push(`- relevé NON rendu (exit ${r.status}) — ${(r.stderr || "").trim().slice(0, 200)}`);
    else lignes.push(...sortie.split(/\r?\n/));
  }
}

// TF-0908 (08/09/2026) — UN LOT DÉPOSÉ ET JAMAIS INGÉRÉ SE DIT À L'OUVERTURE, PAS AU HASARD.
//
// LE FAIT : le 07/09, six lots de retours d'un même produit ont été déposés dans `input\00-retours`
// et AUCUN ingéré — `grep -c` sur le registre actif et sur l'archive rendait 0 / 0. Cinq de ces
// lots portaient la même cause racine. Le producteur écrivait « remonté » dans ses synthèses ; le
// destinataire a mesuré la même chose autrement : « remonté plusieurs fois, toujours pas traité ».
//
// LA CAUSE, et elle est structurelle : la remise est un DÉPÔT DE FICHIER, l'ingestion est un
// GESTE DE SESSION. `oracle-boite-entree` sait le dire depuis le 14/08 — le noyau prescrit même
// de le jouer « à l'ouverture de tout run » — mais aucun mécanisme ne le lançait : il fallait y
// penser. C'est la classe de défaut que ce hook existe pour éteindre, prise une fois de plus.
//
// POURQUOI BLOQUANT ICI, alors que les autres sections de ce hook ne le sont pas : les autres
// DÉCLARENT un état qu'elles ne peuvent pas réparer (héritage d'un produit, câblage d'un poste,
// R-29). Celui-ci nomme un travail que LA SESSION QUI LIT peut prendre à l'instant, en une
// commande. Un constat qu'on relit chaque matin sans le traiter cesse d'être lu (motif que R-33 bis donne pour le verdict websec) : le
// seuil de 24 h sépare donc la file d'attente normale de l'oubli, et seul l'oubli passe en tête.
if (iPilot < 0) {
  const ob = join(PILOT, "oracles", "oracle-boite-entree.mjs");
  lignes.push("", "## Boîte d'entrée des retours (TF-0908)");
  if (!existsSync(ob)) lignes.push("- oracle-boite-entree ABSENT du pilot — un lot déposé et non ingéré ne serait vu par personne.");
  else {
    const r = spawnSync(process.execPath, [ob], { encoding: "utf8", cwd: PILOT, timeout: 90000 });
    let j = null;
    try { j = JSON.parse((r.stdout || "").slice((r.stdout || "").indexOf("{"))); } catch { /* dit ci-dessous */ }
    const f8 = j && (j.findings || []).find((x) => x.regle === "B8");
    // TF-1214 (13/10/2026) : le verdict vaut pour CE poste. Un dépôt non suivi par git d'un autre poste
    // n'y est pas visible (quinze dépôts, jusqu'à 61 h d'attente le 14/09) ; la ligne le dit.
    if (j && j.poste) lignes.push(`- jugée sur le poste **${j.poste}** : un dépôt non encore enregistré sur un AUTRE poste n'y est pas visible.`);
    if (!j) lignes.push(`- verdict ILLISIBLE (exit ${r.status}) — ce n'est pas un constat sur la boîte : ${(r.stderr || "").trim().slice(0, 160)}`);
    else if (j.verdict === "SKIP") lignes.push(`- sans objet — ${j.motif || "répertoire absent"}`);
    else if (!f8) lignes.push("- l'oracle n'a pas rendu B8 — l'ancienneté des lots n'est pas mesurée sur cette ouverture.");
    else if (f8.statut === "PASS") {
      const restants = (j.findings || []).filter((x) => x.statut === "FAIL").length;
      lignes.push(restants
        ? `- ${restants} constat(s) ouvert(s), aucun de plus de 24 h — ${f8.message}`
        : `- boîte à jour — ${f8.message}`);
    } else {
      lignes.push(`- **BLOQUANT — ${f8.message}**`,
        "- À TRAITER AVANT TOUT AUTRE TRAVAIL de cette session : un lot remonté qui n'entre pas au registre",
        "  n'existe pour personne, et le producteur le croit pris. Détail : node oracles/oracle-boite-entree.mjs (au ledger d'un produit, suivi par git : `--pour-ledger`, des comptes et aucun nom de fichier, TF-2339).");
    }
    // B9 (TF-1198, 19/09/2026) — le sas d'arrivée se DIT à l'ouverture. Le 19/09, six lots y ont
    // attendu deux jours sous un « boîte à jour » : une règle que le relevé d'ouverture ne lit pas
    // est une règle que personne ne rencontre (loi n° 1).
    const f9 = j && (j.findings || []).find((x) => x.regle === "B9");
    if (f9 && f9.statut === "FAIL") lignes.push(`- **BLOQUANT — ${f9.message}**`);
    else if (f9 && f9.statut === "AVERTISSEMENT") lignes.push(`- ${f9.message}`);
  }
}

// D-6 (a), 14/09/2026 — UN CONSTAT QUE PERSONNE NE LIT N'EST PAS UN CONSTAT (classe
// constat-non-bloquant-jamais-lu). `oracle-secrets-hors-perimetre` est joué au hook Stop, qui
// n'affiche rien quand il ne bloque pas ; ses constats sur les produits sortent en 0 par
// construction et n'atteignaient aucun lecteur — mesuré le 14/09 : 11 porteurs hors dépôt et 3
// dans des dépôts qui ne les ignorent pas, dont des publiés, relus à chaque fin de tour depuis sa
// pose sans que personne les voie. L'ouverture les RELIT et les dit, en COMPTES seulement : jamais
// un chemin ni une valeur (porte des noms) ; le détail se lit à la demande. Même section : l'état
// du registre de dette du pilot (D-8 (a)), qui sinon ne serait lu par personne (loi n° 1).
// ---- LA PORTÉE DE CETTE SESSION SE DIT À L'OUVERTURE (TF-1047 / TF-0963, option O1, 17/09/2026)
//
// LE FAIT : un hameçon qui ne s'exécute pas ne se distingue pas d'un hameçon qui approuve. Une
// session ouverte au-dessus du produit, ou sur une racine qui n'a repris qu'une PARTIE des
// hameçons, travaille des heures sans qu'aucun contrôle ne parle — trois retours du même produit
// pour trois symptômes d'une seule racine. L'étude du 14/09 tranche O1 : comparer, à l'ouverture,
// le jeu ACTIF au jeu ATTENDU, et le NOMMER. Ni report d'hameçons, ni écriture chez le produit :
// ces deux-là restent un arbitrage humain (R-29, TF-0963).
{
  const op = join(PILOT, "oracles", "oracle-portee-doctrine.mjs");
  if (existsSync(op)) {
    lignes.push("", "## Portée des hameçons pour CETTE racine de session (O1, TF-1047)");
    const r = spawnSync(process.execPath, [op, "--hamecons"], { encoding: "utf8", timeout: 60000 });
    let j = null;
    try { j = JSON.parse((r.stdout || "").slice((r.stdout || "").indexOf("{"))); } catch { /* dit ci-dessous */ }
    if (!j) lignes.push(`- verdict ILLISIBLE (exit ${r.status}) — ce n'est pas un constat sur la session : ${(r.stderr || "").trim().slice(0, 160)}`);
    else for (const f of j.findings || []) {
      if (f.statut === "PASS") lignes.push(`- ${f.regle} : ${f.message}`);
      else if (f.statut === "SANS_OBJET") lignes.push(`- ${f.regle} sans objet — ${f.message}`);
      else lignes.push(`- **${f.regle} — ${f.message}**`);
    }
  }
}

if (iPilot < 0) {
  const os = join(PILOT, "oracles", "oracle-secrets-hors-perimetre.mjs");
  if (existsSync(os)) {
    lignes.push("", "## Secrets hors périmètre (D-6 (a), classe constat-non-bloquant-jamais-lu)");
    const r = spawnSync(process.execPath, [os], { encoding: "utf8", cwd: PILOT, timeout: 90000 });
    let j = null;
    try { j = JSON.parse((r.stdout || "").slice((r.stdout || "").indexOf("{"))); } catch { /* dit ci-dessous */ }
    if (!j) lignes.push(`- verdict ILLISIBLE (exit ${r.status}) — ce n'est pas un constat sur les secrets : ${(r.stderr || "").trim().slice(0, 160)}`);
    else if (j.verdict === "PASS") lignes.push(j.balayage_incomplet ? "- aucun porteur de secret hors périmètre parmi ceux JUGÉS." : "- aucun porteur de secret hors périmètre.");
    else {
      for (const f of (j.findings || []).filter((x) => x.statut === "FAIL")) {
        const n = (String(f.message).match(/^\s*(\d+)/) || [])[1] || "?";
        lignes.push(`- ${f.regle} : ${n} porteur(s) ${f.regle === "SP2" ? "DANS un dépôt qui ne les ignore pas, contenu NON JUGÉ (TF-1993)" : "hors de tout dépôt, ni ignorés ni suivis"}`);
      }
      // TF-1993 : la rotation n'est prescrite qu'à un porteur dont le contenu est vérifié comme secret ;
      // le 27/10, « 4 identifiants à changer » a été relayé à l'humain pour 4 porteurs qui n'en portaient aucun.
      lignes.push("- À TRAITER par la session : vérifier chaque porteur sans afficher de valeur (noms de variables, forme des valeurs) ; secret trouvé : rotation, geste humain dans la console du fournisseur ; aucun secret : qualification au canal confidentiel (qualifications/porteurs-secrets.json). Détail, chemins compris : node oracles/oracle-secrets-hors-perimetre.mjs");
    }
    // A-5 (TF-3251, 16/12/2026) — LE BALAYAGE BORNÉ SE DIT. Passé son budget de durée (30 s, FORGE_SECRETS_BUDGET_S), l'oracle laisse non jugés les porteurs situés dans un dépôt et
    // le déclare (`balayage_incomplet`, constat SP3) ; l'ouverture reprend ce compte, jamais un « aucun porteur » qui ne vaudrait que pour la part lue. Le cas fondateur (hors dépôt) est jugé dans tous les cas.
    // Avant : sans borne, le balayage a été relevé jusqu'à 90 s (délai de cet appel, qui le tue sans verdict : « ILLISIBLE ») et 9,4 s en médiane au hook Stop ; mesure du 16/12/2026 : 8,8 s sur C:\dev.
    // NON JUGÉ : le contenu des porteurs non jugés, et la raison de la lenteur d'un poste chargé.
    if (j && j.balayage_incomplet) lignes.push(`- balayage BORNÉ : ${j.non_balayes} porteur(s) situé(s) dans un dépôt NON JUGÉ(S), budget de ${j.budget_s} s épuisé — ce n'est ni un constat sain ni un constat de défaut. Détail, chemins compris : node oracles/oracle-secrets-hors-perimetre.mjs`);
  }
  const rd = join(PILOT, "todo", "registre-dette.json");
  if (existsSync(rd)) {
    try {
      const d = JSON.parse(readFileSync(rd, "utf8"));
      const c = {};
      for (const e of d.entrees || []) c[e.statut] = (c[e.statut] || 0) + 1;
      lignes.push("", "## Registre de dette du pilot (D-8 (a), 14/09/2026)",
        `- ${c.assume || 0} limite(s) assumée(s), ${c.todo || 0} reste(s) à instruire — todo\\registre-dette.json`);
    } catch (e) { lignes.push("", "## Registre de dette du pilot", `- ILLISIBLE : ${e.message}`); }
  }
}

// TF-1285 / TF-1282 (22/09/2026) — LES DEUX CONSTATS NÉS DES LOTS DU 21-22/09 SE LISENT ICI, et
// nulle part ailleurs. Le premier juge le POSTE : un point d'entrée installé par le geste qu'il est
// censé déclencher n'existe pas (loi n° 1). Le second juge les PRESCRIPTIONS du dépôt : une commande
// mise devant un producteur résout, ses options existent, et la recette les a jouées.
//
// POURQUOI ICI et pas à un hameçon bloquant : les deux rendent des CONSTATS que le pilot ne peut
// pas toujours réparer seul — installer un hook au poste et propager un skill d'accueil sont des
// gestes de `bootstrap.mjs`, décidés par l'humain (R-29). Un contrôle câblé à un hameçon qui
// n'affiche qu'en cas de blocage rend un échec que personne ne lit : c'est exactement la classe
// `constat-non-bloquant-jamais-lu`, mesurée le 14/09, et la raison pour laquelle la section
// « Secrets hors périmètre » ci-dessus vit ici plutôt qu'au hook Stop.
//
// L'amorçage se dit MÊME hors du pilot : le poste est le poste, quelle que soit la racine ouverte.
{
  const oa = join(PILOT, "oracles", "oracle-amorcage-poste.mjs");
  if (existsSync(oa)) {
    lignes.push("", "## Amorçage au poste (TF-1285, classe amorcage-factory-sans-declencheur-au-poste)");
    const r = spawnSync(process.execPath, [oa, "--json"], { encoding: "utf8", timeout: 60000 });
    let j = null;
    try { j = JSON.parse((r.stdout || "").slice((r.stdout || "").indexOf("{"))); } catch { /* dit ci-dessous */ }
    if (!j) lignes.push(`- verdict ILLISIBLE (exit ${r.status}) — ce n'est pas un constat sur le poste : ${(r.stderr || "").trim().slice(0, 160)}`);
    else if (j.verdict === "SANS_OBJET") lignes.push(`- sans objet — ${(j.findings || [])[0]?.message?.slice(0, 200) || "aucun poste à juger"}`);
    else if (j.verdict === "PASS") lignes.push("- le poste porte l'entrée du dispositif : skill d'accueil propagé et hook UserPromptSubmit de portée poste.");
    else {
      for (const f of (j.findings || []).filter((x) => x.statut === "FAIL")) lignes.push(`- **${f.regle} — ${String(f.message).split(". Remède")[0].slice(0, 320)}**`);
      lignes.push("- À DÉCIDER (geste humain, R-29) : faire propager par `bootstrap.mjs` un skill d'accueil et installer le hook `UserPromptSubmit` au poste en fusion non destructive ; détail : node oracles/oracle-amorcage-poste.mjs");
    }
  }
}

if (iPilot < 0) {
  const oc = join(PILOT, "oracles", "oracle-chemin-prescrit.mjs");
  if (existsSync(oc)) {
    lignes.push("", "## Chemins d'usage prescrits par les documents (TF-1282)");
    const r = spawnSync(process.execPath, [oc, PILOT, "--json"], { encoding: "utf8", cwd: PILOT, timeout: 90000 });
    let j = null;
    try { j = JSON.parse((r.stdout || "").slice((r.stdout || "").indexOf("{"))); } catch { /* dit ci-dessous */ }
    if (!j) lignes.push(`- verdict ILLISIBLE (exit ${r.status}) — ce n'est pas un constat sur les prescriptions : ${(r.stderr || "").trim().slice(0, 160)}`);
    else if (j.verdict === "PASS") lignes.push(`- ${j.jugeables ?? "?"} prescription(s) jugée(s) : toutes résolvent, leurs options existent et la recette les joue.`);
    else if (j.verdict === "SANS_OBJET") lignes.push("- sans objet — aucun document ne prescrit de commande.");
    else for (const f of (j.findings || []).filter((x) => x.statut === "FAIL")) lignes.push(`- **${f.regle} — ${String(f.message).slice(0, 320)}**`);
  }
}

// 01/10/2026 (demande humaine : « validation accélérée, plus fréquente, toutes les semaines ») — LA
// REVUE HEBDOMADAIRE DES PROPOSITIONS EST RAPPELÉE PAR L'OUVERTURE. Même raison que la cadence des
// récidives ci-dessous : sans invocateur, une cadence écrite reste une intention. L'ouverture compte
// les candidatures munies d'une fiche de décision complète et, quand la dernière revue a 7 jours ou
// plus, dit la commande qui rend le dossier. Elle ne l'écrit pas : le rendu est un geste du tour.
if (iPilot < 0) {
  try {
    const { etatCourant, manques } = await import(pathToFileURL(join(PILOT, "todo", "revue-hebdo.mjs")).href);
    const etat = [...etatCourant(readFileSync(join(PILOT, "todo", "TODO.jsonl"), "utf8")).values()].filter((e) => e.statut === "candidat");
    const pretes = etat.filter((e) => !manques(e.fiche_decision).length).length;
    const aInstruire = etat.filter((e) => e.fiche_decision && manques(e.fiche_decision).length).length;
    let derniere = null;
    try { const l = readFileSync(join(PILOT, "todo", "observabilite", "revues-hebdo.jsonl"), "utf8").trim().split("\n").filter(Boolean); derniere = l.length ? JSON.parse(l[l.length - 1]).ts : null; } catch { derniere = null; }
    const age = derniere ? (Date.now() - Date.parse(derniere)) / 86400000 : Infinity;
    lignes.push("", "## Revue hebdomadaire des propositions (references/TODO-FORGE.md, « Revue hebdomadaire accélérée »)");
    if (age < 7) lignes.push(`- dernière revue le ${derniere} (${age.toFixed(1)} j) — prochaine dans ${(7 - age).toFixed(1)} j ; ${pretes} proposition(s) prête(s), ${aInstruire} à instruire`);
    else if (!pretes) lignes.push(`- revue due, mais aucune proposition n'a de fiche de décision complète (${aInstruire} à instruire) : rien à trancher`);
    else lignes.push(`- **revue DUE** (${derniere ? `dernière le ${derniere}` : "jamais jouée"}) : ${pretes} proposition(s) prête(s), ${aInstruire} à instruire — rendre le dossier par node todo/revue-hebdo.mjs --depuis <prochain D-N> --sortie <dossier>, puis en reprendre les décisions au bloc 3 de la restitution`);
  } catch (e) { lignes.push("", `- revue hebdomadaire des propositions : NON mesurée (${String(e.message).slice(0, 160)})`); }
}

// TF-3346 : la revue de soi hebdomadaire, qui alimente la revue ci-dessus (définitions en tête de fichier, après `--essai-nocturne-seul`). Chez le pilot seulement.
if (iPilot < 0) {
  try { lignes.push(...(await lignesRevueDeSoi())); }
  catch (e) { lignes.push("", `## Revue de soi hebdomadaire : NON mesurée (${String(e.message).slice(0, 120)}) — TF-3346`); }
}

// TF-3331 (23/12/2026, réponse « A1, A2 » du porteur) — UNE VERSION DE CLAUDE CODE NON MESURÉE SE DIT À L'OUVERTURE DU PILOT.
// La suggestion de saisie est écrite par le modèle sous une consigne de Claude Code que ce dépôt ne règle pas : une version qui la
// change casserait sans bruit la reprise des sélecteurs de la ligne « Réponse recommandée » (S175). `oracle-suggestion-saisie` tient
// la trace des versions mesurées par poste ; ici, une version jamais mesurée ou en régression se dit, avec la commande. Mesurée et
// tenue : aucune ligne. La mesure dépense 6 appels courts de l'abonnement : elle est lancée par la session, jamais par ce hook.
// `FORGE_SUGGESTION_SAISIE=0` éteint la section (recettes du relevé, postes sans abonnement).
if (iPilot < 0 && process.env.FORGE_SUGGESTION_SAISIE !== "0") {
  try { lignes.push(...lignesSuggestionSaisie({ pilot: PILOT })); } catch (e) { lignes.push("", `- suggestion de saisie : état NON mesuré (${String(e?.message || e).slice(0, 160)})`); }
}

// TF-1831 (16/10/2026) — UN PLAN DE REVUE DATÉ SE RAPPELLE À SA DATE. Toute étude porte un plan de
// revue daté (E7) et rien ne le rappelait. Un item qui porte `revue_le` est publié ici dès sa date,
// avec sa commande de mesure ; jouer la mesure et consigner `revue_jouee_le` reste un geste du tour.
if (iPilot < 0) {
  try {
    const { revuesDues, revuesAVenir } = await import(pathToFileURL(join(PILOT, "todo", "revues-datees.mjs")).href);
    const { etatCourant } = await import(pathToFileURL(join(PILOT, "todo", "revue-hebdo.mjs")).href);
    const etat = etatCourant(readFileSync(join(PILOT, "todo", "TODO.jsonl"), "utf8"));
    const jour = new Date().toISOString().slice(0, 10);
    const dues = revuesDues(etat, jour), avenir = revuesAVenir(etat, jour);
    lignes.push("", "## Revues datées (TF-1831, todo/revues-datees.mjs)");
    if (!dues.length) lignes.push(`- aucune revue due${avenir.length ? ` ; prochaine : ${avenir[0].id} le ${avenir[0].revue_le}` : ""}`);
    else for (const d of dues) lignes.push(`- **revue DUE depuis le ${d.revue_le} : ${d.id}** — ${d.titre.slice(0, 140)}${d.commande ? ` ; mesure : \`${d.commande}\`` : ""} ; puis consigner \`revue_jouee_le\` au registre`);
  } catch (e) { lignes.push("", `- revues datées : NON mesurées (${String(e.message).slice(0, 160)})`); }
}

// TF-1301 (13/10/2026) — LE STOCK D'ITEMS OUVERTS SANS CLASSE SE PUBLIE À CHAQUE OUVERTURE. La porte posée
// sur l'écriture du registre refuse les créations sans classe ; elle ne garde pas le stock qui la précède, et ce
// stock devenait invisible au compteur qu'elle existe pour rendre lisible. Le compte est une mesure, jamais un
// blocage : classer un item à la place de son producteur est exactement ce que l'ingesteur refuse.
if (iPilot < 0) {
  try {
    const { stockSansClasse, ligneStock } = await import(pathToFileURL(join(PILOT, "todo", "stock-sans-classe.mjs")).href);
    const { etatCourant } = await import(pathToFileURL(join(PILOT, "todo", "revue-hebdo.mjs")).href);
    const stock = stockSansClasse(etatCourant(readFileSync(join(PILOT, "todo", "TODO.jsonl"), "utf8")));
    lignes.push("", "## Items ouverts sans classe (TF-1301, todo/stock-sans-classe.mjs)", `- ${ligneStock(stock)}`);
  } catch (e) { lignes.push("", `- stock d'items sans classe : NON mesuré (${String(e.message).slice(0, 160)})`); }
}

// TF-0790 (décision D-2 (a), 03/09/2026) — LA CADENCE D'UN PLAN DE SURVEILLANCE EST TENUE PAR QUI
// L'INVOQUE. forge-observability le dit elle-même : « la cadence est documentaire en v0 ». Sans
// invocateur, le plan des récidives serait une intention de plus (N-1). L'ouverture du pilot joue
// donc `todo/observer-recidives.mjs` quand le dernier snapshot a plus de sept jours, ou n'existe
// pas — et rend le verdict de dérive en une ligne, sans jamais bloquer : le FAIL est le signal.
// D-64 (a) du 21/10/2026 (proposition « Oeil critique - 20261021a », §j.6 et §j.8) — LES SECTIONS
// « SURVEILLANCE DES RÉCIDIVES » ET « FLOTTE D'AGENTS » SONT REMPLACÉES PAR LA SECTION « ŒIL CRITIQUE »,
// qui affiche la sortie du skill oeil-critique. N'en restent que leurs ALARMES, une ligne chacune :
// la cadence hebdomadaire des récidives (TF-0790, D-2 (a)) tourne toujours et ne parle que pour une
// dérive ou un passage illisible ; les sources muettes (TF-1166) passent à la mission 4 du skill.
const alarmesOeil = [];
if (iPilot < 0) {
  const plan = join(PILOT, "todo", "observabilite", "plan-recidives.json");
  const ledger = join(PILOT, "todo", "observabilite", "snapshots-recidives.jsonl");
  if (existsSync(plan)) {
    let dernier = null;
    try { const l = readFileSync(ledger, "utf8").trim().split("\n").filter(Boolean); dernier = l.length ? JSON.parse(l[l.length - 1]).ts : null; } catch { dernier = null; }
    // Un ts illisible donnait NaN, et NaN >= 7 est faux : le passage ne repartait plus, sans alarme.
    const ageBrut = dernier ? (Date.now() - Date.parse(dernier)) / 86400000 : Infinity;
    const age = Number.isNaN(ageBrut) ? Infinity : ageBrut;
    // FORGE_SANS_OBSERVATION=1 : la recette du hook ne régénère pas les fichiers suivis du pilot.
    if (age >= 7 && process.env.FORGE_SANS_OBSERVATION !== "1") {
      const r = spawnSync(process.execPath, [join(PILOT, "todo", "observer-recidives.mjs")], { encoding: "utf8", cwd: PILOT, timeout: 180000 });
      let j = null; try { j = JSON.parse((r.stdout || "").slice((r.stdout || "").indexOf("{"))); } catch { /* illisible */ }
      if (!j) alarmesOeil.push(`- récidives : passage hebdomadaire NON rendu (exit ${r.status}) — ${(r.stderr || r.stdout || "").trim().slice(0, 200)}`);
      else if (!["PASS", "donnees_insuffisantes"].includes(j.verdict)) alarmesOeil.push(`- récidives : DÉRIVE (${j.verdict}) : ${(j.derive?.findings || [j.message]).slice(0, 4).join(" ; ")} — lire todo/RECIDIVES.md, décider en revue des classes`);
    }
  }
}

// D-1 (a) du 25/09/2026 (synthèse 20260924b) — UNE NOUVELLE VERSION DE MODÈLE SE VOIT À
// L'OUVERTURE, pas au changement de famille. Le §4 de CONTRAT-INTERFACE.md ne se révisait qu'au
// changement de famille : Fable 5.1 (dès le 02/09) et Opus 5.5 (depuis le 23/09) ont été servies
// sans que rien ne le dise. L'oracle lit les versions réellement servies dans les transcripts du
// poste et les situe par rapport au référentiel daté `references\MODELES-EN-SERVICE.json` : une
// version plus récente que la génération courante déclenche le re-test de la règle de challenge.
// Il ne bloque jamais l'ouverture : son FAIL est le signal, comme la surveillance des récidives.
if (iPilot < 0) {
  const om = join(ICI, "oracle-modeles-en-service.mjs");
  if (existsSync(om)) {
    lignes.push("", "## Modèles en service (D-1 (a) du 25/09/2026, référentiel references\\MODELES-EN-SERVICE.json)");
    const r = spawnSync(process.execPath, [om, "--json"], { encoding: "utf8", cwd: PILOT, timeout: 60000 });
    let j = null;
    try { j = JSON.parse((r.stdout || "").slice((r.stdout || "").indexOf("{"))); } catch { /* dit ci-dessous */ }
    if (!j) lignes.push(`- verdict ILLISIBLE (exit ${r.status}) — ce n'est pas un constat sur les modèles : ${(r.stderr || "").trim().slice(0, 160)}`);
    else {
      lignes.push(`- ${j.resume}`);
      for (const f of (j.findings || []).filter((x) => x.statut === "FAIL")) lignes.push(`- **DÉCLENCHEUR ${f.regle} — ${String(f.message).slice(0, 320)}**`);
      for (const f of (j.findings || []).filter((x) => x.statut === "AVERT")) lignes.push(`- ${f.regle} — ${String(f.message).slice(0, 320)}`);
    }
  }
}

// D-19 (a) du 18/10/2026 (étude 20261018a) — LA FLOTTE D'AGENTS SE VOIT À L'OUVERTURE. Le 18/10, 191 sous-agents
// génériques sur 201 en 30 jours, aucun appel avec l'effort de sa classe, et aucune consignation au ledger depuis le
// 25/09 : le tableau de routage ne recevait plus de mesure. Le relevé lit les transcriptions des 14 derniers jours
// et dit les 3 critères de la revue du 2026-11-01. Il ne bloque jamais l'ouverture.
// De l'ancienne section « Flotte d'agents » ne reste que l'alarme de l'essai de relecture d'intention
// (D-23 (a) et D-25 du 18/10/2026) : son coût et son plafond de dépense se disent. ISTO 3.0 (D-308 (b) du 20/12/2026) retire la
// relecture de chaque consigne d'agent, mais le plafond reste jusqu'au bilan du 19/01/2027 (source : section 6 d'ISTO 3.0 ; ISTO 3.1.0 a retiré
// cette phrase du référentiel et l'a remplacée par le seuil d'arrêt de chaque dépense, section 3 de references/INTENTION.md).
// Les indicateurs de la flotte passent à la mission 5 du skill oeil-critique.
if (iPilot < 0) {
  const rf = join(PILOT, "scripts", "relever-flotte.mjs");
  if (existsSync(rf)) {
    // TF-2511 (14/11/2026) : le délai du relevé de la flotte vaut 60 s, et `FORGE_DELAI_RELEVE_FLOTTE_S` le pose autrement (secondes, supérieur à 0). Sous la charge
    // du poste, la recette le voyait tué à 60 s alors qu'il rend en 2 s au repos : elle pose un délai à l'échelle d'une mesure témoin au lieu d'une borne absolue.
    const delaiFlotte = Number(process.env.FORGE_DELAI_RELEVE_FLOTTE_S);
    const r = spawnSync(process.execPath, [rf, "--jours", "14", "--json"], { encoding: "utf8", cwd: PILOT, timeout: delaiFlotte > 0 ? Math.round(delaiFlotte * 1000) : 60000 });
    let j = null;
    try { j = JSON.parse((r.stdout || "").slice((r.stdout || "").indexOf("{"))); } catch { /* dit ci-dessous */ }
    if (!j) alarmesOeil.push(`- relevé de la flotte ILLISIBLE (exit ${r.status}) — ce n'est pas un constat sur la flotte : ${(r.stderr || "").trim().slice(0, 160)}`);
    else {
      const E = j.indicateurs.essai_relecture_intention;
      if (E) {
        const sp = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
        alarmesOeil.push(`- relectures d'intention (essai du ${E.debut} au ${E.fin}, ${E.prolongation}, revue le ${E.revue}, \`references\\RELECTURE-INTENTION.md\`) : ${E.relectures} relecture(s), ${sp(E.jetons)} jetons`
          + `${E.jour_max ? ` ; jour le plus chargé ${E.jour_max.jour} : ${sp(E.jour_max.jetons)} jetons` : ""} — seuil de ${sp(E.seuil_jetons_par_jour)} jetons par jour `
          + (E.seuil_franchi ? "**FRANCHI : arrêter les relectures et demander à l'humain**" : "tenu"));
      }
    }
  }
}

// D-219 (e) du 15/11/2026 (TF-2563, mandat 20261115b, lot L4) — UN SEUIL D'INDICATEUR DES AGENTS FRANCHI SE DIT EN UNE LIGNE, À CÔTÉ DE L'ALARME DES
// RELECTURES, ET NE BLOQUE RIEN. `scripts/indicateurs-agents.mjs` calcule les 4 paires de l'étude 20261114d (Q4) contre la base et le seuil de
// `references/INDICATEURS-AGENTS.json`, réécrit sa page (`todo/observabilite/indicateurs-agents.md`, vue non versionnée) et rend `ligne_alerte` quand un
// gardien passe sous son plancher ; sans seuil franchi, rien ne se dit. Délai de 60 s, comme le relevé de la flotte (TF-2511) : le relevé rend en 1 s
// environ au repos (mesuré le 15/11/2026) ; `FORGE_DELAI_INDICATEURS_AGENTS_S` le pose autrement (secondes, supérieur à 0). Un relevé illisible se dit.
if (iPilot < 0) {
  const ia = join(PILOT, "scripts", "indicateurs-agents.mjs");
  if (existsSync(ia)) {
    const delaiIndicateurs = Number(process.env.FORGE_DELAI_INDICATEURS_AGENTS_S);
    const r = spawnSync(process.execPath, [ia, "--json"], { encoding: "utf8", cwd: PILOT, timeout: delaiIndicateurs > 0 ? Math.round(delaiIndicateurs * 1000) : 60000 });
    let j = null;
    try { j = JSON.parse((r.stdout || "").slice((r.stdout || "").indexOf("{"))); } catch { /* dit ci-dessous */ }
    if (!j) alarmesOeil.push(`- indicateurs des agents ILLISIBLES (exit ${r.status}) — ce n'est pas un constat sur les agents : ${(r.stderr || "").trim().slice(0, 160)}`);
    else if (j.ligne_alerte) alarmesOeil.push(`- ${String(j.ligne_alerte).slice(0, 900)}`);
  }
}

// La section « Œil critique » : le repère de chaque poste, la sortie de la dernière exécution du
// poste courant (10 lignes au plus, écrite par le skill), puis les alarmes ci-dessus.
// D-94 (a) du 29/10/2026 — LE RAPPEL DE LANCEMENT NE VISE QUE LE POSTE DONT LE REPÈRE A VIEILLI. Lancé
// à la main, le skill a tourné 1 fois en 9 jours. Chaque poste n'analyse que ses propres transcripts :
// l'exécution de l'autre poste ne couvre pas celui-ci, et son repère n'entre pas dans le calcul.
// TF-3334 (ACT-03, décision du porteur du 23/12/2026 : reconduire l'œil critique chaque semaine) — LA LIGNE DE RAPPEL S'ADRESSE À LA SESSION, qui lance
// le skill d'elle-même : lancé à la main, le skill a tourné 1 fois en 9 jours (D-94 (a) ci-dessous). `FORGE_REPERES_OEIL` (recette) désigne un dossier de repères jetable.
const OEIL_RAPPEL_JOURS = 7;
if (iPilot < 0) {
  lignes.push("", "## Œil critique (D-64 (a) du 21/10/2026, skill oeil-critique)");
  const reperes = [];
  const dossierReperes = process.env.FORGE_REPERES_OEIL || join(PILOT, "todo");
  try {
    for (const n of readdirSync(dossierReperes).filter((x) => /^oeil-critique-.+\.json$/.test(x))) {
      try { reperes.push(JSON.parse(readFileSync(join(dossierReperes, n), "utf8"))); } catch { lignes.push(`- repère illisible : todo/${n}`); }
    }
  } catch { /* dossier todo illisible : dit par l'absence de repère */ }
  const ici = hostname();
  if (!reperes.some((r) => r.poste === ici)) lignes.push(`- poste ${ici} : aucune exécution — lancer « œil critique » ; la première analyse part du 20/10/2026`);
  for (const r of reperes.sort((a, b) => String(a.poste).localeCompare(String(b.poste)))) {
    const age = (Date.now() - Date.parse(r.fin)) / 86400000;
    lignes.push(`- poste ${r.poste} : dernière analyse jusqu'au ${r.fin} (${age.toFixed(1)} j)${r.poste === ici ? "" : " — autre poste, sa sortie se lit sur lui"}`);
    if (r.poste === ici && !(age <= OEIL_RAPPEL_JOURS)) lignes.push(`  - **à lancer** : repère de plus de ${OEIL_RAPPEL_JOURS} jours sur ce poste — la session lance le skill \`oeil-critique\` d'elle-même, une fois la demande du porteur servie, sans la redemander (décision du 23/12/2026, TF-3334) ; l'exécution de l'autre poste ne couvre pas ses transcripts`);
    if (r.poste === ici) for (const l of (r.sortie || []).slice(0, 10)) lignes.push(`  - ${l.replace(/^[-*]\s*/, "")}`);
  }
  lignes.push(...alarmesOeil);

  // D-102 (a) du 29/10/2026 — LES PRODUITS ACTIFS HORS DE LA TABLE DES PSEUDONYMES SE DISENT À L'OUVERTURE. La porte de publication ne
  // connaît que les noms des tables, et un produit ne s'y inscrit qu'à l'accueil de son premier lot : tant qu'il n'a rien remis, son nom
  // passe. Le signal ne vit qu'à l'écran, qui porte déjà les chemins réels ; il n'inscrit rien et n'écrit dans aucun fichier suivi.
  try {
    const { produitsActifsHorsTable, JOURS_ACTIF } = await import(pathToFileURL(join(ICI, "lib-produits-hors-table.mjs")).href);
    const { pseudonymeProduit } = await import(pathToFileURL(join(PILOT, "scripts", "lib-pseudonyme-produit.mjs")).href);
    const { PRODUITS_DE_L_ECOSYSTEME } = await import(pathToFileURL(join(PILOT, "scripts", "lib-parc.mjs")).href);
    const h = produitsActifsHorsTable(PILOT, { pseudonyme: pseudonymeProduit, ecosysteme: new Set([...PRODUITS_DE_L_ECOSYSTEME, "_confidentiel"]) });
    if (h.horsTable.length) lignes.push("", `## Produits actifs hors de la table des pseudonymes (D-102 (a))`,
      `- ${h.horsTable.length} sur ${h.actifs} produit(s) actif(s) (un commit depuis ${JOURS_ACTIF} jours) : la porte de publication ne connaît pas leur nom, à ne citer dans aucun dépôt public. Ils s'inscrivent à l'accueil de leur premier lot.`,
      ...h.horsTable.slice(0, 8).map((p) => `  - ${p}`), ...(h.horsTable.length > 8 ? [`  - … et ${h.horsTable.length - 8} autre(s)`] : []));
  } catch { /* table ou relevé illisible : le relevé d'héritage le dit déjà, ce signal se tait */ }
}

// TF-1576 (13/10/2026) — L'ANNONCE DIT L'ÉTAT MESURÉ DES CROCHETS, PAS CELUI QU'ON SUPPOSE. Un produit
// dont `.claude/settings.json` ne déclare aucun PostToolUse n'a aucune régénération des README après
// écriture : l'annonce l'affirmait pourtant, et la restitution l'a recopiée avant mesure (index périmé
// du 22 au 26/09 chez un produit). Le crochet se lit dans les réglages du projet ouvert.
// TF-1652 et TF-1667 (14/10/2026) — LE CROCHET SE RECONNAÎT À SA COMMANDE, ET LA CONSIGNE NOMME LA
// COMMANDE VALABLE LÀ OÙ ELLE EST LUE. Un produit déclare des PostToolUse (page-html, écriture, droits)
// sans aucun qui régénère les README : l'annonce affirmait le contraire. Et `node scripts\readme-dossiers.mjs`
// n'existe pas chez un produit (MODULE_NOT_FOUND) ; la session a alors joué le script du pilot sur tout le
// produit, 41 README rédigés à la main écrasés le 13/10. Chez un produit, la commande porte le chemin du
// pilot, `--base .` et `--racines` borné au dossier écrit.
function ligneCrochetReadme() {
  let declare = null;
  try {
    const j = JSON.parse(readFileSync(join(process.cwd(), ".claude", "settings.json"), "utf8"));
    declare = (((j.hooks || {}).PostToolUse) || []).flatMap((g) => g.hooks || []).some((h) => /readme-dossiers/.test(String(h.command || "")));
  } catch { /* réglages absents ou illisibles : dit ci-dessous */ }
  const commande = iPilot >= 0
    ? `\`node "${enSlash(join(PILOT, "scripts", "readme-dossiers.mjs"))}" --base . --racines <dossier écrit, ex. output/03-Syntheses>\` depuis la racine du produit, jamais sur tout le produit ; un README rédigé à la main (sans la marque « Généré par ») est préservé, un dossier gelé se déclare par \`.no-index\` ou dans le CLAUDE.md`
    : "`node scripts/readme-dossiers.mjs`";
  if (declare === true)
    return `- Les README d'input\\ et output\\ se régénèrent après chaque écriture par un outil (hook PostToolUse) ; une écriture par commande (script, mv, redirection) n'en déclenche aucune : rejouer ${commande} avant l'enregistrement. Un rôle non rédigé est un défaut.`;
  return "- ATTENTION, état MESURÉ : `.claude/settings.json` de ce projet " + (declare === false ? "ne déclare aucun crochet PostToolUse qui régénère les README" : "est absent ou illisible") + `. Les README d'input\\ et output\\ NE se régénèrent PAS après une écriture : les rejouer à la main (${commande}) avant l'enregistrement. Un rôle non rédigé est un défaut.`;
}

// TF-1636 (invariant 3, 14/10/2026) — LES RÈGLES QUI CONDITIONNENT LE PREMIER GESTE PASSENT EN TÊTE.
// Elles fermaient le relevé, après dix sections de taille variable : quand le harnais coupe une sortie
// trop longue, c'est la fin qui se perd, et le 13/10 c'était elles.
// L-01 à L-06 (GO du porteur « Go L01 à L06 » du 21/11/2026, references/BOUSSOLE.md) — LA BOUSSOLE DE L'UTILISATEUR va dans la tête
// gardée du relevé, juste après les gates : son niveau calculé sur TOUS les projets du poste, sa note sur 100, l'état du projet ouvert.
// Elle n'est jamais un refus : un calcul en échec se dit en une ligne. Le même module choisit le fichier de préférences (L-06).
var BOUSSOLE = [], MODULE_BOUSSOLE = null; // var : lignesGates() sert aussi avant cette ligne (passage en async, TF-1635)
try {
  MODULE_BOUSSOLE = await import(pathToFileURL(join(PILOT, "scripts", "boussole.mjs")).href);
  BOUSSOLE = MODULE_BOUSSOLE.lignesReleve(MODULE_BOUSSOLE.calculer({ pilot: PILOT, cwd: process.cwd() }));
} catch (e) { BOUSSOLE = ["", `- boussole de l'utilisateur : non calculée (${String(e?.message || e).slice(0, 160)})`]; }
const GATES = lignesGates().slice(1);
lignes.unshift(...GATES, "");
function lignesGates() { return ["",
  "## Gates actifs dans cette session (R-44)",
  "- Tout message de fin de traitement — tour qui a ÉCRIT (une écriture de mémoire, un enregistrement du seul registre des travaux ou une fusion locale n'en font pas un), verdict rendu, ou message de plus de 250 mots hors bloc de code — suit gabarits\\RESTITUTION.md v2.88.0 (29/12) : le compte rendu complet allégé (T2, TF-1947) et son verrou « livré » (T4, TF-1949). Bloc 0 et blocs 1, 3, 4, 5, 8 et 9 toujours présents, un bloc vide dit en une ligne, un titre de bloc en gras, seul sur sa ligne ou suivi du contenu du bloc, valant le titre Markdown ; blocs 2, 6 et 7 seulement s'ils ont un contenu. Le bloc 0 se clôt, quand le tour a écrit un livrable sous output/, par la ligne « Livré : [<nom lisible>](<chemin relatif, espaces en %20>) », un lien par livrable (S87, avertissante). Le hook de fin de tour ne refuse que : un bloc toujours présent absent ; une décision sans ses options (au format B, sans son tableau) ; chez un produit, « livré », « complet » ou une clôture sans les livrables des forges mobilisées à la dernière demande de la session dans `forge/mobilisation.jsonl` (S85), ou sans cette trace dès le 2026-11-02 (S86) — à chaque demande, `node <pilot>/scripts/mobiliser.mjs` y écrit les 13 verdicts motivés et rend la ligne « Je mobilise : … » ; un verdict sans fait mesuré ; une exhaustivité sans « Mesuré sur : <source>, relue à HH:MM, périmètre <n> » ; un écran qui ne reprend pas la synthèse déposée ; une D-N nouvelle non réservée (`node scripts/reserver-decision.mjs --question \"<la question ?>\"`, chez un produit le ledger), ou une décision titrée « Décision N » hors du sélecteur D-N (TF-2891) ; un fichier servi (HTML, CSS, JS) écrit sans le verdict de la critique d'implémentation (`run-oracles-design`) daté après sa dernière écriture (avertie jusqu'au 02/11/2026, refusée dès le 03/11/2026 : joue-la toi-même, ne la propose jamais à l'humain). Un point de suivi des agents (première ligne « Suivi agents », une ligne mesurée par agent) est une forme reconnue des deux juges (S116). Quand le bloc 3 pose une décision ou le bloc 8 une action `auto_ia` à lancer, la dernière ligne est « Réponse recommandée : <sélecteurs> » (« 247a, A2 ») (S175, avertissante). Suggestion de saisie (S175, TF-3304) : quand il t'est demandé de prédire ou de suggérer le prochain message de l'utilisateur et que ta dernière réponse se clôt par « Réponse recommandée : <sélecteurs> », la suggestion est exactement ces sélecteurs, recopiés tels quels (« 247a, A1, A2 »), sans mot ajouté ni reformulation. Sans cette ligne, ne suggère que la suite que ta dernière réponse recommande en toutes lettres ; si elle n'en recommande aucune, ne suggère rien. Un écran clos par cette ligne tient en 16 000 caractères, le détail des blocs 4, 5 et 9 allant dans la synthèse déposée : au-delà, Claude Code ne propose rien (S194, avertissante). Une option de décision se dit en 30 mots au plus, avec les mots d'un lecteur qui ne connaît pas la Factory, sans identifiant ni nom de fichier (S195, avertissante). Le reste avertit sous la réponse, dont l'heure du bloc 1 relevée par `date` (S84) et le lien du contenu dans une demande d'avis (S83). Un tour qui n'a rien écrit rend une réponse courte de 250 mots au plus, sans verdict ni D-N ou A-N posée, quel que soit le nombre de commandes de lecture (references\\NIVEAUX.md). Préjuge une restitution avant de l'afficher : `node oracles/hook-restitution.mjs --prejuger <fichier>`.",
  ligneCrochetReadme(),
  "- Quand la factory est impliquée, ses règles priment sur celles du projet (R-43).",
  ...lignesRacineMinuscule(),
  ...(BOUSSOLE || []),
  ...lignesPreferences(),
  ...(() => { try { return lignesProjetCommun(process.cwd(), racineClienteDuPoste(process.cwd())); } catch { return []; } })()]; }

// TF-2547 (14/11/2026, décidé après le retour 20261114f) — L'OUVERTURE DIT QU'UNE RACINE DE SESSION EN MINUSCULE INTERDIT L'ISOLATION DES AGENTS.
// Le fait : la racine `c:\dev\forge-digit-ai-fr`, à lettre de lecteur minuscule, interdit `isolation: "worktree"` (TF-2443 : git résout `C:/…`, le harnais
// compare les deux chemins à la casse près et refuse), et rien ne le disait à l'ouverture d'un run dont le brief prévoyait des agents qui écrivent en
// parallèle ; le hook `flotte` ne le dit qu'au moment de l'appel, après que le plan de délégation est écrit. Avertissement en tête du relevé, jamais un refus.
function lignesRacineMinuscule(racines = [process.cwd(), process.env.CLAUDE_PROJECT_DIR]) {
  const racine = racines.find((c) => typeof c === "string" && LECTEUR_MINUSCULE.test(c));
  if (!racine) return [];
  const canonique = racine[0].toUpperCase() + racine.slice(1);
  return [`- **Racine de session en minuscule** (TF-2443, TF-2547) : « ${racine} » — \`isolation: "worktree"\` y sera refusée (git résout « ${canonique} », le harnais compare les chemins à la casse près). Rouvrir la session sur « ${canonique} » avant tout run dont le brief prévoit des agents qui écrivent en parallèle, ou lancer ces agents sans isolation sur des arbres créés par \`git worktree add\`.`];
}

// T1 de l'œil critique (TF-1946, D-68 (a) du 26/10/2026) — les préférences du porteur et les conventions
// du client se chargent PARTOUT, en tête du relevé, au lieu de devenir une règle du pilot de plus.
// Le diagnostic 20261021a mesurait 35 corrections répétées par mois, surtout de goût ou de client.
// Plafond de 2 Ko chacune (règle anti-inflation, §f du diagnostic 20261026a) : au-delà, le fichier est
// coupé et la coupure se dit. Le fichier client se cherche dans le dossier `_<client>` qui contient la
// session, à sa racine ou un niveau sous elle (son projet commun) ; absent, sa création se propose.
function corpsPlafonne(chemin) {
  const PLAFOND_PREFERENCES = 2048; // dans la fonction : elle sert avant la fin du module (GATES)
  const brut = readFileSync(chemin, "utf8").replace(/^#[^\n]*\n+/, "").trim();
  if (Buffer.byteLength(brut, "utf8") <= PLAFOND_PREFERENCES) return brut.split(/\r?\n/);
  return [...Buffer.from(brut, "utf8").subarray(0, PLAFOND_PREFERENCES).toString("utf8").split(/\r?\n/).slice(0, -1),
    `- (fichier coupé au plafond de ${PLAFOND_PREFERENCES} octets : le ramener sous le plafond)`];
}
// TF-3222 (15/12/2026, RT-5 de Produit-90) — LA RACINE DU PARC N'EST PAS LE PARENT DU PILOT. Sous le canal stable (D-262 (a)), le pilot
// lu vit sous `<racine>/_stable/stable-AAAAMMJJx/` : `dirname(PILOT)` valait ce dossier de version, qu'aucun chemin de produit ne commence,
// et les sections « Conventions du client » et « Projet commun du client » disparaissaient sans un mot. Les appelants passent désormais
// `racineDuPoste(PILOT)` (lib-canal-stable.mjs : FORGE_RACINE_POSTE, sinon le parent de `_stable`, sinon FORGE_ROOT, sinon le parent du
// pilot). La comparaison se fait barres unifiées : cette racine sort avec des barres obliques, le dossier courant avec des barres inverses.
// Les racines candidates, dans l'ordre : celle que rend racineDuPoste (variable du lanceur, parent de `_stable`, FORGE_ROOT), puis le parent du
// pilot lu, comme avant ; la première sous laquelle la session vit dans un dossier `_<client>` est retenue. Le banc du hook passe un pilot
// factice par `--pilot` alors que la session porte FORGE_ROOT : chacune des deux racines doit pouvoir être la bonne.
export function racineClienteDuPoste(cwd, pilot = PILOT, env = process.env) {
  const candidates = [racineDuPoste(pilot, env), dirname(pilot)];
  return candidates.find((r) => dossierClient(cwd, r)) || candidates[0];
}
export function dossierClient(cwd, racine) {
  const unifie = (c) => String(c).replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
  if (!unifie(cwd).startsWith(unifie(racine) + "/")) return null;
  const rel = String(cwd).replace(/\\/g, "/").slice(unifie(racine).length).split("/").filter(Boolean);
  return rel.length > 1 && rel[0].startsWith("_") ? join(racine, rel[0]) : null;
}
/**
 * TF-2951 (01/12/2026) — UN PRODUIT DU CLIENT SANS LE RELAIS DU PROJET COMMUN LE DIT À L'OUVERTURE. Le fait : chez un client, 8 clones de produit sur 25 portaient le relais
 * `.claude/hooks/projet-commun-<client>.mjs`, les autres non, et sans relais aucun hook du projet commun ne s'exécute (ni ouverture, ni fin de tour) : la session ne le sait pas.
 * Le projet commun se reconnaît comme CONVENTIONS-CLIENT.md (T1, TF-1946) : le dossier, à un niveau sous `_<client>`, qui porte ce fichier ET `tools/projet-commun/installer-produit.mjs`.
 * Le nom du relais se lit à sa source (`RELAIS_REL`, `lib-projet-commun.mjs`), jamais écrit ici. Le relevé mesure seulement la présence du fichier (existsSync : rien à rendre au budget du
 * hook, synchrone sous 45 s) ; la pose et la vérification complète sont celles de l'installateur du projet commun. Rend [] hors d'un produit du client, chez le projet commun lui-même
 * (il ne s'installe pas chez lui-même) et quand le relais est en place.
 */
export function lignesProjetCommun(cwd, racineParc) {
  const client = dossierClient(cwd, racineParc);
  if (!client) return [];
  // TF-3227 : le projet commun que le produit déclare (forge/PROJET-COMMUN.json) prime ; la recherche du premier dossier ne vaut qu'à défaut.
  const decl = projetCommunDeclare(cwd, client);
  if (decl.refus) return ["", "## Projet commun du client (TF-2951)", `- déclaration du projet commun inutilisable (TF-3227) : ${enSlash(decl.refus)} ; aucun autre projet commun n'est pris à sa place`];
  let commun = null;
  if (decl.projet_commun) commun = existsSync(join(decl.projet_commun, "tools", "projet-commun", "installer-produit.mjs")) ? decl.projet_commun : null;
  else try {
    for (const d of readdirSync(client, { withFileTypes: true })) {
      const dossier = join(client, d.name);
      if (d.isDirectory() && existsSync(join(dossier, "CONVENTIONS-CLIENT.md")) && existsSync(join(dossier, "tools", "projet-commun", "installer-produit.mjs"))) { commun = dossier; break; }
    }
  } catch { return []; }
  if (!commun) return [];
  let produit = null;
  for (let d = cwd; d.length > client.length; d = dirname(d)) if (existsSync(join(d, ".git"))) { produit = d; break; }
  if (!produit || produit.toLowerCase() === commun.toLowerCase()) return [];
  const installateur = join(commun, "tools", "projet-commun", "installer-produit.mjs");
  let relais = null;
  try { relais = /RELAIS_REL\s*=\s*["'`]([^"'`]+)["'`]/.exec(readFileSync(join(commun, "tools", "projet-commun", "lib-projet-commun.mjs"), "utf8"))?.[1] ?? null; } catch { /* illisible : dit plus bas */ }
  const entete = ["", "## Projet commun du client (TF-2951)"];
  if (!relais) return [...entete, `- relais du projet commun non mesuré : \`lib-projet-commun.mjs\` de ${enSlash(commun)} ne nomme pas \`RELAIS_REL\` ; vérification sans écriture : \`node "${enSlash(installateur)}" --produit "${enSlash(produit)}" --verifier --sans-poste\``];
  if (existsSync(join(produit, relais))) return [];
  return [...entete,
    `- **Produit non branché au projet commun** : \`${relais}\` est absent chez ${enSlash(produit)} ; sans ce relais aucun hook du projet commun ne s'exécute (ni ouverture, ni fin de tour). `
    + `Pour le brancher (écrit chez le produit : le relais, \`.claude/settings.json\`, \`.gitignore\`) : \`node "${enSlash(installateur)}" --produit "${enSlash(produit)}"\` ; `
    + `vérification sans écriture : \`node "${enSlash(installateur)}" --produit "${enSlash(produit)}" --verifier --sans-poste\`.`];
}
function lignesPreferences() {
  const out = [];
  // L-06 (21/11/2026) : les préférences de l'utilisateur du poste, quand il en a écrit, remplacent celles du porteur.
  let choix = null;
  try { choix = MODULE_BOUSSOLE ? MODULE_BOUSSOLE.fichierPreferences(PILOT) : null; } catch { choix = null; }
  if (!choix) {
    const pref = join(PILOT, "references", "PREFERENCES-PORTEUR.md");
    if (existsSync(pref)) choix = { chemin: pref, titre: "Préférences du porteur (T1, TF-1946 — references\\PREFERENCES-PORTEUR.md)" };
  }
  if (choix) {
    try { out.push("", `## ${choix.titre}`, ...corpsPlafonne(choix.chemin)); } catch { /* illisible : rien d'injecté */ }
  }
  const client = dossierClient(process.cwd(), racineClienteDuPoste(process.cwd()));
  if (!client) return out;
  // TF-3227 : un produit qui déclare son projet commun reçoit les conventions de CELUI-LÀ, jamais celles du premier dossier trouvé.
  const decl = projetCommunDeclare(process.cwd(), client);
  if (decl.refus) {
    out.push("", "## Conventions du client (T1, TF-1946)", `- déclaration du projet commun inutilisable (TF-3227) : ${enSlash(decl.refus)} ; aucune convention d'un autre projet commun n'est injectée à sa place`);
    return out;
  }
  let fichier = decl.projet_commun && existsSync(join(decl.projet_commun, "CONVENTIONS-CLIENT.md")) ? join(decl.projet_commun, "CONVENTIONS-CLIENT.md")
    : existsSync(join(client, "CONVENTIONS-CLIENT.md")) ? join(client, "CONVENTIONS-CLIENT.md") : null;
  if (!fichier && !decl.projet_commun) {
    try {
      for (const d of readdirSync(client, { withFileTypes: true })) {
        if (d.isDirectory() && existsSync(join(client, d.name, "CONVENTIONS-CLIENT.md"))) { fichier = join(client, d.name, "CONVENTIONS-CLIENT.md"); break; }
      }
    } catch { /* dossier client illisible */ }
  }
  if (fichier) {
    try { out.push("", `## Conventions du client (T1, TF-1946 — ${enSlash(fichier)})`, ...corpsPlafonne(fichier)); } catch { /* illisible */ }
  } else if (decl.projet_commun) out.push("", "## Conventions du client (T1, TF-1946)", `- le projet commun déclaré par ${enSlash(decl.declaration)} (${enSlash(decl.projet_commun)}) ne porte pas de CONVENTIONS-CLIENT.md : une convention de ce client rappelée par l'humain s'y écrit, en une ligne datée (2 Ko au plus)`);
  else out.push("", "## Conventions du client (T1, TF-1946)", `- aucun CONVENTIONS-CLIENT.md sous ${enSlash(client)} ni un niveau dessous : une convention de ce client rappelée par l'humain s'y écrit, dans son projet commun, en une ligne datée (2 Ko au plus)`);
  return out;
}

// D-118 (a) du 02/11/2026, TF-1954 : LA SENTINELLE DE REMESURE. Une correction close sur un gain mesuré à blanc n'était
// jamais remesurée en service. L'ouverture du pilot joue les remesures dues, 2 au plus, et dit les écarts ; elle dit aussi
// un avertissement de CE relevé qui survit à son item clos, d'où sa place après toutes les sections.
if (iPilot < 0) {
  try {
    const { jouerDues, avertissementsSurvivants } = await import(pathToFileURL(join(PILOT, "todo", "remesurer.mjs")).href);
    const { etatCourant } = await import(pathToFileURL(join(PILOT, "todo", "revue-hebdo.mjs")).href);
    const etat = etatCourant(readFileSync(join(PILOT, "todo", "TODO.jsonl"), "utf8"));
    const jour = new Date().toISOString().slice(0, 10);
    // Sous recette, rien ne se rejoue et le journal suivi ne s'écrit pas : même signal que l'observation hebdomadaire.
    const { jouees } = process.env.FORGE_SANS_OBSERVATION === "1" ? { jouees: [] } : jouerDues(etat, jour);
    const restes = avertissementsSurvivants(etat, lignes.join("\n"), jour);
    if (jouees.length || restes.length) {
      lignes.push("", "## Remesures en service (TF-1954, todo/remesurer.mjs)");
      for (const j of jouees) lignes.push(j.ecarts.length ? `- **ÉCART sur ${j.id}** : ${j.ecarts.join(" ; ")} (\`${j.commande}\`)` : `- ${j.id} : gain tenu en service, ${j.duree_s} s (\`${j.commande}\`)`);
      for (const r of restes) lignes.push(`- **avertissement encore présent, item clos ${r.id}** : « ${r.avertissement} » — ${String(r.titre).slice(0, 120)}`);
    }
  } catch (e) { lignes.push("", `- remesures : NON jouées (${String(e.message).slice(0, 160)})`); }
}

// SORTIE EN JSON POUR LE MODE ASYNCHRONE (13/10/2026). L'extension VS Code abandonne une session
// dont l'initialisation dépasse 60 s, et le CLI n'annonce sa disponibilité qu'APRÈS la fin de tous
// les hooks SessionStart synchrones : ce hook, avec son `bootstrap --pull` réseau, a fait échouer
// l'ouverture le 12/10 (aucun « finished » au journal, coupure à 60 s, erreur « check authentication
// and network connectivity » sans rapport avec l'authentification). Il tourne donc en `async`.
// MESURÉ AVANT DE CHOISIR LE FORMAT (CLI 2.1.296) : en `async`, une sortie en TEXTE BRUT n'entre
// JAMAIS dans le contexte de l'assistant, même finie avant le premier message ; la forme JSON
// `hookSpecificOutput.additionalContext` y entre — au premier tour si le hook a fini avant, au tour
// suivant sinon. Le texte brut reste le défaut : la recette et les lancements à la main le lisent.
if (args.includes("--contexte-json")) {
  const entete = [
    "## Relevé d'ouverture de la factory (hook SessionStart asynchrone, oracles/hook-ouverture.mjs)",
    "- Ce relevé est produit en arrière-plan : s'il arrive après le premier échange, les gestes faits avant lui l'ont été sur l'état d'AVANT le `bootstrap --pull`. Le reprendre dès réception.",
    "",
  ];
  // TF-1635 (c) : les gestes faits pendant le relevé se DÉCLARENT, en tête, et laissent une trace locale.
  let gestes = [];
  const transcript = ENTREE_HOOK && ENTREE_HOOK.transcript_path;
  if (transcript && existsSync(transcript)) {
    try { gestes = gestesDansFenetre(readFileSync(transcript, "utf8"), DEBUT_RELEVE, Date.now()); } catch { gestes = []; }
  }
  if (gestes.length) {
    try {
      const p = spawnSync("git", ["rev-parse", "--git-path", "digit-ai-gestes-avant-releve.jsonl"], { encoding: "utf8", cwd: process.cwd() }).stdout.trim();
      if (p) appendFileSync(isAbsolute(p) ? p : join(process.cwd(), p), JSON.stringify({ ts: new Date().toISOString(), session: ENTREE_HOOK.session_id || null, debut_releve: new Date(DEBUT_RELEVE).toISOString(), gestes }) + "\n", "utf8");
    } catch { /* trace locale non écrite : la déclaration en tête du relevé reste */ }
  }
  const tete = [...entete, ...lignesGestesAvant(gestes), ...GATES, ""];
  // TF-1636 : le contexte injecté tient dans le budget MESURÉ (lib-budget-contexte.mjs) ; au-delà, les
  // sections de fin sont retirées entières et nommées, la tête (gates compris) est toujours gardée.
  const corps = lignes.slice(GATES.length + 1);
  const { lignes: bornees } = borner([...tete, ...corps], BUDGET_CONTEXTE_ASYNC, tete.length,
    `node "${enSlash(join(PILOT, "oracles", "hook-ouverture.mjs"))}"${iPilot >= 0 ? ` --pilot "${PILOT}" --sans-readme` : ""} depuis la racine de la session rejoue le relevé en entier`);
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: bornees.join("\n") },
  }) + "\n");
} else {
  console.log(lignes.join("\n"));
}
process.exit(0);
