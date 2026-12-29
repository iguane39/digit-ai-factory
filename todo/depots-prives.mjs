#!/usr/bin/env node
/**
 * depots-prives.mjs — UN NOM DE DÉPÔT PRIVÉ DU POSTE, CITÉ PAR UN LOT, SE RELÈVE À L'ACCUEIL (TF-3430, 24/12/2026).
 *
 * ============================================================================================
 * LE FAIT
 * ============================================================================================
 *
 * Le 23/12/2026, le lot d'un produit citait le nom d'un dépôt privé du porteur : 5 lettres, un mot courant par
 * ailleurs. Aucune table ne le connaissait, et aucun relevé de l'accueil ne lit les noms de dépôts. Le nom est entré
 * dans 7 fichiers suivis du pilot, qui est public : 3 lots, 1 sidecar, 2 fichiers de code et le registre. La porte de
 * publication ne l'a vu qu'une fois le nom inscrit à la table des produits (décision D-326 (a) du 24/12/2026).
 *
 * ============================================================================================
 * CE QUE FAIT CE MODULE
 * ============================================================================================
 *
 * Il lit les dépôts clonés sous la racine du parc, sans lancer git : le nom du dossier et le nom du dépôt distant,
 * lu dans la configuration. Il en retire les noms publics déclarés (pilot, forges, canal, produits déclarés de
 * l'écosystème) et les noms que les tables connaissent déjà. Les noms restants se cherchent dans le texte DÉPOSÉ d'un
 * lot, en mot entier et en toute casse. Pour chaque nom trouvé, la visibilité du dépôt se mesure chez l'hébergeur :
 * un dépôt public n'est pas relevé. Sont relevés un dépôt privé, un dépôt sans dépôt distant, et un dépôt dont la
 * visibilité n'a pas pu être mesurée, en le disant.
 *
 * AVERTISSEMENT, JAMAIS REFUS, comme les adresses (TF-1134), les personnes (TF-1357) et les désignations (TF-1540) :
 * seule la session sait si le lot cite le dépôt ou emploie un mot courant. Le nom se dit à l'écran, jamais ailleurs.
 *
 * ============================================================================================
 * CE QU'IL NE FAIT PAS, ET C'EST DÉCLARÉ
 * ============================================================================================
 *
 *   · il ne connaît que les dépôts clonés sur CE poste : un dépôt privé absent du poste traverse ;
 *   · il ne lit pas le contenu des dépôts, et ne lit un nom que sous sa graphie exacte, à la casse près : une
 *     variante à séparateurs ou accentuée traverse ;
 *   · le dossier d'un arbre lié (`git worktree`) n'est pas un nom de dépôt : seul le dépôt distant de son dépôt
 *     principal est lu.
 *
 * Usage comme module : import { aQualifier, messageAQualifier } from "./depots-prives.mjs";
 * Usage en ligne de commande : node todo/depots-prives.mjs <fichier>   ·   exit 1 si un nom est relevé.
 */
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { anonymiser, plier, MARQUEUR_BANC } from "./anonymiser-entrant.mjs";
import { PRODUITS_DE_L_ECOSYSTEME, NOMS_PUBLICS_DE_L_ECOSYSTEME, estNomPublicDeLEcosysteme } from "../scripts/lib-parc.mjs";
import { cheminsTables, nomsCommerciauxDe } from "../scripts/lib-confidentiel.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE_PAR_DEFAUT = process.env.FORGE_ROOT ? resolve(process.env.FORGE_ROOT) : join(ICI, "..", "..");
/** En dessous de ce nombre de caractères, un nom ne se relève qu'à sa casse exacte : un sigle court mord sur la prose. */
export const SEUIL_CASSE = 4;

const echapper = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** La configuration git d'un dossier : la sienne, ou celle du dépôt principal quand le dossier est un arbre lié. */
function configDe(dossier) {
  const g = join(dossier, ".git");
  try {
    if (statSync(g).isDirectory()) return { texte: readFileSync(join(g, "config"), "utf8"), arbre_lie: false };
    const m = /^gitdir:\s*(.+)$/m.exec(readFileSync(g, "utf8"));
    if (!m) return { texte: "", arbre_lie: true };
    const principal = m[1].trim().replace(/[\\/]worktrees[\\/][^\\/]+[\\/]?$/, "");
    return { texte: readFileSync(join(principal, "config"), "utf8"), arbre_lie: true };
  } catch { return { texte: "", arbre_lie: false }; }
}

