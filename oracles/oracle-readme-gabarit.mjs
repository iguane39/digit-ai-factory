#!/usr/bin/env node
/**
 * oracle-readme-gabarit.mjs — UN README SE JUGE CONTRE LE GABARIT QU'UN CLIENT DÉCLARE, PAR UN ORACLE ENREGISTRÉ (TF-2868, retour Produit-81 du 23/11/2026).
 *
 * LE FAIT. Le 23/11/2026, le README de présentation d'un produit, écrit au gabarit du projet commun d'un client (un « En bref », neuf chapitres, la
 * référence GDE0101-R05), n'avait aucun oracle au registre : la session a écrit un contrôle temporaire, non enregistré, qui rendait un faux positif
 * corrigé à la main. Le guide du client liste 23 produits qui doivent le même README : chacun aurait réécrit le contrôle, avec son propre faux positif.
 * Le pilot n'a pas à connaître le gabarit d'un client (il vit dans le projet commun du client, dépôt privé) : il porte le JUGE, qui lit la structure
 * que le client déclare.
 *
 * LA DÉCLARATION (JSON, `schema: "pilot/readme-gabarit@1"`), écrite et versionnée par le projet commun du client :
 *   { "schema": "pilot/readme-gabarit@1", "id": "<référence du gabarit>", "titre_h1": true,
 *     "en_bref": { "titre": "En bref", "mots_max": 120 },
 *     "chapitres": [ "<titre du chapitre 1>", … ] }
 *
 * CE QUI SE JUGE (la forme, jamais la justesse du contenu) :
 *   RG1  le README commence par un titre de niveau 1 unique (quand `titre_h1` n'est pas faux) ;
 *   RG2  la section « En bref » existe, vient AVANT le premier chapitre, n'est pas vide et tient dans `mots_max` quand il est déclaré ;
 *   RG3  les chapitres déclarés figurent tous, comme titres de niveau 2, dans l'ordre déclaré, sans chapitre en trop ni doublon ;
 *   RG4  aucun chapitre n'est vide (au moins une ligne de texte, de tableau ou de liste) ;
 *   RG5  la déclaration elle-même est valide (schéma, liste de chapitres non vide, titres uniques) : sinon SKIP, jamais un verdict sur un gabarit illisible.
 * Les titres se comparent sans numérotation de tête (« 1. », « 3) ») ni casse ni accents, mais mot pour mot sinon : un chapitre renommé est un écart.
 *
 * NON JUGÉ : la justesse du contenu, la qualité de l'écriture (oracle-ecriture), les liens et les images du README, les titres de niveau 3 et suivants.
 *
 * Usage : node oracles/oracle-readme-gabarit.mjs <README.md> --gabarit <declaration.json> [--json]   |   --self-test
 * Exit : 0 PASS · 1 FAIL · 2 SKIP (déclaration ou fichier illisible, aucun verdict).
 */
import { readFileSync, existsSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

export const VERSION = "1.0.0";
const norm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/^\s*\d+\s*[.)\-–:]\s*/, "").replace(/[`*_]/g, "").replace(/\s+/g, " ").trim();
const mots = (t) => (String(t).match(/[\p{L}\p{N}'’-]+/gu) || []).length;

/** Les sections d'un README : { h1: [titres], sections: [{ titre, ligne, corps }] } (niveau 2 seulement ; les blocs de code sont ignorés). Pure. */
export function decouper(texte) {
  const lignes = String(texte).replace(/^﻿/, "").split(/\r?\n/);
  const h1 = [], sections = [];
  let enCode = false, courante = null;
  lignes.forEach((l, i) => {
    if (/^\s*(```|~~~)/.test(l)) { enCode = !enCode; if (courante) courante.corps.push(l); return; }
    if (!enCode) {
      const m1 = /^#\s+(\S.*?)\s*#*\s*$/.exec(l), m2 = /^##\s+(\S.*?)\s*#*\s*$/.exec(l);
      if (m1) { h1.push({ titre: m1[1], ligne: i + 1 }); courante = null; return; }
      if (m2) { courante = { titre: m2[1], ligne: i + 1, corps: [] }; sections.push(courante); return; }
    }
    if (courante) courante.corps.push(l);
  });
  return { h1, sections };
}

