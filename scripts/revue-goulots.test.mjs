#!/usr/bin/env node
/**
 * revue-goulots.test.mjs — la revue des goulots d'un run, dans les deux sens (D-270 (a) du 06/12/2026, TF-3002, TF-2998, R-68).
 *
 * Le cas fondateur se rejoue sur un produit de fixture, à la manière du run du 01/12/2026 chez Produit-82 (rapporté par le produit, non remesuré) :
 * une vague verte close à 14:46 sans recette à 19:48, trois décisions posées à 12:19 et répondues à 15:55, une décision réversible échue, un agent de
 * 5 h 40 et un agent abandonné, un silence d'avancement de 33 minutes. Rouge : l'outil rend ALERTE (exit 1) et nomme chaque goulot. Vert : le même run
 * remédié (recette lancée 10 minutes après la vague, réponses en 20 minutes, agents courts, avancement régulier) rend PASS (exit 0). Le remède que
 * l'outil prescrit est joué de bout en bout : la commande d'application qu'il donne, exécutée par le vrai `gabarits/ledger.py`, sort la décision des
 * décisions à appliquer ; la ligne `consigner`, exécutée de même, fait de la revue une fin de vague que la revue suivante lit. Aucun produit réel n'est lu.
 * Section H (D-277 (a) du 06/12/2026) : une vague verte dont seule la recette locale a eu lieu est « sans recette hébergée » (rouge) ; un déploiement en production,
 * une préprod locale et un déploiement sans `environnement` ne comptent pas ; la recette hébergée consignée, trois formes, la sort des goulots (vert) ; la commande
 * donnée par la revue est jouée par `gabarits/ledger.py`. Le run sain de la section V porte désormais sa recette hébergée.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { decisionsSansReponse } from "../oracles/lib-decisions.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const OUTIL = join(ICI, "revue-goulots.mjs");
const LEDGER_PY = readFileSync(join(ICI, "..", "gabarits", "ledger.py"), "utf8");
let pass = 0;
const casse = [];
const check = (nom, cond, detail = "") => { if (cond) pass++; else casse.push(`${nom}${detail ? ` — ${detail}` : ""}`); };
const T = mkdtempSync(join(tmpdir(), "revue-goulots-"));
const lancer = (...a) => {
  const r = spawnSync(process.execPath, [OUTIL, ...a], { encoding: "utf8" });
  let j = null; try { j = JSON.parse(r.stdout); } catch { /* rapport lisible */ }
  return { code: r.status, j, brut: (r.stdout || "") + (r.stderr || "") };
};
const J = "2026-12-01T";
const RA = "rétablir la règle précédente par un commit qui annule le premier";
const ecrire = (f, lignes) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, lignes.map((x) => JSON.stringify(x)).join("\n") + "\n", "utf8"); };
const ledgerDe = (entrees) => entrees.map((e, i) => ({ seq: i + 1, ...e }));

