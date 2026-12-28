#!/usr/bin/env node
/**
 * mesurer-longueur-fins-de-tour.mjs — QUELLE LONGUEUR ONT LES MESSAGES DE FIN DE TOUR ? (TF-1552, décision D-350 (a) du 28/12/2026.)
 *
 * LE FAIT. Le 28/12/2026, 8 lignes sont entrées en tête de `gabarits\RESTITUTION.md` (v2.85.0), à l'essai pour 14 jours. La campagne qui
 * les a mesurées montre leur prix : sur 4 cas gagnés, une réponse de 189 à 292 mots est devenue une restitution de 597 à 839 mots. Le
 * critère de retrait de D-350 (a) porte donc aussi sur la longueur : une médiane en hausse de plus de 20 % fait retirer les lignes. Ce
 * script rend cette médiane rejouable, avant et après, sur la même définition.
 *
 * CE QU'IL COMPTE, en lecture seule, dans les transcriptions de session de chaque profil `~\.claude*` du poste (jamais les sous-agents) :
 * un TOUR va d'un message humain au suivant ; son message de fin est le DERNIER texte de l'assistant du tour, daté dans la période. Les
 * mots se comptent hors des blocs de code délimités par des clôtures fermées, comme le fait la consigne. Un tour « a écrit » quand il
 * porte un appel Write, Edit, MultiEdit ou NotebookEdit. Le relevé rend, pour tous les tours et pour ceux qui ont écrit : le nombre, la
 * médiane, le neuvième décile et la part au-delà de 250 mots.
 *
 * Usage : node scripts\mesurer-longueur-fins-de-tour.mjs --depuis AAAA-MM-JJ [--jusqu-au AAAA-MM-JJ] [--transcripts <dossier>...] [--json]
 * Exit  : 0 relevé rendu ; 2 option invalide.
 */
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { dossiersParDefaut } from "./relever-contexte-sessions.mjs";
import { lireLignes, noterSaut } from "./lib-lecture-flux.mjs";
import { minuitParis } from "./mesurer-refus-fin-de-tour.mjs";

export const SEUIL_MOTS = 250;
const OUTILS_D_ECRITURE = new Set(["Write", "Edit", "MultiEdit", "NotebookEdit"]);

