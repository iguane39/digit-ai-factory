#!/usr/bin/env node
/**
 * boussole.test.mjs — recette de scripts/boussole.mjs (lots L-01 à L-04 et L-06 du 21/11/2026, references/BOUSSOLE.md).
 * Tout se joue dans un dossier jetable : un faux pilot, une fausse racine de projets, deux faux dossiers d'utilisateur
 * (deux postes) et un faux dossier synchronisé. Chaque contrôle a son cas rouge quand il en a un.
 */
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, existsSync, utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  calculer, normaliserEtape, typeDeRun, forgesNommees, niveauProuve, noteSur100, JALONS, fusionner,
  annoncer, contredire, debutant, noter, declarerCanal, ligneBoussole, lignesReleve, fichierPreferences, FICHIER_CANAL,
  prochainJalon, skillDansHistorique, servirPremierTour, QUESTION_POSTE_VIERGE,
} from "./boussole.mjs";

let pass = 0, fail = 0;
const ok = (c, glose) => { console.log(`  [${c ? "PASS" : "FAIL"}] ${glose}`); c ? pass++ : fail++; };
const ICI_TEST = dirname(fileURLToPath(import.meta.url));
const lireProgressionFichier = (dir) => { try { return JSON.parse(readFileSync(join(dir, "progression.json"), "utf8")); } catch { return {}; } };

const base = mkdtempSync(join(tmpdir(), "boussole-"));
process.env.FORGE_TRANSCRIPTS_DIR = join(base, "transcripts-vides"); // jamais les vraies transcriptions du poste
const racine = join(base, "dev");
const pilot = join(racine, "digit-ai-factory");
mkdirSync(join(pilot, "references"), { recursive: true });
mkdirSync(join(pilot, "catalogues"), { recursive: true });
const accueil = (ligneCreer) => `# Accueil\n\n## Routage intention → situation\n\nMode de lecture.\n\n| L'utilisateur veut… | Situation | Réf |\n|---|---|---|\n| ${ligneCreer} | run complet | x |\n| faire évoluer / remédier | run de version | x |\n| obtenir un conseil (problématique de charge) | conseil | x |\n| tester et corriger | tests | x |\n| auditer le produit (« audit complet », gouvernance) | audit | x |\n\n## Suite\n`;
writeFileSync(join(pilot, "references", "ACCUEIL.md"), accueil("créer un produit"), "utf8");
writeFileSync(join(pilot, "references", "PREFERENCES-PORTEUR.md"), "# Préférences\n\n- préférence du porteur\n", "utf8");
writeFileSync(join(pilot, "catalogues", "catalogue.jsonl"), [
  { schema: "x" },
  { id: "cat-tes-01", forge: "tests", nom: "Audit forge-tests", intention: "tester", statut: "prouve" },
  { id: "cat-web-01", forge: "websec", nom: "Sécurité du livrable", intention: "sécuriser", statut: "prouve" },
  { id: "cat-dat-01", forge: "data", nom: "Profiler", intention: "données", statut: "declare" },
].map((o) => JSON.stringify(o)).join("\n") + "\n", "utf8");

const ecrireJournal = (dossier, entrees) => { mkdirSync(join(dossier, "forge"), { recursive: true }); writeFileSync(join(dossier, "forge", "ledger.jsonl"), entrees.map((e) => JSON.stringify(e)).join("\n") + "\n", "utf8"); };
const projetA = join(racine, "produit-a");
ecrireJournal(projetA, [
  { seq: 1, ts: "2026-11-01T09:00:00Z", type: "run_open", run: "a-1", brief: "run de version du produit", forges_mobilisees: ["digit-ai-forge-conception", "digit-ai-forge-agents-security (skill x)"] },
  { seq: 2, ts: "2026-11-02T09:00:00Z", type: "oracles_verdict", oracles: [{ oracle: "o", verdict: "PASS" }] },
  { seq: 3, ts: "2026-11-03T09:00:00Z", type: "reponse_humain", reponse: "3a" },
  { seq: 4, ts: "2026-11-04T09:00:00Z", type: "etape_close", etape: "Développement / socle documentaire" },
]);
const copieA = join(racine, "produit-a-copie");
ecrireJournal(copieA, JSON.parse("[" + readFileSync(join(projetA, "forge", "ledger.jsonl"), "utf8").trim().split("\n").join(",") + "]"));
const neuf = join(racine, "produit-neuf");
mkdirSync(neuf, { recursive: true });
const poste1 = join(base, "poste1"), poste2 = join(base, "poste2"), drive = join(base, "Drive");
mkdirSync(drive, { recursive: true });

console.log("boussole.test.mjs");

// Normalisation des traces (L-03)
ok(normaliserEtape({ etape: "Développement / socle" }) === "development" && normaliserEtape({ etape: "MEP / console" }) === "mep"
  && normaliserEtape({ etape: "tests" }) === "tests" && normaliserEtape({ etape: "revision e du baromètre" }) === null
  && normaliserEtape({ etape: "audit libre", etape_norme: "conception" }) === "conception",
  "L-03 — étape normalisée : premier mot ou etape_norme ; un intitulé libre sans étape rend null (rouge)");
ok(typeDeRun({ type_run: "mandat" }) === "mandat" && typeDeRun({ brief: "run de version (correctifs)" }) === "version"
  && typeDeRun({ prompt: "PROMPT-PRODUIT.md" }) === "complet" && typeDeRun({ run: "x" }) === null,
  "L-03 — type de run : type_run d'abord, puis le texte ; une ouverture muette rend null (rouge)");
ok(JSON.stringify(forgesNommees(["digit-ai-forge-agents-security (skill)", "forge-agents", "seo-geo", "pilot"]).sort()) === JSON.stringify(["agents", "agents-security", "seo-geo"]),
  "forges nommées : agents-security n'est pas lue comme agents, « pilot » n'est pas une forge");

// Niveau et note
ok(niveauProuve(new Set()) === 1 && niveauProuve(new Set(["J-01"])) === 2 && niveauProuve(new Set(["J-01", "J-02", "J-03"])) === 4
  && niveauProuve(new Set(["J-01", "J-02", "J-03", "J-08"])) === 5 && niveauProuve(new Set(["J-02", "J-03"])) === 1,
  "niveaux : chaque passage exige le précédent (une décision sans livrable vert reste au niveau 1)");
