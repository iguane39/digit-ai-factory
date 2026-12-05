#!/usr/bin/env node
/**
 * pre-commit-index.test.mjs — l'index enregistré nomme la synthèse qu'il accompagne, et l'arbre est
 * propre juste après l'enregistrement (TF-1325, D-20 (a) du 26/09/2026).
 *
 * Dépôt git réel en dossier temporaire, scénario mesuré les 23 et 24/09 : une synthèse est ÉCRITE,
 * le hook d'écriture régénère aussitôt les index (la synthèse n'est pas encore suivie, ils ne la
 * nomment pas), puis la synthèse seule est indexée et enregistrée.
 * Rouge — sans la garde : l'index enregistré ignore la synthèse, et la régénération suivante laisse
 * un diff local (ce qui bloque le `pull --ff-only` d'ouverture de l'autre poste).
 * Vert — même scénario, hook pre-commit qui appelle la garde : l'index enregistré nomme la synthèse,
 * et régénérer après l'enregistrement ne change plus rien.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ICI = dirname(fileURLToPath(import.meta.url));
const GARDE = join(ICI, "pre-commit-index.mjs").split("\\").join("/");
// Banc isolé (TF-0957) : le générateur d'index pseudonymise ce qu'il écrit, il touche donc la chaîne ;
// il lit des tables JETABLES, héritées par chaque sous-processus, jamais le référentiel réel.
const _iso = mkdtempSync(join(tmpdir(), "index-precommit-tables-"));
writeFileSync(join(_iso, "_noms-interdits.json"), JSON.stringify({ noms: ["Zorglub"], identifiants: [], sigles: [], pseudonymes: { Zorglub: "Client-A" } }), "utf8");
writeFileSync(join(_iso, "_produits-pseudonymes.json"), JSON.stringify({ produits: {} }), "utf8");
process.env.FORGE_NOMS_INTERDITS = join(_iso, "_noms-interdits.json");
process.env.FORGE_PRODUITS_PSEUDO = join(_iso, "_produits-pseudonymes.json");
let pass = 0, fail = 0;
const check = (nom, fn) => {
  try { fn(); console.log(`  [PASS] ${nom}`); pass++; }
  catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; }
};

const SYNTHESE = "output/04-plans/Marque - Synthese Mandat - Recette de l index - 20260926a.md";
// La régénération du hook d'écriture, dans son ordre (`.claude\settings.json`, PostToolUse) :
// les README d'abord, l'index des livrables ensuite.
const regenerer = (D) => {
  spawnSync(process.execPath, [join(ICI, "readme-dossiers.mjs"), "--base", D, "--silencieux"], { cwd: D, encoding: "utf8" });
  spawnSync(process.execPath, [join(ICI, "generer-lisezmoi-output.mjs"), join(D, "output"), "--silencieux"], { cwd: D, encoding: "utf8" });
};
const depot = (avecGarde) => {
  const D = mkdtempSync(join(tmpdir(), "index-precommit-"));
  const g = (...a) => spawnSync("git", ["-C", D, "-c", "user.name=recette", "-c", "user.email=recette@exemple.invalid", "-c", "core.quotepath=false", ...a], { encoding: "utf8" });
  g("init", "-q", "-b", "main");
  g("config", "core.autocrlf", "false");
  mkdirSync(join(D, "input"), { recursive: true });
  mkdirSync(join(D, "output", "04-plans"), { recursive: true });
  writeFileSync(join(D, "input", "note.md"), "# Note d'entrée\n", "utf8");
  writeFileSync(join(D, "output", "04-plans", "Marque - Plan initial - 20260925a.md"), "# Plan initial\n", "utf8");
  regenerer(D);
  g("add", "."); g("commit", "-q", "-m", "etat initial");
  if (avecGarde) {
    // `mode` 0o755 : sous Linux, git n'exécute qu'un crochet exécutable (Windows l'ignore). Sans lui,
    // la recette hébergée sautait le crochet en silence et rendait FAIL (02/10/2026, TF-1018).
    writeFileSync(join(D, ".git", "hooks", "pre-commit"), `#!/bin/sh\nnode "${GARDE}" --depot "$(git rev-parse --show-toplevel)" || exit $?\n`, { encoding: "utf8", mode: 0o755 });
  }
  // Le scénario : écriture, régénération immédiate par le hook d'écriture, indexage de la seule
  // synthèse, enregistrement.
  writeFileSync(join(D, SYNTHESE), "# Marque — Synthèse de mandat — Recette de l'index\n\nContenu.\n", "utf8");
  regenerer(D);
  g("add", "--", SYNTHESE);
  const c = g("commit", "-q", "-m", "synthese du tour");
  return { D, g, commit: c };
};

check("rouge — sans la garde : l'index enregistré ignore la synthèse, et l'arbre est sale après régénération", () => {
  const { D, g } = depot(false);
  const enregistre = g("show", "HEAD:output/04-plans/README.md").stdout;
  regenerer(D);
  const sale = g("status", "--porcelain").stdout.trim();
  rmSync(D, { recursive: true, force: true });
  if (/Recette de l index/.test(enregistre)) throw new Error("le scénario ne reproduit pas le défaut : l'index nomme déjà la synthèse");
  if (!sale) throw new Error("le scénario ne reproduit pas le défaut : l'arbre est propre");
});
check("vert — avec la garde au pre-commit : l'index enregistré nomme la synthèse, et l'arbre reste propre", () => {
  const { D, g, commit } = depot(true);
  if (commit.status !== 0) throw new Error(`enregistrement refusé : ${commit.stderr}`);
  const enregistre = g("show", "HEAD:output/04-plans/README.md").stdout;
  const lisezmoi = g("show", "HEAD:output/LISEZMOI.md");
  regenerer(D);
  const sale = g("status", "--porcelain").stdout.trim();
  rmSync(D, { recursive: true, force: true });
  if (!/Recette de l index/.test(enregistre)) throw new Error("l'index enregistré ne nomme pas la synthèse");
  if (lisezmoi.status !== 0 || !/Recette de l index/.test(lisezmoi.stdout)) throw new Error("output/LISEZMOI.md enregistré ne nomme pas la synthèse");
  if (sale) throw new Error(`arbre sale après régénération : ${sale}`);
});

// ---- TF-2932 (30/11/2026) : le sceau d'un livrable déjà enregistré, posé après son enregistrement, voyage avec le prochain enregistrement d'output\.
// Scénario mesuré (34 sceaux sur 40 le 05/12/2026) : le livrable est enregistré pendant le tour, le hook de fin de tour pose ensuite `<livrable>.jugement.json`, la session
// enregistre plus tard un autre livrable en nommant ses seuls chemins (`commit --only`). Rouge — sans la garde : le sceau reste non suivi. Vert — avec elle : il entre au commit.
const PLAN_A = "output/04-plans/Marque - Synthese Mandat - Plan A - 20261201a.md";
const PLAN_B = "output/04-plans/Marque - Synthese Mandat - Plan B - 20261201b.md";
const SCEAU_A = `${PLAN_A}.jugement.json`;
const sceau = (D, livrable, contenu = null) => writeFileSync(join(D, `${livrable}.jugement.json`), contenu ?? JSON.stringify({ format: "pilot/jugement@1", fichier: livrable.split("/").pop(), empreinte: "a".repeat(64), methode: "sha256/lf" }) + "\n", "utf8");
const scenarioSceaux = (avecGarde, preparer = () => {}, partiel = false) => {
  const D = mkdtempSync(join(tmpdir(), "index-precommit-sceaux-"));
  const g = (...a) => spawnSync("git", ["-C", D, "-c", "user.name=recette", "-c", "user.email=recette@exemple.invalid", "-c", "core.quotepath=false", ...a], { encoding: "utf8" });
  g("init", "-q", "-b", "main"); g("config", "core.autocrlf", "false");
  mkdirSync(join(D, "output", "04-plans"), { recursive: true });
  writeFileSync(join(D, PLAN_A), "# Plan A\n", "utf8");
  regenerer(D);
  g("add", "."); g("commit", "-q", "-m", "plan A enregistré pendant le tour");
  if (avecGarde) writeFileSync(join(D, ".git", "hooks", "pre-commit"), `#!/bin/sh\nnode "${GARDE}" --depot "$(git rev-parse --show-toplevel)" || exit $?\n`, { encoding: "utf8", mode: 0o755 });
  sceau(D, PLAN_A);                       // posé APRÈS l'enregistrement du livrable, par le hook de fin de tour
  preparer(D);
  writeFileSync(join(D, PLAN_B), "# Plan B\n", "utf8");
  regenerer(D);
  g("add", "--", PLAN_B);
  const c = partiel ? g("commit", "-q", "--only", "-m", "plan B, chemins nommés", "--", PLAN_B) : g("commit", "-q", "-m", "plan B, index réel");
  return { D, g, c, suivis: g("ls-files").stdout.split(/\r?\n/), statut: g("status", "--porcelain").stdout };
};
check("TF-2932 rouge — sans la garde, le sceau posé après l'enregistrement de son livrable reste NON SUIVI après un enregistrement qui nomme d'autres chemins", () => {
  const { D, suivis, c } = scenarioSceaux(false, () => {}, true);
  rmSync(D, { recursive: true, force: true });
  if (c.status !== 0) throw new Error(`enregistrement refusé : ${c.stderr}`);
  if (suivis.includes(SCEAU_A)) throw new Error("le scénario ne reproduit pas le défaut : le sceau est déjà suivi");
});
check("TF-2932 vert — avec la garde, un enregistrement sur l'index réel qui touche output\\ emporte le sceau lisible dont le livrable est déjà enregistré, et le dit", () => {
  const { D, suivis, c, statut } = scenarioSceaux(true);
  rmSync(D, { recursive: true, force: true });
  if (c.status !== 0) throw new Error(`enregistrement refusé : ${c.stderr}`);
  if (!suivis.includes(SCEAU_A)) throw new Error("le sceau du livrable enregistré n'est pas entré au commit");
  if (!/TF-2932/.test(c.stderr)) throw new Error(`la garde ne dit pas ce qu'elle emporte : ${c.stderr}`);
  if (/jugement\.json/.test(statut)) throw new Error(`le sceau reste en diff après l'enregistrement : ${statut}`);
});
check("TF-2932 borne — un sceau ILLISIBLE n'est pas emporté (il est nommé), et le sceau d'un livrable NON enregistré attend son livrable", () => {
  const { D, suivis, c } = scenarioSceaux(true, (R) => {
    sceau(R, "output/04-plans/Marque - Synthese Mandat - Plan Z - 20261201z.md", "{ pas du json");   // livrable absent du dépôt : attend
    writeFileSync(join(R, "output", "04-plans", "Marque - Plan Y - 20261130a.md"), "# Plan Y\n", "utf8");
    spawnSync("git", ["-C", R, "-c", "user.name=recette", "-c", "user.email=recette@exemple.invalid", "add", "--", "output/04-plans/Marque - Plan Y - 20261130a.md"], { encoding: "utf8" });
    // Le plan Y est enregistré sans le crochet de la recette (dossier de crochets vide) : le sceau de A doit rester en attente jusqu'à l'enregistrement jugé.
    const sansCrochets = join(R, ".git", "crochets-vides"); mkdirSync(sansCrochets, { recursive: true });
    spawnSync("git", ["-C", R, "-c", "user.name=recette", "-c", "user.email=recette@exemple.invalid", "-c", `core.hooksPath=${sansCrochets}`, "commit", "-q", "-m", "plan Y"], { encoding: "utf8" });
    sceau(R, "output/04-plans/Marque - Plan Y - 20261130a.md", "{ pas du json");                    // livrable enregistré, sceau illisible
  });
  rmSync(D, { recursive: true, force: true });
  if (c.status !== 0) throw new Error(`enregistrement refusé : ${c.stderr}`);
  if (suivis.some((p) => /Plan Y.*jugement\.json$/.test(p))) throw new Error("un sceau illisible a été emporté");
  if (suivis.some((p) => /Plan Z.*jugement\.json$/.test(p))) throw new Error("le sceau d'un livrable absent du dépôt a été emporté");
  if (!suivis.includes(SCEAU_A)) throw new Error("le sceau lisible n'a pas été emporté malgré les autres");
  if (!/illisible/.test(c.stderr) || !/Plan Y/.test(c.stderr)) throw new Error(`le sceau illisible n'est pas nommé : ${c.stderr}`);
});
check("TF-2932 borne — un enregistrement PARTIEL (chemins nommés) ne touche pas aux sceaux, les dit, et ne laisse aucune suppression indexée de sceau", () => {
  const { D, suivis, c, statut } = scenarioSceaux(true, () => {}, true);
  const arbre = spawnSync("git", ["-C", D, "ls-tree", "-r", "--name-only", "HEAD"], { encoding: "utf8" }).stdout;
  rmSync(D, { recursive: true, force: true });
  if (c.status !== 0) throw new Error(`enregistrement refusé : ${c.stderr}`);
  if (suivis.includes(SCEAU_A) || arbre.includes("jugement.json")) throw new Error("un commit partiel a emporté le sceau : l'index réel montrerait une suppression indexée");
  if (!/partiel/.test(c.stderr) || !/TF-2932/.test(c.stderr)) throw new Error(`l'enregistrement partiel ne dit pas qu'il laisse le sceau : ${c.stderr}`);
  if (/^D .*jugement\.json/m.test(statut)) throw new Error(`suppression indexée d'un sceau : ${statut}`);
});

console.log(`\npre-commit-index (TF-1325) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
