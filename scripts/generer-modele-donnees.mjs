#!/usr/bin/env node
// generer-modele-donnees.mjs — projette docs\projet\MODELE-DONNEES.md en MODELE-DONNEES.html
// (TF-0091). La source Markdown fait foi ; la vue est régénérée, jamais éditée.
// Déterministe, autonome (A1). La coquille est LUE dans le socle digit-ai-page-html par
// scripts/lib-socle-page.mjs (TF-1321, décision humaine D-13 (a) du 23/09/2026) : bascule de
// thème, repli des tableaux en cartes et composants du socle viennent avec elle. Socle
// introuvable : la vue n'est pas écrite, le script dit où il a cherché et sort en 2. Usage :
//   node scripts/generer-modele-donnees.mjs <chemin>\MODELE-DONNEES.md [--exiger-marquage]
// La vue écrite est jugée par check_html.py du socle (TF-3065) : verdict dit, remède à la source nommé pour chaque échec ;
// `--exiger-marquage` sort 1 sur un échec (sortie 0 par défaut).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { lireSource, mdVersHtml, svgBoites } from "./lib-vue-html.mjs";
import { rendreVue } from "./lib-socle-page.mjs";
import { cheminSkillsInstalles } from "./lib-config-installee.mjs";

const src = process.argv[2];
if (!src) { console.error("usage : generer-modele-donnees.mjs <MODELE-DONNEES.md>"); process.exit(2); }
const texte = readFileSync(src, "utf8");

// ---- TF-0647 : ON NE REND PAS UNE VUE DEPUIS UN GABARIT ----------------------------------------
//
// LE FAIT, mesure apres cinq runs et une mise en production. Les DEUX vues HTML produites par les
// scripts du pilot avaient ete generees A PARTIR DE SOURCES ENCORE VIDES, et portaient 40 et 43
// marqueurs `{...}` : du HTML soigne, rempli de trous, qu'aucun script n'avait refuse de rendre.
//
// Une vue FINIE fabriquee depuis une source VIDE est pire que pas de vue du tout : elle a la forme
// d'un livrable, elle se lit comme un livrable, et elle ne dit rien. C'est la meme fiction plausible
// que R-20 ter attrape cote fiche — attrapee ici a la source, avant qu'elle prenne l'apparence
// d'un resultat.
//
// LE REFUS EST BRUYANT ET NOMME LES MARQUEURS : un script qui se contenterait de rendre en
// silence laisserait le lecteur decouvrir les trous dans le HTML, c'est-a-dire trop tard.
{
  const marqueurs = [...new Set(texte.match(/\{[A-Z0-9ÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ_\- .|/]{2,60}\}/g) || [])];
  if (marqueurs.length) {
    console.error(`[REFUS TF-0647] ${src} porte encore ${marqueurs.length} marqueur(s) de gabarit — `
      + `rendre une vue depuis une source non instanciee fabrique de la fausse completude : du HTML `
      + `fini qui ne dit rien. Instancier la source d'abord. Ex. : ${marqueurs.slice(0, 4).join(", ")}`);
    process.exit(1);
  }
}

const { front, corps } = lireSource(texte);

