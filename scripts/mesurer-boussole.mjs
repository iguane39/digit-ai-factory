#!/usr/bin/env node
/**
 * mesurer-boussole.mjs — LA BOUSSOLE SORT-ELLE HORS DU PREMIER TOUR, ET L'ASTUCE UNE FOIS PAR SESSION NEUVE ? (mandat « boussole au
 * premier tour et astuces » du 30/11/2026, étape 0.2 ; suivi de references/BOUSSOLE.md, section 7, revue du 2027-01-15.)
 *
 * LE FAIT. Le 30/11/2026 à 10:53, une mesure jetable a compté 40 sessions avec boussole sur 120 sessions ayant au moins une réponse de
 * plus de 200 caractères, dont 23 au seul premier tour ; mais le rang d'une réponse s'y calculait APRÈS ce filtre de longueur, si bien
 * qu'une première réponse courte faisait passer la deuxième pour la première. Ce script rend la mesure rejouable, rang calculé sur la
 * transcription entière.
 *
 * LES DÉFINITIONS, en lecture seule, sur les transcriptions de SESSION (pas de sous-agent) de chaque profil `~/.claude*` du poste,
 * modifiées depuis --depuis :
 *   · un TOUR va d'un message humain au suivant ; un message humain est un enregistrement `user`, ni méta, ni résumé de compactage,
 *     dont le texte (hors résultat d'outil) passe `estMessageHumain` d'oracles/hook-lexique.mjs ;
 *   · une RÉPONSE est un message de l'assistant (enregistrements réunis par `message.id`) qui porte du texte ;
 *   · une réponse REFUSÉE est la dernière réponse du tour quand le hook de fin de tour la refuse (attachement `hook_blocking_error`
 *     d'événement `Stop`), RÉÉCRITE quand une autre réponse la suit dans le même tour ; un refus sans réponse à lui rattacher dans
 *     son tour est INDÉTERMINABLE et se compte à part ;
 *   · la BOUSSOLE est une ligne « Boussole — » d'une réponse acceptée (non refusée) ; l'ASTUCE une ligne « Le saviez-vous ? ».
 * Il rend des agrégats seuls : aucun nom de projet, aucun chemin, aucun contenu de conversation.
 *
 * Usage : node scripts/mesurer-boussole.mjs --depuis AAAA-MM-JJ [--transcripts <dossier de projet>]... [--json]
 * Exit : 0 relevé rendu ; 2 option invalide.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { estMessageHumain } from "../oracles/hook-lexique.mjs";
import { dossiersParDefaut } from "./relever-contexte-sessions.mjs";
import { minuitParis } from "./mesurer-refus-fin-de-tour.mjs";

export const LIGNE_BOUSSOLE = /^[ \t]*(?:>[ \t]*)?(?:[*_]{1,2})?Boussole —/m;
export const LIGNE_ASTUCE = /^[ \t]*(?:>[ \t]*)?(?:[*_]{1,2})?(?:«\s*)?Le saviez-vous\s?\?/m;
const COUPURE = /^\s*plus\s+d['’]astuces\b/iu;

/** Le texte d'un enregistrement `user` qui peut être humain, ou null (méta, résumé, résultat d'outil, sous-agent). */
export function texteUtilisateur(r) {
  if (r?.type !== "user" || r.isSidechain || r.isMeta || r.isCompactSummary || r.isVisibleInTranscriptOnly) return null;
  const c = r.message?.content;
  if (typeof c === "string") return c;
  if (!Array.isArray(c) || c.some((b) => b?.type === "tool_result")) return null;
  const t = c.filter((b) => b?.type === "text" && typeof b.text === "string").map((b) => b.text);
  return t.length ? t.join("\n") : null;
}
const texteAssistant = (r) => (r?.type === "assistant" && !r.isSidechain && Array.isArray(r.message?.content)
  ? r.message.content.filter((b) => b?.type === "text" && typeof b.text === "string").map((b) => b.text).join("\n") : "");
const estRefus = (r) => r?.attachment?.type === "hook_blocking_error" && (r.attachment.hookEvent === "Stop" || /^Stop\b/.test(String(r.attachment.hookName || "")));