/** Le dépôt distant `origin` d'une configuration : `{ nom, github }`, ou `null`. `github` : « propriétaire/nom » chez cet hébergeur. */
function distantDe(config) {
  const m = /\[remote "origin"\][^[]*?\burl\s*=\s*(\S+)/.exec(config);
  if (!m) return null;
  const adresse = m[1].replace(/[\\/]+$/, "").replace(/\.git$/i, "");
  const nom = adresse.split(/[\\/:]/).pop() || null;
  const gh = /github\.com[:/]([^/\\:]+)\/([^/\\]+)$/i.exec(adresse);
  return nom ? { nom, github: gh ? `${gh[1]}/${gh[2]}` : null } : null;
}

/** Les dépôts clonés sous une racine : `[{ dossier, arbre_lie, nom_distant, github }]`. Aucun processus lancé. */
export function depotsDuPoste(racine = RACINE_PAR_DEFAUT) {
  let entrees = [];
  try { entrees = readdirSync(racine, { withFileTypes: true }); } catch { return []; }
  const depots = [];
  for (const e of entrees) {
    if (!e.isDirectory() || !existsSync(join(racine, e.name, ".git"))) continue;
    const { texte, arbre_lie } = configDe(join(racine, e.name));
    const distant = distantDe(texte);
    depots.push({ dossier: e.name, arbre_lie, nom_distant: distant ? distant.nom : null, github: distant ? distant.github : null });
  }
  return depots;
}

// TF-3539 (29/12/2026) : la liste vient de `NOMS_PUBLICS_DE_L_ECOSYSTEME` (lib-parc), que l'anonymiseur et la porte de publication lisent aussi ; elle porte les produits déclarés.
const NOMS_PUBLICS = new Set(NOMS_PUBLICS_DE_L_ECOSYSTEME.map((n) => n.toLowerCase()));
// LE PRÉFIXE DE L'ÉCOSYSTÈME EST PUBLIC (mesuré le 24/12/2026 sur 615 lots réels) : les 3 lots relevés l'étaient pour un nom
// « digit-ai… », exercices et site de la marque, déjà cités dans des fichiers suivis du pilot. Aucun n'était un nom à protéger.
// Un dossier « digit-ai… » que rien ne déclare est l'affaire du relevé d'ouverture du poste (`bootstrap.mjs`), pas de celui-ci.
const PREFIXE_ECOSYSTEME = /^digit-ai/i;
const estNomPublic = (nom) => NOMS_PUBLICS.has(nom.toLowerCase()) || PREFIXE_ECOSYSTEME.test(nom) || PRODUITS_DE_L_ECOSYSTEME.has(nom) || estNomPublicDeLEcosysteme(nom);
/** Les noms publics déclarés, à masquer dans un texte avant d'y chercher un nom privé : « design » ne se lit pas dans « digit-ai-forge-design ». */
const NOMS_PUBLICS_DECLARES = [...NOMS_PUBLICS].sort((a, b) => b.length - a.length);

/** Les clés de la table des produits et ses noms commerciaux, repliés : un produit connu sous une autre casse reste connu. */
function clesDesTables() {
  try {
    const table = JSON.parse(readFileSync(cheminsTables().produits, "utf8"));
    return new Set([...Object.keys(table.produits || {}), ...nomsCommerciauxDe(table).map(([nom]) => nom)].map((k) => plier(k).toLowerCase()));
  } catch { return new Set(); }
}
function connuDesTables(nom, cles) {
  if (/^(Produit|Client|Fournisseur|Sigle)-[A-Za-z0-9]+$/.test(nom) || cles.has(plier(nom).toLowerCase())) return true;
  try { return anonymiser(nom).texte !== nom; } catch { return false; }
}

/** Les noms à chercher dans un lot : `[{ nom, dossier, github, distant }]`, un par nom, sans nom public ni nom connu des tables. */
export function candidats(racine = RACINE_PAR_DEFAUT) {
  const cles = clesDesTables();
  const vus = new Set(), liste = [];
  for (const d of depotsDuPoste(racine)) {
    for (const nom of [d.arbre_lie ? null : d.dossier, d.nom_distant]) {
      if (!nom || nom.length < 2 || vus.has(nom.toLowerCase())) continue;
      vus.add(nom.toLowerCase());
      if (estNomPublic(nom) || connuDesTables(nom, cles)) continue;
      liste.push({ nom, dossier: d.dossier, github: d.github, distant: Boolean(d.nom_distant) });
    }
  }
  return liste;
}

/** La visibilité d'un dépôt chez son hébergeur : « public », « prive », ou `null` quand elle ne se mesure pas. Lecture seule. */
export function visibiliteParGh(depot) {
  if (!depot || !depot.github) return null;
  const r = spawnSync("gh", ["repo", "view", depot.github, "--json", "visibility", "--jq", ".visibility"], { encoding: "utf8", timeout: 15000, windowsHide: true });
  if (r.error || r.status !== 0) return null;
  const v = String(r.stdout || "").trim().toUpperCase();
  return v === "PUBLIC" ? "public" : v === "PRIVATE" || v === "INTERNAL" ? "prive" : null;
}
function sansMesure() { return null; }
/** La mesure employée sans injection : l'hébergeur, sauf dans un banc, qui n'appelle jamais le réseau. */
export function visibiliteParDefaut() {
  // TF-3427 (24/12/2026) : le drapeau se nomme par une constante. Écrit en clair dans l'appel qui le cherche, il faisait jouer ce fichier par le harnais comme s'il
  // portait sa propre recette (I2 ter de `oracles\self-tests.mjs` lit le code) ; sa recette est `depots-prives.test.mjs`.
  const DRAPEAU_DE_BANC = "--self-test";
  const banc = /\.test\.mjs$/i.test(process.argv[1] || "") || process.argv.includes(DRAPEAU_DE_BANC) || process.env[MARQUEUR_BANC] === "1";
  return banc ? sansMesure : visibiliteParGh;
}

/**
 * Les noms de dépôts du poste cités par un texte et à qualifier : `[{ forme, visibilite }]`, `visibilite` valant
 * « prive », « sans_distant » ou « non_mesuree ». Le nom le plus long d'abord : un nom contenu dans un autre ne se
 * relève pas à sa place. `liste` : des candidats déjà calculés, pour ne lire le parc qu'une fois par accueil.
 */
export function aQualifier(textes, { racine = RACINE_PAR_DEFAUT, visibilite = visibiliteParDefaut(), liste = null } = {}) {
  let reste = (Array.isArray(textes) ? textes : [textes]).filter((t) => typeof t === "string").join("\n");
  if (!reste.trim()) return [];
  // Les noms publics déclarés sont masqués d'abord, le plus long en tête : un nom privé ne se lit pas à l'intérieur de l'un d'eux.
  for (const n of NOMS_PUBLICS_DECLARES) reste = reste.replace(new RegExp(echapper(n), "gi"), (m) => "#".repeat(m.length));
  const trouves = [], mesures = new Map();
  for (const c of [...(liste || candidats(racine))].sort((a, b) => b.nom.length - a.nom.length)) {
    const re = new RegExp(`(?<![A-Za-z0-9])${echapper(c.nom)}(?![A-Za-z0-9])`, c.nom.length < SEUIL_CASSE ? "g" : "gi");
    if (!re.test(reste)) continue;
    re.lastIndex = 0;
    reste = reste.replace(re, (m) => "#".repeat(m.length));
    let v = "sans_distant";
    if (c.distant) {
      const cle = c.github || c.dossier;
      if (!mesures.has(cle)) mesures.set(cle, visibilite(c));
      v = mesures.get(cle) || "non_mesuree";
    }
    if (v !== "public") trouves.push({ forme: c.nom, visibilite: v });
  }
  return trouves;
}

const LIBELLE = { prive: "dépôt privé", sans_distant: "sans dépôt distant", non_mesuree: "visibilité non mesurée" };
/** Le message à l'écran pour un lot : il nomme les formes et les 2 issues ; `null` quand il n'y a rien. */
export function messageAQualifier(trouves, ou = "") {
  if (!trouves || !trouves.length) return null;
  return `[DÉPÔT PRIVÉ À QUALIFIER] ${trouves.length} nom(s) de dépôt du poste${ou ? ` dans ${ou}` : ""}, inconnu(s) des tables : `
    + `${trouves.map((t) => `« ${t.forme} » (${LIBELLE[t.visibilite] || t.visibilite})`).join(", ")}\n`
    + "  Le lot cite ce dépôt ? Son nom ne reste pas dans un fichier suivi du pilot : le remplacer par un rôle (« un dépôt privé du porteur ») "
    + "AVANT l'enregistrement du lot, ou l'inscrire à la table des produits du canal, en forme bornée s'il est aussi un mot courant ; "
    + "mot courant employé dans son sens ordinaire : rien à faire (TF-3430, D-326 (a) du 24/12/2026).";
}

if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === String(process.argv[1]).replace(/\//g, "\\").toLowerCase()) {
  if (!process.argv[2]) { console.error("usage : node todo/depots-prives.mjs <fichier>"); process.exit(2); }
  const trouves = aQualifier([readFileSync(process.argv[2], "utf8")]);
  console.log(trouves.length ? messageAQualifier(trouves, process.argv[2]) : `aucun nom de dépôt du poste relevé dans ${process.argv[2]}`);
  process.exit(trouves.length ? 1 : 0);
}
