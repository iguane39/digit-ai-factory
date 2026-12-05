#!/usr/bin/env node
/**
 * verdict-essai-ab.test.mjs — le verdict d'un essai A/B qui rejoue sa référence, dans les deux sens (TF-2945, constat du 01/12/2026).
 *
 *   ROUGE  le cas du 30/11 : 50 tâches, une passe de référence, 5 tâches « rattrapées » par le conseil (25, 39, 40, 42, 43), 0 perdue : la lecture à
 *          une passe conclut GAIN à 3 %. Sans rejeu de la référence sur ces tâches, le verdict est NON CONCLUANT (exit 1), les 5 tâches nommées ;
 *   ROUGE  le même essai AVEC le rejeu du 01/12 (17 tâches : 39, 40, 42, 43 réussies par la référence au second passage) : un seul gain compté (la tâche 25,
 *          ratée aux deux passes), 0 perte, 50 % : PAS DE GAIN, l'écart était sous le bruit ;
 *   VERT   un vrai gain (7 tâches ratées aux deux passes de référence, parfaites au traitement, 0 perte) : GAIN à 0,8 % ; une perte compte contre le traitement ;
 *   BORNES le test du signe exact, l'entrée refusée, les options, le seuil.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { juger, probaSigne, executer } from "./verdict-essai-ab.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const egal = (lu, attendu, quoi) => { if (JSON.stringify(lu) !== JSON.stringify(attendu)) throw new Error(`${quoi} : attendu ${JSON.stringify(attendu)}, lu ${JSON.stringify(lu)}`); };

const T = mkdtempSync(join(tmpdir(), "verdict-ab-"));
const ligne = (tache, condition, passe, parfaite) => ({ tache, condition, passe, parfaite });
/** `n` tâches ; `ratees` : les tâches ratées de la condition à cette passe, toutes les autres parfaites. */
const passeComplete = (condition, passe, n, ratees, taches = null) => (taches || Array.from({ length: n }, (_, i) => i + 1)).map((t) => ligne(t, condition, passe, !ratees.includes(t)));

// Le cas du 30/11/2026 : référence « seul » ratée sur 9 tâches à la première passe, conseiller ne rate que 38, 47, 48, 49.
const SEUL_1 = [25, 38, 39, 40, 42, 43, 47, 48, 49];
const CONSEILLER = [38, 47, 48, 49];
const essaiUnePasse = [...passeComplete("seul", 1, 50, SEUL_1), ...passeComplete("conseiller", 1, 50, CONSEILLER)];
// Le rejeu du 01/12 : 17 tâches rejouées (25, 39, 40, 42, 43, 47, 38, 48, 49 et 8 autres parfaites) ; 39, 40, 42, 43 réussies, 25, 47, 38, 48, 49 ratées.
const REJEU = [25, 38, 39, 40, 42, 43, 47, 48, 49, 1, 2, 3, 4, 5, 6, 7, 8];
const essaiRejoue = [...essaiUnePasse, ...passeComplete("seul", 2, 0, [25, 38, 47, 48, 49], REJEU)];

check("rouge — le cas du 30/11 lu à une passe : 5 gains, 0 perte, 3,1 % (0,03125) : la lecture à une passe conclurait GAIN", () => {
  const v = juger(essaiUnePasse, { reference: "seul", traitement: "conseiller" });
  egal(v.a_une_passe, { gains: 5, pertes: 0, p_signe: 0.0313, conclurait: "GAIN" }, "lecture à une passe");
});

check("rouge — sans rejeu de la référence sur les tâches où l'écart apparaît : NON CONCLUANT, les 5 tâches nommées, exit 1", () => {
  const f = join(T, "une-passe.jsonl");
  writeFileSync(f, essaiUnePasse.map((l) => JSON.stringify(l)).join("\n") + "\n");
  const v = juger(essaiUnePasse, { reference: "seul", traitement: "conseiller" });
  egal(v.verdict, "NON CONCLUANT", "verdict");
  egal(v.non_rejouees, [25, 39, 40, 42, 43], "tâches non rejouées");
  const r = executer([f, "--reference", "seul", "--traitement", "conseiller"]);
  egal(r.code, 1, "exit");
  if (!/NON CONCLUANT/.test(r.sortie) || !/25, 39, 40, 42, 43/.test(r.sortie)) throw new Error(r.sortie);
});

