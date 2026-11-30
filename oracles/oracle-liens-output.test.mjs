#!/usr/bin/env node
/**
 * oracle-liens-output.test.mjs — recette de `oracle-liens-output.mjs` (TF-2930), dans un dépôt git jetable.
 *
 * Rouge : un lien vers un livrable absent sans trace (LO-1), vers un livrable renommé par git sans renvoi (LO-2), vers un
 * livrable rangé dans old\ sous le même nom (LO-2), vers un livrable renommé avec renvoi au journal (LO-3, avertissement).
 * Vert : un lien vers un livrable présent, et les formes qui ne sont pas des liens (bloc de code, « … », chemin relatif).
 * Correction : `--corriger` réécrit chaque lien retrouvé dans sa forme d'origine, puis le verdict rend PASS.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { juger, liensDe, dansLaForme } from "./oracle-liens-output.mjs";

let pass = 0, fail = 0;
const check = (nom, ok) => { if (ok) { pass++; console.log(`  [PASS] ${nom}`); } else { fail++; console.error(`  [FAIL] ${nom}`); } };
const BS = String.fromCharCode(92);

const d = mkdtempSync(join(tmpdir(), "liens-output-"));
const git = (...a) => execFileSync("git", a, { cwd: d, stdio: ["ignore", "pipe", "ignore"], encoding: "utf8" });
const ecrire = (rel, texte) => { const p = join(d, ...rel.split("/")); mkdirSync(join(p, ".."), { recursive: true }); writeFileSync(p, texte, "utf8"); };
try {
  git("init", "-q");
  git("config", "user.email", "recette@exemple.invalid");
  git("config", "user.name", "recette");
  ecrire("output/03-etudes/Digit-AI - Etude - Present - 20260101a.md", "# présent\n");
  ecrire("output/03-etudes/Digit-AI - Etude - Avant git - 20260101b.md", "# renommé par git\n");
  ecrire("output/03-etudes/Digit-AI - Etude - Range - 20260101c.md", "# rangé\n");
  ecrire("output/03-etudes/Digit-AI - Etude - Avant renvoi - 20260101d.md", "# renommé avec renvoi\n");
  git("add", "-A"); git("commit", "-q", "-m", "départ");
  git("mv", "output/03-etudes/Digit-AI - Etude - Avant git - 20260101b.md", "output/03-etudes/Digit-AI - Etude - Apres git - 20260101e.md");
  git("commit", "-q", "-m", "renommage git");
  mkdirSync(join(d, "output", "03-etudes", "old"), { recursive: true });
  // rangé hors git : seul son nom le retrouve
  writeFileSync(join(d, "output/03-etudes/old/Digit-AI - Etude - Range - 20260101c.md"), "# rangé\n");
  rmSync(join(d, "output/03-etudes/Digit-AI - Etude - Range - 20260101c.md"));
  // renommé avec renvoi, hors git
  writeFileSync(join(d, "output/03-etudes/Digit-AI - Etude - Apres renvoi - 20260101f.md"), "# renvoi\n");
  rmSync(join(d, "output/03-etudes/Digit-AI - Etude - Avant renvoi - 20260101d.md"));
  mkdirSync(join(d, "references"), { recursive: true });
  writeFileSync(join(d, "references", "RENOMMAGES-LIVRABLES.jsonl"), JSON.stringify({ ts: "2026-01-02T00:00:00Z",
    ancien: "output/03-etudes/Digit-AI - Etude - Avant renvoi - 20260101d.md",
    nouveau: "output/03-etudes/Digit-AI - Etude - Apres renvoi - 20260101f.md", motif: "recette" }) + "\n");
  mkdirSync(join(d, "todo"), { recursive: true });
  writeFileSync(join(d, "todo", "TODO.jsonl"), "");

  const synthese = "output/04-plans/Digit-AI - Synthese Mandat - Recette - 20260102a.md";
  ecrire(synthese, [
    "Livré : [présent](output/03-etudes/Digit-AI%20-%20Etude%20-%20Present%20-%2020260101a.md)",
    "- absent : `output/03-etudes/Digit-AI - Etude - Jamais ecrit - 20260101z.md`",
    "- renommé par git : `output" + BS + "03-etudes" + BS + "Digit-AI - Etude - Avant git - 20260101b.md`",
    "- rangé : [rangé](output/03-etudes/Digit-AI%20-%20Etude%20-%20Range%20-%2020260101c.md)",
    "- renvoi : `output/03-etudes/Digit-AI - Etude - Avant renvoi - 20260101d.md`",
    "- gabarit : `output/03-etudes/Digit-AI - … - 20260101y.md`",
    "- relatif : [autre dépôt](../autre-depot/output/x/Page - 20260101a.html)",
    "```",
    "`output/03-etudes/Digit-AI - Etude - Dans un bloc - 20260101x.md`",
    "```",
    "",
  ].join("\r\n"));

  const r1 = juger(d);
  const regle = (r, cible) => r.findings.filter((f) => f.cible.includes(cible)).map((f) => f.regle).join(",");
  check("rouge LO-1 — un lien vers un livrable jamais écrit est bloquant", regle(r1, "Jamais ecrit") === "LO-1");
  check("rouge LO-2 — un livrable renommé par git sans renvoi est retrouvé par l'histoire", regle(r1, "Avant git") === "LO-2"
    && r1.findings.find((f) => f.cible.includes("Avant git")).vers.endsWith("Apres git - 20260101e.md"));
  check("rouge LO-2 — un livrable rangé sous le même nom est retrouvé par son nom", regle(r1, "Range") === "LO-2"
    && r1.findings.find((f) => f.cible.includes("Range")).vers.includes("/old/"));
  check("avertissement LO-3 — un livrable renommé avec renvoi au journal ne fait pas échouer", regle(r1, "Avant renvoi") === "LO-3");
  check("vert — lien présent, gabarit « … », lien relatif et bloc de code ne sont pas jugés",
    regle(r1, "Present") === "" && regle(r1, "…") === "" && regle(r1, "Dans un bloc") === "" && r1.findings.length === 4);
  check("verdict FAIL tant qu'un LO-1 ou un LO-2 reste", r1.verdict === "FAIL");

  const r2 = juger(d, { corriger: true });
  const apres = readFileSync(join(d, ...synthese.split("/")), "utf8");
  check("--corriger réécrit les 3 liens retrouvés et laisse le lien sans cible", r2.mesure.corriges === 3 && r2.findings.length === 1
    && r2.findings[0].regle === "LO-1" && r2.reecrits.length === 1);
  check("--corriger garde la forme : barres obliques inverses, %20, fins de ligne CRLF",
    apres.includes("`output" + BS + "03-etudes" + BS + "Digit-AI - Etude - Apres git - 20260101e.md`")
    && apres.includes("](output/03-etudes/old/Digit-AI%20-%20Etude%20-%20Range%20-%2020260101c.md)")
    && apres.includes("`output/03-etudes/Digit-AI - Etude - Apres renvoi - 20260101f.md`")
    && apres.split("\r\n").length === 11);

  writeFileSync(join(d, ...synthese.split("/")), apres.replace(/- absent : [^\r\n]*/, "- absent : retiré"), "utf8");
  check("vert — une fois le lien sans cible retiré, PASS", juger(d).verdict === "PASS");
} finally {
  rmSync(d, { recursive: true, force: true });
}

check("liensDe ignore un chemin coupé par un saut de ligne", liensDe("`output/03-etudes/A -\nB - 20260101a.md`").length === 0);
check("dansLaForme encode les accents quand l'original les encodait", dansLaForme("output/%C3%89tude%20-%2020260101a.md", "lien", "output/old/Étude - 20260101a.md")
  === "output/old/%C3%89tude%20-%2020260101a.md");
console.log(`oracle-liens-output : ${pass} PASS, ${fail} FAIL — cas rouges : lien sans cible (LO-1), renommage sans renvoi (LO-2)`);
process.exit(fail ? 1 : 0);
