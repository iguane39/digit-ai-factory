#!/usr/bin/env node
/**
 * lib-decisions.test.mjs — recette des décisions posées sans réponse (S93, TF-2214) et de leurs sorties (TF-2415, 14/11/2026).
 *
 * Le fait : le 10/11/2026, D-12 (retirée au seq 58) et D-178 (retirée au seq 231) étaient rappelées au porteur comme ouvertes, 5 décisions sur 8
 * pendant 2 tours : la seule sortie que `decisionsSansReponse` connaissait était une `reponse_humain` qui nomme la décision.
 * Rouge (sur le code d'avant) : une entrée `decision_retiree` ne sort pas la décision qu'elle retire (champ `decision`, liste `decisions_retirees`).
 * Vert : une décision retirée n'est plus rappelée ; le rattachement « D-N remplacée par D-M » (`reponse_humain` de D-M avec `remplace: "D-N"`) sort D-N ;
 * une décision sans réponse reste rappelée ; une retraite ne sort QUE la décision qu'elle nomme ; une retraite antérieure à la décision ne la sort pas ;
 * une décision hors de la fenêtre de 14 jours n'est pas rappelée. Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { decisionsSansReponse, decisionsRetirees, DECISION_RETIREE, decisionsPiloteSansReponse, consignerReponse, lettresDeReponse, reponsesDuRegistre, lireRegistrePilot, numerosDuLedger, numerosDeLOrigine,
  controlerReversible, lireDelai, reversibleDe, jugerApplication, appliquerAuPilot, decisionsDuRegistrePilot, APPLICATION_PAR_DELAI, numerosRepondus, PILOT, retirerAuPilot,
  dossierGitCommun, BORNE_GIT_COMMUN_MS } from "./lib-decisions.mjs";

const casse = [];
let n = 0;
const veut = (cond, quoi) => { n++; if (!cond) casse.push(quoi); };

const MAINTENANT = Date.parse("2026-11-10T12:00:00Z");
const T = mkdtempSync(join(tmpdir(), "lib-decisions-"));
let k = 0;
/** Un produit jetable dont le ledger porte les entrées données ; rend les numéros des décisions rappelées. */
const ouvertes = (entrees, fenetreJours) => {
  const dossier = join(T, `produit-${++k}`);
  mkdirSync(join(dossier, "forge"), { recursive: true });
  writeFileSync(join(dossier, "forge", "ledger.jsonl"), entrees.map((e, i) => JSON.stringify({ seq: i + 1, ts: `2026-11-09T0${i}:00:00Z`, ...e })).join("\n") + "\n", "utf8");
  return decisionsSansReponse(dossier, { maintenant: MAINTENANT, ...(fenetreJours ? { fenetreJours } : {}) }).map((d) => d.n).join(",");
};
const pose = (decisions) => ({ type: "question_humain", decisions_posees: decisions });

// ── A. Le cas fondateur : une décision retirée n'est plus rappelée ───────────────────────────────
veut(ouvertes([pose({ "D-12": "Faut-il garder le lot de la semaine passée ?" })]) === "D-12", "A1 vert : une décision posée sans aucune sortie reste rappelée (le rappel S93 de base)");
veut(ouvertes([pose({ "D-12": "Faut-il garder le lot de la semaine passée ?" }), { type: DECISION_RETIREE, decision: "D-12" }]) === "",
  "A2 rouge : une entrée decision_retiree qui nomme D-12 ne la sort pas — D-12 reste rappelée comme ouverte (le cas du 10/11)");
veut(ouvertes([pose({ "D-12": "Faut-il garder le lot de la semaine passée ?" }), { type: "decision_retiree", decisions_retirees: ["D-12"] }]) === "",
  "A3 rouge : la liste decisions_retirees ne sort pas la décision");
veut(ouvertes([pose({ "D-12": "Question de la décision douze ?", "D-13": "Question de la décision treize ?" }), { type: DECISION_RETIREE, decision: "D-12" }]) === "D-13",
  "A4 vert : une retraite ne sort que la décision qu'elle nomme — D-13 reste rappelée");
veut(ouvertes([{ type: DECISION_RETIREE, decision: "D-12" }, pose({ "D-12": "Faut-il garder le lot de la semaine passée ?" })]) === "D-12",
  "A5 vert : une retraite ANTÉRIEURE à la pose ne sort pas la décision posée ensuite");
veut(ouvertes([pose({ "D-12": "Faut-il garder le lot de la semaine passée ?" }), { type: "note", decision: "D-12" }]) === "D-12",
  "A6 vert : une entrée d'un autre type qui nomme D-12 n'est pas une retraite");
veut(ouvertes([pose({ "D-178": "Faut-il armer la garde de publication ?" }), { type: DECISION_RETIREE, decision: "D-12", cause: "voir D-178" }]) === "D-178",
  "A7 vert : une retraite qui CITE D-178 dans sa cause ne sort pas D-178 (seul le champ qui nomme la décision retirée compte)");

