#!/usr/bin/env node
/**
 * lib-detail-echecs.test.mjs — recette à double sens du détail des recettes en échec (TF-3427, 24/12/2026).
 *
 * Le fait : le journal de la recette hébergée ne portait que la ligne de bilan d'une recette en échec ; 2 cas rouges sur la machine hébergée et verts sur le poste ne se lisaient nulle part.
 *   · vert — les lignes d'échec d'une recette en échec sortent, de la sortie standard comme de la sortie d'erreur ; une recette verte ne rend rien ;
 *   · rouge — sans la sortie d'erreur gardée par le harnais, un cas écrit par `console.error` ne sortirait pas ; sans ligne d'échec reconnue, la fin de la sortie est rendue ;
 *   · bornes — 12 lignes au plus par recette, 400 caractères au plus par ligne, le reste compté ; une sortie vide se dit ;
 *   · déclencheur — imprimé sur la machine hébergée (`CI=true`) ou à la demande (`FORGE_RECETTE_DETAIL=1`), jamais sur le poste sans demande ;
 *   · câblage — `oracles/self-tests.mjs` garde la sortie d'erreur de chaque recette jouée et imprime le détail avant son bilan.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { detailDemande, detailDesEchecs, LARGEUR_MAX, LIGNES_MAX } from "./lib-detail-echecs.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const att = (c, m) => { if (!c) throw new Error(m); };

const verte = { nom: "scripts/verte.test.mjs", statut: "OK", sortie: "  [PASS] cas a\nverte : 1 PASS, 0 FAIL\n", erreur: "" };
const rougeErr = { nom: "scripts/rouge.test.mjs", statut: "ECHEC", sortie: "  [PASS] cas a\nrouge : 1 PASS, 1 FAIL\n", erreur: "  [FAIL] cas b — attendu 2, reçu 3\n" };

check("vert — une recette en échec rend sa ligne d'échec, prise dans sa sortie d'erreur, sous son nom ; une recette verte ne rend rien", () => {
  const d = detailDesEchecs([verte, rougeErr]);
  att(d.length === 2 && /\[DÉTAIL\] scripts\/rouge\.test\.mjs — 1 ligne\(s\) d'échec :/.test(d[0]) && /· \[FAIL\] cas b — attendu 2, reçu 3$/.test(d[1]), JSON.stringify(d));
  att(!d.some((l) => /verte\.test/.test(l)) && detailDesEchecs([verte]).length === 0, "une recette verte a rendu un détail");
});
check("rouge — sans la sortie d'erreur gardée, le cas écrit par console.error ne sort pas : le détail retombe sur la fin de la sortie, et le dit", () => {
  const d = detailDesEchecs([{ ...rougeErr, erreur: undefined }]);
  att(/aucune ligne d'échec reconnue, les 2 dernière\(s\) ligne\(s\) de la sortie/.test(d[0]) && !d.some((l) => /cas b/.test(l)), JSON.stringify(d));
});
check("vert — une erreur de Node sans marque de cas (SyntaxError, ERR_MODULE_NOT_FOUND, AssertionError) est une ligne d'échec ; le mot « FAIL » d'une ligne [PASS] n'en est pas une", () => {
  const d = detailDesEchecs([{ nom: "x.test.mjs", statut: "ECHEC", sortie: "  [PASS] rouge — le cas FAIL est refusé\n  [PASS] rouge — la ligne [FAIL] d'un cas est rendue\n", erreur: "SyntaxError: Unexpected identifier\n  code: 'ERR_MODULE_NOT_FOUND'\nAssertionError [ERR_ASSERTION]: non\n" }]);
  att(/3 ligne\(s\) d'échec/.test(d[0]) && d.length === 4 && !d.some((l) => /\[PASS\]/.test(l)), JSON.stringify(d));
});
check("bornes — 12 lignes au plus par recette, le reste compté ; 400 caractères au plus par ligne ; rouge : 13 lignes d'échec ne sortent pas toutes", () => {
  const treize = Array.from({ length: 13 }, (_, i) => `  [FAIL] cas ${i + 1} — ${"x".repeat(600)}`).join("\n");
  const d = detailDesEchecs([{ nom: "longue.test.mjs", statut: "ECHEC", sortie: treize, erreur: "" }]);
  att(/13 ligne\(s\) d'échec/.test(d[0]) && d.length === 1 + LIGNES_MAX + 1 && /… et 1 autre\(s\) ligne\(s\)/.test(d.at(-1)), `${d.length} lignes : ${d.at(-1)}`);
  att(d.slice(1, -1).every((l) => l.length <= LARGEUR_MAX + 20), "une ligne dépasse la largeur");
});
check("bornes — une recette en échec qui n'a rien écrit se dit « sortie vide », sur une seule ligne", () => {
  const d = detailDesEchecs([{ nom: "muette.test.mjs", statut: "ECHEC", sortie: "", erreur: "" }]);
  att(d.length === 1 && /muette\.test\.mjs — sortie vide$/.test(d[0]), JSON.stringify(d));
});
check("déclencheur — vert : imprimé sur la machine hébergée (CI=true) et à la demande (FORGE_RECETTE_DETAIL=1) ; rouge : sur le poste, sans demande, rien ne s'imprime", () => {
  att(detailDemande({ CI: "true" }) && detailDemande({ FORGE_RECETTE_DETAIL: "1" }), "le détail devait être demandé");
  att(!detailDemande({}) && !detailDemande({ CI: "false" }) && !detailDemande({ FORGE_RECETTE_DETAIL: "0" }), "le détail s'imprime sans demande");
});
check("câblage — le harnais garde la sortie d'erreur de chaque recette jouée et imprime le détail avant son bilan ; rouge : un harnais sans ces lignes ne passerait pas ce cas", () => {
  const source = readFileSync(join(ICI, "self-tests.mjs"), "utf8");
  att((source.match(/erreur: r\.stderr/g) || []).length >= 2, "le harnais ne garde pas la sortie d'erreur des recettes jouées");
  const iDetail = source.indexOf("detailDesEchecs(resultats)"), iBilan = source.indexOf("oracle(s) en défaut");
  att(iDetail > 0 && iBilan > iDetail && /if \(detailDemande\(\)\)/.test(source), "le détail n'est pas imprimé avant le bilan, ou pas sous sa demande");
});

console.log(`\nlib-detail-echecs (TF-3427) : ${pass} PASS, ${fail} FAIL — double sens : la sortie d'erreur gardée ou non, une ligne d'échec reconnue ou non, le détail demandé ou non`);
process.exit(fail ? 1 : 0);
