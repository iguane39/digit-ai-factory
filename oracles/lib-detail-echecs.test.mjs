#!/usr/bin/env node
/**
 * lib-detail-echecs.test.mjs — recette à double sens du détail des recettes en échec (TF-3427, 24/12/2026).
 *
 * Le fait : le journal de la recette hébergée ne portait que la ligne de bilan d'une recette en échec ; 2 cas rouges sur la machine hébergée et verts sur le poste ne se lisaient nulle part.
 *   · vert — les lignes d'échec d'une recette en échec sortent, de la sortie standard comme de la sortie d'erreur ; une recette verte ne rend rien ;
 *   · rouge — sans la sortie d'erreur gardée par le harnais, un cas écrit par `console.error` ne sortirait pas ; sans ligne d'échec reconnue, la fin de la sortie est rendue ;
 *   · bornes — 30 lignes au plus par recette, 900 caractères au plus par ligne, le reste compté ; une sortie vide se dit ;
 *   · pile et marque nue — une erreur de Node emporte les lignes de sa pile ; une ligne « ÉCHEC — … » sans crochets est une ligne d'échec ;
 *   · déclencheur — imprimé sur la machine hébergée (`CI=true`) ou à la demande (`FORGE_RECETTE_DETAIL=1`), jamais sur le poste sans demande ;
 *   · câblage — `oracles/self-tests.mjs` garde la sortie d'erreur de chaque recette jouée et imprime le détail avant son bilan.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { detailDemande, detailDesEchecs, finDeSortie, titresDesCas, LARGEUR_MAX, LIGNES_MAX } from "./lib-detail-echecs.mjs";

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
check("bornes — 30 lignes au plus par recette, le reste compté ; 900 caractères au plus par ligne ; rouge : 31 lignes d'échec ne sortent pas toutes", () => {
  att(LIGNES_MAX === 30 && LARGEUR_MAX === 900, `bornes lues : ${LIGNES_MAX} lignes, ${LARGEUR_MAX} caractères`);
  const trop = Array.from({ length: LIGNES_MAX + 1 }, (_, i) => `  [FAIL] cas ${i + 1} — ${"x".repeat(1200)}`).join("\n");
  const d = detailDesEchecs([{ nom: "longue.test.mjs", statut: "ECHEC", sortie: trop, erreur: "" }]);
  att(/31 ligne\(s\) d'échec/.test(d[0]) && d.length === 1 + LIGNES_MAX + 1 && /… et 1 autre\(s\) ligne\(s\)/.test(d.at(-1)), `${d.length} lignes : ${d.at(-1)}`);
  att(d.slice(1, -1).every((l) => l.length <= LARGEUR_MAX + 20), "une ligne dépasse la largeur");
});
check("pile — une erreur de Node emporte les lignes de sa pile, 6 au plus ; rouge : la pile d'une ligne de cas, ou une ligne non indentée, ne suit pas", () => {
  const pile = Array.from({ length: 8 }, (_, i) => `    at fonction${i} (file:///x.mjs:${i + 1}:1)`).join("\n");
  const d = detailDesEchecs([{ nom: "pile.test.mjs", statut: "ECHEC", sortie: "", erreur: `SyntaxError: Unexpected end of JSON input\n${pile}\nNode.js v20\n` }]);
  att(/1 ligne\(s\) d'échec/.test(d[0]) && d.length === 1 + 1 + 6 && /fonction5/.test(d.at(-1)) && !d.some((l) => /fonction6|Node\.js/.test(l)), JSON.stringify(d));
  const cas = detailDesEchecs([{ nom: "cas.test.mjs", statut: "ECHEC", sortie: "  [FAIL] cas a — non\n    détail indenté du cas\n", erreur: "" }]);
  att(cas.length === 2 && !cas.some((l) => /détail indenté/.test(l)), JSON.stringify(cas));
});
check("marque nue — une ligne « ÉCHEC — … » sans crochets est une ligne d'échec ; rouge : le mot dans une phrase n'en est pas une", () => {
  const d = detailDesEchecs([{ nom: "nue.test.mjs", statut: "ECHEC", sortie: "ÉCHEC — A-6 témoin : le point entier est redemandé\nle cas dit ÉCHEC — dans sa phrase\nnue : 1/2 PASS\n", erreur: "" }]);
  att(/1 ligne\(s\) d'échec/.test(d[0]) && d.length === 2 && /A-6 témoin/.test(d[1]), JSON.stringify(d));
});
check("verdict d'oracle — les constats en échec d'un verdict JSON sortent, règle et message ; rouge : un verdict sans constat en échec retombe sur la fin de la sortie", () => {
  const verdict = JSON.stringify({ oracle: "oracle-x", verdict: "FAIL", findings: [{ regle: "A1", statut: "PASS", message: "bon" }, { regle: "A2", statut: "FAIL", message: "preuve\nintrouvable" }, { id: "A3", sev: "bloquant", msg: "périmée", where: "ligne 4" }] }, null, 1);
  const d = detailDesEchecs([{ nom: "oracle-x.mjs (parc réel)", statut: "ECHEC", sortie: verdict, erreur: "" }]);
  att(d.length === 3 && /2 constat\(s\) en échec :$/.test(d[0]) && /· A2 — preuve introuvable$/.test(d[1]) && /· A3 \(ligne 4\) — périmée$/.test(d[2]), JSON.stringify(d));
  const sans = detailDesEchecs([{ nom: "oracle-y.mjs (parc réel)", statut: "ECHEC", sortie: JSON.stringify({ verdict: "FAIL", findings: [{ regle: "B1", statut: "PASS", message: "bon" }] }), erreur: "" }]);
  att(/aucune ligne d'échec reconnue/.test(sans[0]), JSON.stringify(sans));
});
check("bornes — une recette en échec qui n'a rien écrit se dit « sortie vide », sur une seule ligne", () => {
  const d = detailDesEchecs([{ nom: "muette.test.mjs", statut: "ECHEC", sortie: "", erreur: "" }]);
  att(d.length === 1 && /muette\.test\.mjs — sortie vide$/.test(d[0]), JSON.stringify(d));
});
check("titres des cas — les lignes de cas d'une sortie, joués ou non joués, et les noms d'un verdict JSON ; rouge : une ligne de bilan ou de prose n'est pas un cas, et le surplus se compte", () => {
  const t = titresDesCas("  [PASS] cas a\n  [NON JOUÉ] 2 cas — sous Windows seulement\nprose\nrecette : 1 PASS, 0 FAIL\n");
  att(t.length === 2 && /cas a$/.test(t[0]) && /NON JOUÉ/.test(t[1]), JSON.stringify(t));
  const j = titresDesCas(JSON.stringify({ statut: "PASS", cas: 2, resultats: [{ nom: "premier", ok: true }, { nom: "second", ok: false }] }, null, 1));
  att(j.length === 2 && j[0] === "[PASS] premier" && j[1] === "[FAIL] second", JSON.stringify(j));
  const coupe = titresDesCas(Array.from({ length: 5 }, (_, i) => `[PASS] cas ${i}`).join("\n"), { max: 3 });
  att(coupe.length === 4 && /et 2 autre\(s\) cas/.test(coupe[3]), JSON.stringify(coupe));
  const fin = finDeSortie("a\n\nb\nc\n", 2);
  att(fin.join("|") === "b|c" && finDeSortie("", 3).length === 0, JSON.stringify(fin));
});
check("câblage — le harnais imprime, à la demande, les titres des cas d'une recette qui en perd et la fin de la sortie d'une recette sans cas rouge lisible", () => {
  const source = readFileSync(join(ICI, "self-tests.mjs"), "utf8");
  att(/if \(detailDemande\(\)\) for \(const l of titresDesCas\(/.test(source) && /sans cas rouge lisible, fin de sa sortie/.test(source) && /finDeSortie\(resultats\.find/.test(source), "le harnais n'imprime pas ces 2 détails");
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
