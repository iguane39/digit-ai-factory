#!/usr/bin/env node
/**
 * revue-de-soi.test.mjs — RECETTE À DOUBLE SENS DE LA REVUE DE SOI HEBDOMADAIRE (TF-3346, D-324 (c) du 24/12/2026).
 *
 * Ce qu'elle prouve, sans jamais jouer un capteur long ni écrire le vrai registre : les sorties des capteurs sont FABRIQUÉES (la forme de
 * leur sortie réelle, lue le 24/12/2026), le registre, son archive et les journaux sont des fichiers jetables du dossier temporaire.
 *   · chaque règle de la table, ROUGE puis VERTE : sans signal, aucun candidat ; au seuil, son candidat ; un témoin sous le seuil reste sans ;
 *   · chaque garde de l'étude contre son CODE D'AVANT (la garde neutralisée) : le même cas échoue sans elle, passe avec elle, et un témoin
 *     reste refusé — plafond de 5, aucun candidat sans fiche, 2 relevés de suite pour un indicateur, pause, arrêt, fenêtre de 30 jours,
 *     clé déjà au registre ;
 *   · l'inscription par le VRAI `todo/journaliser.mjs` sur un registre jetable, puis `todo/oracle-todo.mjs` PASS sur ce registre ;
 *   · un nom réel de produit, semé dans tous les textes libres des sorties fabriquées, ne sort ni du relevé, ni du journal, ni des créations ;
 *   · un capteur au-delà de son délai est arrêté par son PID et le relevé le dit ; un capteur en échec ne recopie pas sa sortie d'erreur ;
 *   · l'essai n'écrit rien : registre et journal identiques à l'octet.
 * Les cas de la ligne d'ouverture vivent dans `oracles/hook-ouverture.test.mjs` (section 3346).
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BORNES, CAPTEURS, CONTROLES, controlesNommes, GARDIENNES, grandeursGardiennes,contexteDesCapteurs, jugerTable, jouerUnCapteur, lireTable, manquesDeLaCreation, releveLisible, revue, TABLE, calculerArret, calculerPause, lireRegistre,
} from "./revue-de-soi.mjs";
import { manques, construire } from "../todo/revue-hebdo.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const PILOT = join(ICI, "..");
const BASE = mkdtempSync(join(tmpdir(), "revue-de-soi-recette-"));
const NOM = "Nom-Reel-Banc";
const J = 86400000;
const LUNDI = new Date("2026-12-28T08:00:00+01:00");   // un lundi : la première revue d'essai que l'étude envisage
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const checkA = async (nom, fn) => { try { await fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const vrai = (c, m) => { if (!c) throw new Error(m); };
let n = 0;
const dossier = (prefixe) => { const d = join(BASE, `${prefixe}-${++n}`); mkdirSync(d, { recursive: true }); return d; };
const jsonl = (xs) => xs.map((o) => JSON.stringify(o)).join("\n") + (xs.length ? "\n" : "");

// ── Les sorties fabriquées, à la forme des sorties réelles du 24/12/2026 ; le nom réel est semé dans chaque texte libre ─────────────────────
const sortiesDe = ({ preuves = [["digit-ai-forge-agents", "PASS", 1, 1]], absents = [], dues = [], goulots = [], parClasse = {}, franchis = [], etats = {}, usages = [280, 956] } = {}) => {
  const md = ["# Récidives et descente — tableau de bord", "", "## 1. Récidives par classe", "", `Comment lire : … ${NOM}`, "",
    "| Classe | Famille | Items | Fondateurs | Récidives | Taux | Produits ayant récidivé | Dernière |", "|---|---|---|---|---|---|---|---|",
    ...Object.entries(parClasse).map(([k, v]) => `| \`${k}\` | regle-morte | ${v + 2} | 1 | ${v} | 50 % | ${NOM} ×${v} | 2026-12-20 |`),
    `| \`${NOM.toLowerCase()}\` | regle-morte | 9 | 1 | 7 | 50 % | ${NOM} ×7 | 2026-12-20 |`, "", "## 2. Délai clôture au pilot"].join("\n");
  const s = {
    "preuves-forges": { stdout: JSON.stringify({ a_jour: preuves.filter((p) => p[1] === "PASS" && p[2] < 7).length, total: preuves.length + 1, jours: 7, phrase: `poste ${NOM}`, lignes_illisibles: 0,
      forges: [...preuves.map(([forge, verdict, age, pas]) => ({ forge, a_jour: verdict === "PASS" && age < 7, dernier: verdict ? { verdict, ts: "2026-12-27T10:00:00+01:00", age_j: age, commit: "abc123", poste: NOM } : null,
        dernier_pass: pas === null ? null : { verdict: "PASS", ts: "2026-12-20T10:00:00+01:00", age_j: pas, poste: NOM } })), { forge: NOM, a_jour: false, dernier: { verdict: "FAIL", age_j: 1, poste: NOM }, dernier_pass: null }],
      journaux: [`preuves-forges-${NOM}.jsonl`], referentiel_avertissements: [NOM] }) },
    "outils-attendus": { stdout: JSON.stringify({ presents: ["git", NOM], absents: [...absents, NOM], ms: 3.1 }) },
    "revues-datees": { stdout: JSON.stringify({ outil: "revues-datees", jour: "2026-12-28", dues: [...dues.map(([id, le]) => ({ id, revue_le: le, commande: "node oracles/oracle-ecriture.mjs --baseline output/04-plans", titre: `titre ${NOM}` })), { id: NOM, revue_le: "2026-12-01", commande: NOM, titre: NOM }], a_venir: [{ id: "TF-0001", revue_le: "2027-01-10" }] }) },
    "goulots": { code: 1, stdout: JSON.stringify({ outil: "revue-goulots", verdict: "ALERTE", racine: `C:/dev/${NOM}`, mesures: { decisions: { tranchees: 10, ouvertes: goulots.length, latence_mediane_min: 120, latence_max_min: 900 }, goulots_par_famille: { decision: goulots.length, recette: 0, agent: 2 } },
      goulots: [...goulots.map(([d, min]) => ({ famille: "decision", objet: d, etat: "ouverte", attente_min: min, seuil_min: 60, constat: `${d} attend, ${NOM}`, remede: NOM })), { famille: "decision", objet: NOM, etat: "ouverte", attente_min: 9000, constat: NOM },
        { famille: "agent", objet: `${NOM} 1234abcd`, etat: "course longue", attente_min: 100, constat: NOM }], a_appliquer: [], non_juge: [NOM] }) },
    "recidives": { stdout: JSON.stringify({ outil: "generer-recidives", recidives: Object.values(parClasse).reduce((a, b) => a + b, 7), items_classes: 120, stock_candidats: 12, stock_decides_non_clos: 4, sources_muettes: [{ source: NOM, silence: 40 }] }), fichiers: { "RECIDIVES.md": md } },
    "indicateurs-agents": { stdout: JSON.stringify({ outil: "indicateurs-agents", verdict: franchis.length ? "ALERTE" : "TENU", seuils: { franchis: franchis.length, tenus: 1, non_evalues: 2 },
      seuils_franchis: [...franchis.map(([id, v, p]) => ({ id, libelle: "Part des livrables PASS", valeur: v, plancher: p, n: 12 })), { id: NOM, libelle: NOM, valeur: 0.1, plancher: 0.9, n: 3 }],
      paires: [{ id: "P1", delai: { id: "P1-delai", unite: "s" }, qualite: { id: "P1-qualite", unite: "part" } }], ligne_alerte: NOM }) },
    "refus-fin-de-tour": { stdout: JSON.stringify({ outil: "mesurer-refus-fin-de-tour", refus: 280, par_semaine: 65.3, reference_par_semaine: 78, fins_de_tour_jugees: 2100, taux_de_refus_pct: 11.2, par_projet: { [`c--dev-${NOM}`]: 3 }, lectures: { transcriptions_lues: 50, sautes: [] } }) },
    "premier-coup-juste": { stdout: JSON.stringify({ version: "1.1.0", mois: [{ mois: "2026-11", remis: 105, repris_intention: 6, premier_coup_juste: 0.943, reprises: [{ titre: NOM }] }, { mois: "2026-12", remis: 32, repris_intention: 6, premier_coup_juste: 0.813, reprises: [{ titre: NOM, demandeur: NOM }] }] }) },
  };
  s["usages"] = { stdout: JSON.stringify({ outil: "relever-usages", version: "1.0.0", fenetre: { jours: 30 }, lectures: { transcriptions_lues: 680, sautes: [NOM] }, sessions: { ouvertes: 256 },
    ensemble: { tours: usages[1], refus_fin_de_tour: { tours_refuses: usages[0], pct_tours: Math.round((1000 * usages[0]) / usages[1]) / 10 } }, usages: [{ usage: NOM, libelle: NOM, tours: 3 }], limites: [NOM] }) };
  for (const [id, e] of Object.entries(etats)) s[id] = e;
  return s;
};

const creation = (id, ts, extra = {}) => ({ ev: "creation", id, ts, titre: `sujet ${id}`, contenu: `banc ${id}`, demandeur: "pilot, banc", source: "banc de la recette", date_demande: ts.slice(0, 10),
  forges_cibles_initiales: ["digit-ai-factory"], score: { gain: 1, preuve: 1, effort: 1, valeur: 1 }, statut: "candidat", nature: "opportunite", ...extra });
const marque = (cle) => ({ revue_de_soi: { cle, regle: cle.split(":")[0], revue: "2026-12-01T00:00:00.000Z", poste: "poste-banc" } });
const maj = (id, ts, statut) => ({ ev: "maj", id, ts, statut, decideur: "humain (banc)", date_decision: ts.slice(0, 10), ...(statut === "ecarte" ? { motif_ecart: "banc" } : {}) });
const banc = ({ registre = [], archive = [], journal = [] } = {}) => {
  const d = dossier("banc");
  const reg = join(d, "TODO.jsonl");
  writeFileSync(reg, jsonl(registre), "utf8");
  writeFileSync(join(d, "TODO-ARCHIVE.jsonl"), jsonl(archive), "utf8");
  const dj = join(d, "journaux");
  mkdirSync(dj, { recursive: true });
  if (journal.length) writeFileSync(join(dj, "revue-de-soi-poste-banc.jsonl"), jsonl(journal), "utf8");
  return { d, reg, dj };
};
const releve = (b, opts = {}) => revue({ racine: PILOT, registre: b.reg, dossierJournaux: b.dj, poste: "poste-banc", maintenant: LUNDI, essai: true, ...opts });
const cles = (r, statut) => r.ligne.candidats.filter((c) => !statut || c.statut === statut).map((c) => c.cle);
/** La ligne de journal d'une revue d'avant, pour éprouver la suite des relevés : ses signaux et, au besoin, ses mesures. */
const ligneAvant = (joursAvant, signaux = [], capteurs = [], candidats = []) => ({ schema: "pilot/revue-de-soi-releve@1", type: "revue", revue: new Date(LUNDI.getTime() - joursAvant * J).toISOString(), poste: "poste-banc", signaux, capteurs, candidats });