/** Valide la déclaration ; rend la liste des défauts (vide : valide). */
export function defautsDeclaration(d) {
  const f = [];
  if (!d || d.schema !== "pilot/readme-gabarit@1") f.push("schema « pilot/readme-gabarit@1 » attendu");
  if (!Array.isArray(d?.chapitres) || !d.chapitres.length || d.chapitres.some((c) => typeof c !== "string" || !c.trim())) f.push("« chapitres » doit être une liste non vide de titres");
  else if (new Set(d.chapitres.map(norm)).size !== d.chapitres.length) f.push("deux chapitres déclarés portent le même titre");
  if (!d?.en_bref || typeof d.en_bref.titre !== "string" || !d.en_bref.titre.trim()) f.push("« en_bref.titre » est requis");
  if (d?.en_bref?.mots_max !== undefined && !(Number.isInteger(d.en_bref.mots_max) && d.en_bref.mots_max > 0)) f.push("« en_bref.mots_max » doit être un entier positif");
  return f;
}

/** Juge un README (texte) contre une déclaration. Rend { verdict, findings, non_juge }. Pure. */
export function juger(texte, declaration) {
  const findings = [];
  const ok = (regle, message) => findings.push({ regle, statut: "PASS", message });
  const ko = (regle, message, ligne = null) => findings.push({ regle, statut: "FAIL", message, ...(ligne ? { ligne } : {}) });
  const defauts = defautsDeclaration(declaration);
  if (defauts.length) return { verdict: "SKIP", findings: [{ regle: "RG5", statut: "SKIP", message: `déclaration de gabarit invalide : ${defauts.join(" ; ")}` }], non_juge: NON_JUGE };
  const { h1, sections } = decouper(texte);
  const brefNorm = norm(declaration.en_bref.titre), declares = declaration.chapitres.map(norm);
  // RG1
  if (declaration.titre_h1 === false) ok("RG1", "titre de niveau 1 non exigé par la déclaration");
  else if (h1.length === 1) ok("RG1", `un seul titre de niveau 1 (« ${h1[0].titre} »)`);
  else ko("RG1", h1.length ? `${h1.length} titres de niveau 1 (lignes ${h1.map((x) => x.ligne).join(", ")}) : le README en porte un seul` : "aucun titre de niveau 1 : le README commence par son titre");
  // RG2
  const iBref = sections.findIndex((s) => norm(s.titre) === brefNorm);
  const iPremier = sections.findIndex((s) => declares.includes(norm(s.titre)));
  if (iBref < 0) ko("RG2", `la section « ${declaration.en_bref.titre} » manque`);
  else {
    const corps = sections[iBref].corps.join("\n").trim();
    if (!corps) ko("RG2", `la section « ${declaration.en_bref.titre} » est vide`, sections[iBref].ligne);
    else if (iPremier >= 0 && iBref > iPremier) ko("RG2", `la section « ${declaration.en_bref.titre} » vient après le premier chapitre : elle ouvre le README`, sections[iBref].ligne);
    else if (declaration.en_bref.mots_max && mots(corps) > declaration.en_bref.mots_max) ko("RG2", `la section « ${declaration.en_bref.titre} » compte ${mots(corps)} mots, ${declaration.en_bref.mots_max} au plus`, sections[iBref].ligne);
    else ok("RG2", `la section « ${declaration.en_bref.titre} » ouvre le README et n'est pas vide (${mots(corps)} mots)`);
  }
  // RG3
  const vus = sections.filter((s) => norm(s.titre) !== brefNorm);
  const vusNorm = vus.map((s) => norm(s.titre));
  const manquants = declaration.chapitres.filter((c) => !vusNorm.includes(norm(c)));
  const enTrop = vus.filter((s) => !declares.includes(norm(s.titre)));
  const doublons = vusNorm.filter((t, i) => vusNorm.indexOf(t) !== i);
  const ordreVu = vusNorm.filter((t) => declares.includes(t));
  const ordreAttendu = declares.filter((t) => ordreVu.includes(t));
  const horsOrdre = JSON.stringify(ordreVu) !== JSON.stringify(ordreAttendu);
  if (manquants.length || enTrop.length || doublons.length || horsOrdre) {
    ko("RG3", [
      manquants.length ? `chapitre(s) manquant(s) : ${manquants.map((c) => `« ${c} »`).join(", ")}` : "",
      enTrop.length ? `chapitre(s) hors gabarit : ${enTrop.map((s) => `« ${s.titre} » (ligne ${s.ligne})`).join(", ")}` : "",
      doublons.length ? `chapitre(s) en double : ${[...new Set(doublons)].join(", ")}` : "",
      horsOrdre ? `ordre des chapitres différent du gabarit (lu : ${ordreVu.join(" > ")})` : "",
    ].filter(Boolean).join(" ; "));
  } else ok("RG3", `les ${declares.length} chapitres déclarés figurent, dans l'ordre, sans chapitre en trop`);
  // RG4
  const vides = vus.filter((s) => declares.includes(norm(s.titre)) && !s.corps.join("\n").trim());
  if (vides.length) ko("RG4", `chapitre(s) vide(s) : ${vides.map((s) => `« ${s.titre} » (ligne ${s.ligne})`).join(", ")}`);
  else ok("RG4", "aucun chapitre déclaré n'est vide");
  return { verdict: findings.some((f) => f.statut === "FAIL") ? "FAIL" : "PASS", findings, non_juge: NON_JUGE };
}

