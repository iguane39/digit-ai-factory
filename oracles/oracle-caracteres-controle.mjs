#!/usr/bin/env node
/**
 * oracle-caracteres-controle.mjs — AUCUN FICHIER TEXTE VERSIONNÉ NE PORTE DE CARACTÈRE DE
 * CONTRÔLE (TF-0922).
 *
 * ============================================================================================
 * LE FAIT PAYÉ, ET IL L'A ÉTÉ DEUX FOIS LE MÊME JOUR
 * ============================================================================================
 *
 * Un fichier de doctrine versionné portait un octet 0x0B au milieu d'un chemin : la doctrine
 * voulait écrire `node scripts\verifier-jugement.mjs`, et l'antislash de chemin Windows suivi
 * d'un `v` a été INTERPRÉTÉ comme une tabulation verticale par le shell qui a écrit le fichier.
 * Le caractère est INVISIBLE à la lecture — la phrase se lit « node scriptserifier-jugement.mjs »
 * sans que rien ne signale l'octet — et il rend le fichier BINAIRE pour une recherche textuelle :
 * `grep verifier-jugement` ne trouve plus la seule ligne de doctrine qui prescrit ce contrôle.
 *
 * Six fichiers suivis du pilot en portaient un, dont quatre pièces de doctrine de premier rang.
 * Les graphies fautives se ressemblent toutes : `\v` (0x0B), `\f` (0x0C), `\0` et `\01` (0x01),
 * `\03` (0x03), `\202` (0x82) — c'est-à-dire les lettres et les chiffres qui suivent l'antislash
 * dans les chemins Windows du parc (`scripts\v…`, `oracles\f…`, `output\01-…`, `output\03-…`).
 * La même classe a mordu une session de campagne EN COURS le 08/09 : des séquences d'échappement
 * écrites par redirection de shell sont devenues de vrais caractères de contrôle dans un fichier
 * de code, et c'est la recette qui les a attrapées — après coup.
 *
 * C'est la raison d'être de ce balayage : le défaut ne se voit pas à la relecture, il ne casse
 * rien immédiatement, et il se paie plus tard, quand quelqu'un cherche un texte qui ne se trouve
 * plus. Un contrôle exécuté est le seul œil qui voie un octet invisible.
 *
 * ============================================================================================
 * CE QUI EST JUGÉ, ET CE QUI EST SEULEMENT DÉCLARÉ
 * ============================================================================================
 *
 * JUGÉ (FAIL) — tout fichier TEXTE suivi par git, hors des zones ci-dessous. Un constat nomme le
 * fichier, la ligne, la colonne, le code du caractère et le mot qui l'entoure, plus la graphie
 * qui l'a probablement produit.
 *
 * DÉCLARÉ, JAMAIS EN ÉCHEC — trois zones, chacune pour une raison qui lui est propre :
 *   · `input\` : les entrants humains arrivent TELS QUELS, et les réécrire serait falsifier une
 *     pièce reçue (même exemption que R-2, qui ne juge pas `input\` en nommage) ;
 *   · `old\` et `output\` : un livrable remis est SCELLÉ par son empreinte (R-5, TF-0523) —
 *     le corriger casserait le sceau et ferait mentir le jugement qui l'a accompagné. Le défaut
 *     se répare par une NOUVELLE version datée, jamais par une retouche ;
 *   · `todo\TODO-ARCHIVE.*` : l'archive du registre est immuable (R8), et sa projection HTML se
 *     dérive d'elle — corriger la projection sans la source recréerait le défaut au prochain
 *     passage du générateur.
 * Ces zones sont COMPTÉES et NOMMÉES : un silence se lirait comme une absence de défaut.
 *
 * NON JUGÉ — les fichiers BINAIRES (archive, image, bytecode, paquet de skill). Un octet de
 * contrôle y est du contenu, pas une faute. La détection est celle de git : un octet NUL dans le
 * premier bloc, plus une liste d'extensions connues.
 *
 * Usage :
 *   node oracle-caracteres-controle.mjs [<racine du dépôt>] [--self-test]
 *   node oracle-caracteres-controle.mjs [<racine du dépôt>] --fichiers <fichier>... [--depuis <révision>]   (TF-2826 : la vérification avant commit, voir CC2 plus bas)
 *   node oracle-caracteres-controle.mjs --aide
 * `--fichiers` accepte aussi un chemin ABSOLU hors de la racine (fichier d'un produit, d'un dépôt de skills : TF-3112) : jugé en LECTURE SEULE sous son chemin absolu, sans zone déclarée ;
 * CC2 compare aux lignes de la révision `--depuis` du dépôt git qui porte le fichier (toutes nouvelles s'il n'en a pas).
 * Exit : 0 = aucun caractère de contrôle dans le périmètre jugé · 1 = au moins un · 2 = illisible.
 */