console.log("revue-de-soi.test.mjs — revue de soi hebdomadaire (TF-3346, D-324 (c))");
try {
  // ── 1. La table de règles ─────────────────────────────────────────────────────────────────────
  const ref = lireTable(TABLE);
  const classes = new Set(JSON.parse(readFileSync(join(PILOT, "todo", "CLASSES.json"), "utf8")).classes.map((c) => c.cle));
  check("vert — la table réelle est valide : 6 règles, 0 erreur, chacune avec capteur, indicateur, seuil sourcé, relevés de suite, nature, cible, clé et fiche complète", () => {
    const j = jugerTable(ref, { maintenant: new Date("2026-12-24T12:00:00+01:00"), classes });
    vrai(!j.erreurs.length && ref.regles.length === 6, JSON.stringify(j));
    vrai(ref.regles.every((r) => !manques(r.fiche).length), "une fiche modèle incomplète");
  });
  const variante = (i, f) => { const c = JSON.parse(JSON.stringify(ref)); f(c.regles[i], c); return jugerTable(c, { maintenant: new Date("2026-12-24T12:00:00+01:00"), classes }).erreurs.join(" | "); };
  const iIndic = ref.regles.findIndex((r) => r.nature === "indicateur");
  check("rouge — une règle d'indicateur à 1 relevé de suite est refusée (la borne de l'étude : 2)", () => vrai(/exige 2 relevés de suite/.test(variante(iIndic, (r) => { r.releves_de_suite = 1; })), "acceptée"));
  check("rouge — une règle sans capteur qui la mesure ne s'écrit pas : capteur inconnu refusé", () => vrai(/capteur « sondeur-invente » inconnu/.test(variante(0, (r) => { r.capteur = "sondeur-invente"; })), "acceptée"));
  check("rouge — un modèle de fiche sans son problème, ou sans le retour arrière d'une option, est refusé : aucun candidat ne naît sans fiche", () => {
    vrai(/manque probleme/.test(variante(0, (r) => { delete r.fiche.probleme; })), "fiche sans problème acceptée");
    vrai(/options\.b/.test(variante(0, (r) => { delete r.fiche.options.b.retour; })), "option sans retour acceptée");
  });
  check("rouge — un seuil sans source, une classe hors référentiel, un champ de modèle inconnu, une clé qui cite un texte libre : refusés", () => {
    vrai(/seuil doit porter/.test(variante(0, (r) => { r.seuil.source = ""; })), "seuil sans source accepté");
    vrai(/absente de todo\/CLASSES\.json/.test(variante(0, (r) => { r.nature_registre = null; r.classe = "classe-inventee-banc"; })), "classe inventée acceptée");
    vrai(/champ\(s\) inconnu\(s\).*\{titre_libre\}/.test(variante(0, (r) => { r.titre += " {titre_libre}"; })), "champ inconnu accepté");
    vrai(/ne peut citer que \{objet\}/.test(variante(1, (r) => { r.cle = "revue-due:{objet}:{commande}"; })), "clé à texte libre acceptée");
  });
  check("vert — témoin : une classe du référentiel à la place de la nature est acceptée", () => vrai(!variante(0, (r) => { r.nature_registre = null; r.classe = "oracle-faux-positif"; }), "refusée"));

  // ── 2. Chaque règle, rouge puis verte, sur des sorties fabriquées ────────────────────────────────
  {
    const b = banc();
    const r0 = await releve(b, { sorties: sortiesDe() });
    check("vert — sans signal : aucun candidat, aucun signal, 9 capteurs lus", () => vrai(r0.ligne.bilan.signaux === 0 && r0.ligne.bilan.candidats === 0 && r0.ligne.capteurs.length === 9 && r0.ligne.capteurs.every((c) => c.etat === "lu"), JSON.stringify(r0.ligne.bilan) + JSON.stringify(r0.ligne.capteurs.map((c) => [c.id, c.etat, c.motif]))));
    const r1 = await releve(b, { sorties: sortiesDe({ preuves: [["digit-ai-forge-tests", "FAIL", 0.5, null], ["digit-ai-forge-ops", "PASS", 8, 8], ["digit-ai-forge-data", "PASS", 6.9, 6.9]] }) });
    check("règle preuve-forge — rouge : un dernier verdict FAIL et un PASS de 8 jours font leur candidat ; témoin : un PASS de 6,9 jours n'en fait pas", () => {
      const c = cles(r1);
      vrai(c.includes("preuve-forge:digit-ai-forge-tests") && c.includes("preuve-forge:digit-ai-forge-ops") && !c.includes("preuve-forge:digit-ai-forge-data"), c.join(","));
      const e = r1.evenements.find((x) => x.revue_de_soi.cle === "preuve-forge:digit-ai-forge-tests");
      vrai(e && e.forges_cibles_initiales.join() === "digit-ai-forge-tests" && /dernier verdict FAIL/.test(e.titre), JSON.stringify(e?.titre));
    });
    const r2 = await releve(b, { sorties: sortiesDe({ dues: [["TF-2765", "2026-12-06"]] }) });
    check("règle revue-due — rouge : une revue due depuis le 06/12 fait son candidat, clé datée « revue-due:TF-2765:2026-12-06 », mesure citée", () => {
      vrai(cles(r2).join() === "revue-due:TF-2765:2026-12-06", cles(r2).join());
      vrai(/due depuis 22 jour/.test(r2.evenements[0].titre) && r2.evenements[0].contenu.includes("`node oracles/oracle-ecriture.mjs --baseline output/04-plans`"), r2.evenements[0].contenu);
    });
    const r3 = await releve(b, { sorties: sortiesDe({ absents: ["jq"] }) });
    check("règle outil-absent — rouge : jq absent fait son candidat, ciblé sur les forges qui l'attendent ; témoin : un nom hors du référentiel n'en fait aucun", () => {
      vrai(cles(r3).join() === "outil-absent:jq", cles(r3).join());
      const e = r3.evenements[0];
      vrai(e.forges_cibles_initiales.length >= 1 && e.forges_cibles_initiales.every((f) => /^digit-ai-/.test(f)) && e.fiche_decision.ressort.humain === true && e.fiche_decision.ressort.motif === "arbitrage", JSON.stringify(e.forges_cibles_initiales));
      vrai(r3.ligne.capteurs.find((x) => x.id === "outils-attendus").mesures.hors_referentiel === 1, "le nom hors référentiel n'est pas compté à part");
    });
  }
  {
    // Les 3 règles d'indicateur : franchies une fois, « à confirmer » ; deux fois de suite, candidates ; une suite rompue repart de 1.
    const sig = (cle, valeur) => ({ cle, regle: cle.split(":")[0], objet: cle.split(":")[1], valeur, releves: 1 });
    const avantRec = [{ id: "recidives", etat: "lu", mesures: { par_classe: { "oracle-faux-positif": 140, "regle-ecrite-sans-oracle-qui-la-joue": 48 } } }];
    const s = sortiesDe({ goulots: [["D-301", 12000], ["D-302", 30]], franchis: [["P1-qualite", 0.61, 0.8]], parClasse: { "oracle-faux-positif": 143, "regle-ecrite-sans-oracle-qui-la-joue": 48 } });
    const premier = await releve(banc({ journal: [ligneAvant(7, [], avantRec)] }), { sorties: s });
    check("règles d'indicateur — rouge au 1er relevé : D-301 (12 000 min), P1-qualite (61 % pour 80 %) et la classe +3 sont « à confirmer », aucun candidat ; témoin : D-302 (30 min, sous 60) et la classe stable ne signalent rien", () => {
      const a = premier.a_confirmer.map((x) => x.cle).sort();
      vrai(a.join() === "decision-en-attente:D-301,indicateur-agents:P1-qualite,recidive-en-hausse:oracle-faux-positif", a.join());
      vrai(premier.ligne.bilan.candidats === 0, `${premier.ligne.bilan.candidats} candidat(s)`);
    });
    const suite = [ligneAvant(14, [], avantRec), ligneAvant(7, [sig("decision-en-attente:D-301", 2000), sig("indicateur-agents:P1-qualite", 0.7), sig("recidive-en-hausse:oracle-faux-positif", 2)],
      [{ id: "recidives", etat: "lu", mesures: { par_classe: { "oracle-faux-positif": 140, "regle-ecrite-sans-oracle-qui-la-joue": 48 } } }])];
    const second = await releve(banc({ journal: suite }), { sorties: s });
    check("règles d'indicateur — vert au 2e relevé de suite : les 3 deviennent candidates, avec la suite de leurs valeurs (« +2 puis +3 » pour la classe)", () => {
      const c = cles(second).sort();
      vrai(c.join() === "decision-en-attente:D-301,indicateur-agents:P1-qualite,recidive-en-hausse:oracle-faux-positif", c.join());
      const rec = second.evenements.find((e) => e.revue_de_soi.cle.startsWith("recidive"));
      vrai(/\+2 puis \+3/.test(rec.titre) && /143 au total/.test(rec.titre), rec.titre);
      const ind = second.evenements.find((e) => e.revue_de_soi.cle.startsWith("indicateur"));
      vrai(/61 % pour 80 %/.test(ind.titre), ind.titre);
    });
    const rompue = await releve(banc({ journal: [ligneAvant(14, [sig("decision-en-attente:D-301", 2000)]), ligneAvant(7, [], avantRec)] }), { sorties: s });
    check("témoin — une suite rompue (franchi il y a 2 relevés, pas au relevé d'avant) repart de 1 : D-301 reste « à confirmer »", () => vrai(!cles(rompue).includes("decision-en-attente:D-301") && rompue.a_confirmer.some((x) => x.cle === "decision-en-attente:D-301"), cles(rompue).join()));
    const tableAUn = join(dossier("table"), "REVUE-DE-SOI.json");
    const t1 = JSON.parse(JSON.stringify(ref)); for (const r of t1.regles) if (r.nature === "indicateur") { r.nature = "constat"; r.releves_de_suite = 1; }
    writeFileSync(tableAUn, JSON.stringify(t1), "utf8");
    const avantGarde = await releve(banc({ journal: [ligneAvant(7, [], avantRec)] }), { sorties: s, table: tableAUn });
    check("garde « 2 relevés de suite » — rouge sur le code d'avant : à 1 relevé, le pic d'une seule semaine devient candidat (3 candidats) ; vert avec la garde (0, ci-dessus)", () => vrai(avantGarde.ligne.bilan.candidats === 3 && premier.ligne.bilan.candidats === 0, `${avantGarde.ligne.bilan.candidats} sans la garde, ${premier.ligne.bilan.candidats} avec`));
    const sansAvant = await releve(banc(), { sorties: s });
    check("témoin — sans relevé d'avant lu, la hausse des récidives ne se mesure pas : la règle est dite non jugée, aucun signal de récidive", () => vrai(!sansAvant.a_confirmer.some((x) => x.cle.startsWith("recidive")) && sansAvant.ligne.non_jugees.some((x) => x.regle === "recidive-en-hausse"), JSON.stringify(sansAvant.ligne.non_jugees)));
  }

  // ── 3. Les gardes ─────────────────────────────────────────────────────────────────────────────
  const sept = sortiesDe({ preuves: [["digit-ai-forge-tests", "FAIL", 0.5, null], ["digit-ai-forge-ops", "FAIL", 1, null], ["digit-ai-forge-data", "DELAI", 1, null]], dues: [["TF-2765", "2026-12-06"], ["TF-2615", "2026-12-07"]], absents: ["jq", "semgrep"] });
  {
    const b = banc();
    const r = await releve(b, { sorties: sept });
    check("garde plafond — vert : 7 candidats, 5 à inscrire dans l'ordre des règles (3 preuves, 2 revues), 2 reportés (les outils)", () => {
      vrai(cles(r, "a_inscrire").length === 5 && cles(r, "reporte").sort().join() === "outil-absent:jq,outil-absent:semgrep" && r.evenements.length === 5, JSON.stringify(r.ligne.candidats.map((c) => [c.cle, c.statut])));
    });
    const avant = await releve(b, { sorties: sept, bornes: { ...BORNES, plafond: Infinity } });
    check("garde plafond — rouge sur le code d'avant : sans plafond, 7 candidats seraient inscrits d'une revue", () => vrai(avant.evenements.length === 7, `${avant.evenements.length}`));
    const trois = await releve(b, { sorties: sortiesDe({ dues: [["TF-2765", "2026-12-06"]], absents: ["jq", "semgrep"] }) });
    check("témoin plafond — 3 candidats : 3 à inscrire, aucun reporté", () => vrai(trois.evenements.length === 3 && !cles(trois, "reporte").length, JSON.stringify(trois.ligne.bilan)));
    const suivante = await releve(banc({ journal: [{ ...ligneAvant(7), candidats: r.ligne.candidats }] }), { sorties: sept });
    check("plafond — vert : à la revue suivante du poste, les 2 reportés passent en tête et s'inscrivent", () => vrai(suivante.ligne.candidats.slice(0, 2).every((c) => c.en_attente && c.statut === "a_inscrire" && c.cle.startsWith("outil-absent:")) && suivante.ligne.candidats[2].cle.startsWith("preuve-forge:"), JSON.stringify(suivante.ligne.candidats.slice(0, 3))));
  }
  {
    // Aucun candidat sans fiche de décision : la table au modèle incomplet est refusée ; le code d'avant (juge et contrôle neutralisés) l'inscrirait.
    const t = JSON.parse(JSON.stringify(ref)); delete t.regles[0].fiche.pourquoi_vous;
    const tableSansFiche = join(dossier("table"), "REVUE-DE-SOI.json");
    writeFileSync(tableSansFiche, JSON.stringify(t), "utf8");
    const s = sortiesDe({ preuves: [["digit-ai-forge-tests", "FAIL", 0.5, null]] });
    const refus = await releve(banc(), { sorties: s, table: tableSansFiche });
    const avant = await releve(banc(), { sorties: s, table: tableSansFiche, jugerLaTable: false, verifierFiche: false });
    const bon = await releve(banc(), { sorties: s });
    check("garde fiche — vert : un modèle sans « pourquoi_vous » rend la table invalide (code 2), rien n'est inscrit", () => vrai(refus.code === 2 && /manque pourquoi_vous/.test(refus.refus), JSON.stringify(refus).slice(0, 300)));
    check("garde fiche — rouge sur le code d'avant : sans juge ni contrôle, le candidat partirait avec une fiche que la revue hebdomadaire ne rend pas", () => vrai(avant.evenements.length === 1 && manques(avant.evenements[0].fiche_decision).includes("pourquoi_vous"), JSON.stringify(avant.evenements[0]?.fiche_decision).slice(0, 200)));
    check("garde fiche — témoin vert : chaque création de la table réelle a une fiche complète et la revue hebdomadaire la rend « prête » (format B)", () => {
      vrai(bon.evenements.length === 1 && !manquesDeLaCreation(bon.evenements[0]).length, JSON.stringify(manquesDeLaCreation(bon.evenements[0] || {})));
      const dossierHebdo = construire({ texteRegistre: jsonl(bon.evenements.map((e) => ({ ...e, ts: "2026-12-28T08:00:00.000Z" }))), depuis: 900, max: 7, jour: "2026-12-28" });
      vrai(!dossierHebdo.aInstruire.length && dossierHebdo.automatiques.length === 1, JSON.stringify(dossierHebdo.aInstruire));
    });
    check("garde fiche — rouge : une création dont un champ n'est pas rempli ({x}) ou dont la fiche perd une option est refusée", () => {
      const e = { ...bon.evenements[0], titre: "titre {etat}" };
      vrai(manquesDeLaCreation(e).some((m) => /\{etat\}/.test(m)), "champ non rempli accepté");
      const f = JSON.parse(JSON.stringify(bon.evenements[0])); delete f.fiche_decision.options.c;
      vrai(manquesDeLaCreation(f).includes("fiche_decision.options.c"), "option perdue acceptée");
    });
  }
  {
    // La pause : 2 revues du poste de suite sans candidat tranché, la courante comprise ; levée dès qu'un candidat est tranché.
    const t = (j) => new Date(LUNDI.getTime() - j * J).toISOString();
    const journal = [ligneAvant(14), ligneAvant(7)];
    const enAttente = [creation("TF-9101", t(13.9), marque("revue-due:TF-0001:2026-12-01")), creation("TF-9102", t(13.9), marque("revue-due:TF-0002:2026-12-01"))];
    const s = sortiesDe({ dues: [["TF-2765", "2026-12-06"]] });
    const enPause = await releve(banc({ registre: enAttente, journal }), { sorties: s });
    check("garde pause — vert : 2 revues de suite sans candidat tranché, l'inscription est suspendue, le relevé seul est rendu", () => vrai(enPause.ligne.gardes.pause.actif && cles(enPause, "suspendu").join() === "revue-due:TF-2765:2026-12-06" && !enPause.evenements.length, JSON.stringify(enPause.ligne.gardes.pause)));
    const avant = await releve(banc({ registre: enAttente, journal }), { sorties: s, bornes: { ...BORNES, pause_apres: Infinity } });
    check("garde pause — rouge sur le code d'avant : sans pause, un 3e lot de candidats s'ajouterait aux sans-réponse", () => vrai(avant.evenements.length === 1, `${avant.evenements.length}`));
    const levee = await releve(banc({ registre: [...enAttente, maj("TF-9101", t(1), "decide")], journal }), { sorties: s });
    check("garde pause — vert : levée dès qu'un candidat est tranché (TF-9101 décidé hier)", () => vrai(!levee.ligne.gardes.pause.actif && levee.evenements.length === 1, JSON.stringify(levee.ligne.gardes.pause)));
    const rien = await releve(banc({ journal }), { sorties: s });
    check("témoin pause — 2 revues sans aucun candidat en attente ne mettent pas en pause : rien n'attendait de réponse", () => vrai(!rien.ligne.gardes.pause.actif && rien.evenements.length === 1, JSON.stringify(rien.ligne.gardes.pause)));
    check("pause — calcul pur : 1 seule revue d'avant ne suffit pas (la courante et celle d'avant sont exigées)", () => vrai(!calculerPause([t(7)], LUNDI, [{ cree: t(6.9), tranche: null }]).actif, "pause dès la 2e revue"));
  }
  {
    // L'arrêt : moins de 1 candidat tranché sur 2 retenu à 30 jours ; la part sans réponse à part.
    const t = (j) => new Date(LUNDI.getTime() - j * J).toISOString();
    const vieux = (id, cle) => creation(id, t(40), marque(cle));
    const reg = [vieux("TF-9201", "outil-absent:a"), vieux("TF-9202", "outil-absent:b"), vieux("TF-9203", "outil-absent:c"), vieux("TF-9204", "outil-absent:d"),
      maj("TF-9201", t(35), "decide"), maj("TF-9202", t(38), "ecarte"), maj("TF-9203", t(37), "ecarte"), maj("TF-9204", t(5), "decide")];
    const s = sortiesDe({ dues: [["TF-2765", "2026-12-06"]] });
    const arrete = await releve(banc({ registre: reg }), { sorties: s });
    const a = arrete.ligne.gardes.arret;
    check("garde arrêt — vert : 1 retenu sur 3 tranchés à 30 jours (TF-9204, décidé à 35 jours, compte sans réponse) : arrêt, inscription suspendue, sans-réponse rendue à part (1 sur 4)", () => {
      vrai(a.actif && a.tranches === 3 && a.retenus === 1 && a.sans_reponse === 1 && a.candidats_a_30_jours === 4 && Math.abs(a.part_sans_reponse - 0.25) < 1e-9, JSON.stringify(a));
      vrai(!arrete.evenements.length && cles(arrete, "suspendu").length === 1, JSON.stringify(arrete.ligne.candidats));
    });
    const avant = await releve(banc({ registre: reg }), { sorties: s, bornes: { ...BORNES, arret_part_min: 0 } });
    check("garde arrêt — rouge sur le code d'avant : sans seuil d'arrêt, la revue continuerait d'inscrire malgré 2 écartés sur 3", () => vrai(avant.evenements.length === 1, `${avant.evenements.length}`));
    const tient = calculerArret(lireRegistre(join(banc({ registre: [...reg.slice(0, 4), maj("TF-9201", t(35), "decide"), maj("TF-9202", t(38), "decide"), maj("TF-9203", t(37), "ecarte")] }).d, "TODO.jsonl")).candidats, LUNDI);
    const nonCalc = calculerArret([{ cree: t(40), historique: [{ ts: t(40), statut: "candidat" }] }], LUNDI);
    check("témoins arrêt — 2 retenus sur 3 : pas d'arrêt ; aucun tranché : non calculable, pas d'arrêt, 1 sans réponse sur 1", () => vrai(!tient.actif && tient.retenus === 2 && !nonCalc.actif && !nonCalc.calculable && nonCalc.sans_reponse === 1, JSON.stringify({ tient, nonCalc })));
  }
  {
    // La fenêtre de 30 jours glissants : passée aux capteurs, et bornant les comptes tirés du registre.
    const ctx = contexteDesCapteurs({ racine: PILOT, maintenant: LUNDI });
    check("garde fenêtre — vert : chaque capteur fenêtré reçoit 30 jours (goulots depuis le 28/11 08:00, indicateurs --jours 30, refus depuis le 2026-11-28, premier coup depuis 2026-11)", () => {
      vrai(CAPTEURS.goulots.argv(ctx).includes(new Date(LUNDI.getTime() - 30 * J).toISOString()), CAPTEURS.goulots.argv(ctx).join(" "));
      vrai(CAPTEURS["indicateurs-agents"].argv({ ...ctx, jetable: BASE }).join(" ").includes("--jours 30"), "indicateurs");
      vrai(CAPTEURS["refus-fin-de-tour"].argv(ctx).join(" ") === "--depuis 2026-11-28 --json", CAPTEURS["refus-fin-de-tour"].argv(ctx).join(" "));
      vrai(CAPTEURS["premier-coup-juste"].argv(ctx).join(" ") === "--json --depuis 2026-11", "premier coup");
    });
    const t = (j) => new Date(LUNDI.getTime() - j * J).toISOString();
    const reg = [creation("TF-9301", t(31)), creation("TF-9302", t(29)), creation("TF-9303", t(2), marque("outil-absent:x"))];
    const dans = await releve(banc({ registre: reg }), { sorties: sortiesDe() });
    const avant = await releve(banc({ registre: reg }), { sorties: sortiesDe(), bornes: { ...BORNES, fenetre_j: 90 } });
    check("garde fenêtre — vert : un sujet de 31 jours sort du compte, ceux de 29 et 2 jours y sont (2 sujets, dont 1 né de la revue)", () => vrai(dans.ligne.registre.sujets_crees_fenetre === 2 && dans.ligne.registre.nes_de_la_revue_fenetre === 1, JSON.stringify(dans.ligne.registre)));
    check("garde fenêtre — rouge sur le code d'avant : à 90 jours, le sujet de 31 jours compterait (3)", () => vrai(avant.ligne.registre.sujets_crees_fenetre === 3, JSON.stringify(avant.ligne.registre)));
  }
  {
    // La clé déjà au registre : candidat, décidé, en cours, écarté retiennent ; corrigé et archivé ne retiennent plus.
    const t = (j) => new Date(LUNDI.getTime() - j * J).toISOString();
    const cle = (f) => `preuve-forge:${f}`;
    const reg = [creation("TF-9401", t(3), marque(cle("digit-ai-forge-tests"))), creation("TF-9402", t(3), marque(cle("digit-ai-forge-ops"))), maj("TF-9402", t(2), "decide"),
      creation("TF-9403", t(3), marque(cle("digit-ai-forge-data"))), maj("TF-9403", t(2), "decide"), maj("TF-9403", t(1), "en_cours"),
      creation("TF-9404", t(3), marque(cle("digit-ai-forge-audit"))), maj("TF-9404", t(2), "ecarte"),
      creation("TF-9405", t(3), marque(cle("digit-ai-forge-design"))), maj("TF-9405", t(2), "decide"), maj("TF-9405", t(1), "corrige")];
    const archive = [creation("TF-9406", t(20), marque(cle("digit-ai-forge-seo-geo"))), maj("TF-9406", t(19), "ecarte"), maj("TF-9406", t(18), "archive")];
    const forges = ["digit-ai-forge-tests", "digit-ai-forge-ops", "digit-ai-forge-data", "digit-ai-forge-audit", "digit-ai-forge-design", "digit-ai-forge-seo-geo"];
    const r = await releve(banc({ registre: reg, archive }), { sorties: sortiesDe({ preuves: forges.map((f) => [f, "FAIL", 1, null]) }) });
    const sort = Object.fromEntries(r.ligne.candidats.map((c) => [c.cle.split(":")[1], c.statut]));
    check("garde clé — vert : candidat, décidé, en cours et écarté retiennent leur candidat (« retenu », hors plafond)", () => vrai(["digit-ai-forge-tests", "digit-ai-forge-ops", "digit-ai-forge-data", "digit-ai-forge-audit"].every((f) => sort[f] === "retenu"), JSON.stringify(sort)));
    check("témoin clé — corrigé et archivé ne retiennent plus : leur signal revenu refait un candidat", () => vrai(sort["digit-ai-forge-design"] === "a_inscrire" && sort["digit-ai-forge-seo-geo"] === "a_inscrire" && r.evenements.length === 2, JSON.stringify(sort)));
    const avant = await releve(banc({ registre: [] }), { sorties: sortiesDe({ preuves: forges.map((f) => [f, "FAIL", 1, null]) }) });
    check("garde clé — rouge sur le code d'avant : sans le registre qui retient, 6 candidats, dont 4 doublons de sujets ouverts ou écartés", () => vrai(avant.ligne.bilan.candidats === 6 && avant.evenements.length === 5, JSON.stringify(avant.ligne.bilan)));
    // Un sujet né d'ailleurs porte une clé par une mise à jour (24/12/2026 : 2 sujets de la veille portaient déjà 4 preuves de forge, sans clé).
    const porte = (id, ts, ...cs) => ({ ev: "maj", id, ts, note: "porte les clés de la revue de soi", revue_de_soi: { cles: cs } });
    const ailleurs = [creation("TF-9411", t(3)), porte("TF-9411", t(2), cle("digit-ai-forge-tests"), cle("digit-ai-forge-ops")),
      creation("TF-9412", t(3)), porte("TF-9412", t(2), cle("digit-ai-forge-data")), maj("TF-9412", t(1.5), "decide"), maj("TF-9412", t(1), "corrige"),
      creation("TF-9413", t(3))];
    const trois = ["digit-ai-forge-tests", "digit-ai-forge-ops", "digit-ai-forge-data", "digit-ai-forge-audit"];
    const p = await releve(banc({ registre: ailleurs }), { sorties: sortiesDe({ preuves: trois.map((f) => [f, "FAIL", 1, null]) }) });
    const sortP = Object.fromEntries(p.ligne.candidats.map((c) => [c.cle.split(":")[1], c]));
    check("garde clé — vert : un sujet né d'ailleurs qui PORTE 2 clés par une mise à jour retient leurs 2 candidats, nommés avec son identifiant (« retenu », TF-9411)", () => vrai(["digit-ai-forge-tests", "digit-ai-forge-ops"].every((f) => sortP[f].statut === "retenu" && sortP[f].item === "TF-9411"), JSON.stringify(p.ligne.candidats)));
    check("témoin clé portée — rouge : le sujet porteur passé « corrigé » ne retient plus (forge-data), et un sujet sans clé ne retient rien (forge-audit) : 2 candidats à inscrire", () => vrai(sortP["digit-ai-forge-data"].statut === "a_inscrire" && sortP["digit-ai-forge-audit"].statut === "a_inscrire" && p.evenements.length === 2, JSON.stringify(p.ligne.bilan)));
    check("témoin clé portée — un sujet porteur ne compte ni pour la pause ni pour l'arrêt : aucun candidat de la revue au registre", () => vrai(p.ligne.registre.candidats_de_la_revue === 0 && !p.ligne.gardes.pause.actif && !p.ligne.gardes.arret.actif, JSON.stringify(p.ligne.registre)));
  }

  // ── 4. Un capteur absent, en échec ou au-delà de son délai ; un nom réel qui ne sort pas ─────────────
  {
    const s = sortiesDe({ dues: [["TF-2765", "2026-12-06"]], franchis: [["P1-qualite", 0.5, 0.8]] });
    s["indicateurs-agents"] = { etat: "delai", duree_s: 900, motif: "délai de 900 s dépassé : arrêté avec ses descendants par son PID, arrêt vérifié par la liste des processus" };
    s["refus-fin-de-tour"] = { stdout: `{"outil": "mesurer-refus-fin-de-tour", ${NOM}` };
    delete s["premier-coup-juste"];
    const r = await releve(banc(), { sorties: s });
    check("capteurs — rouge : un délai dépassé, une sortie illisible et un capteur absent sont nommés au relevé ; la revue continue et inscrit le reste", () => {
      const etat = Object.fromEntries(r.ligne.capteurs.map((c) => [c.id, c.etat]));
      vrai(etat["indicateurs-agents"] === "delai" && etat["refus-fin-de-tour"] === "illisible" && etat["premier-coup-juste"] === "absent", JSON.stringify(etat));
      vrai(r.evenements.length === 1 && r.ligne.non_jugees.some((x) => x.regle === "indicateur-agents" && /delai/.test(x.motif)), JSON.stringify(r.ligne.non_jugees));
      const texte = releveLisible(r);
      vrai(/\*\*delai\*\*/.test(texte) && /\*\*illisible\*\*/.test(texte) && /\*\*absent\*\*/.test(texte), texte.slice(0, 600));
    });
    const bn = banc({ registre: [creation("TF-9000", new Date(Date.now() - 2 * J).toISOString())] });
    const reel = await revue({ racine: PILOT, registre: bn.reg, dossierJournaux: bn.dj, poste: "poste-banc", maintenant: new Date(), essai: false,
      sorties: sortiesDe({ preuves: [["digit-ai-forge-tests", "FAIL", 0.5, null]], absents: ["jq"], dues: [["TF-2765", "2026-12-06"]], goulots: [["D-301", 12000]], franchis: [["P1-qualite", 0.6, 0.8]], parClasse: { "oracle-faux-positif": 3 } }) });
    check("nom réel — double sens : semé dans chaque texte libre des 8 sorties fabriquées, il ne sort ni du relevé, ni du journal publié, ni des créations du registre", () => {
      vrai(JSON.stringify(sortiesDe()).includes(NOM), "le nom n'est pas semé : le cas ne prouverait rien");
      const sortis = [releveLisible(reel), JSON.stringify(reel.ligne), JSON.stringify(reel.evenements), readFileSync(reel.journal, "utf8"), readFileSync(bn.reg, "utf8")].join("\n");
      vrai(!sortis.includes(NOM) && !sortis.toLowerCase().includes(NOM.toLowerCase()), "le nom réel sort");
      vrai(reel.code === 0 && reel.ligne.bilan.inscrits === 3 && reel.ligne.capteurs.find((c) => c.id === "outils-attendus").mesures.hors_referentiel === 1, JSON.stringify({ bilan: reel.ligne.bilan, nj: reel.ligne.non_jugees, j: reel.journaliser?.message }));
    });
  }
  {
    // Les capteurs joués pour de vrai, sur une racine fictive : un délai dépassé arrête le processus par son PID ; un échec ne recopie pas sa sortie d'erreur.
    const faux = dossier("racine");
    mkdirSync(join(faux, "scripts"), { recursive: true });
    mkdirSync(join(faux, "todo"), { recursive: true });
    writeFileSync(join(faux, "scripts", "rejouer-preuves-forges.mjs"), "setTimeout(() => {}, 120000);\n", "utf8");
    writeFileSync(join(faux, "scripts", "lib-outils-attendus.mjs"), `process.stderr.write("C:/dev/${NOM}/forge/ledger.jsonl introuvable");\nprocess.exit(3);\n`, "utf8");
    writeFileSync(join(faux, "todo", "revues-datees.mjs"), `console.log(JSON.stringify({ outil: "revues-datees", dues: [], a_venir: [] }));\n`, "utf8");
    const ctx = { ...contexteDesCapteurs({ racine: faux, maintenant: LUNDI }), jetable: faux, delais: { "preuves-forges": 2 } };
    const t0 = Date.now();
    const [d, e, ok, absent] = await Promise.all([jouerUnCapteur("preuves-forges", ctx), jouerUnCapteur("outils-attendus", ctx), jouerUnCapteur("revues-datees", ctx), jouerUnCapteur("goulots", ctx)]);
    const duree = (Date.now() - t0) / 1000;
    check("capteur joué — rouge : au-delà de son délai de 2 s, il est arrêté par son PID, arrêt vérifié par la liste des processus, en moins de 40 s", () => vrai(d.etat === "delai" && /arrêt vérifié/.test(d.motif) && duree < 40, `${d.etat} ${d.motif} ${duree} s`));
    check("capteur joué — rouge : un code 3 se dit « echec » avec la commande à rejouer, sans recopier la sortie d'erreur (qui porte un chemin nommé)", () => vrai(e.etat === "echec" && /code de sortie 3/.test(e.motif) && !e.motif.includes(NOM), e.motif));
    check("capteur joué — vert : un capteur qui rend 0 et sa sortie se lit ; un script absent se dit « absent »", () => vrai(ok.etat === "joue" && /revues-datees/.test(ok.stdout) && absent.etat === "absent", `${ok.etat} ${absent.etat}`));
  }

  // ── 5. L'inscription par le vrai journaliser.mjs, puis oracle-todo PASS ; l'essai n'écrit rien ──────────
  {
    const b = banc({ registre: [creation("TF-9000", new Date(Date.now() - 2 * J).toISOString())] });
    const archiveJetable = join(b.d, "TODO-ARCHIVE.jsonl");
    const s = sortiesDe({ preuves: [["digit-ai-forge-tests", "FAIL", 0.5, null]], dues: [["TF-2765", "2026-12-06"]], absents: ["jq"] });
    const avantReg = readFileSync(b.reg, "utf8");
    const essai = await revue({ racine: PILOT, registre: b.reg, dossierJournaux: b.dj, poste: "poste-banc", maintenant: new Date(), essai: true, sorties: s });
    check("essai — vert : 3 créations rendues par journaliser.mjs --essai, registre identique à l'octet, aucun journal écrit", () => {
      vrai(essai.journaliser?.code === 0 && essai.journaliser.ecrits.length === 3 && essai.evenements.length === 3, JSON.stringify(essai.journaliser).slice(0, 300));
      vrai(readFileSync(b.reg, "utf8") === avantReg && !existsSync(essai.journal), "l'essai a écrit");
      vrai(/ESSAI : rien n'est écrit/.test(releveLisible(essai)) && /Ce qui serait écrit : 3 création\(s\)/.test(releveLisible(essai)), releveLisible(essai).slice(-400));
    });
    const ecrit = await revue({ racine: PILOT, registre: b.reg, dossierJournaux: b.dj, poste: "poste-banc", maintenant: new Date(), essai: false, sorties: s });
    const oracle = spawnSync(process.execPath, [join(PILOT, "todo", "oracle-todo.mjs"), b.reg, archiveJetable], { encoding: "utf8" });
    let verdict = null; try { verdict = JSON.parse(oracle.stdout).verdict; } catch { verdict = "illisible"; }
    check("inscription — vert : le vrai journaliser.mjs écrit les 3 candidats (TF-9001 à TF-9003) au registre jetable, oracle-todo PASS avant et après, puis oracle-todo rejoué seul PASS", () => {
      vrai(ecrit.code === 0 && ecrit.journaliser.verdict_avant === "PASS" && ecrit.journaliser.verdict_apres === "PASS", JSON.stringify(ecrit.journaliser).slice(0, 300));
      vrai(cles(ecrit, "inscrit").length === 3 && ecrit.ligne.candidats.filter((c) => c.statut === "inscrit").map((c) => c.id).join() === "TF-9001,TF-9002,TF-9003", JSON.stringify(ecrit.ligne.candidats));
      vrai(oracle.status === 0 && verdict === "PASS", `oracle-todo : ${oracle.status} ${verdict}`);
    });
    const lignes = readFileSync(ecrit.journal, "utf8").trim().split("\n").map((l) => JSON.parse(l));
    check("journal — vert : une ligne ajoutée au journal du poste, datée avec son fuseau, rang 1 sur 4, sans texte libre de capteur", () => vrai(lignes.length === 1 && /[+-]\d{2}:\d{2}$/.test(lignes[0].ts) && lignes[0].rang === 1 && lignes[0].essai_sur === 4 && !JSON.stringify(lignes[0]).includes("oracle-ecriture.mjs --baseline"), JSON.stringify(lignes[0]).slice(0, 300)));
    const semaine = await revue({ racine: PILOT, registre: b.reg, dossierJournaux: b.dj, poste: "poste-banc", maintenant: new Date(Date.now() + 7 * J), essai: true, sorties: s });
    check("relevé d'avant — vert : la revue suivante du poste compare au relevé écrit, et ses 3 clés sont retenues par le registre (aucun doublon entre 2 revues)", () => {
      vrai(semaine.precedent?.revue === ecrit.ligne.revue && semaine.ligne.rang === 2 && semaine.ligne.bilan.retenus === 3 && !semaine.evenements.length, JSON.stringify(semaine.ligne.bilan));
      vrai(/Relevé d'avant du poste : \d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC/.test(releveLisible(semaine)), "comparaison absente du relevé");
    });
    const autre = await revue({ racine: PILOT, registre: b.reg, dossierJournaux: b.dj, poste: "autre-poste", maintenant: new Date(Date.now() + 7 * J), essai: true, sorties: s });
    check("2 postes — vert : un autre poste n'a pas de relevé d'avant (le sien manque), mais la clé du registre le retient aussi : pas de doublon entre les postes", () => vrai(autre.precedent === null && autre.ligne.bilan.retenus === 3 && autre.ligne.rang === 2, JSON.stringify(autre.ligne.bilan)));
  }

  // ── 5 bis. Les grandeurs gardiennes (TF-3508, D-337 (a) du 28/12/2026) : lues, comparées, jamais jugées ────────────────────────────
  {
    const t = (j) => new Date(LUNDI.getTime() - j * J).toISOString();
    const fp = { nature: undefined, classe: GARDIENNES.classe };
    // 4 créations dans les 30 jours dont 1 récidive ; « oracle-faux-positif » : 2 dans les 90 jours, 1 à 100 jours ; 1 classe hors référentiel, plus fréquente.
    const reg = [creation("TF-9601", t(2), { recidive_de: ["TF-0001"] }), creation("TF-9602", t(10), fp), creation("TF-9603", t(29), { recidive_de: [] }), creation("TF-9604", t(30)),
      creation("TF-9605", t(60), fp), creation("TF-9606", t(100), { ...fp, recidive_de: ["TF-0002"] }),
      ...[1, 2, 3].map((k) => creation(`TF-961${k}`, t(40 + k), { nature: undefined, classe: NOM.toLowerCase() }))];
    const b = banc({ registre: reg });
    const r = await releve(b, { sorties: sortiesDe() });
    const g = r.ligne.gardiennes;
    check("gardiennes — vert : les 3 grandeurs se lisent au journal (tours refusés 29,3 % de 280 sur 956, récidives 25 % de 1 sur 4, 2 faux positifs en 90 jours)", () =>
      vrai(g.tours_refuses_pct === 29.3 && g.tours_refuses === 280 && g.tours === 956 && g.recidives_pct === 25 && g.recidives === 1 && g.creations_fenetre === 4 && g.faux_positifs_90j === 2, JSON.stringify(g)));
    check("gardiennes — fenêtres : la création de 30 jours compte, celle de 100 jours ne compte ni aux récidives ni aux faux positifs ; témoin sur une fenêtre de 120 jours : 9 créations et 2 récidives", () => {
      const large = grandeursGardiennes({ registre: b.reg, jour: "2026-12-28", bornes: { ...BORNES, fenetre_j: 120 } });
      vrai(large.creations_fenetre === 9 && large.recidives === 2 && g.creations_fenetre === 4, JSON.stringify(large));
    });
    check("gardiennes — public : une classe hors du référentiel, même la plus fréquente, n'est pas nommée ; la classe nommée est au référentiel", () =>
      vrai(g.classe_premiere_90j?.cle === GARDIENNES.classe && g.classe_premiere_90j.n === 2 && !JSON.stringify(r.ligne).toLowerCase().includes(NOM.toLowerCase()), JSON.stringify(g)));
    const page = releveLisible(r);
    check("gardiennes — relevé : la section dit « sans seuil », cite la décision, la base du 23/12/2026 et l'écart à la base (29,3 contre 30,1 : −0,8)", () =>
      vrai(/## Grandeurs gardiennes : lues à chaque revue, sans seuil \(D-337 \(a\) du 28\/12\/2026\)/.test(page) && /\| Tours refusés[^\n]*\| 29,3 % \(280 sur 956\) \| — \| — \| 30,1 % \| −0,8 \|/.test(page) && /\| Récidives[^\n]*\| 25 % \(1 sur 4\) \| — \| — \| 26,5 % \| −1,5 \|/.test(page) && /« oracle-faux-positif », 90 jours \| 2 \| — \| — \| 192 \| −190 \|/.test(page), page.split("\n").filter((l) => /Grandeurs|Tours refus|Récidives parmi|oracle-faux/.test(l)).join(" // ")));
    // Le relevé d'avant du poste porte ses gardiennes : l'écart se lit ; un relevé d'avant de la 1.0.0, sans gardiennes, rend un tiret.
    const avecAvant = await releve(banc({ registre: reg, journal: [{ ...ligneAvant(7), gardiennes: { tours_refuses_pct: 31.3, recidives_pct: 20, faux_positifs_90j: 5 } }] }), { sorties: sortiesDe() });
    const sansAvant = await releve(banc({ registre: reg, journal: [ligneAvant(7)] }), { sorties: sortiesDe() });
    check("gardiennes — écart au relevé d'avant : −2 point sur les tours refusés, +5 sur les récidives, −3 sur les faux positifs ; témoin : un relevé d'avant sans gardiennes rend un tiret", () => {
      const pa = releveLisible(avecAvant), ps = releveLisible(sansAvant);
      vrai(/29,3 % \(280 sur 956\) \| 31,3 % \| −2 \|/.test(pa) && /25 % \(1 sur 4\) \| 20 % \| \+5 \|/.test(pa) && /90 jours \| 2 \| 5 \| −3 \|/.test(pa), pa.split("\n").filter((l) => /Tours refus|Récidives parmi|oracle-faux/.test(l)).join(" // "));
      vrai(/29,3 % \(280 sur 956\) \| — \| — \|/.test(ps), "le relevé d'avant sans gardiennes n'a pas rendu de tiret");
    });
    // SANS SEUIL, à double sens : des grandeurs au pire ne font ni signal, ni candidat, ni pause, ni arrêt de plus que des grandeurs au mieux.
    const pire = [...Array.from({ length: 12 }, (_, k) => creation(`TF-97${String(k).padStart(2, "0")}`, t(1 + k), { nature: undefined, classe: GARDIENNES.classe, recidive_de: ["TF-0001"] }))];
    const rPire = await releve(banc({ registre: pire }), { sorties: sortiesDe({ usages: [955, 956] }) });
    const rMieux = await releve(banc({ registre: [creation("TF-9790", t(3))] }), { sorties: sortiesDe({ usages: [0, 956] }) });
    check("gardiennes — sans seuil : 99,9 % de tours refusés, 100 % de récidives et 12 faux positifs ne font aucun signal, aucun candidat, ni pause ni arrêt ; témoin : même bilan qu'au mieux (0 %, 0 %, 0)", () => {
      vrai(rPire.ligne.gardiennes.tours_refuses_pct === 99.9 && rPire.ligne.gardiennes.recidives_pct === 100 && rPire.ligne.gardiennes.faux_positifs_90j === 12, JSON.stringify(rPire.ligne.gardiennes));
      vrai(rMieux.ligne.gardiennes.tours_refuses_pct === 0 && rMieux.ligne.gardiennes.recidives_pct === 0 && rMieux.ligne.gardiennes.faux_positifs_90j === 0, JSON.stringify(rMieux.ligne.gardiennes));
      vrai(rPire.code === 0 && JSON.stringify(rPire.ligne.bilan) === JSON.stringify(rMieux.ligne.bilan) && rPire.ligne.bilan.signaux === 0 && rPire.ligne.bilan.candidats === 0 && !rPire.ligne.gardes.pause.actif && !rPire.ligne.gardes.arret.actif, JSON.stringify(rPire.ligne.bilan));
    });
    // Le capteur des usages absent : la grandeur se dit non lue, les 2 autres se lisent, la revue continue.
    const rSans = await releve(banc({ registre: reg }), { sorties: sortiesDe({ etats: { usages: { etat: "delai", motif: "délai de 180 s dépassé" } } }) });
    check("gardiennes — rouge : le capteur des usages au délai dépassé, la grandeur se dit « non lue », les 2 autres se lisent et la revue rend 0", () => {
      const ps = releveLisible(rSans);
      vrai(rSans.code === 0 && rSans.ligne.gardiennes.tours_refuses_pct === null && rSans.ligne.gardiennes.recidives_pct === 25 && /\| Tours refusés[^\n]*\| non lue \| — \| — \| 30,1 % \| — \|/.test(ps) && /Tours refusés non lus : le capteur des usages n'a rien rendu/.test(ps), ps.split("\n").filter((l) => /Tours refus/.test(l)).join(" // "));
    });
    // Les 3 cas du test du lecteur du 28/12/2026 : un numéro au registre et à l'archive, une date de demande qui diffère de l'horodatage, une date dans le futur.
    {
      const double = creation("TF-9801", t(5), { recidive_de: ["TF-0001"] });
      const bd = banc({ registre: [double, creation("TF-9802", t(2), { date_demande: t(45).slice(0, 10) }), creation("TF-9803", t(45), { date_demande: t(3).slice(0, 10) }), creation("TF-9804", t(1), { date_demande: new Date(LUNDI.getTime() + 3 * J).toISOString().slice(0, 10), recidive_de: ["TF-0001"] })], archive: [double] });
      const gd = grandeursGardiennes({ registre: bd.reg, jour: "2026-12-28" });
      check("gardiennes — comptes : un numéro au registre et à l'archive compte 1 fois ; la date de demande prime sur l'horodatage (45 jours : hors fenêtre ; 3 jours : dedans) ; une date dans le futur ne compte pas (2 créations, 1 récidive)", () =>
        vrai(gd.creations_fenetre === 2 && gd.recidives === 1 && gd.recidives_pct === 50, JSON.stringify(gd)));
      const vide = await releve(banc({ registre: [creation("TF-9805", t(200))], journal: [ligneAvant(7)] }), { sorties: sortiesDe() });
      const pv = releveLisible(vide);
      check("gardiennes — relevé : sans sujet créé dans la fenêtre, les récidives se disent « non calculable » et non « non lue » ; un relevé d'avant sans grandeurs est expliqué ; les 2 comptes de créations sont distingués", () =>
        vrai(vide.ligne.gardiennes.recidives_pct === null && /\| Récidives[^\n]*\| non calculable, aucun sujet créé \|/.test(pv) && /Le relevé d'avant du poste ne portait pas ces grandeurs/.test(pv) && /par leur date de demande[^\n]*par leur horodatage/.test(pv) && !/ne portait pas ces grandeurs/.test(page), pv.split("\n").filter((l) => /Récidives parmi|relevé d'avant du poste|horodatage/.test(l)).join(" // ")));
    }
    check("gardiennes — aucune règle de la table ne lit le capteur des usages", () => vrai(!ref.regles.some((x) => x.capteur === "usages") && CAPTEURS.usages.argv(contexteDesCapteurs({ racine: PILOT, maintenant: LUNDI })).join(" ") === "--jours 30 --json", "une règle lit les usages"));
  }

  // ── 5 ter. Les contrôles nommés (TF-3509, D-344 (a) du 28/12/2026) : comptés au titre, jamais jugés, aucun candidat ─────────────────
  {
    const t = (j) => new Date(LUNDI.getTime() - j * J).toISOString();
    const fp = (titre, extra = {}) => ({ nature: undefined, classe: GARDIENNES.classe, titre, ...extra });
    // Faux positifs de 30 jours : 5 sujets, 3 titres lus ; « oracle-alpha » 2 fois, le juge 1 fois (ses 2 fichiers dans un même titre).
    // Toutes classes, 90 jours : 9 sujets, 7 titres lus ; le juge 4 fois (2 + 1 + 1), « oracle-alpha » 2 fois.
    const reg = [
      creation("TF-9901", t(2), fp("forge : oracle-alpha refuse une page conforme")),
      creation("TF-9902", t(5), fp("forge : oracle-alpha et la règle S8 refusent un texte conforme")),
      creation("TF-9903", t(9), fp("pilot : hook-restitution et oracle-synthese refusent la même restitution")),
      creation("TF-9904", t(12), fp("pilot : le contrôle des pages refuse une page conforme")),
      creation("TF-9905", t(30), fp("pilot : un refus sans nom de fichier")),
      creation("TF-9906", t(40), fp("pilot : oracle-synthese refuse un tableau conforme")),
      creation("TF-9907", t(60), { titre: "pilot : étendre hook-restitution aux points d'étape" }),
      creation("TF-9908", t(80), { titre: "pilot : la règle R-44 dite en une ligne dans oracle-synthese" }),
      creation("TF-9909", t(100), fp("forge : oracle-alpha refuse encore une page conforme")),
      creation("TF-9910", t(3), { titre: "forge : run-beta trop lent" }),
    ];
    const b = banc({ registre: reg });
    const r = await releve(b, { sorties: sortiesDe() });
    const k = r.ligne.controles;
    check("contrôles — vert : faux positifs de 30 jours, « oracle-alpha » premier à 2 sujets, 3 titres lus sur 5, 3 contrôles distincts ; 2 fichiers du juge dans un même titre comptent 1 fois", () =>
      vrai(k.faux_positifs.premier?.nom === "oracle-alpha" && k.faux_positifs.premier.n === 2 && k.faux_positifs.titres_lus === 3 && k.faux_positifs.sujets === 5 && k.faux_positifs.controles_distincts === 3 && k.faux_positifs.a_egalite === 0, JSON.stringify(k.faux_positifs)));
    check("contrôles — vert : toutes classes sur 90 jours, le juge des restitutions premier à 4 sujets sur ses 2 fichiers, 7 titres lus sur 9 ; témoin : compté au fichier, aucun des 2 ne dépasserait 3", () => {
      vrai(k.toutes_classes.premier?.nom === CONTROLES.reunis.nom && k.toutes_classes.premier.n === 4 && k.toutes_classes.titres_lus === 7 && k.toutes_classes.sujets === 9, JSON.stringify(k.toutes_classes));
      const auFichier = (f) => reg.filter((c) => new RegExp(`\\b${f}\\b`).test(c.titre) && Date.parse(c.ts) >= LUNDI.getTime() - 90 * J).length;
      vrai(auFichier("hook-restitution") === 2 && auFichier("oracle-synthese") === 3, `${auFichier("hook-restitution")} et ${auFichier("oracle-synthese")}`);
    });
    check("contrôles — fenêtres : le sujet de 100 jours ne compte dans aucune lecture, celui de 40 jours ne compte pas aux faux positifs de 30 jours ; une classe autre ne compte pas aux faux positifs", () => {
      const large = controlesNommes({ registre: b.reg, jour: "2026-12-28" });
      vrai(large.toutes_classes.sujets === 9 && large.faux_positifs.sujets === 5 && JSON.stringify(large) === JSON.stringify(k), JSON.stringify(large));
    });
    const page = releveLisible(r);
    check("contrôles — relevé : la section cite la décision, dit « sans candidat », et ses 2 lignes nomment le contrôle, son compte et la part des titres lus", () =>
      vrai(/## Contrôle le plus nommé au titre des sujets : lu, sans candidat \(D-344 \(a\) du 28\/12\/2026\)/.test(page) && /- Sujets créés de classe « oracle-faux-positif », 30 jours : `oracle-alpha`, 2 sujet\(s\) ; le motif lit un contrôle dans 3 titre\(s\) sur 5\./.test(page)
        && /- Sujets créés de toutes classes, 90 jours : le juge des restitutions \(`hook-restitution` et `oracle-synthese`, comptés pour 1\), 4 sujet\(s\) ; le motif lit un contrôle dans 7 titre\(s\) sur 9\./.test(page) && /Aucun candidat ne naît des 2 lignes du contrôle le plus nommé : ce tour de modèle propose de le modifier ou de le retirer/.test(page),
      page.split("\n").filter((l) => /Contrôle le plus|Sujets créés de|Aucun candidat ne naît/.test(l)).join(" // ")));
    // SANS CANDIDAT, à double sens : 12 titres qui nomment le même contrôle ne font ni signal, ni candidat, ni pause, ni arrêt de plus qu'aucun titre lu.
    const charge = Array.from({ length: 12 }, (_, i) => creation(`TF-98${String(10 + i)}`, t(1 + i), fp("forge : oracle-alpha refuse une page conforme")));
    const muet = Array.from({ length: 12 }, (_, i) => creation(`TF-98${String(10 + i)}`, t(1 + i), fp("forge : un contrôle refuse une page conforme")));
    const rCharge = await releve(banc({ registre: charge }), { sorties: sortiesDe() });
    const rMuet = await releve(banc({ registre: muet }), { sorties: sortiesDe() });
    check("contrôles — sans candidat : 12 sujets sur 12 qui nomment le même contrôle ne font aucun signal ni candidat ; témoin : même bilan, mêmes gardes et mêmes signaux qu'avec 0 titre lu", () => {
      vrai(rCharge.ligne.controles.faux_positifs.premier?.n === 12 && rMuet.ligne.controles.faux_positifs.premier === null && rMuet.ligne.controles.faux_positifs.titres_lus === 0, JSON.stringify([rCharge.ligne.controles, rMuet.ligne.controles]));
      vrai(rCharge.code === 0 && JSON.stringify(rCharge.ligne.bilan) === JSON.stringify(rMuet.ligne.bilan) && JSON.stringify(rCharge.ligne.gardes) === JSON.stringify(rMuet.ligne.gardes) && JSON.stringify(rCharge.ligne.signaux) === JSON.stringify(rMuet.ligne.signaux)
        && rCharge.ligne.bilan.candidats === 0 && !rCharge.evenements.length, JSON.stringify(rCharge.ligne.bilan));
    });
    check("contrôles — relevé : sans titre lu, la ligne dit « aucun contrôle lu » et garde la part des titres (0 sur 12)", () =>
      vrai(/30 jours : aucun contrôle lu ; le motif lit un contrôle dans 0 titre\(s\) sur 12\./.test(releveLisible(rMuet)), releveLisible(rMuet).split("\n").filter((l) => /Sujets créés de/.test(l)).join(" // ")));
    {
      const egal = controlesNommes({ registre: banc({ registre: [creation("TF-9931", t(1), fp("oracle-beta refuse")), creation("TF-9932", t(2), fp("oracle-alpha refuse")), creation("TF-9933", t(3), fp("hook-gamma refuse"))] }).reg, jour: "2026-12-28" });
      check("contrôles — égalité : 3 contrôles à 1 sujet, le premier nommé est le premier par ordre alphabétique, et l'égalité avec 2 autres est dite", () =>
        vrai(egal.faux_positifs.premier?.nom === "hook-gamma" && egal.faux_positifs.a_egalite === 2, JSON.stringify(egal.faux_positifs)));
      const double = creation("TF-9941", t(4), fp("oracle-alpha refuse"));
      const bd = banc({ registre: [double, creation("TF-9942", t(1), fp("oracle-alpha refuse", { date_demande: new Date(LUNDI.getTime() + 2 * J).toISOString().slice(0, 10) }))], archive: [double] });
      const gd = controlesNommes({ registre: bd.reg, jour: "2026-12-28" });
      check("contrôles — comptes : un numéro au registre et à l'archive compte 1 fois, une date de demande dans le futur ne compte pas (1 sujet, 1 titre lu)", () =>
        vrai(gd.faux_positifs.sujets === 1 && gd.faux_positifs.premier?.n === 1, JSON.stringify(gd.faux_positifs)));
    }
    check("contrôles — aucune règle de la table ne lit ces comptes, et la table garde ses 6 règles", () =>
      vrai(ref.regles.length === 6 && !JSON.stringify(ref).includes("controles"), `${ref.regles.length} règle(s)`));
  }

  // ── 6. La ligne de commande ─────────────────────────────────────────────────────────────────────
  {
    const b = banc({ registre: [creation("TF-9000", new Date(Date.now() - 2 * J).toISOString())] });
    const dS = dossier("sorties");
    for (const [id, v] of Object.entries(sortiesDe({ dues: [["TF-2765", "2026-12-06"]] }))) writeFileSync(join(dS, `${id}.json`), JSON.stringify(v), "utf8");
    const page = join(b.d, "releve.md");
    const avantReg = readFileSync(b.reg, "utf8");
    const cli = (...a) => spawnSync(process.execPath, [join(ICI, "revue-de-soi.mjs"), ...a], { encoding: "utf8", timeout: 120000 });
    const c1 = cli("--essai", "--sorties-capteurs", dS, "--registre", b.reg, "--dossier-journaux", b.dj, "--poste", "poste-banc", "--sortie", page);
    check("ligne de commande — vert : --essai sur des sorties fabriquées, exit 0, page écrite au fichier nommé, registre intact, aucun journal", () => vrai(c1.status === 0 && existsSync(page) && /revue-due:TF-2765/.test(readFileSync(page, "utf8")) && readFileSync(b.reg, "utf8") === avantReg && !existsSync(join(b.dj, "revue-de-soi-poste-banc.jsonl")), `${c1.status} ${c1.stderr.slice(0, 300)}`));
    check("ligne de commande — une page au plus : le relevé tient en 60 lignes", () => vrai(readFileSync(page, "utf8").split("\n").length <= 60, `${readFileSync(page, "utf8").split("\n").length} lignes`));
    const c2 = cli("--verifier-regles");
    const tMauvaise = join(dossier("table"), "t.json"); writeFileSync(tMauvaise, JSON.stringify({ ...ref, regles: ref.regles.slice(0, 4) }), "utf8");
    const c3 = cli("--verifier-regles", "--regles", tMauvaise);
    check("ligne de commande — --verifier-regles : la table réelle PASS (exit 0) ; rouge : une table de 4 règles est refusée (exit 2, « 5 au moins »)", () => vrai(c2.status === 0 && /\[PASS\]/.test(c2.stdout) && c3.status === 2 && /5 au moins/.test(c3.stdout), `${c2.status} ${c3.status} ${c3.stdout.slice(0, 200)}`));
    const c4 = cli("--option-inventee");
    check("ligne de commande — rouge : une option inconnue rend 2 sans rien jouer", () => vrai(c4.status === 2 && /option inconnue/.test(c4.stderr), `${c4.status}`));
  }
} catch (e) { console.error(`  [FAIL] exception hors scénario — ${e.stack || e.message}`); fail++; }
finally { try { rmSync(BASE, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* jetable */ } }

console.log(`\nrevue-de-soi (TF-3346) : ${pass} PASS, ${fail} FAIL — double sens : chaque règle rouge puis verte, chaque garde rouge sur son code d'avant et verte avec elle, un témoin par garde ; vrai journaliser.mjs et oracle-todo PASS sur registre jetable ; aucun capteur long joué`);
process.exit(fail ? 1 : 0);