ok(JALONS.length === 30 && noteSur100(17) === 57 && noteSur100(30) === 100, "30 jalons ; 17 jalons valent 57/100, l'exemple de l'étude");

// L-01 : le niveau suit l'utilisateur d'un projet à l'autre
const eNeuf = calculer({ pilot, cwd: neuf, racine, dir: poste1 });
ok(eNeuf.niveau === 3 && eNeuf.etat.situation === "neuf", `L-01 — sur un projet neuf, le niveau vient des autres projets du poste (niveau ${eNeuf.niveau}, pas 1)`);
ok(eNeuf.projets === 1, `L-01 — les copies d'un même projet (début de journal identique) ne comptent qu'une fois (${eNeuf.projets} projet)`);
ok(eNeuf.ids.has("J-14") === false && eNeuf.ids.has("J-15") && eNeuf.ids.has("J-11") && eNeuf.ids.has("J-18") && eNeuf.ids.has("J-29"),
  "L-01 — jalons lus : run de version, étape development, forges conception et agents-security");
const eA = calculer({ pilot, cwd: projetA, racine, dir: poste1 });
ok(eA.etat.situation === "run" && eA.niveau === eNeuf.niveau, "L-01 — deux projets du même utilisateur rendent le même niveau ; l'état du projet reste propre à chacun");
const lignes = ligneBoussole(eNeuf);
ok(lignes.length >= 2 && /^Boussole — vous : niveau 3 · \d+\/100\. Ce projet : neuf/.test(lignes[0]) && lignes.some((l) => /Prochain jalon/.test(l)),
  "L-01 — la ligne d'ouverture dit le niveau, la note, l'état du projet et le prochain jalon");

// L-02 : phrases lues dans la source, jamais recopiées
ok(eNeuf.phrases[0] === "« Je veux créer un produit : … »" && eNeuf.phrases.some((p) => /obtenir un conseil : … »$/.test(p)),
  "L-02 — les phrases d'intention sont lues dans le tableau de routage d'ACCUEIL.md, parenthèses retirées");
writeFileSync(join(pilot, "references", "ACCUEIL.md"), accueil("lancer un produit neuf"), "utf8");
const ePhr = calculer({ pilot, cwd: neuf, racine, dir: poste1, ecrire: false });
ok(!ePhr.phrases.some((p) => /créer un produit/.test(p)), "L-02 — rouge : la source modifiée change les phrases (aucune copie dans le code)");
writeFileSync(join(pilot, "references", "ACCUEIL.md"), accueil("créer un produit"), "utf8");
ok(eNeuf.services.map((s) => s.forge).join(",") === "tests,websec", "L-02 — services utiles : prouvés seulement, dans les forges pas encore mobilisées");

// L-02 : annonce, contradiction, question unique
annoncer(poste1, 5);
const eAnn = calculer({ pilot, cwd: neuf, racine, dir: poste1 });
ok(eAnn.niveau === 5 && eAnn.statut === "annoncé" && eAnn.note === eNeuf.note, "L-02 — un niveau annoncé change ce que dit la boussole, jamais la note");
contredire(poste1, eAnn.prouve);
const eCon = calculer({ pilot, cwd: neuf, racine, dir: poste1 });
ok(eCon.niveau === 4 && eCon.statut === "annoncé", "L-02 — une annonce contredite redescend d'un niveau");
contredire(poste1, eCon.prouve);
const eCon2 = calculer({ pilot, cwd: neuf, racine, dir: poste1 });
ok(eCon2.niveau === 3 && eCon2.statut === "prouvé" && !eCon2.progression.niveau_annonce, "L-02 — l'annonce qui rejoint le prouvé disparaît");
const vide = join(base, "vide"); mkdirSync(vide, { recursive: true });
const posteVierge = join(base, "poste-vierge");
// TF-2944 (05/12/2026) : le calcul (le relevé d'ouverture) ne note plus la question posée, il dit seulement qu'elle est due ; elle se sert avec la
// boussole au premier tour d'une session neuve, et sa date s'écrit à ce moment, dans la même écriture que ce qui est servi.
const q1 = calculer({ pilot, cwd: join(vide), racine: vide, dir: posteVierge });
const q2 = calculer({ pilot, cwd: join(vide), racine: vide, dir: posteVierge });
ok(q1.poser_question && q2.poser_question && !lireProgressionFichier(posteVierge).question_posee_le && lignesReleve(q1).some((l) => /Poste vierge/.test(l)),
  "TF-2944 rouge — le relevé d'ouverture, rejoué deux fois, ne note pas la question posée : elle reste due tant qu'elle n'a pas été servie");
ok(!lignesReleve(q1).some((l) => /pose UNE fois|joue `--debutant`/.test(l)),
  "TF-2944 — le relevé d'ouverture ne prescrit plus de poser la question : le premier message la sert, une seule source");
const sv1 = servirPremierTour({ pilot, cwd: vide, racine: vide, dir: posteVierge, aujourdhui: "2026-12-05" });
const q3 = calculer({ pilot, cwd: join(vide), racine: vide, dir: posteVierge });
const sv2 = servirPremierTour({ pilot, cwd: vide, racine: vide, dir: posteVierge, aujourdhui: "2026-12-05" });
ok(sv1.question === QUESTION_POSTE_VIERGE && Boolean(lireProgressionFichier(posteVierge).question_posee_le) && !q3.poser_question && sv2.question === null
  && !lignesReleve(q3).some((l) => /Poste vierge/.test(l)),
  "TF-2944 vert — le premier tour sert la question avec la boussole et la note posée à ce moment ; le suivant et le relevé ne la redisent pas : jamais deux");
debutant(posteVierge);
ok(calculer({ pilot, cwd: vide, racine: vide, dir: posteVierge }).niveau === 1, "L-02 — « non » à la question : niveau 1, sans annonce");
ok(!calculer({ pilot, cwd: neuf, racine, dir: join(base, "poste-trace") }).poser_question, "L-02 — rouge : un poste qui porte des traces ne pose pas la question");

