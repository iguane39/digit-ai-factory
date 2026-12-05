#!/usr/bin/env node
// compter-insecables — COMPTE LES ESPACES INSÉCABLES QU'UN FICHIER PORTE VRAIMENT, pour juger qu'une écriture les a gardés (TF-3071, leçon L-012, 05/12/2026).
//
// Le fait : l'outil d'écriture de fichiers de la session a remplacé, sans message, les espaces insécables U+00A0 et U+202F par des espaces ordinaires, alors que la règle d'un produit (Produit-82)
// compose les montants avec une espace insécable : des montants mal composés ont été écrits sans erreur, rattrapés par l'agent (RT-138). Un fichier relu à l'œil ne montre pas la différence :
// seul le compte des octets la montre. Ce script est le geste de relecture que la leçon prescrit après l'écriture d'un texte à insécables.
//
// Il ne devine rien : il compte U+00A0 (espace insécable), U+202F (espace fine insécable) et U+2007 (espace tabulaire insécable) par fichier, ainsi que leurs formes écrites (entités, échappements), et juge contre le nombre que l'AUTEUR attend
// (`--attendus N`, nombre d'insécables que son texte doit porter au moins). Sans `--attendus`, il informe et sort 0 : il n'accuse jamais un texte à espaces ordinaires, qui est légitime là où aucune règle
// n'exige l'insécable. Le nombre attendu vient de l'intention de l'auteur, donc aucun faux positif par construction ; ce qu'il ne juge pas : que l'insécable soit au BON endroit (avant « € », « % », « : »…).
//
//   node scripts/compter-insecables.mjs <fichier>... [--attendus N] [--json]
// Exit : 0 le compte tient (ou aucun seuil demandé) · 1 un fichier porte moins d'insécables qu'attendu · 2 usage ou fichier illisible.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Les insécables sont écrits en séquences d'échappement : le caractère littéral serait perdu par le geste même que ce script contrôle.
export const INSECABLES = [["U+00A0", " "], ["U+202F", " "], ["U+2007", " "]];

// Les deux remèdes que la leçon prescrit s'écrivent SANS le caractère : l'entité d'une page HTML (`&nbsp;`, `&#8239;`) et la séquence d'échappement d'un code ou d'un JSON (` `, ` `, `\xa0`).
// Ils comptent comme insécables portés, sinon le remède échouerait au contrôle qui le prescrit (TF-1013).
const FORMES_ECRITES = /&nbsp;|&#160;|&#xa0;|&#8239;|&#x202f;|&#8199;|&#x2007;|\\u00a0|\\u202f|\\u2007|\\xa0|\\u\{a0\}|\\u\{202f\}/gi;

/** Compte les insécables d'un texte : les caractères, par code, et les formes écrites (entités, échappements). */
export function compter(texte) {
  const par_code = {};
  let caracteres = 0;
  for (const [code, c] of INSECABLES) {
    const n = texte.split(c).length - 1;
    par_code[code] = n;
    caracteres += n;
  }
  const formes_ecrites = (texte.match(FORMES_ECRITES) || []).length;
  return { total: caracteres + formes_ecrites, caracteres, formes_ecrites, par_code };
}

/** Juge les fichiers contre un seuil facultatif ; rend { lignes, exit }. */
export function juger(fichiers, attendus = null) {
  const lignes = [];
  let exit = 0;
  for (const f of fichiers) {
    let brut;
    try { brut = readFileSync(resolve(f), "utf8"); } catch (e) { lignes.push({ fichier: f, erreur: e.message }); exit = Math.max(exit, 2); continue; }
    const c = compter(brut);
    const ligne = { fichier: f, ...c };
    if (attendus !== null) {
      ligne.attendus = attendus;
      ligne.verdict = c.total >= attendus ? "PASS" : "FAIL";
      if (ligne.verdict === "FAIL") exit = Math.max(exit, 1);
    }
    lignes.push(ligne);
  }
  return { lignes, exit };
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === resolve(fileURLToPath(import.meta.url)).toLowerCase()) {
  const a = process.argv.slice(2);
  const i = a.indexOf("--attendus");
  const attendus = i >= 0 ? Number(a[i + 1]) : null;
  const fichiers = a.filter((x, k) => !x.startsWith("--") && !(i >= 0 && k === i + 1));
  if (!fichiers.length || (attendus !== null && (!Number.isInteger(attendus) || attendus < 0))) {
    console.error("usage : node scripts/compter-insecables.mjs <fichier>... [--attendus N] [--json]   (N : entier, nombre d'insécables que le texte doit porter au moins)");
    process.exit(2);
  }
  const { lignes, exit } = juger(fichiers, attendus);
  if (a.includes("--json")) console.log(JSON.stringify({ lignes, exit }, null, 1));
  else {
    for (const l of lignes) {
      if (l.erreur) { console.error(`${l.fichier} : illisible (${l.erreur})`); continue; }
      const detail = INSECABLES.map(([code]) => `${code} ${l.par_code[code]}`).join(", ");
      console.log(`${l.fichier} : ${l.total} insécable(s) (${l.caracteres} caractère(s) : ${detail} ; ${l.formes_ecrites} forme(s) écrite(s) : entité ou échappement)${l.verdict ? ` — attendus ${l.attendus} : ${l.verdict}` : ""}`);
    }
    if (exit === 1) console.error("INSÉCABLES MANQUANTS : le texte écrit en porte moins que prévu — l'écriture les a remplacés par des espaces ordinaires ; réécrire avec les séquences d'échappement (\\u00a0, \\u202f) ou les entités (&nbsp;, &#8239;) et recompter.");
  }
  process.exit(exit);
}
