#!/usr/bin/env node
/**
 * mesurer-refus-fin-de-tour.mjs — COMBIEN DE FINS DE TOUR LE HOOK DE RESTITUTION A-T-IL REFUSÉES, ET SOUS
 * QUELLE FORME ? (TF-1947, action A-1 du 05/11/2026.)
 *
 * LE FAIT. Le 05/11/2026, 83 refus ont été comptés sur 7,5 jours (29/10 au 05/11) par un agent, avec un script
 * jetable : la mesure ne se rejouait pas. Le rappel de restitution servi au lancement d'un agent (L-006, TF-1947)
 * se juge le 12/11 contre ces chiffres ; ce script les rend rejouables, sur la même définition.
 *
 * CE QU'IL COMPTE, en lecture seule, dans les transcriptions de chaque profil `~\.claude*` du poste (sessions et
 * sous-agents) : une ligne `attachment` de type `hook_blocking_error`, d'événement `Stop`, dont le texte nomme au
 * moins une règle en tête de ligne (« S<n> — »). Un même refus écrit deux fois (même `toolUseID`, même instant,
 * même début de texte) compte une fois. Chaque refus est classé par la phrase « Jugé parce que » du hook :
 *   · `tour_ecrit` : « tour de travail », la restitution complète était due ;
 *   · `verdict_court` et `verdict_long` : « message portant un VERDICT (N mots », seuil de 250 mots ;
 *   · `sans_ecriture_court` et `sans_ecriture_long` : « message de N mots rendu », même seuil ;
 *   · `autre` : le reste.
 * Le rythme se rend en refus par 7 jours sur la période, à comparer à la référence (78, le 05/11/2026).
 *
 * LA LECTURE (TF-3332, 23/12/2026). Chaque transcription se lit en flux (`scripts/lib-lecture-flux.mjs`) : une transcription de plus de 512 Mo, que
 * `readFileSync` ne peut pas rendre en chaîne, se lit en entier. Un fichier qui ne se lit pas n'est plus sauté en silence : le relevé dit combien de
 * transcriptions il a lues et nomme chaque fichier sauté par son identifiant de session et sa taille, jamais par le dossier du projet.
 *
 * LE RELEVÉ PAR PRODUIT (TF-3336, 23/12/2026) : `--par-produit` rend, par produit nommé par son pseudonyme (jamais par son dossier), les refus sans écriture
 * depuis `--depuis` : combien, combien d'entre eux un hook à jour aurait rendus en avertissement (S1 et S4 seules, D-291 (b) du 16/12/2026), combien sont datés
 * d'après la règle (alors le hook était plus ancien qu'elle), et l'état du lanceur hérité `forge/hooks/factory.mjs` au dernier relevé d'héritage
 * (`--heritage <journal>`, `todo/HERITAGE-RELEVES.jsonl` par défaut ; « non mesuré » avec sa raison quand il ne se lit pas). `--bascule-regle <instant ISO UTC>`
 * sépare ces refus d'avant et d'après le moment où le canal stable du poste a reçu la règle. Un produit hors de la table se compte sous « hors table ».
 * Rejeu de la preuve de fin d'ACT-05 : `node scripts\mesurer-refus-fin-de-tour.mjs --depuis <date du jour moins 7 jours> --par-produit` ; tenue quand « refus sans écriture » vaut 0.
 *
 * Exit : 0 relevé rendu ; 2 option invalide.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { dossiersParDefaut } from "./relever-contexte-sessions.mjs";
import { lireLignes, noterSaut, identifiantDeTranscription, lignesDesSauts, resumeLectures } from "./lib-lecture-flux.mjs";
import { pseudonymeProduit } from "./lib-pseudonyme-produit.mjs";

const PILOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const REFERENCE_PAR_SEMAINE = 78;
const SEUIL_MOTS = 250;
const REGLE = /^S(\d+) — /gm;

function* transcriptions(dossier) {
  let entrees; try { entrees = readdirSync(dossier, { withFileTypes: true }); } catch { return; }
  for (const e of entrees) {
    const p = join(dossier, e.name);
    if (e.isFile() && e.name.endsWith(".jsonl")) yield { fichier: p, sous_agent: false };
    else if (e.isDirectory() && existsSync(join(p, "subagents")))
      for (const f of readdirSync(join(p, "subagents"))) if (f.endsWith(".jsonl")) yield { fichier: join(p, "subagents", f), sous_agent: true };
  }
}

/** La forme d'un refus, lue dans la phrase « Jugé parce que » du hook. Pur. */
export function formeDuRefus(texte) {
  let m;
  if (/Jugé parce que : tour de travail/.test(texte)) return "tour_ecrit";
  if ((m = texte.match(/message portant un VERDICT \((\d+) mots/))) return +m[1] <= SEUIL_MOTS ? "verdict_court" : "verdict_long";
  if ((m = texte.match(/message de (\d+) mots rendu/))) return +m[1] <= SEUIL_MOTS ? "sans_ecriture_court" : "sans_ecriture_long";
  return "autre";
}

/**
 * Les refus distincts entre deux instants ISO (fin exclue), sur une liste de dossiers de projet.
 * TF-3332 : chaque transcription se lit en flux (`lib-lecture-flux.mjs`) ; un fichier qui ne se lit pas est nommé dans `lectures.sautes`
 * (session et taille), jamais sauté en silence, et ses refus ne comptent pas.
 */
export function relever(dossiers, depuisIso, jusquIso, lectures = { lues: 0, sautes: [], lignes_trop_longues: 0 }) {
  const refus = new Map();
  for (const d of dossiers) for (const { fichier, sous_agent } of transcriptions(d)) {
    const trouves = [];
    const lecture = lireLignes(fichier, (ligne) => {
      let r; try { r = JSON.parse(ligne); } catch { return; }
      const a = r.attachment || {};
      if (a.type !== "hook_blocking_error" || a.hookEvent !== "Stop") return;
      const ts = r.timestamp || "";
      if (ts < depuisIso || ts >= jusquIso) return;
      const be = a.blockingError;
      const t = typeof be === "object" && be ? String(be.blockingError || "") : String(be || "");
      const regles = [...new Set([...t.matchAll(REGLE)].map((x) => `S${x[1]}`))].sort();
      if (!regles.length) return;
      const cle = `${a.toolUseID}|${ts}|${t.slice(0, 200)}`;
      trouves.push([cle, { ts, projet: d.split(/[\\/]/).pop(), sous_agent, regles, forme: formeDuRefus(t) }]);
    }, { contient: ['"hook_blocking_error"', '"Stop"'] });
    lectures.lignes_trop_longues += lecture.lignes_trop_longues;
    if (lecture.erreur) { noterSaut(lectures.sautes, fichier, lecture.erreur); continue; }
    lectures.lues++;
    for (const [cle, refusLu] of trouves) if (!refus.has(cle)) refus.set(cle, refusLu);
  }
  return [...refus.values()].sort((x, y) => x.ts.localeCompare(y.ts));
}

/**
 * Les fins de tour jugées entre deux instants (fin exclue) : une ligne `system` de sous-type `stop_hook_summary` par
 * passage des hooks Stop, refusé ou non, dans les transcriptions de SESSION (un sous-agent passe par SubagentStop, que
 * le hook de restitution ne juge pas). Dénominateur du taux de refus (TF-1947, 03/12/2026) : un nombre de refus par
 * semaine ne dit rien tant qu'on ignore combien de fins de tour ont été jugées.
 */
export function compterFinsDeTour(dossiers, depuisIso, jusquIso, lectures = { lues: 0, sautes: [], lignes_trop_longues: 0 }) {
  const vues = new Set();
  const dejaNommes = new Set(lectures.sautes.map((s) => s.session));
  for (const d of dossiers) for (const { fichier, sous_agent } of transcriptions(d)) {
    if (sous_agent) continue;
    const trouvees = [];
    const lecture = lireLignes(fichier, (ligne) => {
      let r; try { r = JSON.parse(ligne); } catch { return; }
      if (r.subtype !== "stop_hook_summary") return;
      const ts = r.timestamp || "";
      if (ts < depuisIso || ts >= jusquIso) return;
      trouvees.push(`${r.uuid || ""}|${ts}`);
    }, { contient: ['"stop_hook_summary"'] });
    // Cette passe relit les fichiers de la précédente : leurs lignes trop longues et leurs lectures y sont déjà comptées, seul un saut nouveau s'ajoute.
    if (lecture.erreur) { if (!dejaNommes.has(identifiantDeTranscription(fichier))) noterSaut(lectures.sautes, fichier, lecture.erreur); continue; }
    for (const v of trouvees) vues.add(v);
  }
  return vues.size;
}

// ── Le relevé par produit des refus sans écriture (TF-3336, ACT-05 du diagnostic du 23/12/2026) ───────────────────────────────

/**
 * L'instant du commit `3e857870` (16/12/2026 11:09:57 +01:00, D-291 (b)) : depuis lui, S1 et S4 AVERTISSENT au lieu de refuser quand le tour n'a rien
 * écrit. Un refus S1 ou S4 sur un tour sans écriture, daté d'après cet instant, a donc été rendu par un hook plus ancien que la règle.
 */
export const DATE_REGLE_D291B = "2026-12-16T10:09:57.000Z";
export const REGLES_ADOUCIES_SANS_ECRITURE = new Set(["S1", "S4"]);
export const HORS_TABLE = "hors table";
const FORGE_PUBLIQUE = /digit-ai-(?:factory|forge-[a-z0-9]+(?:-[a-z0-9]+)*)/i;
const PRODUIT_PSEUDONYME = /^Produit-\d{2,}$/;

/**
 * Le nom sous lequel un projet se dit, jamais le sien : le pseudonyme `Produit-NN` que la table connaît, le nom public du pilot ou d'une forge, sinon
 * « hors table ». `pseudo` est `pseudonymeProduit` (lecture seule, n'inscrit rien) ; s'il lève (une table manque), le projet se dit « hors table »
 * et `tables` rend false : un nom réel ne sort jamais.
 */
export function nomPubliable(dossierProjet, pseudo = pseudonymeProduit) {
  const nom = String(dossierProjet);
  try {
    const p = pseudo(nom);
    if (PRODUIT_PSEUDONYME.test(p)) return { nom: p, tables: true };
    const f = nom.match(FORGE_PUBLIQUE);
    return { nom: f ? f[0].toLowerCase() : HORS_TABLE, tables: true };
  } catch { return { nom: HORS_TABLE, tables: false }; }
}

/**
 * L'état du lanceur hérité (`forge/hooks/factory.mjs`) de chaque produit au dernier relevé d'héritage du journal : Map pseudonyme → { etat, releve_du }.
 * Null si le journal est absent ou illisible. Le lanceur résout le hook de fin de tour au pilot : son état dit s'il est à jour du gabarit, pas la version de la règle.
 */
export function lireHeritage(fichier) {
  let derniere = null;
  try {
    const l = readFileSync(fichier, "utf8").split("\n").filter(Boolean);
    for (let i = l.length - 1; i >= 0 && !derniere; i--) { try { derniere = JSON.parse(l[i]); } catch { /* ligne illisible : la précédente */ } }
  } catch { return null; }
  if (!derniere || typeof derniere.produits !== "object" || derniere.produits === null) return null;
  const etats = new Map();
  for (const p of Object.values(derniere.produits)) {
    const a = (p.artefacts || []).find((x) => /(^|\/)hooks\/factory\.mjs$/.test(x.cible || ""));
    if (typeof p.produit === "string") etats.set(p.produit, { etat: a ? a.etat : "non relevé", releve_du: derniere.ts || null });
  }
  return etats;
}

/**
 * Le relevé par produit : pour chaque produit qui porte un refus sans écriture (formes `sans_ecriture_court` et `sans_ecriture_long`) depuis `depuisIso`,
 * le nombre de ces refus, ceux qu'un hook à jour aurait rendus en avertissement (toutes leurs règles sont S1 ou S4), parmi eux ceux datés d'après la règle
 * du 16/12/2026, et l'état du lanceur hérité. Un produit hors de la table est compté sous « hors table », jamais nommé. Pur.
 * `basculeIso` : l'instant où le canal stable du poste a reçu la règle (facultatif) ; il sépare les refus adoucis d'avant (hook du canal plus ancien) et d'après.
 */
export function releverParProduit(refus, { depuisIso, pseudo = pseudonymeProduit, heritage = null, basculeIso = null }) {
  const parNom = new Map();
  let tablesLues = true;
  for (const r of refus) {
    if (r.forme !== "sans_ecriture_court" && r.forme !== "sans_ecriture_long") continue;
    const { nom, tables } = nomPubliable(r.projet, pseudo);
    if (!tables) tablesLues = false;
    if (!parNom.has(nom)) parNom.set(nom, { produit: nom, refus_sans_ecriture: 0, courts: 0, longs: 0, sous_agents: 0, adoucis_par_la_regle: 0, adoucis_apres_la_regle: 0, adoucis_avant_la_bascule: 0, adoucis_apres_la_bascule: 0 });
    const p = parNom.get(nom);
    p.refus_sans_ecriture++;
    if (r.forme === "sans_ecriture_court") p.courts++; else p.longs++;
    if (r.sous_agent) p.sous_agents++;
    if (!(r.regles.length > 0 && r.regles.every((x) => REGLES_ADOUCIES_SANS_ECRITURE.has(x)))) continue;
    p.adoucis_par_la_regle++;
    if (r.ts < DATE_REGLE_D291B) continue;
    p.adoucis_apres_la_regle++;
    if (basculeIso) { if (r.ts < basculeIso) p.adoucis_avant_la_bascule++; else p.adoucis_apres_la_bascule++; }
  }
  const produits = [...parNom.values()].map((p) => {
    const lanceur = !PRODUIT_PSEUDONYME.test(p.produit)
      ? (p.produit === HORS_TABLE ? { etat: "non mesuré", motif: "produit hors de la table : son lanceur ne se lit pas sous un pseudonyme" } : { etat: "sans objet", motif: "le pilot et les forges lisent leurs propres hooks" })
      : heritage === null ? { etat: "non mesuré", motif: "journal d'héritage absent ou illisible" }
        : heritage.has(p.produit) ? { etat: heritage.get(p.produit).etat, releve_du: heritage.get(p.produit).releve_du }
          : { etat: "non mesuré", motif: "produit absent du dernier relevé d'héritage" };
    return { ...p, hook_plus_ancien_que_la_regle: p.adoucis_apres_la_regle > 0 ? "oui" : "non prouvé", lanceur_herite: lanceur };
  }).sort((x, y) => y.refus_sans_ecriture - x.refus_sans_ecriture || x.produit.localeCompare(y.produit));
  return {
    depuis: depuisIso, date_de_la_regle: DATE_REGLE_D291B, bascule_du_canal_stable: basculeIso,
    refus_sans_ecriture: produits.reduce((s, p) => s + p.refus_sans_ecriture, 0),
    adoucis_apres_la_regle: produits.reduce((s, p) => s + p.adoucis_apres_la_regle, 0),
    produits_avec_hook_plus_ancien: produits.filter((p) => p.hook_plus_ancien_que_la_regle === "oui").map((p) => p.produit),
    tables_lues: tablesLues, produits,
    non_juge: ["la version du hook que chaque produit a exécuté : seul un refus S1 ou S4 sur un tour sans écriture, daté d'après la règle, la prouve plus ancienne ; l'absence d'un tel refus ne prouve pas le contraire (« non prouvé »)",
      "un lanceur « divergent » n'est pas un lanceur plus ancien : il diffère du gabarit courant, sans dire de quelle version",
      "un produit dont le nom de dossier ne se lit pas dans le nom du projet de Claude Code se compte « hors table »"],
  };
}

/** Les lignes du relevé par produit pour le texte : un produit par ligne, sans borne d'affichage. */
export function lignesParProduit(r) {
  const L = [`Refus sans écriture par produit depuis ${r.depuis.slice(0, 10)} : ${r.refus_sans_ecriture} (S1 et S4 avertissent depuis le ${r.date_de_la_regle.slice(0, 10)}, D-291 (b))`];
  if (!r.produits.length) { L.push("  aucun refus sans écriture sur la période"); return L; }
  for (const p of r.produits) {
    L.push(`  ${p.produit} : ${p.refus_sans_ecriture} refus (${p.courts} court(s), ${p.longs} long(s)) ; ${p.adoucis_par_la_regle} adouci(s) par la règle dont ${p.adoucis_apres_la_regle} après le 16/12`
      + `${r.bascule_du_canal_stable ? ` (${p.adoucis_avant_la_bascule} avant la bascule du canal stable, ${p.adoucis_apres_la_bascule} après)` : ""} ; hook plus ancien que la règle : ${p.hook_plus_ancien_que_la_regle} ; lanceur hérité : ${p.lanceur_herite.etat}`
      + `${p.lanceur_herite.motif ? ` (${p.lanceur_herite.motif})` : ""}`);
  }
  if (!r.tables_lues) L.push("  ATTENTION — une table de pseudonymes manque : tous les projets se comptent « hors table »");
  return L;
}

const compter = (liste, f) => liste.reduce((o, x) => { for (const k of [].concat(f(x))) o[k] = (o[k] || 0) + 1; return o; }, {});

// Minuit, heure de Paris, d'une date AAAA-MM-JJ, en instant ISO.
export function minuitParis(date) {
  const midi = new Date(`${date}T12:00:00Z`);
  const decalage = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Paris", timeZoneName: "shortOffset" })
    .formatToParts(midi).find((p) => p.type === "timeZoneName").value.match(/GMT([+-]\d+)?/)[1] || "0";
  return new Date(Date.parse(`${date}T00:00:00Z`) - Number(decalage) * 3600000).toISOString();
}

export function executer(argv, env = process.env, maintenant = new Date()) {
  const a = { transcripts: [], depuis: null, jusqu: null, reference: REFERENCE_PAR_SEMAINE, json: false, parProduit: false, heritage: join(PILOT, "todo", "HERITAGE-RELEVES.jsonl"), bascule: null };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    const val = () => { const v = argv[++i]; if (v === undefined || v.startsWith("--")) throw new Error(`${x} attend une valeur`); return v; };
    try {
      if (x === "--transcripts") a.transcripts.push(val());
      else if (x === "--depuis") a.depuis = val();
      else if (x === "--jusqu-au") a.jusqu = val();
      else if (x === "--reference") a.reference = Number(val());
      else if (x === "--json") a.json = true;
      else if (x === "--par-produit") a.parProduit = true;
      else if (x === "--heritage") a.heritage = val();
      else if (x === "--bascule-regle") a.bascule = val();
      else return { code: 2, sortie: `mesurer-refus-fin-de-tour : option inconnue : ${x}` };
    } catch (e) { return { code: 2, sortie: `mesurer-refus-fin-de-tour : ${e.message}` }; }
  }
  for (const [nom, v] of [["--depuis", a.depuis], ["--jusqu-au", a.jusqu]])
    if (v !== null && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return { code: 2, sortie: `mesurer-refus-fin-de-tour : ${nom} attend une date AAAA-MM-JJ` };
  if (a.bascule !== null && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(a.bascule)) return { code: 2, sortie: "mesurer-refus-fin-de-tour : --bascule-regle attend un instant ISO en UTC (AAAA-MM-JJThh:mm:ssZ)" };
  if (a.depuis === null) return { code: 2, sortie: "mesurer-refus-fin-de-tour : --depuis AAAA-MM-JJ est requis" };
  if (!(Number.isFinite(a.reference) && a.reference > 0)) return { code: 2, sortie: "mesurer-refus-fin-de-tour : --reference attend un nombre positif" };
  const depuisIso = minuitParis(a.depuis);
  const jusquIso = a.jusqu ? minuitParis(a.jusqu) : maintenant.toISOString();
  const jours = (Date.parse(jusquIso) - Date.parse(depuisIso)) / 86400000;
  if (!(jours > 0)) return { code: 2, sortie: "mesurer-refus-fin-de-tour : la période est vide" };
  const dossiers = a.transcripts.length ? a.transcripts.map((d) => resolve(d)) : dossiersParDefaut(env);
  const lectures = { lues: 0, sautes: [], lignes_trop_longues: 0 };
  const refus = relever(dossiers, depuisIso, jusquIso, lectures);
  const parSemaine = Math.round((refus.length / jours) * 7 * 10) / 10;
  const fins = compterFinsDeTour(dossiers, depuisIso, jusquIso, lectures);
  const refusDeSession = refus.filter((x) => !x.sous_agent).length;
  const taux = fins > 0 ? Math.round((refusDeSession / fins) * 1000) / 10 : null;
  const rapport = {
    outil: "mesurer-refus-fin-de-tour", depuis: depuisIso, jusqu_au: jusquIso, jours: Math.round(jours * 100) / 100,
    dossiers: dossiers.length, refus: refus.length, par_semaine: parSemaine, reference_par_semaine: a.reference,
    fins_de_tour_jugees: fins, taux_de_refus_pct: taux,
    ecart_a_la_reference: Math.round((parSemaine - a.reference) * 10) / 10,
    par_forme: compter(refus, (x) => x.forme), par_jour: compter(refus, (x) => x.ts.slice(0, 10)),
    par_regle: compter(refus, (x) => x.regles), par_projet: compter(refus, (x) => x.projet),
    sous_agents: refus.filter((x) => x.sous_agent).length,
    lectures: { transcriptions_lues: lectures.lues, ...resumeLectures(lectures) },
    non_juge: ["la justesse de chaque refus", "les postes et profils absents de ce poste", "les jours UTC de par_jour, qui ne suivent pas l'heure de Paris"],
  };
  // TF-3336 : sur option, le relevé par produit (pseudonymes seuls) ; `par_projet` ci-dessus garde les noms de dossier de Claude Code et n'est jamais repris dans `par_produit`.
  if (a.parProduit) rapport.par_produit = releverParProduit(refus, { depuisIso, heritage: lireHeritage(a.heritage), basculeIso: a.bascule });
  if (a.json) return { code: 0, sortie: JSON.stringify(rapport, null, 2) };
  const lignes = [
    `Refus du hook de fin de tour du ${depuisIso} au ${jusquIso} (${rapport.jours} jours, ${dossiers.length} dossiers de projet) : ${refus.length}`,
    `Rythme : ${parSemaine} par 7 jours, contre ${a.reference} de référence (écart ${rapport.ecart_a_la_reference})`,
    `Taux : ${taux === null ? "non mesurable (aucune fin de tour jugée relevée)" : `${taux} % des ${fins} fins de tour jugées en session (${refusDeSession} refus hors sous-agents)`}`,
    `Par forme : ${Object.entries(rapport.par_forme).map(([k, v]) => `${k} ${v}`).join(", ") || "aucun"}`,
    `Par jour (UTC) : ${Object.entries(rapport.par_jour).map(([k, v]) => `${k} ${v}`).join(", ") || "aucun"}`,
    `Dans des sous-agents : ${rapport.sous_agents}`,
    `Transcriptions lues en flux : ${lectures.lues}, sautées : ${lectures.sautes.length}`,
    ...lignesDesSauts(lectures),
    ...(a.parProduit ? lignesParProduit(rapport.par_produit) : []),
  ];
  return { code: 0, sortie: lignes.join("\n") };
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  const r = executer(process.argv.slice(2));
  (r.code === 0 ? console.log : console.error)(r.sortie);
  process.exit(r.code);
}
