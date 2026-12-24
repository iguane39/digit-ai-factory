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
 *   node scripts\env-masque.mjs <fichier>... --valeur <CLE>   la valeur EN CLAIR de la clé CLE, pour les seules clés de la liste fermée du pilot
 *                                                   (`references\CLES-ENV-LISIBLES.json`, décision humaine D-303 (a) du 24/12/2026) ; toute autre clé est refusée, exit 1
 *
 * `--valeur` EST LA SEULE VOIE DE LECTURE EN CLAIR, ET ELLE EST BORNÉE 3 FOIS. Le 17/12/2026, chez un produit, une session avait besoin de NODE_PATH : aucune
 * voie ne rendait cette valeur sans secret, elle l'a devinée depuis `.env.example`. Le porteur a ouvert une liste FERMÉE de clés sans secret par nature.
 *   1. la clé demandée est dans la liste du pilot, sinon refus (le message nomme la liste et ses clés, jamais une valeur) ;
 *   2. une clé au NOM de secret (KEY, TOKEN, SECRET, PASSWORD, URL, USER…) n'entre pas dans la liste : la liste qui en porte une est refusée en entier ;
 *   3. une valeur à FORME de secret (adresse à identifiants, préfixe de jeton connu, longue suite opaque) rend `********`, même sous une clé de la liste.
 * Seul un fichier d'environnement (`CLE=valeur`) se lit ainsi ; un JSON, un XML, une fiche ou un Markdown est refusé. La garde `hook-fichiers-env.mjs` ne change pas.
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
 * Tout autre fichier `.md` se masque comme un document de secrets (TF-3266, masquerMarkdown) : la structure se lit, les cellules de tableau, les
 * lignes de blocs de code et les couples clé-valeur qui ont la forme d'une valeur rendent `********` ; avec `--cles`, les seules clés des couples.
 *
 * Jamais une valeur sur la sortie standard ni sur la sortie d'erreur : les messages d'erreur ne citent que le
 * chemin donné. Exit 0 rendu · 1 usage ou fichier illisible.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const AFFECTATION =/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_.\-]*)\s*=(.*)$/;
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
  : /(?:^|[\\/])acc[eè]s[\w\-]*\.local\.md(?:\.(?:example|sample|template))?$/i.test(chemin) ? "fiche"
  : /\.md(?:\.(?:example|sample|template))?$/i.test(chemin) ? "markdown" : "env";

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

/**
 * Un DOCUMENT MARKDOWN de secrets (TF-3266, R-58 du 18/12/2026) : notes de rotation, de remédiation, fiche de valeurs. Le 17/12/2026, chez un
 * produit, la lecture d'un tel document (254 lignes, valeurs avant et après rotation) n'a été arrêtée par aucun garde, et le masquage écrit
 * à la main par la session (jetons de 16 caractères et plus mêlant chiffres, majuscules et minuscules) a laissé passer des mots de passe à
 * signes, une valeur coupée par un signe et deux valeurs neuves. Se lit ici SANS valeur : la structure (titres, prose, en-têtes, commandes
 * sans secret) reste lisible, et ce qui a la forme d'une valeur devient `********`. Jugé :
 *   · une cellule de tableau : toute cellule d'une colonne dont l'en-tête dit mot de passe, secret, clé, jeton ou mécanisme (COLONNE_SECRETE) ;
 *     sinon la cellule qui a la forme d'un secret (voir `ressembleASecret`) ou d'un couple `CLE=valeur` ;
 *   · une ligne de bloc de code (clôturé par ``` ou ~~~, ou indenté de 4 espaces) : le couple `CLE=valeur`, `CLE: valeur` ou `"cle": "valeur"`,
 *     dont toute valeur est masquée, sinon chaque mot qui a la forme d'un secret (`--value Abc!123`) ;
 *   · en prose : un couple dont la clé dit un secret (« - mot de passe : … », « Jeton = … »), un `Password=valeur` ou `token=valeur` au milieu
 *     d'une phrase ou d'une chaîne de connexion, et le contenu d'un code en ligne.
 * NON JUGÉ (dit) : une valeur nue au milieu d'une phrase, sans clé qui la nomme ni code en ligne ; une valeur que la forme ne trahit pas
 * (court, un seul mot de lettres) hors d'une colonne ou d'une clé de secret. Le masque se trompe du côté sûr : un identifiant long mêlant
 * lettres et chiffres dans un tableau ou un bloc de code est masqué à tort, jamais une valeur montrée.
 */