// ── B. Le rattachement « D-N remplacée par D-M » ─────────────────────────────────────────────────
veut(ouvertes([pose({ "D-16": "Quel indice pour le lot de retours ?" }), { type: "reponse_humain", decision: "D-18", remplace: "D-16" }]) === "",
  "B1 vert : une reponse_humain de D-18 qui remplace D-16 ne sort pas D-16 — le rattachement existait déjà par le champ remplace (réponse donnée sous un autre numéro)");
veut(ouvertes([pose({ "D-16": "Quel indice pour le lot de retours ?" }), { type: "reponse_humain", decision: "D-18" }]) === "D-16",
  "B2 vert : une réponse à D-18 sans rattachement ne sort pas D-16");
veut(ouvertes([pose({ "D-16": "Quel indice pour le lot de retours ?" }), { type: DECISION_RETIREE, decision: "D-16", remplacee_par: "D-18" }]) === "",
  "B3 rouge : une retraite « D-16 remplacée par D-18 » ne sort pas D-16");

// ── C. Les bornes qui restent ────────────────────────────────────────────────────────────────────
veut(ouvertes([pose({ "D-12": "Faut-il garder le lot de la semaine passée ?" })], 0.01) === "", "C1 vert : une décision hors de la fenêtre n'est pas rappelée");
veut(decisionsRetirees({ decision: "D-12", decisions: ["D-13", "d 14"], decisions_retirees: "D-15" }).join(",") === "D-12,D-13,D-14,D-15", "C2 : decisionsRetirees ne lit pas les trois champs, chaîne ou liste");
veut(decisionsRetirees({ decision: "la décision du 12 octobre" }).length === 0, "C3 vert : un texte qui n'est pas un numéro de décision est lu comme tel");

// ── D. Le registre du PILOT porte la réponse humaine (TF-2214, 16/11/2026) ──────────────────────
// Le cas fondateur : D-48 posée le 03/11, sans réponse ni rappel. Au pilot, `decisions\REGISTRE.jsonl` ne portait que des lignes `registre` et `decision` :
// rien ne disait qu'une décision attendait. `hook-lexique` consigne la lettre ; `decisionsPiloteSansReponse` rappelle ce qui n'a pas de réponse.
const MAINT_PILOT = Date.parse("2026-11-20T12:00:00Z");
const registre = (...decisions) => {
  const f = join(T, `registre-${++k}.jsonl`);
  writeFileSync(f, [{ type: "registre", version: 1 }, ...decisions.map(([n, ts, question]) => ({ type: "decision", n, question: question || `Question de la décision ${n} ?`, date: ts.slice(0, 10), ts, origine: "reservation" }))].map((e) => JSON.stringify(e)).join("\n") + "\n", "utf8");
  return f;
};
const sansReponse = (f, options = {}) => decisionsPiloteSansReponse({ fichier: f, maintenant: MAINT_PILOT, ...options }).map((d) => d.n).join(",");
veut(lettresDeReponse("223a", 223).join() === "a" && lettresDeReponse("D-76 (c)", 76).join() === "c" && lettresDeReponse("68a + b", 68).join() === "a,b" && lettresDeReponse("219e, 220a", 220).join() === "a",
  "D1 vert : les lettres se lisent pour le seul numéro demandé (« 223a », « D-76 (c) », « 68a + b », « 219e, 220a »)");
veut(lettresDeReponse("oui, fais-le", 48).length === 0 && lettresDeReponse("il y a 3 jours", 3).length === 0 && lettresDeReponse("48a " + "x".repeat(300), 48).length === 0 && lettresDeReponse("A1 & A2", 1).length === 0,
  "D2 rouge : un message sans lettre, une date, un sélecteur d'action ou un long texte ne donne aucune lettre");
{
  const f = registre([47, "2026-11-10T09:00:00Z"], [48, "2026-11-18T09:00:00Z"], [49, "2026-11-19T09:00:00Z"], [51, "2026-11-02T09:00:00Z"], [51, "2026-11-19T10:00:00Z", "Question de la décision 51, reformulée ?"]);
  veut(sansReponse(f) === "D-48,D-49", `D3 rouge : D-48 et D-49, réservées sans réponse, doivent être rappelées ; D-47 (avant l'écrivain) et D-51 (réservée hors fenêtre, puis reformulée) non — lu « ${sansReponse(f)} »`);
  veut(sansReponse(f, { jusqua: Date.parse("2026-11-18T23:59:59Z") }) === "D-48", `D3 bis : une synthèse du 18/11 ne rappelle pas D-49, posée après elle ; lu « ${sansReponse(f, { jusqua: Date.parse("2026-11-18T23:59:59Z") })} »`);
  veut(sansReponse(f, { depuis: "2026-11-01T00:00:00Z" }) === "D-47,D-48,D-49", "D4 vert : sans la borne de l'écrivain, D-47 (réservée il y a 10 jours) est rappelée ; D-51 reste hors fenêtre malgré sa reformulation");
  const brut = readFileSync(f, "utf8");
  const r = consignerReponse({ n: 48, lettres: ["B"], fichier: f });
  veut(r.consignee === true && sansReponse(f) === "D-49", `D5 vert : la réponse à D-48 sort D-48 du rappel, D-49 reste ; lu « ${sansReponse(f)} »`);
  const ajout = readFileSync(f, "utf8").slice(brut.length).trim();
  const e5 = ajout ? JSON.parse(ajout) : {};
  veut(ajout.split("\n").length === 1 && e5.type === "reponse" && e5.n === 48 && e5.lettres?.join() === "b" && /^\d{4}-\d{2}-\d{2}$/.test(e5.date) && !("texte" in e5) && !("message" in e5) && !("question" in e5),
    `D6 : l'entrée ne porte que le numéro, les lettres, la date et la session, jamais un texte du message : ${ajout}`);
  veut(consignerReponse({ n: 48, lettres: ["c"], fichier: f }).consignee === false && readFileSync(f, "utf8").split("\n").filter((l) => /"type":"reponse"/.test(l)).length === 1, "D7 rouge : une seconde réponse à D-48 n'ajoute rien (une entrée par décision)");
  veut(consignerReponse({ n: 99, lettres: ["a"], fichier: f }).consignee === false && consignerReponse({ n: 49, lettres: [], fichier: f }).consignee === false && consignerReponse({ n: 49, lettres: ["1"], fichier: f }).consignee === false,
    "D8 rouge : un numéro absent du registre, une réponse sans lettre ou une lettre qui n'en est pas une ne s'écrivent pas");
  veut(consignerReponse({ n: 48, lettres: ["a"], fichier: join(T, "nulle-part.jsonl") }).consignee === false && !existsSync(join(T, "nulle-part.jsonl")), "D9 rouge : sans registre, rien n'est créé");
  veut(reponsesDuRegistre(f).length === 1 && lireRegistrePilot(f).entrees.length === 5, "D10 : la ligne `reponse` n'est pas une décision — lireRegistrePilot l'ignore, le prochain numéro réservé ne bouge pas");
}

