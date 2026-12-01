#!/usr/bin/env node
/**
 * lib-canal-stable.mjs — LE CANAL STABLE DE LA FACTORY (D-262 (a) du 01/12/2026).
 *
 * Le fait : un produit lisait la Factory dans l'arbre de travail du pilot (`<racine>\digit-ai-factory`), où
 * d'autres sessions écrivent. Le 01/12/2026, l'installation d'un produit neuf a rendu « INSTALLATION
 * INCOMPLÈTE » pour 68 modifications non enregistrées du pilot, que ce produit ne lisait même pas.
 *
 * La réponse : une VERSION STABLE est un même tag `stable-AAAAMMJJx` posé sur le pilot et sur les 13 forges
 * publiques, publié par `scripts/publier-version-stable.mjs` après sa porte. Un poste la tire dans
 * `<racine>\_stable\<version>\` (un clone propre par dépôt, au tag, jamais modifié), et le pointeur
 * `<racine>\_stable\COURANTE.json` désigne la version que lisent les produits. Une version arrive complète ou
 * pas du tout : elle se construit à côté, se vérifie, puis le pointeur bascule (écriture puis renommage).
 *
 * Ce module ne porte que des lectures et des écritures locales ; le réseau passe par `git`, appelé par
 * `canal-stable.mjs` et `publier-version-stable.mjs`.
 */
