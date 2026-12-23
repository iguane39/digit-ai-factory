#!/usr/bin/env node
/**
 * lib-lecture-flux.test.mjs — la lecture en flux d'une transcription, dans les deux sens (TF-3332, ACT-01).
 *   VERT  : chaque ligne non vide est rendue une fois, dernière ligne sans saut comprise ; un caractère multi-octets coupé par la
 *           frontière d'un bloc se relit entier ; le filtre `contient` ne décode que les lignes qui portent ses chaînes ;
 *           un fichier de plus de 512 Mo se lit en entier, sans jamais devenir une chaîne ;
 *   ROUGE : la lecture d'avant (`readFileSync(…, "utf8")`) lève ERR_STRING_TOO_LONG sur ce même fichier ; une ligne au-delà de la
 *           borne est sautée et COMPTÉE ; un fichier absent rend une erreur dans le bilan, jamais une exception ;
 *   NOM   : un fichier sauté se dit par l'identifiant de session et sa taille, jamais par le dossier du projet.
 * Le cas de plus de 512 Mo écrit un fichier de ~540 Mio dans le dossier temporaire du système, le lit, puis le supprime : il se joue
 * une fois, ici, et sa durée est bornée (120 s) et dite.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, openSync, writeSync, closeSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { lireLignes, identifiantDeTranscription, noterSaut, lignesDesSauts, resumeLectures, LIGNE_MAX_OCTETS } from "./lib-lecture-flux.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const lire = (fichier, options) => { const l = []; const b = lireLignes(fichier, (t) => l.push(t), options); return { l, b }; };
const egal = (a, b, quoi) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${quoi} : ${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`); };

const T = mkdtempSync(join(tmpdir(), "lecture-flux-"));
try {
  check("vert — lignes non vides rendues une fois, ligne vide sautée, dernière ligne sans saut lue, retour chariot conservé", () => {
    const f = join(T, "petit.jsonl");
    writeFileSync(f, "a\n\nb\r\nc", "utf8");
    const { l, b } = lire(f);
    egal(l, ["a", "b\r", "c"], "lignes");
    if (b.lignes !== 3 || b.octets !== 7 || b.erreur !== null || b.lignes_trop_longues !== 0) throw new Error(JSON.stringify(b));
    writeFileSync(f, "", "utf8");
    egal(lire(f).l, [], "fichier vide");
  });

  check("vert — un caractère multi-octets coupé par la frontière d'un bloc se relit entier (blocs de 1 à 9 octets)", () => {
    const f = join(T, "accents.jsonl");
    const lignes = ["é\u00e8à", "日本語 😀 fin", "x", "ligne plus longue avec é et 😀 au milieu"];
    writeFileSync(f, lignes.join("\n") + "\n", "utf8");
    for (let bloc = 1; bloc <= 9; bloc++) egal(lire(f, { bloc }).l, lignes, `bloc de ${bloc} octets`);
  });

  check("vert — `contient` ne rend que les lignes qui portent toutes les chaînes, et les compte toutes", () => {
    const f = join(T, "filtre.jsonl");
    writeFileSync(f, ['{"type":"assistant","n":1}', '{"type":"user","n":2}', '{"type":"assistant","n":3,"é":1}'].join("\n") + "\n", "utf8");
    const { l, b } = lire(f, { contient: ['"assistant"', '"n":3'], bloc: 5 });
    egal(l, ['{"type":"assistant","n":3,"é":1}'], "lignes retenues");
    if (b.lignes !== 3) throw new Error(`${b.lignes} lignes comptées au lieu de 3`);
  });

  check("rouge — une ligne au-delà de la borne est sautée et comptée, les autres se lisent, même en dernière ligne sans saut", () => {
    const f = join(T, "longue.jsonl");
    const trop = "z".repeat(200);
    writeFileSync(f, ["avant", trop, "apres", trop].join("\n"), "utf8");
    for (const bloc of [7, 64, 4096]) {
      const { l, b } = lire(f, { ligneMax: 50, bloc });
      egal(l, ["avant", "apres"], `lignes lues (bloc ${bloc})`);
      if (b.lignes_trop_longues !== 2) throw new Error(`${b.lignes_trop_longues} ligne(s) comptée(s) trop longue(s) au lieu de 2 (bloc ${bloc})`);
    }
  });

  check("rouge — un fichier absent rend une erreur dans le bilan, sans exception ni rappel", () => {
    let rappels = 0;
    const b = lireLignes(join(T, "absent.jsonl"), () => { rappels++; });
    if (b.erreur !== "ENOENT" || rappels !== 0) throw new Error(`${JSON.stringify(b)}, ${rappels} rappel(s)`);
  });

  check("nom — un fichier sauté se dit par son identifiant de session et sa taille, jamais par le dossier du projet", () => {
    const projet = join(T, "projects", "c--dev-un-projet-reel");
    mkdirSync(join(projet, "aaaaaaaa-0000", "subagents"), { recursive: true });
    const session = join(projet, "aaaaaaaa-0000.jsonl"), agent = join(projet, "aaaaaaaa-0000", "subagents", "agent-x.jsonl");
    writeFileSync(session, "x".repeat(3 * 1048576)); writeFileSync(agent, "y");
    egal([identifiantDeTranscription(session), identifiantDeTranscription(agent)], ["aaaaaaaa-0000", "aaaaaaaa-0000/agent-x"], "identifiants");
    const sautes = [];
    noterSaut(sautes, session, "ERR_TEST"); noterSaut(sautes, agent, "ENOENT", null);
    const texte = lignesDesSauts({ sautes, lignes_trop_longues: 1 }).join("\n");
    if (/un-projet-reel|c--dev/.test(texte)) throw new Error(`le dossier du projet sort : ${texte}`);
    if (!/session aaaaaaaa-0000 · 3 Mo · ERR_TEST/.test(texte) || !/aaaaaaaa-0000\/agent-x · taille inconnue · ENOENT/.test(texte) || !/1 ligne\(s\) de plus de/.test(texte)) throw new Error(texte);
    egal(lignesDesSauts({ sautes: [], lignes_trop_longues: 0 }), [], "rien à dire");
    if (resumeLectures({ sautes, lignes_trop_longues: 1 }).fichiers_sautes !== 2) throw new Error("résumé");
    if (LIGNE_MAX_OCTETS < 64 * 1048576) throw new Error("borne de ligne trop basse pour une transcription réelle");
  });

  check("vert et rouge — un fichier de plus de 512 Mo : l'ancienne lecture échoue, la lecture en flux rend toutes ses lignes", () => {
    const f = join(T, "gros.jsonl");
    // 565 000 lignes de 1 001 octets (1 000 de JSON + saut) : ~539 Mio, soit plus que les 512 Mio de la borne d'une chaîne de V8 ;
    // 1 001 n'est pas un diviseur de la taille des blocs : des lignes sont coupées par leurs frontières.
    const N = 565000, LARGEUR = 1000;
    const ligne = (i) => { const tete = `{"i":${i},"x":"`, queue = '"}'; return tete + "a".repeat(LARGEUR - tete.length - queue.length) + queue + "\n"; };
    const debutEcriture = Date.now();
    const fd = openSync(f, "w");
    try {
      let lot = "";
      for (let i = 0; i < N; i++) { lot += ligne(i); if ((i + 1) % 4000 === 0 || i === N - 1) { writeSync(fd, lot); lot = ""; } }
    } finally { closeSync(fd); }
    const ecritureS = (Date.now() - debutEcriture) / 1000;
    // Rouge : la lecture d'avant.
    let avant = "aucune erreur";
    try { readFileSync(f, "utf8"); } catch (e) { avant = e.code || e.message; }
    if (avant !== "ERR_STRING_TOO_LONG") throw new Error(`la lecture d'avant devait lever ERR_STRING_TOO_LONG, elle a rendu : ${avant}`);
    // Vert : la lecture en flux.
    const debutLecture = Date.now();
    let vues = 0, derniere = null, somme = 0;
    const b = lireLignes(f, (t) => { vues++; derniere = t; somme += t.length; });
    const lectureS = (Date.now() - debutLecture) / 1000;
    if (b.erreur !== null || b.lignes_trop_longues !== 0) throw new Error(JSON.stringify(b));
    if (b.octets !== N * (LARGEUR + 1) || b.octets <= 536870912) throw new Error(`${b.octets} octets lus pour ${N * (LARGEUR + 1)} attendus (borne 536 870 912)`);
    if (vues !== N || somme !== N * LARGEUR) throw new Error(`${vues} lignes (${N} attendues), ${somme} caractères (${N * LARGEUR} attendus)`);
    if (JSON.parse(derniere).i !== N - 1) throw new Error(`dernière ligne : ${derniere.slice(0, 40)}`);
    console.log(`         fichier de ${Math.round(b.octets / 1048576)} Mio : écrit en ${ecritureS} s, lu en flux en ${lectureS} s (borne 120 s) ; ancienne lecture : ${avant}`);
    if (ecritureS + lectureS > 120) throw new Error(`durée ${ecritureS + lectureS} s au-delà de la borne de 120 s`);
  });
} finally {
  rmSync(T, { recursive: true, force: true });
}

console.log(`\nRecette lib-lecture-flux (TF-3332, ACT-01) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