check("rouge — le même essai AVEC le rejeu du 01/12 : 1 gain compté (la tâche 25), 0 perte, 50 % : PAS DE GAIN ; 4 tâches comptées en bruit", () => {
  const v = juger(essaiRejoue, { reference: "seul", traitement: "conseiller" });
  egal([v.verdict, v.gains, v.pertes, v.ecart_de_bruit, v.p_signe], ["PAS DE GAIN", [25], [], [39, 40, 42, 43], 0.5], "verdict rejoué");
  const f = join(T, "rejoue.jsonl");
  writeFileSync(f, essaiRejoue.map((l) => JSON.stringify(l)).join("\n") + "\n");
  const r = executer([f, "--reference", "seul", "--traitement", "conseiller"]);
  egal(r.code, 0, "exit");
  if (!/PAS DE GAIN/.test(r.sortie) || !/UNE passe de référence.*: GAIN./.test(r.sortie)) throw new Error(r.sortie);
});

check("vert — un vrai gain : 7 tâches ratées aux deux passes de référence, parfaites au traitement, 0 perte : GAIN à 0,8 %", () => {
  const ratees = [1, 2, 3, 4, 5, 6, 7];
  const lignes = [...passeComplete("seul", 1, 30, ratees), ...passeComplete("seul", 2, 30, ratees), ...passeComplete("traite", 1, 30, [])];
  const v = juger(lignes, { reference: "seul", traitement: "traite" });
  egal([v.verdict, v.gains.length, v.pertes.length, v.p_signe], ["GAIN", 7, 0, 0.0078], "verdict");
});

check("vert — une perte compte contre le traitement : 6 gains et 3 pertes ne suffisent pas à 5 %", () => {
  const rateesRef = [1, 2, 3, 4, 5, 6], rateesTraite = [7, 8, 9];
  const lignes = [...passeComplete("seul", 1, 30, rateesRef), ...passeComplete("seul", 2, 30, rateesRef), ...passeComplete("traite", 1, 30, rateesTraite)];
  const v = juger(lignes, { reference: "seul", traitement: "traite" });
  egal([v.verdict, v.gains.length, v.pertes.length], ["PAS DE GAIN", 6, 3], "verdict");
});

check("bornes — le test du signe exact ; sans écart candidat, PAS DE GAIN sans tâche nommée non rejouée", () => {
  egal([probaSigne(5, 5), probaSigne(1, 1), probaSigne(0, 0), probaSigne(3, 4)], [0.03125, 0.5, 1, 0.3125], "probabilités");
  const v = juger([...passeComplete("a", 1, 10, [3]), ...passeComplete("b", 1, 10, [3])], { reference: "a", traitement: "b" });
  egal([v.verdict, v.gains.length], ["PAS DE GAIN", 0], "aucun candidat");
});

check("bornes — entrée refusée en exit 2 : fichier manquant, option inconnue, ligne illisible, champ absent, conditions sans tâche commune, seuil hors de ]0,1[", () => {
  const f = join(T, "bon.jsonl");
  writeFileSync(f, passeComplete("a", 1, 3, []).concat(passeComplete("b", 1, 3, [])).map((l) => JSON.stringify(l)).join("\n") + "\n");
  egal(executer([]).code, 2, "sans argument");
  egal(executer([f, "--reference", "a", "--traitement", "b", "--inconnue"]).code, 2, "option inconnue");
  egal(executer([join(T, "absent.jsonl"), "--reference", "a", "--traitement", "b"]).code, 2, "fichier manquant");
  egal(executer([f, "--reference", "a", "--traitement", "zzz"]).code, 2, "condition sans tâche commune");
  egal(executer([f, "--reference", "a", "--traitement", "b", "--seuil", "2"]).code, 2, "seuil hors borne");
  const mauvais = join(T, "mauvais.jsonl");
  writeFileSync(mauvais, '{"tache":1,"condition":"a","passe":1}\n');
  egal(executer([mauvais, "--reference", "a", "--traitement", "b"]).code, 2, "champ parfaite absent");
  writeFileSync(mauvais, "pas du json\n");
  egal(executer([mauvais, "--reference", "a", "--traitement", "b"]).code, 2, "ligne illisible");
  egal(executer([f, "--reference", "a", "--traitement", "b", "--json"]).code, 0, "entrée valide");
});

try { rmSync(T, { recursive: true, force: true }); } catch { /* verrou toléré */ }
console.log(`\nverdict-essai-ab (TF-2945) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
