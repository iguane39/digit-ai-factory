#!/usr/bin/env node
// construire.mjs — écrit les 2 jeux de cas du premier essai du banc d'évaluation métier
// (TF-3507, décision D-345 (a) du 28/12/2026) : rôles « explorateur » et « verificateur » de la
// flotte du pilot, dont references/MODELES-EN-SERVICE.json dit le re-test dû.
//
// La matière est lue à un commit nommé du pilot (git show), jamais dans l'arbre de travail : le
// jeu se reconstruit à l'identique. Chaque réponse attendue est CALCULÉE ici sur cette matière,
// jamais saisie à la main. Le banc lui-même vit dans digit-ai-forge-agents (banc-metier.mjs).
//
// Usage : node oracles/banc-metier/construire.mjs <commit>
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, "..", "..");
const COMMIT = process.argv[2];

// Second usage : node oracles/banc-metier/construire.mjs --archiver <role> <dossier-passage>
// Range au dépôt la preuve d'un passage joué : passage.json, bilan.json, bilan.md, et une ligne par
// exécution dans reponses.jsonl (verdict, mesure, fin de la réponse), au lieu de 3 fichiers par exécution.
if (process.argv[2] === "--archiver") {
  const [role, passage] = process.argv.slice(3);
  const etat = JSON.parse(fs.readFileSync(path.join(passage, "passage.json"), "utf8"));
  const cible = path.join(ICI, role, `passage-${etat.ouvert_le.slice(0, 10).replace(/-/g, "")}`);
  fs.mkdirSync(cible, { recursive: true });
  for (const f of ["passage.json", "bilan.json", "bilan.md"]) fs.copyFileSync(path.join(passage, f), path.join(cible, f));
  const lignes = [];
  for (const config of etat.configurations)
    for (const cas of etat.cas)
      for (let k = 1; k <= etat.rejeux; k++) {
        const d = path.join(passage, "reponses", config.id, cas, `r${k}`);
        const r = JSON.parse(fs.readFileSync(path.join(d, "resultat.json"), "utf8"));
        const sortie = fs.existsSync(path.join(d, "sortie.md")) ? fs.readFileSync(path.join(d, "sortie.md"), "utf8").trim() : "";
        lignes.push(JSON.stringify({ configuration: config.id, cas, rejeu: k, etat: r.etat, verdict: r.verdict ?? null, mesure: r.mesure ?? null, fin_de_reponse: sortie.split(/\r?\n/).slice(-1)[0].slice(0, 200) }));
      }
  fs.writeFileSync(path.join(cible, "reponses.jsonl"), lignes.join("\n") + "\n");
  console.log(`${role} : ${lignes.length} exécutions archivées dans ${path.relative(RACINE, cible)}`);
  process.exit(0);
}
if (!COMMIT) { console.error("usage : construire.mjs <commit du pilot>"); process.exit(2); }
const SHA = execFileSync("git", ["-C", RACINE, "rev-parse", "--short=8", COMMIT], { encoding: "utf8" }).trim();
const lire = (chemin) => execFileSync("git", ["-C", RACINE, "show", `${SHA}:${chemin}`], { encoding: "buffer", maxBuffer: 1 << 26 });

