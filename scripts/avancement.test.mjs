#!/usr/bin/env node
/**
 * avancement.test.mjs — la ligne d'avancement d'un agent se donne par un fichier ou par l'entrée standard (TF-2827, 15/11/2026).
 *
 * Le fait : l'agent du lot L5 a passé son JSON en argument à `node` ; Git Bash a réduit les antislashs doublés (`C:\\dev` devenait `C:\dev`, illisible en JSON) et l'émission a été refusée.
 * Rouge : le JSON passé en argument n'est pas une voie (le script la refuse et dit laquelle) ; une ligne sans `faits` ou `restants` listes, une commande longue sans `fin_attendue`, un fichier dont
 * le nom n'est pas celui que le suivi cherche : refusés, rien n'est écrit. Vert : la ligne donnée par un fichier, puis par l'entrée standard, arrive au fichier d'avancement avec ses antislashs
 * intacts, `ts` posé ; la ligne d'une commande longue passe. Le remède joué : celui que l'usage du script nomme.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { instantAvecFuseau, jugerLigne } from "./avancement.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(ICI, "avancement.mjs");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const att = (c, m) => { if (!c) throw new Error(m); };
const base = mkdtempSync(join(tmpdir(), "ligne-agent-"));
const lancer = (args, entree) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", input: entree });
const lignes = (f) => readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const BS = String.fromCharCode(92);
const CHEMIN_WINDOWS = `C:${BS}dev${BS}digit-ai-factory${BS}scripts${BS}avancement.mjs`;
const LIGNE = JSON.stringify({ faits: [`lecture de ${CHEMIN_WINDOWS}`], restants: ["recette"] });

try {
  const dest = join(base, "agent-p1b", "avancement.jsonl");
  check("rouge — sans `--ligne`, ou avec le JSON en argument de ligne de commande : refusé, l'usage nomme le fichier et l'entrée standard, rien n'est écrit", () => {
    const sans = lancer(["--vers", dest]);
    att(sans.status === 1 && /jamais en argument/.test(sans.stderr) && !existsSync(dest), `${sans.status} ${sans.stderr}`);
    const enArgument = lancer(["--vers", dest, "--ligne", LIGNE]);
    att(enArgument.status === 1 && /ligne illisible/.test(enArgument.stderr) && !existsSync(dest), `le JSON en argument n'est pas refusé : ${enArgument.status} ${enArgument.stderr}`);
  });
  check("vert — la ligne donnée par un FICHIER arrive au fichier d'avancement, antislashs intacts, `ts` posé, dossier créé", () => {
    const f = join(base, "ligne.json");
    writeFileSync(f, LIGNE, "utf8");
    const r = lancer(["--vers", dest, "--ligne", f]);
    att(r.status === 0 && /AVANCEMENT : ligne ajoutée/.test(r.stdout), `${r.status} ${r.stdout} ${r.stderr}`);
    const l = lignes(dest);
    att(l.length === 1 && l[0].faits[0] === `lecture de ${CHEMIN_WINDOWS}` && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/.test(l[0].ts) && Math.abs(Date.parse(l[0].ts) - Date.now()) < 60000 && l[0].restants[0] === "recette", JSON.stringify(l));
  });
  check("vert — la ligne donnée par l'ENTRÉE STANDARD (`--ligne -`) s'ajoute à la suivante sans réécrire la première ; un `ts` donné est gardé", () => {
    const r = lancer(["--vers", dest, "--ligne", "-"], JSON.stringify({ ts: "2026-12-05T10:00:00", faits: [], restants: ["x"] }));
    att(r.status === 0, `${r.status} ${r.stderr}`);
    const l = lignes(dest);
    att(l.length === 2 && l[1].ts === "2026-12-05T10:00:00" && l[0].faits[0].includes(CHEMIN_WINDOWS), JSON.stringify(l));
  });
  check("vert — une commande longue porte `commande` et `fin_attendue` : la ligne passe", () => {
    const r = lancer(["--vers", dest, "--ligne", "-"], JSON.stringify({ faits: ["a"], restants: ["b"], commande: "recette entière", fin_attendue: "2026-12-05T12:00:00" }));
    att(r.status === 0 && /commande longue « recette entière »/.test(r.stdout), `${r.status} ${r.stdout} ${r.stderr}`);
  });
  check("rouge — refusées, rien n'est écrit : `faits` ou `restants` qui n'est pas une liste, `commande` sans `fin_attendue`, `fin_attendue` illisible, JSON illisible, ligne qui n'est pas un objet", () => {
    const avant = lignes(dest).length;
    const cas = [
      [{ restants: [] }, /`faits` doit être une liste/],
      [{ faits: [], restants: "b" }, /`restants` doit être une liste/],
      [{ faits: [], restants: [], commande: "x" }, /`fin_attendue` doit être une heure ISO/],
      [{ faits: [], restants: [], commande: "x", fin_attendue: "bientôt" }, /`fin_attendue` doit être une heure ISO/],
      [{ faits: [], restants: [], ts: "hier" }, /`ts` n'est pas une heure/],
    ];
    for (const [ligne, motif] of cas) {
      const r = lancer(["--vers", dest, "--ligne", "-"], JSON.stringify(ligne));
      att(r.status === 1 && motif.test(r.stderr) && /rien n'est écrit/.test(r.stderr), `${JSON.stringify(ligne)} : ${r.status} ${r.stderr}`);
    }
    for (const brut of ["{pas du json", "[1,2]", "\"texte\""]) {
      const r = lancer(["--vers", dest, "--ligne", "-"], brut);
      att(r.status === 1, `${brut} : ${r.status}`);
    }
    att(lignes(dest).length === avant, "une ligne a été écrite malgré le refus");
  });
  check("rouge — un fichier dont le nom n'est pas celui que le suivi des agents cherche (sans « avancement » ou sans .jsonl) est refusé", () => {
    for (const mauvais of [join(base, "journal.jsonl"), join(base, "avancement.txt")]) {
      const r = lancer(["--vers", mauvais, "--ligne", "-"], LIGNE);
      att(r.status === 1 && /doit contenir « avancement »/.test(r.stderr) && !existsSync(mauvais), `${mauvais} : ${r.status} ${r.stderr}`);
    }
  });
  check("la bibliothèque : `jugerLigne` pose `ts` avant les clés de la ligne, accepte une marque d'ordre des octets en tête", () => {
    const j = jugerLigne(`${String.fromCharCode(0xfeff)}${LIGNE}`, new Date("2026-12-05T10:30:45Z"));
    att(/^2026-12-05T\d{2}:\d{2}:45[+-]\d{2}:\d{2}$/.test(j.ligne?.ts) && Date.parse(j.ligne.ts) === Date.parse("2026-12-05T10:30:45Z") && j.ligne.faits.length === 1, JSON.stringify(j));
  });
  check("TF-3069 rouge puis vert — l'instant porte son fuseau : il désigne le même instant que l'UTC d'origine, jamais l'UTC nu lu comme heure locale (Paris, Kolkata, Terre-Neuve, UTC, New York)", () => {
    const t = new Date("2026-12-05T10:30:45Z");
    const attendu = [[60, "2026-12-05T11:30:45+01:00"], [330, "2026-12-05T16:00:45+05:30"], [-210, "2026-12-05T07:00:45-03:30"], [0, "2026-12-05T10:30:45+00:00"], [-300, "2026-12-05T05:30:45-05:00"]];
    for (const [dec, texte] of attendu) {
      const v = instantAvecFuseau(t, dec);
      att(v === texte && Date.parse(v) === t.getTime(), `décalage ${dec} : ${v} au lieu de ${texte}`);
    }
    att(instantAvecFuseau(new Date("2026-12-05T23:59:59Z"), 60) === "2026-12-06T00:59:59+01:00", "le passage de minuit n'est pas porté");
    const ancien = t.toISOString().slice(0, 19); // la forme d'avant : UTC nu
    att(!/[+-]\d{2}:\d{2}$|Z$/.test(ancien), "témoin : la forme d'avant n'a pas de fuseau");
    att(/[+-]\d{2}:\d{2}$/.test(instantAvecFuseau(t)), "le décalage de la machine n'est pas écrit");
  });
} finally {
  try { rmSync(base, { recursive: true, force: true }); } catch { /* verrou toléré */ }
}

console.log(`\navancement (TF-2827) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