// ── E. TF-2914 (28/11/2026) : les numéros de décision à 4 chiffres ─────────────────────────────────
// Le fait : un produit a réservé D-1000, la réservation a rendu FAIL « D-1000 n'apparaît pas au ledger », et le maximum lu restait 999.
{
  const dossier = join(T, "produit-quatre-chiffres");
  mkdirSync(join(dossier, "forge"), { recursive: true });
  const ecrire = (entrees) => writeFileSync(join(dossier, "forge", "ledger.jsonl"), entrees.map((e, i) => JSON.stringify({ seq: i + 1, ...e })).join("\n") + "\n", "utf8");
  ecrire([pose({ "D-999": "Question neuf cent quatre-vingt-dix-neuf ?" }), pose({ "D-1000": "Question mille ?" })]);
  const lu = numerosDuLedger(dossier);
  veut(lu.max === 1000 && lu.numeros.has("1000") && lu.numeros.has("999") && !lu.numeros.has("100"), `E1 rouge : un ledger qui porte D-1000 rend 1000 pour maximum, sans lire « D-100 » ; lu max ${lu.max}, numéros ${[...lu.numeros].join(",")}`);
  ecrire([{ type: "note", texte: "corrigé par le runner : commit d1780bd, couleur #D97706, banc qualif-d17241 (recette), J-d57535b7" }, pose({ "D-12": "Question douze ?" })]);
  const faux = numerosDuLedger(dossier);
  veut(faux.max === 12 && faux.numeros.size === 1, `E2 rouge : une empreinte de commit, une couleur ou un identifiant ne donnent aucun numéro (le motif \\d{1,5} en inventait dans 9 ledgers du poste sur 83) ; lu ${[...faux.numeros].join(",")}`);
  ecrire([pose({ "D-12": "Question douze ?" }), { type: "note", texte: "voir d 12 et D 7" }]);
  veut(numerosDuLedger(dossier).numeros.size === 2, "E3 vert : les formes courtes d'avant (« d 12 », « D 7 ») restent lues");
}