// L-04 : progression synchronisée, sans nom de projet, sans perte
declarerCanal(poste1, drive);
noter(poste1, "J-07", "hook-lexique");
const s1 = calculer({ pilot, cwd: neuf, racine, dir: poste1 });
const distant = JSON.parse(readFileSync(join(drive, FICHIER_CANAL), "utf8"));
ok(s1.envoye && distant.jalons.some((j) => j.id === "J-07"), "L-04 — la progression part vers le dossier synchronisé déclaré");
ok(!/produit-a|produit-neuf|digit-ai-factory/.test(JSON.stringify(distant)), "L-04 — le fichier synchronisé ne porte aucun nom de projet ni chemin");
declarerCanal(poste2, drive);
const autreRacine = join(base, "autre"); mkdirSync(autreRacine, { recursive: true });
noter(poste2, "J-05", "test");
const s2 = calculer({ pilot, cwd: autreRacine, racine: autreRacine, dir: poste2 });
ok(s2.ids.has("J-07") && s2.ids.has("J-01") && s2.ids.has("J-05") && s2.statut === "prouvé sur un autre poste" && s2.niveau === 3,
  `L-04 — sur le second poste, sans projet : niveau ${s2.niveau} « ${s2.statut} », jalons du premier poste repris`);
const s1b = calculer({ pilot, cwd: neuf, racine, dir: poste1 });
ok(s1b.ids.has("J-05") && s1b.ids.has("J-07"), "L-04 — deux postes qui progressent en parallèle additionnent leurs jalons, aucun ne se perd");
const f = fusionner({ jalons: [{ id: "J-01", le: "2026-11-05" }] }, { jalons: [{ id: "J-01", le: "2026-11-02" }, { id: "J-99", le: "2026-11-01" }] });
ok(f.jalons.length === 1 && f.jalons[0].le === "2026-11-02", "L-04 — fusion : la date la plus ancienne gagne, un jalon inconnu est écarté");
let refus = false; try { declarerCanal(join(base, "poste3"), join(base, "nulle-part")); } catch { refus = true; }
ok(refus, "L-04 — rouge : un dossier synchronisé introuvable est refusé à la déclaration");

// L-06 : préférences de l'utilisateur
const prefPorteur = fichierPreferences(pilot, join(base, "poste-sans-pref"));
mkdirSync(join(base, "poste-pref"), { recursive: true });
writeFileSync(join(base, "poste-pref", "PREFERENCES-UTILISATEUR.md"), "# Mes préférences\n\n- la mienne\n", "utf8");
const prefPerso = fichierPreferences(pilot, join(base, "poste-pref"));
ok(prefPorteur && !prefPorteur.utilisateur && /PREFERENCES-PORTEUR/.test(prefPorteur.chemin) && prefPerso.utilisateur && /PREFERENCES-UTILISATEUR/.test(prefPerso.chemin),
  "L-06 — le fichier de l'utilisateur remplace celui du porteur quand il existe ; sans lui, rien ne change");

// Textes selon le niveau (synthèse 20261122a, GO « A1 » du 22/11/2026)
const J = (id) => JALONS.find((j) => j.id === id);
const fauxEtat = (niveau, manquants = ["J-07", "J-23", "J-26"]) => ({ niveau, statut: "prouvé", note: 90, etat: { situation: "existant", texte: "produit existant, aucun run ouvert" },
  phrases: ["« Je veux faire évoluer : … »"], services: [{ nom: "Profiler", forge: "data" }], manquants: manquants.map(J), prochain: J(manquants[0]) });
const n5 = ligneBoussole(fauxEtat(5));
ok(n5.length === 1 && n5[0] === "Boussole — niveau 5 · 90/100 · reste : un skill appelé par sa formule, forge-data, forge-seo-geo.",
  `niveau 5 : une seule ligne, sans mode d'emploi (« ${n5.join(" / ")} »)`);
ok(/et 2 autres\.$/.test(ligneBoussole(fauxEtat(5, ["J-07", "J-23", "J-26", "J-27", "J-28"]))[0]) && /tous les jalons sont prouvés/.test(ligneBoussole(fauxEtat(5, []))[0]),
  "niveau 5 : trois jalons restants nommés au plus, puis leur nombre ; aucun restant le dit");
const n4 = ligneBoussole(fauxEtat(4)), n3 = ligneBoussole(fauxEtat(3)), n2 = ligneBoussole(fauxEtat(2)), n1 = ligneBoussole(fauxEtat(1));
ok(!n4.some((l) => /Dites par exemple/.test(l)) && n4.some((l) => /Services utiles/.test(l)) && !n3.some((l) => /Dites par exemple/.test(l)) && n3.some((l) => /« 3a »/.test(l)),
  "rouge levé : aux niveaux 3 et 4, un produit existant n'affiche plus de phrases d'exemple ; le niveau 3 dit comment trancher, le 4 les services");
ok(n2.some((l) => /bloc 0/.test(l)) && n2.some((l) => /Dites par exemple/.test(l)) && n1.some((l) => /Dites par exemple/.test(l)) && n1.some((l) => /^Prochain jalon : .+ : .+\.$/.test(l)) && !n2.some((l) => /^Prochain jalon : .+\(\+\d+\) : /.test(l)),
  "niveaux 1 et 2 : phrases d'exemple ; au niveau 1 seulement, le prochain jalon dit ce qu'il apporte");

// Prochain jalon par pertinence
const m = (ids) => ids.map(J);
ok(prochainJalon(m(["J-07", "J-23", "J-26"]), 5, "pilot").id === "J-23" && prochainJalon(m(["J-07", "J-15", "J-23"]), 4, "existant").id === "J-15"
  && prochainJalon(m(["J-07", "J-23"]), 2, "existant").id === "J-07" && prochainJalon(m(["J-07"]), 5, "pilot").id === "J-07" && prochainJalon([], 5, "pilot") === null,
  "prochain jalon : dès le niveau 4, d'abord ce que le projet peut prouver, puis une forge, les gestes de débutant en dernier ; avant le niveau 4, l'ordre de la liste");