// tables : blocs « ## Table : nom » ; liens : table « Liens sortants » du bloc
const tables = [], liens = [];
const blocs = [...corps.matchAll(/^## Table : (.+)$/gm)];
blocs.forEach((m, i) => {
  const nom = m[1].trim();
  if (/[{}]/.test(nom)) return; // placeholder de gabarit
  const fin = i + 1 < blocs.length ? blocs[i + 1].index : corps.length;
  const bloc = corps.slice(m.index, fin);
  // nb de colonnes décrites = lignes de données de la table AVANT « Liens sortants »
  const avantLiens = bloc.split(/Liens sortants/)[0];
  const nbCol = avantLiens.split(/\r?\n/).filter((r) =>
    /^\s*\|/.test(r) && !/^\s*\|[\s:|-]+\|?\s*$/.test(r) && !/^\s*\|\s*Colonne\b/.test(r)).length;
  tables.push({ id: nom, sous: `${nbCol} colonne(s)` });
  const lb = bloc.match(/Liens sortants\s*:?\s*$([\s\S]*)/m);
  if (lb) for (const r of lb[1].split(/\r?\n/)) {
    if (!/^\s*\|/.test(r) || /^\s*\|[\s:|-]+\|?\s*$/.test(r)) continue;
    const c = r.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
    if (c[0] === "Colonne" || c.length < 3 || /[{}]/.test(c.join(""))) continue;
    const cible = c[1].split(".")[0];
    liens.push({ de: nom, vers: cible, titre: `${c[0]} → ${c[1]} (${c[2]})` });
  }
});

// TF-2709 : la phrase d'instruction du gabarit (citation « > ») contient la formule d'exemption ; seul le CORPS la porte pour de bon.
const sansObjet = /sans objet — aucune persistance/i.test(corps.split(/\r?\n/).filter((l) => !/^\s*>/.test(l)).join("\n"));
const titre = (corps.match(/^# (.+)$/m) || [null, "Modèle de données"])[1].trim();
const svg = !sansObjet && tables.length >= 2 ? {
  label: `Diagramme du modèle : ${tables.length} tables, ${liens.length} lien(s)`,
  legende: `${tables.length} table(s), ${liens.length} lien(s) — colonne, cible et cardinalité de chaque flèche dans les tables « Liens sortants ».`,
  corps: svgBoites(tables, liens),
} : null;

const rendu = await rendreVue({
  titre, description: "Modèle de données — vue générée depuis MODELE-DONNEES.md, ancrée au schéma réel (R-26).",
  front, svg, corpsHtml: mdVersHtml(corps.replace(/^# .+$\r?\n/m, "")), source: texte,
  surtitre: "Digit-AI · Modèle de données",
});
if (rendu.absent) { console.error(`[SOCLE ABSENT] MODELE-DONNEES.html non écrite — ${rendu.absent}`); process.exit(2); }
const html = rendu.html;
const cible = join(dirname(src), "MODELE-DONNEES.html");
writeFileSync(cible, html);
console.log(`MODELE-DONNEES.html générée — ${tables.length} table(s), ${liens.length} lien(s)${sansObjet ? " (sans objet)" : ""}`);

// ---- TF-3065 (05/12/2026) : LA VUE PASSE LE CONTRÔLE DE PAGE QUE LE PILOT IMPOSE, ET DIT À LA SOURCE CE QUI LUI MANQUE ---------------------------------------------------------------------------
// Le fait (Produit-82, RT-130) : la vue générée échouait `check_html.py` sur L7, L10 et L18, avant comme après régénération, et le produit la tenait pour un défaut permanent qu'il ne pouvait pas
// corriger (sa règle interdit d'éditer une vue générée). Mesuré ici le 05/12/2026 sur une source de 4 tables sans chapeaux ni exemple de lecture : 5 échecs L7 et 2 échecs L10 (le chapeau et l'exemple
// sont ÉCRITS, jamais générés : L7 refuse un chapeau paraphrasé du titre, TF-0423). Le générateur ne peut donc pas les écrire ; il peut cesser de se taire. Il joue désormais `check_html.py` sur la vue
// qu'il vient d'écrire, rend le verdict, et nomme pour chaque échec le remède À LA SOURCE (MODELE-DONNEES.md). Une source conforme passe (banc : `scripts/generer-vues.test.mjs`). Le code de sortie
// reste 0 par défaut (des gestes existants régénèrent des sources en cours d'écriture) ; `--exiger-marquage` rend 1 sur un échec. Python ou `check_html.py` absent : le contrôle est dit NON JOUÉ, jamais PASS.
const REMEDES_SOURCE = {
  L7: "écrire, juste sous le titre `## …` du chapitre, une citation `> …` d'une phrase (40 caractères au moins) qui dit ce que le chapitre apprend : la vue la convertit en chapeau, elle ne l'invente jamais",
  L10: "écrire, sous le tableau du chapitre, un paragraphe `Exemple de lecture : …` (30 caractères au moins) qui lit UNE ligne à voix haute",
};
const REMEDE_AUTRE = "la règle est dite par `check_html.py` ; elle se lève dans MODELE-DONNEES.md (jamais dans la vue, régénérée) puis `node scripts/generer-modele-donnees.mjs` rejoue le contrôle";
{
  const check = [join(cheminSkillsInstalles(), "digit-ai-page-html", "scripts", "check_html.py"),
    join(dirname(fileURLToPath(import.meta.url)), "..", "..", "digit-ai-forge-agents", ".claude", "skills", "digit-ai-page-html", "scripts", "check_html.py")].find(existsSync);
  const python = ["python", "python3", "py"].find((bin) => { const r = spawnSync(bin, ["--version"], { encoding: "utf8" }); return !r.error && r.status === 0; });
  if (!check || !python) {
    console.error(`[MARQUAGE NON JOUÉ] ${!python ? "aucun interpréteur python" : "check_html.py introuvable (copie installée du socle ou dépôt frère digit-ai-forge-agents)"} — la vue n'est PAS jugée par le contrôle de page`);
  } else {
    const r = spawnSync(python, ["-X", "utf8", check, cible], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
    const sortie = (r.stdout || "") + (r.stderr || "");
    const verdict = (/^Verdict\s*:\s*(\w+)/m.exec(sortie) || [])[1] || "ILLISIBLE";
    const echecs = sortie.split(/\r?\n/).map((l) => /^\s+x\s+(\S+)\s+(.*)$/.exec(l)).filter(Boolean).map((m) => ({ regle: m[1], texte: m[2] }));
    if (verdict === "PASS") console.log("marquage PASS (check_html.py du socle)");
    else {
      console.error(`[VUE EN DÉFAUT] MODELE-DONNEES.html échoue check_html.py (${verdict}) : ${echecs.length} échec(s) bloquant(s). La vue vient d'être régénérée à l'identique de sa source : seule la SOURCE ${src} les lève.`);
      for (const e of echecs.slice(0, 12)) console.error(`  - ${e.regle} ${e.texte.slice(0, 200)}\n    remède à la source : ${REMEDES_SOURCE[e.regle] || REMEDE_AUTRE}`);
      if (echecs.length > 12) console.error(`  … et ${echecs.length - 12} autre(s) échec(s) : relancer \`python check_html.py MODELE-DONNEES.html\` pour la liste entière`);
      if (process.argv.includes("--exiger-marquage")) process.exit(1);
    }
  }
}
