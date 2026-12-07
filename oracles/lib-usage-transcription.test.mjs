#!/usr/bin/env node
/**
 * lib-usage-transcription.test.mjs — recette de `lib-usage-transcription.mjs` (TF-3128, 07/12/2026).
 *
 * Vert : la déduplication garde la dernière ligne de chaque `message.id` ; les totaux comptent une réponse une fois ; les quatre lecteurs du pilot rendent
 * les MÊMES totaux sur la même transcription (fixture fictive, écrite dans un dossier temporaire). Rouge : l'addition ligne à ligne, qui gonfle, est
 * nommée et chiffrée ; un lecteur du pilot qui lit `message.usage` sans importer ce module est refusé (la copie locale de la déduplication ne revient pas).
 */
import { mkdtempSync, writeFileSync, rmSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { dedupliquerParReponse, jetonsDe, totauxUsage } from "./lib-usage-transcription.mjs";
import { mesurer } from "./lib-fiches-agents.mjs";
import { lireTranscription as lireCouts } from "../scripts/relever-couts.mjs";
import { lireTranscription as lireContexte, releverSession } from "../scripts/relever-contexte-sessions.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const egal = (a, b, quoi) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${quoi} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };

// Une transcription FICTIVE : la réponse m1 s'écrit sur 3 lignes (texte, appel d'outil, appel d'outil) qui répètent le même usage, sa sortie n'étant complète qu'à la dernière ;
// la réponse m2 sur 2 lignes ; la réponse m3 sur 1 ligne. Un tour humain ouvre la session.
const usage = (entree, cree, relu, sortie) => ({ input_tokens: entree, cache_creation_input_tokens: cree, cache_read_input_tokens: relu, output_tokens: sortie });
const ligne = (id, ts, u, extra = {}) => ({ type: "assistant", timestamp: ts, message: { id, model: "claude-sonnet-fictif", role: "assistant", content: [{ type: "text", text: "x" }], usage: u }, ...extra });
const LIGNES = [
  { type: "user", timestamp: "2026-12-07T10:00:00.000Z", message: { role: "user", content: "bonjour" } },
  ligne("m1", "2026-12-07T10:00:01.000Z", usage(10, 2000, 5000, 8)),
  ligne("m1", "2026-12-07T10:00:02.000Z", usage(10, 2000, 5000, 8)),
  ligne("m1", "2026-12-07T10:00:03.000Z", usage(10, 2000, 5000, 557)),
  ligne("m2", "2026-12-07T10:00:04.000Z", usage(5, 100, 7000, 20)),
  ligne("m2", "2026-12-07T10:00:05.000Z", usage(5, 100, 7000, 90)),
  ligne("m3", "2026-12-07T10:00:06.000Z", usage(1, 0, 7100, 300)),
];
// Les totaux ATTENDUS, à la main : m1 = 10+2000+5000 en entrée et 557 en sortie ; m2 = 5+100+7000 et 90 ; m3 = 1+0+7100 et 300.
const ENTREE = (10 + 2000 + 5000) + (5 + 100 + 7000) + (1 + 7100), SORTIE = 557 + 90 + 300;
// L'addition ligne à ligne, qui gonfle : chaque ligne compte en entier.
const naif = LIGNES.filter((l) => l.message?.usage).reduce((s, l) => { const j = jetonsDe(l.message.usage); return { entree: s.entree + j.entree, sortie: s.sortie + j.sortie }; }, { entree: 0, sortie: 0 });

check("vert — la déduplication garde la dernière ligne de chaque message.id, dans l'ordre de première apparition", () => {
  const d = dedupliquerParReponse(LIGNES.filter((l) => l.message?.usage));
  egal(d.map((l) => l.message.id), ["m1", "m2", "m3"], "identifiants");
  egal(d.map((l) => l.message.usage.output_tokens), [557, 90, 300], "sortie de la dernière ligne");
});
check("vert — un élément sans identifiant reste seul : deux lignes sans id ne se confondent pas", () => {
  egal(dedupliquerParReponse([{ message: { usage: {} } }, { message: { usage: {} } }]).length, 2, "lignes sans id");
});
check("vert — les totaux comptent chaque réponse une fois", () => {
  const t = totauxUsage(LIGNES);
  egal([t.reponses, t.lignes_lues, t.entree, t.sortie, t.total], [3, 6, ENTREE, SORTIE, ENTREE + SORTIE], "totaux");
});
check("rouge — l'addition ligne à ligne gonfle, et l'écart se chiffre : la bonne mesure est strictement plus petite", () => {
  if (!(naif.entree > ENTREE && naif.sortie > SORTIE)) throw new Error(`l'addition ligne à ligne ne gonfle pas : ${JSON.stringify(naif)} contre ${ENTREE}/${SORTIE}`);
  const t = totauxUsage(LIGNES);
  if (t.entree === naif.entree || t.sortie === naif.sortie) throw new Error("le total dédoublonné égale l'addition naïve");
});
check("vert — un usage partiel ou absent vaut 0, jamais NaN", () => {
  egal(jetonsDe({ output_tokens: 7 }), { entree: 0, sortie: 7, relus: 0, crees: 0, total: 7 }, "usage partiel");
  egal(jetonsDe(undefined).total, 0, "usage absent");
});

// Les quatre lecteurs du pilot rendent les mêmes totaux.
const dossier = mkdtempSync(join(tmpdir(), "usage-transcription-"));
try {
  const fichier = join(dossier, "session.jsonl");
  writeFileSync(fichier, LIGNES.map((l) => JSON.stringify(l)).join("\n") + "\n", "utf8");
  check("vert — `lib-fiches-agents.mesurer` (jetons de la fiche d'un agent) rend les totaux de la bibliothèque", () => {
    const m = mesurer(LIGNES);
    egal([m.jetons_entree, m.jetons_sortie], [ENTREE, SORTIE], "fiche d'agent");
  });
  check("vert — `relever-couts.lireTranscription` rend 3 réponses, une par message.id, dont l'usage est celui de la dernière ligne", () => {
    const r = lireCouts(fichier).reponses;
    egal(r.length, 3, "réponses");
    egal(r.reduce((s, x) => s + jetonsDe(x.u).sortie, 0), SORTIE, "sortie");
  });
  check("vert — `relever-contexte-sessions.lireTranscription` rend 3 réponses, le contexte relu de chacune une fois", () => {
    const lu = lireContexte(LIGNES.map((l) => JSON.stringify(l)).join("\n"));
    egal(lu.reponses.length, 3, "réponses");
    egal(lu.reponses.reduce((s, x) => s + x.contexte, 0), ENTREE, "contexte relu");
    egal(lu.reponses.reduce((s, x) => s + x.sortie, 0), SORTIE, "sortie");
    if (typeof releverSession !== "function") throw new Error("releverSession absent");
  });
} finally { rmSync(dossier, { recursive: true, force: true }); }

// LA GARDE : aucun lecteur du pilot ne lit `message.usage` sans passer par la bibliothèque (rouge avant TF-3128 : quatre copies locales).
const SANS_TESTS = (f) => f.endsWith(".mjs") && !f.endsWith(".test.mjs");
const lecteurs = [];
for (const dossierCode of ["scripts", "oracles"]) {
  for (const f of readdirSync(join(RACINE, dossierCode)).filter(SANS_TESTS)) {
    if (f === "lib-usage-transcription.mjs") continue;
    const source = readFileSync(join(RACINE, dossierCode, f), "utf8");
    if (/\bmessage\??\.usage\b/.test(source)) lecteurs.push({ f: `${dossierCode}/${f}`, importe: /lib-usage-transcription\.mjs/.test(source) });
  }
}
check("rouge — aucun lecteur du pilot ne lit `message.usage` sans importer lib-usage-transcription.mjs (la copie locale de la déduplication ne revient pas)", () => {
  const sans = lecteurs.filter((l) => !l.importe).map((l) => l.f);
  if (sans.length) throw new Error(`lecteur(s) qui lisent message.usage sans la bibliothèque : ${sans.join(", ")}`);
});
check("vert — la garde voit les quatre lecteurs connus (elle ne passe pas à vide)", () => {
  const attendus = ["scripts/relever-flotte.mjs", "scripts/relever-couts.mjs", "scripts/relever-contexte-sessions.mjs", "oracles/lib-fiches-agents.mjs"];
  const manquants = attendus.filter((a) => !lecteurs.some((l) => l.f === a));
  if (manquants.length) throw new Error(`lecteur(s) connu(s) non vus par la garde : ${manquants.join(", ")}`);
});

console.log(`\nlib-usage-transcription : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