/** Les mots d'un texte, hors des blocs de code délimités par des clôtures fermées. Pur. */
export function compterMots(texte) {
  const sansCode = String(texte || "").replace(/^(```|~~~)[^\n]*\n[\s\S]*?\n\1[ \t]*$/gm, " ");
  return sansCode.split(/\s+/).filter(Boolean).length;
}

const quantile = (tries, q) => (tries.length ? tries[Math.min(tries.length - 1, Math.floor(q * tries.length))] : null);

/** Les messages de fin de tour d'une transcription : [{ ts, mots, a_ecrit }]. `lignes` est un itérable d'objets déjà décodés. Pur. */
export function finsDeTour(lignes) {
  const fins = [];
  let courant = null; // { ts, mots, a_ecrit }
  const clore = () => { if (courant && courant.mots !== null) fins.push(courant); courant = null; };
  for (const r of lignes) {
    if (!r || r.isSidechain) continue;
    const c = r.message && r.message.content;
    if (r.type === "user") {
      if (r.isMeta) continue;
      const resultat = Array.isArray(c) && c.some((b) => b && b.type === "tool_result");
      const texte = typeof c === "string" ? c : Array.isArray(c) ? c.filter((b) => b && b.type === "text").map((b) => b.text).join("\n") : "";
      if (resultat || !texte.trim() || /^Stop hook feedback:/.test(texte.trim())) continue; // le retour d'un hook ne ferme pas le tour
      clore();
      courant = { ts: null, mots: null, a_ecrit: false };
    } else if (r.type === "assistant" && Array.isArray(c)) {
      if (!courant) courant = { ts: null, mots: null, a_ecrit: false };
      for (const b of c) {
        if (b && b.type === "tool_use" && OUTILS_D_ECRITURE.has(b.name)) courant.a_ecrit = true;
        if (b && b.type === "text" && String(b.text || "").trim()) { courant.mots = compterMots(b.text); courant.ts = r.timestamp || courant.ts; }
      }
    }
  }
  clore();
  return fins;
}

function resumer(mots) {
  const t = [...mots].sort((a, b) => a - b);
  return { tours: t.length, mediane: quantile(t, 0.5), neuvieme_decile: quantile(t, 0.9), part_au_dela_du_seuil_pct: t.length ? Math.round((t.filter((m) => m > SEUIL_MOTS).length / t.length) * 1000) / 10 : null };
}

function lireArgs(argv) {
  const a = { depuis: null, jusqu: null, transcripts: [], json: false, erreur: null };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x === "--json") a.json = true;
    else if (x === "--depuis") a.depuis = argv[++i];
    else if (x === "--jusqu-au") a.jusqu = argv[++i];
    else if (x === "--transcripts") { while (argv[i + 1] && !argv[i + 1].startsWith("--")) a.transcripts.push(argv[++i]); }
    else a.erreur = `option inconnue : ${x}`;
  }
  const date = /^\d{4}-\d{2}-\d{2}$/;
  if (!a.erreur && !(a.depuis && date.test(a.depuis))) a.erreur = "--depuis AAAA-MM-JJ est requis";
  if (!a.erreur && a.jusqu && !date.test(a.jusqu)) a.erreur = "--jusqu-au attend AAAA-MM-JJ";
  return a;
}

export function executer(argv, { env = process.env, maintenant = new Date() } = {}) {
  const a = lireArgs(argv);
  if (a.erreur) return { code: 2, sortie: `mesurer-longueur-fins-de-tour : ${a.erreur}` };
  const depuisIso = minuitParis(a.depuis);
  const jusquIso = a.jusqu ? minuitParis(a.jusqu) : maintenant.toISOString();
  if (!(Date.parse(jusquIso) > Date.parse(depuisIso))) return { code: 2, sortie: "mesurer-longueur-fins-de-tour : la période est vide" };
  const dossiers = a.transcripts.length ? a.transcripts.map((d) => resolve(d)) : dossiersParDefaut(env);
  const sautes = [];
  let lues = 0;
  const tous = [], ecrits = [];
  for (const d of dossiers) {
    let noms; try { noms = readdirSync(d); } catch { continue; }
    for (const nom of noms) {
      if (!nom.endsWith(".jsonl")) continue;
      const fichier = join(d, nom);
      // Une transcription qui n'a plus été écrite depuis le début de la période ne porte aucun message de la période.
      try { if (statSync(fichier).mtimeMs < Date.parse(depuisIso)) continue; } catch { continue; }
      const lignes = [];
      const lecture = lireLignes(fichier, (ligne) => {
        if (!ligne.includes('"type":"assistant"') && !ligne.includes('"type":"user"')) return;
        try { lignes.push(JSON.parse(ligne)); } catch { /* ligne illisible : ignorée */ }
      });
      if (lecture.erreur) { noterSaut(sautes, fichier, lecture.erreur); continue; }
      lues++;
      for (const f of finsDeTour(lignes)) {
        if (!f.ts || f.ts < depuisIso || f.ts >= jusquIso) continue;
        tous.push(f.mots);
        if (f.a_ecrit) ecrits.push(f.mots);
      }
    }
  }
  const rapport = {
    outil: "mesurer-longueur-fins-de-tour", depuis: depuisIso, jusqu_au: jusquIso, dossiers: dossiers.length, transcriptions_lues: lues, transcriptions_sautees: sautes.length,
    seuil_mots: SEUIL_MOTS, tous_les_tours: resumer(tous), tours_qui_ont_ecrit: resumer(ecrits),
    non_juge: ["les sous-agents", "une écriture faite par une commande, que ce relevé ne compte pas comme une écriture", "un tour fermé par une notification de tâche de fond, comptée comme un message humain", "les postes et profils absents de ce poste"],
  };
  if (a.json) return { code: 0, sortie: JSON.stringify(rapport, null, 2) };
  const l = (nom, r) => `${nom} : ${r.tours} tour(s), médiane ${r.mediane ?? "—"} mots, neuvième décile ${r.neuvieme_decile ?? "—"} mots, ${r.part_au_dela_du_seuil_pct ?? "—"} % au-delà de ${SEUIL_MOTS} mots`;
  return { code: 0, sortie: [
    `Longueur des messages de fin de tour du ${depuisIso} au ${jusquIso} (${dossiers.length} dossiers de projet, ${lues} transcription(s) lue(s), ${sautes.length} sautée(s))`,
    l("Tous les tours", rapport.tous_les_tours),
    l("Tours qui ont écrit", rapport.tours_qui_ont_ecrit),
  ].join("\n") };
}

if (process.argv[1] && existsSync(process.argv[1]) && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  const r = executer(process.argv.slice(2));
  (r.code === 0 ? console.log : console.error)(r.sortie);
  process.exit(r.code);
}
