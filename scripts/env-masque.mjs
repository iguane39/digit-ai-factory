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
 *   node scripts\env-masque.mjs <f1> <f2>...        plusieurs fichiers en un appel (TF-3122) : un en-tête « ## <chemin> » précède chaque rendu
 *   node scripts\env-masque.mjs <f1> <f2>... --cle <NOM>   les seuls fichiers qui portent la clé NOM (clé active, exacte ou dernier segment d'un
 *                                                   chemin pointé), un chemin par ligne, jamais une valeur ; aucun porteur : un mot sur la sortie d'erreur, exit 0
 *
 * Ce qui est rendu, ligne à ligne :
 *   · `CLE=valeur`, `export CLE=valeur` → `CLE=********` (ou `CLE=<vide>` si la valeur est vide : savoir qu'une
 *     clé n'est pas renseignée n'est pas un secret) ; la longueur de la valeur n'est jamais révélée ;
 *   · `# CLE=valeur` (clé commentée) → `# CLE=********` : une clé mise en commentaire est un secret tout autant ;
 *   · tout autre commentaire → `# …` : un commentaire libre peut porter une valeur, son texte n'est pas rendu ;
 *   · ligne vide → ligne vide ; ligne qui n'est pas une affectation → `<ligne non reconnue>`.
 * Avec `--cles` : les clés des affectations actives, sans les clés commentées.
 * Un fichier `.json`, `.config` ou `.publishsettings` se masque selon son format (TF-2971) : voir masquerJson et
 * masquerXml plus bas. Une fiche d'accès locale (`ACCES-*.local.md`, TF-2990) rend ses comptes et ses rôles, et masque les colonnes
 * de mot de passe, secret, clé, jeton et mécanisme (masquerFiche) ; avec `--cles`, la liste des seuls identifiants.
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
  : /\.(?:config|publishsettings)(?:\.(?:example|sample|template))?$/i.test(chemin) ? "xml"
  : /(?:^|[\\/])acc[eè]s[\w\-]*\.local\.md(?:\.(?:example|sample|template))?$/i.test(chemin) ? "fiche" : "env";

/**
 * La fiche d'accès LOCALE d'un produit (`docs/projet/ACCES-TEST.local.md`, écrite par `generer-acces-local.mjs`, TF-2605) :
 * des tableaux Markdown dont les colonnes d'accès portent les VALEURS en clair (TF-2990, 05/12/2026 : un agent qui y cherchait
 * un compte de démonstration en a affiché 2 mots de passe). Se lit ici SANS valeur secrète : les comptes (colonne
 * « identifiant ») et tout le reste du tableau (rôle, adresse, essai de connexion) restent lisibles ; les colonnes de mot de
 * passe, secret, clé, jeton et mécanisme rendent `********` (`<vide>` quand la cellule est vide, la mention « non renseignée :
 * NOM » telle quelle, qui ne porte qu'un nom de variable). Le reste du fichier (bannière, titres, prose) passe tel quel.
 */
export const COLONNE_SECRETE = /mot de passe|motdepasse|password|secret|(?<![a-zà-ÿ])cl[ée]s?(?![a-zà-ÿ])|jeton|token|m[ée]canisme/i;
/** L'indice de la colonne du compte : « identifiant » ou « login » d'abord, « compte » ou « utilisateur » à défaut ; jamais une colonne de secret. */
export const colonneIdentifiant = (entetes) => {
  const sans = (re) => entetes.findIndex((e) => re.test(e) && !COLONNE_SECRETE.test(e));
  const i = sans(/identifiant|login/i);
  return i >= 0 ? i : sans(/compte|utilisateur/i);
};
const cellulesDe = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());

/** Les lignes de comptes d'une fiche : { entetes, cellules } par ligne de tableau (hors en-tête et séparateur). */
export function lignesDeFiche(contenu) {
  const lignes = [];
  let entetes = null;
  for (const l of String(contenu).replace(/^\uFEFF/, "").split(/\r?\n/)) {
    if (!l.trim().startsWith("|")) { entetes = null; continue; }
    const c = cellulesDe(l);
    if (entetes === null) { entetes = c; continue; }
    if (c.every((x) => /^:?-+:?$/.test(x))) continue;
    lignes.push({ entetes, cellules: c });
  }
  return lignes;
}

