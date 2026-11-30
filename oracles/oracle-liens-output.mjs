#!/usr/bin/env node
/**
 * oracle-liens-output.mjs — UN LIVRABLE D'output\ QUI CITE UN AUTRE LIVRABLE LE CITE PAR UN CHEMIN QUI EXISTE (TF-2930, 30/11/2026).
 *
 * Le fait. Le 30/11/2026, en tranchant les sceaux du pilot, la synthèse 20261121a liait une revue réindexée le 21/11 de c en m.
 * Mesuré sur les 743 fichiers .md d'output : 151 liens vers un livrable daté menaient à un fichier absent, dans 126 fichiers.
 * 63 avaient un renvoi au journal des renommages, 80 un renommage dans l'histoire git sans renvoi (rangement en sous-dossiers
 * du 16/10, réindexations), 8 n'étaient pas des liens (chemins coupés par un saut de ligne, « … » mis pour un nom). Aucun
 * contrôle ne les voyait : la loi 1 du pilot, « toute affordance est câblée ou n'existe pas », n'avait pas d'oracle sur output.
 *
 * Ce qui est jugé. Chaque fichier .md sous output\ (archives et old\ compris, README et LISEZMOI exclus : ils sont générés et
 * jugés par oracle-readme-dossiers). Dans chacun, hors blocs de code délimités : les liens markdown `](output/…)` et les
 * chemins entre accents graves `` `output\…` `` sur une seule ligne, dont la cible est un livrable DATÉ (nom terminé par
 * « - AAAAMMJJ<indice>.md|html|pdf », règle R-4). Une cible absente est cherchée, dans cet ordre :
 *   1. le renvoi du journal des renommages (`references\RENOMMAGES-LIVRABLES.jsonl`, `lib-renommages-livrables.mjs`) ;
 *   2. un renommage de l'histoire git du dossier output ;
 *   3. un fichier du même nom, unique sous output\.
 *
 * Règles.
 *   LO-1 bloquant  — lien mort dont aucune voie ne retrouve la cible : à corriger à la main, ou à retirer.
 *   LO-2 majeur    — lien mort dont la cible a été renommée SANS renvoi (voie 2 ou 3) : le renommage n'a laissé aucune trace
 *                    qu'un lecteur ou un outil puisse suivre. Remède : `--corriger`.
 *   LO-3 avertissement — lien mort qu'un renvoi du journal résout : le renommage est tracé, comme D-236 (a) le veut
 *                    (`scripts\renommer-livrable.mjs`), et l'outillage le suit ; le lecteur qui clique, non. `--corriger` le réécrit.
 *
 * Usage : node oracles\oracle-liens-output.mjs [--base <dépôt>]        → verdict JSON, exit 0 PASS · 1 FAIL · 2 SANS_OBJET
 *         node oracles\oracle-liens-output.mjs [--base <dépôt>] --corriger → réécrit chaque lien dont la cible est retrouvée,
 *           dans la forme où il était écrit (barres obliques inverses, encodage %20), puis rend le verdict de l'arbre corrigé.
 * Un fichier scellé que `--corriger` réécrit sort de son sceau : la liste des fichiers réécrits est rendue (`reecrits`), pour
 * que la session re-scelle ceux qui l'étaient (`scripts\verifier-jugement.mjs <fichier> --sceller`).
 */
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { join, basename } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { suivreRenommage } from "./lib-renommages-livrables.mjs";

export const VERSION = "1.0.0";
const BS = String.fromCharCode(92);
const DATE = / - \d{8}[a-z]+\.(?:md|html|pdf)$/i;
const NON_LIVRABLE = /^(?:README|LISEZMOI)\.md$/i;

export const NON_JUGE = [
  "un lien RELATIF (`../…`, `./…`) ou vers un autre dépôt : la convention des restitutions cite depuis la racine du dépôt (`output/…`), un lien relatif n'a pas de base sûre",
  "un lien vers un fichier NON DATÉ (README, notice, index) : il n'est pas un livrable à indice, et un index se régénère",
  "les pages HTML d'output : leurs liens se jugent au rendu (`render_page.py`), pas ici",
  "un chemin cité dans un bloc de code délimité, ou coupé par un saut de ligne, ou qui porte « … » ou « < » : c'est un exemple ou un gabarit, pas un lien",
  "l'ANCRE d'un lien (`#section`) : seul le fichier est cherché",
  "le CONTENU de la cible : un lien vers le bon fichier qui ne dit plus ce que la phrase annonce n'est pas vu",
];

