#!/usr/bin/env node
/**
 * hook-page-html.mjs — LES RÈGLES DE SOCLE D'UNE PAGE HTML SE JOUENT CHEZ LE PRODUIT, AU MOMENT
 * OÙ IL L'ÉCRIT — pas au pilot, trois livraisons plus tard.
 *
 * LE FAIT (lot du produit 02 du 02/09, TF-0765). Le brief d'une console de données exigeait « tri et
 * filtres » sans nommer la règle L4 ni le composant de filtres du socle ; les hooks du produit ne
 * jouaient pas `oracle-filtres-tableau` ; la console est partie avec un tri maison hors en-tête,
 * jugée conforme par ses propres oracles, et l'humain a dû redemander « comme demandé par la
 * factory ». Une règle que le producteur ne rencontre pas au moment où il produit n'existe pas
 * pour lui (TF-0757, R12 : la boucle de retour doit REDESCENDRE).
 *
 * CE QUE FAIT CE HOOK. Hook `PostToolUse` (Write | Edit) lancé DANS le produit par
 * `forge/hooks/factory.mjs page-html` (gabarits/settings-produit.json). Il lit sur stdin l'entrée
 * du tool, ne s'intéresse qu'aux fichiers `.html` existants, et joue dessus les contrôles de socle
 * installés sur le poste : `oracle-filtres-tableau.mjs` (quality-oracles, G1-G6 : un tableau de
 * données porte ses filtres de colonne ou son exemption motivée). Verdict imprimé, exit 0 TOUJOURS :
 * il AVERTIT au moment de l'écriture, il ne bloque pas — bloquer une édition est le rôle du gate
 * d'écriture du poste (C7), et une page se construit en plusieurs écritures.
 *
 * LA FAMILLE DU LIVRABLE (G8, TF-1874, 19/10/2026). Comme `hook-ecriture.mjs` pour un `.md`, il demande
 * au catalogue la famille d'une page écrite sous `output\` ou `livrables\` (`jouerFamille`, importée
 * de ce hook) : sans cela, la famille n'était vérifiée à l'écriture que pour un `.md`.
 *
 * BORNES : rien si le poste n'a pas le skill (dit, jamais tu) ; rien hors `.html` ; un oracle qui ne
 * rend pas de JSON est rapporté ILLISIBLE, pas ignoré.
 *
 * UNE PAGE RETOUCHÉE PAR UN SCRIPT (TF-3230, 15/12/2026, RT-9 du lot du produit 90 du 15/12). Le hook n'était câblé que sur
 * `Write|Edit|MultiEdit` : le 14/12, une fiche HTML d'`output\` retouchée par des scripts Python lancés depuis Bash n'a reçu
 * aucun rappel, et elle est partie sans journal R-32, sans REVUE.md (R-32 quater) ni « Historique du document » (R-32 quinquies).
 * Câblé aussi sur `Bash|PowerShell`, il cherche les `.html` d'`output\` (hors `old\`) dont la date de modification est postérieure
 * au DERNIER APPEL du hook dans la session (mémo `forge-page-html-<session>.json` du dossier temporaire ; sans mémo : les 5
 * dernières minutes) ; sans page changée il se tait, sans autre coût que ce parcours. Une page trouvée reçoit les mêmes contrôles
 * qu'à l'écriture, plus le rappel de R-32, R-32 quater et R-32 quinquies avec l'état mesuré de chacune (4 pages au plus par appel).
 * Une écriture par Write/Edit note aussi l'appel : la page qu'elle vient de juger n'est pas rejugée par le Bash qui suit.
 * Non jugé : QUI a changé la page. Une autre session qui écrit dans le même `output\` déclenche aussi le rappel.
 *
 * Usage : node oracles/hook-page-html.mjs [--fichier <page.html>] [--self-test [--cible <hook.mjs>]]   (stdin : JSON du hook)
 *   --cible : rejoue la recette contre un autre exemplaire du hook (par exemple celui d'un commit antérieur).
 */
import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync, readdirSync, statSync, utimesSync } from "node:fs";
import { join, resolve, dirname, relative, basename } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { cheminSkillsInstalles } from "../scripts/lib-config-installee.mjs";
import { jouerFamille, jouerFiche, jouer as jouerEcriture } from "./hook-ecriture.mjs";
import { fusionnerHooksDuGabarit } from "./lib-ouverture-async.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const SKILLS = cheminSkillsInstalles();
// Les chemins que le hook d'écriture écarte aussi (copies, dépendances, historique) : une page y est un artefact, pas un texte écrit.
const ECRITURE_IGNORES = [/(^|[\\/])node_modules[\\/]/i, /(^|[\\/])\.git[\\/]/i, /(^|[\\/])old[\\/]/i];
const ORACLE_FILTRES = join(SKILLS, "quality-oracles", "scripts", "oracle-filtres-tableau.mjs");
// TF-1098 (14/09/2026) — la LECTURE PAR UN TIERS et la CONCEPTION DU LIVRABLE se jouent d'office.
// Mesure du 14/09 (todo\RECIDIVES.md) : la classe lecture-tiers-non-jugee récidive 7 fois sur 7,
// parce que ces deux oracles ne tournaient que sur invocation explicite. Joués ici en
// AVERTISSEMENT, comme le reste de ce hook — leur taux d'accusation se mesure avant tout blocage.
const ORACLE_LECTURE = join(SKILLS, "quality-oracles", "scripts", "oracle-lecture-tiers.mjs");
const ORACLE_CONCEPTION = join(SKILLS, "quality-oracles", "scripts", "oracle-conception-livrable.mjs");
export const ORACLES_DOCUMENTAIRES = [
  { libelle: "lecture par un tiers (T1-T3)", chemin: ORACLE_LECTURE },
  { libelle: "conception du livrable (C1-C4)", chemin: ORACLE_CONCEPTION },
];

