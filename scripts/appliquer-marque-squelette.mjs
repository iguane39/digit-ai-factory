#!/usr/bin/env node
/**
 * appliquer-marque-squelette.mjs — UN SQUELETTE DE DOCUMENT SUIT LA MARQUE QUE LE CLIENT DÉCLARE, EN UN SEUL ENDROIT (TF-2873, retour Produit-81 du 24/11/2026).
 *
 * LE FAIT. Le 24/11/2026, deux dossiers d'architecture du même client, au même gabarit (gd-dossier-architecture 1.1.1), ont été produits par deux
 * sessions parallèles. Le squelette du gabarit est à la charte Digit-AI ; chaque session a inventé son propre rendu à la marque du client, et les deux
 * formats différaient. Le porteur a demandé pourquoi. Un dossier a été remis en forme, un indice de plus est parti pour le schéma, une feuille de style
 * a été copiée deux fois, et la reprise du format de l'un a copié une feuille que l'autre session modifiait encore : deux passes complètes de vérificateurs.
 *
 * CE QUE FAIT LE SCRIPT. Il pose la marque DÉCLARÉE du client sur un squelette HTML du pilot, sans en inventer le dessin : les valeurs viennent du fichier de
 * jetons du client (`:root { --nom: valeur; }`, la sortie de `systeme-de-marque`), et SEULS les noms que le squelette déclare lui-même dans son `:root`
 * se surchargent (le squelette est le contrat : un jeton qu'il ne connaît pas est rendu en « ignorés », jamais ajouté). Le résultat est le squelette,
 * octet pour octet, plus UN bloc `<style id="marque-declaree">` posé après la feuille du squelette et une balise `<meta name="marque-declaree">`. Rejouer
 * le script sur son résultat remplace le bloc au lieu d'en empiler un second : deux sessions qui partent du même squelette et des mêmes jetons rendent
 * le même fichier.
 *
 * REFUS (exit 1, rien n'est écrit) : un jeton dont la valeur peut sortir de la déclaration (`url(`, `@import`, accolade, balise, `expression(`) ; aucun jeton
 * applicable ; un squelette sans `:root` ni feuille de style. Ce qui est propre au client (logo, polices, mentions) vit dans son projet commun, jamais ici.
 *
 * NON JUGÉ : que les couleurs du client tiennent le contraste (oracles du rendu : `run-oracles-design.mjs --rendu` de forge-design, à jouer sur le résultat) ;
 * le thème sombre (le bloc ne surcharge que ce que `:root` déclare) ; les polices (aucun chargement réseau n'est ajouté).
 *
 * Usage : node scripts/appliquer-marque-squelette.mjs <squelette.html> --jetons <jetons.css> --sortie <rendu.html> [--marque <nom>] [--json]
 * Exit : 0 rendu écrit ; 1 refus ; 2 usage ou fichier illisible.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RE_BLOC = /[ \t]*<style id="marque-declaree"[^>]*>[\s\S]*?<\/style>[ \t]*\r?\n?/;
const RE_META = /[ \t]*<meta name="marque-declaree"[^>]*>[ \t]*\r?\n?/;
const DANGEREUX = /url\s*\(|@import|expression\s*\(|[{}<>]|\/\*|\*\/|\\|;/i;

/** Les déclarations `--nom: valeur` d'un texte CSS (tous les blocs). Pure. */
export function lireJetons(css) {
  const out = new Map();
  for (const m of String(css).replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--[A-Za-z][\w-]*)\s*:\s*([^;{}]+?)\s*(?=;|\}|$)/g)) out.set(m[1], m[2].trim());
  return out;
}

/** Les noms que le squelette déclare dans ses blocs `:root` (hors son éventuel bloc de marque). Pure. */
export function jetonsDuSqueletteHtml(html) {
  const sans = String(html).replace(RE_BLOC, "");
  const noms = new Set();
  for (const bloc of sans.matchAll(/:root\s*\{([^}]*)\}/g)) for (const m of bloc[1].matchAll(/(--[A-Za-z][\w-]*)\s*:/g)) noms.add(m[1]);
  return noms;
}