// J-07 prouvé par l'historique
const tr = join(base, "transcripts"), trSession = join(tr, "c--dev-produit");
mkdirSync(trSession, { recursive: true });
const tA = join(trSession, "a.jsonl"), tB = join(trSession, "b.jsonl");
writeFileSync(tA, JSON.stringify({ type: "user", timestamp: "2026-09-01T08:00:00Z", tools: [{ name: "Skill", description: "Invoke a skill." }] }) + "\n", "utf8");
writeFileSync(tB, JSON.stringify({ type: "user" }) + "\n" + '{"type":"assistant","timestamp":"2026-10-05T09:30:00Z","message":{"content":[{"type":"tool_use","id":"x","name":"Skill","input":{"skill":"prompt-analyzer-l99"}}]}}' + "\n", "utf8");
utimesSync(tA, new Date("2026-09-01T08:00:00Z"), new Date("2026-09-01T08:00:00Z"));
utimesSync(tB, new Date("2026-10-05T10:00:00Z"), new Date("2026-10-05T10:00:00Z"));
const h1 = skillDansHistorique(tr);
ok(h1.trouve?.le === "2026-10-05", `J-07 : un appel du skill dans une transcription le prouve, daté par sa ligne (${h1.trouve?.le})`);
ok(skillDansHistorique(tr, "2026-11-01T00:00:00.000Z").trouve === null && skillDansHistorique(join(base, "nulle-part")).trouve === null,
  "J-07, rouge : la seule description de l'outil ne prouve rien, et les fichiers déjà lus ne se relisent pas");
const posteH = join(base, "poste-historique");
const eH = calculer({ pilot, cwd: neuf, racine, dir: posteH, transcripts: tr });
ok(eH.ids.has("J-07") && eH.progression.jalons.find((j) => j.id === "J-07").preuve === "appel de skill (transcription de session)",
  "J-07 : calculer() le reprend de l'historique et le garde dans la progression");
const posteH2 = join(base, "poste-historique-2"), trVide = join(base, "transcripts-sans-skill");
mkdirSync(join(trVide, "p"), { recursive: true }); writeFileSync(join(trVide, "p", "a.jsonl"), '{"type":"user"}\n', "utf8");
const eH2 = calculer({ pilot, cwd: neuf, racine, dir: posteH2, transcripts: trVide });
ok(!eH2.ids.has("J-07") && Boolean(eH2.progression.historique_lu_le), "J-07, rouge : sans appel de skill, rien n'est prouvé, et le repère de lecture avance");