/** Le fichier visé par l'entrée du hook (Write/Edit), ou null. */
export function fichierVise(entree) {
  try {
    const j = typeof entree === "string" ? JSON.parse(entree || "{}") : (entree || {});
    const p = j?.tool_input?.file_path || j?.tool_input?.path || null;
    return p && /\.html?$/i.test(p) ? p : null;
  } catch { return null; }
}

// ---- TF-3230 (15/12/2026) — LES PAGES QU'UN SCRIPT RETOUCHE, APRÈS Bash ET PowerShell ----------------------------------------
const OUTILS_SHELL = new Set(["Bash", "PowerShell"]);
const FENETRE_PREMIER_APPEL_MS = 5 * 60 * 1000; // sans mémo de session : les 5 dernières minutes
const PAGES_JUGEES_PAR_APPEL = 4; // le plafond de 60 s du hook ; les autres pages sont nommées, pas jugées
const HISTORIQUE_DEPUIS = "20261015"; // R-32 quinquies : les livrables antérieurs sont une antériorité déclarée

/** L'entrée du hook si elle vient de Bash ou de PowerShell, sinon null. */
export function appelShell(entree) {
  try {
    const j = typeof entree === "string" ? JSON.parse(entree || "{}") : (entree || {});
    return OUTILS_SHELL.has(j?.tool_name) ? j : null;
  } catch { return null; }
}

const cheminMemo = (session, dossier) => join(dossier, `forge-page-html-${String(session).replace(/[^\w-]/g, "_").slice(0, 80)}.json`);

/** L'instant du dernier appel du hook dans cette session, ou null (pas de session, pas de mémo, mémo illisible). */
export function dernierAppel(session, dossier = tmpdir()) {
  if (!session) return null;
  try { const t = JSON.parse(readFileSync(cheminMemo(session, dossier), "utf8")).appel; return Number.isFinite(t) ? t : null; } catch { return null; }
}

/** Note l'instant de cet appel : les pages écrites avant lui ne sont plus « changées ». */
export function noterAppel(session, instant = Date.now(), dossier = tmpdir()) {
  if (!session) return;
  try { writeFileSync(cheminMemo(session, dossier), JSON.stringify({ appel: instant }), "utf8"); } catch { /* le mémo n'est pas la page : sans lui, la fenêtre de 5 minutes s'applique */ }
}

/** Les `.html` de `dossierOutput` (hors old, node_modules, .git) modifiés après `depuis` (ms), triés. */
export function pagesModifieesDepuis(dossierOutput, depuis) {
  const pages = [], pile = [dossierOutput];
  while (pile.length) {
    const d = pile.pop();
    let entrees;
    try { entrees = readdirSync(d, { withFileTypes: true }); } catch { continue; }
    for (const e of entrees) {
      const p = join(d, e.name);
      if (e.isDirectory()) { if (!/^(old|node_modules|\.git)$/i.test(e.name)) pile.push(p); }
      else if (/\.html?$/i.test(e.name)) { try { if (statSync(p).mtimeMs > depuis) pages.push(p); } catch { /* disparue entre-temps */ } }
    }
  }
  return pages.sort();
}

/** Le rappel de R-32, R-32 quater et R-32 quinquies pour une page, avec l'état mesuré de chacune. */
export function rappelRemise(page, racine) {
  const rel = relative(racine, page).replaceAll("\\", "/");
  const base = basename(page).replace(/\.html?$/i, "");
  const mtime = (f) => { try { return statSync(f).mtimeMs; } catch { return null; } };
  const mPage = mtime(page);
  const journal = join(racine, "forge", "oracles", base + ".json");
  const mJournal = mtime(journal);
  const etatJournal = mJournal === null ? "ABSENT" : mJournal < mPage ? "plus ancien que la page (ses verdicts datent d'avant la retouche)" : "présent, postérieur à la page";
  const revue = join(dirname(page), "REVUE.md");
  let etatRevue;
  try {
    const t = readFileSync(revue, "utf8").trim();
    etatRevue = !t.length ? "VIDE" : mPage > mtime(revue) ? "plus ancienne que la page (jamais relue depuis la retouche)" : "présente, postérieure à la page";
  } catch { etatRevue = "ABSENTE"; }
  const m = basename(page).match(/\s-\s(\d{8})([a-z])\.html?$/i);
  let etatHistorique;
  if (!m || m[1] < HISTORIQUE_DEPUIS) etatHistorique = `non jugé par ce rappel (nom sans indice daté, ou antérieur au ${HISTORIQUE_DEPUIS.slice(6)}/10/2026)`;
  else {
    let texte = ""; try { texte = readFileSync(page, "utf8"); } catch { /* illisible */ }
    const titre = /<h[1-6][^>]*>[^<]*historique[^<]*<\/h[1-6]>/i.exec(texte);
    if (!titre) etatHistorique = "ABSENTE";
    else {
      const premier = /\b(\d{8}[a-z])\b/i.exec(texte.slice(titre.index + titre[0].length).replace(/<[^>]+>/g, " "));
      etatHistorique = premier && premier[1].toLowerCase() === (m[1] + m[2]).toLowerCase() ? "présente, première ligne à l'indice du nom" : "PÉRIMÉE (la première ligne n'est pas l'indice du nom)";
    }
  }
  return [`[page-html] ${rel} a changé par un script (Bash ou PowerShell), sans Write ni Edit — règles de remise d'un livrable HTML d'output\\ (TF-3230) :`,
    `  - R-32 : journal d'oracles forge\\oracles\\${base}.json ${etatJournal}. Jouer check_html.py ET render_page.py sur la page, consigner les verdicts avant remise.`,
    `  - R-32 quater : REVUE.md dans le même dossier ${etatRevue}. Relire la page rendue (render_page.py, captures ouvertes) puis écrire la revue après la dernière retouche.`,
    `  - R-32 quinquies : section « Historique du document » ${etatHistorique}. Un livrable daté du 15/10/2026 ou après porte version, date, ce qui change, première ligne à son indice.`];
}