/** Le run du cas fondateur ; `remedie` le rend sain. */
function run(nom, remedie) {
  const d = join(T, nom);
  const e = [
    { ts: `${J}09:00:00+01:00`, type: "run_open", run: "essai", schema_ledger: "1.1", forges_mobilisees: ["tests"] },
    { ts: `${J}12:19:00+01:00`, type: "question_humain", decisions_posees: { "D-82": "Garde-t-on le découpage en trois lots ?", "D-83": "Renomme-t-on le dossier des exports ?", "D-84": "Publie-t-on la fiche le lundi ?" } },
    { ts: `${J}14:46:00+01:00`, type: "etape_close", etape: "development vague 1", etape_norme: "development" },
    ...(remedie ? [{ ts: `${J}14:56:00+01:00`, type: "oracles_verdict", oracle: "forge-tests", verdict: "PARTIEL" },
      // D-277 (a) : le run sain porte aussi la recette HÉBERGÉE de la vague, lancée 12 minutes après sa clôture
      { ts: `${J}14:58:00+01:00`, type: "constat", objet: "recette_hebergee", etat: "lancee", environnement: "qualif", vague: 1 }] : []),
    { ts: remedie ? `${J}12:39:00+01:00` : `${J}15:55:00+01:00`, type: "reponse_humain", decisions: ["D-82", "D-83", "D-84"], lettres: "a" },
    ...(remedie ? [] : [{ ts: `${J}16:00:00+01:00`, type: "question_humain", decisions_posees: { "D-90": "Garde-t-on la règle de nommage des lots ?" },
      reversibles: { "D-90": { delai_min: 60, recommandation: "a", retour_arriere: RA, motifs: ["arbitrage"] } } }]),
  ];
  // l'ordre du ledger suit les heures : la réponse remédiée (12:39) précède la clôture de vague
  const ordonnees = e.sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts));
  ecrire(join(d, "forge", "ledger.jsonl"), ledgerDe(ordonnees));
  ecrire(join(d, "forge", "fiches-agents.jsonl"), remedie
    ? [{ ts: `${J}14:40:00+01:00`, type: "constructeur", agent_id: "a1b2c3d4e5", duree_s: 3300, cause_fin: "fini" }]
    : [{ ts: `${J}15:41:00+01:00`, type: "constructeur", agent_id: "a1b2c3d4e5", duree_s: 20400, cause_fin: "fini" },
      { ts: `${J}13:10:00+01:00`, type: "campagne", agent_id: "f6e5d4c3b2", duree_s: 1800, cause_fin: "abandonne" }]);
  const av = join(d, "avancement.jsonl");
  ecrire(av, remedie
    ? [{ ts: `${J}10:00:00+01:00`, faits: [], restants: ["a"] }, { ts: `${J}10:10:00+01:00`, faits: ["a"], restants: [], final: true }]
    : [{ ts: `${J}10:00:00+01:00`, faits: [], restants: ["a", "b", "c"] },
      { ts: `${J}10:33:00+01:00`, faits: ["a"], restants: ["b", "c"] },
      { ts: `${J}10:35:00+01:00`, faits: ["a"], restants: ["b", "c"], commande: "recette entière", fin_attendue: `${J}11:30:00+01:00` },
      { ts: `${J}11:20:00+01:00`, faits: ["a", "b"], restants: ["c"] },
      { ts: `${J}11:50:00+01:00`, faits: ["a", "b"], restants: ["c"], reprise: "compaction du contexte" },
      { ts: `${J}11:55:00+01:00`, faits: ["a", "b", "c"], restants: [], final: true }]);
  return { d, av };
}

// ── R. Le cas fondateur : ALERTE, chaque goulot nommé ─────────────────────────────────────────────────────────────────────────
const MAINTENANT = `${J}19:48:00+01:00`;
const mal = run("fondateur", false);
const r = lancer(mal.d, "--moment", "vague", "--avancement", mal.av, "--maintenant", MAINTENANT, "--json");
const g = (famille, etat) => (r.j?.goulots || []).filter((x) => x.famille === famille && (!etat || x.etat === etat));
check("R1 rouge : le run du 01/12 rend ALERTE (exit 1)", r.code === 1 && r.j?.verdict === "ALERTE", `${r.code} ${r.brut.slice(0, 300)}`);
check("R2 rouge : la vague 1 close à 14:46 et jamais partie en recette est un goulot de 302 min", g("recette", "sans recette").some((x) => x.attente_min === 302 && x.objet === "vague 1"),
  JSON.stringify(g("recette")));
check("R3 rouge : les trois décisions posées à 12:19 et répondues à 15:55 ont attendu 216 min chacune", g("decision", "tranchée").filter((x) => x.attente_min === 216).length === 3
  && r.j?.mesures?.decisions?.latence_mediane_min === 216, JSON.stringify(r.j?.mesures?.decisions));