import { existsSync, readFileSync, writeFileSync, renameSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { FORGES, PILOT, CANAL } from "./lib-parc.mjs";

export const DOSSIER_CANAL = "_stable";
export const POINTEUR = "COURANTE.json";
export const JOURNAL = "journal.jsonl";
export const MOTIF_VERSION = /^stable-(\d{8})([a-z]+)$/;
export const PROPRIETAIRE_PAR_DEFAUT = "https://github.com/iguane39/";

/** Les dépôts d'une version stable : le pilot, puis les forges publiques, dans l'ordre de lib-parc. */
export const depotsDuParc = (forges = FORGES) => [
  { nom: PILOT, preuve: "bootstrap.mjs" },
  ...forges.filter((f) => !f.prive).map((f) => ({ nom: f.nom, preuve: f.preuve })),
];

/**
 * Les dépôts de DONNÉES vivantes : ils ne se figent pas avec une version (tables de pseudonymes, file de
 * tickets). La version stable les relie par une jonction vers le dossier vivant du poste, quand il existe.
 */
export const DONNEES_VIVANTES = [CANAL.dossier, ...FORGES.filter((f) => f.prive).map((f) => f.nom)];

export const dossierCanal = (racine) => join(resolve(racine), DOSSIER_CANAL);

/**
 * La racine du poste (le parc vivant), vue depuis un pilot qui peut être celui d'une version stable :
 * `FORGE_RACINE_POSTE` (posée par le lanceur des produits), sinon le parent de `_stable` quand ce pilot
 * vit dans une version, sinon `FORGE_ROOT`, sinon le parent du pilot.
 */
export function racineDuPoste(pilot, env = process.env) {
  if (env.FORGE_RACINE_POSTE) return resolve(env.FORGE_RACINE_POSTE);
  const p = resolve(pilot).split(/[\\/]/);
  const i = p.lastIndexOf(DOSSIER_CANAL);
  if (i > 0 && MOTIF_VERSION.test(p[i + 1] || "")) return p.slice(0, i).join("/") || "/";
  if (env.FORGE_ROOT) return resolve(env.FORGE_ROOT);
  return resolve(pilot, "..");
}

/** Ordre des versions : la date, puis le suffixe (a < b < … < z < aa). */
export function comparerVersions(a, b) {
  const x = MOTIF_VERSION.exec(a || ""), y = MOTIF_VERSION.exec(b || "");
  if (!x || !y) return x ? 1 : y ? -1 : 0;
  if (x[1] !== y[1]) return x[1] < y[1] ? -1 : 1;
  if (x[2].length !== y[2].length) return x[2].length - y[2].length;
  return x[2] < y[2] ? -1 : x[2] > y[2] ? 1 : 0;
}

export const plusRecente = (versions) => versions.filter((v) => MOTIF_VERSION.test(v)).sort(comparerVersions).pop() || null;

/** La version suivante du jour : `stable-AAAAMMJJa`, ou la lettre d'après si le jour en porte déjà une. */
export function versionSuivante(existantes, date = new Date()) {
  const jour = date.toISOString().slice(0, 10).replace(/-/g, "");
  const duJour = existantes.filter((v) => MOTIF_VERSION.exec(v)?.[1] === jour).sort(comparerVersions);
  if (!duJour.length) return `stable-${jour}a`;
  const s = MOTIF_VERSION.exec(duJour.pop())[2];
  const n = [...s].reduce((acc, c) => acc * 26 + (c.charCodeAt(0) - 96), 0) + 1;
  let r = "", k = n;
  while (k > 0) { const m = (k - 1) % 26; r = String.fromCharCode(97 + m) + r; k = Math.floor((k - 1) / 26); }
  return `stable-${jour}${r}`;
}

/** L'adresse d'un dépôt, dérivée de l'origin du pilot du poste (`…/digit-ai-factory.git`), sinon du propriétaire connu. */
export function adresseDe(nom, { racine, source } = {}) {
  // Une source locale (recette, miroir) passe en `file://` : un clone `--depth 1` l'exige.
  if (source) return /^[a-z]+:\/\//i.test(source) ? `${source.replace(/\/?$/, "/")}${nom}.git` : pathToFileURL(join(resolve(source), nom)).href;
  let base = PROPRIETAIRE_PAR_DEFAUT;
  if (racine && existsSync(join(racine, PILOT, ".git"))) {
    const r = spawnSync("git", ["-C", join(racine, PILOT), "remote", "get-url", "origin"], { encoding: "utf8", windowsHide: true });
    const o = (r.stdout || "").trim();
    if (r.status === 0 && /digit-ai-factory(\.git)?$/i.test(o)) base = o.replace(/digit-ai-factory(\.git)?$/i, "");
  }
  return `${base}${nom}.git`;
}

/**
 * Le pointeur du poste : `{ version, dossier, bascule_le, shas, precedente }`. Rendu seulement s'il désigne
 * une version présente et lisible (le pilot de la version porte `bootstrap.mjs`) ; sinon `null`, et le
 * lecteur retombe sur l'arbre de travail, comme avant le canal.
 */
export function lireCourante(racine) {
  const f = join(dossierCanal(racine), POINTEUR);
  if (!existsSync(f)) return null;
  try {
    const c = JSON.parse(readFileSync(f, "utf8"));
    if (!MOTIF_VERSION.test(c.version || "") || !c.dossier) return null;
    const parc = join(dossierCanal(racine), c.dossier);
    if (!existsSync(join(parc, PILOT, "bootstrap.mjs"))) return null;
    return { ...c, parc, pilot: join(parc, PILOT) };
  } catch { return null; }
}

/** Écrit le pointeur d'un seul geste : fichier voisin, puis renommage (un lecteur ne voit jamais un pointeur à moitié écrit). */
export function ecrireCourante(racine, contenu) {
  const d = dossierCanal(racine);
  mkdirSync(d, { recursive: true });
  const tmp = join(d, `${POINTEUR}.${process.pid}.tmp`);
  writeFileSync(tmp, JSON.stringify(contenu, null, 1) + "\n", "utf8");
  renameSync(tmp, join(d, POINTEUR));
}

export function journaliser(racine, entree) {
  const d = dossierCanal(racine);
  mkdirSync(d, { recursive: true });
  writeFileSync(join(d, JOURNAL), JSON.stringify({ ts: new Date().toISOString(), ...entree }) + "\n", { encoding: "utf8", flag: "a" });
}
