#!/usr/bin/env node
/**
 * premier-coup-juste.test.mjs — l'indicateur « premier coup juste » d'ISTO 3.0 (section 6 de `references\INTENTION.md`,
 * D-308 (b) du 20/12/2026), dans les deux sens, sur des données FABRIQUÉES (aucune donnée réelle du pilot n'est lue).
 *   VERT  : un retour qui cite la parole du porteur ET porte une marque d'intention compte ; une classe de la liste fermée
 *           compte, même posée par un événement postérieur à la création ; les restitutions des dossiers de mois comptent ;
 *   ROUGE : un refus de forme sans marque d'intention ne compte pas (il se montre à part) ; une marque d'intention sans refus
 *           ne compte pas ; un événement `maj` sans création, un README, un dossier `old`, un fichier qui n'est pas une
 *           synthèse ne comptent pas ; une consigne relue n'est pas un tour ; une confirmation « faux » retire l'écart ;
 *   BORNES: remis nul ou repris supérieur aux remis rendent n/d, jamais un taux faux ; l'année change sans trou ;
 *   COÛT  : un mois sans fiche se dit « non relevé » ; seuls verificateur et relecteur s'additionnent ; le rattachement
 *           au test du lecteur est dit impossible ;
 *   LIGNE : exit 0 et JSON lisible, exit 1 sur une source absente, exit 2 sur un usage faux, aucune écriture dans la racine.
 *   CAPTURES (ISTO 3.2, vague A) : sans message gardé, une ligne le dit et la mesure existante est inchangée ; avec des captures, la
 *           clé `captures` porte les comptes de `scripts\capture.mjs --releve` ; le dossier de l'utilisateur se désigne par
 *           `--utilisateur`, et le vrai `~/.digit-ai` n'est jamais lu (FORGE_UTILISATEUR_DIR jetable pour toutes les commandes).
 *   FIL ET COÛT (ISTO 3.2, vague B, lot M) : les ruptures relevées avant remise se lisent dans le registre des tests du lecteur (les 3 comptes de la passe 2),
 *           le rejeu à écart connu se compte à part ; les captures qui portent un fil, les produits dont la capture porte un fil (comptes seulement, jamais un nom)
 *           et le coût des passes de relecteur (jetons et minutes, lus aux fiches d'agents) se comptent ; un compte sans source se dit « sans mesure » et une passe
 *           sans fiche « coût inconnu », jamais zéro ; les 3 seuils (captures, fil, coût) rendent tenu, non tenu, indéterminé (sous 20 livrables testés) ou sans mesure.
 * Joué par `oracles\self-tests.mjs` (recette des scripts).
 */
import { mkdtempSync, mkdirSync, writeFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  normaliser, classerRetour, lireRestitutions, lireRetours, lireRelectures, mesurer, plageDeMois, coutParMois, formaterTexte,
} from "./premier-coup-juste.mjs";
import * as PCJ from "./premier-coup-juste.mjs";
import { releve as releveCaptures } from "./capture.mjs";
import { garderMessage } from "../oracles/hook-lexique.mjs";

// ISTO 3.2 : la mesure lit aussi le dossier de l'utilisateur ; sous recette, un dossier jetable et vide, jamais le vrai `~/.digit-ai`.
process.env.FORGE_UTILISATEUR_DIR = mkdtempSync(join(tmpdir(), "premier-coup-juste-u-"));
// ISTO 3.2, lot M : le relevé lit aussi les captures des produits sous la racine du parc ; sous recette, un parc jetable et vide, jamais le vrai.
process.env.FORGE_ROOT = mkdtempSync(join(tmpdir(), "premier-coup-juste-parc-"));
const SCRIPT = fileURLToPath(new URL("./premier-coup-juste.mjs", import.meta.url));
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const egal = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m || "écart"} : attendu ${JSON.stringify(b)}, obtenu ${JSON.stringify(a)}`); };

const T = mkdtempSync(join(tmpdir(), "premier-coup-juste-"));
const ecrire = (chemin, contenu) => { mkdirSync(join(chemin, ".."), { recursive: true }); writeFileSync(chemin, contenu); };
const jsonl = (lignes) => `${lignes.map((l) => JSON.stringify(l)).join("\n")}\n`;

// ───────────────────────── l'espace de travail factice ─────────────────────────
const R = join(T, "pilot");
const plans = join(R, "output", "04-plans");
const synth = (jour, livre = "") => `## 0. Synthèse d'ouverture\n\nUn tour.\n\n${livre}\n\n## 1. En-tête\n`;
const nomS = (sujet, jour) => `Digit-AI - Synthese Mandat - ${sujet} - ${jour}.md`;
// octobre : 2 synthèses, dont une à la racine avec un lien « Livré » vers un autre fichier et un lien vers elle-même
ecrire(join(plans, nomS("Un", "20261003a")), synth("", `Livré : [Étude](output/03-etudes/Etude%20X.md) (C:\\x\\Etude X.md) · [elle-même](output/04-plans/${encodeURIComponent(nomS("Un", "20261003a"))})`));
ecrire(join(plans, "2026-10", nomS("Deux", "20261015b")), synth(""));
// novembre : 1 synthèse
ecrire(join(plans, nomS("Trois", "20261120a")), synth(""));
// ne comptent pas
ecrire(join(plans, "README.md"), "# readme\n");
ecrire(join(plans, "old", nomS("Vieille", "20261001z")), synth(""));
ecrire(join(plans, "Digit-AI - Prompt - Autre chose - 20261004a.md"), "prompt\n");
ecrire(join(plans, "Digit-AI - Synthese Mandat - Sidecar - 20261005a.jugement.json"), "{}\n");