// Mandat « boussole au premier tour et astuces » du 30/11/2026 (D-249 (a)) : l'astuce « Le saviez-vous ? », sa mémoire et son verrou.
// Recettes 5 (relevé), 6 à 10 et 15 du mandat. Le module est chargé à la volée : avant le code, chaque cas rend rouge, jamais une erreur de chargement.
{
  const B = await import("./boussole.mjs");
  const a = (nom, ...args) => (typeof B[nom] === "function" ? B[nom](...args) : (() => { throw new Error(`${nom} absent de boussole.mjs`); })());
  const essai = (glose, f) => { let r = false, motif = ""; try { r = f(); } catch (e) { motif = ` — ${String(e?.message || e).slice(0, 160)}`; } ok(Boolean(r), `${glose}${r ? "" : motif}`); };
  const AUJ = "2026-11-30";
  const jour = (n) => new Date(Date.parse(`${AUJ}T00:00:00Z`) - n * 86400000).toISOString().slice(0, 10);
  const skills = join(base, "skills-installes");
  mkdirSync(join(skills, "ou-en-suis-je"), { recursive: true });
  writeFileSync(join(skills, "ou-en-suis-je", "SKILL.md"), "---\nname: ou-en-suis-je\n---\n", "utf8");
  process.env.FORGE_SKILLS_INSTALLES = skills;
  const ast = (id, signal, preuve, plus = {}) => ({ id, texte: `Astuce ${id} : dites « où en suis-je ? » pour lire votre progression.`, domaine: "factory",
    niveaux: [1, 2, 3, 4, 5], signal, preuve, source: "references/BOUSSOLE.md", verifie_le: jour(10), ...plus });
  const chemin = (v) => ({ type: "chemin", valeur: v });
  const CATALOGUE = [
    ast("A-T1", "toujours", chemin("digit-ai-factory/references/ACCUEIL.md")),
    ast("A-J07", "jalon_absent:J-07", { type: "skill", valeur: "ou-en-suis-je" }),
    ast("A-J23", "jalon_absent:J-23", chemin("digit-ai-factory/references/ACCUEIL.md")),
    ast("A-J26", "jalon_absent:J-26", chemin("digit-ai-factory/references/ACCUEIL.md")),
    ast("A-T2", "toujours", chemin("digit-ai-factory/references/ACCUEIL.md")),
    ast("A-V91", "toujours", chemin("digit-ai-factory/references/ACCUEIL.md"), { verifie_le: jour(91) }),
    ast("A-V90", "toujours", chemin("digit-ai-factory/references/ACCUEIL.md"), { verifie_le: jour(90) }),
    ast("A-ABS", "toujours", chemin("digit-ai-factory/references/DISPARU.md")),
    ast("A-DOC", "toujours", { type: "documentation", valeur: "https://code.claude.com/docs/en/hooks", version: "2.1.318" }, { domaine: "claude" }),
    // Astuce d'expert, placée en dernier dans le fichier : au niveau 5, elle passe devant les astuces ouvertes dès le niveau 1.
    ast("A-E45", "toujours", chemin("digit-ai-factory/references/ACCUEIL.md"), { niveaux: [4, 5] }),
  ];
  writeFileSync(join(pilot, "catalogues", "astuces.jsonl"), CATALOGUE.map((x) => JSON.stringify(x)).join("\n") + "\n", "utf8");
  const ids = (liste) => liste.map((x) => x.id);
  const eligibles = (niveau, prouves, vues = []) => a("astucesEligibles", a("lireAstuces", pilot), { niveau, ids: new Set(prouves), vues: new Set(vues), aujourdhui: AUJ, pilot });
  const TOUS_SAUF = (...absents) => JALONS.map((j) => j.id).filter((id) => !absents.includes(id));

  // Recette 5 (partie boussole.mjs) : le relevé garde la boussole pour information, sans consigne de la reprendre.
  essai("recette 5 — le relevé porte la boussole pour information et la règle en une formule ; plus aucune consigne de la reprendre", () => {
    const l = lignesReleve(eNeuf).join("\n");
    // Le motif vise une consigne de recopier les lignes « Boussole — » (tiret compris), comme dans hook-ouverture.test.mjs : « sans la recopier : La boussole… » n'en est pas une.
    return /Boussole — /.test(l) && typeof B.REGLE_BOUSSOLE === "string" && l.includes(B.REGLE_BOUSSOLE) && !/Reprends ces lignes|reprends[^\n]*Boussole —|recopie[^\n]*Boussole —|en tête de ta première réponse/i.test(l);
  });

  // Recette 7 : la personnalisation suit les jalons absents ; un « toujours » ne passe jamais devant un jalon absent.
  essai("recette 7 — deux progressions de même niveau, jalons absents différents : deux astuces différentes", () => {
    const x = eligibles(5, TOUS_SAUF("J-23")), y = eligibles(5, TOUS_SAUF("J-26"));
    return x[0]?.id === "A-J23" && y[0]?.id === "A-J26";
  });
  essai("recette 7 — rouge : une astuce « toujours » placée avant dans le fichier ne passe pas devant une astuce jalon_absent", () => {
    const x = ids(eligibles(5, TOUS_SAUF("J-23")));
    return x.indexOf("A-J23") === 0 && x.indexOf("A-T1") > x.indexOf("A-J23");
  });
  essai("recette 7 — sans jalon absent couvert, à plancher égal, l'ordre du fichier des astuces « toujours » (A-T1 avant A-T2)", () => {
    const x = ids(eligibles(3, TOUS_SAUF()));
    return x[0] === "A-T1" && x.indexOf("A-T2") > 0 && !x.some((i) => /^A-J/.test(i)) && !x.includes("A-E45");
  });
  // Demande du porteur du 01/12/2026 : au niveau 5, la boussole servait « où en suis-je ? » à un expert, parce que l'ordre du fichier
  // plaçait les astuces de débutant en tête. Le plancher le plus haut passe devant ; un jalon absent reste devant tout « toujours ».
  essai("01/12 — niveau 5 : l'astuce d'expert (niveaux 4 et 5), dernière du fichier, passe devant celles ouvertes dès le niveau 1", () => {
    const x = ids(eligibles(5, TOUS_SAUF()));
    return x[0] === "A-E45" && x.indexOf("A-T1") > 0 && x.indexOf("A-T1") < x.indexOf("A-T2");
  });
  essai("01/12 — rouge : l'astuce d'expert ne passe jamais devant un jalon absent", () => {
    const x = ids(eligibles(5, TOUS_SAUF("J-23")));
    return x[0] === "A-J23" && x[1] === "A-E45";
  });

  // Recette 8 : vérifiée depuis 90 jours au plus, preuve chemin ou skill résolue par existence locale ; la documentation ne se vérifie pas en servant.
  essai("recette 8 — vérifiée il y a 91 jours : non servie ; à 90 jours : servie", () => {
    const x = ids(eligibles(5, TOUS_SAUF()));
    return !x.includes("A-V91") && x.includes("A-V90");
  });
  essai("recette 8 — rouge : un chemin qui n'existe plus n'est pas servi ; une preuve documentation ne se vérifie pas au moment de servir", () => {
    const x = ids(eligibles(5, TOUS_SAUF()));
    return !x.includes("A-ABS") && x.includes("A-DOC");
  });
  essai("recette 8 — une preuve skill se résout dans le dossier des skills installés ; skill absent : non servie", () => {
    const avec = ids(eligibles(5, TOUS_SAUF("J-07")));
    process.env.FORGE_SKILLS_INSTALLES = join(base, "skills-vides");
    const sans = ids(eligibles(5, TOUS_SAUF("J-07")));
    process.env.FORGE_SKILLS_INSTALLES = skills;
    return avec[0] === "A-J07" && !sans.includes("A-J07");
  });

  // TF-2944 (05/12/2026, remplace le cas du 30/11 qui laissait la question au relevé d'ouverture) : la question unique du poste vierge est servie
  // avec la boussole au premier tour, jamais au relevé d'ouverture dont la date mesurait l'injection et non l'affichage ; un poste qui porte des traces
  // n'est jamais interrogé ; un astuces coupées ne taisent pas la question ; un verrou non obtenu ne la note pas servie.
  essai("TF-2944 — poste vierge : le premier tour servi porte la question et sa date ; un poste à traces, jamais interrogé", () => {
    const dV = join(base, "poste-vierge-premier-tour");
    const s = a("servirPremierTour", { pilot, cwd: vide, racine: vide, dir: dV, aujourdhui: AUJ });
    const ensuite = calculer({ pilot, cwd: vide, racine: vide, dir: dV, ecrire: false });
    const trace = a("servirPremierTour", { pilot, cwd: neuf, racine, dir: join(base, "poste-a-traces-premier-tour"), aujourdhui: AUJ });
    return s.lignes.length >= 1 && s.question === QUESTION_POSTE_VIERGE && ensuite.poser_question === false
      && Boolean(lireProgressionFichier(dV).question_posee_le) && trace.question === null;
  });
  essai("TF-2944 rouge — verrou non obtenu : la question n'est ni servie ni notée posée (elle revient à la session suivante)", () => {
    const dV = join(base, "poste-vierge-verrou");
    mkdirSync(dV, { recursive: true });
    writeFileSync(join(dV, "progression.json.lock"), JSON.stringify({ pid: process.pid, jeton: "autre", depuis: new Date().toISOString() }), "utf8");
    const s = a("servirPremierTour", { pilot, cwd: vide, racine: vide, dir: dV, aujourdhui: AUJ, attenteMs: 60 });
    const apres = calculer({ pilot, cwd: vide, racine: vide, dir: dV, ecrire: false });
    return s.question === null && Boolean(s.temoin) && apres.poser_question === true && !lireProgressionFichier(dV).question_posee_le;
  });
  essai("TF-2944 — « plus d'astuces » ne taise pas la question du poste vierge, et deux premiers tours de suite ne la servent qu'une fois", () => {
    const dV = join(base, "poste-vierge-coupures");
    a("couperAstuces", dV, "off");
    const s = a("servirPremierTour", { pilot, cwd: vide, racine: vide, dir: dV, aujourdhui: AUJ });
    const s2 = a("servirPremierTour", { pilot, cwd: vide, racine: vide, dir: dV, aujourdhui: AUJ });
    return s.astuce === null && s.question === QUESTION_POSTE_VIERGE && s2.question === null;
  });

  // Recettes 6, 9 : servir au premier tour, mémoire des vues, coupure.
  const posteA = join(base, "poste-astuces");
  const servir = (dir, plus = {}) => a("servirPremierTour", { pilot, cwd: neuf, racine, dir, aujourdhui: AUJ, ...plus });
  // D-296 (b), 16/12/2026 : la boussole ne sort que si son score, son niveau ou son reste a changé depuis la dernière servie sur ce poste, et l'astuce
  // ne sort qu'avec elle. Les recettes 6, 9 et 10 jouent PLUSIEURS premiers tours de suite sur un même état pour éprouver l'astuce ; chacune de leurs
  // assertions est gardée telle quelle, et l'état change entre deux appels (le dernier servi est effacé), comme il changerait d'une session à l'autre.
  const oublierServie = (dir) => {
    if (!existsSync(join(dir, "progression.json"))) return;
    const p = lireProgressionFichier(dir); delete p.boussole_servie;
    writeFileSync(join(dir, "progression.json"), JSON.stringify(p, null, 2) + "\n", "utf8");
  };
  essai("recette 6 — l'astuce servie est notée vue avant d'être rendue, et n'est pas resservie au premier tour suivant", () => {
    const s1 = servir(posteA); oublierServie(posteA); const s2 = servir(posteA);
    const vues = (lireProgressionFichier(posteA).astuces_vues || []).map((v) => v.id);
    return s1.lignes?.length && s1.astuce?.id && s2.astuce?.id && s1.astuce.id !== s2.astuce.id && vues.includes(s1.astuce.id) && vues.includes(s2.astuce.id);
  });
  essai("recette 6 — rouge : rien d'éligible (toutes vues) : aucune astuce, la boussole sort seule", () => {
    for (let i = 0; i < 12; i++) { oublierServie(posteA); servir(posteA); }
    oublierServie(posteA);
    const s = servir(posteA);
    return s.astuce === null && s.lignes.length >= 1 && /^Boussole — /.test(s.lignes[0]);
  });
  const posteC = join(base, "poste-coupure");
  essai("recette 9 — astuces coupées par --astuces off : aucune ligne ; --astuces on les rallume", () => {
    const r = spawnSync(process.execPath, [join(ICI_TEST, "boussole.mjs"), "--astuces", "off", "--pilot", pilot, "--cwd", neuf, "--racine", racine],
      { encoding: "utf8", env: { ...process.env, FORGE_UTILISATEUR_DIR: posteC } });
    const coupee = servir(posteC);
    const r2 = spawnSync(process.execPath, [join(ICI_TEST, "boussole.mjs"), "--astuces", "on", "--pilot", pilot, "--cwd", neuf, "--racine", racine],
      { encoding: "utf8", env: { ...process.env, FORGE_UTILISATEUR_DIR: posteC } });
    oublierServie(posteC);
    const rallumee = servir(posteC);
    return r.status === 0 && r2.status === 0 && coupee.astuce === null && lireProgressionFichier(posteC).astuces_etat === "on" && rallumee.astuce?.id;
  });

  // D-296 (b), 16/12/2026. Le fait : du 24/11 au 15/12/2026, la même ligne « Boussole — niveau 5 · 97/100 · reste : un run de conseil » ouvre de 6 à 11
  // réponses par lot. La règle : la boussole ne s'injecte que si le score, le niveau ou le reste à faire diffère du dernier servi sur ce poste ; l'astuce
  // ne sort qu'avec elle (la notée vue sans être montrée serait perdue) ; la question du poste vierge n'est pas touchée ; verrou non obtenu : la boussole
  // sort, par prudence. Non jugé : un changement du seul « Ce projet : … » (le projet ouvert) ne compte pas, la décision nomme score, niveau et reste.
  const dossierServi = (nom) => { const d = join(base, `d296-${nom}`); mkdirSync(d, { recursive: true }); return d; };
  essai("D-296 (b) rouge — le même état servi une seconde fois : ni ligne ni astuce, l'astuce n'est pas consommée, l'état est dit inchangé", () => {
    const d = dossierServi("inchange");
    const s1 = servir(d), vues1 = (lireProgressionFichier(d).astuces_vues || []).length;
    const s2 = servir(d), vues2 = (lireProgressionFichier(d).astuces_vues || []).length;
    return s1.lignes.length >= 1 && Boolean(s1.astuce?.id) && vues1 === 1 && s2.lignes.length === 0 && s2.astuce === null && s2.inchangee === true && vues2 === vues1;
  });
  essai("D-296 (b) — le score change (un jalon de plus) : la boussole et une astuce sortent de nouveau", () => {
    const d = dossierServi("score");
    servir(d); noter(d, "J-05", "recette");
    const s = servir(d);
    return s.lignes.length >= 1 && Boolean(s.astuce?.id) && s.inchangee !== true;
  });
  essai("D-296 (b) — le niveau change, la note non (niveau annoncé) : la boussole sort de nouveau", () => {
    const d = dossierServi("niveau");
    const s0 = servir(d); annoncer(d, 5);
    const s = servir(d);
    return s0.etat.niveau !== 5 && s.etat.niveau === 5 && s.etat.note === s0.etat.note && s.lignes.length >= 1 && s.inchangee !== true;
  });
  essai("D-296 (b) — le reste change à score et niveau égaux : signature différente ; un reste identique : signature identique", () => {
    const sig = (m) => a("signatureBoussole", { niveau: 5, note: 90, manquants: m.map(J) });
    return a("memeBoussole", sig(["J-07", "J-23"]), sig(["J-07", "J-23"])) === true && a("memeBoussole", sig(["J-07", "J-23"]), sig(["J-07", "J-26"])) === false
      && a("memeBoussole", null, sig(["J-07"])) === false && a("memeBoussole", sig(["J-07"]), { ...sig(["J-07"]), note: 87 }) === false;
  });
  essai("D-296 (b) — la question du poste vierge n'est pas touchée : due, elle sort avec la boussole même quand le dernier servi est identique", () => {
    const d = dossierServi("vierge");
    const e0 = calculer({ pilot, cwd: vide, racine: vide, dir: d, ecrire: false });
    writeFileSync(join(d, "progression.json"), JSON.stringify({ schema: "progression-utilisateur/1", jalons: [], boussole_servie: { ...a("signatureBoussole", e0), le: "2026-12-16T08:00:00.000Z" } }), "utf8");
    const s = a("servirPremierTour", { pilot, cwd: vide, racine: vide, dir: d, aujourdhui: AUJ });
    return e0.vierge === true && s.question === QUESTION_POSTE_VIERGE && s.lignes.length >= 1;
  });
  essai("D-296 (b) — verrou non obtenu, dernier servi identique : la boussole sort quand même, avec le témoin « verrou occupé »", () => {
    const d = dossierServi("verrou");
    servir(d);
    writeFileSync(join(d, "progression.json.lock"), JSON.stringify({ pid: process.pid, jeton: "autre", depuis: new Date().toISOString() }), "utf8");
    const s = servir(d, { attenteMs: 60 });
    rmSync(join(d, "progression.json.lock"), { force: true });
    return s.lignes.length >= 1 && s.temoin === "verrou occupé" && s.astuce === null;
  });
  essai("D-296 (b) — le dernier servi reste de CE poste : absent du fichier synchronisé, et celui d'un autre poste ne fait pas taire celui-ci", () => {
    const dr = dossierServi("canal-drive"), d = dossierServi("canal"), d2 = dossierServi("canal-2");
    declarerCanal(d, dr); declarerCanal(d2, dr);
    servir(d);
    calculer({ pilot, cwd: neuf, racine, dir: d });
    const envoye = JSON.parse(readFileSync(join(dr, FICHIER_CANAL), "utf8"));
    const e = calculer({ pilot, cwd: neuf, racine, dir: d2, ecrire: false });
    writeFileSync(join(dr, FICHIER_CANAL), JSON.stringify({ ...envoye, boussole_servie: { ...a("signatureBoussole", e), le: "2026-12-16T08:00:00.000Z" } }), "utf8");
    const s = servir(d2);
    return !("boussole_servie" in envoye) && s.lignes.length >= 1 && s.inchangee !== true;
  });

  // Recette 10 : la mémoire des vues se lit, se fusionne et se tient sous écritures parallèles.
  essai("recette 10 — une progression sans astuces_vues se lit sans erreur", () => {
    const d = join(base, "poste-ancien"); mkdirSync(d, { recursive: true });
    writeFileSync(join(d, "progression.json"), JSON.stringify({ schema: "progression-utilisateur/1", jalons: [{ id: "J-01", le: "2026-11-01" }] }), "utf8");
    const s = servir(d);
    return s.lignes.length >= 1 && Boolean(s.astuce?.id);
  });
  essai("recette 10 — deux copies divergentes : union des vues par identifiant, la date la plus ancienne gardée, la coupure la plus récente", () => {
    const f2 = fusionner({ jalons: [], astuces_vues: [{ id: "A-T1", le: "2026-11-20" }, { id: "A-J23", le: "2026-11-25" }], astuces_etat: "off", astuces_etat_le: "2026-11-21T10:00:00Z" },
      { jalons: [], astuces_vues: [{ id: "A-T1", le: "2026-11-10" }, { id: "A-J26", le: "2026-11-28" }], astuces_etat: "on", astuces_etat_le: "2026-11-22T10:00:00Z" });
    const v = Object.fromEntries((f2.astuces_vues || []).map((x) => [x.id, x.le]));
    return Object.keys(v).length === 3 && v["A-T1"] === "2026-11-10" && v["A-J23"] === "2026-11-25" && v["A-J26"] === "2026-11-28" && f2.astuces_etat === "on";
  });
  // Deux processus réels servent en même temps sur le même dossier : départ synchronisé sur une heure commune.
  const servirEnParallele = (dir, n = 2) => new Promise((fin) => {
    const depart = Date.now() + 1500;
    const code = `import(${JSON.stringify(pathToFileURL(join(ICI_TEST, "boussole.mjs")).href)}).then((m) => { while (Date.now() < ${depart}); `
      + `const s = m.servirPremierTour({ pilot: ${JSON.stringify(pilot)}, cwd: ${JSON.stringify(neuf)}, racine: ${JSON.stringify(racine)}, dir: ${JSON.stringify(dir)}, aujourdhui: ${JSON.stringify(AUJ)} });`
      + ` console.log(JSON.stringify({ id: s.astuce ? s.astuce.id : null, temoin: s.temoin || null, lignes: s.lignes.length })); })`;
    const sorties = []; let restants = n;
    for (let i = 0; i < n; i++) {
      const c = spawn(process.execPath, ["-e", code], { env: { ...process.env } });
      let o = ""; c.stdout.on("data", (d) => { o += d; });
      c.on("close", () => { try { sorties.push(JSON.parse(o.trim())); } catch { sorties.push({ id: null, temoin: `sortie illisible : ${o.slice(0, 80)}` }); } if (--restants === 0) fin(sorties); });
    }
  });
  {
    const dP = join(base, "poste-parallele");
    const sorties = typeof B.servirPremierTour === "function" ? await servirEnParallele(dP) : [];
    const vues = (lireProgressionFichier(dP).astuces_vues || []).map((v) => v.id);
    const servies = sorties.map((s) => s.id).filter(Boolean);
    ok(sorties.length === 2 && servies.length >= 1 && new Set(servies).size === servies.length && servies.every((id) => vues.includes(id)),
      `recette 10 — deux sessions qui servent en parallèle : aucune astuce servie deux fois, les vues gardées (${JSON.stringify(sorties)} ; vues ${JSON.stringify(vues)})`);
    // D-296 (b), 16/12/2026 : deux premiers tours simultanés sur un même état, la boussole n'est servie qu'une fois (le dernier servi se relit sous le verrou).
    ok(sorties.length === 2 && sorties.filter((s) => s.lignes > 0).length === 1,
      `D-296 (b) rouge — deux sessions neuves simultanées sur un même état : la boussole n'est servie qu'une fois (${JSON.stringify(sorties)})`);
  }

  // Recette 15 : le verrou exclusif de la progression.
  {
    const dV = join(base, "poste-verrou"); mkdirSync(dV, { recursive: true });
    const tenir = (dir, ms) => new Promise((pret) => {
      const code = `import(${JSON.stringify(pathToFileURL(join(ICI_TEST, "boussole.mjs")).href)}).then((m) => { const v = m.prendreVerrou(${JSON.stringify(dir)}); `
        + `console.log(v.tenu ? "tenu" : "refus"); setTimeout(() => { v.liberer && v.liberer(); process.exit(0); }, ${ms}); })`;
      const c = spawn(process.execPath, ["-e", code], { env: { ...process.env } });
      let o = ""; c.stdout.on("data", (d) => { o += d; if (/tenu|refus/.test(o)) pret({ c, o }); });
      c.on("close", () => pret({ c, o }));
    });
    let tenu = null;
    if (typeof B.prendreVerrou === "function") tenu = await tenir(dV, 4000);
    const t0 = Date.now();
    let s = null; try { s = servir(dV); } catch (e) { s = { erreur: e.message }; }
    const duree = Date.now() - t0;
    ok(Boolean(tenu && /tenu/.test(tenu.o) && s?.lignes?.length && s.astuce === null && s.temoin === "verrou occupé" && duree < 2500),
      `recette 15 — écrivain vivant qui tient le verrou : le second attend 1 s au plus, rend la boussole sans astuce et le témoin « verrou occupé » (${duree} ms, ${JSON.stringify(s && { astuce: s.astuce, temoin: s.temoin, erreur: s.erreur })})`);
    if (tenu?.c) { try { tenu.c.kill(); } catch { /* déjà fini */ } }
    // Verrou d'un processus mort : repris.
    const mort = spawnSync(process.execPath, ["-e", ""]).pid;
    const dM = join(base, "poste-verrou-mort"); mkdirSync(dM, { recursive: true });
    writeFileSync(join(dM, "progression.json.lock"), JSON.stringify({ pid: mort, jeton: "orphelin", depuis: "2026-11-30T00:00:00Z" }), "utf8");
    essai(`recette 15 — verrou d'un processus mort (pid ${mort}) : repris, puis libéré`, () => {
      const v = a("prendreVerrou", dM);
      const r = v.tenu && v.repris === true;
      v.liberer?.();
      return r && !existsSync(join(dM, "progression.json.lock"));
    });
    // Deux reprises concurrentes du même verrou orphelin : un seul repreneur.
    const dR = join(base, "poste-verrou-reprises"); mkdirSync(dR, { recursive: true });
    writeFileSync(join(dR, "progression.json.lock"), JSON.stringify({ pid: mort, jeton: "orphelin", depuis: "2026-11-30T00:00:00Z" }), "utf8");
    const reprises = typeof B.prendreVerrou === "function" ? await new Promise((fin) => {
      const depart = Date.now() + 1500;
      const code = `import(${JSON.stringify(pathToFileURL(join(ICI_TEST, "boussole.mjs")).href)}).then((m) => { while (Date.now() < ${depart}); const v = m.prendreVerrou(${JSON.stringify(dR)}); `
        + `console.log(JSON.stringify({ tenu: v.tenu, repris: Boolean(v.repris) })); setTimeout(() => { v.liberer && v.liberer(); process.exit(0); }, 150); })`;
      const out = []; let n = 2;
      for (let i = 0; i < 2; i++) {
        const c = spawn(process.execPath, ["-e", code], { env: { ...process.env } });
        let o = ""; c.stdout.on("data", (d) => { o += d; });
        c.on("close", () => { try { out.push(JSON.parse(o.trim())); } catch { out.push({ illisible: o.slice(0, 80) }); } if (--n === 0) fin(out); });
      }
    }) : [];
    ok(reprises.length === 2 && reprises.every((x) => x.tenu) && reprises.filter((x) => x.repris).length === 1,
      `recette 15 — deux reprises concurrentes du même verrou orphelin : les deux finissent par le tenir, un seul l'a repris (${JSON.stringify(reprises)})`);
  }

  // Le catalogue réel du pilot, jugé par son oracle : la donnée que le hook sert passe la recette.
  {
    const oracle = join(ICI_TEST, "..", "oracles", "oracle-astuces.mjs");
    // Jugé contre les skills INSTALLÉS du poste, comme le hook les sert : la variable de recette posée plus haut ne s'applique pas ici.
    const envPoste = { ...process.env }; delete envPoste.FORGE_SKILLS_INSTALLES;
    const r = existsSync(oracle) ? spawnSync(process.execPath, [oracle, join(ICI_TEST, "..", "catalogues", "astuces.jsonl")], { encoding: "utf8", env: envPoste }) : { status: null, stdout: "oracle absent" };
    ok(r.status === 0, `catalogue réel catalogues/astuces.jsonl jugé par oracles/oracle-astuces.mjs : exit ${r.status} (${String(r.stdout).trim().split("\n").pop()})`);
  }
  delete process.env.FORGE_SKILLS_INSTALLES;
}

// Aucune écriture sous recette
process.env.FORGE_SANS_OBSERVATION = "1";
const posteMuet = join(base, "poste-muet");
calculer({ pilot, cwd: neuf, racine, dir: posteMuet });
ok(!existsSync(join(posteMuet, "progression.json")), "FORGE_SANS_OBSERVATION=1 : rien n'est écrit");
delete process.env.FORGE_SANS_OBSERVATION;

rmSync(base, { recursive: true, force: true });
console.log(`\nboussole : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