const OUTILS_PAGE_HTML = ["Write", "Edit", "MultiEdit", "Bash", "PowerShell"];

/**
 * TF-3230 — LE CÂBLAGE. Le pilot (`.claude/settings.json`) et le gabarit des produits (`gabarits/settings-produit.json`) jouent
 * page-html après Write, Edit, MultiEdit, Bash et PowerShell ; la fusion de l'ouverture (TF-1755, élargissement TF-2185) porte le
 * matcher élargi aux produits déjà ouverts sans toucher leurs hooks ni un matcher qui leur est propre. Rend la liste des défauts.
 */
export function defautsDeCablage(cheminGabarit, cheminReglagesPilot, dossierTemp) {
  const defauts = [];
  const lire = (f) => { const t = readFileSync(f, "utf8"); return JSON.parse(t.charCodeAt(0) === 0xFEFF ? t.slice(1) : t); }; // BOM éventuel, écrit en code et non en littéral
  const couverts = (j, motif) => new Set((j?.hooks?.PostToolUse || []).filter((g) => (g.hooks || []).some((h) => motif.test(String(h.command || ""))))
    .flatMap((g) => String(g.matcher || "").split("|")));
  const manquants = (ensemble) => OUTILS_PAGE_HTML.filter((o) => !ensemble.has(o));
  const MOTIF_PRODUIT = /factory\.mjs"?\s+page-html\b/;
  try {
    const m = manquants(couverts(lire(cheminReglagesPilot), /oracles[\\/]hook-page-html\.mjs/));
    if (m.length) defauts.push(`TF-3230 : le pilot ne joue pas page-html après ${m.join(", ")} (.claude/settings.json)`);
  } catch (e) { defauts.push(`TF-3230 : réglages du pilot illisibles : ${e.message}`); }
  try {
    const m = manquants(couverts(lire(cheminGabarit), MOTIF_PRODUIT));
    if (m.length) defauts.push(`TF-3230 : le gabarit des produits ne joue pas page-html après ${m.join(", ")} (gabarits/settings-produit.json)`);
  } catch (e) { defauts.push(`TF-3230 : gabarit des produits illisible : ${e.message}`); }
  const pageHtml = { type: "command", command: "node \"${CLAUDE_PROJECT_DIR}/forge/hooks/factory.mjs\" page-html", timeout: 90 };
  const mien = { type: "command", command: "node scripts/mon-hook.mjs", timeout: 5 };
  const joue = (nom, groupes) => {
    const f = join(dossierTemp, `fusion-${nom}.json`);
    writeFileSync(f, JSON.stringify({ hooks: { PostToolUse: groupes } }, null, 2), "utf8");
    fusionnerHooksDuGabarit(f, cheminGabarit);
    return JSON.parse(readFileSync(f, "utf8")).hooks.PostToolUse;
  };
  const porteur = (gs) => gs.find((g) => (g.hooks || []).some((h) => MOTIF_PRODUIT.test(h.command)));
  try {
    const ANCIEN = "Write|Edit|MultiEdit";
    const seul = porteur(joue("seul", [{ matcher: ANCIEN, hooks: [{ ...pageHtml }] }]));
    if (manquants(new Set(String(seul?.matcher || "").split("|"))).length) defauts.push(`TF-3230 : un produit qui porte page-html sur ${ANCIEN} seul n'est pas élargi à Bash et PowerShell par la fusion de l'ouverture (matcher ${seul?.matcher})`);
    const mele = joue("mele", [{ matcher: ANCIEN, hooks: [{ ...mien }, { ...pageHtml }] }]);
    const groupeMien = mele.find((g) => (g.hooks || []).some((h) => h.command === mien.command));
    if (groupeMien?.matcher !== ANCIEN || groupeMien.hooks.some((h) => MOTIF_PRODUIT.test(h.command)) || manquants(new Set(String(porteur(mele)?.matcher || "").split("|"))).length)
      defauts.push("TF-3230 : dans un groupe mêlé, la fusion déplace le hook du produit ou n'élargit pas page-html");
    const PROPRE = "Write|Edit|MultiEdit|Read";
    if (porteur(joue("propre", [{ matcher: PROPRE, hooks: [{ ...pageHtml }] }]))?.matcher !== PROPRE) defauts.push("TF-3230 : la fusion réécrit un matcher que le produit a fait sien");
  } catch (e) { defauts.push(`TF-3230 : la fusion de l'ouverture a échoué sur le gabarit : ${e.message}`); }
  return defauts;
}

/** Joue les contrôles de socle sur une page ; rend des lignes à imprimer. */
export function jouer(page, oracle = ORACLE_FILTRES) {
  const lignes = [];
  if (!existsSync(page)) return lignes;
  if (!existsSync(oracle)) {
    lignes.push(`[page-html] règles de socle NON jouées sur ${page} : ${oracle} absent de ce poste — installer les skills (bootstrap.mjs --pull)`);
    return lignes;
  }
  const r = spawnSync(process.execPath, [oracle, page], { encoding: "utf8", timeout: 60000 });
  let j = null;
  try { j = JSON.parse((r.stdout || "").slice((r.stdout || "").indexOf("{"))); } catch { /* illisible */ }
  if (!j) { lignes.push(`[page-html] oracle-filtres-tableau ILLISIBLE sur ${page} (exit ${r.status}) — ce n'est pas un constat sur la page`); return lignes; }
  const fails = (j.findings || []).filter((f) => f.statut === "FAIL");
  if (j.verdict === "PASS" || j.verdict === "SKIP" || j.verdict === "SANS_OBJET") {
    lignes.push(`[page-html] ${page} : filtres de tableau ${j.verdict} (${(j.findings || []).length} contrôle(s))`);
  } else {
    lignes.push(`[page-html] ${page} : filtres de tableau ${j.verdict} — ${fails.length} règle(s) de socle en défaut (L4 / G1-G6 de digit-ai-page-html) :`,
      ...fails.slice(0, 6).map((f) => `  - ${f.regle} : ${String(f.message || "").slice(0, 160)}`),
      "  Règle de socle : un tableau de données porte ses filtres de colonne (composant table-filters du skill) ou son exemption motivée — c'est ce que le brief doit citer (CLAUDE-PRODUIT « Règles de socle applicables »).");
  }
  return lignes;
}