// ── F. TF-2953 (01/12/2026) : le `git fetch` de l'origine ne doit ouvrir aucune fenêtre d'identifiants ──────────────────────────────
// Le fait : le 30/11/2026, `numerosDeLOrigine` posait GIT_TERMINAL_PROMPT=0 sans GCM_INTERACTIVE=never ; le gestionnaire d'identifiants de Git pour Windows
// a ouvert sa propre fenêtre (« User canceled authentication »), puis le fetch a fini en ETIMEDOUT. Le banc : un dépôt dont l'origine est un transport `ext::`
// qui écrit l'environnement que git lui donne, puis échoue ; il prouve ce que le fetch reçoit, sans réseau ni fenêtre.
{
  const banc = join(T, "env-du-fetch");
  mkdirSync(banc, { recursive: true });
  const trace = join(banc, "trace.json").replace(/\\/g, "/");
  const sonde = join(banc, "sonde.mjs").replace(/\\/g, "/");
  writeFileSync(sonde, `import { writeFileSync } from "node:fs";\nwriteFileSync(${JSON.stringify(trace)}, JSON.stringify({ gcm: process.env.GCM_INTERACTIVE ?? null, terminal: process.env.GIT_TERMINAL_PROMPT ?? null }));\nprocess.exit(1);\n`, "utf8");
  const depot = join(banc, "produit");
  mkdirSync(depot, { recursive: true });
  const g = (...a) => spawnSync("git", a, { cwd: depot, encoding: "utf8" });
  g("init", "-q", "-b", "main"); g("config", "user.email", "t@example.org"); g("config", "user.name", "T"); g("config", "commit.gpgsign", "false");
  writeFileSync(join(depot, "a.txt"), "x\n", "utf8"); g("add", "-A"); g("commit", "-q", "-m", "v0");
  g("config", "protocol.ext.allow", "always");
  g("remote", "add", "origin", `ext::node ${sonde}`);
  g("update-ref", "refs/remotes/origin/main", "HEAD"); g("config", "branch.main.remote", "origin"); g("config", "branch.main.merge", "refs/heads/main");
  const o = numerosDeLOrigine(depot, { fetch: true, delaiMs: 30_000 });
  const vu = existsSync(trace) ? JSON.parse(readFileSync(trace, "utf8")) : null;
  veut(vu !== null, `F0 banc : le fetch n'a pas atteint la sonde (le transport ext:: n'a pas été lancé) ; fetch dit « ${o.fetch} »`);
  veut(vu?.terminal === "0", `F1 : le fetch de l'origine reçoit GIT_TERMINAL_PROMPT=0 (lu « ${vu?.terminal} »)`);
  veut(vu?.gcm === "never", `F2 rouge : le fetch de l'origine reçoit GCM_INTERACTIVE=never — sans lui le gestionnaire d'identifiants ouvre sa fenêtre (lu « ${vu?.gcm} »)`);
}