/** Analyse d'UNE transcription, donnée en enregistrements dans l'ordre du fichier. Pure. */
export function analyser(records) {
  let tour = 0, indeterminables = 0, coupures = 0;
  const reponses = [];
  for (const r of records) {
    const h = texteUtilisateur(r);
    if (h !== null) {
      if (estMessageHumain(h)) { tour++; if (COUPURE.test(h)) coupures++; }
      continue;
    }
    const t = texteAssistant(r);
    if (t.trim()) {
      const id = r.message?.id || null;
      const derniere = reponses.at(-1);
      if (derniere && id && derniere.id === id && derniere.tour === tour && !derniere.refusee) derniere.texte += "\n" + t;
      else reponses.push({ id, tour, texte: t, refusee: false, reecrite: false });
      continue;
    }
    if (estRefus(r)) {
      const derniere = reponses.at(-1);
      if (derniere && derniere.tour === tour && tour > 0 && !derniere.refusee) derniere.refusee = true;
      else indeterminables++;
    }
  }
  reponses.forEach((x, i) => { x.rang = i + 1; if (x.refusee) x.reecrite = reponses.slice(i + 1).some((y) => y.tour === x.tour); });
  const acceptees = reponses.filter((x) => !x.refusee);
  const avecBoussole = acceptees.filter((x) => LIGNE_BOUSSOLE.test(x.texte));
  const avecAstuce = acceptees.filter((x) => LIGNE_ASTUCE.test(x.texte));
  const premiere = avecBoussole[0] || null;
  return {
    humains: tour,
    reponses: reponses.length,
    reponse_de_plus_de_200: reponses.some((x) => x.texte.length > 200),
    refusees_reecrites: reponses.filter((x) => x.refusee && x.reecrite).length,
    refusees_sans_reecriture: reponses.filter((x) => x.refusee && !x.reecrite).length,
    refusees_portant_la_boussole: reponses.filter((x) => x.refusee && LIGNE_BOUSSOLE.test(x.texte)).length,
    premier_tour_refuse: reponses.some((x) => x.tour === 1 && x.refusee),
    indeterminables,
    boussole: avecBoussole.length,
    boussole_tours: [...new Set(avecBoussole.map((x) => x.tour))],
    boussole_premier_tour: premiere ? premiere.tour : null,
    boussole_premier_rang: premiere ? premiere.rang : null,
    astuces: avecAstuce.map((x) => (x.texte.match(/Le saviez-vous\s?\?[^\n]*/) || [""])[0].trim()),
    coupures,
  };
}

/** Les transcriptions de session (pas de sous-agent) d'un dossier de projet, modifiées depuis `depuisMs`. */
function* sessions(dossier, depuisMs) {
  let entrees; try { entrees = readdirSync(dossier, { withFileTypes: true }); } catch { return; }
  for (const e of entrees) {
    if (!e.isFile() || !e.name.endsWith(".jsonl")) continue;
    const p = join(dossier, e.name);
    try { if (statSync(p).mtimeMs >= depuisMs) yield p; } catch { /* disparue */ }
  }
}
export function lireRecords(fichier) {
  let texte = ""; try { texte = readFileSync(fichier, "utf8"); } catch { return null; }
  return texte.split("\n").filter((l) => l.trim()).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
}

/** Les agrégats d'une liste d'analyses. Pur. */
export function agreger(analyses) {
  const n = (f) => analyses.filter(f).length;
  const apres = (a) => a.boussole_premier_tour !== null && a.boussole_premier_tour > 1;
  const plusDUne = (a) => a.boussole > 1;
  const astuces = analyses.flatMap((a) => a.astuces);
  return {
    sessions: analyses.length,
    sessions_avec_message_humain: n((a) => a.humains > 0),
    sessions_avec_reponse: n((a) => a.reponses > 0),
    sessions_avec_reponse_de_plus_de_200: n((a) => a.reponse_de_plus_de_200),
    sessions_avec_boussole: n((a) => a.boussole > 0),
    boussole_premiere_apparition_apres_le_premier_tour: n(apres),
    boussole_plus_d_une_fois: n(plusDUne),
    boussole_les_deux: n((a) => apres(a) && plusDUne(a)),
    boussole_hors_du_seul_premier_tour: n((a) => apres(a) || plusDUne(a)),
    boussole_premiere_apparition_au_dela_de_la_premiere_reponse: n((a) => a.boussole_premier_rang !== null && a.boussole_premier_rang > 1),
    reponses_refusees_puis_reecrites: analyses.reduce((s, a) => s + a.refusees_reecrites, 0),
    reponses_refusees_sans_reecriture: analyses.reduce((s, a) => s + a.refusees_sans_reecriture, 0),
    tentatives_refusees_portant_la_boussole: analyses.reduce((s, a) => s + a.refusees_portant_la_boussole, 0),
    sessions_au_premier_tour_refuse: n((a) => a.premier_tour_refuse),
    refus_indeterminables: analyses.reduce((s, a) => s + a.indeterminables, 0),
    astuces_servies: astuces.length,
    astuces_distinctes: new Set(astuces).size,
    sessions_avec_astuce: n((a) => a.astuces.length > 0),
    coupures_demandees: analyses.reduce((s, a) => s + a.coupures, 0),
  };
}