import { readFileSync, existsSync, statSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ICI = dirname(fileURLToPath(import.meta.url));
export const VERSION = "1.1.0";

//: Les octets de contrôle FAUTIFS : tout C0 sauf TAB/LF/CR, plus DEL et les C1 (0x80-0x9F).
//: Les C1 entrent parce que `\202` — la graphie octale d'un `\2026…` de chemin — en produit un.
export const EST_CONTROLE = (o) => (o < 0x20 && o !== 9 && o !== 10 && o !== 13) || o === 0x7f || (o >= 0x80 && o <= 0x9f);

//: Les extensions dont un octet de contrôle est du CONTENU, jamais une faute.
const BINAIRE_PAR_EXTENSION = /\.(png|jpe?g|gif|webp|ico|bmp|pdf|zip|gz|tgz|7z|rar|woff2?|ttf|otf|eot|mp[34]|mov|avi|webm|wav|exe|dll|so|dylib|pyc|class|jar|db|sqlite3?|skill|docx|xlsx|pptx)$/i;

//: Les zones DÉCLARÉES : constatées, comptées, jamais mises en échec. Chacune dit pourquoi.
export const ZONES_DECLAREES = [
  { motif: /^input\//, motif_affiche: "input\\", raison: "les entrants humains arrivent TELS QUELS — les réécrire falsifierait une pièce reçue (même exemption que R-2)" },
  { motif: /(^|\/)old\//, motif_affiche: "old\\", raison: "une version remplacée est scellée par son empreinte (R-5, C1) — elle ne se retouche pas" },
  { motif: /^output\//, motif_affiche: "output\\", raison: "un livrable remis est SCELLÉ (R-5, TF-0523) : corriger casserait le sceau ; le remède est une NOUVELLE version datée" },
  { motif: /^todo\/TODO-ARCHIVE\./, motif_affiche: "todo\\TODO-ARCHIVE.*", raison: "l'archive du registre est immuable (R8) et sa projection s'en dérive — corriger la projection seule recréerait le défaut" },
];

//: La graphie qui a probablement produit l'octet : c'est elle qu'on corrige, pas l'octet.
const GRAPHIE_PROBABLE = (octet) => {
  const connues = { 0x07: "\\a", 0x08: "\\b", 0x0b: "\\v", 0x0c: "\\f", 0x1b: "\\e" };
  if (connues[octet]) return `un antislash de chemin Windows interprété (\`${connues[octet]}\`, ex. \`scripts${connues[octet]}erifier-…\`)`;
  if (octet <= 0x1f) return `une séquence OCTALE d'antislash interprétée (\`\\${octet.toString(8).padStart(2, "0")}\`, ex. \`output\\0${octet}-…\`)`;
  return `une séquence octale à trois chiffres interprétée (\`\\${octet.toString(8)}\`, ex. \`\\2026\` d'une date de livrable)`;
};

/** Un fichier est-il BINAIRE ? La règle de git : un octet NUL dans le premier bloc. */
function estBinaire(chemin, octets) {
  if (BINAIRE_PAR_EXTENSION.test(chemin)) return true;
  const bloc = octets.subarray(0, 8000);
  return bloc.includes(0);
}

/** La zone déclarée qui couvre ce chemin, ou `null` s'il est pleinement jugé. */
export function zoneDeclaree(cheminPosix) {
  return ZONES_DECLAREES.find((z) => z.motif.test(cheminPosix)) || null;
}

// ---------------------------------------------------------------------------------------------
// CC2 — TF-2826 (15/11/2026) : UN CARACTÈRE INVISIBLE OU COMBINANT LITTÉRAL DANS UN FICHIER DE CODE
// ---------------------------------------------------------------------------------------------
// LE FAIT. Le 15/11/2026, une classe d'accents écrite en séquences d'échappement `\u0300-\u036f` par l'outil d'édition est entrée dans `scripts/noter-fiche.mjs` comme caractères
// combinants LITTÉRAUX, invisibles à l'écran : la relecture après le commit 06372347 les a vus, le correctif f710be8e les a remplacés. Le 05/12/2026, l'agent du lot p1a a constaté
// qu'un autre cas passait ce même oracle au vert : des U+FEFF littéraux dans une regex de `scripts/env-masque.mjs`, que CC1 ne juge pas (U+FEFF n'est pas un contrôle C0 ni C1). Mesure du
// 05/12/2026 sur les fichiers suivis du pilot (balayage de ce mode) : 56 lignes de code, 84 caractères, 35 fichiers, des U+FEFF et des classes d'accents dans des regex de normalisation.
//
// CE QUI EST JUGÉ. Dans un fichier de CODE (CODE_EXTENSIONS) :
//   · un invisible : U+200B à U+200F, U+2060 à U+2064, U+00AD, les marques bidirectionnelles U+202A à U+202E et U+2066 à U+2069, et U+FEFF sauf comme premier caractère du fichier (la
//     marque d'ordre des octets, qui relève des fins de ligne et de l'encodage) ;
//   · un combinant (U+0300 à U+036F, U+1AB0 à U+1AFF, U+1DC0 à U+1DFF, U+20D0 à U+20FF, U+FE20 à U+FE2F) qui ne suit pas une lettre ou un chiffre : le texte décomposé d'une chaîne
//     (`e` puis U+0301) passe, un combinant qui suit `[`, `-` ou une espace n'est pas du texte, c'est une classe de caractères écrite en littéral.
// Le remède est toujours le même : écrire l'échappement (`\u0300`, `\uFEFF`), que rien n'interprète de travers et que l'œil lit.
//
// POURQUOI AVERTISSEMENT AU BALAYAGE ET ÉCHEC CIBLÉ. Les 56 lignes du parc existent depuis des mois et fonctionnent : un FAIL au balayage rendrait rouge l'oracle sur du code que personne
// ne touche. Le balayage les COMPTE et les NOMME (avertissements, jamais FAIL). Le mode `--fichiers <fichiers modifiés>` est celui de la vérification avant commit (AGENT-CAMPAGNE.md) : il
// juge les lignes NOUVELLES d'un fichier (absentes de la révision `--depuis`, HEAD par défaut) et ÉCHOUE sur elles ; un fichier non suivi est entièrement nouveau.
//
// NON JUGÉ, dit : les fichiers qui ne sont pas du code (Markdown, HTML, JSON de données : un texte peut porter un combinant légitime), un invisible dans une zone déclarée, et l'emploi voulu
// d'un invisible littéral (un fixture de test écrit l'échappement plutôt que le littéral, ce que cette règle rend obligatoire).
export const CODE_EXTENSIONS = /\.(mjs|cjs|js|ts|py|ps1|sh|bash|cmd|bat)$/i;
const INVISIBLE = (o) => (o >= 0x200b && o <= 0x200f) || (o >= 0x2060 && o <= 0x2064) || o === 0x00ad || (o >= 0x202a && o <= 0x202e) || (o >= 0x2066 && o <= 0x2069) || o === 0xfeff;
const COMBINANT = (o) => (o >= 0x0300 && o <= 0x036f) || (o >= 0x1ab0 && o <= 0x1aff) || (o >= 0x1dc0 && o <= 0x1dff) || (o >= 0x20d0 && o <= 0x20ff) || (o >= 0xfe20 && o <= 0xfe2f);

/**
 * Les constats CC2 d'un contenu de code : { regle, ou, octet, message }. `connues` (Set de lignes) : les lignes déjà présentes à la révision de comparaison, non jugées ; null = toutes jugées.
 * Rend [] pour un fichier qui n'est pas du code.
 */
export function constatsInvisibles(cheminPosix, octets, connues = null) {
  if (!CODE_EXTENSIONS.test(cheminPosix)) return [];
  const constats = [];
  const lignes = octets.toString("utf8").split("\n");
  lignes.forEach((brute, i) => {
    const ligne = brute.endsWith("\r") ? brute.slice(0, -1) : brute;
    if (connues && connues.has(ligne)) return;
    let colonne = 0, baseOk = false;
    for (const c of ligne) {
      colonne++;
      const o = c.codePointAt(0);
      const bomEnTete = o === 0xfeff && i === 0 && colonne === 1;
      let faute = null;
      if (INVISIBLE(o) && !bomEnTete) faute = "invisible";
      else if (COMBINANT(o) && !baseOk) faute = "combinant sans lettre qui le porte";
      if (faute) {
        const code = "U+" + o.toString(16).toUpperCase().padStart(4, "0");
        const autour = ligne.slice(Math.max(0, colonne - 20), colonne + 20).replace(/[\p{Cf}\p{M}]/gu, "·").trim();
        constats.push({
          regle: "CC2", statut: "AVERT", ou: `${cheminPosix.replaceAll("/", String.fromCharCode(92))}:${i + 1}:${colonne}`, octet: code,
          message: `caractère ${faute} littéral ${code} dans du code — invisible à l'écran, et une séquence d'échappement écrite par un outil d'édition ou une redirection de shell peut le produire à la place de l'échappement. `
            + `Autour : « ${autour} » (le · marque le caractère). Remède : écrire l'échappement (\`\\u${o.toString(16).toUpperCase().padStart(4, "0")}\`) ; il se lit, et rien ne l'interprète de travers (TF-2826)`,
        });
      }
      baseOk = /[\p{L}\p{N}]/u.test(c) || (baseOk && COMBINANT(o));
    }
  });
  return constats;
}

/** Les lignes d'un fichier à la révision `rev` (Set), ou null quand le fichier n'y existe pas (nouveau : toutes ses lignes sont nouvelles). */
export function lignesDeLaRevision(racine, rel, rev = "HEAD") {
  const r = spawnSync("git", ["-C", racine, "show", `${rev}:${rel}`], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) return null;
  return new Set(r.stdout.split("\n").map((l) => (l.endsWith("\r") ? l.slice(0, -1) : l)));
}

/**
 * Les constats sur UN contenu : un par caractère fautif, localisé ligne et colonne.
 *
 * LE TEXTE SE DÉCODE AVANT D'ÊTRE JUGÉ, et ce n'est pas un détail de mise en œuvre. Le premier
 * jet lisait les OCTETS, et les octets de continuation d'UTF-8 (0x80-0xBF) tombent exactement
 * dans la plage des contrôles C1 : mesure sur ce dépôt, 34 098 « constats » sur des textes
 * parfaitement sains — chaque « é » en produisait un. Un contrôle qui crie sur tout ne dit plus
 * rien (même motif que R-33 bis pour le verdict websec), et il aurait été désarmé le jour même de sa livraison. Ce qui est
 * jugé est donc un POINT DE CODE, jamais un octet.
 */
export function constatsDuContenu(cheminPosix, octets) {
  const texte = octets.toString("utf8");
  const POINT = String.fromCharCode(183);            // « · », le témoin qui marque le caractère
  const constats = [];
  let ligne = 1, colonne = 1, indice = 0;
  for (const caractere of texte) {
    if (caractere === String.fromCharCode(10)) { ligne++; colonne = 1; indice += caractere.length; continue; }
    const point = caractere.codePointAt(0);
    if (EST_CONTROLE(point)) {
      const autour = texte.slice(Math.max(0, indice - 24), indice + 24)
        .split("").map((c) => (EST_CONTROLE(c.codePointAt(0)) ? POINT : c.codePointAt(0) < 32 ? " " : c)).join("");
      const code = "0x" + point.toString(16).padStart(2, "0");
      constats.push({
        ou: `${cheminPosix.replaceAll("/", String.fromCharCode(92))}:${ligne}:${colonne}`,
        octet: code,
        message: `caractère de contrôle ${code} — invisible à la lecture, et il rend le fichier BINAIRE pour une recherche textuelle. `
          + `Cause probable : ${GRAPHIE_PROBABLE(point)}. Autour : « ${autour.trim()} » (le ${POINT} marque le caractère). `
          + "Remède : rétablir l'antislash littéral, et écrire les contenus accentués par un outil d'édition plutôt que par une redirection de shell (TF-0922)",
      });
    }
    colonne++;
    indice += caractere.length;
  }
  return constats;
}

/** Le balayage complet d'un dépôt : ce qui est jugé, ce qui est déclaré, ce qui ne l'est pas. */
export function balayer(racine) {
  const git = spawnSync("git", ["-C", racine, "-c", "core.quotepath=false", "ls-files"], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  if (git.status !== 0) return { horsDepot: true, findings: [], declares: [], binaires: 0 };
  const findings = [], declares = [], avertissements = [];
  let binaires = 0;
  for (const rel of git.stdout.split(/\r?\n/).filter(Boolean)) {
    const abs = join(racine, rel);
    if (!existsSync(abs)) continue;
    let st;
    try { st = statSync(abs); } catch { continue; }
    if (!st.isFile() || st.size > 32 * 1024 * 1024) continue;
    let octets;
    try { octets = readFileSync(abs); } catch { continue; }
    if (estBinaire(rel, octets)) { binaires++; continue; }
    const zone = zoneDeclaree(rel);
    if (!zone) avertissements.push(...constatsInvisibles(rel, octets));   // CC2 : compté et nommé, jamais FAIL au balayage
    const constats = constatsDuContenu(rel, octets);
    if (!constats.length) continue;
    if (zone) declares.push({ zone: zone.motif_affiche, raison: zone.raison, constats });
    else findings.push(...constats.map((c) => ({ regle: "CC1", statut: "FAIL", ...c })));
  }
  return { horsDepot: false, findings, declares, binaires, avertissements };
}

/**
 * TF-2826 : le mode de la vérification avant commit. Juge les fichiers donnés (chemins absolus ou relatifs au dossier courant) : CC1 sur tout leur contenu, CC2 sur leurs lignes NOUVELLES
 * (absentes de la révision `rev`) ; l'un comme l'autre ÉCHOUE. Un fichier sous une zone déclarée ou binaire n'est pas jugé ; un fichier illisible rend `illisibles`.
 */
export function jugerFichiers(racine, fichiers, rev = "HEAD") {
  const findings = [], illisibles = [], nonJuges = [];
  const BS = String.fromCharCode(92);
  for (const f of fichiers) {
    const abs = resolve(f);
    const versRacine = relative(resolve(racine), abs).split(BS).join("/");
    const dedans = versRacine !== "" && !versRacine.startsWith("..") && !isAbsolute(versRacine);
    let octets;
    try { octets = readFileSync(abs); } catch { illisibles.push(`${f} : illisible ou absent`); continue; }
    // TF-3112 : un fichier HORS de la racine (produit, dépôt des skills) se juge en LECTURE SEULE, sous son chemin absolu. Les zones déclarées sont celles du pilot : elles ne s'y appliquent pas.
    // CC2 compare aux lignes de la révision `rev` du dépôt git qui porte le fichier (lecture `git show`), à défaut toutes ses lignes sont nouvelles.
    const rel = dedans ? versRacine : abs.split(BS).join("/");
    let connues = null;
    if (dedans) connues = lignesDeLaRevision(racine, rel, rev);
    else {
      const haut = spawnSync("git", ["-C", dirname(abs), "rev-parse", "--show-toplevel"], { encoding: "utf8" });
      if (haut.status === 0 && haut.stdout.trim()) {
        const racineDuFichier = resolve(haut.stdout.trim());
        connues = lignesDeLaRevision(racineDuFichier, relative(racineDuFichier, abs).split(BS).join("/"), rev);
      }
    }
    if (estBinaire(rel, octets)) { nonJuges.push(`${rel} : binaire`); continue; }
    const zone = dedans ? zoneDeclaree(rel) : null;
    if (zone) { nonJuges.push(`${rel} : zone déclarée ${zone.motif_affiche}`); continue; }
    findings.push(...constatsDuContenu(rel, octets).map((c) => ({ regle: "CC1", statut: "FAIL", ...c })));
    findings.push(...constatsInvisibles(rel, octets, connues).map((c) => ({ ...c, statut: "FAIL" })));
  }
  return { findings, illisibles, nonJuges };
}

// ---- self-test à double sens (fixtures en mémoire : rien n'est écrit) ------------------------
// LA GARDE D IMPORT (TF-0922, lecon de todo/anonymiser-entrant.mjs) : sans elle, tout module
// qui IMPORTE celui-ci en execute le corps et sort du processus a sa place ; un banc rendrait
// alors des verts pour un module qui n a rien joue. Le corps ne tourne que si ce fichier EST
// le point d entree.
const EST_POINT_ENTREE = resolve(process.argv[1] || "") === fileURLToPath(import.meta.url);
if (EST_POINT_ENTREE && process.argv.includes("--self-test")) {
  const casse = [];
  const NL = String.fromCharCode(10);
  const propre = Buffer.from(`# Doctrine${NL}node scripts\\verifier-jugement.mjs <dossier>${NL}`, "utf8");
  const sale = Buffer.from(`# Doctrine${NL}node scripts${String.fromCharCode(11)}erifier-jugement.mjs <dossier>${NL}`, "utf8");
  if (constatsDuContenu("REGLES-PROJET.md", propre).length !== 0) casse.push("la fixture VERTE (antislash littéral) rend un constat");
  const rouge = constatsDuContenu("REGLES-PROJET.md", sale);
  if (rouge.length !== 1) casse.push(`la fixture ROUGE rend ${rouge.length} constat(s), 1 attendu`);
  else {
    if (rouge[0].ou !== "REGLES-PROJET.md:2:13") casse.push(`la localisation est « ${rouge[0].ou} », « REGLES-PROJET.md:2:13 » attendue`);
    if (!/0x0b/.test(rouge[0].message) || !/antislash/.test(rouge[0].message)) casse.push("le constat ne nomme ni l'octet ni la graphie qui l'a produit");
  }
  if (constatsDuContenu("x.md", Buffer.from(`a\tb${NL}c\r${NL}`, "utf8")).length !== 0) casse.push("TAB, LF et CR sont comptés comme des caractères de contrôle");
  if (!zoneDeclaree("output/04-plans/x.md") || !zoneDeclaree("input/00-retours/x.md") || !zoneDeclaree("todo/TODO-ARCHIVE.html")) casse.push("une zone déclarée n'est pas reconnue");
  if (zoneDeclaree("REGLES-PROJET.md") || zoneDeclaree("oracles/x.mjs")) casse.push("une pièce pleinement jugée a été rangée en zone déclarée");
  // CC2 (TF-2826). Les caractères sont construits par `String.fromCharCode` : ce fichier n'en porte aucun en littéral.
  const FEFF = String.fromCharCode(0xfeff), U0300 = String.fromCharCode(0x0300), U036F = String.fromCharCode(0x036f), U0301 = String.fromCharCode(0x0301), ZWSP = String.fromCharCode(0x200b);
  const BS = String.fromCharCode(92);
  // Le cas rouge du 05/12/2026 : la ligne de `scripts/env-masque.mjs` que l'oracle rendait PASS (copie ici, le fichier du lot p1a n'est pas touché).
  const ligneP1a = `const lignes = String(contenu).replace(/^${FEFF}/, "").split(/${BS}r?${BS}n/);${NL}`;
  const cc2P1a = constatsInvisibles("scripts/env-masque.mjs", Buffer.from(`// code${NL}${ligneP1a}`, "utf8"));
  if (cc2P1a.length !== 1 || cc2P1a[0].ou !== `scripts${BS}env-masque.mjs:2:42` || !/U\+FEFF/.test(cc2P1a[0].message) || cc2P1a[0].regle !== "CC2") casse.push(`CC2 rouge (le U+FEFF de env-masque.mjs) : ${JSON.stringify(cc2P1a.map((c) => c.ou))}`);
  if (constatsDuContenu("scripts/env-masque.mjs", Buffer.from(ligneP1a, "utf8")).length !== 0) casse.push("CC1 juge U+FEFF : la frontière entre CC1 (contrôles) et CC2 (invisibles) a bougé");
  const classe = Buffer.from(`const n = (s) => s.normalize("NFD").replace(/[${U0300}-${U036F}]/g, "");${NL}`, "utf8");   // le cas du 15/11 : la classe d'accents en littéral
  if (constatsInvisibles("scripts/noter-fiche.mjs", classe).length !== 2) casse.push("CC2 rouge (classe d'accents littérale) : 2 combinants sans lettre attendus");
  if (constatsInvisibles("scripts/x.mjs", Buffer.from(`const a = "${ZWSP}";${NL}`, "utf8")).length !== 1) casse.push("CC2 rouge : un espace de largeur nulle littéral n'est pas vu");
  const echappes = Buffer.from(`const n = (s) => s.normalize("NFD").replace(/[${BS}u0300-${BS}u036f]/g, "").replace(/^${BS}uFEFF/, "");${NL}`, "utf8");
  if (constatsInvisibles("scripts/x.mjs", echappes).length !== 0) casse.push("CC2 vert (échappements écrits) : la fixture verte rend un constat");
  const texteDecompose = Buffer.from(`const t = "cafe${U0301} et ${"e"}${U0301}${U0301}";${NL}`, "utf8");
  if (constatsInvisibles("scripts/x.mjs", texteDecompose).length !== 0) casse.push("CC2 vert : un texte décomposé (lettre puis combinant) est jugé fautif");
  if (constatsInvisibles("scripts/x.mjs", Buffer.from(`${FEFF}const a = 1;${NL}`, "utf8")).length !== 0) casse.push("CC2 vert : la marque d'ordre des octets en tête de fichier est jugée fautive");
  if (constatsInvisibles("docs/x.md", Buffer.from(`un ${ZWSP} dans un texte${NL}`, "utf8")).length !== 0) casse.push("CC2 vert : un fichier qui n'est pas du code est jugé");
  const connues = new Set([ligneP1a.slice(0, -1)]);
  if (constatsInvisibles("scripts/env-masque.mjs", Buffer.from(ligneP1a, "utf8"), connues).length !== 0) casse.push("CC2 : une ligne déjà présente à la révision de comparaison est jugée");
  if (constatsInvisibles("scripts/env-masque.mjs", Buffer.from(`${ligneP1a}${ligneP1a.replace("lignes", "lignes2")}`, "utf8"), connues).length !== 1) casse.push("CC2 : la ligne nouvelle n'est pas jugée seule");
  // Le mode `--fichiers`, de bout en bout, dans un dépôt jetable : la ligne ancienne passe, la ligne nouvelle échoue, l'échappement écrit passe (le remède joué).
  {
    const dossier = mkdtempSync(join(tmpdir(), "caracteres-controle-"));
    try {
      const git = (...a) => spawnSync("git", ["-c", "user.email=t@t", "-c", "user.name=t", "-c", "core.autocrlf=false", ...a], { cwd: dossier, encoding: "utf8" });
      const jouer = (...a) => spawnSync(process.execPath, [fileURLToPath(import.meta.url), dossier, "--fichiers", ...a], { encoding: "utf8", cwd: dossier });
      git("init", "-q");
      writeFileSync(join(dossier, "a.mjs"), ligneP1a, "utf8");
      git("add", "-A"); git("commit", "-q", "-m", "départ");
      const intact = jouer("a.mjs");
      if (intact.status !== 0) casse.push(`--fichiers : une ligne ancienne (déjà commitée) est jugée : exit ${intact.status} ${intact.stdout.slice(0, 200)}`);
      writeFileSync(join(dossier, "a.mjs"), `${ligneP1a}const autre = /^${FEFF}/;${NL}`, "utf8");
      const neuf = jouer("a.mjs");
      let j = null; try { j = JSON.parse(neuf.stdout); } catch { /* sortie non JSON */ }
      if (neuf.status !== 1 || !j || j.verdict !== "FAIL" || j.findings.length !== 1 || !/a\.mjs:2:/.test(j.findings[0].ou)) casse.push(`--fichiers : la ligne nouvelle n'échoue pas seule : exit ${neuf.status} ${neuf.stdout.slice(0, 300)}`);
      writeFileSync(join(dossier, "a.mjs"), `${ligneP1a}const autre = /^${BS}uFEFF/;${NL}`, "utf8");
      const remede = jouer("a.mjs");
      if (remede.status !== 0) casse.push(`--fichiers : le remède (l'échappement écrit) échoue : exit ${remede.status} ${remede.stdout.slice(0, 300)}`);
      writeFileSync(join(dossier, "b.mjs"), `const z = "${ZWSP}";${NL}`, "utf8");
      const nonSuivi = jouer("b.mjs");
      if (nonSuivi.status !== 1) casse.push(`--fichiers : un fichier non suivi n'est pas jugé en entier : exit ${nonSuivi.status}`);
      if (jouer("absent.mjs").status !== 2) casse.push("--fichiers : un fichier absent doit rendre exit 2 (illisible), pas un vert");
      // TF-3278 : un fichier donné en argument positionnel est lu comme la RACINE à balayer ; il plantait (TypeError, `reading 'length'`).
      // Il rend désormais un message d'usage qui nomme `--fichiers`, exit 2 ; le remède prescrit (le même fichier derrière `--fichiers`) est joué ci-dessus.
      const nu = spawnSync(process.execPath, [fileURLToPath(import.meta.url), join(dossier, "a.mjs")], { encoding: "utf8", cwd: dossier });
      const dit = `${nu.stdout}${nu.stderr}`;
      if (nu.status !== 2) casse.push(`fichier en argument positionnel : exit 2 attendu, obtenu ${nu.status} — ${dit.slice(0, 200)}`);
      if (!dit.includes("--fichiers") || /TypeError/.test(dit)) casse.push(`fichier en argument positionnel : le message d'usage doit nommer --fichiers, sans TypeError — ${dit.slice(0, 200)}`);
      // TF-3112 : un chemin ABSOLU hors de la racine se juge en lecture seule (avant : ILLISIBLE, « hors de la racine »).
      const ailleurs = mkdtempSync(join(tmpdir(), "caracteres-controle-hors-"));
      try {
        const gitA = (...a) => spawnSync("git", ["-c", "user.email=t@t", "-c", "user.name=t", "-c", "core.autocrlf=false", ...a], { cwd: ailleurs, encoding: "utf8" });
        writeFileSync(join(ailleurs, "propre.mjs"), `const a = 1;${NL}`, "utf8");
        writeFileSync(join(ailleurs, "sale.mjs"), `const b = "${ZWSP}";${NL}`, "utf8");
        const horsPropre = jouer(join(ailleurs, "propre.mjs"));
        if (horsPropre.status !== 0) casse.push(`--fichiers hors racine : le cas VERT (fichier propre, chemin absolu) ne passe pas : exit ${horsPropre.status} ${horsPropre.stdout.slice(0, 200)}`);
        const horsSale = jouer(join(ailleurs, "sale.mjs"));
        let jh = null; try { jh = JSON.parse(horsSale.stdout); } catch { /* sortie non JSON */ }
        if (horsSale.status !== 1 || !jh || jh.verdict !== "FAIL" || jh.findings.length !== 1) casse.push(`--fichiers hors racine : le cas ROUGE (U+200B littéral, chemin absolu) n'échoue pas : exit ${horsSale.status} ${horsSale.stdout.slice(0, 200)}`);
        gitA("init", "-q"); gitA("add", "-A"); gitA("commit", "-q", "-m", "départ");
        const horsAncien = jouer(join(ailleurs, "sale.mjs"));
        if (horsAncien.status !== 0) casse.push(`--fichiers hors racine : une ligne déjà commitée dans le dépôt du fichier est jugée : exit ${horsAncien.status}`);
        if (jouer(join(ailleurs, "absent.mjs")).status !== 2) casse.push("--fichiers hors racine : un fichier absent doit rendre exit 2");
        if (readFileSync(join(ailleurs, "sale.mjs"), "utf8") !== `const b = "${ZWSP}";${NL}`) casse.push("--fichiers hors racine : le fichier jugé a été modifié (lecture seule exigée)");
      } finally { rmSync(ailleurs, { recursive: true, force: true }); }
    } finally { rmSync(dossier, { recursive: true, force: true }); }
  }
  console.log(casse.length ? "SELF-TEST FAIL : " + casse.join(" · ")
    : "Self-test caractères de contrôle : 28/28 PASS (CC1, 6 : verte muette ; rouge localisée à la colonne avec sa cause ; TAB/LF/CR épargnés ; zones déclarées reconnues et bornées · CC2, 15 : le U+FEFF de env-masque.mjs et la classe d'accents littérale rouges ; échappements, texte décomposé, marque d'ordre des octets, Markdown et ligne ancienne verts ; --fichiers de bout en bout, remède joué · hors racine, 5 : chemin absolu propre vert, sale rouge, ligne ancienne du dépôt du fichier verte, absent exit 2, fichier intact · usage, 2 : un fichier en argument positionnel rend exit 2 et un message qui nomme --fichiers, sans TypeError)");
  process.exit(casse.length ? 1 : 0);
}

if (EST_POINT_ENTREE && (process.argv.includes("--aide") || process.argv.includes("--help"))) {
  console.log([
    "oracle-caracteres-controle : aucun caractère de contrôle (CC1) ni invisible ou combinant littéral dans du code (CC2).",
    "  node oracles\\oracle-caracteres-controle.mjs [<racine du dépôt>]                       balayage des fichiers suivis (CC1 jugé, CC2 compté en avertissement)",
    "  node oracles\\oracle-caracteres-controle.mjs [<racine>] --fichiers <fichier>... [--depuis <révision>]",
    "                                                                                         la vérification avant commit : CC1 sur tout le contenu, CC2 sur les lignes nouvelles",
    "  --fichiers accepte un chemin ABSOLU hors de la racine du pilot (fichier d'un produit, d'un dépôt de skills) : jugé en LECTURE SEULE,",
    "  sous son chemin absolu, sans zone déclarée ; CC2 se compare à la révision du dépôt git qui porte le fichier (toutes les lignes sont nouvelles s'il n'en a pas).",
    "  --self-test   le banc à double sens · --aide   ce texte",
    "Exit : 0 = propre · 1 = au moins un caractère fautif · 2 = illisible ou mal appelé (fichier absent, aucun fichier donné, ou un fichier en argument positionnel : il se donne derrière --fichiers).",
  ].join("\n"));
  process.exit(0);
}

if (EST_POINT_ENTREE) {
const racine = resolve(process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : join(ICI, ".."));
// TF-3278 : l'argument positionnel est la RACINE à balayer ; un fichier y plantait (TypeError). Un fichier se donne derrière `--fichiers`.
if (existsSync(racine) && statSync(racine).isFile()) {
  console.error(`Usage : « ${process.argv[2]} » est un fichier, et l'argument positionnel désigne la racine du dépôt à balayer.\nPour juger un fichier : node oracles\\oracle-caracteres-controle.mjs --fichiers ${process.argv[2]}\n(--aide pour le détail)`);
  process.exit(2);
}
const iFichiers = process.argv.indexOf("--fichiers");
if (iFichiers >= 0) {
  // TF-2826 : la vérification avant commit. Les fichiers suivent `--fichiers` jusqu'à l'option suivante ; `--depuis <révision>` change la révision de comparaison (HEAD).
  const suite = process.argv.slice(iFichiers + 1);
  const iDepuis = suite.indexOf("--depuis");
  const rev = iDepuis >= 0 ? suite[iDepuis + 1] || "HEAD" : "HEAD";
  const fichiers = suite.filter((a, k) => !a.startsWith("--") && !(iDepuis >= 0 && k === iDepuis + 1));
  const { findings, illisibles, nonJuges } = fichiers.length ? jugerFichiers(racine, fichiers, rev) : { findings: [], illisibles: ["aucun fichier donné après --fichiers"], nonJuges: [] };
  console.log(JSON.stringify({
    oracle: "oracle-caracteres-controle", version: VERSION, mode: "fichiers", racine, revision_de_comparaison: rev,
    verdict: illisibles.length ? "ILLISIBLE" : findings.length ? "FAIL" : "PASS",
    fichiers_jugés: fichiers.length - illisibles.length - nonJuges.length, findings, illisibles, non_juges_ce_tour: nonJuges,
    resume: `${findings.length} caractère(s) fautif(s) dans ${fichiers.length} fichier(s) (CC1 : tout le contenu ; CC2 : les lignes nouvelles depuis ${rev})`,
    non_juge: ["les lignes de code déjà présentes à la révision de comparaison (le balayage complet les compte en avertissements)", "les fichiers qui ne sont pas du code, les binaires et les zones déclarées"],
  }, null, 1));
  process.exit(illisibles.length ? 2 : findings.length ? 1 : 0);
}
const { horsDepot, findings, declares, binaires, avertissements } = balayer(racine);
const totalDeclare = declares.reduce((n, d) => n + d.constats.length, 0);
console.log(JSON.stringify({
  oracle: "oracle-caracteres-controle",
  version: VERSION,
  verdict: horsDepot ? "SANS_OBJET" : findings.length ? "FAIL" : "PASS",
  racine,
  fichiers_binaires_non_juges: binaires,
  findings,
  zones_declarees: declares.length
    ? declares.map((d) => ({ zone: d.zone, raison: d.raison, occurrences: d.constats.length, ou: d.constats.map((c) => c.ou) }))
    : [],
  resume: horsDepot
    ? "hors dépôt git — rien à balayer"
    : `${findings.length} caractère(s) de contrôle dans le périmètre jugé · ${totalDeclare} en zone déclarée (constatés, jamais mis en échec) · ${binaires} fichier(s) binaire(s) non jugés · ${avertissements.length} invisible(s) ou combinant(s) littéral(aux) dans du code (CC2, avertissement : l'échec est le mode --fichiers)`,
  avertissements_cc2: { total: avertissements.length, ou: avertissements.slice(0, 30).map((a) => `${a.ou} ${a.octet}`) },
  non_juge: [
    "les fichiers BINAIRES (octet NUL dans le premier bloc, ou extension d'archive, d'image, de police, de bytecode, de paquet de skill) : un octet de contrôle y est du contenu",
    "les zones DÉCLARÉES (input\\, old\\, output\\, todo\\TODO-ARCHIVE.*) : constatées et nommées, jamais mises en échec — un livrable remis est scellé, un entrant reçu ne se réécrit pas, une archive est immuable",
    "la CAUSE exacte d'un octet : elle est probable, jamais certaine — le message propose la graphie la plus fréquente du parc, il ne rejoue pas l'écriture fautive",
    "les fichiers NON SUIVIS par git : ce balayage juge ce que le dépôt PORTE, pas ce qui traîne sur un poste",
  ],
}, null, 1));
process.exit(findings.length ? 1 : 0);
}