// ── G. R-68 (D-270 (a) du 06/12/2026, TF-2998) : la recommandation d'une décision réversible s'applique d'elle-même après son délai ─────────
// Rouge sur le code d'avant : aucune déclaration n'existait, et une application consignée ne sortait aucune décision de la liste des décisions sans réponse.
{
  const RA = "remettre l'option (b) par un second commit qui annule le premier";
  const ok = controlerReversible({ delai: "4h", recommandation: "a", retourArriere: RA, motifs: "doctrine" });
  veut(ok.ok && ok.reversible.delai_min === 240 && ok.reversible.recommandation === "a" && ok.reversible.motifs.join() === "doctrine", `G1 vert : une déclaration complète est acceptée (${JSON.stringify(ok)})`);
  veut(lireDelai("90min") === 90 && lireDelai("4 h") === 240 && lireDelai("1j") === 1440 && lireDelai("240") === 240 && Number.isNaN(lireDelai("bientôt")), "G2 : les délais 90min, 4 h, 1j, 240 se lisent en minutes, « bientôt » est illisible");
  veut(!controlerReversible({ delai: "10min", recommandation: "a", retourArriere: RA, motifs: "doctrine" }).ok, "G3 rouge : un délai de 10 min (sous le plancher de 30) est refusé");
  for (const m of ["depense", "publication", "irreversible", "produit", "doctrine, depense"])
    veut(!controlerReversible({ delai: "4h", recommandation: "a", retourArriere: RA, motifs: m }).ok, `G4 rouge : le motif « ${m} » exclut toute application d'office`);
  veut(!controlerReversible({ delai: "4h", recommandation: "a", retourArriere: "Impossible : la base est purgée", motifs: "doctrine" }).ok, "G5 rouge : un retour arrière « Impossible » n'est pas une décision réversible");
  veut(!controlerReversible({ delai: "4h", recommandation: "a", retourArriere: RA }).ok && !controlerReversible({ delai: "4h", recommandation: "a", retourArriere: RA, motifs: "confort" }).ok,
    "G6 rouge : des motifs absents ou hors de R-58 sont refusés");
  veut(!controlerReversible({ delai: "4h", recommandation: "ab", retourArriere: RA, motifs: "arbitrage" }).ok && controlerReversible({ delai: "4h", recommandation: "(c)", retourArriere: RA, motifs: "arbitrage" }).ok,
    "G7 : la recommandation est une lettre, « (c) » se lit c, « ab » est refusée");
  veut(jugerApplication({ declaration: ok.reversible, poseeTs: "2026-12-06T08:00:00Z", applicationTs: "2026-12-06T13:00:00Z", option: "a", reponseAvant: true }).valide === false,
    "G8 rouge : une application qui suit une réponse du porteur ne vaut rien, sa réponse prime");

  // Ledger d'un produit (l'entrée i est datée 2026-11-09T0i:00:00Z ; maintenant 2026-11-10T12:00:00Z).
  const decl = (delai_min, motifs = ["doctrine"]) => ({ "D-20": { delai_min, recommandation: "a", retour_arriere: RA, motifs } });
  const poseR = (delai_min, motifs) => ({ type: "question_humain", decisions_posees: { "D-20": "Garde-t-on la règle de nommage proposée ?" }, reversibles: decl(delai_min, motifs) });
  const app = (option, decision = "D-20") => ({ type: "constat", objet: APPLICATION_PAR_DELAI, decision, option });
  veut(ouvertes([poseR(30), app("a")]) === "", "G9 rouge : une application valide (déclarée réversible, 30 min échues, option déclarée) ne sort pas D-20 de la liste des décisions sans réponse");
  veut(ouvertes([poseR(30), app("b")]) === "D-20", "G10 rouge : une application d'une autre option que la recommandation déclarée sort D-20");
  veut(ouvertes([pose({ "D-20": "Garde-t-on la règle de nommage proposée ?" }), app("a")]) === "D-20", "G11 rouge : une application d'une décision non déclarée réversible la sort");
  veut(ouvertes([poseR(120), app("a")]) === "D-20", "G12 rouge : une application écrite 60 min après la pose, pour un délai de 120 min, la sort");
  veut(ouvertes([poseR(30, ["publication"]), app("a")]) === "D-20", "G13 rouge : une déclaration écrite à la main avec le motif publication est relue et ne vaut rien");
  veut(ouvertes([poseR(30), app("a", "D-21")]) === "D-20", "G14 : l'application d'une autre décision ne sort pas D-20");
  veut(ouvertes([app("a"), poseR(30)]) === "D-20", "G15 : une application antérieure à la pose ne sort pas la décision");
  {
    const dossier = join(T, "produit-repondus");
    mkdirSync(join(dossier, "forge"), { recursive: true });
    writeFileSync(join(dossier, "forge", "ledger.jsonl"), [poseR(30), app("a")].map((e, i) => JSON.stringify({ seq: i + 1, ts: `2026-11-09T0${i}:00:00Z`, ...e })).join("\n") + "\n", "utf8");
    veut(numerosRepondus(dossier).has("20"), "G16 rouge : numerosRepondus ne compte pas une décision appliquée par délai (le contrôle RÉAFFICHAGE la réclamerait)");
    writeFileSync(join(dossier, "forge", "ledger.jsonl"), [poseR(30), app("b")].map((e, i) => JSON.stringify({ seq: i + 1, ts: `2026-11-09T0${i}:00:00Z`, ...e })).join("\n") + "\n", "utf8");
    veut(!numerosRepondus(dossier).has("20"), "G17 : une application hors règle ne compte pas comme répondue");
  }

  // Registre du pilot (fenêtre : depuis le 16/11/2026, 14 jours ; maintenant 2026-12-06T12:00:00Z).
  const reg = join(T, "registre-r68.jsonl");
  const t0 = "2026-12-06T08:00:00.000Z", M = Date.parse("2026-12-06T12:00:00Z");
  const D = (n, extra = {}) => JSON.stringify({ type: "decision", n, question: `Question numéro ${n} posée au porteur ?`, date: "2026-12-06", ts: t0, origine: "reservation", ...extra });
  const rev = { reversible: { delai_min: 60, recommandation: "a", retour_arriere: RA, motifs: ["arbitrage"] } };
  writeFileSync(reg, [D(30, rev), D(31), D(32, rev), JSON.stringify({ type: "reponse", n: 32, lettres: ["b"], date: "2026-12-06", ts: "2026-12-06T08:20:00.000Z", origine: "hook-lexique" })].join("\n") + "\n", "utf8");
  const ouvP = () => decisionsPiloteSansReponse({ fichier: reg, maintenant: M }).map((d) => d.n).join(",");
  veut(ouvP() === "D-30,D-31", `G18 vert : D-30 et D-31 sans réponse sont rappelées, D-32 répondue ne l'est pas (lu « ${ouvP()} »)`);
  const avant = appliquerAuPilot({ n: "D-30", fichier: reg, maintenant: Date.parse(t0) + 30 * 60000 });
  veut(!avant.appliquee && /non échu/.test(avant.motif) && !readFileSync(reg, "utf8").includes(APPLICATION_PAR_DELAI), `G19 rouge : une application avant l'échéance est inscrite (${JSON.stringify(avant)})`);
  const r31 = appliquerAuPilot({ n: 31, fichier: reg, maintenant: M });
  veut(!r31.appliquee && /non déclarée|pas été déclarée/.test(r31.motif), `G20 rouge : une décision non déclarée réversible est appliquée d'office (${JSON.stringify(r31)})`);
  const r32 = appliquerAuPilot({ n: 32, fichier: reg, maintenant: M });
  veut(!r32.appliquee && /prime/.test(r32.motif), `G21 rouge : une décision déjà répondue est appliquée par délai (${JSON.stringify(r32)})`);
  const r30 = appliquerAuPilot({ n: "D-30", fichier: reg, maintenant: M });
  veut(r30.appliquee && r30.option === "a" && r30.retour_arriere === RA, `G22 vert : D-30, délai de 60 min échu, reçoit son application (${JSON.stringify(r30)})`);
  veut(ouvP() === "D-31", `G23 rouge : D-30 appliquée reste rappelée comme sans réponse (lu « ${ouvP()} »)`);
  veut(!appliquerAuPilot({ n: 30, fichier: reg, maintenant: M }).appliquee, "G24 rouge : une seconde application de D-30 est inscrite");
  veut(numerosRepondus(PILOT, { registre: reg }).has("30") && !numerosRepondus(PILOT, { registre: reg }).has("31"), "G25 rouge : au pilot, numerosRepondus ne compte pas D-30 appliquée, ou compte D-31");
  writeFileSync(reg, readFileSync(reg, "utf8") + JSON.stringify({ type: APPLICATION_PAR_DELAI, n: 31, option: "a", ts: "2026-12-06T11:00:00.000Z" }) + "\n", "utf8");
  const d31 = decisionsDuRegistrePilot(reg).get(31);
  veut(ouvP() === "D-31" && d31 && !d31.application_valide && /non déclarée/.test(d31.raison_invalide || ""), `G26 rouge : une application écrite à la main pour D-31, non déclarée, la sort de la liste (${JSON.stringify(d31)})`);
  veut(reversibleDe({ reversible: rev.reversible }, "D-30")?.delai_min === 60 && reversibleDe({ reversibles: { "D-9": rev.reversible } }, "D-9")?.recommandation === "a" && reversibleDe({}, "D-9") === null,
    "G27 : la déclaration se lit sur l'entrée du registre (reversible) comme sur celle du ledger (reversibles, par numéro)");

  // TF-3207 (14/12/2026) : une décision réservée par erreur se retire du registre du pilot, motif exigé ; une décision répondue ne se retire pas.
  veut(!retirerAuPilot({ n: 31, fichier: reg, maintenant: M }).retiree, "G28 rouge : un retrait sans motif est inscrit");
  veut(!retirerAuPilot({ n: 32, motif: "réservée par erreur depuis une autre session", fichier: reg, maintenant: M }).retiree, "G29 rouge : une décision répondue est retirée");
  veut(!retirerAuPilot({ n: 99, motif: "réservée par erreur depuis une autre session", fichier: reg, maintenant: M }).retiree, "G30 rouge : une décision absente du registre est retirée");
  const r31r = retirerAuPilot({ n: "D-31", motif: "réservée par erreur depuis une autre session", fichier: reg, maintenant: M });
  veut(r31r.retiree && ouvP() === "", `G31 vert : D-31 retirée n'est plus rappelée (${JSON.stringify(r31r)}, lu « ${ouvP()} »)`);
  veut(!retirerAuPilot({ n: 31, motif: "réservée par erreur depuis une autre session", fichier: reg, maintenant: M }).retiree, "G32 rouge : un second retrait de D-31 est inscrit");
}