export function executer(argv, env = process.env, maintenant = new Date()) {
  const a = { transcripts: [], depuis: null, json: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    const val = () => { const v = argv[++i]; if (v === undefined || v.startsWith("--")) throw new Error(`${x} attend une valeur`); return v; };
    try {
      if (x === "--transcripts") a.transcripts.push(val());
      else if (x === "--depuis") a.depuis = val();
      else if (x === "--json") a.json = true;
      else return { code: 2, sortie: `mesurer-boussole : option inconnue : ${x}` };
    } catch (e) { return { code: 2, sortie: `mesurer-boussole : ${e.message}` }; }
  }
  if (!a.depuis || !/^\d{4}-\d{2}-\d{2}$/.test(a.depuis)) return { code: 2, sortie: "mesurer-boussole : --depuis AAAA-MM-JJ est requis" };
  const depuisIso = minuitParis(a.depuis);
  const dossiers = a.transcripts.length ? a.transcripts.map((d) => resolve(d)) : dossiersParDefaut(env);
  const analyses = [];
  let illisibles = 0;
  for (const d of dossiers) for (const f of sessions(d, Date.parse(depuisIso))) {
    const records = lireRecords(f);
    if (!records) { illisibles++; continue; }
    analyses.push(analyser(records));
  }
  const rapport = { outil: "mesurer-boussole", depuis: depuisIso, releve_le: maintenant.toISOString(), dossiers_de_projet: dossiers.length,
    transcriptions_illisibles: illisibles, ...agreger(analyses),
    non_juge: ["les sous-agents (leurs réponses ne s'affichent pas à l'humain)", "les postes et profils absents de ce poste", "la justesse de chaque refus"] };
  if (a.json) return { code: 0, sortie: JSON.stringify(rapport, null, 2) };
  const r = rapport;
  return { code: 0, sortie: [
    `Boussole et astuces dans les transcriptions de session modifiées depuis le ${depuisIso} (${r.dossiers_de_projet} dossiers de projet, relevé ${r.releve_le}) :`,
    `- sessions : ${r.sessions} (avec un message humain ${r.sessions_avec_message_humain}, avec une réponse ${r.sessions_avec_reponse}, avec une réponse de plus de 200 caractères ${r.sessions_avec_reponse_de_plus_de_200})`,
    `- sessions avec boussole : ${r.sessions_avec_boussole} ; première apparition après le premier tour : ${r.boussole_premiere_apparition_apres_le_premier_tour} ; plus d'une fois : ${r.boussole_plus_d_une_fois} ; les deux : ${r.boussole_les_deux} ; hors du seul premier tour : ${r.boussole_hors_du_seul_premier_tour}`,
    `- réponses refusées par le hook de fin de tour puis réécrites : ${r.reponses_refusees_puis_reecrites} (sans réécriture ${r.reponses_refusees_sans_reecriture}, portant la boussole ${r.tentatives_refusees_portant_la_boussole}) ; refus indéterminables : ${r.refus_indeterminables}`,
    `- astuces servies : ${r.astuces_servies}, distinctes : ${r.astuces_distinctes} ; coupures demandées : ${r.coupures_demandees}`,
  ].join("\n") };
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  const r = executer(process.argv.slice(2));
  (r.code === 0 ? console.log : console.error)(r.sortie);
  process.exit(r.code);
}