const base = { ev: "creation", demandeur: "Produit-00", source: "Produit-00 - RETOURS - 20261001a" };
ecrire(join(R, "todo", "TODO.jsonl"), jsonl([
  { ...base, id: "TF-9001", date_demande: "2026-10-05", titre: "retour d'intention", contenu: "Le porteur : « Ce livrable ne sert pas ce que je voulais faire. » Intention manquée." },
  { ...base, id: "TF-9002", date_demande: "2026-10-06", titre: "refus de forme", contenu: "Le porteur a refusé la page : « les colonnes ne sont pas alignées »." },
  { ...base, id: "TF-9003", date_demande: "2026-11-02", titre: "classe de la liste fermée", contenu: "Rien de dit.", classe_a_creer: { cle: "challenge-sans-document-corrige" } },
  { ...base, id: "TF-9004", date_demande: "2026-11-03", titre: "classe posée après coup", contenu: "Rien de dit." },
  { ev: "maj", id: "TF-9004", classe: "intention-sans-usager", ts: "2026-11-05T10:00:00Z" },
  { ...base, id: "TF-9005", date_demande: "2026-11-04", titre: "intention sans refus", contenu: "L'intention de ce produit est décrite ici, sans aucune réaction du porteur." },
  { ev: "maj", id: "TF-9006", classe: "intention-sans-usager", ts: "2026-11-06T10:00:00Z" },
  { ...base, id: "TF-9007", ts: "2026-10-09T10:00:00Z", titre: "sans date_demande", contenu: "Retour humain : « n’explique rien », intention non servie." },
  { ...base, id: "TF-9008", date_demande: "2026-11-09", titre: "classe d'un autre registre", contenu: "x", classe: "oracle-faux-positif" },
]));
ecrire(join(R, "todo", "relectures-intention.jsonl"), jsonl([
  { ts: "2026-10-18T09:00:00Z", ev: "relecture", id: "RI-1", point: "fin-de-tour", type: "code", verdict: "derive", gravite: "majeure", passe: 0, chaine: "RI-1" },
  { ts: "2026-10-18T09:05:00Z", ev: "relecture", id: "RI-1b", point: "fin-de-tour", type: "code", verdict: "sert", gravite: "mineure", passe: 1, chaine: "RI-1" },
  { ts: "2026-10-19T09:00:00Z", ev: "relecture", id: "RI-2", point: "fin-de-tour", type: "page", verdict: "sert", gravite: "mineure", passe: 0, chaine: "RI-2" },
  { ts: "2026-10-20T09:00:00Z", ev: "relecture", id: "RI-3", point: "consigne", type: "consigne", verdict: "derive", gravite: "majeure", passe: 0, chaine: "RI-3" },
  { ts: "2026-11-02T09:00:00Z", ev: "relecture", id: "RI-4", point: "fin-de-tour", type: "etude", verdict: "derive", gravite: "majeure", passe: 0, chaine: "RI-4" },
  { ts: "2026-11-03T09:00:00Z", ev: "relecture", id: "RI-5", point: "fin-de-tour", type: "etude", verdict: "derive", gravite: "bloquante", passe: 0, chaine: "RI-5" },
  { ts: "2026-11-04T09:00:00Z", ev: "confirmation", id: "RI-5", confirme: false },
  { ts: "2026-11-05T09:00:00Z", ev: "relecture", id: "RI-6", point: "fin-de-tour", type: "autre", verdict: "derive", gravite: "mineure", passe: 0, chaine: "RI-6" },
  { ts: "2026-11-06T09:00:00Z", ev: "relecture", id: "RI-7", point: "fin-de-tour", type: "autre", verdict: "sert", gravite: "majeure", passe: 0, chaine: "RI-7" },
]));
ecrire(join(R, "todo", "observabilite", "fiches-agents.jsonl"), jsonl([
  { ts: "2026-11-15T10:00:00Z", type: "verificateur", duree_s: 10, jetons_entree: 1000, jetons_sortie: 100 },
  { ts: "2026-11-16T10:00:00Z", type: "relecteur", duree_s: 20, jetons_entree: 2000, jetons_sortie: 200 },
  { ts: "2026-11-17T10:00:00Z", type: "campagne", duree_s: 500, jetons_entree: 99999, jetons_sortie: 9999 },
]));

const avant = (d) => JSON.stringify(readdirSync(d, { recursive: true }).sort());

console.log("premier-coup-juste.test.mjs");

// ───────────────────────── le classement ─────────────────────────
check("normaliser : sans accents, sans casse, apostrophes en espaces", () => {
  egal(normaliser("N’explique RIEN à l'usager é"), "n explique rien a l usager e");
});
check("VERT : parole du porteur citée + marque d'intention → intention par les mots", () => {
  const c = classerRetour([{ titre: "t", contenu: "Le porteur : « ce n'est pas ça ». Intention manquée." }]);
  egal([c.classe, c.regle], ["intention", "mots"]);
});
check("VERT : classe de la liste fermée, sur un événement postérieur à la création", () => {
  const c = classerRetour([{ titre: "t", contenu: "x" }, { ev: "maj", classe: "recommandation-hors-usager" }]);
  egal([c.classe, c.regle, c.indices], ["intention", "classe", ["recommandation-hors-usager"]]);
});
check("VERT : classe_a_creer.cle de la liste fermée", () => {
  egal(classerRetour([{ titre: "t", classe_a_creer: { cle: "suite-de-formation-sans-progression" } }]).classe, "intention");
});
check("ROUGE : un refus de forme sans marque d'intention n'est pas compté, il est rangé « forme »", () => {
  const c = classerRetour([{ titre: "t", contenu: "Le porteur a refusé la page : « les colonnes ne sont pas alignées »." }]);
  egal(c.classe, "forme");
});
check("ROUGE : une marque d'intention sans refus du porteur ne compte pas", () => {
  egal(classerRetour([{ titre: "t", contenu: "L'intention de ce produit est décrite ici." }]).classe, null);
});
check("ROUGE : une classe hors liste fermée ne compte pas", () => {
  egal(classerRetour([{ titre: "t", contenu: "x", classe: "oracle-faux-positif" }]).classe, null);
});
check("ROUGE : « usage » ou « manque » seuls ne sont pas une marque d'intention", () => {
  egal(classerRetour([{ titre: "t", contenu: "Le porteur : « il manque un usage de la page »." }]).classe, "forme");
});

// ───────────────────────── la lecture ─────────────────────────
check("lireRestitutions : racine + dossier de mois, hors README, hors old, hors non-synthèse, hors sidecar", () => {
  const r = lireRestitutions(R);
  egal(r.map((x) => x.mois).sort(), ["2026-10", "2026-10", "2026-11"]);
});
check("lireRestitutions : un lien « Livré » vers un autre fichier compte, le lien vers elle-même non", () => {
  const r = lireRestitutions(R).find((x) => x.nom.includes("20261003a"));
  egal(r.livres_lies, 1);
});
check("lireRetours : un par identifiant, `maj` sans création ignoré, date = date_demande sinon ts", () => {
  const r = lireRetours(R);
  egal(r.map((x) => x.id), ["TF-9001", "TF-9002", "TF-9003", "TF-9004", "TF-9005", "TF-9007", "TF-9008"]);
  egal(r.find((x) => x.id === "TF-9007").mois, "2026-10");
});
check("lireRelectures : consigne écartée, chaîne comptée une fois, confirmation « faux » retire l'écart", () => {
  const t = lireRelectures(R);
  egal(t.map((x) => x.id).sort(), ["RI-1", "RI-2", "RI-4", "RI-5", "RI-6", "RI-7"]);
  egal(t.filter((x) => x.ecart).map((x) => x.id).sort(), ["RI-1", "RI-4"]);
});

// ───────────────────────── le calcul ─────────────────────────
const res = mesurer({ racine: R });
const oct = res.mois.find((m) => m.mois === "2026-10"), nov = res.mois.find((m) => m.mois === "2026-11");
check("plage par défaut : du premier au dernier mois des sources", () => { egal([res.depuis, res.jusqua], ["2026-10", "2026-11"]); });
check("octobre : 2 remis, 2 repris pour intention (TF-9001 mots, TF-9007 mots), taux 0", () => {
  egal([oct.remis, oct.repris_intention, oct.premier_coup_juste], [2, 2, 0]);
  egal(oct.reprises.map((r) => r.id), ["TF-9001", "TF-9007"]);
});
check("octobre : le refus de forme TF-9002 est montré à part, avec sa borne basse", () => {
  egal([oct.repris_forme_non_comptes, oct.premier_coup_juste_toutes_causes], [1, null]);
});
check("novembre : 1 remis, 2 repris (classes) > remis → n/d, jamais un taux négatif", () => {
  egal([nov.remis, nov.repris_intention, nov.premier_coup_juste], [1, 2, null]);
});
check("tours relus : octobre 2 tours (RI-1, RI-2), taux sur tours relus 0, 1 écart relevé avant remise (RI-1) à part des reprises du porteur", () => {
  egal([oct.tours_relus, oct.premier_coup_juste_tours_relus, oct.ecarts_releves_avant_remise], [2, 0, 1]);
});
check("--depuis / --jusqua bornent la plage, mois vide compris", () => {
  const r = mesurer({ racine: R, depuis: "2026-09", jusqua: "2026-12" });
  egal(r.mois.map((m) => m.mois), ["2026-09", "2026-10", "2026-11", "2026-12"]);
  egal([r.mois[0].remis, r.mois[0].premier_coup_juste, r.mois[3].remis], [0, null, 0]);
});
check("plageDeMois : l'année change sans trou", () => {
  egal(plageDeMois("2026-11", "2027-02"), ["2026-11", "2026-12", "2027-01", "2027-02"]);
});
check("formaterTexte : nomme la règle par mots-clés et liste les reprises avec leur source", () => {
  const t = formaterTexte(res);
  if (!/MOTS-CLÉS/.test(t) || !/TF-9001/.test(t) || !/Produit-00 - RETOURS/.test(t)) throw new Error("texte incomplet");
});