// ── H. TF-3126 (07/12/2026) : le journal hors run compte comme le ledger du run ─────────────────────
// D-1 et D-2, répondues au hors-run (seq 11 et 12), ont été jugées ouvertes par RÉAFFICHAGE au préjugement.
{
  const produitHR = (ledger, horsRun) => {
    const dossier = join(T, `produit-hr-${++k}`);
    mkdirSync(join(dossier, "forge"), { recursive: true });
    if (ledger) writeFileSync(join(dossier, "forge", "ledger.jsonl"), ledger.map((e) => JSON.stringify(e)).join("\n") + "\n", "utf8");
    if (horsRun) writeFileSync(join(dossier, "forge", "hors-run.jsonl"), horsRun.map((e) => JSON.stringify(e)).join("\n") + "\n", "utf8");
    return dossier;
  };
  const Q = (ts, d = "D-1") => ({ seq: 1, ts, type: "question_humain", decisions_posees: { [d]: "Garde-t-on la règle de nommage proposée ?" } });
  const R = (ts, d = "D-1", seq = 11) => ({ seq, ts, type: "reponse_humain", decision: d, hors_run: true });
  const ouv = (dossier) => decisionsSansReponse(dossier, { maintenant: MAINTENANT }).map((d) => d.n).join(",");
  const rep = (dossier) => [...numerosRepondus(dossier)].join(",");
  // Rouge avant la correction : la réponse écrite au hors-run, postérieure à la question du ledger, sort la décision.
  const a = produitHR([Q("2026-11-09T01:00:00Z")], [R("2026-11-09T05:00:00Z")]);
  veut(ouv(a) === "", `H1 rouge : une réponse du hors-run, postérieure à la question du ledger, ne sort pas D-1 de decisionsSansReponse (lu « ${ouv(a)} »)`);
  veut(rep(a) === "1", `H2 rouge : numerosRepondus ne lit pas le hors-run — D-1 répondue y est jugée ouverte (lu « ${rep(a)} »)`);
  // Vert : une réponse hors-run ANTÉRIEURE à la question (décision reposée ensuite) laisse D-1 ouverte.
  const b = produitHR([Q("2026-11-09T06:00:00Z")], [R("2026-11-09T02:00:00Z")]);
  veut(ouv(b) === "D-1" && rep(b) === "", `H3 vert : une réponse hors-run antérieure à la question n'est pas une réponse (ouv « ${ouv(b)} », rep « ${rep(b)} »)`);
  // Vert : une question posée au hors-run puis répondue au hors-run, sans ledger du run (cas du 07/12 : aucun run ouvert).
  const c = produitHR(null, [Q("2026-11-09T01:00:00Z", "D-2"), R("2026-11-09T05:00:00Z", "D-2", 12)]);
  veut(ouv(c) === "" && rep(c) === "2", `H4 rouge : un dossier sans ledger du run mais avec hors-run n'est pas lu (ouv « ${ouv(c)} », rep « ${rep(c)} »)`);
  // Vert : question au hors-run seule, sans réponse, reste rappelée ; l'autre décision n'est pas sortie par la réponse de D-2.
  const d = produitHR([Q("2026-11-09T01:00:00Z", "D-1")], [Q("2026-11-09T02:00:00Z", "D-2"), R("2026-11-09T05:00:00Z", "D-2", 12)]);
  veut(ouv(d) === "D-1" && rep(d) === "2", `H5 vert : la réponse hors-run de D-2 ne sort pas D-1 (ouv « ${ouv(d)} », rep « ${rep(d)} »)`);
  // Vert : sans hors-run, le ledger seul se lit comme avant ; sans aucun des deux, rien.
  const e = produitHR([Q("2026-11-09T01:00:00Z")], null);
  veut(ouv(e) === "D-1" && rep(e) === "", `H6 vert : sans hors-run, la décision du ledger reste ouverte (ouv « ${ouv(e)} », rep « ${rep(e)} »)`);
  const vide = join(T, `produit-hr-${++k}`);
  mkdirSync(vide, { recursive: true });
  veut(ouv(vide) === "" && rep(vide) === "", "H7 vert : un dossier sans ledger ni hors-run ne rend rien");
  // Vert : une question reposée au ledger APRÈS une réponse hors-run n'est pas répondue (même règle de postériorité ; decisionsSansReponse ne juge, comme avant, que la première pose).
  const f = produitHR([Q("2026-11-09T07:00:00Z")], [Q("2026-11-09T01:00:00Z"), R("2026-11-09T03:00:00Z")]);
  veut(rep(f) === "", `H8 vert : D-1 reposée au ledger après sa réponse hors-run n'est pas répondue pour numerosRepondus (rep « ${rep(f)} »)`);
}

