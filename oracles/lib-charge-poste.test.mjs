#!/usr/bin/env node
/**
 * lib-charge-poste.test.mjs — le poste juge-t-il un budget de temps ? (30/11/2026, action A-2)
 *
 * Rouge : un poste chargé (Node à vide au-dessus du seuil) rend « non jouable », avec une déclaration que le cliquet de
 * `oracles/self-tests.mjs` sait lire (RE_NON_JOUE) et qui porte la mesure. Vert : un poste au repos rend « jouable » sans
 * déclaration ; `FORGE_BUDGET_FORCE=1` joue le budget quelle que soit la charge ; la vraie mesure rend des nombres.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { budgetJouable, nodeAVide, SEUIL_NODE_A_VIDE_MS } from "./lib-charge-poste.mjs";
import { RE_NON_JOUE } from "./lib-baseline-recettes.mjs";

let pass = 0, fail = 0;
const check = (nom, ok) => { if (ok) { pass++; console.log(`  [PASS] ${nom}`); } else { fail++; console.error(`  [FAIL] ${nom}`); } };
const charge = () => ({ mediane: SEUIL_NODE_A_VIDE_MS + 600, max: SEUIL_NODE_A_VIDE_MS + 900 });
const repos = () => ({ mediane: 80, max: 95 });

const r1 = budgetJouable("budget d'essai", { env: {}, mesurer: charge });
const m = RE_NON_JOUE.exec(r1.ligne || "");
check("rouge — un poste chargé rend le budget non jouable, et la déclaration est lue par le cliquet (1 cas, mesure dite)",
  r1.jouable === false && m && m[1] === "1" && /750 ms/.test(r1.ligne) && /150 admis/.test(r1.ligne));
const r2 = budgetJouable("budget d'essai", { env: {}, mesurer: repos });
check("vert — un poste au repos rend le budget jouable, sans déclaration", r2.jouable === true && r2.ligne === null);
const r3 = budgetJouable("budget d'essai", { env: { FORGE_BUDGET_FORCE: "1" }, mesurer: charge });
check("vert — FORGE_BUDGET_FORCE=1 joue le budget même sur un poste chargé", r3.jouable === true);
const reel = nodeAVide(3);
check("la vraie mesure rend une médiane et un maximum en ms", Number.isFinite(reel.mediane) && reel.max >= reel.mediane && reel.mediane > 0);
console.log(`lib-charge-poste : ${pass} PASS, ${fail} FAIL — cas rouge : poste chargé déclaré non jouable ; node -e 0 mesuré ici ${reel.mediane} ms`);
process.exit(fail ? 1 : 0);