/**
 * TF-1098 — un oracle documentaire joué en AVERTISSEMENT : son verdict et ses règles en défaut,
 * jamais un blocage. Un oracle absent du poste est DIT ; un verdict illisible n'est pas un constat.
 */
export function jouerAvertissement(page, { libelle, chemin }) {
  if (!existsSync(page)) return [];
  if (!existsSync(chemin)) return [`[page-html] ${libelle} NON jouée sur ${page} : ${chemin} absent de ce poste — installer les skills (bootstrap.mjs --pull)`];
  const r = spawnSync(process.execPath, [chemin, page], { encoding: "utf8", timeout: 60000 });
  let j = null;
  try { j = JSON.parse((r.stdout || "").slice((r.stdout || "").indexOf("{"))); } catch { /* illisible */ }
  if (!j) return [`[page-html] ${libelle} ILLISIBLE sur ${page} (exit ${r.status}) — ce n'est pas un constat sur la page`];
  const fails = (j.findings || []).filter((f) => f.statut === "FAIL");
  if (!fails.length) return [`[page-html] ${page} : ${libelle} ${j.verdict}`];
  return [`[page-html] ${page} : ${libelle} ${j.verdict} — AVERTISSEMENT, non bloquant (TF-1098) : ${fails.length} règle(s) en défaut`,
    ...fails.slice(0, 4).map((f) => `  - ${f.regle} : ${String(f.message || "").slice(0, 160)}`)];
}