// ── I. TF-3151 (07/12/2026) : chaque appel git de l'étape « origine » est borné, l'étape l'est aussi, et le repli sur le ledger local se dit ─────────
// Le fait : un `--prochain` a dépassé 120 s, la réservation suivante a rendu +359,7 s (cause non établie). Banc : un exécuteur git SIMULÉ à horloge simulée (aucun réseau, aucun délai réel) ;
// `cout` donne la durée simulée de chaque appel, un appel qui dépasse sa borne rend ETIMEDOUT comme spawnSync, et l'horloge avance de la borne (+ `grace` : le temps de tuer le processus).
{
  const LEDGER_ORIGINE = JSON.stringify({ seq: 9, type: "question_humain", decisions_posees: { "D-997": "Question posée chez l'origine ?" } }) + "\n";
  const banc = (cout = {}, { grace = 0, delaiMs = 20_000, budgetMs = 45_000, fetch = true } = {}) => {
    let t = 1_000_000; const vus = [], dits = [];
    const executer = (args, timeout) => {
      const nom = args[0]; vus.push({ nom, timeout });
      const c = cout[nom] ?? 100;
      if (c > timeout) { t += timeout + grace; return { status: null, stdout: "", stderr: "", error: Object.assign(new Error("spawnSync git ETIMEDOUT"), { code: "ETIMEDOUT" }) }; }
      t += c;
      if (nom === "rev-parse") return { status: 0, stdout: "origin/main\n", stderr: "" };
      if (nom === "fetch") return { status: 0, stdout: "", stderr: "" };
      if (nom === "rev-list") return { status: 0, stdout: "1\n", stderr: "" };
      return args[1].endsWith("forge/ledger.jsonl") ? { status: 0, stdout: LEDGER_ORIGINE, stderr: "" } : { status: 128, stdout: "", stderr: "fatal: path absent" };
    };
    const o = numerosDeLOrigine(join(T, "produit-simule"), { fetch, delaiMs, budgetMs, executer, horloge: () => t, etape: (x) => dits.push(x) });
    return { o, vus, dits };
  };
  const tous = banc();
  veut(tous.o.disponible && tous.o.max === 997 && tous.o.retard === 1 && !tous.o.hors_borne && tous.vus.map((v) => v.nom).join() === "rev-parse,fetch,rev-list,show,show",
    `I1 vert : des appels qui rendent à temps lisent l'origine (D-997, retard 1), sans repli : ${JSON.stringify({ ...tous.o, numeros: undefined })} ${tous.vus.map((v) => v.nom)}`);
  const rl = banc({ "rev-list": 200_000 }, { grace: 40_000 });
  veut(rl.o.disponible === false && rl.o.hors_borne === "rev-list" && rl.o.max === 0 && /HORS BORNE/.test(rl.o.raison) && /ledger LOCAL/.test(rl.o.raison) && /git rev-list a duré 60,0 s pour une borne de 20,0 s/.test(rl.o.raison),
    `I2 rouge : un git rev-list hors borne retombe sur le ledger local en le disant, durée réelle comprise (avant : NaN lu sans un mot, l'origine comptée lue) : ${rl.o.raison}`);
  veut(rl.dits.some((d) => /HORS BORNE/.test(d) && /rev-list/.test(d)), `I3 rouge : l'étape hors borne s'affiche à la sortie d'erreur avec sa durée réelle : ${rl.dits.join(" | ")}`);
  const sh = banc({ show: 200_000 });
  veut(sh.o.disponible === false && sh.o.hors_borne === "show" && sh.o.max === 0 && /HORS BORNE/.test(sh.o.raison),
    `I4 rouge : un git show hors borne retombe sur le ledger local en le disant (avant : le ledger de l'origine sauté en silence, numéro trop bas) : ${sh.o.raison}`);
  const budget = banc({ "rev-parse": 15_000, fetch: 15_000, "rev-list": 15_000, show: 15_000 });
  veut(budget.o.disponible === false && budget.o.hors_borne === "show" && /budget de 45,0 s épuisé/.test(budget.o.raison) && budget.vus.filter((v) => v.nom === "show").length === 0,
    `I5 rouge : 4 appels chacun SOUS leur borne de 20 s mais 45 s au total épuisent le budget de l'étape : le show suivant n'est pas lancé, repli dit : ${budget.o.raison} ; appels ${budget.vus.map((v) => v.nom + ":" + v.timeout)}`);
  veut(budget.vus.find((v) => v.nom === "rev-list")?.timeout === 15_000, `I5 bis : la borne d'un appel est ramenée au budget restant (rev-list : 15 s restantes, lu ${budget.vus.find((v) => v.nom === "rev-list")?.timeout} ms)`);
  const ft = banc({ fetch: 200_000 });
  veut(ft.o.disponible === true && ft.o.max === 997 && /ÉCHOUÉ/.test(ft.o.fetch) && /borne de 20,0 s/.test(ft.o.fetch) && !ft.o.hors_borne,
    `I6 vert : un fetch hors borne reste toléré comme avant (l'état local de la branche amont se lit, la sortie dit ÉCHOUÉ et la durée) : ${ft.o.fetch}`);
  const sf = banc({}, { fetch: false });
  veut(sf.o.disponible && sf.vus.every((v) => v.nom !== "fetch") && /non joué/.test(sf.o.fetch), "I7 vert : --sans-fetch ne joue aucun fetch");
}