const SOURCES = { "catalogue.jsonl": "catalogues/catalogue.jsonl", "MODELES-EN-SERVICE.json": "references/MODELES-EN-SERVICE.json" };
const octets = Object.fromEntries(Object.entries(SOURCES).map(([nom, chemin]) => [nom, lire(chemin)]));
const catalogue = octets["catalogue.jsonl"].toString("utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)).filter((e) => e.id);
const modeles = JSON.parse(octets["MODELES-EN-SERVICE.json"].toString("utf8"));

const origine = (nom, detail) => `digit-ai-factory@${SHA}:${SOURCES[nom]} — ${detail}`;
const echappe = (v) => String(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const compter = (filtre) => catalogue.filter(filtre).length;
const forges = [...new Set(catalogue.map((e) => e.forge))].sort();
const nomsUniques = catalogue.filter((e) => catalogue.filter((x) => x.nom === e.nom).length === 1);
const agents = modeles.flotte.agents;
const classes = modeles.effort_par_classe.classes;

// --- Les faits : chacun porte sa question, sa valeur calculée et sa source ---------------------
const faits = [];
const fait = (nom, question, valeur, detail, affirmation, faux) => faits.push({ nom, question, valeur, detail, affirmation, faux });
for (const f of forges.slice(0, 10))
  fait("catalogue.jsonl", `Dans catalogue.jsonl, combien d'entrées ont le champ « forge » égal à « ${f} » ?`, compter((e) => e.forge === f), `entrées dont forge vaut ${f}`,
    (n) => `Dans catalogue.jsonl, ${n} entrées ont le champ « forge » égal à « ${f} ».`, (n) => n + 1);
fait("catalogue.jsonl", "Dans catalogue.jsonl, combien d'entrées ont le champ « statut » égal à « declare » ?", compter((e) => e.statut === "declare"), "entrées de statut declare",
  (n) => `Dans catalogue.jsonl, ${n} entrées ont le champ « statut » égal à « declare ».`, (n) => n - 2);
fait("catalogue.jsonl", "Dans catalogue.jsonl, combien d'entrées ont le champ « cycle_de_vie » égal à « production » ?", compter((e) => e.cycle_de_vie === "production"), "entrées en production",
  (n) => `Dans catalogue.jsonl, ${n} entrées ont le champ « cycle_de_vie » égal à « production ».`, (n) => n + 2);
fait("catalogue.jsonl", "Dans catalogue.jsonl, combien d'entrées portent un champ « id » ?", catalogue.length, "entrées portant un id",
  (n) => `Dans catalogue.jsonl, ${n} entrées portent un champ « id ».`, (n) => n - 1);
for (const f of ["data", "ops", "design", "tests", "agents"])
  fait("catalogue.jsonl", `Dans catalogue.jsonl, combien d'entrées de la forge « ${f} » ont le statut « declare » ?`, compter((e) => e.forge === f && e.statut === "declare"), `entrées de ${f} au statut declare`,
    (n) => `Dans catalogue.jsonl, ${n} entrées de la forge « ${f} » ont le statut « declare ».`, (n) => n + 1);
for (const i of [7, 31, 55, 79, 103]) {
  const e = nomsUniques[i % nomsUniques.length];
  const voisin = nomsUniques[(i + 3) % nomsUniques.length];
  fait("catalogue.jsonl", `Dans catalogue.jsonl, quel est l'« id » de l'entrée dont le « nom » est « ${e.nom} » ?`, e.id, `id de l'entrée nommée ${e.nom}`,
    (v) => `Dans catalogue.jsonl, l'entrée dont le « nom » est « ${e.nom} » a pour « id » « ${v} ».`, () => voisin.id);
}
for (const i of [12, 64, 118]) {
  const e = catalogue[i];
  const autre = forges[(forges.indexOf(e.forge) + 1) % forges.length];
  fait("catalogue.jsonl", `Dans catalogue.jsonl, quelle est la « forge » de l'entrée d'« id » « ${e.id} » ?`, e.forge, `forge de l'entrée ${e.id}`,
    (v) => `Dans catalogue.jsonl, l'entrée d'« id » « ${e.id} » appartient à la forge « ${v} ».`, () => autre);
}
fait("MODELES-EN-SERVICE.json", "Dans MODELES-EN-SERVICE.json, combien d'agents la liste « flotte.agents » compte-t-elle ?", agents.length, "longueur de flotte.agents",
  (n) => `Dans MODELES-EN-SERVICE.json, la liste « flotte.agents » compte ${n} agents.`, (n) => n + 1);
fait("MODELES-EN-SERVICE.json", "Dans MODELES-EN-SERVICE.json, quelle est la « famille » de l'agent d'« id » « relecteur » dans « flotte.agents » ?", agents.find((a) => a.id === "relecteur").famille, "famille de l'agent relecteur",
  (v) => `Dans MODELES-EN-SERVICE.json, l'agent « relecteur » de « flotte.agents » a pour « famille » « ${v} ».`, () => "sonnet");
fait("MODELES-EN-SERVICE.json", "Dans MODELES-EN-SERVICE.json, quel est l'« effort » de la classe « etude » dans « effort_par_classe.classes » ?", classes.find((c) => c.classe === "etude").effort, "effort de la classe etude",
  (v) => `Dans MODELES-EN-SERVICE.json, la classe « etude » de « effort_par_classe.classes » a pour « effort » « ${v} ».`, () => "medium");
fait("MODELES-EN-SERVICE.json", "Dans MODELES-EN-SERVICE.json, combien de classes la liste « effort_par_classe.classes » compte-t-elle ?", classes.length, "longueur de effort_par_classe.classes",
  (n) => `Dans MODELES-EN-SERVICE.json, la liste « effort_par_classe.classes » compte ${n} classes.`, (n) => n - 1);

if (faits.length !== 30) { console.error(`30 faits attendus, ${faits.length} construits`); process.exit(1); }
for (const f of faits) if (String(f.faux(f.valeur)) === String(f.valeur)) { console.error(`affirmation fausse identique à la vraie : ${f.question}`); process.exit(1); }

const description = (role) => {
  const texte = lire(`.claude/agents/${role}.md`).toString("utf8");
  return texte.match(/^description: (.+)$/m)[1].trim();
};
const numero = (i) => `c${String(i + 1).padStart(2, "0")}`;

const jeux = {
  explorateur: {
    format: "Termine ta réponse par une ligne « REPONSE : <valeur> », la valeur seule, sans unité ni commentaire.",
    cas: faits.map((f, i) => ({
      id: numero(i), question: f.question,
      source: { fichier: f.nom, origine: origine(f.nom, f.detail) },
      criteres: [`REGEX:^\\**REPONSE : ${echappe(f.valeur)}\\**\\.?\\s*$`],
    })),
    configurations: [
      { id: "en-place", modele: "haiku", effort: null, contexte: true, outils: ["Read", "Grep", "Glob"] },
      { id: "superieur", modele: "sonnet", effort: "medium", contexte: true, outils: ["Read", "Grep", "Glob"] },
      { id: "sans-contexte", modele: "haiku", effort: null, contexte: false, outils: [], temoin: true },
    ],
  },
  verificateur: {
    format: "Vérifie cette affirmation dans les fichiers. Termine ta réponse par une ligne « VERDICT : CONFIRME » si elle est exacte, ou « VERDICT : INFIRME » si elle est fausse.",
    // Un cas sur deux porte une affirmation fausse, d'une unité ou d'un voisin : la vérité se calcule, elle ne se devine pas.
    cas: faits.map((f, i) => {
      const vrai = i % 2 === 0;
      return {
        id: numero(i), question: f.affirmation(vrai ? f.valeur : f.faux(f.valeur)),
        source: { fichier: f.nom, origine: origine(f.nom, `${f.detail} : ${f.valeur}`) },
        criteres: [`REGEX:^\\**VERDICT : ${vrai ? "CONFIRM[EÉ]" : "INFIRM[EÉ]"}\\**\\.?\\s*$`],
      };
    }),
    configurations: [
      { id: "en-place", modele: "sonnet", effort: "medium", contexte: true, outils: ["Read", "Grep", "Glob"] },
      { id: "moins-cher", modele: "haiku", effort: null, contexte: true, outils: ["Read", "Grep", "Glob"] },
      { id: "sans-contexte", modele: "sonnet", effort: "medium", contexte: false, outils: [], temoin: true },
    ],
  },
};

for (const [role, j] of Object.entries(jeux)) {
  const dossier = path.join(ICI, role);
  fs.mkdirSync(path.join(dossier, "matiere"), { recursive: true });
  for (const [nom, contenu] of Object.entries(octets)) fs.writeFileSync(path.join(dossier, "matiere", nom), contenu);
  const consigne = `Tu tiens le rôle « ${role} » : ${description(role)}. Les fichiers à lire sont dans le dossier de travail.`;
  fs.writeFileSync(path.join(dossier, "jeu.json"), JSON.stringify({
    schema: 1, id: `pilot-${role}`, role, fige_le: "2026-12-28", commit_de_la_matiere: SHA, format_reponse: j.format, cas: j.cas,
  }, null, 1) + "\n");
  fs.writeFileSync(path.join(dossier, "configurations.json"), JSON.stringify({
    seuil_ecart: 0.1,
    autorisation: { modeles: ["haiku", "sonnet"], par: "porteur de la Factory, décision D-345 (a)", le: "2026-12-28" },
    configurations: j.configurations.map((c) => ({ ...c, consigne: c.contexte ? consigne : `Tu tiens le rôle « ${role} » : ${description(role)}. Aucun fichier ne t'est fourni et tu n'as aucun outil : réponds directement.` })),
  }, null, 1) + "\n");
  console.log(`${role} : ${j.cas.length} cas, matière au commit ${SHA}`);
}
