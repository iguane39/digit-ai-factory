#!/usr/bin/env node
/**
 * mesurer-refus-fin-de-tour.test.mjs — le relevé des refus du hook de fin de tour, dans les deux sens (TF-1947,
 * action A-1 du 05/11/2026).
 *   VERT  : un refus de chaque forme est classé ; un refus de sous-agent compte et se dit ; le rythme se rend
 *           par 7 jours ;
 *   ROUGE : un refus écrit deux fois, un refus hors période, un hook bloquant d'un autre événement et un refus
 *           sans règle nommée ne comptent pas ;
 *   BORNES : sans --depuis, ou avec une option inconnue, exit 2 ; minuit de Paris suit l'heure d'hiver et d'été.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdtempSync, mkdirSync, writeFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { executer, formeDuRefus, minuitParis } from "./mesurer-refus-fin-de-tour.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };

const T = mkdtempSync(join(tmpdir(), "refus-fin-de-tour-"));
const tete = "[hook restitution — R-44] oracle-synthese FAIL BLOQUANT sur ta réponse finale :\nJugé parce que : ";
const refus = (id, ts, raison, regles = "S1 — bloc(s) absent(s).\nS4 — décision sans options.", evenement = "Stop") =>
  JSON.stringify({ type: "attachment", timestamp: ts, attachment: { type: "hook_blocking_error", hookEvent: evenement, hookName: evenement, toolUseID: id, blockingError: { blockingError: `${tete}${raison}\n${regles}` } } });
const P = join(T, "projects", "c--dev-produit");
mkdirSync(join(P, "s1", "subagents"), { recursive: true });
writeFileSync(join(P, "s1.jsonl"), [
  refus("a", "2026-11-06T10:00:00.000Z", "tour de travail (2 écriture(s), 3 commande(s))."),
  refus("a", "2026-11-06T10:00:00.000Z", "tour de travail (2 écriture(s), 3 commande(s))."),
  refus("b", "2026-11-06T11:00:00.000Z", "message portant un VERDICT (40 mots, sans écriture)."),
  refus("c", "2026-11-07T09:00:00.000Z", "message portant un VERDICT (319 mots, sans écriture)."),
  refus("d", "2026-11-07T10:00:00.000Z", "message de 120 mots rendu sans écriture."),
  refus("e", "2026-11-08T10:00:00.000Z", "message de 400 mots rendu sans écriture."),
  refus("f", "2026-11-08T11:00:00.000Z", "autre chose."),
  refus("g", "2026-11-01T10:00:00.000Z", "tour de travail (1 écriture(s))."),
  refus("h", "2026-11-08T12:00:00.000Z", "tour de travail.", "S1 — bloc absent.", "PreToolUse"),
  refus("i", "2026-11-08T13:00:00.000Z", "tour de travail.", "aucune règle nommée en tête de ligne, S3 cité dans la phrase"),
  "{ ligne illisible",
].join("\n") + "\n");
writeFileSync(join(P, "s1", "subagents", "agent-0.jsonl"), refus("j", "2026-11-09T10:00:00.000Z", "tour de travail (1 écriture(s)).") + "\n");
const jouer = (...x) => executer(["--transcripts", P, "--depuis", "2026-11-05", "--jusqu-au", "2026-11-12", "--json", ...x]);

check("vert — chaque forme est classée, le sous-agent compte, le rythme se rend par 7 jours", () => {
  const r = jouer();
  if (r.code !== 0) throw new Error(`exit ${r.code} : ${r.sortie}`);
  const j = JSON.parse(r.sortie);
  const attendu = { tour_ecrit: 2, verdict_court: 1, verdict_long: 1, sans_ecriture_court: 1, sans_ecriture_long: 1, autre: 1 };
  if (JSON.stringify(j.par_forme, Object.keys(attendu)) !== JSON.stringify(attendu)) throw new Error(`par forme : ${JSON.stringify(j.par_forme)}`);
  if (j.refus !== 7 || j.sous_agents !== 1 || j.jours !== 7 || j.par_semaine !== 7) throw new Error(`refus ${j.refus}, sous-agents ${j.sous_agents}, jours ${j.jours}, rythme ${j.par_semaine}`);
  if (j.ecart_a_la_reference !== 7 - 78 || j.par_regle.S1 !== 7) throw new Error(`écart ${j.ecart_a_la_reference}, S1 ${j.par_regle.S1}`);
});

check("rouge — doublon, hors période, autre événement et refus sans règle nommée ne comptent pas", () => {
  const j = JSON.parse(jouer().sortie);
  if (j.par_jour["2026-11-01"] || j.refus !== 7) throw new Error(`par jour : ${JSON.stringify(j.par_jour)}`);
  if (formeDuRefus(`${tete}message portant un VERDICT (250 mots`) !== "verdict_court" || formeDuRefus(`${tete}message portant un VERDICT (251 mots`) !== "verdict_long") throw new Error("seuil de 250 mots mal placé");
});

check("bornes — --depuis requis, option inconnue et date mal formée en exit 2 ; minuit de Paris en hiver et en été", () => {
  if (executer(["--transcripts", P]).code !== 2) throw new Error("sans --depuis : exit attendu 2");
  if (executer(["--depuis", "2026-11-05", "--inconnue"]).code !== 2) throw new Error("option inconnue : exit attendu 2");
  if (executer(["--depuis", "05/11/2026"]).code !== 2) throw new Error("date mal formée : exit attendu 2");
  if (minuitParis("2026-11-05") !== "2026-11-04T23:00:00.000Z" || minuitParis("2026-07-01") !== "2026-06-30T22:00:00.000Z") throw new Error(`minuit : ${minuitParis("2026-11-05")}, ${minuitParis("2026-07-01")}`);
});

check("taux (03/12/2026) — les fins de tour jugées de session font le dénominateur ; sous-agent, hors période et doublon n'y comptent pas", () => {
  const Q = join(T, "projects", "c--dev-taux");
  mkdirSync(join(Q, "s2", "subagents"), { recursive: true });
  const fin = (uuid, ts) => JSON.stringify({ type: "system", subtype: "stop_hook_summary", uuid, timestamp: ts, hookCount: 6 });
  writeFileSync(join(Q, "s2.jsonl"), [
    fin("u1", "2026-11-06T10:00:01.000Z"), fin("u1", "2026-11-06T10:00:01.000Z"), fin("u2", "2026-11-06T12:00:00.000Z"),
    fin("u3", "2026-11-07T12:00:00.000Z"), fin("u4", "2026-11-01T12:00:00.000Z"),
    refus("k", "2026-11-06T10:00:00.000Z", "tour de travail (2 écriture(s))."),
  ].join("\n") + "\n");
  writeFileSync(join(Q, "s2", "subagents", "agent-1.jsonl"), fin("u5", "2026-11-06T12:00:00.000Z") + "\n");
  const j = JSON.parse(executer(["--transcripts", Q, "--depuis", "2026-11-05", "--jusqu-au", "2026-11-12", "--json"]).sortie);
  if (j.fins_de_tour_jugees !== 3 || j.taux_de_refus_pct !== 33.3) throw new Error(`fins ${j.fins_de_tour_jugees}, taux ${j.taux_de_refus_pct}`);
  const vide = JSON.parse(jouer().sortie);
  if (vide.fins_de_tour_jugees !== 0 || vide.taux_de_refus_pct !== null) throw new Error(`sans fin relevée : ${vide.fins_de_tour_jugees}, ${vide.taux_de_refus_pct}`);
});

check("flux (TF-3332) — une transcription illisible est nommée par sa session et sa taille, jamais sautée en silence ni par le dossier du projet ; les autres se comptent", () => {
  const R = join(T, "projects", "c--dev-projet-au-nom-reel-banc");
  mkdirSync(join(R, "s3", "subagents", "agent-illisible.jsonl"), { recursive: true });   // un dossier au nom d'une transcription : l'ouverture en lecture échoue
  writeFileSync(join(R, "s3.jsonl"), refus("m", "2026-11-06T10:00:00.000Z", "tour de travail (2 écriture(s), 3 commande(s)).") + "\n");
  const args = ["--transcripts", R, "--depuis", "2026-11-05", "--jusqu-au", "2026-11-12"];
  const j = JSON.parse(executer([...args, "--json"]).sortie);
  if (j.refus !== 1 || j.lectures.transcriptions_lues !== 1 || j.lectures.fichiers_sautes !== 1 || j.lectures.sautes[0].session !== "s3/agent-illisible") throw new Error(JSON.stringify([j.refus, j.lectures]));
  const t = executer(args).sortie;
  if (!/Transcriptions lues en flux : 1, sautées : 1\n\s+ATTENTION — 1 transcription\(s\) non lue\(s\) en entier, absente\(s\) du relevé :\n\s+session s3\/agent-illisible · /.test(t)) throw new Error(t);
  if (/projet-au-nom-reel-banc/.test(t + JSON.stringify(j.lectures))) throw new Error("le dossier du projet sort dans le relevé");
  const net = executer(["--transcripts", P, "--depuis", "2026-11-05", "--jusqu-au", "2026-11-12"]).sortie;
  if (/non lue\(s\)/.test(net)) throw new Error(`un saut est dit à tort : ${net}`);
});

// ── TF-3336 (ACT-05) : le relevé par produit des refus sans écriture, sur 2 projets fictifs et le pilot ──────────────────────────
// Les tables de pseudonymes sont jetables et désignées par les variables d'environnement que lit `anonymiser-entrant.mjs` : la table réelle du poste n'est ni lue ni étendue.
const clientsFictifs = join(T, "clients-fictifs.json"), produitsFictifs = join(T, "produits-fictifs.json");
writeFileSync(clientsFictifs, JSON.stringify({ noms: ["Fictilabs"], sigles: ["FLB"], pseudonymes: { Fictilabs: "Client-Z", FLB: "Fournisseur-Z" } }), "utf8");
writeFileSync(produitsFictifs, JSON.stringify({ produits: { "portail-valideur": "Produit-01" } }), "utf8");
process.env.FORGE_NOMS_INTERDITS = clientsFictifs;
process.env.FORGE_PRODUITS_PSEUDO = produitsFictifs;
const sansEcriture = (id, ts, regles = "S1 — bloc(s) absent(s).", mots = 120) => refus(id, ts, `message de ${mots} mots rendu sans écriture.`, regles);
const dossierParProduit = join(T, "par-produit");
const projetFictif = (nom, lignes) => { mkdirSync(join(dossierParProduit, nom), { recursive: true }); writeFileSync(join(dossierParProduit, nom, "s1.jsonl"), lignes.join("\n") + "\n"); };
projetFictif("c--dev--Fictilabs-portail-valideur", [
  sansEcriture("p1", "2026-12-17T09:00:00.000Z"),                                                          // S1 seule, après la règle : un hook à jour avertirait
  sansEcriture("p2", "2026-12-18T09:00:00.000Z", "S1 — bloc absent.\nS4 — décision sans options.", 400),   // S1 et S4, après la règle, tour long
  sansEcriture("p3", "2026-12-19T09:00:00.000Z", "S3 — chiffre sans source."),                             // une autre règle : le refus reste dû
  sansEcriture("p4", "2026-12-10T09:00:00.000Z"),                                                          // avant la règle et avant la période
  refus("p5", "2026-12-20T09:00:00.000Z", "tour de travail (2 écriture(s)).")]);                           // tour qui écrit : hors du relevé
projetFictif("c--dev--Fictilabs-outil-inconnu-banc", [sansEcriture("q1", "2026-12-12T09:00:00.000Z"), sansEcriture("q2", "2026-12-21T09:00:00.000Z", "S3 — chiffre sans source.")]);
projetFictif("c--dev-digit-ai-factory", [sansEcriture("r1", "2026-12-22T09:00:00.000Z", "S4 — décision sans options.")]);
const heritageFictif = join(T, "heritage-fictif.jsonl");
writeFileSync(heritageFictif, [
  JSON.stringify({ ts: "2026-12-01T00:00:00.000Z", contrat: "1.0.0", produits: { a: { produit: "Produit-01", artefacts: [{ cible: "forge/hooks/factory.mjs", etat: "conforme" }] } } }),
  JSON.stringify({ ts: "2026-12-22T07:00:00.000Z", contrat: "1.97.0", produits: { a: { produit: "Produit-01", artefacts: [{ cible: "CLAUDE.md", etat: "absent" }, { cible: "forge/hooks/factory.mjs", etat: "divergent" }] } } })].join("\n") + "\n", "utf8");
const projetsFictifs = readdirSync(dossierParProduit).flatMap((d) => ["--transcripts", join(dossierParProduit, d)]);
const parProduit = (...extra) => executer([...projetsFictifs, "--depuis", "2026-12-17", "--jusqu-au", "2026-12-24", "--par-produit", "--heritage", heritageFictif, ...extra]);

check("par produit (TF-3336) — vert : les refus sans écriture se comptent par pseudonyme, ceux qu'un hook à jour avertirait à part, le hook plus ancien est nommé", () => {
  const r = parProduit("--json");
  if (r.code !== 0) throw new Error(`exit ${r.code} : ${r.sortie}`);
  const pp = JSON.parse(r.sortie).par_produit;
  const noms = pp.produits.map((p) => p.produit).sort();
  if (JSON.stringify(noms) !== JSON.stringify(["Produit-01", "digit-ai-factory", "hors table"])) throw new Error(`produits : ${noms}`);
  const p01 = pp.produits.find((p) => p.produit === "Produit-01");
  if (p01.refus_sans_ecriture !== 3 || p01.courts !== 2 || p01.longs !== 1 || p01.adoucis_par_la_regle !== 2 || p01.adoucis_apres_la_regle !== 2 || p01.hook_plus_ancien_que_la_regle !== "oui") throw new Error(JSON.stringify(p01));
  if (pp.refus_sans_ecriture !== 5 || pp.adoucis_apres_la_regle !== 3 || JSON.stringify([...pp.produits_avec_hook_plus_ancien].sort()) !== JSON.stringify(["Produit-01", "digit-ai-factory"])) throw new Error(JSON.stringify(pp));
  const hors = pp.produits.find((p) => p.produit === "hors table");
  if (hors.refus_sans_ecriture !== 1 || hors.adoucis_par_la_regle !== 0 || hors.hook_plus_ancien_que_la_regle !== "non prouvé") throw new Error(JSON.stringify(hors));
});

check("par produit (TF-3336) — rouge : une autre règle que S1 et S4, un refus d'avant la règle et un tour qui écrit ne prouvent pas un hook plus ancien", () => {
  const p01 = JSON.parse(parProduit("--json").sortie).par_produit.produits.find((p) => p.produit === "Produit-01");
  if (p01.refus_sans_ecriture !== 3 || p01.adoucis_par_la_regle !== 2) throw new Error(`le refus S3 (p3), celui d'avant la période (p4) ou le tour qui écrit (p5) est mal compté : ${JSON.stringify(p01)}`);
  const avant = JSON.parse(executer(["--transcripts", join(dossierParProduit, "c--dev--Fictilabs-portail-valideur"), "--depuis", "2026-12-01", "--jusqu-au", "2026-12-12", "--par-produit", "--heritage", heritageFictif, "--json"]).sortie).par_produit;
  const p = avant.produits.find((x) => x.produit === "Produit-01");
  if (p.adoucis_par_la_regle !== 1 || p.adoucis_apres_la_regle !== 0 || p.hook_plus_ancien_que_la_regle !== "non prouvé") throw new Error(`un refus du 10/12, avant la règle, prouve un hook plus ancien : ${JSON.stringify(p)}`);
});

check("par produit (TF-3336) — le lanceur hérité se lit au dernier relevé du journal ; hors table, pilot ou journal illisible : « non mesuré » ou « sans objet » avec la raison", () => {
  const pp = JSON.parse(parProduit("--json").sortie).par_produit;
  const l = (nom) => pp.produits.find((p) => p.produit === nom).lanceur_herite;
  if (l("Produit-01").etat !== "divergent" || l("Produit-01").releve_du !== "2026-12-22T07:00:00.000Z") throw new Error(JSON.stringify(l("Produit-01")));
  if (l("hors table").etat !== "non mesuré" || !/hors de la table/.test(l("hors table").motif) || l("digit-ai-factory").etat !== "sans objet") throw new Error(JSON.stringify([l("hors table"), l("digit-ai-factory")]));
  const sans = JSON.parse(executer(["--transcripts", join(dossierParProduit, "c--dev--Fictilabs-portail-valideur"), "--depuis", "2026-12-17", "--jusqu-au", "2026-12-24", "--par-produit", "--heritage", join(T, "absent.jsonl"), "--json"]).sortie).par_produit;
  const s = sans.produits[0].lanceur_herite;
  if (s.etat !== "non mesuré" || !/journal d'héritage absent ou illisible/.test(s.motif)) throw new Error(JSON.stringify(s));
});

check("par produit (TF-3336) — aucun nom de dossier de projet, de client ni de produit ne sort dans le relevé par produit, au texte comme au JSON", () => {
  const texte = parProduit().sortie;
  const json = JSON.stringify(JSON.parse(parProduit("--json").sortie).par_produit);
  for (const nom of ["Fictilabs", "FLB", "portail-valideur", "outil-inconnu-banc", "c--dev"]) if (texte.includes(nom) || json.includes(nom)) throw new Error(`« ${nom} » sort dans le relevé par produit`);
  if (!/Produit-01 : 3 refus/.test(texte) || !/hors table : 1 refus/.test(texte) || !/hook plus ancien que la règle : oui/.test(texte) || !/lanceur hérité : divergent/.test(texte)) throw new Error(texte);
});

check("par produit (TF-3336) — sans --par-produit le relevé d'avant est inchangé ; la bascule du canal stable sépare les refus adoucis d'avant et d'après ; une bascule mal formée rend 2", () => {
  const simple = JSON.parse(executer([...projetsFictifs, "--depuis", "2026-12-17", "--jusqu-au", "2026-12-24", "--json"]).sortie);
  if (simple.par_produit !== undefined) throw new Error("par_produit rendu sans --par-produit");
  const b = JSON.parse(parProduit("--bascule-regle", "2026-12-18T00:00:00.000Z", "--json").sortie).par_produit;
  const p01 = b.produits.find((p) => p.produit === "Produit-01");
  if (p01.adoucis_avant_la_bascule !== 1 || p01.adoucis_apres_la_bascule !== 1) throw new Error(JSON.stringify(p01));
  if (parProduit("--bascule-regle", "hier").code !== 2) throw new Error("une bascule mal formée devrait rendre 2");
});

console.log(`\nRecette mesurer-refus-fin-de-tour (TF-1947, A-1) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
