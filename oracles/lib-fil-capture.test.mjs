#!/usr/bin/env node
/**
 * lib-fil-capture.test.mjs — recette de `lib-fil-capture.mjs` (ISTO 3.2, vague B, TF-3358), dans les deux sens.
 *
 * Chaque cas de tolérance est joué 2 fois : la règle d'avant (celle des 2 lecteurs du pilot au 24/12/2026, recopiée ici) y dit
 * « sans fil », la règle d'aujourd'hui y lit la ligne. Un cas que l'ancienne règle lisait déjà ne prouverait rien de la correction.
 * Les cas rouges tiennent l'autre sens : ce qui n'est pas un fil ne le devient pas.
 * Aucune donnée réelle : les captures sont fabriquées ici, et le modèle `gabarits/CAPTURE-PRODUIT.md` est lu tel qu'il naît.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lignesDuFil, capturePorteUnFil } from "./lib-fil-capture.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
function check(nom, fn) {
  try { fn(); pass++; console.log(`  [PASS] ${nom}`); }
  catch (e) { fail++; console.log(`  [FAIL] ${nom} — ${e.message}`); }
}
const egal = (obtenu, attendu, quoi = "") => {
  if (JSON.stringify(obtenu) !== JSON.stringify(attendu)) throw new Error(`${quoi ? quoi + " : " : ""}attendu ${JSON.stringify(attendu)}, obtenu ${JSON.stringify(obtenu)}`);
};

/** La règle d'avant, telle que `hook-ouverture.mjs` et `premier-coup-juste.mjs` la portaient au départ de l'intégration. */
const regleDAvant = (texte) => {
  const section = (String(texte).split(/^##[ \t]+Le fil[ \t]*\r?$/m)[1] || "").split(/^##[ \t]/m)[0];
  return /^\|[ \t]*F\d+[ \t]*\|/m.test(section);
};

const ENTETE = "| N° | Partie prenante | Pièce servie | Stratégie | Tactique | Opérations |\n|---|---|---|---|---|---|";
const capture = (titre, lignes, suite = "## La mesure d'usage\n\nrien\n") => `# Capture\n\n## Les pièces\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n${titre}\n\n${ENTETE}\n${lignes}\n\n${suite}`;
const LIGNE = (id) => `| ${id} | l'utilisateur | usage | un effet | un choix | 2 exigences |`;

// — le cas de base, que la règle d'avant lisait déjà —
check("VERT — `| F1 |` sous `## Le fil` : une ligne, lue par les 2 règles", () => {
  const t = capture("## Le fil", LIGNE("F1"));
  egal([lignesDuFil(t), capturePorteUnFil(t), regleDAvant(t)], [["F1"], true, true]);
});
check("VERT — plusieurs lignes : identifiants distincts, dans l'ordre ; une ligne révisée ne compte pas 2 fois", () => {
  const t = capture("## Le fil", [LIGNE("F1"), LIGNE("F2"), LIGNE("F2 (révisée le 24/12/2026)"), LIGNE("F10")].join("\n"));
  egal(lignesDuFil(t), ["F1", "F2", "F10"]);
});

// — la tolérance de T9 : chaque cas était « sans fil » pour la règle d'avant —
const TOLERANCES = [
  ["un identifiant en gras", capture("## Le fil", LIGNE("**F1**")), ["F1"]],
  ["un identifiant en code", capture("## Le fil", LIGNE("`F1`")), ["F1"]],
  ["une ligne révisée seule", capture("## Le fil", LIGNE("F2 (révisée)")), ["F2"]],
  ["un identifiant suivi de « bis »", capture("## Le fil", LIGNE("F2bis")), ["F2"]],
  ["un identifiant en minuscule", capture("## Le fil", LIGNE("f3")), ["F3"]],
  ["un titre numéroté", capture("## 3. Le fil", LIGNE("F1")), ["F1"]],
  ["un titre clos par deux-points", capture("## Le fil :", LIGNE("F1")), ["F1"]],
  ["un titre en gras", capture("## **Le fil**", LIGNE("F1")), ["F1"]],
  ["un titre sans majuscule", capture("## le fil", LIGNE("F1")), ["F1"]],
  ["un titre de niveau 3", capture("### Le fil", LIGNE("F1"), "### La mesure d'usage\n\nrien\n"), ["F1"]],
  ["un titre de niveau 1", capture("# Le fil", LIGNE("F1"), "# La mesure d'usage\n\nrien\n"), ["F1"]],
  ["des fins de ligne CRLF et un titre suivi d'espaces", capture("## Le fil  ", LIGNE("**F1**")).replace(/\n/g, "\r\n"), ["F1"]],
];
for (const [nom, texte, attendu] of TOLERANCES) {
  check(`ROUGE → VERT — ${nom} : « sans fil » pour la règle d'avant, lu aujourd'hui`, () => {
    egal(regleDAvant(texte), false, "la règle d'avant");
    egal([lignesDuFil(texte), capturePorteUnFil(texte)], [attendu, true]);
  });
}

// — l'autre sens : ce qui n'est pas un fil ne le devient pas —
check("ROUGE — aucune section « Le fil » : null, et la capture ne porte pas de fil", () => {
  const t = "# Capture\n\n## Les pièces\n\n| F1 | une ligne ailleurs |\n";
  egal([lignesDuFil(t), capturePorteUnFil(t)], [null, false]);
});
check("ROUGE — une section sans ligne F-n (texte à remplir seul) : tableau vide, pas de fil", () => {
  const t = capture("## Le fil", "| *(à remplir)* | — | — | — | — | — |");
  egal([lignesDuFil(t), capturePorteUnFil(t)], [[], false]);
});
check("ROUGE — une ligne F1 rangée après la section (titre de même niveau) ne vaut pas fil", () => {
  const t = capture("## Le fil", "| *(à remplir)* | — | — | — | — | — |", "## La mesure d'usage\n\n| F1 | ailleurs | x |\n");
  egal(capturePorteUnFil(t), false);
});
check("ROUGE — un titre de niveau supérieur ferme la section : la ligne qui le suit n'est pas lue", () => {
  const t = capture("### Le fil", "| *(à remplir)* | — | — | — | — | — |", "## Autre section\n\n| F1 | ailleurs | x |\n");
  egal(capturePorteUnFil(t), false);
});
check("VERT — un sous-titre ne ferme pas la section : la ligne rangée sous lui est lue", () => {
  const t = capture("## Le fil", "| *(à remplir)* | — | — | — | — | — |", "### Révisions\n\n| F1 | l'utilisateur | usage | x | y | z |\n\n## La mesure d'usage\n");
  egal(lignesDuFil(t), ["F1"]);
});
check("ROUGE — une première cellule qui commence par F sans nombre (« Fiche », « F », « Fil 1 ») n'est pas une ligne du fil", () => {
  const t = capture("## Le fil", ["| Fiche | a | b | c | d | e |", "| F | a | b | c | d | e |", "| Fil 1 | a | b | c | d | e |"].join("\n"));
  egal([lignesDuFil(t), capturePorteUnFil(t)], [[], false]);
});
check("ROUGE — un identifiant hors de la première cellule, ou hors d'un tableau, n'est pas une ligne du fil", () => {
  const t = capture("## Le fil", "| une partie prenante | F1 | b | c | d | e |\n\nF1 sert l'usage.\n\n- F2 : une puce");
  egal(capturePorteUnFil(t), false);
});
check("ROUGE — un titre qui contient « le fil » sans l'être (« Le fil rouge », « Suivre le fil ») n'ouvre pas la section", () => {
  egal(lignesDuFil(capture("## Le fil rouge", LIGNE("F1"))), null);
  egal(lignesDuFil(capture("## Suivre le fil", LIGNE("F1"))), null);
});
check("ROUGE — une entrée vide, nulle ou qui n'est pas un texte ne lève pas : pas de fil", () => {
  egal([capturePorteUnFil(""), capturePorteUnFil(null), capturePorteUnFil(undefined), capturePorteUnFil(42)], [false, false, false, false]);
});

// — le modèle du pilot, tel qu'il naît puis rempli —
check("ROUGE → VERT — `gabarits/CAPTURE-PRODUIT.md` tel qu'il naît n'a aucune ligne F-n ; une ligne F1 écrite sous son en-tête le fait porter un fil", () => {
  const modele = readFileSync(join(ICI, "..", "gabarits", "CAPTURE-PRODUIT.md"), "utf8");
  egal(lignesDuFil(modele), [], "le modèle porte la section, sans ligne");
  const lignes = modele.split(/\r?\n/);
  const titre = lignes.findIndex((l) => /^##\s+Le fil\s*$/.test(l));
  const separateur = lignes.findIndex((l, i) => i > titre && /^\|\s*:?-+/.test(l));
  if (titre < 0 || separateur < 0) throw new Error("le modèle n'a plus de tableau sous « Le fil »");
  lignes.splice(separateur + 1, 0, "| F1 | l'utilisateur | usage | un effet | un choix | 2 exigences |");
  egal(lignesDuFil(lignes.join("\n")), ["F1"]);
});

console.log(`\nlib-fil-capture.test : ${pass} PASS, ${fail} FAIL — double sens : chaque tolérance reprise de T9 est « sans fil » pour la règle d'avant et lue aujourd'hui ; ce qui n'est pas un fil ne le devient pas (section absente, ligne hors section, titre voisin, identifiant sans nombre)`);
process.exit(fail ? 1 : 0);
