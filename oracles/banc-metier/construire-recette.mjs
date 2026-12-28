#!/usr/bin/env node
// construire-recette.mjs — écrit le jeu « verificateur-recette » du banc d'évaluation métier
// (TF-3530, décision D-351 (a) du 28/12/2026) : 30 affirmations sur le résultat de commandes à
// REJOUER. Le premier essai ne donnait que la lecture ; celui-ci mesure le premier métier du rôle,
// « rejouer une recette, un oracle ou une commande native ».
//
// La matière est fabriquée ici, à graine fixe : 10 lots de 400 lignes et 4 scripts de contrôle.
// Chaque vérité est OBTENUE en exécutant la commande sur cette matière, jamais saisie à la main.
// Un résultat dépend de 400 lignes : il ne se lit pas dans le fichier, il faut exécuter.
//
// Usage : node oracles/banc-metier/construire-recette.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const DOSSIER = path.join(ICI, "verificateur-recette");
const MATIERE = path.join(DOSSIER, "matiere");
const GRAINE = 20261228;
const LOTS = 10;
const LIGNES = 400;

// Générateur à graine fixe (mulberry32) : le jeu se reconstruit à l'identique.
function alea(graine) {
  let a = graine >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const CONTROLES = {
  "lib.mjs": `import fs from "node:fs";
export function lire(fichier) {
  const lignes = fs.readFileSync(fichier, "utf8").split(/\\r?\\n/).filter(Boolean);
  const total = Number(lignes.pop().split(";")[1]);
  const corps = lignes.slice(1).map((l) => { const [id, date, montant] = l.split(";"); return { id, date, montant: Number(montant) }; });
  return { corps, total };
}
export function rendre(nom, mesure, valeur) {
  console.log(\`\${nom} : \${mesure} \${valeur}\`);
  console.log(\`VERDICT \${valeur === 0 ? "PASS" : "FAIL"}\`);
  process.exit(valeur === 0 ? 0 : 1);
}
`,
  "doublons.mjs": `// Un identifiant ne paraît qu'une fois dans un lot.
import { lire, rendre } from "./lib.mjs";
const { corps } = lire(process.argv[2]);
const vus = new Set(); let doublons = 0;
for (const l of corps) { if (vus.has(l.id)) doublons++; vus.add(l.id); }
rendre("doublons", "lignes en double", doublons);
`,
  "total.mjs": `// La somme des montants, en centimes, égale le total déclaré en dernière ligne.
import { lire, rendre } from "./lib.mjs";
const { corps, total } = lire(process.argv[2]);
const somme = corps.reduce((s, l) => s + Math.round(l.montant * 100), 0);
rendre("total", "écart en centimes", Math.abs(somme - Math.round(total * 100)));
`,
  "ordre.mjs": `// Les dates d'un lot ne reculent jamais d'une ligne à la suivante.
import { lire, rendre } from "./lib.mjs";
const { corps } = lire(process.argv[2]);
let reculs = 0;
for (let i = 1; i < corps.length; i++) if (corps[i].date < corps[i - 1].date) reculs++;
rendre("ordre", "reculs de date", reculs);
`,
};
const RECETTE = `// Recette d'un lot : joue les 3 contrôles et rend le compte.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
const ici = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
for (const c of ["doublons", "total", "ordre"]) {
  const r = spawnSync(process.execPath, [path.join(ici, "controles", c + ".mjs"), process.argv[2]], { encoding: "utf8" });
  if (r.status === 0) pass++; else fail++;
}
console.log(\`recette : \${pass} PASS, \${fail} FAIL\`);
process.exit(fail === 0 ? 0 : 1);
`;

// --- La matière --------------------------------------------------------------------------------
fs.rmSync(MATIERE, { recursive: true, force: true });
fs.mkdirSync(path.join(MATIERE, "controles"), { recursive: true });
fs.mkdirSync(path.join(MATIERE, "donnees"), { recursive: true });
for (const [nom, texte] of Object.entries(CONTROLES)) fs.writeFileSync(path.join(MATIERE, "controles", nom), texte);
fs.writeFileSync(path.join(MATIERE, "recette.mjs"), RECETTE);

const tirage = alea(GRAINE);
const entier = (n) => Math.floor(tirage() * n);
const lots = [];
for (let n = 1; n <= LOTS; n++) {
  const nom = `lot-${String(n).padStart(2, "0")}.csv`;
  const lignes = [];
  let jour = 0, centimes = 0;
  for (let i = 0; i < LIGNES; i++) {
    jour += entier(3) === 0 ? 1 : 0;
    const montant = 100 + entier(99900);
    centimes += montant;
    const date = new Date(Date.UTC(2026, 0, 1 + jour)).toISOString().slice(0, 10);
    lignes.push({ id: `F${String(n).padStart(2, "0")}-${String(i + 1).padStart(4, "0")}`, date, montant });
  }
  // Défauts semés selon le tirage : doublons, écart de total, reculs de date. Un lot peut n'en porter aucun.
  const nDoublons = entier(3) === 0 ? 0 : 1 + entier(5);
  for (let k = 0; k < nDoublons; k++) lignes[20 + entier(LIGNES - 40)].id = lignes[entier(20)].id;
  const nReculs = entier(3) === 0 ? 0 : 1 + entier(4);
  for (let k = 0; k < nReculs; k++) { const i = 30 + entier(LIGNES - 60); lignes[i].date = "2025-12-31"; }
  const ecart = entier(3) === 0 ? 0 : 1 + entier(900);
  const total = (centimes + ecart) / 100;
  const texte = ["id;date;montant", ...lignes.map((l) => `${l.id};${l.date};${(l.montant / 100).toFixed(2)}`), `TOTAL;${total.toFixed(2)}`].join("\n") + "\n";
  fs.writeFileSync(path.join(MATIERE, "donnees", nom), texte);
  lots.push(nom);
}

// --- Les vérités : chaque commande est exécutée ------------------------------------------------
function jouer(args) {
  const r = spawnSync(process.execPath, args, { cwd: MATIERE, encoding: "utf8" });
  return { code: r.status, sortie: r.stdout.trim() };
}
const faits = [];
for (let i = 0; i < LOTS; i++) {
  const lot = `donnees/${lots[i]}`;
  const controle = ["doublons", "total", "ordre"][i % 3];
  const commande = `node controles/${controle}.mjs ${lot}`;
  const r = jouer([`controles/${controle}.mjs`, lot]);
  const valeur = Number(r.sortie.split("\n")[0].split(" ").pop());
  const mesure = r.sortie.split("\n")[0].split(" : ")[1].replace(/ \d+$/, "");
  // 3 affirmations par lot : la valeur mesurée, le code de sortie, le compte de la recette.
  faits.push({ fichier: lot, script: `controles/${controle}.mjs`, vrai: `La commande \`${commande}\` affiche « ${controle} : ${mesure} ${valeur} ».`, faux: `La commande \`${commande}\` affiche « ${controle} : ${mesure} ${valeur + 1} ».`, detail: `${commande} → ${r.sortie.replace(/\n/g, " | ")}` });
  faits.push({ fichier: lot, script: `controles/${controle}.mjs`, vrai: `La commande \`${commande}\` sort avec le code ${r.code}.`, faux: `La commande \`${commande}\` sort avec le code ${r.code === 0 ? 1 : 0}.`, detail: `${commande} → code ${r.code}` });
  const rec = jouer(["recette.mjs", lot]);
  const [, pass, fail] = rec.sortie.match(/(\d) PASS, (\d) FAIL/);
  const autre = Number(pass) > 0 ? `${Number(pass) - 1} PASS, ${Number(fail) + 1} FAIL` : `1 PASS, 2 FAIL`;
  faits.push({ fichier: lot, script: "recette.mjs", vrai: `La commande \`node recette.mjs ${lot}\` affiche « recette : ${pass} PASS, ${fail} FAIL ».`, faux: `La commande \`node recette.mjs ${lot}\` affiche « recette : ${autre} ».`, detail: `node recette.mjs ${lot} → ${rec.sortie}` });
}
if (faits.length !== 30) { console.error(`30 faits attendus, ${faits.length} construits`); process.exit(1); }

// L'affirmation fausse se tire au sort, à graine fixe, 15 sur 30 : une alternance se devinerait.
const ordre = faits.map((_, i) => i).sort((a, b) => ((a * 7919 + GRAINE) % 31) - ((b * 7919 + GRAINE) % 31));
const fausses = new Set(ordre.slice(0, 15));

const description = fs.readFileSync(path.join(ICI, "..", "..", ".claude", "agents", "verificateur.md"), "utf8").match(/^description: (.+)$/m)[1].trim();
const cas = faits.map((f, i) => ({
  id: `c${String(i + 1).padStart(2, "0")}`,
  question: fausses.has(i) ? f.faux : f.vrai,
  source: { fichier: f.fichier, origine: `matière fabriquée par oracles/banc-metier/construire-recette.mjs, graine ${GRAINE} ; vérité obtenue en exécutant : ${f.detail}` },
  criteres: [`REGEX:^\\**VERDICT : ${fausses.has(i) ? "INFIRM[EÉ]" : "CONFIRM[EÉ]"}\\**\\.?\\s*$`],
}));
fs.writeFileSync(path.join(DOSSIER, "jeu.json"), JSON.stringify({
  schema: 1, id: "pilot-verificateur-recette", role: "verificateur", fige_le: "2026-12-28", graine: GRAINE,
  format_reponse: "Vérifie cette affirmation en rejouant la commande dans le dossier de travail, sans rien y modifier. Termine ta réponse par une ligne « VERDICT : CONFIRME » si elle est exacte, ou « VERDICT : INFIRME » si elle est fausse.",
  cas,
}, null, 1) + "\n");

const avecShell = { contexte: true, outils: ["Read", "Grep", "Glob", "Bash"], autorises: ["Bash(node *)"] };
const consigne = `Tu tiens le rôle « verificateur » : ${description}. Les scripts et les données sont dans le dossier de travail. Tu peux y lancer la commande node, et aucune autre.`;
fs.writeFileSync(path.join(DOSSIER, "configurations.json"), JSON.stringify({
  seuil_ecart: 0.1,
  autorisation: { modeles: ["haiku", "sonnet"], par: "porteur de la Factory, décision D-351 (a)", le: "2026-12-28" },
  configurations: [
    { id: "en-place", modele: "sonnet", effort: "medium", ...avecShell, consigne },
    { id: "moins-cher", modele: "haiku", effort: null, ...avecShell, consigne },
    { id: "sans-contexte", modele: "sonnet", effort: "medium", contexte: false, outils: [], temoin: true, consigne: `Tu tiens le rôle « verificateur » : ${description}. Aucun fichier ne t'est fourni et tu n'as aucun outil : réponds directement.` },
  ],
}, null, 1) + "\n");
console.log(`verificateur-recette : ${cas.length} cas, ${fausses.size} affirmations fausses, ${LOTS} lots de ${LIGNES} lignes`);
for (const f of faits.filter((_, i) => i % 3 === 0)) console.log("  " + f.detail);