// ───────────────────────── le coût ─────────────────────────
check("coût : un mois sans fiche se dit non relevé, seuls verificateur et relecteur s'additionnent", () => {
  const c = coutParMois(R, res.mois);
  egal(c.mois[0], { mois: "2026-10", releve: false });
  egal([c.mois[1].agents_relecture, c.mois[1].jetons_entree, c.mois[1].jetons_sortie, c.mois[1].duree_s], [2, 3000, 300, 30]);
});
check("coût : le rattachement au test du lecteur est dit impossible, avec sa raison et ce qu'il faut ajouter", () => {
  const c = coutParMois(R, res.mois);
  egal(c.rattachable_au_test_du_lecteur, false);
  if (!c.raison || !c.ajout_necessaire) throw new Error("raison ou ajout absents");
});

// ───────────────────────── la ligne de commande ─────────────────────────
const lancer = (...a) => spawnSync(process.execPath, [SCRIPT, "--racine", R, ...a], { encoding: "utf8" });
check("CLI --json --cout --reperes : exit 0, JSON lisible, repères classés", () => {
  const p = lancer("--json", "--cout", "--reperes", "TF-9003,TF-9002,TF-0000");
  egal(p.status, 0, p.stderr);
  const j = JSON.parse(p.stdout);
  egal(j.mois.length, 2);
  egal(j.reperes.map((r) => r.classe), ["intention", "forme", "absent du registre"]);
  egal(j.cout.rattachable_au_test_du_lecteur, false);
});
check("CLI texte : exit 0", () => { const p = lancer(); egal(p.status, 0, p.stderr); if (!/Premier coup juste/.test(p.stdout)) throw new Error("titre absent"); });
check("CLI : --depuis mal formé → exit 2", () => { egal(lancer("--depuis", "2026-13").status, 2); });
check("CLI : --depuis postérieur à --jusqua → exit 2", () => { egal(lancer("--depuis", "2026-12", "--jusqua", "2026-10").status, 2); });
check("CLI : option inconnue → exit 2", () => { egal(lancer("--bidon").status, 2); });
check("CLI : racine sans sources → exit 1, message sur stderr", () => {
  const vide = join(T, "vide"); mkdirSync(vide);
  const p = spawnSync(process.execPath, [SCRIPT, "--racine", vide], { encoding: "utf8" });
  egal(p.status, 1);
  if (!/source absente/.test(p.stderr)) throw new Error(p.stderr);
});
check("lecture seule : la racine lue est identique après toutes les commandes", () => {
  const a = avant(R);
  lancer("--json", "--cout");
  egal(avant(R), a);
  if (!statSync(R).isDirectory()) throw new Error("racine disparue");
});

