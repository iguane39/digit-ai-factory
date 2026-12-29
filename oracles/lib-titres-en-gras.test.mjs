#!/usr/bin/env node
/**
 * lib-titres-en-gras.test.mjs — la lecture des titres de bloc en gras, partagée par `oracle-synthese` et `hook-restitution` (A-22, 29/12/2026, TF-3538).
 *
 * Le code est celui que `oracle-synthese.mjs` portait (D-325 (b), TF-3421, A-11), déplacé à l'octet près : ses tranches (`FORGE_CAS_SYNTHESE=3421`) le jugent de bout en bout.
 * Cette recette fige la lecture elle-même, en DOUBLE SENS : les formes qui se convertissent (le titre seul, le titre suivi de son contenu) et les témoins qui restent hors de la lecture
 * (une phrase en gras qui commence par un nombre, un titre non numéroté, des soulignés, un séparateur long, un bloc de code, une ligne qui n'est pas un titre de bloc).
 * Joué par `oracles/self-tests.mjs` (I2).
 */
import { titresDeBlocEnGras, BLOCS, NUM, BLOC_TRACES, BLOC_MESURE, RE_TITRE_OUVERTURE } from "./lib-titres-en-gras.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => {
  try { fn(); console.log(`  [PASS] ${nom}`); pass++; }
  catch (e) { console.log(`  [FAIL] ${nom} — ${e.message}`); fail++; }
};
const egal = (a, b, quoi) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${quoi} : attendu ${JSON.stringify(b)}, obtenu ${JSON.stringify(a)}`); };
const lu = (t) => titresDeBlocEnGras(t).texte;

console.log("lib-titres-en-gras — un titre de bloc en gras se lit comme en Markdown, en double sens (A-22)\n");

check("le module expose la lecture et les motifs de titre que les 2 fichiers partagent", () => {
  egal(typeof titresDeBlocEnGras, "function", "titresDeBlocEnGras");
  egal(BLOCS.length, 8, "les 8 blocs numérotés");
  for (const x of [NUM, BLOC_TRACES, BLOC_MESURE, RE_TITRE_OUVERTURE]) if (!x) throw new Error("motif absent");
});

check("un titre de bloc en gras, seul sur sa ligne, devient le même titre en Markdown (le point ou le deux-points final tombe)", () => {
  egal(lu("**4. Traité — avec sa preuve**"), "## 4. Traité — avec sa preuve", "titre seul");
  egal(lu("**3. Décisions attendues.**"), "## 3. Décisions attendues", "point dans le gras");
  egal(lu("**8. Prochaines actions** :"), "## 8. Prochaines actions", "deux-points après le gras");
  egal(lu("**9. Traces**"), "## 9. Traces", "le bloc 9");
});

check("un titre en gras suivi du contenu sur la même ligne devient le titre, puis le contenu sur la ligne d'après", () => {
  const r = titresDeBlocEnGras("Ouverture.\n\n**3. Décisions attendues.** Aucune.\n\n**1. En-tête** : quoi, quand.");
  egal(r.texte, "Ouverture.\n\n## 3. Décisions attendues\nAucune.\n\n## 1. En-tête\nquoi, quand.", "texte lu");
  egal(r.ajouts.length, 2, "lignes ajoutées par la lecture");
});

check("le titre Markdown, la prose et un texte sans gras sortent tels quels (la lecture est une équivalence, pas une règle de plus)", () => {
  for (const t of ["## 4. Traité\n\nTexte.", "Une phrase sans gras.", "", "Le point **4. Traité** est couvert dans la suite."]) egal(lu(t), t, JSON.stringify(t));
});

check("TÉMOINS — une phrase en gras qui commence par un nombre, un titre non numéroté, des soulignés, un séparateur long ou une ligne qui n'est pas un titre de bloc restent des lignes", () => {
  for (const t of ["**6 décisions exécutées**", "**Traité**", "__4. Traité__", "**4. Traité** — avec sa preuve", "**2. Deuxième étape**", "**4. Deuxième étape** : faire ceci", "**3 décisions attendues** : aucune", "- **4. Traité**", "> **4. Traité**", "| **4. Traité** |"])
    egal(lu(t), t, JSON.stringify(t));
});

check("TÉMOIN — un titre en gras dans un bloc de code délimité par des clôtures fermées reste du code", () => {
  const code = "Avant.\n\n```\n**4. Traité**\n```\n\nAprès.";
  egal(lu(code), code, "bloc de code");
  const ouvert = "Avant.\n\n```\n**4. Traité**\n";   // clôture jamais fermée : n'exclut rien
  egal(lu(ouvert), "Avant.\n\n```\n## 4. Traité\n", "clôture ouverte");
});

check("les fins de ligne CRLF sont gardées (la porte de la version stable juge un clone aux retours chariot)", () => {
  egal(lu("**4. Traité**\r\nTexte.\r\n"), "## 4. Traité\r\nTexte.\r\n", "CRLF");
});

console.log(`\nlib-titres-en-gras : ${pass} PASS, ${fail} FAIL — double sens : les formes lues et les témoins hors lecture`);
process.exit(fail ? 1 : 0);