const app = (r.j?.a_appliquer || []).find((x) => x.decision === "D-90");
check("R4 rouge : D-90, posée à 16:00, réversible à 60 min, échue à 17:00 sans réponse (168 min de retard à 19:48), est à appliquer avec la commande du ledger", !!app && app.option === "a" && app.retard_min === 168
  && /python forge\/ledger\.py constat --objet application_par_delai --decision D-90 --option a/.test(app.commande) && g("decision", "réversible échue").length === 1, JSON.stringify(r.j?.a_appliquer));
check("R5 rouge : l'agent de 340 min et l'agent abandonné sont des goulots", g("agent", "course longue").some((x) => x.attente_min === 340) && g("agent", "fin abandonne").length === 1, JSON.stringify(g("agent")));
check("R6 rouge : le silence de 33 min est nommé ; le silence couvert par une commande longue et celui d'une compaction ne le sont pas",
  g("agent", "silence").map((x) => x.attente_min).join() === "33", JSON.stringify(g("agent", "silence")));
check("R7 : la ligne consigner donne l'entrée de ledger de la revue, vague 2 (la clôture de development compte pour la vague 1)",
  /^python forge\/ledger\.py constat --objet revue_goulots --moment vague --vague 2 --verdict ALERTE --goulots_decision 4 --goulots_recette 1 --goulots_agent 3 --a_appliquer 1$/.test(r.j?.consigner || ""), r.j?.consigner);
const tot = lancer(mal.d, "--maintenant", `${J}16:30:00+01:00`, "--json");
check("R9 : à 16:30, avant l'échéance de 17:00, D-90 n'est ni à appliquer ni un goulot (30 min d'attente, sous le seuil de 60)",
  !(tot.j?.a_appliquer || []).length && !(tot.j?.goulots || []).some((x) => x.objet === "D-90"), JSON.stringify({ a: tot.j?.a_appliquer, g: tot.j?.goulots?.map((x) => x.objet) }));
const lisible = lancer(mal.d, "--avancement", mal.av, "--maintenant", MAINTENANT);
check("R8 : sans --json, le rapport est lisible, nomme les goulots et la ligne à consigner", lisible.code === 1 && /Revue des goulots — vague 2 — ALERTE/.test(lisible.brut)
  && /À appliquer maintenant \(R-68\)/.test(lisible.brut) && /Consigner : python forge\/ledger\.py constat/.test(lisible.brut), lisible.brut.slice(0, 400));

// ── V. Le même run remédié : PASS ─────────────────────────────────────────────────────────────────────────────────────────────
const bon = run("remedie", true);
const v = lancer(bon.d, "--avancement", bon.av, "--maintenant", MAINTENANT, "--json");
check("V1 vert : le run remédié rend PASS (exit 0), aucun goulot, rien à appliquer", v.code === 0 && v.j?.verdict === "PASS" && !v.j?.goulots?.length && !v.j?.a_appliquer?.length,
  `${v.code} ${JSON.stringify(v.j?.goulots)}`);
check("V2 vert : la vague 1 est partie en recette 10 min après sa clôture, en recette hébergée 12 min après, la latence médiane est de 20 min",
  v.j?.mesures?.vagues?.[0]?.recette_apres_min === 10 && v.j?.mesures?.vagues?.[0]?.recette_hebergee_apres_min === 12 && v.j?.mesures?.decisions?.latence_mediane_min === 20, JSON.stringify(v.j?.mesures));