// ───────────────────────── les captures d'ISTO 3.2 (vague A) ─────────────────────────
const VIDE = mkdtempSync(join(T, "utilisateur-vide-"));
check("ROUGE — sans aucun message gardé : une ligne le dit, la clé captures le porte, et la mesure existante est inchangée", () => {
  const p = lancer("--json", "--utilisateur", VIDE);
  egal(p.status, 0, p.stderr);
  const j = JSON.parse(p.stdout);
  const { retours, ...attendu } = mesurer({ racine: R });
  egal({ depuis: j.depuis, jusqua: j.jusqua, mois: j.mois }, { depuis: attendu.depuis, jusqua: attendu.jusqua, mois: attendu.mois }, "mesure existante");
  egal(Object.keys(j), ["version", "depuis", "jusqua", "mois", "captures", "fil"]);   // lot M : la clé `fil` s'ajoute, rien d'autre ne bouge
  egal(j.captures.messages_gardes, 0);
  if (!/aucun message gardé/.test(j.captures.ligne)) throw new Error(`ligne : ${j.captures.ligne}`);
  const t = lancer("--utilisateur", VIDE);
  egal(t.status, 0, t.stderr);
  // Test du lecteur du 23/12/2026 : le bloc des captures se lit avec les indicateurs, avant le détail des reprises ; retiré, le texte est celui d'avant.
  const sans = formaterTexte(mesurer({ racine: R })).split("\n");
  // Lot M : le bloc « Fil et coût » (lignes contiguës, une ligne vide avant lui) s'ajoute lui aussi ; retiré, le texte est celui d'avant.
  const brut = t.stdout.replace(/\r?\n$/, "").split("\n");
  const debutFil = brut.findIndex((l) => /^Fil et coût \(ISTO 3\.2/.test(l));
  if (debutFil < 1) throw new Error("le bloc « Fil et coût » est absent du texte");
  let finFil = debutFil; while (finFil < brut.length && brut[finFil].trim() !== "") finFil++;
  const avec = [...brut.slice(0, debutFil - 1), ...brut.slice(finFil)];
  const i = avec.findIndex((l) => /^Captures \(ISTO 3\.2\) : aucun message gardé/.test(l));
  if (i < 1) throw new Error(`ligne des captures absente : ${avec.slice(-3).join(" | ")}`);
  egal(avec.filter((l) => /^Captures \(ISTO 3\.2\)/.test(l)).length, 1, "une seule ligne ajoutée");
  egal([...avec.slice(0, i - 1), ...avec.slice(i + 1)], sans, "le texte de la mesure existante a changé");
  const reprises = avec.findIndex((l) => /^Reprises de /.test(l));
  if (reprises < 0) throw new Error("la recette attend au moins un mois avec des reprises");
  if (i > reprises) throw new Error("le bloc des captures arrive après le détail des reprises");
});
// Un poste fabriqué : 10 tours de travail en novembre 2026, une capture chacun, 8 à l'heure, 2 en retard, 1 entièrement déduite.
const U = mkdtempSync(join(T, "utilisateur-"));
{
  const session = "11cccccc-0000-4000-8000-000000000001";
  const ECRIT = "C:\\dev\\projet-essai\\src\\page.js";
  const jour = (i) => new Date(`2026-11-${String(5 + i).padStart(2, "0")}T10:00:00.000Z`);
  const t = join(U, "transcripts", `${session}.jsonl`);
  mkdirSync(join(U, "transcripts"), { recursive: true });
  const entrees = [];
  for (let i = 0; i < 10; i++) {
    entrees.push({ type: "user", timestamp: new Date(jour(i).getTime() - 650).toISOString(), entrypoint: "cli", message: { role: "user", content: `demande ${i}` } });
    entrees.push({ type: "assistant", timestamp: new Date(jour(i).getTime() + 120000).toISOString(), message: { id: `r${i}`, role: "assistant", content: [{ type: "tool_use", id: `w${i}`, name: "Write", input: { file_path: ECRIT, content: "x" } }] } });
  }
  writeFileSync(t, entrees.map((e) => JSON.stringify(e)).join("\n") + "\n");
  const captures = [];
  for (let i = 0; i < 10; i++) {
    const j = garderMessage({ message: `demande ${i}`, sessionId: session, transcript: t, projet: "C:\\dev\\projet-essai", env: { FORGE_UTILISATEUR_DIR: U }, maintenant: jour(i) }).id;
    captures.push({ v: 1, id: `C-11cccccc-${i + 1}`, ts: new Date(jour(i).getTime() + 60000).toISOString(), message: j, session, revision_de: null, entierement_deduite: i === 0, ordre: i < 8 ? "a_l_heure" : "en_retard" });
  }
  mkdirSync(join(U, "captures", "captures"), { recursive: true });
  writeFileSync(join(U, "captures", "captures", `${session}.jsonl`), captures.map((c) => JSON.stringify(c)).join("\n") + "\n");
}
check("VERT — avec des captures, la clé captures porte les comptes de capture.mjs --releve, et quelques lignes lisibles les rendent", () => {
  const p = lancer("--json", "--utilisateur", U);
  egal(p.status, 0, p.stderr);
  const j = JSON.parse(p.stdout);
  egal(j.captures, JSON.parse(JSON.stringify(releveCaptures(U))), "les comptes du relevé des captures");
  const nov = j.captures.mois.find((m) => m.mois === "2026-11");
  egal([nov.tours_de_travail, nov.captures, nov.a_l_heure, nov.en_retard, nov.entierement_deduites, nov.taux_a_l_heure_captures, nov.seuil], [10, 10, 8, 2, 1, 0.8, "tenu"]);
  const { retours, ...attendu } = mesurer({ racine: R });
  egal(j.mois, attendu.mois, "la mesure existante ne bouge pas quand des captures existent");
  const t = lancer("--utilisateur", U);
  egal(t.status, 0, t.stderr);
  if (!/Captures \(ISTO 3\.2/.test(t.stdout) || !/8 captures sur 10/.test(t.stdout) || !/2026-11[^\n]* tenu/.test(t.stdout)) throw new Error(t.stdout.split("\n").slice(-6).join(" | "));
});
check("VERT — sans --utilisateur, le dossier de l'utilisateur est FORGE_UTILISATEUR_DIR (ici jetable et vide) ; --utilisateur sans valeur → exit 2", () => {
  const p = lancer("--json");
  egal(p.status, 0, p.stderr);
  egal(JSON.parse(p.stdout).captures.messages_gardes, 0);
  egal(lancer("--utilisateur").status, 2);
});
check("lecture seule : le dossier de l'utilisateur lu est identique après les commandes", () => {
  const a = avant(U);
  lancer("--json", "--utilisateur", U); lancer("--utilisateur", U);
  egal(avant(U), a);
});

// ───────────────────────── le fil et le coût d'ISTO 3.2 (vague B, lot M) ─────────────────────────
// Un poste fabriqué, noms inventés : 2 mois (2026-12, 2027-01), 6 livrables réels (A, B, D, E ont un fil), 1 rejeu à écart connu (C), des fiches d'agents qui
// couvrent une partie des passes. Chaque nombre attendu se recompte à la main dans le commentaire de son cas.
const S1 = "aaaaaaaa-1111-4111-8111-111111111111", S2 = "bbbbbbbb-2222-4222-8222-222222222222";
const passe = (o) => ({ ev: "relecture", alerte: false, passe: 0, suite_de: null, projet: "projet-essai", ...o });
const lecteurL = (id, ts, fichier, session, extra = {}) => passe({ ts, id, point: "lecteur", type: "etude", resultat: "reussi", corrections: 0, chaine: id, session, fichier, ...extra });
const filL = (id, ts, test, fichier, session, c, extra = {}) => passe({ ts, id, point: "fil", type: "etude", test, promesses_non_tenues: c[0], orphelins: c[1], liens_qui_ne_tiennent_pas: c[2], elements_livres: 5, chaine: id, session, fichier, ...extra });
const ficheL = (o) => ({ schema: "pilot/fiches-agents@1", session_source: "hook", modele: "claude-sonnet-5-5", effort: "medium", appels_outils: 2, cause_fin: "fini", projet: "digit-ai-factory", partielle: false, lacunes: [], ...o });
function poste(nom, passes, fiches) {
  const r = join(T, nom);
  ecrire(join(r, "output", "04-plans", nomS("Fil", "20261228a")), synth(""));
  ecrire(join(r, "todo", "TODO.jsonl"), jsonl([{ ...base, id: "TF-9101", date_demande: "2026-12-29", titre: "un retour", contenu: "x" }]));
  ecrire(join(r, "todo", "relectures-intention.jsonl"), jsonl(passes));
  if (fiches) ecrire(join(r, "todo", "observabilite", "fiches-agents.jsonl"), jsonl(fiches));
  return r;
}
const PASSES = [
  lecteurL("RI-L1", "2026-12-28T10:00:00Z", "C:/essai/A.md", S1),
  filL("RI-F1", "2026-12-28T10:20:00Z", "RI-L1", "C:/essai/A.md", S1, [1, 0, 0]),
  lecteurL("RI-L2", "2026-12-29T10:00:00Z", "C:/essai/B.md", S2),
  filL("RI-F2", "2026-12-29T10:20:00Z", "RI-L2", "c:\\essai\\b.md", S2, [0, 0, 0], { agent_id: "agent-f2" }),
  lecteurL("RJ-L", "2026-12-30T09:00:00Z", "C:/essai/C.md", S1, { rejeu: true }),
  filL("RJ-F", "2026-12-30T09:20:00Z", "RJ-L", "C:/essai/C.md", S1, [2, 1, 1], { rejeu: true }),
  lecteurL("RI-L3", "2027-01-04T10:00:00Z", "C:/essai/D.md", S1),
  filL("RI-F3", "2027-01-04T10:20:00Z", "RI-L3", "C:/essai/D.md", S1, [0, 2, 1]),
  filL("RI-F4", "2027-01-05T15:00:00Z", null, "C:/essai/E.md", S2, [0, 0, 0]),
];
const FICHES = [
  ficheL({ ts: "2026-12-28T09:55:00Z", session: "aaaaaaaa", agent_id: "ag-1", type: "relecteur", duree_s: 120, jetons_entree: 50000, jetons_sortie: 1000 }),
  ficheL({ ts: "2026-12-28T10:15:00Z", session: "aaaaaaaa", agent_id: "ag-2", type: "verificateur", duree_s: 300, jetons_entree: 70000, jetons_sortie: 2000 }),
  ficheL({ ts: "2026-12-01T00:00:00Z", session: "zzzzzzzz", agent_id: "agent-f2", type: "relecteur", duree_s: 600, jetons_entree: 30000, jetons_sortie: 500 }),
  ficheL({ ts: "2026-12-29T09:58:00Z", session: "bbbbbbbb", agent_id: "ag-4", type: "campagne", duree_s: 900, jetons_entree: 9000000, jetons_sortie: 90000 }),
  ficheL({ ts: "2027-01-04T09:50:00Z", session: "aaaaaaaa", agent_id: "ag-5", type: "relecteur", duree_s: 60, jetons_entree: null, jetons_sortie: null }),
  ficheL({ ts: "2027-01-04T10:19:00Z", session: "aaaaaaaa", agent_id: "ag-6", type: "verificateur", duree_s: 240, jetons_entree: 40000, jetons_sortie: 2000 }),
  ficheL({ ts: "2027-01-05T11:00:00Z", session: "bbbbbbbb", agent_id: "ag-7", type: "relecteur", duree_s: 100, jetons_entree: 5000, jetons_sortie: 100 }),
];
const R2 = poste("pilot-fil", PASSES, FICHES);
const MOIS2 = [{ mois: "2026-12", repris_intention: 1 }, { mois: "2027-01", repris_intention: 0 }];
const fil2 = () => PCJ.mesurerFil({ racine: R2, mois: MOIS2, captures: { erreur: "essai" }, parc: null });
const mois = (f, m) => f.mois.find((x) => x.mois === m);

// — les ruptures relevées avant remise —
check("VERT — décembre : 2 passes du fil réelles, 1 promesse non tenue, 0 orphelin, 0 lien ; 2 livrables ; à côté des reprises après remise du relevé", () => {
  const d = mois(fil2(), "2026-12");
  egal([d.passes_du_fil, d.livrables, d.promesses_non_tenues, d.orphelins, d.liens_qui_ne_tiennent_pas, d.ruptures, d.passes_avec_rupture, d.sans_test_lie], [2, 2, 1, 0, 0, 1, 1, 0]);
  egal([d.etat_ruptures, d.reprises_apres_remise], ["mesuré", 1]);
});
check("VERT — janvier 2027 (l'année change) : 2 passes du fil dont 1 sans test lié, 0 promesse, 2 orphelins, 1 lien qui ne tient pas", () => {
  const j = mois(fil2(), "2027-01");
  egal([j.passes_du_fil, j.livrables, j.promesses_non_tenues, j.orphelins, j.liens_qui_ne_tiennent_pas, j.ruptures, j.passes_avec_rupture, j.sans_test_lie], [2, 2, 0, 2, 1, 3, 1, 1]);
});
check("ROUGE — le rejeu à écart connu ne compte ni dans les ruptures réelles ni dans les livrables ; il se compte à part (2 lignes, 1 test, 1 passe du fil, 4 ruptures)", () => {
  const d = mois(fil2(), "2026-12");
  egal(d.ruptures, 1, "les 4 ruptures du rejeu ne sont pas réelles");
  egal(d.rejeux, { lignes: 2, tests: 1, passes_fil: 1, ruptures: 4, promesses_non_tenues: 2, orphelins: 1, liens_qui_ne_tiennent_pas: 1 });
  egal(mois(fil2(), "2027-01").rejeux.lignes, 0);
});
check("ROUGE — un mois sans aucune passe du fil dit « sans mesure », jamais zéro", () => {
  const f = PCJ.mesurerFil({ racine: R2, mois: [{ mois: "2026-11", repris_intention: 0 }, ...MOIS2], captures: { erreur: "essai" }, parc: null });
  const n = mois(f, "2026-11");
  egal([n.etat_ruptures, n.ruptures, n.promesses_non_tenues, n.orphelins, n.liens_qui_ne_tiennent_pas, n.passes_du_fil], ["sans mesure", null, null, null, null, 0]);
  egal(n.reprises_apres_remise, 0, "les reprises après remise du relevé existant restent un compte mesuré");
});
check("ROUGE — un registre sans aucune passe du fil : toutes les valeurs du fil sont « sans mesure », le seuil du fil aussi", () => {
  const vide = poste("pilot-sans-fil", [lecteurL("RI-L1", "2026-12-28T10:00:00Z", "C:/essai/A.md", S1)], null);
  const f = PCJ.mesurerFil({ racine: vide, mois: [MOIS2[0]], captures: { erreur: "essai" }, parc: null });
  egal(mois(f, "2026-12").etat_ruptures, "sans mesure");
  const s = f.seuils.find((x) => x.id === "fil");
  egal([s.verdict, s.livrables_testes, s.ruptures_dans_les_20_premiers], ["sans mesure", 0, null], "sans passe du fil, les ruptures du seuil sont « sans mesure », pas zéro");
  if (!/sans mesure/.test(PCJ.formaterFil(f).split("\n").find((l) => /^ {2}2\. /.test(l)))) throw new Error("la ligne du seuil du fil ne dit pas « sans mesure »");
});

// — les captures qui portent un fil —
const UF = U;
{
  // 3 des 10 captures de novembre 2026 portent un fil : un envoi de fil par capture 1, 2 et 3.
  const dossier = join(UF, "captures", "fils");
  mkdirSync(dossier, { recursive: true });
  writeFileSync(join(dossier, "11cccccc-0000-4000-8000-000000000001.jsonl"), [1, 2, 3].map((n) => JSON.stringify({ v: 1, id: `F-11cccccc-${n}`, ts: "2026-11-06T10:00:00.000Z", type: "fil", capture: `C-11cccccc-${n}` })).join("\n") + "\n");
}
check("VERT — captures qui portent un fil : 3 sur 10 en novembre, lues dans le relevé de capture.mjs, et le fil des captures dit « sans mesure » quand aucune capture n'existe", () => {
  const f = PCJ.mesurerFil({ racine: R2, mois: [{ mois: "2026-11", repris_intention: 0 }], captures: releveCaptures(UF), parc: null });
  egal([mois(f, "2026-11").captures, mois(f, "2026-11").captures_avec_fil], [10, 3]);
  const sans = PCJ.mesurerFil({ racine: R2, mois: [{ mois: "2026-11", repris_intention: 0 }], captures: releveCaptures(VIDE), parc: null });
  egal([mois(sans, "2026-11").captures, mois(sans, "2026-11").captures_avec_fil, mois(sans, "2026-11").etat_captures], [null, null, "sans mesure"]);
  const erreur = PCJ.mesurerFil({ racine: R2, mois: [{ mois: "2026-11", repris_intention: 0 }], captures: { erreur: "illisible" }, parc: null });
  egal(mois(erreur, "2026-11").etat_captures, "sans mesure");
});

// — le coût des passes de relecteur —
check("VERT — coût de décembre : 4 passes, 1 sans fiche (« coût inconnu », pas zéro), 3 à coût connu : jetons 51 000 + 72 000 + 30 500, médiane 51 000, 17 minutes", () => {
  const c = mois(fil2(), "2026-12").cout;
  egal([c.passes, c.passes_sans_fiche, c.passes_jetons_connus, c.passes_minutes_connues], [4, 1, 3, 3]);
  egal([c.jetons_total, c.mediane_jetons_par_passe, c.minutes_total], [153500, 51000, 17]);
});
check("VERT — le rattachement : l'identifiant d'agent d'abord (une fiche d'une autre session et d'un autre jour), puis la session et l'heure (la dernière fiche non prise, 60 min au plus avant la passe)", () => {
  const r = PCJ.rattacherFiches(PCJ.lirePassesDuFil(R2).filter((p) => !p.rejeu), PCJ.lireFiches(R2).fiches);
  const par = (id) => r.get(id);
  egal([par("RI-F2").rattachement, par("RI-F2").fiche.agent_id], ["agent_id", "agent-f2"]);
  egal([par("RI-L1").rattachement, par("RI-L1").fiche.agent_id], ["session_heure", "ag-1"]);
  egal([par("RI-F1").rattachement, par("RI-F1").fiche.agent_id], ["session_heure", "ag-2"]);
});
check("ROUGE — une passe sans fiche : « coût inconnu » — la fiche d'un agent de campagne de la même session ne se rattache pas (seuls relecteur et verificateur), une fiche à 4 h ne se rattache pas", () => {
  const r = PCJ.rattacherFiches(PCJ.lirePassesDuFil(R2).filter((p) => !p.rejeu), PCJ.lireFiches(R2).fiches);
  egal([r.get("RI-L2").fiche, r.get("RI-L2").rattachement], [null, null]);
  egal([r.get("RI-F4").fiche, r.get("RI-F4").rattachement], [null, null]);
});
check("ROUGE — une fiche ne sert qu'une passe : deux passes de la même session pour une seule fiche, la seconde est « coût inconnu »", () => {
  const passes = [lecteurL("RI-X1", "2026-12-28T10:00:00Z", "C:/essai/X.md", S1), lecteurL("RI-X2", "2026-12-28T10:05:00Z", "C:/essai/Y.md", S1)].map((p) => ({ id: p.id, ts: p.ts, session: p.session, agent_id: null, rejeu: false }));
  const r = PCJ.rattacherFiches(passes, [ficheL({ ts: "2026-12-28T09:59:00Z", session: "aaaaaaaa", agent_id: "ag-9", type: "relecteur", duree_s: 60, jetons_entree: 100, jetons_sortie: 10 })]);
  egal([r.get("RI-X1").rattachement, r.get("RI-X2").rattachement], ["session_heure", null]);
});
check("coût de janvier : une fiche sans jetons (jetons « inconnus », minutes connues), une passe sans fiche ; la médiane ne porte que le coût connu (42 000)", () => {
  const c = mois(fil2(), "2027-01").cout;
  egal([c.passes, c.passes_sans_fiche, c.passes_jetons_connus, c.passes_minutes_connues], [3, 1, 1, 2]);
  egal([c.jetons_total, c.mediane_jetons_par_passe, c.minutes_total], [42000, 42000, 5]);
});
check("par livrable : décembre 1 livrable au coût complet (123 000 jetons, 7 minutes) et 1 partiel ; janvier 1 partiel et 1 inconnu, médiane par livrable « sans mesure »", () => {
  const d = mois(fil2(), "2026-12").cout.livrables, j = mois(fil2(), "2027-01").cout.livrables;
  egal([d.total, d.cout_complet, d.cout_partiel, d.cout_inconnu, d.mediane_jetons_par_livrable], [2, 1, 1, 0, 123000]);
  egal([j.total, j.cout_complet, j.cout_partiel, j.cout_inconnu, j.mediane_jetons_par_livrable], [2, 0, 1, 1, null]);
});
check("ROUGE — sans fichier de fiches : toutes les passes sont « coût inconnu », médiane « sans mesure », jamais zéro ; la lecture ne lève pas", () => {
  const p = poste("pilot-sans-fiches", PASSES, null);
  const f = PCJ.mesurerFil({ racine: p, mois: MOIS2, captures: { erreur: "essai" }, parc: null });
  const c = mois(f, "2026-12").cout;
  egal([c.passes, c.passes_sans_fiche, c.passes_jetons_connus, c.jetons_total, c.mediane_jetons_par_passe], [4, 4, 0, null, null]);
  egal(f.cout_source.fiches, "absent");
});
// — un agent repris : ses fiches sont cumulatives (« la dernière ligne d'un agent_id fait foi », lib-fiches-agents.mjs) —
// Le test du lecteur en 2 envois reprend le MÊME agent : sa 2e fiche mesure les 2 passes. Le coût d'une passe est celui de sa seule course.
// Agent « ag-r » : 1er arrêt 70 000 + 2 000 jetons en 30 s ; 2e arrêt, cumulé, 140 000 + 8 000 en 80 s. Passe 1 = 72 000 jetons, 0,5 min ;
// passe 2 = (140 000 − 70 000) + (8 000 − 2 000) = 76 000 jetons, 50 s. Total 148 000 (et non 72 000 + 148 000 = 220 000), médiane 74 000.
const REPRIS = [
  ficheL({ ts: "2026-12-28T10:00:00Z", session: "aaaaaaaa", agent_id: "ag-r", type: "relecteur", duree_s: 30, jetons_entree: 70000, jetons_sortie: 2000 }),
  ficheL({ ts: "2026-12-28T10:10:00Z", session: "aaaaaaaa", agent_id: "ag-r", type: "relecteur", duree_s: 80, jetons_entree: 140000, jetons_sortie: 8000 }),
];
const passesReprises = (extra) => [
  lecteurL("RI-R1", "2026-12-28T10:02:00Z", "C:/essai/R.md", S1, extra),
  filL("RI-R2", "2026-12-28T10:12:00Z", "RI-R1", "C:/essai/R.md", S1, [1, 0, 0], extra),
];
const coutRepris = (nom, extra, fiches = REPRIS) => mois(PCJ.mesurerFil({ racine: poste(nom, passesReprises(extra), fiches), mois: [MOIS2[0]], captures: { erreur: "essai" }, parc: null }), "2026-12").cout;
check("ROUGE — un agent repris en 2 envois, passes qui portent son identifiant : la 2e passe coûte sa seule course (76 000), pas le cumul (148 000)", () => {
  const c = coutRepris("pilot-repris-id", { agent_id: "ag-r" });
  egal([c.passes, c.passes_jetons_connus, c.jetons_total, c.mediane_jetons_par_passe, c.minutes_total], [2, 2, 148000, 74000, 1.3]);
  egal([c.rattachement.agent_id, c.rattachement.session_heure], [2, 0]);
  egal(c.livrables.mediane_jetons_par_livrable, 148000, "le livrable coûte ses 2 courses, une fois chacune");
});
check("ROUGE — le même agent repris, passes sans identifiant (rattachement par session et heure) : mêmes coûts, 72 000 puis 76 000", () => {
  const c = coutRepris("pilot-repris-heure", {});
  egal([c.passes, c.passes_jetons_connus, c.jetons_total, c.mediane_jetons_par_passe], [2, 2, 148000, 74000]);
  egal([c.rattachement.agent_id, c.rattachement.session_heure], [0, 2]);
});
check("ROUGE — un cumul qui recule, ou une fiche sans jetons avant la reprise : la course est « coût inconnu », jamais négative ni zéro ; les minutes connues restent comptées", () => {
  const recule = [REPRIS[0], { ...REPRIS[1], jetons_entree: 60000 }];
  const c = coutRepris("pilot-repris-recule", { agent_id: "ag-r" }, recule);
  egal([c.passes, c.passes_jetons_connus, c.cout_inconnu, c.jetons_total, c.mediane_jetons_par_passe], [2, 1, 1, 72000, 72000]);
  egal(c.passes_minutes_connues, 2);
  const sans = [{ ...REPRIS[0], jetons_entree: null, jetons_sortie: null }, REPRIS[1]];
  const d = coutRepris("pilot-repris-sans-jetons", { agent_id: "ag-r" }, sans);
  egal([d.passes_jetons_connus, d.cout_inconnu, d.jetons_total], [0, 2, null], "sans le cumul d'avant, la course de la reprise ne se calcule pas");
});
check("VERT — coursesDesFiches : la 1re ligne d'un agent est gardée telle quelle, les suivantes rendent la différence ; un agent d'une seule ligne est inchangé ; l'entrée n'est pas modifiée", () => {
  const seul = ficheL({ ts: "2026-12-28T09:00:00Z", session: "aaaaaaaa", agent_id: "ag-s", type: "relecteur", duree_s: 45, jetons_entree: 5000, jetons_sortie: 100 });
  const entree = [REPRIS[1], seul, REPRIS[0]], copie = JSON.stringify(entree);
  const r = PCJ.coursesDesFiches(entree);
  egal(r.map((f) => [f.agent_id, f.jetons_entree, f.jetons_sortie, f.duree_s]), [["ag-s", 5000, 100, 45], ["ag-r", 70000, 2000, 30], ["ag-r", 70000, 6000, 50]]);
  egal(JSON.stringify(entree), copie);
});
check("médiane : nombre pair = moyenne des deux du milieu, liste vide = null", () => {
  egal([PCJ.mediane([3, 1, 2]), PCJ.mediane([1, 2, 3, 4]), PCJ.mediane([])], [2, 2.5, null]);
});

// — les produits dont la capture porte un fil (comptes, jamais un nom) —
const PARC = join(T, "parc");
{
  const cap = (corps) => `# Capture\n\n## Les pièces\n\n| a | b |\n\n${corps}`;
  const section = (ligne) => `## Le fil\n\n| N° | Partie prenante |\n|---|---|\n${ligne}\n\n## La mesure d'usage\n`;
  ecrire(join(PARC, "Produit-00", "forge", "CAPTURE.md"), cap(section("| F1 | Une partie prenante | usage |")));
  ecrire(join(PARC, "Produit-01", "forge", "CAPTURE.md"), cap(section("| *(à remplir)* | — | — |")));
  ecrire(join(PARC, "Produit-02", "forge", "CAPTURE.md"), cap(`## Le fil\n\nrien\n\n## La mesure d'usage\n\n| F1 | ailleurs | x |\n`));
  ecrire(join(PARC, "Produit-03", "README.md"), "pas de capture\n");
  mkdirSync(join(PARC, "Produit-04", "forge", "CAPTURE.md"), { recursive: true });
  ecrire(join(PARC, "_wt-lot", "forge", "CAPTURE.md"), cap(section("| F1 | arbre lié | usage |")));
  ecrire(join(PARC, ".cache", "forge", "CAPTURE.md"), cap(section("| F1 | dossier caché | usage |")));
}
// Double sens, intégration de la vague B : le relevé lit le fil d'une capture par `oracles/lib-fil-capture.mjs`, comme l'ouverture, à la tolérance de la règle T9 de
// forge-conception. Un identifiant en gras sous un titre numéroté compte « avec fil » (la lecture d'avant le comptait « sans fil » : `lib-fil-capture.test.mjs` la rejoue) ;
// la même capture, son identifiant remplacé par le texte à remplir, reste « sans fil ».
check("ROUGE → VERT — produits : un identifiant en gras sous un titre numéroté (`## 3. Le fil`, `| **F1** |`) compte avec fil ; le même titre sans ligne F-n compte sans fil", () => {
  const parc = join(T, "parc-tolerance");
  const tolere = (ligne) => `# Capture\n\n## Les pièces\n\n| a | b |\n\n## 3. Le fil\n\n| N° | Partie prenante |\n|---|---|\n${ligne}\n\n## La mesure d'usage\n`;
  ecrire(join(parc, "Produit-10", "forge", "CAPTURE.md"), tolere("| **F1** | Une partie prenante | usage |"));
  ecrire(join(parc, "Produit-11", "forge", "CAPTURE.md"), tolere("| *(à remplir)* | — | — |"));
  const p = PCJ.produitsAvecFil(parc);
  egal([p.captures_de_produit, p.lisibles, p.avec_fil, p.sans_fil, p.illisibles], [2, 2, 1, 1, 0]);
});
check("VERT — produits : 4 captures de produit, 3 lisibles dont 1 avec une ligne F-n dans « Le fil » ; un arbre _wt-, un dossier caché et un produit sans capture ne comptent pas", () => {
  const p = PCJ.produitsAvecFil(PARC);
  egal([p.captures_de_produit, p.lisibles, p.avec_fil, p.sans_fil, p.illisibles], [4, 3, 1, 2, 1]);
  egal(p.etat, "mesuré");
  egal(Object.keys(p).sort(), ["avec_fil", "captures_de_produit", "etat", "illisibles", "lisibles", "sans_fil"], "aucune clé de nom ou de chemin");
});
check("ROUGE — une ligne F-n hors de la section « Le fil » ou la ligne modèle « (à remplir) » ne comptent pas (Produit-01 et Produit-02 sont sans fil)", () => {
  egal(PCJ.produitsAvecFil(PARC).avec_fil, 1);
});
check("ROUGE — un parc absent ou sans aucune capture de produit : « sans mesure », jamais zéro produit", () => {
  const a = PCJ.produitsAvecFil(join(T, "parc-absent")), b = PCJ.produitsAvecFil(join(PARC, "Produit-03"));
  egal([a.etat, a.avec_fil ?? null], ["sans mesure", null]);
  egal([b.etat, b.avec_fil ?? null], ["sans mesure", null]);
});

// — les seuils fixés d'avance —
check("seuil du fil : 4 livrables testés (< 20) → « indéterminé », avec les 4 ruptures déjà vues et le report d'un mois ; le rejeu n'y entre pas", () => {
  const s = fil2().seuils.find((x) => x.id === "fil");
  egal([s.livrables_testes, s.ruptures_dans_les_20_premiers, s.verdict], [4, 4, "indéterminé"]);
  if (!/reporte d'un mois/.test(s.suite)) throw new Error(`suite : ${s.suite}`);
});
const VINGT = (rupture) => Array.from({ length: 21 }, (_, i) => {
  const n = String(i + 1).padStart(2, "0"), ts = `2027-01-${String(2 + Math.floor(i / 3)).padStart(2, "0")}T${String(8 + (i % 3)).padStart(2, "0")}:00:00Z`;
  return filL(`RI-V${n}`, ts, null, `C:/essai/v${n}.md`, S1, rupture(i));
});
check("VERT — 20 livrables dont une rupture dans les 20 premiers → « tenu » ; ROUGE — 20 livrables sans rupture, la 21e en porte une → « non tenu » (les 20 premiers seulement)", () => {
  const tenu = poste("pilot-vingt-tenu", VINGT((i) => (i === 19 ? [0, 1, 0] : [0, 0, 0])), null);
  const non = poste("pilot-vingt-non", VINGT((i) => (i === 20 ? [0, 1, 0] : [0, 0, 0])), null);
  const m = [{ mois: "2027-01", repris_intention: 0 }];
  const a = PCJ.mesurerFil({ racine: tenu, mois: m, captures: { erreur: "essai" }, parc: null }).seuils.find((x) => x.id === "fil");
  const b = PCJ.mesurerFil({ racine: non, mois: m, captures: { erreur: "essai" }, parc: null }).seuils.find((x) => x.id === "fil");
  egal([a.livrables_testes, a.ruptures_dans_les_20_premiers, a.verdict], [21, 1, "tenu"]);
  egal([b.livrables_testes, b.ruptures_dans_les_20_premiers, b.verdict], [21, 0, "non tenu"]);
});
check("verdictFil / verdictCout : 19 → indéterminé, 20 → jugé ; médiane 59 999 tenue, 60 000 non tenue (« sous » = strictement), aucune valeur connue → sans mesure", () => {
  egal([PCJ.verdictFil({ livrables: 19, ruptures: 5 }), PCJ.verdictFil({ livrables: 20, ruptures: 0 }), PCJ.verdictFil({ livrables: 20, ruptures: 1 }), PCJ.verdictFil({ livrables: 0, ruptures: 0 })], ["indéterminé", "non tenu", "tenu", "sans mesure"]);
  egal([PCJ.verdictCout({ mediane: 59999, livrables: 20 }), PCJ.verdictCout({ mediane: 60000, livrables: 20 }), PCJ.verdictCout({ mediane: 10, livrables: 19 }), PCJ.verdictCout({ mediane: null, livrables: 30 })], ["tenu", "non tenu", "indéterminé", "sans mesure"]);
});
check("seuil du coût : 20 livrables testés et 21 passes du fil à 70 000 jetons → médiane 70 000, « non tenu » ; à 10 000 → « tenu » ; sous 20 livrables → « indéterminé » même sous 60 000", () => {
  const fiches = (jetons) => VINGT(() => [0, 0, 0]).map((p, i) => ficheL({ ts: new Date(Date.parse(p.ts) - 600000).toISOString(), session: "aaaaaaaa", agent_id: `ag-v${i}`, type: "relecteur", duree_s: 60, jetons_entree: jetons, jetons_sortie: 0 }));
  const m = [{ mois: "2027-01", repris_intention: 0 }];
  const cout = (nom, jetons) => PCJ.mesurerFil({ racine: poste(nom, VINGT(() => [0, 0, 0]), fiches(jetons)), mois: m, captures: { erreur: "essai" }, parc: null }).seuils.find((x) => x.id === "cout");
  const haut = cout("pilot-cout-haut", 70000), bas = cout("pilot-cout-bas", 10000);
  egal([haut.mois[0].mediane_jetons, haut.mois[0].verdict, haut.verdict], [70000, "non tenu", "non tenu"]);
  egal([bas.mois[0].mediane_jetons, bas.mois[0].verdict], [10000, "tenu"]);
  const peu = PCJ.mesurerFil({ racine: R2, mois: MOIS2, captures: { erreur: "essai" }, parc: null }).seuils.find((x) => x.id === "cout");
  egal(peu.mois.map((x) => [x.mois, x.mediane_jetons, x.verdict]), [["2026-12", 51000, "indéterminé"], ["2027-01", 42000, "indéterminé"]]);
});
check("seuil des captures : repris du relevé de capture.mjs (novembre 2026 : 8 sur 10 → tenu) ; sans captures → « sans mesure »", () => {
  const f = PCJ.mesurerFil({ racine: R2, mois: [{ mois: "2026-11", repris_intention: 0 }], captures: releveCaptures(UF), parc: null });
  const s = f.seuils.find((x) => x.id === "captures");
  egal([s.verdict, s.tours_de_travail, s.a_l_heure], ["tenu", 10, 8]);
  egal(PCJ.mesurerFil({ racine: R2, mois: MOIS2, captures: releveCaptures(VIDE), parc: null }).seuils.find((x) => x.id === "captures").verdict, "sans mesure");
});
check("les 3 seuils se disent dans l'ordre captures, fil, coût, chacun avec sa règle, et le relevé ne décide rien", () => {
  const f = fil2();
  egal(f.seuils.map((s) => s.id), ["captures", "fil", "cout"]);
  if (!/8 captures sur 10/.test(f.seuils[0].regle) || !/au moins 1 rupture/.test(f.seuils[1].regle) || !/60 000 jetons/.test(f.seuils[2].regle)) throw new Error(JSON.stringify(f.seuils.map((s) => s.regle)));
  if (!/ne décide rien/.test(PCJ.formaterFil(f))) throw new Error("le texte ne dit pas que le relevé ne décide rien");
});

// — la ligne de commande —
const lancerFil = (...a) => spawnSync(process.execPath, [SCRIPT, "--racine", R2, "--jusqua", "2027-01", "--utilisateur", VIDE, "--parc", PARC, ...a], { encoding: "utf8" });
check("CLI --json : la clé fil porte les mois, les seuils et les produits ; décembre rend 1 rupture et le coût connu ; le premier coup juste existant est inchangé", () => {
  const p = lancerFil("--json");
  egal(p.status, 0, p.stderr);
  const j = JSON.parse(p.stdout);
  egal(Object.keys(j), ["version", "depuis", "jusqua", "mois", "captures", "fil"]);
  egal(j.fil.mois.map((m) => m.mois), ["2026-12", "2027-01"]);
  egal([mois(j.fil, "2026-12").ruptures, mois(j.fil, "2026-12").cout.mediane_jetons_par_passe], [1, 51000]);
  egal([j.fil.produits.captures_de_produit, j.fil.produits.avec_fil], [4, 1]);
  egal(j.fil.seuils.map((s) => s.verdict), ["sans mesure", "indéterminé", "indéterminé"]);
  const { retours, ...attendu } = mesurer({ racine: R2, jusqua: "2027-01" });
  egal(j.mois, attendu.mois, "le premier coup juste ne bouge pas");
  egal(j.version, "1.2.0");
});
check("CLI texte : un bloc « Fil et coût » avant le détail des reprises, « sans mesure » et « coût inconnu » dits en toutes lettres, aucun nom de produit ni de livrable", () => {
  const p = lancerFil();
  egal(p.status, 0, p.stderr);
  const l = p.stdout.split("\n");
  const debut = l.findIndex((x) => /^Fil et coût \(ISTO 3\.2/.test(x)), reprises = l.findIndex((x) => /^Reprises de /.test(x));
  if (debut < 0 || (reprises >= 0 && debut > reprises)) throw new Error(`bloc mal placé : ${debut} / ${reprises}`);
  for (const attendu of [/sans mesure/, /coût inconnu/, /8 captures sur 10/, /au moins 1 rupture sur leurs 20 premiers livrables/, /médiane/, /indéterminé/, /Produits dont la capture porte un fil : 1 sur 3/])
    if (!attendu.test(p.stdout)) throw new Error(`absent du texte : ${attendu}`);
  if (/Produit-0|essai\/|essai\\/.test(p.stdout)) throw new Error("un nom de produit ou de livrable est entré au relevé");
  if (/Produit-0|essai/.test(lancerFil("--json").stdout)) throw new Error("un nom de produit ou de livrable est entré au JSON");
});
check("CLI : --parc sans valeur → exit 2 ; sans --parc, la racine du parc est FORGE_ROOT (ici jetable et vide : produits « sans mesure »)", () => {
  egal(spawnSync(process.execPath, [SCRIPT, "--racine", R2, "--parc"], { encoding: "utf8" }).status, 2);
  const p = spawnSync(process.execPath, [SCRIPT, "--racine", R2, "--jusqua", "2027-01", "--utilisateur", VIDE, "--json"], { encoding: "utf8" });
  egal(p.status, 0, p.stderr);
  egal(JSON.parse(p.stdout).fil.produits.etat, "sans mesure");
});
check("lecture seule : le poste fabriqué, les fiches et le parc sont identiques après les commandes du fil", () => {
  const a = [avant(R2), avant(PARC), avant(UF)];
  lancerFil("--json"); lancerFil();
  egal([avant(R2), avant(PARC), avant(UF)], a);
});

rmSync(T, { recursive: true, force: true });
console.log(`\n${pass} PASS, ${fail} FAIL — recette dans les deux sens (double sens : cas VERT et cas ROUGE)`);
process.exit(fail ? 1 : 0);