// TF-3162 (08/12/2026) : dossierGitCommun borne son appel git et dit un dépassement, au lieu d'attendre sans fin.
{
  const vert = dossierGitCommun(PILOT);
  veut(vert.ok === true && !vert.hors_borne, `J1 vert : sur le pilot, la borne par défaut laisse git répondre : ${JSON.stringify(vert).slice(0, 160)}`);
  // J2 ne joue plus le vrai git sous 1 ms : le 28/12/2026, sur la machine hébergée, git a répondu dans la milliseconde et le cas
  // rouge est sorti vert (« ok: true »), recette entière en défaut. Le dépassement est simulé, la lecture du dépassement est jugée.
  const horsDelai = () => ({ error: Object.assign(new Error("spawnSync git ETIMEDOUT"), { code: "ETIMEDOUT" }), status: null, stdout: "", stderr: "" });
  const rouge = dossierGitCommun(PILOT, { borneMs: 1, lancer: horsDelai });
  veut(rouge.ok === false && rouge.hors_borne === true && /HORS BORNE/.test(rouge.raison) && /borne de 0,0 s/.test(rouge.raison),
    `J2 rouge : un git qui dépasse sa borne est coupé et le dit (hors_borne, durée, borne) : ${JSON.stringify(rouge).slice(0, 200)}`);
  let recu = null;
  const temoin = dossierGitCommun(PILOT, { lancer: (cmd, args, options) => { recu = { cmd, args, borne: options.timeout }; return spawnSync(cmd, args, options); } });
  veut(temoin.ok === true && recu && recu.cmd === "git" && recu.args.join(" ") === "rev-parse --git-common-dir" && recu.borne === BORNE_GIT_COMMUN_MS,
    `J3 vert : l'appel réel reçoit la borne par défaut de ${BORNE_GIT_COMMUN_MS} ms : ${JSON.stringify(recu)}`);
  const introuvable = dossierGitCommun(PILOT, { lancer: () => ({ error: Object.assign(new Error("spawnSync git ENOENT"), { code: "ENOENT" }) }) });
  veut(introuvable.ok === false && !introuvable.hors_borne && /git introuvable/.test(introuvable.raison),
    `J4 rouge : un git absent ne se dit pas hors borne : ${JSON.stringify(introuvable).slice(0, 160)}`);
}

rmSync(T, { recursive: true, force: true });
if (casse.length) { console.error(`lib-decisions : ${casse.length} défaut(s)\n - ${casse.join("\n - ")}`); process.exit(1); }
console.log(`lib-decisions (S93, TF-2415, TF-2214) : ${n}/${n} PASS (cas rouges du pilot : D-N réservée sans réponse rappelée, la réponse consignée la sort, une seule entrée par décision, jamais le texte du message ; cas rouges : une décision retirée par un type decision_retiree, en champ simple ou en liste, et le rattachement « D-N remplacée par D-M » sortent la décision du rappel ; `
  + "cas verts : une décision sans sortie reste rappelée, une retraite ne sort que la décision qu'elle nomme, une retraite antérieure ou d'un autre type ne sort rien, la fenêtre de 14 jours tient)");
