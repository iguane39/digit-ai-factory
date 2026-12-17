#!/usr/bin/env node
/**
 * rejouer-livrables-recents.test.mjs — recette à DEUX SENS du rejeu des livrables récents (TF-3130).
 *
 * Le défaut que le rejeu éteint : un livrable remis PASS qui passe FAIL parce qu'une règle d'un oracle est née, sans que le
 * produit le sache. Les cas rouges prouvent qu'il est DIT ; les cas verts prouvent qu'il ne crie pas sans raison, qu'il
 * n'écrit rien dans `output\\` (lecture seule, par empreinte) et qu'il ne bloque jamais l'ouverture.
 *
 * Aucun oracle réel n'est joué : un lanceur factice (script écrit dans le dossier jetable) rend le verdict que le contenu
 * du livrable commande. La fidélité du lanceur réel est déclarée au `non_juge` du module, pas éprouvée ici.
 */
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, readdirSync, utimesSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, relative } from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { choisirLivrables, rejouer, lancerRejeu, declencherSiChange, lignesRejeu, cheminTrace, NON_JUGE } from "./rejouer-livrables-recents.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const T = mkdtempSync(join(tmpdir(), "rejeu-livrables-test-"));
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const att = (c, m) => { if (!c) throw new Error(m); };
const MAINTENANT = Date.parse("2026-12-07T12:00:00Z");
const jours = (n, ref = MAINTENANT) => new Date(ref - n * 86400000);

let n = 0;
/** Un dépôt jetable : `livrables` = [{ rel, contenu, age (jours), verdict (du compagnon, ou null = aucun compagnon) }]. */
const depot = (livrables, ref = MAINTENANT) => {
  const racine = join(T, `d${++n}`);
  for (const l of livrables) {
    const f = join(racine, ...l.rel.split("/"));
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, l.contenu ?? "texte\n", "utf8");
    utimesSync(f, jours(l.age ?? 1, ref), jours(l.age ?? 1, ref));
    if (l.verdict) {
      const c = join(racine, ".oracles", ...l.rel.split("/").slice(0, -1), `${l.rel.split("/").pop()}.oracles.json`);
      mkdirSync(dirname(c), { recursive: true });
      writeFileSync(c, JSON.stringify({ verdict: l.verdict }), "utf8");
    }
  }
  return racine;
};
const empreinte = (racine) => {
  const h = createHash("sha256");
  const marcher = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = join(d, e.name);
      if (e.isDirectory()) { marcher(p); continue; }
      if (p.endsWith("rejeu-livrables.json") || p.includes("rejeu-livrables.json.")) continue;
      h.update(relative(racine, p) + "\0" + readFileSync(p, "latin1") + "\0" + statSync(p).mtimeMs + "\0");
    }
  };
  marcher(racine);
  return h.digest("hex");
};
/** Le lanceur factice : FAIL si la copie porte « ROUGE », PASS sinon ; il note le chemin qu'on lui a donné. */
const vus = [];
const jouerFactice = (copie) => {
  vus.push(copie);
  const t = readFileSync(copie, "utf8");
  return /ROUGE/.test(t) ? { verdict: "FAIL", constats: ["Document imprimé : DP6 règle née le 06/12"] } : { verdict: "PASS", constats: [] };
};