const REFERENCE = /^(?:\$\{?[A-Za-z_]\w*\}?|%[A-Za-z_]\w*%|<[^<>]*>|\{\{[^{}]*\}\}|\*+|x{3,}|\.{3})$/i;
const URL_A_IDENTIFIANTS = /^\w[\w+.\-]*:\/\/[^\/\s:@]+:[^\/\s@]+@/;
/** Le mot dépouillé de ses guillemets, apostrophes et accents graves de bord et d'une virgule ou d'un point-virgule final. */
const noyauDe = (mot) => String(mot).replace(/^[`"']+/, "").replace(/[`"']+[,;]?$|[,;]$/, "");
/**
 * Ce mot (sans espace) a-t-il la forme d'une valeur secrète ? Pur. Oui quand : URL à identifiants ; au moins 8 caractères avec un signe
 * `!@#$%^&*+=?~|` ; au moins 8 caractères mêlant lettres et chiffres hors chemin ; au moins 20 caractères base64 ou hexa mêlant
 * minuscules, majuscules et chiffres. Non pour une référence (`$VAR`, `${VAR}`, `%VAR%`, `<VAR>`, `{{VAR}}`, `********`).
 */
export function ressembleASecret(mot) {
  const t = noyauDe(mot);
  if (URL_A_IDENTIFIANTS.test(t)) return true;
  if (t.length < 8 || REFERENCE.test(t)) return false;
  if (/[!@#$%^&*+=?~|]/.test(t) && /[A-Za-z0-9]/.test(t)) return true;
  if (!/[\\/]/.test(t) && /[A-Za-z]/.test(t) && /\d/.test(t)) return true;
  return t.length >= 20 && /^[A-Za-z0-9+\/=_\-]+$/.test(t) && /[a-z]/.test(t) && /[A-Z]/.test(t) && /\d/.test(t);
}

const MASQUE = "********";
/** `CLE=valeur`, `CLE: valeur`, `export CLE=valeur`, `"cle": "valeur",` : le préfixe, la clé, le séparateur avec ses espaces, la valeur. */
const COUPLE = /^(\s*(?:export\s+|set\s+|\$env:)?)("[^"]+"|'[^']+'|[A-Za-z_][\w.\-]+)(\s*[=:]\s*)(?!\/\/)(.*)$/;

/** Une valeur remplacée par le masque, ses guillemets de bord et sa virgule finale gardés. */
function valeurMasquee(valeur) {
  const m = /^(["'`]?).*?\1([,;]?)\s*$/.exec(valeur.trim());
  return m && m[1] ? `${m[1]}${MASQUE}${m[1]}${m[2]}` : `${MASQUE}${m ? m[2] : ""}`;
}

/** Un segment de code ou de cellule : le couple clé-valeur d'abord, sinon chaque mot qui a la forme d'un secret. Rend { texte, cle }. */
function masquerSegment(segment) {
  const c = COUPLE.exec(segment);
  if (c && c[4].trim() !== "") return { texte: `${c[1]}${c[2]}${c[3]}${valeurMasquee(c[4])}`, cle: c[2].replace(/^["']|["']$/g, "") };
  if (c) return { texte: segment, cle: c[2].replace(/^["']|["']$/g, "") };
  return { texte: segment.replace(/\S+/g, (mot) => (ressembleASecret(mot) ? MASQUE : mot)), cle: null };
}

/** La prose : un couple dont la clé dit un secret ; les codes en ligne se jugent comme un segment. Rend { texte, cle }. */
function masquerProse(ligne) {
  let cle = null;
  const dehors = ligne.replace(/`[^`\n]*`/g, (s) => "\u0000".repeat(s.length));
  const i = dehors.search(/[:=]/);
  let texte = ligne;
  if (i > 0 && !dehors.slice(i + 1).startsWith("//")) {
    const nom = ligne.slice(0, i).replace(/^\s*(?:[-*+]|\d+[.)]|#+)?\s*/, "").replace(/\*\*|__/g, "").trim();
    const apres = /^(\s*(?:\*\*|__)?\s*)(.*)$/.exec(ligne.slice(i + 1));
    if (nom && nom.length <= 60 && COLONNE_SECRETE.test(nom) && apres[2].trim() !== "") {
      cle = nom;
      texte = `${ligne.slice(0, i + 1)}${/^\s/.test(ligne.slice(i + 1)) ? " " : ""}${MASQUE}`;
    }
  }
  if (cle === null) {
    texte = texte.replace(/`([^`\n]*)`/g, (_, code) => `\`${masquerSegment(code).texte}\``);
    // Un couple dont la clé dit un secret, au milieu d'une phrase ou d'une chaîne de connexion (`…;Password=valeur;…`, `token=valeur`).
    texte = texte.replace(/([\w.\-]*(?:pass|pwd|secret|key|token|jeton)[\w.\-]*\s*[=:]\s*)([^\s;,`]+)/gi, (tout, avant, valeur) => (REFERENCE.test(noyauDe(valeur)) ? tout : `${avant}${MASQUE}`));
  }
  return { texte, cle };
}

export function masquerMarkdown(contenu, { cles = false } = {}) {
  const lignes = String(contenu).replace(/^﻿/, "").split(/\r?\n/);
  if (lignes.length && lignes[lignes.length - 1] === "") lignes.pop();
  const sortie = [], noms = [];
  const note = (r) => { if (r.cle !== null) noms.push(r.cle); return r.texte; };
  let cloture = null, entetes = null, enTete = lignes[0]?.trim() === "---";
  lignes.forEach((l, k) => {
    if (enTete) { sortie.push(k === 0 ? l : note(masquerProse(l))); if (k > 0 && l.trim() === "---") enTete = false; return; }
    const ouvre = /^\s*(`{3,}|~{3,})/.exec(l);
    if (cloture !== null) {
      if (ouvre && ouvre[1][0] === cloture[0] && ouvre[1].length >= cloture.length && l.trim() === ouvre[1]) cloture = null;
      sortie.push(cloture === null ? l : note(masquerSegment(l)));
      return;
    }
    if (ouvre) { cloture = ouvre[1]; entetes = null; sortie.push(l); return; }
    if (l.trim().startsWith("|")) {
      const c = cellulesDe(l);
      if (entetes === null) { entetes = c; sortie.push(l); return; }
      if (c.every((x) => /^:?-+:?$/.test(x))) { sortie.push(l); return; }
      const neuves = c.map((x, i) => {
        if (x === "" || /^\(non renseign/i.test(x)) return x === "" && entetes[i] && COLONNE_SECRETE.test(entetes[i]) ? "<vide>" : x;
        const seul = !/\s/.test(x);
        if (entetes[i] && COLONNE_SECRETE.test(entetes[i]) && !REFERENCE.test(noyauDe(x))) return MASQUE;
        const r = masquerSegment(x);
        note(r);
        return seul && r.cle === null && r.texte !== x ? MASQUE : r.texte;   // un seul mot masqué : la cellule entière, accents graves compris
      });
      sortie.push(`| ${neuves.join(" | ")} |`);
      return;
    }
    entetes = null;
    sortie.push(/^(?: {4}|\t)\S/.test(l) ? note(masquerSegment(l)) : note(masquerProse(l)));
  });
  return cles ? noms.join("\n") + (noms.length ? "\n" : "") : sortie.join("\n") + (sortie.length ? "\n" : "");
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

/** Le rendu masqué d'un contenu selon son genre (env, json, xml, fiche, markdown) ; avec `cles`, la liste des seules clés. */
export function rendre(chemin, contenu, { cles = false } = {}) {
  const genre = genreDe(chemin);
  return genre === "json" ? masquerJson(contenu, { cles }) : genre === "xml" ? masquerXml(contenu, { cles })
    : genre === "fiche" ? masquerFiche(contenu, { cles }) : genre === "markdown" ? masquerMarkdown(contenu, { cles }) : masquer(contenu, { cles });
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

// ---- D-303 (a) du 24/12/2026 — `--valeur <CLE>` : la valeur en clair d'une clé de la LISTE FERMÉE du pilot -----------------
/** La liste fermée des clés lisibles en clair : une donnée du pilot, datée et sourcée (loi n° 4), jamais une liste écrite ici. */
export const LISTE_CLES_LISIBLES = join(dirname(fileURLToPath(import.meta.url)), "..", "references", "CLES-ENV-LISIBLES.json");
const NOM_DE_CLE = /^[A-Za-z_][A-Za-z0-9_]*$/;
// Un nom de secret se reconnaît à un de ses MOTS (découpés sur ce qui n'est ni lettre ni chiffre) ou à un fragment sans ambiguïté
// collé dans le nom (« APIKEY »). Par mots, pour que « LOG_LEVEL » ne soit pas pris pour « LOGIN » ni « NODE_PATH » pour un jeton.
const MOTS_DE_SECRET = new Set(["KEY", "CLE", "SECRET", "TOKEN", "JETON", "PASS", "PASSWORD", "PASSWD", "PWD", "MDP", "CREDENTIAL", "CREDENTIALS", "AUTH",
  "PRIVATE", "PRIVE", "CERT", "CERTIFICATE", "SIGNATURE", "SALT", "COOKIE", "SESSION", "DSN", "URL", "URI", "WEBHOOK", "USER", "USERNAME", "LOGIN",
  "ACCOUNT", "COMPTE", "CONNECTION", "CONNECTIONSTRING"]);
const FRAGMENTS_DE_SECRET = /KEY|SECRET|TOKEN|PASSW|PWD|CREDENTIAL|PRIVATE/i;
/** Ce nom de clé désigne-t-il un secret ? Une telle clé ne se lit jamais en clair, liste ou non. */
export const nomDeSecret = (nom) => FRAGMENTS_DE_SECRET.test(String(nom)) || String(nom).toUpperCase().split(/[^A-Z0-9]+/).some((m) => MOTS_DE_SECRET.has(m));
/**
 * Cette valeur a-t-elle la FORME d'un secret ? Une adresse qui porte ses identifiants, un préfixe de jeton connu, un en-tête de clé privée, ou une suite
 * opaque de 40 signes et plus. Les séparateurs de chemin (`\`, `/`, `:`, `;`, `.`) coupent la suite : un NODE_PATH ou un PATH ordinaire ne s'y prend pas.
 */
export const valeurDeSecret = (v) => /:\/\/[^/\s:@]+:[^/\s@]+@/.test(v)
  || /(?<![A-Za-z0-9])(?:sk|pk|rk|ghp|gho|ghs|ghu|github_pat|xox[abprs]|AKIA|AIza|eyJ)[-_][-_A-Za-z0-9]{8,}/.test(v)
  || /(?<![A-Za-z0-9])(?:AKIA|AIza|eyJ)[A-Za-z0-9_-]{12,}/.test(v)
  || /-----BEGIN [A-Z ]+-----/.test(v)
  || /(?<![A-Za-z0-9_-])[A-Za-z0-9_-]{40,}(?![A-Za-z0-9_-])/.test(v);
/**
 * La liste lue : `{ cles, motif }`. FERMÉE DANS LES 2 SENS : illisible, malformée, ou portant une seule entrée au nom de secret, elle est refusée
 * EN ENTIER (`cles` vide, `motif` dit pourquoi) — une liste qu'une main aurait élargie à une clé d'API ne rend plus rien, au lieu de tout rendre.
 */
export function lireListeLisible(chemin = LISTE_CLES_LISIBLES, lire = (f) => readFileSync(f, "utf8")) {
  let donnee;
  try { donnee = JSON.parse(lire(chemin)); } catch { return { cles: [], motif: "la liste est illisible" }; }
  const cles = donnee && Array.isArray(donnee.cles) ? donnee.cles : null;
  if (!cles || !cles.length) return { cles: [], motif: "la liste ne porte pas de tableau « cles »" };
  const fautives = cles.filter((k) => typeof k !== "string" || !NOM_DE_CLE.test(k) || nomDeSecret(k));
  if (fautives.length) return { cles: [], motif: `${fautives.length} entrée(s) de la liste ont un nom de secret ou un nom mal formé : elle est refusée en entier` };
  return { cles: [...cles], motif: null };
}
/**
 * La valeur de la DERNIÈRE affectation active de `nom` dans un contenu de `.env` : une chaîne (guillemets ôtés ; sans guillemets, le commentaire de
 * fin de ligne ôté), `undefined` quand aucune affectation active ne porte la clé (une clé commentée ne compte pas), `null` quand la valeur s'ouvre
 * par un guillemet qu'elle ne referme pas sur sa ligne (valeur sur plusieurs lignes : non rendue). Pure : aucune lecture.
 */
export function valeurDe(contenu, nom) {
  let valeur;
  for (const ligne of String(contenu).replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const a = AFFECTATION.exec(ligne);
    if (!a || a[1] !== nom) continue;
    const brut = a[2].trim();
    const q = brut[0];
    if (q === '"' || q === "'") {
      const fin = brut.indexOf(q, 1);
      valeur = fin > 0 ? brut.slice(1, fin) : null;
    } else valeur = brut.replace(/\s+#.*$/, "");
  }
  return valeur;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const USAGE = "usage : node scripts/env-masque.mjs <fichier>... [--cles]   (plusieurs fichiers : un en-tête « ## <chemin> » précède chacun)\n"
    + "        node scripts/env-masque.mjs <fichier>... --cle <NOM>   (les seuls fichiers qui portent la clé NOM, un chemin par ligne, jamais une valeur)\n"
    + "        node scripts/env-masque.mjs <fichier>... --valeur <CLE>   (la valeur en clair d'une clé de la liste fermée du pilot ; toute autre clé est refusée)\n";
  const cles = args.includes("--cles");
  let nomCle = null, iNom = -1;
  const iCle = args.indexOf("--cle");
  if (iCle >= 0) { nomCle = args[iCle + 1] ?? null; iNom = iCle + 1; }
  let nomValeur = null, iNomValeur = -1;
  const iValeur = args.indexOf("--valeur");
  if (iValeur >= 0) { nomValeur = args[iValeur + 1] ?? null; iNomValeur = iValeur + 1; }
  const fichiers = args.filter((a, k) => !a.startsWith("--") && k !== iNom && k !== iNomValeur);
  const inconnue = args.some((a) => a.startsWith("--") && a !== "--cles" && a !== "--cle" && a !== "--valeur");
  if (!fichiers.length || inconnue || (iCle >= 0 && (!nomCle || nomCle.startsWith("--"))) || (iCle >= 0 && cles)
    || (iValeur >= 0 && (!nomValeur || nomValeur.startsWith("--") || cles || iCle >= 0))) {
    process.stderr.write(USAGE);
    process.exit(1);
  }
  if (nomValeur !== null) {
    // Le refus se décide AVANT toute lecture de fichier, et ne cite que des noms de clés.
    const liste = lireListeLisible();
    if (liste.motif || !liste.cles.includes(nomValeur) || nomDeSecret(nomValeur)) {
      process.stderr.write(`env-masque : la clé ${nomValeur} n'est pas dans la liste fermée des clés lisibles en clair (references/CLES-ENV-LISIBLES.json, `
        + `décision D-303 (a) du 24/12/2026${liste.motif ? ` ; ${liste.motif}` : ` : ${liste.cles.join(", ")}`}). Sa valeur ne se lit pas. `
        + "Pour la passer à un processus sans la montrer : node scripts/avec-env.mjs <fichier> --cles " + nomValeur + " -- <commande>.\n");
      process.exit(1);
    }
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
    if (nomValeur !== null) {
      if (genreDe(chemin) !== "env") {
        process.stderr.write(`env-masque : --valeur ne lit qu'un fichier d'environnement (CLE=valeur) : ${chemin} n'en est pas un, rien n'est rendu\n`);
        code = 1;
        return;
      }
      const v = valeurDe(contenu, nomValeur);
      if (fichiers.length > 1) process.stdout.write(`${k ? "\n" : ""}## ${chemin}\n`);
      if (v === undefined) { process.stderr.write(`env-masque : aucune affectation active de la clé ${nomValeur} dans ${chemin}\n`); return; }
      if (v === null) { process.stderr.write(`env-masque : la valeur de ${nomValeur} dans ${chemin} tient sur plusieurs lignes, elle n'est pas rendue\n`); return; }
      if (valeurDeSecret(v)) {
        process.stdout.write("********\n");
        process.stderr.write(`env-masque : la valeur de ${nomValeur} dans ${chemin} a une forme de secret, elle reste masquée\n`);
        return;
      }
      process.stdout.write(`${v}\n`);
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