const versSlash = (p) => p.split(BS).join("/");

function fichiersMd(racine) {
  const out = [];
  const parcourir = (d) => {
    let noms = [];
    try { noms = readdirSync(d); } catch { return; }
    for (const n of noms) {
      const p = join(d, n);
      let s; try { s = statSync(p); } catch { continue; }
      if (s.isDirectory()) parcourir(p);
      else if (n.toLowerCase().endsWith(".md") && !NON_LIVRABLE.test(n)) out.push(p);
    }
  };
  parcourir(join(racine, "output"));
  return out;
}

/** Retire les blocs de code délimités en gardant les positions (remplacés par des blancs de même longueur). */
function sansBlocsDeCode(texte) {
  return texte.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, (m) => m.replace(/[^\n]/g, " "));
}

/** Les liens d'un texte : { brut, forme, cible } ; `cible` relative à la racine, barres obliques, décodée. */
export function liensDe(texte) {
  const t = sansBlocsDeCode(texte);
  const liens = [];
  const ajouter = (brut, forme) => {
    let net = brut.trim();
    if (forme === "lien" && net.startsWith("<") && net.endsWith(">")) net = net.slice(1, -1);
    net = net.replace(/#[^/\\]*$/, "");
    let cible = net;
    if (forme === "lien") { try { cible = decodeURIComponent(net); } catch { /* garde la forme brute */ } }
    cible = versSlash(cible);
    if (!/^output\//i.test(cible) || /[…<>*]/.test(cible) || !DATE.test(cible)) return;
    liens.push({ brut: net, forme, cible });
  };
  for (const m of t.matchAll(/\]\((<[^>\n]+>|[^)\s]+)\)/g)) ajouter(m[1], "lien");
  for (const m of t.matchAll(/`([^`\n]+)`/g)) ajouter(m[1], "code");
  return liens;
}

/** Table des renommages de l'histoire git sous output : ancien → nouveau (le plus récent l'emporte). null hors dépôt git. */
export function renommagesGit(racine) {
  let log;
  try {
    log = execFileSync("git", ["-c", "core.quotepath=off", "log", "--format=", "--diff-filter=R", "-M", "--name-status", "--", "output"],
      { cwd: racine, encoding: "utf8", maxBuffer: 256 << 20, stdio: ["ignore", "pipe", "ignore"] });
  } catch { return null; }
  const renoms = new Map();
  for (const l of log.split("\n")) {
    const m = /^R\d*\t(.+)\t(.+)$/.exec(l.replace(/\r$/, ""));
    if (m && !renoms.has(m[1])) renoms.set(m[1], m[2]);
  }
  return renoms;
}

/** Cherche la cible courante d'un lien mort. Rend { voie, vers } ; voie ∈ renvoi | git | nom | introuvable | ambigu. */
function retrouver(racine, cible, renoms, parNom) {
  const r = suivreRenommage(racine, cible);
  if (r && existsSync(r.complet)) return { voie: "renvoi", vers: r.chemin };
  if (renoms) {
    let c = cible, n = 0;
    while (renoms.has(c) && n < 20) { c = renoms.get(c); n++; }
    if (n && existsSync(join(racine, c))) return { voie: "git", vers: c };
  }
  const memes = parNom.get(basename(cible).normalize("NFC").toLowerCase()) || [];
  if (memes.length === 1) return { voie: "nom", vers: memes[0] };
  return { voie: memes.length > 1 ? "ambigu" : "introuvable", vers: null, candidats: memes };
}

/** Réécrit `vers` dans la forme du lien d'origine : barres obliques inverses, encodage pour cent. */
export function dansLaForme(brut, forme, vers) {
  let v = vers;
  if (brut.includes(BS)) v = v.split("/").join(BS);
  if (forme === "lien" && /%[0-9A-Fa-f]{2}/.test(brut)) {
    const autres = brut.replace(/%20/g, "").match(/%[0-9A-Fa-f]{2}/);
    v = autres ? encodeURI(v) : v.replace(/ /g, "%20");
  } else if (forme === "lien" && / /.test(v) && !/ /.test(brut)) {
    v = v.replace(/ /g, "%20");
  }
  return v;
}

export function juger(racine, { corriger = false } = {}) {
  const fichiers = fichiersMd(racine);
  const parNom = new Map();
  const parcourir = (d) => {
    let noms = []; try { noms = readdirSync(d); } catch { return; }
    for (const n of noms) {
      const p = join(d, n);
      let s; try { s = statSync(p); } catch { continue; }
      if (s.isDirectory()) parcourir(p);
      else {
        const k = n.normalize("NFC").toLowerCase();
        if (!parNom.has(k)) parNom.set(k, []);
        parNom.get(k).push(versSlash(p.slice(racine.length + 1)));
      }
    }
  };
  parcourir(join(racine, "output"));
  const renoms = renommagesGit(racine);
  const findings = [];
  const reecrits = [];
  let liensLus = 0, corriges = 0;
  for (const f of fichiers) {
    const rel = versSlash(f.slice(racine.length + 1));
    let texte = readFileSync(f, "utf8");
    const vus = new Set();
    let change = false;
    for (const l of liensDe(texte)) {
      liensLus++;
      if (existsSync(join(racine, l.cible))) continue;
      const cle = l.forme + "\u0000" + l.brut;
      if (vus.has(cle)) continue;
      vus.add(cle);
      const r = retrouver(racine, l.cible, renoms, parNom);
      if (corriger && r.vers) {
        const neuf = dansLaForme(l.brut, l.forme, r.vers);
        const avant = texte;
        texte = l.forme === "lien"
          ? texte.split("](" + l.brut + ")").join("](" + neuf + ")").split("](<" + l.brut + ">)").join("](<" + neuf + ">)")
          : texte.split("`" + l.brut + "`").join("`" + neuf + "`");
        if (texte !== avant) { change = true; corriges++; continue; }
      }
      if (r.voie === "renvoi") {
        findings.push({ regle: "LO-3", severite: "avertissement", ou: rel, cible: l.cible, vers: r.vers,
          message: `lien vers un livrable renommé, résolu par le renvoi du journal : ${r.vers}. Le lecteur qui clique tombe sur un fichier absent ; \`--corriger\` réécrit le lien.` });
      } else if (r.vers) {
        findings.push({ regle: "LO-2", severite: "majeur", ou: rel, cible: l.cible, vers: r.vers,
          message: `lien mort : la cible a été renommée sans renvoi au journal (retrouvée par ${r.voie === "git" ? "l'histoire git" : "son nom, unique sous output"}) : ${r.vers}. Remède : \`--corriger\`.` });
      } else {
        findings.push({ regle: "LO-1", severite: "bloquant", ou: rel, cible: l.cible,
          message: r.voie === "ambigu"
            ? `lien mort : ${r.candidats.length} fichiers portent ce nom sous output (${r.candidats.join(" ; ")}), aucun ne s'impose. À corriger à la main.`
            : "lien mort : aucun renvoi, aucun renommage de l'histoire, aucun fichier du même nom. À corriger à la main, ou à retirer." });
      }
    }
    if (change) { writeFileSync(f, texte, "utf8"); reecrits.push(rel); }
  }
  const durs = findings.filter((x) => x.severite === "bloquant" || x.severite === "majeur");
  return {
    outil: "oracle-liens-output", version: VERSION, base: racine,
    verdict: durs.length ? "FAIL" : "PASS",
    mesure: { fichiers_lus: fichiers.length, liens_lus: liensLus, morts: findings.length, ...(corriger ? { corriges } : {}),
      par_regle: { "LO-1": findings.filter((x) => x.regle === "LO-1").length, "LO-2": findings.filter((x) => x.regle === "LO-2").length,
        "LO-3": findings.filter((x) => x.regle === "LO-3").length },
      histoire_git: renoms ? "lue" : "absente (hors dépôt git) : la voie 2 n'est pas jouée" },
    ...(corriger ? { reecrits } : {}),
    findings,
    non_juge: NON_JUGE,
    remede: "node oracles\\oracle-liens-output.mjs --corriger, puis re-sceller un à un les fichiers réécrits qui étaient scellés ; un LO-1 se corrige à la main",
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].toLowerCase()) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--base");
  const racine = i >= 0 ? args[i + 1] : process.cwd();
  if (!existsSync(join(racine, "output"))) {
    process.stdout.write(JSON.stringify({ outil: "oracle-liens-output", version: VERSION, base: racine, verdict: "SANS_OBJET",
      findings: [], non_juge: NON_JUGE, message: "aucun dossier output sous la base" }, null, 1) + "\n");
    process.exit(2);
  }
  const r = juger(racine, { corriger: args.includes("--corriger") });
  process.stdout.write(JSON.stringify(r, null, 1) + "\n");
  process.exit(r.verdict === "FAIL" ? 1 : 0);
}