// ── H. La recette HÉBERGÉE d'une vague verte (D-277 (a) du 06/12/2026, R-68 point 6) : une recette locale ne la remplace pas ─────────────────────────
/** Un run d'une vague close à 14:46, recette locale à 14:56, puis les entrées données. */
function runHebergee(nom, supplement) {
  const d = join(T, nom);
  ecrire(join(d, "forge", "ledger.jsonl"), ledgerDe([
    { ts: `${J}09:00:00+01:00`, type: "run_open", run: "essai", schema_ledger: "1.1", forges_mobilisees: ["tests"] },
    { ts: `${J}14:46:00+01:00`, type: "etape_close", etape: "development vague 1", etape_norme: "development" },
    { ts: `${J}14:56:00+01:00`, type: "oracles_verdict", oracle: "forge-tests", verdict: "PASS", environnement: "local" },
    ...supplement,
  ]));
  return lancer(d, "--maintenant", MAINTENANT, "--json");
}
const goulotsH = (x, etat) => (x.j?.goulots || []).filter((y) => y.famille === "recette" && (!etat || y.etat === etat));
const h1 = runHebergee("h-locale-seule", []);
check("H1 rouge : la vague verte dont seule la recette locale a eu lieu rend ALERTE, goulot « sans recette hébergée » de 302 min, avec la commande à consigner",
  h1.code === 1 && goulotsH(h1, "sans recette hébergée").length === 1 && goulotsH(h1, "sans recette hébergée")[0].attente_min === 302 && goulotsH(h1).length === 1
  && /^python forge\/ledger\.py constat --objet recette_hebergee --vague 1 --etat lancee --environnement qualif$/.test(goulotsH(h1)[0].commande || "") && h1.j?.mesures?.vagues?.[0]?.recette_hebergee_apres_min === null,
  `${h1.code} ${JSON.stringify(goulotsH(h1))}`);
const h2 = runHebergee("h-production-ne-compte-pas", [
  { ts: `${J}15:10:00+01:00`, type: "action_externe", plateforme: "Railway", geste: "deploiement", environnement: "production" },
  { ts: `${J}15:12:00+01:00`, type: "constat", objet: "recette_hebergee", etat: "lancee", environnement: "production" },
  { ts: `${J}15:20:00+01:00`, type: "oracles_verdict", oracle: "forge-tests", verdict: "PASS", environnement: "préprod locale" },
  { ts: `${J}15:25:00+01:00`, type: "action_externe", plateforme: "Railway", geste: "deploiement" },
]);
check("H2 rouge : un déploiement en production, un constat de recette daté « production », une recette de préprod locale et un déploiement sans environnement ne sont pas une recette hébergée : la recette, jamais la production",
  h2.code === 1 && goulotsH(h2, "sans recette hébergée").length === 1, `${h2.code} ${JSON.stringify(goulotsH(h2))}`);
const h3 = runHebergee("h-hebergee-tardive", [{ ts: `${J}16:30:00+01:00`, type: "constat", objet: "recette_hebergee", etat: "lancee", environnement: "qualif" }]);
check("H3 rouge : une recette hébergée lancée 104 min après la clôture de la vague est un goulot « recette hébergée tardive »",
  h3.code === 1 && goulotsH(h3, "recette hébergée tardive").length === 1 && goulotsH(h3, "recette hébergée tardive")[0].attente_min === 104, `${h3.code} ${JSON.stringify(goulotsH(h3))}`);