try {
  const A = "output/04-plans/Digit-AI - Plan - Alpha";
  const parc = (ref = MAINTENANT) => depot([
    { rel: `${A} - 20261201a.md`, contenu: "vieille version ROUGE\n", age: 6, verdict: "PASS" },   // remplacée par la b : jamais rejouée
    { rel: `${A} - 20261205b.md`, contenu: "dernière version ROUGE\n", age: 2, verdict: "PASS" },   // PASS → FAIL attendu
    { rel: "output/04-plans/Digit-AI - Plan - Beta - 20261206a.md", contenu: "sain\n", age: 1, verdict: "PASS" },   // PASS → PASS
    { rel: "output/03-etudes/Digit-AI - Étude - Gamma - 20261110a.md", contenu: "ROUGE mais ancien\n", age: 27, verdict: "PASS" },   // hors des 7 jours
    { rel: "output/03-etudes/Digit-AI - Étude - Delta - 20261206b.md", contenu: "ROUGE sans verdict antérieur PASS\n", age: 1, verdict: "FAIL" },   // déjà FAIL : pas un passage
    { rel: "output/03-etudes/Digit-AI - Étude - Epsilon - 20261206c.md", contenu: "ROUGE sans compagnon\n", age: 1, verdict: null },
    { rel: "output/README.md", contenu: "ROUGE index\n", age: 1, verdict: "PASS" },
  ], ref);

  check("SÉLECTION — la dernière version de chaque livrable, des 7 derniers jours, au compagnon PASS ; le reste est écarté ET compté", () => {
    const { choisis, ecartes } = choisirLivrables(parc(), { jours: 7, maintenant: MAINTENANT });
    const noms = choisis.map((x) => x.rel.split("/").pop()).sort();
    att(noms.length === 2 && noms[0].endsWith("Alpha - 20261205b.md") && noms[1].endsWith("Beta - 20261206a.md"), `choisis : ${noms.join(" | ")}`);
    att(ecartes.sansCompagnon === 1 && ecartes.pasPass === 1, `écartés : ${JSON.stringify(ecartes)}`);
  });

  check("ROUGE→VERT — un livrable remis PASS qui passe FAIL est LISTÉ avec son constat ; un PASS qui reste PASS ne l'est pas", () => {
    const racine = parc();
    const t = rejouer({ racine, jouer: jouerFactice, maintenant: () => MAINTENANT, declencheur: "alpha 1 → 2" });
    att(t.rejoues === 2 && t.passes_a_fail.length === 1, `rejoués ${t.rejoues}, passés à FAIL ${t.passes_a_fail.length}`);
    const x = t.passes_a_fail[0];
    att(/Alpha - 20261205b\.md$/.test(x.fichier) && x.avant === "PASS" && x.apres === "FAIL", JSON.stringify(x));
    att(/DP6/.test(x.constats[0]), "le constat n'est pas porté");
    att(!t.passes_a_fail.some((f) => /Beta|Delta|Epsilon|Gamma|README/.test(f.fichier)), "un livrable sain, déjà FAIL, sans compagnon, ancien ou index est listé");
    att(t.non_rejoues.sans_compagnon === 1 && t.non_rejoues.dernier_verdict_pas_pass === 1, `non rejoués : ${JSON.stringify(t.non_rejoues)}`);
    att(existsSync(cheminTrace(racine)) && JSON.parse(readFileSync(cheminTrace(racine), "utf8")).passes_a_fail.length === 1, "la trace n'est pas écrite");
  });

  check("LECTURE SEULE — output\\ et les compagnons sont intacts (empreinte et dates), le lanceur ne reçoit qu'une COPIE hors du dépôt", () => {
    const racine = parc();
    const avant = empreinte(racine);
    vus.length = 0;
    rejouer({ racine, jouer: jouerFactice, maintenant: () => MAINTENANT });
    att(empreinte(racine) === avant, "le rejeu a modifié un fichier du dépôt");
    att(vus.length === 2 && vus.every((v) => !v.startsWith(racine) && /output[\\/]04-plans[\\/]/.test(v)), `copies jugées : ${vus.join(" ; ")}`);
    att(vus.every((v) => !existsSync(v)), "le miroir jetable n'est pas supprimé");
  });

  check("BORNÉ ET DIT — passé le budget, les livrables restants sont COMPTÉS non rejoués, jamais tus", () => {
    const racine = parc();
    let t0 = MAINTENANT;
    const horloge = () => (t0 += 40000);   // 40 s par lecture : le budget de 55 s tombe après le premier livrable
    const t = rejouer({ racine, jouer: jouerFactice, maintenant: horloge, budgetS: 55 });
    att(t.non_rejoues.faute_de_temps.length >= 1 && t.rejoues + t.non_rejoues.faute_de_temps.length === t.choisis, JSON.stringify([t.rejoues, t.non_rejoues.faute_de_temps.length, t.choisis]));
    att(/non rejoué\(s\) faute de temps/.test(lignesRejeu(cheminTrace(racine), { maintenant: Date.parse(t.fin) }).join("\n")), "l'ouverture ne dit pas ce que le budget a coupé");
  });

  check("ERREUR DU LANCEUR — un livrable que le lanceur n'a pas su juger n'est ni PASS ni FAIL : il est dit en erreur", () => {
    const racine = parc();
    const t = rejouer({ racine, jouer: () => ({ erreur: "sortie illisible (exit 9)" }), maintenant: () => MAINTENANT });
    att(t.rejoues === 0 && t.passes_a_fail.length === 0 && t.non_rejoues.en_erreur.length === 2, JSON.stringify(t.non_rejoues));
    att(/2 en erreur/.test(lignesRejeu(cheminTrace(racine), { maintenant: Date.parse(t.fin) }).join("\n")), "l'erreur n'est pas dite à l'ouverture");
  });

  check("OUVERTURE — la ligne dit le rejeu : PASS→FAIL listés ; « aucun » quand rien ne change ; vide sans trace ou trace de plus de 7 jours", () => {
    const racine = parc();
    att(lignesRejeu(cheminTrace(racine), { maintenant: MAINTENANT }).length === 0, "une ligne sans aucune trace");
    const t = rejouer({ racine, jouer: jouerFactice, maintenant: () => MAINTENANT });
    const l = lignesRejeu(cheminTrace(racine), { maintenant: Date.parse(t.fin) });
    att(/1 livrable\(s\) passé\(s\) de PASS à FAIL/.test(l[0]) && /Alpha - 20261205b\.md/.test(l[1]) && /DP6/.test(l[1]), l.join(" / "));
    const sain = depot([{ rel: "output/04-plans/Digit-AI - Plan - Zeta - 20261206a.md", contenu: "sain\n", age: 1, verdict: "PASS" }]);
    const ts = rejouer({ racine: sain, jouer: jouerFactice, maintenant: () => MAINTENANT });
    att(/aucun passé de PASS à FAIL/.test(lignesRejeu(cheminTrace(sain), { maintenant: Date.parse(ts.fin) })[0]), "le « aucun » n'est pas dit");
    att(lignesRejeu(cheminTrace(racine), { maintenant: Date.parse(t.fin) + 8 * 86400000 }).length === 0, "une trace de 8 jours est encore dite");
  });

  check("DÉCLENCHEMENT — seul un changement d'empreinte lance le rejeu, détaché ; le verrou d'un rejeu vivant l'empêche de doubler", () => {
    const racine = depot([{ rel: "output/a.md", verdict: "PASS" }]);
    const appels = [];
    const spawner = (cmd, args, opt) => { appels.push({ cmd, args, opt }); return { pid: 4242, unref() {}, on() {} }; };
    for (const v of ["inchange", "premiere_consignation", "absent"]) {
      att(!declencherSiChange(v, { racine, spawner }).lance, `le verdict « ${v} » lance un rejeu`);
    }
    att(appels.length === 0, "un rejeu est parti sans changement");
    const l = declencherSiChange("change", { racine, spawner, declencheur: "alpha aaa → bbb" });
    att(l.lance && l.pid === 4242 && appels.length === 1, JSON.stringify(l));
    att(appels[0].opt.detached === true && appels[0].opt.stdio === "ignore" && appels[0].opt.windowsHide === true, "le rejeu n'est pas détaché et sans fenêtre");
    att(appels[0].args.includes("--executer") && appels[0].args.includes("alpha aaa → bbb"), "le déclencheur ne voyage pas");
    writeFileSync(`${cheminTrace(racine)}.verrou`, JSON.stringify({ pid: process.pid, ts: new Date().toISOString() }), "utf8");
    const bis = lancerRejeu({ racine, spawner });
    att(!bis.lance && bis.raison === "en-cours" && appels.length === 1, "un rejeu vivant n'empêche pas le suivant");
    const perime = lancerRejeu({ racine, spawner, maintenant: Date.now() + 10 * 60000 });
    att(perime.lance, "un verrou périmé bloque encore");
    const sansPid = lancerRejeu({ racine: depot([{ rel: "output/b.md" }]), spawner: () => ({}) });
    att(!sansPid.lance && /pas de pid/.test(sansPid.erreur), "un lancement sans processus n'est pas dit");
  });

  check("DE BOUT EN BOUT — au changement d'empreinte, l'ouverture lance le rejeu DÉTACHÉ sans l'attendre, et la trace liste le passage PASS→FAIL", () => {
    // Le rejeu détaché juge la fenêtre de 7 jours sur l'horloge RÉELLE : les dates des livrables partent d'elle, non de MAINTENANT (fixe au 07/12/2026), sinon le cas pourrit en 7 jours (TF-3263).
    const racine = parc(Date.now());
    const skills = join(T, "skills-e2e"), journal = join(T, "etat-e2e", "empreintes.json");
    mkdirSync(join(skills, "alpha"), { recursive: true });
    writeFileSync(join(skills, "alpha", "SKILL.md"), "# alpha v1\n", "utf8");
    const faux = join(T, "faux-run-oracles.mjs");
    writeFileSync(faux, [
      "import { readFileSync } from 'node:fs';",
      "const t = readFileSync(process.argv[2], 'utf8');",
      "const rouge = /ROUGE/.test(t);",
      "console.log(JSON.stringify({ verdict: rouge ? 'FAIL' : 'PASS', resultats: rouge ? [{ domaine: 'Document imprimé', verdict: 'FAIL', detail: 'DP6 règle née le 06/12' }] : [] }));",
    ].join("\n"), "utf8");
    const env = { ...process.env, FORGE_REJEU_RUNNER: faux };
    const relever = () => spawnSync(process.execPath, [join(ICI, "relever-empreintes-skills.mjs"), "--skills", skills, "--journal", journal, "--sans-socle", "--lancer-rejeu", racine], { encoding: "utf8", env });
    const r1 = relever();
    att(/première fois/.test(r1.stdout) && !/LANCÉ/.test(r1.stdout), `première consignation : ${r1.stdout}`);
    const r2 = relever();
    att(/aucune montée de version/.test(r2.stdout) && !/LANCÉ/.test(r2.stdout), `sans changement : ${r2.stdout}`);
    att(!existsSync(cheminTrace(racine)), "un rejeu est parti sans changement");
    writeFileSync(join(skills, "alpha", "SKILL.md"), "# alpha v2\n", "utf8");
    const t0 = Date.now();
    const r3 = relever();
    const dureeMs = Date.now() - t0;
    att(/RÈGLES DU SOCLE CHANGÉES/.test(r3.stdout) && /LANCÉ en arrière-plan/.test(r3.stdout), `au changement : ${r3.stdout}`);
    att(dureeMs < 20000, `le relevé a attendu le rejeu (${dureeMs} ms)`);
    let trace = null;
    for (let i = 0; i < 100 && !trace; i++) {
      if (existsSync(cheminTrace(racine))) { try { trace = JSON.parse(readFileSync(cheminTrace(racine), "utf8")); } catch { trace = null; } }
      if (!trace) spawnSync(process.execPath, ["-e", "setTimeout(()=>{},150)"]);
    }
    att(trace && trace.passes_a_fail.length === 1 && /Alpha - 20261205b\.md$/.test(trace.passes_a_fail[0].fichier), `trace : ${JSON.stringify(trace && trace.passes_a_fail)}`);
    att(/alpha .* → /.test(trace.declencheur || ""), `déclencheur non consigné : ${trace.declencheur}`);
    att(!existsSync(`${cheminTrace(racine)}.verrou`), "le verrou reste après la fin du rejeu");
    const r4 = relever();
    att(/passé\(s\) de PASS à FAIL/.test(r4.stdout) && /Alpha - 20261205b\.md/.test(r4.stdout), `l'ouverture suivante ne dit pas le rejeu : ${r4.stdout}`);
  });

  check("CÂBLAGE — le hook d'ouverture demande le rejeu pour le dossier où la session s'ouvre (une affordance non câblée n'existe pas)", () => {
    const hook = readFileSync(join(ICI, "..", "oracles", "hook-ouverture.mjs"), "utf8");
    att(/spawnSync\(process\.execPath, \[relever, "--lancer-rejeu", process\.cwd\(\)\]/.test(hook), "le hook n'appelle pas le relevé avec --lancer-rejeu <dossier courant>");
    att(/relever-empreintes-skills\.mjs/.test(hook), "le hook n'appelle plus le relevé des empreintes");
  });

  check("LES LIMITES sont DÉCLARÉES : copie jugée, livrables sans PASS antérieur, 7 jours", () => {
    att(NON_JUGE.length === 3 && NON_JUGE.some((l) => /COPIE/.test(l)) && NON_JUGE.some((l) => /PASS/.test(l)) && NON_JUGE.some((l) => /7 jours/.test(l)), JSON.stringify(NON_JUGE));
  });
} finally {
  try { rmSync(T, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* verrou toléré */ }
}

console.log(`\nrejouer-livrables-recents (TF-3130) : ${pass} PASS, ${fail} FAIL — cas rouges : PASS→FAIL listé avec son constat, erreur du lanceur dite, budget coupé dit, rejeu non lancé sans changement`);
process.exit(fail ? 1 : 0);