function selfTest(cible = fileURLToPath(import.meta.url)) {
  const dir = mkdtempSync(join(tmpdir(), "hook-page-html-"));
  const casse = [];
  // Un faux oracle : FAIL sur une page qui porte « sans-filtres », PASS sinon.
  const faux = join(dir, "oracle.mjs");
  writeFileSync(faux, `import { readFileSync } from "node:fs";
const t = readFileSync(process.argv[2], "utf8");
const fail = t.includes("sans-filtres");
console.log(JSON.stringify({ verdict: fail ? "FAIL" : "PASS", findings: fail ? [{ regle: "G1", statut: "FAIL", message: "tableau sans marquage de filtres" }] : [{ regle: "G1", statut: "PASS" }] }));
process.exit(fail ? 1 : 0);
`, "utf8");
  const rouge = join(dir, "rouge.html"); writeFileSync(rouge, "<table class='sans-filtres'></table>", "utf8");
  const verte = join(dir, "verte.html"); writeFileSync(verte, "<table data-filtres='oui'></table>", "utf8");
  const r = jouer(rouge, faux), v = jouer(verte, faux);
  if (!r.some((l) => /FAIL/.test(l) && /G1/.test(r.join(" ")))) casse.push("une page en défaut n'est pas signalée avec sa règle");
  if (!v.some((l) => /PASS/.test(l))) casse.push("une page conforme n'est pas déclarée PASS");
  if (jouer(join(dir, "absente.html"), faux).length) casse.push("un fichier absent produit une sortie");
  if (!jouer(rouge, join(dir, "nulle-part.mjs")).some((l) => /NON jouées/.test(l))) casse.push("un oracle absent du poste est tu au lieu d'être dit");
  if (fichierVise(JSON.stringify({ tool_input: { file_path: "c:/x/page.html" } })) !== "c:/x/page.html") casse.push("le fichier .html du hook n'est pas reconnu");
  if (fichierVise(JSON.stringify({ tool_input: { file_path: "c:/x/notes.md" } })) !== null) casse.push("un fichier non-HTML est pris pour une page");
  if (fichierVise("{pas du json") !== null) casse.push("une entrée illisible n'est pas ignorée");
  // TF-1098 : un oracle documentaire en défaut AVERTIT (règle nommée) ; conforme, il le dit ; absent, il le dit.
  const fauxDoc = join(dir, "doc.mjs");
  writeFileSync(fauxDoc, `import { readFileSync } from "node:fs";
const t = readFileSync(process.argv[2], "utf8");
const fail = t.includes("sans-intention");
console.log(JSON.stringify({ verdict: fail ? "FAIL" : "PASS", findings: fail ? [{ regle: "T1", statut: "FAIL", message: "la page ne dit pas ce qu'elle permet de décider" }] : [{ regle: "T1", statut: "PASS" }] }));
process.exit(fail ? 1 : 0);
`, "utf8");
  const docRouge = join(dir, "doc-rouge.html"); writeFileSync(docRouge, "<main class='sans-intention'></main>", "utf8");
  const dr = jouerAvertissement(docRouge, { libelle: "lecture par un tiers (T1-T3)", chemin: fauxDoc });
  if (!dr.some((l) => /AVERTISSEMENT/.test(l)) || !dr.some((l) => /T1/.test(l))) casse.push("un oracle documentaire en défaut n'avertit pas avec sa règle (TF-1098)");
  if (!jouerAvertissement(verte, { libelle: "lecture par un tiers (T1-T3)", chemin: fauxDoc }).some((l) => /PASS/.test(l))) casse.push("une page conforme à l'oracle documentaire n'est pas dite PASS");
  if (!jouerAvertissement(verte, { libelle: "conception", chemin: join(dir, "nulle-part.mjs") }).some((l) => /NON jouée/.test(l))) casse.push("un oracle documentaire absent est tu au lieu d'être dit");
  if (ORACLES_DOCUMENTAIRES.length !== 2) casse.push("les deux oracles documentaires ne sont plus déclarés");
  // TF-1874 (19/10/2026) : la famille du livrable (G8) se joue à l'écriture d'une PAGE comme à celle d'un
  // `.md` (hook-ecriture). Trois sens, jugés par le hook LANCÉ pour de bon sur une page jetable : hors
  // `output\` la question ne se pose pas ; un type du catalogue résout sa famille ; un type absent est NOMMÉ.
  const lancerHook = (page) => spawnSync(process.execPath, [cible, "--fichier", page],
    { encoding: "utf8", timeout: 120000 }).stdout || "";
  const pageHorsLivrable = join(dir, "note.html"); writeFileSync(pageHorsLivrable, "<p>x</p>", "utf8");
  if (/\[famille\]/.test(lancerHook(pageHorsLivrable))) casse.push("la famille est demandée à une page qui n'est pas un livrable (hors `output\\`)");
  mkdirSync(join(dir, "output", "04-plans"), { recursive: true });
  const pageCouverte = join(dir, "output", "04-plans", "Digit-AI - Synthese Mandat - Campagne close - 20260916a.html");
  const pageNue = join(dir, "output", "04-plans", "Digit-AI - Note Migration - Chemins renommes - 20260916a.html");
  writeFileSync(pageCouverte, "<p>x</p>", "utf8"); writeFileSync(pageNue, "<p>x</p>", "utf8");
  if (!/\[famille\][^\n]*famille « restitution »/.test(lancerHook(pageCouverte))) casse.push("une page « Synthese … » ne résout pas sa famille à l'écriture (TF-1874)");
  if (!/\[famille\][^\n]*G8 — aucune famille/.test(lancerHook(pageNue))) casse.push("une page d'un type ABSENT du catalogue n'est pas nommée à l'écriture : la classe gabarit-famille-manquante récidive par ce silence (TF-1874)");
  // TF-1907 (21/10/2026) : la fiche de conception amont (D8) se demande aussi à l'écriture d'une PAGE — le rapport
  // du 18/10 était un HTML. Trois sens sur le hook LANCÉ pour de bon, dans un projet jetable : une page d'une famille
  // qui engage D8 (« Kit partenaire ») sans fiche est SIGNALÉE ; la même avec une exemption motivée se tait ; une
  // page d'une famille qui n'engage pas D8 (« Synthese … ») se tait aussi.
  const projetD8 = join(dir, "projet-d8"); mkdirSync(join(projetD8, "output"), { recursive: true });
  const lancerProjet = (page) => spawnSync(process.execPath, [cible, "--fichier", page],
    { encoding: "utf8", timeout: 120000, cwd: projetD8 }).stdout || "";
  const pageKit = join(projetD8, "output", "Digit-AI - Kit partenaire - Revendeurs - 20261021a.html");
  writeFileSync(pageKit, "<!doctype html><html><body><h1>Kit</h1></body></html>", "utf8");
  if (!/\[fiche\][^\n]*D8/.test(lancerProjet(pageKit))) casse.push("une page d'une famille qui engage D8, écrite sans fiche, n'est pas signalée à l'écriture (TF-1907)");
  writeFileSync(pageKit, "<!doctype html><html><head><meta name=\"fiche-de-conception\" content=\"exemption — page interne sans lecteur externe\"></head><body><h1>Kit</h1></body></html>", "utf8");
  if (/\[fiche\]/.test(lancerProjet(pageKit))) casse.push("une page à exemption motivée (meta fiche-de-conception) est encore signalée (TF-1907)");
  const pageSynth = join(projetD8, "output", "Digit-AI - Synthese Mandat - Campagne close - 20261021a.html");
  writeFileSync(pageSynth, "<p>x</p>", "utf8");
  if (/\[fiche\]/.test(lancerProjet(pageSynth))) casse.push("une page d'une famille qui n'engage pas D8 est signalée : la donnée du catalogue décide (TF-1907)");
  // TF-1968 (29/10/2026) : le plancher d'écriture se joue sur le TEXTE d'une page, à son écriture. Avant, une page de
  // 807 phrases dont 15 de plus de 35 mots n'avait aucun juge, le hook d'écriture écartant tout fichier qui n'est pas un
  // `.md`. Trois sens, jugés par le hook LANCÉ pour de bon : ROUGE sept phrases de 40 mots d'affilée (style FAIL, EC-2) ;
  // VERT les mêmes mots en phrases de 10 mots (style PASS) ; SILENCE sous `old\` (l'historique n'est pas réécrit).
  // Des mots tous différents, en lettres seules : trois phrases qui ouvrent sur le même mot avertiraient (EC-5) et brouilleraient le vert.
  const motDe = (i) => "t" + i.toString(26).replace(/[0-9a-p]/g, (c) => "abcdefghijklmnopqrstuvwxyz"[parseInt(c, 26)]);
  const motsDe = (n, depart) => Array.from({ length: n }, (_, i) => motDe(depart + i)).join(" ") + ".";
  const pageDeTexte = (paragraphes) => `<!doctype html><html lang="fr"><head><title>Rapport</title></head><body><h1>Rapport</h1>${paragraphes}</body></html>`;
  const pageLongue = join(dir, "page-phrases-longues.html");
  writeFileSync(pageLongue, pageDeTexte(Array.from({ length: 7 }, (_, k) => `<p>${motsDe(40, k * 40)}</p>`).join("\n")), "utf8");
  const pageCourte = join(dir, "page-phrases-courtes.html");
  // 30/11/2026 : 7 paragraphes de 4 phrases, plus un seul de 28 — EC-20 (D-230 (b)) avertit au-delà de 6 phrases par paragraphe.
  writeFileSync(pageCourte, pageDeTexte(Array.from({ length: 7 }, (_, p) => `<p>${Array.from({ length: 4 }, (_, k) => motsDe(10, (p * 4 + k) * 10)).join(" ")}</p>`).join("\n")), "utf8");
  mkdirSync(join(dir, "old"), { recursive: true });
  const pageAncienne = join(dir, "old", "page-phrases-longues.html");
  writeFileSync(pageAncienne, readFileSync(pageLongue, "utf8"), "utf8");
  if (!/\[ecriture\][^\n]*style FAIL/.test(lancerHook(pageLongue)) || !/\[ecriture\][^\n]*EC-2/.test(lancerHook(pageLongue)))
    casse.push("TF-1968 : sept phrases de 40 mots d'affilée dans une PAGE ne sont pas signalées à son écriture (style FAIL, EC-2)");
  // Le remède se juge à ce qu'il doit faire taire (style FAIL, EC-2, EC-20), pas à la seule ligne « style PASS » : une alerte
  // datée sans rapport avec la page (EC-13, revue du référentiel des tics en retard) remplace cette ligne et rendait le cas rouge
  // à date fixe (constaté le 30/11/2026, rouge depuis le 16/11 sur toute version).
  const sortieCourte = lancerHook(pageCourte);
  if (!/\[ecriture\]/.test(sortieCourte) || /style FAIL|EC-2\b|EC-20\b/.test(sortieCourte))
    casse.push("TF-1968 : les MÊMES mots coupés en phrases de 10 mots, 4 par paragraphe, restent accusés (style FAIL, EC-2 ou EC-20) — le remède échoue : " + sortieCourte.split("\n").filter((l) => l.includes("[ecriture]")).join(" | ").slice(0, 300));
  if (/\[ecriture\]/.test(lancerHook(pageAncienne)))
    casse.push("TF-1968 : une page sous old\\ est jugée — l'historique ne se réécrit pas");
  // TF-3230 (15/12/2026) : une page d'`output\` retouchée par un script reçoit le rappel après Bash ET PowerShell. Le hook est
  // LANCÉ pour de bon, dans un projet jetable (CLAUDE_PROJECT_DIR), le dossier temporaire du mémo de session jetable lui aussi.
  // ROUGE : page changée → rappel R-32, R-32 quater, R-32 quinquies (Bash, PowerShell, retouche après un premier appel, état
  // mesuré, plafond) ; VERT : aucune page changée, ou page sous `old\`, ou fichier non HTML, ou page déjà jugée par une écriture → silence.
  const projetShell = join(dir, "projet-shell"); mkdirSync(join(projetShell, "output", "old"), { recursive: true });
  mkdirSync(join(projetShell, "forge", "oracles"), { recursive: true });
  const memoShell = join(dir, "memo-shell"); mkdirSync(memoShell, { recursive: true });
  const lancerShellBrut = (outil, session, entree = {}) => spawnSync(process.execPath, [cible], {
    encoding: "utf8", timeout: 120000, cwd: projetShell,
    input: JSON.stringify({ tool_name: outil, tool_input: { command: "python retouche.py" }, session_id: session, cwd: projetShell, ...entree }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: projetShell, TEMP: memoShell, TMP: memoShell, TMPDIR: memoShell } }).stdout || "";
  // Le rappel d'un outil shell est le `additionalContext` d'un PostToolUse ; vide quand le hook se tait.
  const lancerShell = (outil, session, entree = {}) => { try { return JSON.parse(lancerShellBrut(outil, session, entree)).hookSpecificOutput.additionalContext || ""; } catch { return ""; } };
  const dater = (f, deltaMs) => { const t = new Date(Date.now() + deltaMs); utimesSync(f, t, t); };
  const HEURE = 3600000, PAGE_VIDE = "<!doctype html><html lang=\"fr\"><head><title>Fiche</title></head><body><h1>Fiche</h1><p>Texte court.</p></body></html>";
  const pageShell = join(projetShell, "output", "Fiche test - Retouche - 20261215a.html");
  writeFileSync(pageShell, PAGE_VIDE, "utf8");
  const apresBash = lancerShell("Bash", "tf3230-a");
  if (!/R-32 :/.test(apresBash) || !/R-32 quater/.test(apresBash) || !/R-32 quinquies/.test(apresBash) || !/Fiche test - Retouche - 20261215a\.html a changé par un script/.test(apresBash))
    casse.push("TF-3230 : une page d'output\\ changée avant un appel Bash ne reçoit pas le rappel de R-32, R-32 quater et R-32 quinquies : " + apresBash.slice(0, 200));
  if (!/journal d'oracles[^\n]*ABSENT/.test(apresBash) || !/REVUE\.md[^\n]*ABSENTE/.test(apresBash) || !/Historique du document[^\n]*ABSENTE/.test(apresBash))
    casse.push("TF-3230 : le rappel ne dit pas l'état mesuré d'une page sans journal, sans REVUE.md ni historique : " + apresBash.slice(0, 200));
  if (lancerShell("Bash", "tf3230-a").trim() !== "") casse.push("TF-3230 : un second Bash de la même session, sans nouvelle retouche, rappelle encore la page (mémo de session)");
  dater(pageShell, 3000);
  if (!/R-32 quater/.test(lancerShell("Bash", "tf3230-a"))) casse.push("TF-3230 : une page retouchée après un premier appel du hook n'est pas rappelée");
  dater(pageShell, -HEURE);
  if (lancerShell("Bash", "tf3230-b").trim() !== "") casse.push("TF-3230 : un Bash sans aucune page d'output\\ changée émet quelque chose");
  dater(pageShell, 0);
  let sortiePs = null; try { sortiePs = JSON.parse(lancerShellBrut("PowerShell", "tf3230-c")).hookSpecificOutput; } catch { /* pas du JSON */ }
  if (sortiePs?.hookEventName !== "PostToolUse" || !/R-32 quinquies/.test(sortiePs?.additionalContext || ""))
    casse.push("TF-3230 : une page changée avant un appel PowerShell ne reçoit pas le rappel en `additionalContext` d'un PostToolUse");
  dater(pageShell, -HEURE);
  writeFileSync(join(projetShell, "output", "old", "Fiche ancienne - 20261215a.html"), PAGE_VIDE, "utf8");
  writeFileSync(join(projetShell, "output", "notes.md"), "notes", "utf8");
  if (lancerShell("Bash", "tf3230-d").trim() !== "") casse.push("TF-3230 : une page sous old\\ ou un fichier non HTML déclenche le rappel");
  dater(pageShell, 0);
  spawnSync(process.execPath, [cible], { encoding: "utf8", timeout: 120000, cwd: projetShell,
    input: JSON.stringify({ tool_name: "Edit", tool_input: { file_path: pageShell }, session_id: "tf3230-e" }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: projetShell, TEMP: memoShell, TMP: memoShell, TMPDIR: memoShell } });
  if (lancerShell("Bash", "tf3230-e").trim() !== "") casse.push("TF-3230 : la page qu'une écriture Write/Edit vient de juger est rejugée par le Bash qui suit (duplicata)");
  dater(pageShell, -HEURE);
  const pageComplete = join(projetShell, "output", "Fiche test - Complete - 20261215a.html");
  writeFileSync(pageComplete, PAGE_VIDE.replace("</body>", "<h2>Historique du document</h2><p>20261215a — création</p></body>"), "utf8");
  const journalComplet = join(projetShell, "forge", "oracles", "Fiche test - Complete - 20261215a.json");
  writeFileSync(journalComplet, "{}", "utf8"); dater(journalComplet, 2000);
  writeFileSync(join(projetShell, "output", "REVUE.md"), "Revue du 15/12 : aucun constat.", "utf8"); dater(join(projetShell, "output", "REVUE.md"), 2000);
  const sortieComplete = lancerShell("Bash", "tf3230-f");
  if (!/journal d'oracles[^\n]*présent, postérieur/.test(sortieComplete) || !/REVUE\.md[^\n]*présente, postérieure/.test(sortieComplete) || !/Historique du document[^\n]*présente, première ligne/.test(sortieComplete))
    casse.push("TF-3230 : une page à journal, revue et historique à jour est dite en défaut par le rappel : " + sortieComplete.split("\n").filter((l) => /R-32/.test(l)).join(" | ").slice(0, 300));
  dater(pageComplete, -HEURE);
  for (let k = 1; k <= 5; k++) writeFileSync(join(projetShell, "output", `Fiche plafond ${k} - 20261215a.html`), PAGE_VIDE, "utf8");
  const sortiePlafond = lancerShell("Bash", "tf3230-g");
  if ((sortiePlafond.match(/a changé par un script/g) || []).length !== 4 || !/1 autre\(s\) page\(s\)[^\n]*NON jugée\(s\)/.test(sortiePlafond))
    casse.push("TF-3230 : cinq pages changées ne donnent pas quatre pages jugées et une page nommée non jugée (plafond) : " + sortiePlafond.split("\n").filter((l) => /a changé|NON jugée/.test(l)).join(" | ").slice(0, 300));
  // TF-3238 (15/12/2026) : la sortie d'une écriture Write ou Edit atteint le modèle. Mesuré sur les transcripts du pilot : 12 sorties de ce
  // hook après un Write ou un Edit de page, enregistrées comme `hook_success` sans `hook_additional_context` associé, et aucune dans les
  // 9 081 requêtes envoyées au modèle ; `hook-suivi-agents`, qui passe par `additionalContext`, y figure 636 fois. Appelé par le harnais
  // (JSON sur l'entrée standard), le hook rend donc le JSON d'un PostToolUse, contenu inchangé ; appelé à la main (`--fichier`), il garde le texte nu.
  const lancerEcriture = spawnSync(process.execPath, [cible], { encoding: "utf8", timeout: 120000, cwd: projetShell,
    input: JSON.stringify({ tool_name: "Write", tool_input: { file_path: pageHorsLivrable }, session_id: "tf3238-a" }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: projetShell, TEMP: memoShell, TMP: memoShell, TMPDIR: memoShell } });
  let sortieEcriture = null; try { sortieEcriture = JSON.parse(lancerEcriture.stdout).hookSpecificOutput; } catch { /* pas du JSON */ }
  const texteNu = lancerHook(pageHorsLivrable);
  if (sortieEcriture?.hookEventName !== "PostToolUse" || !/\[page-html\]/.test(sortieEcriture?.additionalContext || ""))
    casse.push("TF-3238 : après un Write de page, le constat n'est pas rendu en `additionalContext` d'un PostToolUse — un stdout nu n'atteint pas le modèle : " + String(lancerEcriture.stdout).slice(0, 160));
  else if (sortieEcriture.additionalContext.trim() !== texteNu.trim())
    casse.push("TF-3238 : le contenu rendu en additionalContext diffère du texte nu de la ligne de commande — le passage en JSON ne doit pas changer le contenu");
  if (!/\[page-html\]/.test(texteNu) || /^\s*\{/.test(texteNu)) casse.push("TF-3238 : en ligne de commande (--fichier), la sortie n'est plus le texte nu lisible par un humain : " + texteNu.slice(0, 160));
  // TF-3230 : le câblage du pilot et du gabarit des produits, et la fusion qui l'apporte aux produits déjà ouverts (5 contrôles).
  casse.push(...defautsDeCablage(join(ICI, "..", "gabarits", "settings-produit.json"), join(ICI, "..", ".claude", "settings.json"), dir));
  rmSync(dir, { recursive: true, force: true });
  console.log(casse.length ? `Self-test hook-page-html : ${casse.length} DÉFAUT(S)\n - ${casse.join("\n - ")}`
    : "Self-test hook-page-html : 34/34 PASS — 2 cas TF-3238 (appelé par le harnais après un Write, le hook rend le constat en additionalContext d'un PostToolUse, contenu identique au texte nu que la ligne de commande --fichier garde) PASS — 5 cas de câblage TF-3230 (pilot et gabarit des produits jouent page-html après Bash et PowerShell ; la fusion de l'ouverture élargit un produit à Write|Edit|MultiEdit seul, en groupe seul ou mêlé, sans toucher un matcher propre) PASS — 10 cas TF-3230 (page d'output retouchée par Bash ou PowerShell : rappel R-32, R-32 quater, R-32 quinquies avec l'état mesuré, retouche après un premier appel rappelée, plafond de 4 pages, silence sans page changée, sous old\\ ou hors HTML, silence après une écriture Write/Edit qui a jugé la page, état à jour dit conforme) PASS — 17 cas d'avant : 14 cas d'avant + D8 (TF-1907, page sans fiche signalée, exemption motivée en meta silencieuse, famille sans D8 silencieuse) PASS — les 14 d'avant : (cas rouge : page en défaut signalée avec sa règle ; page conforme PASS ; fichier absent silencieux ; oracle absent DIT ; entrée .html reconnue ; .md ignoré ; JSON illisible ignoré ; oracle documentaire en défaut AVERTIT avec sa règle ; conforme dit PASS ; absent DIT ; deux oracles documentaires déclarés ; G8 dans ses TROIS sens sur une page lancée pour de bon — pas de famille demandée hors `output\\`, famille résolue sur une « Synthese … », type absent du catalogue NOMMÉ à l'écriture, TF-1874)");
  return casse.length ? 1 : 0;
}

const lanceEnDirect = process.argv[1] && fileURLToPath(import.meta.url).toLowerCase().replaceAll("\\", "/") === process.argv[1].toLowerCase().replaceAll("\\", "/");
if (lanceEnDirect) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) {
    const c = args.indexOf("--cible");
    process.exit(c >= 0 && args[c + 1] ? selfTest(resolve(args[c + 1])) : selfTest());
  }
  let page = null, stdin = "";
  const i = args.indexOf("--fichier");
  if (i >= 0) page = args[i + 1];
  else { try { stdin = readFileSync(0, "utf8"); } catch { /* pas de stdin */ } page = fichierVise(stdin); }
  // TF-1874 : la famille du livrable (G8), jouée comme `hook-ecriture.mjs` la joue pour un `.md`.
  // TF-1968 : le plancher d'écriture se joue aussi sur le TEXTE d'une page (`oracle-ecriture` lit un `.html` par son texte
  // visible) ; il n'était joué que sur les `.md`, et une page de 807 phrases dont 15 de plus de 35 mots n'avait aucun juge.
  const jouerPage = (p) => [...jouer(resolve(p)), ...ORACLES_DOCUMENTAIRES.flatMap((o) => jouerAvertissement(resolve(p), o)),
    ...(ECRITURE_IGNORES.some((re) => re.test(p)) ? [] : jouerEcriture(resolve(p))),
    ...jouerFamille(resolve(p)), ...jouerFiche(resolve(p))];
  if (!page) {
    // TF-3230 : ni Write ni Edit, mais Bash ou PowerShell — une page d'`output\` retouchée par un script reçoit le même sort.
    const shell = appelShell(stdin);
    if (!shell) process.exit(0);
    const debut = Date.now();
    const racine = resolve(process.env.CLAUDE_PROJECT_DIR || shell.cwd || process.cwd());
    const depuis = dernierAppel(shell.session_id) ?? debut - FENETRE_PREMIER_APPEL_MS;
    noterAppel(shell.session_id, debut);
    const dossierOutput = join(racine, "output");
    const pages = existsSync(dossierOutput) ? pagesModifieesDepuis(dossierOutput, depuis) : [];
    if (!pages.length) process.exit(0);
    const lignes = pages.slice(0, PAGES_JUGEES_PAR_APPEL).flatMap((p) => [...rappelRemise(p, racine), ...jouerPage(p)]);
    if (pages.length > PAGES_JUGEES_PAR_APPEL) {
      lignes.push(`[page-html] ${pages.length - PAGES_JUGEES_PAR_APPEL} autre(s) page(s) d'output\\ changée(s) par ce script, NON jugée(s) ici (plafond de ${PAGES_JUGEES_PAR_APPEL} par appel, TF-3230) : ` +
        `${pages.slice(PAGES_JUGEES_PAR_APPEL).map((p) => relative(racine, p).replaceAll("\\", "/")).join(" ; ")} — R-32, R-32 quater et R-32 quinquies valent pour elles aussi.`);
    }
    // Après un outil shell, comme `fichiers-env` et `controles-produit` sur les mêmes outils : le rappel entre au contexte de la session
    // par `additionalContext` ; un stdout nu d'un PostToolUse qui sort en 0 n'est montré qu'en mode détaillé.
    console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: lignes.join("\n") } }));
    process.exit(0);
  }
  // TF-3230 : cette écriture date l'appel — le Bash qui la suit ne rejuge pas la page que ce hook vient de juger.
  try { noterAppel(JSON.parse(stdin || "{}")?.session_id); } catch { /* pas d'entrée de hook (--fichier) */ }
  const lignes = jouerPage(page);
  // TF-3238 : appelé par le harnais (entrée standard), le constat entre au contexte par `additionalContext` ; un stdout nu d'un PostToolUse
  // qui sort en 0 n'atteint pas le modèle. Appelé à la main (`--fichier`), le texte nu reste lisible par un humain.
  if (lignes.length) console.log(i >= 0 ? lignes.join("\n") : JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: lignes.join("\n") } }));
  process.exit(0);
}