export function masquerFiche(contenu, { cles = false } = {}) {
  if (cles) {
    const ids = [];
    for (const { entetes, cellules } of lignesDeFiche(contenu)) {
      const i = colonneIdentifiant(entetes);
      if (i >= 0 && cellules[i] && !/^\(non renseign/i.test(cellules[i])) ids.push(cellules[i].replace(/`/g, ""));
    }
    return ids.join("\n") + (ids.length ? "\n" : "");
  }
  const sortie = [];
  let entetes = null;
  for (const l of String(contenu).replace(/^\uFEFF/, "").split(/\r?\n/)) {
    if (!l.trim().startsWith("|")) { entetes = null; sortie.push(l); continue; }
    const c = cellulesDe(l);
    if (entetes === null) { entetes = c; sortie.push(l); continue; }
    if (c.every((x) => /^:?-+:?$/.test(x))) { sortie.push(l); continue; }
    const neuves = c.map((x, i) => (entetes[i] && COLONNE_SECRETE.test(entetes[i])
      ? (x === "" ? "<vide>" : /^\(non renseign/i.test(x) ? x : "********") : x));
    sortie.push(`| ${neuves.join(" | ")} |`);
  }
  while (sortie.length && sortie[sortie.length - 1] === "") sortie.pop();
  return sortie.join("\n") + (sortie.length ? "\n" : "");
}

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

/** Le rendu masqué d'un contenu selon son genre (env, json, xml, fiche) ; avec `cles`, la liste des seules clés. */
export function rendre(chemin, contenu, { cles = false } = {}) {
  const genre = genreDe(chemin);
  return genre === "json" ? masquerJson(contenu, { cles }) : genre === "xml" ? masquerXml(contenu, { cles })
    : genre === "fiche" ? masquerFiche(contenu, { cles }) : masquer(contenu, { cles });
}

/**
 * Ce fichier porte-t-il la clé `nom` ? (TF-3122) Lu sur la liste des seules clés actives (celle de `--cles`), jamais sur une valeur : la clé est exacte, ou
 * le dernier segment d'un chemin pointé (`Values.Cle` JSON, `element@attribut` XML, `[n]` ôté). Une clé commentée ne compte pas.
 */
export function porteLaCle(chemin, contenu, nom) {
  const SEP = String.fromCharCode(10);
  return rendre(chemin, contenu, { cles: true }).split(SEP).filter(Boolean)
    .some((k) => k === nom || k.replace(/\[\d+\]/g, "").split(/[.@]/).pop() === nom);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const USAGE = "usage : node scripts/env-masque.mjs <fichier>... [--cles]   (plusieurs fichiers : un en-tête « ## <chemin> » précède chacun)\n"
    + "        node scripts/env-masque.mjs <fichier>... --cle <NOM>   (les seuls fichiers qui portent la clé NOM, un chemin par ligne, jamais une valeur)\n";
  const cles = args.includes("--cles");
  let nomCle = null, iNom = -1;
  const iCle = args.indexOf("--cle");
  if (iCle >= 0) { nomCle = args[iCle + 1] ?? null; iNom = iCle + 1; }
  const fichiers = args.filter((a, k) => !a.startsWith("--") && k !== iNom);
  const inconnue = args.some((a) => a.startsWith("--") && a !== "--cles" && a !== "--cle");
  if (!fichiers.length || inconnue || (iCle >= 0 && (!nomCle || nomCle.startsWith("--"))) || (iCle >= 0 && cles)) {
    process.stderr.write(USAGE);
    process.exit(1);
  }
  let code = 0;
  const porteurs = [];
  fichiers.forEach((chemin, k) => {
    let contenu;
    try { contenu = readFileSync(chemin, "utf8"); } catch {
      process.stderr.write(`env-masque : fichier illisible : ${chemin}\n`);
      code = 1;
      return;
    }
    if (nomCle !== null) { if (porteLaCle(chemin, contenu, nomCle)) porteurs.push(chemin); return; }
    if (fichiers.length > 1) process.stdout.write(`${k ? "\n" : ""}## ${chemin}\n`);
    process.stdout.write(rendre(chemin, contenu, { cles }));
  });
  if (nomCle !== null) {
    process.stdout.write(porteurs.map((p) => `${p}\n`).join(""));
    if (!porteurs.length && code === 0) process.stderr.write(`env-masque : aucun des ${fichiers.length} fichier(s) ne porte la clé ${nomCle}\n`);
  }
  process.exitCode = code;
}
