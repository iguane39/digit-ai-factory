#!/usr/bin/env node
/**
 * mesurer-longueur-fins-de-tour.test.mjs — la longueur des messages de fin de tour, dans les deux sens (TF-1552, D-350 (a)).
 *   VERT  : le dernier texte de l'assistant d'un tour est son message de fin ; un bloc de code ne compte pas ; un tour qui porte un
 *           Write est classé « a écrit » ; la médiane se rend sur un jeu à réponse connue ;
 *   ROUGE : le retour d'un hook de fin de tour ne ferme pas le tour (le message refusé ne compte pas, le message rendu ensuite compte) ;
 *           un tour hors période, un sous-agent et un résultat d'outil ne comptent pas ;
 *   BORNES : sans --depuis, ou avec une option inconnue, exit 2.
 * Transcriptions SYNTHÉTIQUES. Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { executer, compterMots, finsDeTour } from "./mesurer-longueur-fins-de-tour.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const att = (c, m) => { if (!c) throw new Error(m); };

const mots = (n) => Array.from({ length: n }, (_, i) => `mot${i}`).join(" ");
const humain = (t, ts) => ({ type: "user", timestamp: ts, message: { role: "user", content: t } });
const resultat = (ts) => ({ type: "user", timestamp: ts, message: { role: "user", content: [{ type: "tool_result", tool_use_id: "x", content: "ok" }] } });
const texte = (t, ts) => ({ type: "assistant", timestamp: ts, message: { role: "assistant", content: [{ type: "text", text: t }] } });
const outil = (nom, ts) => ({ type: "assistant", timestamp: ts, message: { role: "assistant", content: [{ type: "tool_use", id: "x", name: nom, input: {} }] } });
const J = "2026-12-20T10:00:0";

const T = mkdtempSync(join(tmpdir(), "longueur-fins-de-tour-"));
try {
  check("mots — un bloc de code fermé ne compte pas, un bloc non fermé compte", () => {
    att(compterMots("un deux trois") === 3, "3 mots");
    att(compterMots("un deux\n```text\nquatre cinq six\n```\ntrois") === 3, `bloc fermé : ${compterMots("un deux\n```text\nquatre cinq six\n```\ntrois")}`);
    att(compterMots("un deux\n```\nquatre cinq") === 5, "bloc non fermé");
  });

  check("tour — le dernier texte du tour est son message de fin, et un Write le classe « a écrit »", () => {
    const f = finsDeTour([humain("fais", J + "0Z"), texte(mots(10), J + "1Z"), outil("Write", J + "2Z"), resultat(J + "3Z"), texte(mots(40), J + "4Z"), humain("merci", J + "5Z"), texte(mots(7), J + "6Z")]);
    att(f.length === 2 && f[0].mots === 40 && f[0].a_ecrit === true && f[1].mots === 7 && f[1].a_ecrit === false, JSON.stringify(f));
  });

  check("ROUGE — le retour d'un hook ne ferme pas le tour : le message refusé ne compte pas", () => {
    const f = finsDeTour([humain("fais", J + "0Z"), outil("Edit", J + "1Z"), texte(mots(30), J + "2Z"), humain("Stop hook feedback:\nS1 — bloc absent", J + "3Z"), texte(mots(300), J + "4Z"), humain("ok", J + "5Z")]);
    att(f.length === 1 && f[0].mots === 300 && f[0].a_ecrit, JSON.stringify(f));
  });

  check("relevé — médianes connues, hors période et sous-agent écartés", () => {
    const P = join(T, "projects", "c--dev-produit");
    mkdirSync(join(P, "s1", "subagents"), { recursive: true });
    const l = (...x) => x.map((o) => JSON.stringify(o)).join("\n") + "\n";
    // 3 tours dans la période : 100 mots (a écrit), 300 mots (a écrit), 20 mots (sans écriture) ; 1 tour hors période de 900 mots.
    writeFileSync(join(P, "s1.jsonl"), l(
      humain("a", "2026-12-20T10:00:00Z"), outil("Write", "2026-12-20T10:00:01Z"), texte(mots(100), "2026-12-20T10:00:02Z"),
      humain("b", "2026-12-20T11:00:00Z"), outil("Edit", "2026-12-20T11:00:01Z"), texte(mots(300), "2026-12-20T11:00:02Z"),
      humain("c", "2026-12-20T12:00:00Z"), texte(mots(20), "2026-12-20T12:00:02Z"),
      humain("d", "2026-11-01T12:00:00Z"), texte(mots(900), "2026-11-01T12:00:02Z")));
    writeFileSync(join(P, "s1", "subagents", "agent.jsonl"), l(humain("x", "2026-12-20T10:00:00Z"), texte(mots(5000), "2026-12-20T10:00:02Z")));
    const r = executer(["--depuis", "2026-12-14", "--jusqu-au", "2026-12-28", "--transcripts", P, "--json"]);
    att(r.code === 0, r.sortie);
    const j = JSON.parse(r.sortie);
    att(j.tous_les_tours.tours === 3 && j.tous_les_tours.mediane === 100, `tous : ${JSON.stringify(j.tous_les_tours)}`);
    att(j.tours_qui_ont_ecrit.tours === 2 && j.tours_qui_ont_ecrit.mediane === 300 && j.tours_qui_ont_ecrit.part_au_dela_du_seuil_pct === 50, `écrits : ${JSON.stringify(j.tours_qui_ont_ecrit)}`);
    const t = executer(["--depuis", "2026-12-14", "--jusqu-au", "2026-12-28", "--transcripts", P]);
    att(t.code === 0 && /Tours qui ont écrit : 2 tour\(s\), médiane 300 mots/.test(t.sortie), t.sortie);
  });

  check("BORNES — sans --depuis, option inconnue et période vide sortent en 2", () => {
    att(executer([]).code === 2, "sans --depuis");
    att(executer(["--depuis", "2026-12-14", "--inconnue"]).code === 2, "option inconnue");
    att(executer(["--depuis", "2026-12-28", "--jusqu-au", "2026-12-14"]).code === 2, "période vide");
  });
} finally { rmSync(T, { recursive: true, force: true }); }

console.log(`\nlongueur des fins de tour : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