/** Pose la marque. Rend { html, appliques, ignores, dangereux } ou { refus }. Pure. */
export function appliquer(html, jetons, marque = "marque déclarée") {
  const brut = String(html);
  const connus = jetonsDuSqueletteHtml(brut);
  if (!connus.size || !/<\/style>/i.test(brut)) return { refus: "le squelette ne porte ni `:root` avec des jetons ni feuille de style : rien à surcharger" };
  const appliques = [], ignores = [], dangereux = [];
  for (const [nom, valeur] of jetons) {
    if (!connus.has(nom)) { ignores.push(nom); continue; }
    if (DANGEREUX.test(valeur) || !valeur) { dangereux.push(nom); continue; }
    appliques.push([nom, valeur]);
  }
  if (dangereux.length) return { refus: `valeur(s) qui peuvent sortir de la déclaration : ${dangereux.join(", ")} (url, @import, accolade, balise, point-virgule ou commentaire refusés)`, dangereux };
  if (!appliques.length) return { refus: `aucun jeton du client ne correspond à un jeton du squelette (${ignores.length} ignoré(s))`, ignores };
  const nomSur = String(marque).replace(/["<>&]/g, "").slice(0, 80) || "marque déclarée";
  const bloc = `  <style id="marque-declaree" data-marque="${nomSur}">\n    :root {\n${appliques.map(([n, v]) => `      ${n}: ${v};`).join("\n")}\n    }\n  </style>\n`;
  const sansAncien = brut.replace(RE_BLOC, "").replace(RE_META, "");
  const i = sansAncien.search(/<\/style>/i);
  const finLigne = sansAncien.indexOf("\n", i);
  const pos = finLigne < 0 ? sansAncien.length : finLigne + 1;
  const meta = `  <meta name="marque-declaree" content="${nomSur}">\n`;
  return { html: sansAncien.slice(0, pos) + bloc + meta + sansAncien.slice(pos), appliques: appliques.map(([n]) => n), ignores };
}

export function executer(argv) {
  const a = { squelette: null, jetons: null, sortie: null, marque: "marque déclarée", json: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    const val = () => { const v = argv[++i]; if (v === undefined || v.startsWith("--")) throw new Error(`${x} attend une valeur`); return v; };
    try {
      if (x === "--jetons") a.jetons = val();
      else if (x === "--sortie") a.sortie = val();
      else if (x === "--marque") a.marque = val();
      else if (x === "--json") a.json = true;
      else if (x.startsWith("--")) return { code: 2, sortie: `appliquer-marque-squelette : option inconnue : ${x}` };
      else a.squelette = x;
    } catch (e) { return { code: 2, sortie: `appliquer-marque-squelette : ${e.message}` }; }
  }
  if (!a.squelette || !a.jetons || !a.sortie) return { code: 2, sortie: "appliquer-marque-squelette : <squelette.html>, --jetons et --sortie sont requis" };
  if (!existsSync(a.squelette) || !existsSync(a.jetons)) return { code: 2, sortie: `appliquer-marque-squelette : fichier introuvable (${!existsSync(a.squelette) ? a.squelette : a.jetons})` };
  const jetons = lireJetons(readFileSync(a.jetons, "utf8"));
  if (!jetons.size) return { code: 2, sortie: "appliquer-marque-squelette : aucun jeton `--nom: valeur` lu dans le fichier de jetons" };
  const r = appliquer(readFileSync(a.squelette, "utf8"), jetons, a.marque);
  if (r.refus) return { code: 1, sortie: `appliquer-marque-squelette : REFUS — ${r.refus}` };
  mkdirSync(dirname(resolve(a.sortie)), { recursive: true });
  writeFileSync(a.sortie, r.html, "utf8");
  const rapport = { sortie: resolve(a.sortie), marque: a.marque, appliques: r.appliques, ignores: r.ignores };
  return { code: 0, sortie: a.json ? JSON.stringify(rapport, null, 2)
    : `Marque « ${a.marque} » posée sur ${r.appliques.length} jeton(s) du squelette (${r.appliques.join(", ")}) ; ${r.ignores.length} jeton(s) du client inconnu(s) du squelette, ignoré(s)${r.ignores.length ? ` : ${r.ignores.join(", ")}` : ""}. Écrit : ${resolve(a.sortie)}` };
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  const r = executer(process.argv.slice(2));
  (r.code === 0 ? console.log : console.error)(r.sortie);
  process.exit(r.code);
}