export const NON_JUGE = [
  "la justesse du contenu de chaque chapitre : l'oracle juge la structure que le client déclare, pas ce qu'elle dit",
  "la qualité de l'écriture (oracle-ecriture), les liens, les images et les titres de niveau 3 et suivants",
  "que la déclaration reflète bien le gabarit du client : elle est écrite et tenue par son projet commun, le pilot ne la relit pas contre l'original",
];

// ---- recette embarquée -------------------------------------------------------------------------------------------------------
function autoTest() {
  let pass = 0, fail = 0;
  const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
  const veut = (c, m) => { if (!c) throw new Error(m); };
  const D = { schema: "pilot/readme-gabarit@1", id: "GAB-FICTIF-01", titre_h1: true, en_bref: { titre: "En bref", mots_max: 40 }, chapitres: ["Contexte", "Installation", "Utilisation"] };
  const bon = "# Produit fictif\n\n## En bref\n\nUn outil fictif qui range des fiches.\n\n## 1. Contexte\n\nPourquoi il existe.\n\n## Installation\n\n- étape 1\n\n## Utilisation\n\n| a | b |\n|---|---|\n| 1 | 2 |\n";
  const statut = (r, regle) => r.findings.find((f) => f.regle === regle)?.statut;
  check("verte — un README qui suit la déclaration (numérotation de tête tolérée) : PASS, 4 règles PASS", () => {
    const r = juger(bon, D);
    veut(r.verdict === "PASS" && r.findings.length === 4 && r.findings.every((f) => f.statut === "PASS"), JSON.stringify(r.findings));
  });
  check("verte — un titre de chapitre écrit dans un bloc de code n'est pas un chapitre, un chapitre en casse et accents différents passe", () => {
    const t = bon.replace("- étape 1", "```\n## Chapitre en trop dans du code\n```").replace("## Utilisation", "## UTILISATION");
    const r = juger(t, D);
    veut(r.verdict === "PASS", JSON.stringify(r.findings.filter((f) => f.statut !== "PASS")));
  });
  check("rouge — un chapitre manquant : RG3 FAIL le nomme", () => {
    const r = juger(bon.replace(/## Installation[\s\S]*?(?=## Utilisation)/, ""), D);
    veut(r.verdict === "FAIL" && statut(r, "RG3") === "FAIL" && /manquant.*Installation/.test(r.findings.find((f) => f.regle === "RG3").message), JSON.stringify(r.findings));
  });
  check("rouge — deux chapitres inversés : RG3 FAIL dit l'ordre ; un chapitre hors gabarit : RG3 FAIL le nomme avec sa ligne", () => {
    const inverse = bon.replace("## Installation\n\n- étape 1\n\n## Utilisation", "## Utilisation\n\nx\n\n## Installation\n\n- étape 1\n\n## Annexe").replace("| a | b |\n|---|---|\n| 1 | 2 |\n", "");
    const r = juger(inverse, D);
    const m = r.findings.find((f) => f.regle === "RG3").message;
    veut(statut(r, "RG3") === "FAIL" && /ordre des chapitres/.test(m) && /hors gabarit : « Annexe » \(ligne \d+\)/.test(m), m);
  });
  check("rouge — « En bref » manquant, vide, après le premier chapitre ou trop long : RG2 FAIL ; sans titre de niveau 1 : RG1 FAIL ; chapitre vide : RG4 FAIL", () => {
    veut(statut(juger(bon.replace("## En bref\n\nUn outil fictif qui range des fiches.\n\n", ""), D), "RG2") === "FAIL", "En bref manquant");
    veut(statut(juger(bon.replace("Un outil fictif qui range des fiches.", ""), D), "RG2") === "FAIL", "En bref vide");
    veut(statut(juger(bon.replace("## En bref\n\nUn outil fictif qui range des fiches.\n\n", "").replace("## Utilisation", "## En bref\n\nrésumé\n\n## Utilisation"), D), "RG2") === "FAIL", "En bref après un chapitre");
    veut(statut(juger(bon.replace("Un outil fictif qui range des fiches.", "mot ".repeat(41)), D), "RG2") === "FAIL", "En bref trop long");
    veut(statut(juger(bon.replace("# Produit fictif\n\n", ""), D), "RG1") === "FAIL", "sans H1");
    veut(statut(juger(bon.replace("Pourquoi il existe.", ""), D), "RG4") === "FAIL", "chapitre vide");
  });
  check("bornes — déclaration invalide : SKIP (RG5), jamais un verdict ; titres déclarés en double refusés", () => {
    veut(juger(bon, { schema: "autre" }).verdict === "SKIP", "schéma inconnu");
    veut(juger(bon, { ...D, chapitres: ["A", "a"] }).verdict === "SKIP", "doublon déclaré");
    veut(juger(bon, { ...D, chapitres: [] }).verdict === "SKIP", "liste vide");
  });
  check("bornes — la ligne de commande : PASS exit 0, FAIL exit 1, fichier absent exit 2", () => {
    const d = mkdtempSync(join(tmpdir(), "readme-gabarit-"));
    try {
      writeFileSync(join(d, "gabarit.json"), JSON.stringify(D)); writeFileSync(join(d, "bon.md"), bon); writeFileSync(join(d, "mauvais.md"), "# T\n\n## En bref\n\nx\n");
      const moi = fileURLToPath(import.meta.url);
      const lancer = (...a) => spawnSync(process.execPath, [moi, ...a], { encoding: "utf8" });
      veut(lancer(join(d, "bon.md"), "--gabarit", join(d, "gabarit.json")).status === 0, "PASS exit 0");
      veut(lancer(join(d, "mauvais.md"), "--gabarit", join(d, "gabarit.json")).status === 1, "FAIL exit 1");
      veut(lancer(join(d, "absent.md"), "--gabarit", join(d, "gabarit.json")).status === 2, "absent exit 2");
    } finally { rmSync(d, { recursive: true, force: true }); }
  });
  console.log(`\noracle-readme-gabarit (TF-2868) : ${pass} PASS, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
}


if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  const a = process.argv.slice(2);
  if (a.includes("--self-test")) autoTest();
  const i = a.indexOf("--gabarit");
  const fichier = a.find((x, k) => !x.startsWith("--") && a[k - 1] !== "--gabarit");
  if (!fichier || i < 0 || !a[i + 1]) { console.error("usage : node oracles/oracle-readme-gabarit.mjs <README.md> --gabarit <declaration.json> [--json]"); process.exit(2); }
  if (!existsSync(fichier) || !existsSync(a[i + 1])) { console.error(`oracle-readme-gabarit : fichier introuvable (${!existsSync(fichier) ? fichier : a[i + 1]})`); process.exit(2); }
  let declaration;
  try { declaration = JSON.parse(readFileSync(a[i + 1], "utf8")); } catch (e) { console.error(`oracle-readme-gabarit : déclaration illisible (${e.message})`); process.exit(2); }
  const r = juger(readFileSync(fichier, "utf8"), declaration);
  if (a.includes("--json")) console.log(JSON.stringify({ oracle: "oracle-readme-gabarit", version: VERSION, cible: resolve(fichier), gabarit: declaration.id || null, ...r }, null, 2));
  else { console.log(`oracle-readme-gabarit — ${fichier} contre ${declaration.id || a[i + 1]} : ${r.verdict}`); for (const f of r.findings) console.log(`  [${f.statut}] ${f.regle} — ${f.message}${f.ligne ? ` (ligne ${f.ligne})` : ""}`); }
  process.exit(r.verdict === "FAIL" ? 1 : r.verdict === "SKIP" ? 2 : 0);
}
