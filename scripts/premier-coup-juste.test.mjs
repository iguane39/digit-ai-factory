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
import { releve as releveCaptures } from "./capture.mjs";
import { garderMessage } from "../oracles/hook-lexique.mjs";

// ISTO 3.2 : la mesure lit aussi le dossier de l'utilisateur ; sous recette, un dossier jetable et vide, jamais le vrai `~/.digit-ai`.
process.env.FORGE_UTILISATEUR_DIR = mkdtempSync(join(tmpdir(), "premier-coup-juste-u-"));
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
  egal(Object.keys(j), ["version", "depuis", "jusqua", "mois", "captures"]);
  egal(j.captures.messages_gardes, 0);
  if (!/aucun message gardé/.test(j.captures.ligne)) throw new Error(`ligne : ${j.captures.ligne}`);
  const t = lancer("--utilisateur", VIDE);
  egal(t.status, 0, t.stderr);
  // Test du lecteur du 23/12/2026 : le bloc des captures se lit avec les indicateurs, avant le détail des reprises ; retiré, le texte est celui d'avant.
  const sans = formaterTexte(mesurer({ racine: R })).split("\n");
  const avec = t.stdout.replace(/\r?\n$/, "").split("\n");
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

rmSync(T, { recursive: true, force: true });
console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
