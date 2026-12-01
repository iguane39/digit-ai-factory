#!/usr/bin/env node
/**
 * env-masque.mjs — LIRE UN `.env` SANS EN MONTRER UNE VALEUR (décision humaine D-106 (b) du 29/10/2026).
 *
 * `oracles\hook-fichiers-env.mjs` refuse qu'une session lise ou affiche un `.env` : ce script est la voie
 * qu'il propose à la place. Il lit le fichier lui-même, et ne rend à la session que ce qui ne porte aucun
 * secret.
 *
 * Usage :
 *   node scripts\env-masque.mjs <fichier>           chaque valeur remplacée par ******** (vide : <vide>)
 *   node scripts\env-masque.mjs <fichier> --cles    la liste des seules clés, une par ligne
 *
 * Ce qui est rendu, ligne à ligne :
 *   · `CLE=valeur`, `export CLE=valeur` → `CLE=********` (ou `CLE=<vide>` si la valeur est vide : savoir qu'une
 *     clé n'est pas renseignée n'est pas un secret) ; la longueur de la valeur n'est jamais révélée ;
 *   · `# CLE=valeur` (clé commentée) → `# CLE=********` : une clé mise en commentaire est un secret tout autant ;
 *   · tout autre commentaire → `# …` : un commentaire libre peut porter une valeur, son texte n'est pas rendu ;
 *   · ligne vide → ligne vide ; ligne qui n'est pas une affectation → `<ligne non reconnue>`.
 * Avec `--cles` : les clés des affectations actives, sans les clés commentées.
 * Un fichier `.json`, `.config` ou `.publishsettings` se masque selon son format (TF-2971) : voir masquerJson et
 * masquerXml plus bas.
 *
 * Jamais une valeur sur la sortie standard ni sur la sortie d'erreur : les messages d'erreur ne citent que le
 * chemin donné. Exit 0 rendu · 1 usage ou fichier illisible.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const AFFECTATION = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_.\-]*)\s*=(.*)$/;
const COMMENTAIRE_AFFECTATION = /^\s*#\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_.\-]*)\s*=(.*)$/;

/** Rend le texte masqué d'un contenu de `.env` (ou, avec `cles`, la liste des clés). Pur : aucune lecture. */
export function masquer(contenu, { cles = false } = {}) {
  const lignes = String(contenu).replace(/^﻿/, "").split(/\r?\n/);
  if (lignes.length && lignes[lignes.length - 1] === "") lignes.pop();
  const sortie = [];
  for (const ligne of lignes) {
    const a = AFFECTATION.exec(ligne);
    if (a) {
      if (cles) sortie.push(a[1]);
      else sortie.push(`${a[1]}=${a[2].trim() === "" ? "<vide>" : "********"}`);
      continue;
    }
    if (cles) continue;
    const c = COMMENTAIRE_AFFECTATION.exec(ligne);
    if (c) { sortie.push(`# ${c[1]}=${c[2].trim() === "" ? "<vide>" : "********"}`); continue; }
    if (/^\s*#/.test(ligne)) { sortie.push("# …"); continue; }
    if (ligne.trim() === "") { sortie.push(""); continue; }
    sortie.push("<ligne non reconnue>");
  }
  return sortie.join("\n") + (sortie.length ? "\n" : "");
}

/**
 * Les fichiers de configuration à secrets hors `.env` (TF-2971, R-58 du 01/12/2026) : `local.settings*.json` et
 * `appsettings*.json` (JSON), `web.config` et `*.publishsettings` (XML). Même contrat : la structure se lit, jamais
 * une valeur.
 *   · JSON : chaque valeur feuille (chaîne, nombre, booléen) devient `"********"`, une chaîne vide `"<vide>"`, `null`
 *     reste `null` ; avec `cles`, les chemins pointés des feuilles (`Values.Cle`), un par ligne. Un JSON illisible
 *     (commentaires, virgule finale) rend `<JSON illisible : rien n'est rendu>` sans citer une ligne.
 *   · XML : chaque valeur d'attribut devient `********` (vide : `(vide)`, sans chevrons qui casseraient le
 *     balisage rendu), chaque texte d'élément non blanc `********`,
 *     chaque commentaire et chaque section CDATA `<!-- … -->` ; avec `cles`, `element@attribut` et les éléments à
 *     texte, une ligne par nom distinct.
 */
export const genreDe = (chemin) => /\.json(?:\.(?:example|sample|template))?$/i.test(chemin) ? "json"
  : /\.(?:config|publishsettings)(?:\.(?:example|sample|template))?$/i.test(chemin) ? "xml" : "env";

export function masquerJson(contenu, { cles = false } = {}) {
  let donnee;
  try { donnee = JSON.parse(String(contenu).replace(/^﻿/, "")); } catch { return "<JSON illisible : rien n'est rendu>\n"; }
  const chemins = [];
  const masque = (v, chemin) => {
    if (Array.isArray(v)) return v.map((x, i) => masque(x, `${chemin}[${i}]`));
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, masque(x, chemin ? `${chemin}.${k}` : k)]));
    chemins.push(chemin);
    if (v === null) return null;
    return v === "" ? "<vide>" : "********";
  };
  const sortie = masque(donnee, "");
  return cles ? chemins.join("\n") + (chemins.length ? "\n" : "") : JSON.stringify(sortie, null, 2) + "\n";
}

export function masquerXml(contenu, { cles = false } = {}) {
  let t = String(contenu).replace(/^﻿/, "");
  t = t.replace(/<!--[\s\S]*?-->/g, "<!-- … -->").replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "<!-- … -->");
  if (cles) {
    const noms = new Set();
    for (const m of t.matchAll(/<([A-Za-z_][\w.:\-]*)((?:\s+[\w.:\-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*\/?>/g)) {
      for (const a of m[2].matchAll(/([\w.:\-]+)\s*=/g)) noms.add(`${m[1]}@${a[1]}`);
    }
    for (const m of t.matchAll(/<([A-Za-z_][\w.:\-]*)[^>]*>([^<]*[^<\s][^<]*)<\/\1>/g)) noms.add(m[1]);
    return [...noms].join("\n") + (noms.size ? "\n" : "");
  }
  t = t.replace(/(<[A-Za-z_?][^>]*?>)/g, (balise) => balise.startsWith("<?")
    ? balise
    : balise.replace(/([\w.:\-]+\s*=\s*)("([^"]*)"|'([^']*)')/g, (_, a, q, d, s) => `${a}"${(d ?? s) === "" ? "(vide)" : "********"}"`));
  t = t.replace(/>([^<]*[^<\s][^<]*)</g, ">********<");
  return t.endsWith("\n") ? t : t + "\n";
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const cles = args.includes("--cles");
  const fichiers = args.filter((a) => !a.startsWith("--"));
  if (fichiers.length !== 1 || args.some((a) => a.startsWith("--") && a !== "--cles")) {
    process.stderr.write("usage : node scripts/env-masque.mjs <fichier> [--cles]\n");
    process.exit(1);
  }
  let contenu;
  try { contenu = readFileSync(fichiers[0], "utf8"); } catch {
    process.stderr.write(`env-masque : fichier illisible : ${fichiers[0]}\n`);
    process.exit(1);
  }
  const genre = genreDe(fichiers[0]);
  process.stdout.write(genre === "json" ? masquerJson(contenu, { cles }) : genre === "xml" ? masquerXml(contenu, { cles }) : masquer(contenu, { cles }));
}
