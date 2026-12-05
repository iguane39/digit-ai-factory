#!/usr/bin/env node
/**
 * mesurer-boussole.test.mjs — la mesure de la boussole et des astuces, dans les deux sens (TF-2941, constat du 30/11/2026).
 *
 * LE FAIT. Le script de l'étape 0.2 du mandat « boussole au premier tour et astuces » avait été vérifié le 30/11 sur une transcription de
 * fixture annotée à la main (39 contrôles verts), restée dans le dossier temporaire de l'agent : la mesure de départ du mandat (128 sessions,
 * 47 avec boussole) ne se rejouait sur aucun banc, et une modification du script n'aurait été jugée par rien.
 *
 * LE BANC. `scripts/fixtures/mesurer-boussole/projet/` porte 7 transcriptions écrites à la main, une par situation, chacune avec ses
 * comptes attendus ci-dessous (la colonne « annotation » de ce fichier, jamais recopiée de la sortie du script) :
 *   VERT   s1 la boussole au premier tour de la première réponse · s2 la première réponse est courte et la boussole vient à la deuxième
 *          (le défaut du 30/11 : le rang se comptait APRÈS le filtre de longueur) · s3 deux boussoles, deux astuces · s4 une réponse refusée puis
 *          réécrite · s5 une réponse refusée jamais réécrite ;
 *   ROUGE  s6 le bruit qui ne compte pas (message méta, rappel du harnais, résultat d'outil, ligne d'un sous-agent, refus sans réponse à lui
 *          rattacher) et la réponse à deux enregistrements fusionnée · s7 deux phrases qui citent la boussole et l'astuce sans être la ligne servie.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { analyser, agreger, lireRecords, executer } from "./mesurer-boussole.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const egal = (lu, attendu, quoi) => { if (JSON.stringify(lu) !== JSON.stringify(attendu)) throw new Error(`${quoi} : attendu ${JSON.stringify(attendu)}, lu ${JSON.stringify(lu)}`); };

const PROJET = join(dirname(fileURLToPath(import.meta.url)), "fixtures", "mesurer-boussole", "projet");
const lire = (nom) => { const r = lireRecords(join(PROJET, nom)); if (!r) throw new Error(`fixture illisible : ${nom}`); return analyser(r); };
const champs = (a, noms) => Object.fromEntries(noms.map((n) => [n, a[n]]));

check("vert — s1 : la boussole au premier tour, première réponse, avec son astuce", () => {
  const a = lire("s1-nominale.jsonl");
  egal(champs(a, ["humains", "reponses", "reponse_de_plus_de_200", "boussole", "boussole_tours", "boussole_premier_tour", "boussole_premier_rang", "coupures"]),
    { humains: 1, reponses: 1, reponse_de_plus_de_200: true, boussole: 1, boussole_tours: [1], boussole_premier_tour: 1, boussole_premier_rang: 1, coupures: 0 }, "s1");
  egal(a.astuces, ["Le saviez-vous ? Le registre se relit d'une commande."], "astuce de s1");
});

check("vert — s2 : une première réponse courte ne fait pas passer la deuxième pour la première (rang calculé sur la transcription entière)", () => {
  const a = lire("s2-premiere-reponse-courte.jsonl");
  egal(champs(a, ["humains", "reponses", "boussole", "boussole_premier_tour", "boussole_premier_rang"]),
    { humains: 2, reponses: 2, boussole: 1, boussole_premier_tour: 2, boussole_premier_rang: 2 }, "s2");
});

check("vert — s3 : deux boussoles aux tours 1 et 3, deux astuces", () => {
  const a = lire("s3-deux-fois.jsonl");
  egal(champs(a, ["humains", "reponses", "boussole", "boussole_tours", "boussole_premier_tour", "boussole_premier_rang"]),
    { humains: 3, reponses: 3, boussole: 2, boussole_tours: [1, 3], boussole_premier_tour: 1, boussole_premier_rang: 1 }, "s3");
  egal(a.astuces, ["Le saviez-vous ? Une astuce A.", "Le saviez-vous ? Une astuce B."], "astuces de s3");
});

check("vert — s4 : une réponse refusée puis réécrite ; la boussole de la tentative refusée ne compte pas comme servie", () => {
  const a = lire("s4-refus-reecrit.jsonl");
  egal(champs(a, ["reponses", "refusees_reecrites", "refusees_sans_reecriture", "refusees_portant_la_boussole", "premier_tour_refuse", "boussole", "boussole_premier_rang", "indeterminables"]),
    { reponses: 2, refusees_reecrites: 1, refusees_sans_reecriture: 0, refusees_portant_la_boussole: 1, premier_tour_refuse: true, boussole: 1, boussole_premier_rang: 2, indeterminables: 0 }, "s4");
});

check("vert — s5 : une réponse refusée jamais réécrite se compte à part", () => {
  const a = lire("s5-refus-sans-reecriture.jsonl");
  egal(champs(a, ["reponses", "refusees_reecrites", "refusees_sans_reecriture", "premier_tour_refuse", "boussole", "indeterminables"]),
    { reponses: 1, refusees_reecrites: 0, refusees_sans_reecriture: 1, premier_tour_refuse: true, boussole: 0, indeterminables: 0 }, "s5");
});

check("rouge — s6 : message méta, rappel du harnais, résultat d'outil et sous-agent ne comptent pas ; deux refus sans réponse à rattacher sont indéterminables ; deux enregistrements d'un même message ne font qu'une réponse", () => {
  const a = lire("s6-bruit-et-fusion.jsonl");
  egal(champs(a, ["humains", "reponses", "boussole", "boussole_tours", "indeterminables", "refusees_reecrites", "refusees_sans_reecriture", "coupures"]),
    { humains: 2, reponses: 2, boussole: 1, boussole_tours: [1], indeterminables: 2, refusees_reecrites: 0, refusees_sans_reecriture: 0, coupures: 1 }, "s6");
});

check("rouge — s7 : la boussole et l'astuce citées en milieu de phrase ne sont pas les lignes servies", () => {
  const a = lire("s7-faux-positifs.jsonl");
  egal(champs(a, ["humains", "reponses", "boussole", "boussole_premier_tour"]), { humains: 1, reponses: 1, boussole: 0, boussole_premier_tour: null }, "s7");
  egal(a.astuces, [], "astuces de s7");
});

check("vert — les agrégats des 7 sessions, recomptés à la main : 5 sessions avec boussole, 1 tardive, 1 double, 2 apparitions au-delà de la première réponse", () => {
  const sortie = executer(["--transcripts", PROJET, "--depuis", "2026-01-01", "--json"]);
  egal(sortie.code, 0, "exit");
  const j = JSON.parse(sortie.sortie);
  const attendu = {
    sessions: 7, sessions_avec_message_humain: 7, sessions_avec_reponse: 7, sessions_avec_reponse_de_plus_de_200: 4,
    sessions_avec_boussole: 5, boussole_premiere_apparition_apres_le_premier_tour: 1, boussole_plus_d_une_fois: 1, boussole_les_deux: 0,
    boussole_hors_du_seul_premier_tour: 2, boussole_premiere_apparition_au_dela_de_la_premiere_reponse: 2,
    reponses_refusees_puis_reecrites: 1, reponses_refusees_sans_reecriture: 1, tentatives_refusees_portant_la_boussole: 1,
    sessions_au_premier_tour_refuse: 2, refus_indeterminables: 2, astuces_servies: 3, astuces_distinctes: 3, sessions_avec_astuce: 2, coupures_demandees: 1,
  };
  egal(champs(j, Object.keys(attendu)), attendu, "agrégats");
  egal(j.transcriptions_illisibles, 0, "transcriptions illisibles");
  // la fonction pure rend les mêmes agrégats que la ligne de commande
  const tous = ["s1-nominale", "s2-premiere-reponse-courte", "s3-deux-fois", "s4-refus-reecrit", "s5-refus-sans-reecriture", "s6-bruit-et-fusion", "s7-faux-positifs"].map((n) => lire(`${n}.jsonl`));
  egal(champs(agreger(tous), Object.keys(attendu)), attendu, "agréger() des 7 analyses");
});

check("vert — la sortie lisible nomme les 7 sessions et les 5 avec boussole", () => {
  const s = executer(["--transcripts", PROJET, "--depuis", "2026-01-01"]);
  egal(s.code, 0, "exit");
  if (!/sessions : 7 /.test(s.sortie) || !/sessions avec boussole : 5 /.test(s.sortie)) throw new Error(s.sortie);
});

check("bornes — --depuis requis et de forme AAAA-MM-JJ, option inconnue : exit 2 ; une période sans transcription rend 0 session", () => {
  egal(executer(["--transcripts", PROJET]).code, 2, "sans --depuis");
  egal(executer(["--transcripts", PROJET, "--depuis", "hier"]).code, 2, "date mal formée");
  egal(executer(["--depuis", "2026-01-01", "--inconnue"]).code, 2, "option inconnue");
  egal(JSON.parse(executer(["--transcripts", PROJET, "--depuis", "2999-01-01", "--json"]).sortie).sessions, 0, "période future");
});

console.log(`\nmesurer-boussole (TF-2941) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
