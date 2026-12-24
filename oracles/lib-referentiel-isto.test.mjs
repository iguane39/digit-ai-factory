#!/usr/bin/env node
/**
 * lib-referentiel-isto.test.mjs — recette de `lib-referentiel-isto.mjs` (ISTO 3.2, vague B, TF-3358), dans les deux sens.
 *
 * Vert : le pilot (son `references/INTENTION.md`, toute version) et un produit hérité en 3.2 ou plus mettent la garde en service.
 * Rouge : un produit hérité en 3.1.1 ou en 3.0.0, un référentiel sans version lisible, un dossier sans référentiel, un fichier
 * illisible et une entrée vide ne la mettent pas en service. Deux gardes de plus : le hook de réception réexporte les 2 mêmes
 * fonctions, et le hook de lancement lit la bibliothèque sans charger le hook de réception. Dossiers fabriqués, noms inventés.
 */
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { referentielIsto, versionDuReferentielIsto } from "./lib-referentiel-isto.mjs";
import * as LEXIQUE from "./hook-lexique.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const T = mkdtempSync(join(tmpdir(), "referentiel-isto-"));
let pass = 0, fail = 0;
function check(nom, fn) {
  try { fn(); pass++; console.log(`  [PASS] ${nom}`); }
  catch (e) { fail++; console.log(`  [FAIL] ${nom} — ${e.message}`); }
}
const egal = (obtenu, attendu, quoi = "") => {
  if (JSON.stringify(obtenu) !== JSON.stringify(attendu)) throw new Error(`${quoi ? quoi + " : " : ""}attendu ${JSON.stringify(attendu)}, obtenu ${JSON.stringify(obtenu)}`);
};
const texte = (version) => `# ISTO — servir l'usage du demandeur\n\nRéférentiel versionné — **${version}, 24/12/2026**. Texte de banc.\n`;
const dossier = (nom, fichier, contenu) => {
  const d = join(T, nom);
  mkdirSync(d, { recursive: true });
  if (fichier) { mkdirSync(dirname(join(d, fichier)), { recursive: true }); writeFileSync(join(d, fichier), contenu, "utf8"); }
  return d;
};

try {
  check("VERT — le pilot : son `references/INTENTION.md` met la garde en service, quelle que soit sa version", () => {
    egal(referentielIsto(dossier("pilot-32", join("references", "INTENTION.md"), texte("version 3.2.0"))), "references\\INTENTION.md");
    egal(referentielIsto(dossier("pilot-30", join("references", "INTENTION.md"), texte("version 3.0.0"))), "references\\INTENTION.md");
    egal(referentielIsto(dossier("pilot-sans-version", join("references", "INTENTION.md"), "# ISTO\n")), "references\\INTENTION.md");
  });
  check("VERT — un produit hérité en 3.2.0, en 3.10.4 ou en 4.0.0 met la garde en service", () => {
    for (const v of ["version 3.2.0", "version 3.10.4", "version 4.0.0", "Version 3.2"]) egal(referentielIsto(dossier(`produit-${v.replace(/\W+/g, "-")}`, join("forge", "INTENTION.md"), texte(v))), "forge\\INTENTION.md", v);
  });
  check("ROUGE — un produit hérité en 3.1.1, en 3.0.0 ou en 2.9.0 ne la met pas en service : rien ne change pour lui", () => {
    for (const v of ["version 3.1.1", "version 3.1.0", "version 3.0.0", "version 2.9.0"]) egal(referentielIsto(dossier(`ancien-${v.replace(/\W+/g, "-")}`, join("forge", "INTENTION.md"), texte(v))), null, v);
  });
  check("ROUGE — un référentiel hérité sans version lisible, ou dont la version arrive après ses 2 000 premiers caractères, ne la met pas en service", () => {
    egal(referentielIsto(dossier("sans-version", join("forge", "INTENTION.md"), "# ISTO\n\nTexte sans numéro.\n")), null);
    egal(referentielIsto(dossier("version-tardive", join("forge", "INTENTION.md"), `${"x".repeat(2100)}\nversion 3.2.0\n`)), null);
  });
  check("ROUGE — un dossier sans référentiel, un référentiel qui est un dossier, une entrée vide ou absente : null, sans lever", () => {
    egal(referentielIsto(dossier("vide", null, null)), null);
    const illisible = dossier("illisible", null, null); mkdirSync(join(illisible, "forge", "INTENTION.md"), { recursive: true });
    egal([referentielIsto(illisible), referentielIsto(""), referentielIsto(null), referentielIsto(undefined), referentielIsto(join(T, "absent"))], [null, null, null, null, null]);
  });
  check("VERT — la version se lit en [majeure, mineure] ; un fichier absent ou sans version rend null", () => {
    const f = (nom, contenu) => { const p = join(T, nom); writeFileSync(p, contenu, "utf8"); return p; };
    egal(versionDuReferentielIsto(f("v1.md", texte("version 3.2.0"))), [3, 2]);
    egal(versionDuReferentielIsto(f("v2.md", texte("VERSION 12.7.1"))), [12, 7]);
    egal([versionDuReferentielIsto(f("v3.md", "aucun numéro\n")), versionDuReferentielIsto(join(T, "absent.md"))], [null, null]);
  });
  check("VERT — le hook de réception réexporte les 2 mêmes fonctions : ses lecteurs d'avant lisent la même garde", () => {
    if (LEXIQUE.referentielIsto !== referentielIsto || LEXIQUE.versionDuReferentielIsto !== versionDuReferentielIsto) throw new Error("hook-lexique.mjs n'exporte pas les fonctions de la bibliothèque");
  });
  check("ROUGE — le hook de lancement lit la garde dans la bibliothèque, pas dans le hook de réception : il ne le charge pas à chaque lancement", () => {
    const source = readFileSync(join(ICI, "hook-flotte.mjs"), "utf8");
    const imports = source.split(/\r?\n/).filter((l) => /^import\s/.test(l));
    if (!imports.some((l) => /from\s+"\.\/lib-referentiel-isto\.mjs"/.test(l) && /\breferentielIsto\b/.test(l))) throw new Error("hook-flotte.mjs n'importe pas referentielIsto de lib-referentiel-isto.mjs");
    const fautif = imports.find((l) => /from\s+"\.\/hook-lexique\.mjs"/.test(l));
    if (fautif) throw new Error(`hook-flotte.mjs importe encore le hook de réception : ${fautif.trim()}`);
    const lib = readFileSync(join(ICI, "lib-referentiel-isto.mjs"), "utf8").split(/\r?\n/).filter((l) => /^import\s/.test(l));
    if (lib.some((l) => !/from\s+"node:/.test(l))) throw new Error(`la bibliothèque importe autre chose que node: — ${lib.join(" | ")}`);
  });
} finally {
  rmSync(T, { recursive: true, force: true });
}

console.log(`\nlib-referentiel-isto.test : ${pass} PASS, ${fail} FAIL — double sens : le pilot et un produit en 3.2 ou plus mettent la garde en service ; un produit en 3.1.1, un référentiel sans version et un dossier sans référentiel ne la mettent pas ; le hook de lancement ne charge pas le hook de réception`);
process.exit(fail ? 1 : 0);