for (const [i, [nom, entree]] of [
  ["constat recette_hebergee", { type: "constat", objet: "recette_hebergee", etat: "lancee", environnement: "qualif", vague: 1 }],
  ["déploiement vers la qualif", { type: "action_externe", plateforme: "Railway", geste: "deploiement", environnement: "qualif" }],
  ["verdict de forge-tests sur l'instance hébergée", { type: "oracles_verdict", oracle: "forge-tests", verdict: "PARTIEL", environnement: "recette hébergée" }],
].entries()) {
  const ok = runHebergee(`h-vert-${i}`, [{ ts: `${J}15:00:00+01:00`, ...entree }]);
  check(`H4 vert : ${nom} 14 min après la clôture de la vague : aucun goulot de recette`,
    !goulotsH(ok).length && ok.j?.mesures?.vagues?.[0]?.recette_hebergee_apres_min === 14, `${ok.code} ${JSON.stringify(goulotsH(ok))} ${JSON.stringify(ok.j?.mesures?.vagues)}`);
}
const lisibleH = lancer(join(T, "h-locale-seule"), "--maintenant", MAINTENANT);
check("H5 : sans --json, le rapport lisible nomme la recette hébergée manquante, la recette hébergée de chaque vague et sa commande",
  /n'est pas partie en recette hébergée depuis 302 min/.test(lisibleH.brut) && /hébergée non lancée/.test(lisibleH.brut) && /constat --objet recette_hebergee --vague 1/.test(lisibleH.brut), lisibleH.brut.slice(0, 600));
check("H6 : la revue dit qu'elle ne juge ni la série complète, ni sa seule exécution par vague",
  (h1.j?.non_juge || []).some((y) => /recette hébergée/.test(y) && /série complète/.test(y)), JSON.stringify(h1.j?.non_juge));

// ── E. Le remède prescrit, joué de bout en bout par le vrai écrivain de ledger ──────────────────────────────────────────────────
const PYTHON = ["python", "python3", "py"].find((bin) => { const x = spawnSync(bin, ["--version"], { encoding: "utf8" }); return !x.error && x.status === 0; });
const jouer = (commande, cwd) => {
  const morceaux = [...commande.matchAll(/"([^"]*)"|(\S+)/g)].map((m) => m[1] ?? m[2]);
  if (morceaux[0] !== "python") throw new Error(`commande inattendue : ${commande}`);
  return spawnSync(PYTHON, morceaux.slice(1), { encoding: "utf8", cwd, env: { ...process.env, PYTHONUTF8: "1" } });
};
if (!PYTHON) casse.push("E0 : aucun interpréteur Python sur ce poste — le remède n'est pas joué par forge/ledger.py");
else {
  const e2e = run("remede-joue", false);
  writeFileSync(join(e2e.d, "forge", "ledger.py"), LEDGER_PY, "utf8");
  const avant = lancer(e2e.d, "--maintenant", MAINTENANT, "--json");
  const cmd = avant.j?.a_appliquer?.[0]?.commande || "";
  const x = jouer(cmd, e2e.d);
  check("E1 : la commande d'application donnée par l'outil est acceptée par gabarits/ledger.py", x.status === 0, `${x.status} ${(x.stderr || x.stdout || "").slice(0, 300)}`);
  // l'écrivain horodate à l'heure réelle, postérieure à l'échéance de la fixture : l'application est valide
  const apres = lancer(e2e.d, "--maintenant", new Date(Date.now() + 60000).toISOString(), "--depuis", `${J}09:00:00+01:00`, "--json");
  check("E2 vert : après l'application consignée, D-90 n'est plus à appliquer et compte appliquée par délai",
    !(apres.j?.a_appliquer || []).length && apres.j?.mesures?.decisions?.appliquees_par_delai === 1, JSON.stringify({ a: apres.j?.a_appliquer, d: apres.j?.mesures?.decisions }));
  check("E3 vert : D-90 appliquée sort aussi des décisions sans réponse que S93 et le relevé d'ouverture reposent",
    !decisionsSansReponse(e2e.d, { maintenant: Date.now() + 60000, fenetreJours: 60 }).some((d) => d.n === "D-90"), JSON.stringify(decisionsSansReponse(e2e.d, { maintenant: Date.now() + 60000, fenetreJours: 60 })));
  const y = jouer(avant.j?.consigner || "", e2e.d);
  const derniere = readFileSync(join(e2e.d, "forge", "ledger.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l)).at(-1);
  check("E4 : la ligne consigner est acceptée par gabarits/ledger.py et écrit la revue en constat", y.status === 0 && derniere?.type === "constat" && derniere?.objet === "revue_goulots" && derniere?.moment === "vague",
    `${y.status} ${JSON.stringify(derniere)} ${(y.stderr || "").slice(0, 200)}`);
  const suivante = lancer(e2e.d, "--maintenant", new Date(Date.now() + 45 * 60000).toISOString(), "--depuis", `${J}09:00:00+01:00`, "--json");
  check("E5 rouge : 45 min après la revue de vague consignée sans recette, la revue suivante la lit comme une vague close sans recette",
    (suivante.j?.goulots || []).some((x) => x.famille === "recette" && x.objet === "vague 2" && x.etat === "sans recette") && suivante.j?.vague === 3, JSON.stringify(suivante.j?.goulots?.filter((x) => x.famille === "recette")));

  // D-277 (a) : la commande que la revue donne pour la recette hébergée manquante, jouée par le vrai écrivain, sort la vague des goulots.
  // Les heures sont relatives à l'instant du banc : l'écrivain horodate l'entrée à l'heure réelle.
  const dyn = join(T, "hebergee-jouee");
  const maintenantMs = Date.now();
  const iso = (ms) => new Date(ms).toISOString();
  ecrire(join(dyn, "forge", "ledger.jsonl"), ledgerDe([
    { ts: iso(maintenantMs - 3 * 3600000), type: "run_open", run: "essai", schema_ledger: "1.1", forges_mobilisees: ["tests"] },
    { ts: iso(maintenantMs - 20 * 60000), type: "etape_close", etape: "development vague 1", etape_norme: "development" },
    { ts: iso(maintenantMs - 15 * 60000), type: "oracles_verdict", oracle: "forge-tests", verdict: "PASS", environnement: "local" },
  ]));
  writeFileSync(join(dyn, "forge", "ledger.py"), LEDGER_PY, "utf8");
  const tard = iso(maintenantMs + 11 * 60000), depuis = iso(maintenantMs - 4 * 3600000);
  const avantH = lancer(dyn, "--maintenant", tard, "--depuis", depuis, "--json");
  const sans = (avantH.j?.goulots || []).find((x) => x.etat === "sans recette hébergée");
  check("E6 rouge : 31 min après la clôture, la vague dont seule la recette locale a eu lieu est « sans recette hébergée »", avantH.code === 1 && !!sans && sans.attente_min === 31, JSON.stringify(avantH.j?.goulots));
  const z = sans?.commande ? jouer(sans.commande, dyn) : { status: -1, stderr: "la revue ne donne aucune commande" };
  check("E7 : la commande donnée par la revue est acceptée par gabarits/ledger.py", z.status === 0, `${z.status} ${(z.stderr || z.stdout || "").slice(0, 300)}`);
  const apresH = lancer(dyn, "--maintenant", tard, "--depuis", depuis, "--json");
  check("E8 vert : la recette hébergée consignée 20 min après la clôture sort la vague des goulots de recette, et la revue la mesure",
    !(apresH.j?.goulots || []).some((x) => x.famille === "recette") && apresH.j?.mesures?.vagues?.[0]?.recette_hebergee_apres_min === 20, JSON.stringify({ g: apresH.j?.goulots, v: apresH.j?.mesures?.vagues }));
}

// ── P. Au pilot : le registre des décisions ─────────────────────────────────────────────────────────────────────────────────────
{
  const p = join(T, "pilot");
  const pose = new Date(Date.parse("2026-12-06T12:00:00Z") - 3 * 3600000).toISOString();
  ecrire(join(p, "decisions", "REGISTRE.jsonl"), [{ type: "registre", version: 1 },
    { type: "decision", n: 300, question: "Garde-t-on le gabarit de lot proposé ?", ts: pose, origine: "reservation", reversible: { delai_min: 60, recommandation: "b", retour_arriere: RA, motifs: ["doctrine"] } },
    { type: "decision", n: 301, question: "Supprime-t-on la base de recette ?", ts: pose, origine: "reservation" }]);
  const x = lancer(p, "--maintenant", "2026-12-06T12:00:00Z", "--json");
  const a = (x.j?.a_appliquer || [])[0];
  check("P1 : au pilot, D-300 échue est à appliquer par reserver-decision --appliquer ; D-301 non déclarée attend, sans application",
    x.code === 1 && a?.decision === "D-300" && a?.commande === "node scripts/reserver-decision.mjs --appliquer D-300" && (x.j?.goulots || []).some((y) => y.objet === "D-301" && y.etat === "ouverte")
    && /au pilot, aucun ledger de run/.test(x.j?.consigner || ""), JSON.stringify(x.j).slice(0, 400));
  check("P2 : au pilot, la recette lancée tard n'est pas jugée et le dit", (x.j?.non_juge || []).some((y) => /recette lancée tard/.test(y)), JSON.stringify(x.j?.non_juge));
  // P3 (24/12/2026) : le 24/12, 5 décisions RETIRÉES du registre du pilot étaient dites « ouvertes » par la revue, 14 444 minutes pour la plus ancienne.
  const q = join(T, "pilot-retrait");
  const retrait = new Date(Date.parse(pose) + 5 * 60000).toISOString();
  ecrire(join(q, "decisions", "REGISTRE.jsonl"), [{ type: "registre", version: 1 },
    { type: "decision", n: 302, question: "Supprime-t-on la base de recette ?", ts: pose, origine: "reservation" },
    { type: "decision_retiree", n: 302, motif: "réservée par erreur", ts: retrait },
    { type: "decision", n: 303, question: "Garde-t-on le second gabarit ?", ts: pose, origine: "reservation" }]);
  const y = lancer(q, "--maintenant", "2026-12-06T12:00:00Z", "--json");
  check("P3 vert : au pilot, D-302 RETIRÉE 5 min après sa pose n'est plus ouverte ni en goulot ; rouge : D-303, posée au même instant sans retrait, reste ouverte, et elle seule",
    y.j?.mesures?.decisions?.ouvertes === 1 && !(y.j?.goulots || []).some((g) => g.objet === "D-302") && (y.j?.goulots || []).some((g) => g.objet === "D-303" && g.etat === "ouverte"),
    JSON.stringify({ m: y.j?.mesures?.decisions, g: (y.j?.goulots || []).map((g) => `${g.objet}:${g.etat}`) }));
}

// ── S. Ce qui n'est pas jugé se dit ───────────────────────────────────────────────────────────────────────────────────────────
{
  const vide = join(T, "vide"); mkdirSync(vide, { recursive: true });
  const s = lancer(vide, "--json");
  check("S1 : un dossier sans ledger ni registre rend SKIP (exit 2), jamais PASS", s.code === 2 && s.j?.verdict === "SKIP", `${s.code} ${s.brut.slice(0, 200)}`);
  const m = lancer(mal.d, "--moment", "milieu", "--json");
  check("S2 : un moment hors liste est refusé (exit 2)", m.code === 2 && /hors liste/.test(m.j?.raison || ""), m.brut.slice(0, 200));
  const sansFiches = run("sans-fiches", true);
  rmSync(join(sansFiches.d, "forge", "fiches-agents.jsonl"));
  const n = lancer(sansFiches.d, "--maintenant", MAINTENANT, "--json");
  check("S3 : sans fiches d'exécution, la revue le déclare non jugé au lieu de passer pour un vert muet", (n.j?.non_juge || []).some((y) => /aucune fiche/.test(y)), JSON.stringify(n.j?.non_juge));
}

rmSync(T, { recursive: true, force: true });
if (casse.length) { console.error(`revue-goulots : ${casse.length} défaut(s)\n - ${casse.join("\n - ")}`); process.exit(1); }
console.log(`revue-goulots (D-270 (a), D-277 (a), TF-3002, TF-2998, R-68) : ${pass}/${pass} PASS (rouge : le run du 01/12 rend ALERTE, vague sans recette, vague verte sans recette hébergée (recette locale seule, production, préprod locale), recette hébergée tardive, trois décisions à 216 min, décision réversible échue à appliquer, agent de 340 min et agent abandonné, silence de 33 min ; `
  + "vert : le run remédié rend PASS, la recette hébergée de la vague (constat, déploiement vers la qualif, verdict sur l'instance hébergée) la sort des goulots ; le remède joué par gabarits/ledger.py sort la décision appliquée et la vague sans recette hébergée, et fait de la revue consignée une fin de vague ; au pilot, le registre des décisions ; SKIP sans trace)");
