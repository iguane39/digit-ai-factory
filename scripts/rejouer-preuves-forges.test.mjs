#!/usr/bin/env node
/**
 * rejouer-preuves-forges.test.mjs — la recette du relevé des preuves propres des forges (TF-3339, ACT-08, 23/12/2026).
 *
 * Rouge d'origine : aucun script ne rejouait la preuve d'une forge, et 12 forges sur 13 n'avaient aucune preuve exécutée de moins de
 * 7 jours (diagnostic 20261223a, M-43). La recette monte des forges FICTIVES (dépôts git du dossier temporaire du système, chacune avec
 * son dépôt distant nu) et prouve dans les 2 sens les 4 verdicts (PASS, FAIL, PREREQUIS_ABSENT, DELAI), le commit publié joué plutôt que
 * l'arbre de travail, le dépôt d'origine laissé intact, le journal qui ne fait que croître, la reprise et l'état.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { REFERENTIEL, SCHEMA_LIGNE, etatDesPreuves, envDeLaPreuve, forgesAttendues, jouerForge, jugerReferentiel, lireReferentiel, nomPoste, trouverCommande } from "./rejouer-preuves-forges.mjs";
import { listerProcessus, present } from "./processus-par-pid.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(ICI, "rejouer-preuves-forges.mjs");
let pass = 0, fail = 0;
const check = async (nom, fn) => { try { await fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const exiger = (cond, message) => { if (!cond) throw new Error(message); };

const BASE = mkdtempSync(join(tmpdir(), "rpf-recette-"));
const PARC = join(BASE, "parc"), DISTANT = join(BASE, "distant"), ATELIER = join(BASE, "atelier"), TRACES = join(BASE, "traces");
for (const d of [PARC, DISTANT, ATELIER, TRACES]) mkdirSync(d, { recursive: true });
const git = (args, cwd) => {
  const r = spawnSync("git", ["-c", "user.email=r@e", "-c", "user.name=recette", ...args], { cwd, encoding: "utf8", windowsHide: true });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")} : ${(r.stderr || "").trim()}`);
  return (r.stdout || "").trim();
};
const ecrire = (rep, fichiers) => { for (const [f, c] of Object.entries(fichiers)) { mkdirSync(dirname(join(rep, f)), { recursive: true }); writeFileSync(join(rep, f), c); } };
const PREUVE = { passe: "console.log('1/1 PASS');\n", echoue: "console.log('défaut planté : 0/1');\nprocess.exit(1);\n", code3: "console.log('préalable manquant : banc');\nprocess.exit(3);\n",
  lent: "import { writeFileSync } from 'node:fs';\nif (process.env.RPF_PID) writeFileSync(process.env.RPF_PID, String(process.pid));\nsetTimeout(() => process.exit(0), 6000);\n",
  env: "import { writeFileSync } from 'node:fs';\nwriteFileSync(process.env.RPF_ENV, JSON.stringify({ cle: process.env.RPF_FAUSSE_API_KEY !== undefined, ordinaire: process.env.RPF_ORDINAIRE ?? null }));\n",
  // Une forge dont la preuve lit une forge sœur (f-passe) sous FORGE_ROOT : absente ou au commit local non publié (C2, qui échoue), elle échoue.
  soeur: "import { existsSync, readFileSync } from 'node:fs';\nimport { join } from 'node:path';\nconst p = join(process.env.FORGE_ROOT, 'f-passe', 'preuve.mjs');\nif (!existsSync(p)) { console.log('[FAIL] forge sœur absente du montage : f-passe'); process.exit(1); }\nif (readFileSync(p, 'utf8').includes('process.exit(1)')) { console.log('[FAIL] forge sœur au commit local non publié'); process.exit(1); }\nconsole.log('sœur lue au commit publié');\n" };

/** Une forge fictive : un dépôt local au commit C1 publié sur son distant nu, origin/main = C1. Rend { rep, nu, c1 }. */
function forgeFictive(nom, preuve) {
  const rep = join(PARC, nom), nu = join(DISTANT, `${nom}.git`);
  mkdirSync(rep);
  git(["init", "-q", "-b", "main"], rep);
  ecrire(rep, { "preuve.mjs": preuve, "README.md": "# Forge fictive\n\nnode preuve.mjs\n" });
  git(["add", "-A"], rep); git(["commit", "-q", "-m", "C1"], rep);
  git(["clone", "-q", "--bare", rep, nu]);
  git(["remote", "add", "origin", nu], rep); git(["fetch", "-q", "origin"], rep);
  return { rep, nu, c1: git(["rev-parse", "HEAD"], rep) };
}
const entree = (nom, extra = {}) => ({ nom, prerequis: ["node"], prerequis_non_verifies: [], non_couvert: "aucune étape omise",
  etapes: [{ commande: ["node", "preuve.mjs"], dossier: ".", delai_s: 60, source: { fichier: "README.md", ligne: 3, commit: "c1", cite: "node preuve.mjs" } }], ...extra });
const etape = (e = {}) => ({ commande: ["node", "preuve.mjs"], dossier: ".", delai_s: 60, source: { fichier: "README.md", ligne: 3, commit: "c1", cite: "node preuve.mjs" }, ...e });
const jouer = (forge, o = {}) => jouerForge(forge, { racine: PARC, parc: mkdtempSync(join(BASE, "releve-")), ...o });
/** L'empreinte d'un dossier ENTIER, `.git` compris : chemin, taille et date de chaque fichier. */
const empreinte = (d) => { const l = []; const marcher = (x) => { for (const e of readdirSync(x, { withFileTypes: true })) { const p = join(x, e.name); if (e.isDirectory()) marcher(p); else { const s = statSync(p); l.push(`${relative(d, p)}|${s.size}|${s.mtimeMs}`); } } }; marcher(d); return l.sort().join("\n"); };

const passe = forgeFictive("f-passe", PREUVE.passe);
// Le travail local non publié : un commit C2 dont la preuve échoue, et un arbre sale. Ni l'un ni l'autre ne doit être joué.
ecrire(passe.rep, { "preuve.mjs": PREUVE.echoue }); git(["add", "-A"], passe.rep); git(["commit", "-q", "-m", "C2 local, non publié"], passe.rep);
ecrire(passe.rep, { "brouillon.txt": "travail en cours d'une autre session\n", "README.md": "# modifié, non enregistré\n" });
// Le commit C3, publié plus tard par un autre poste : préparé dans un atelier, jamais dans le dépôt local.
git(["clone", "-q", passe.nu, join(ATELIER, "f-passe")]);
ecrire(join(ATELIER, "f-passe"), { "preuve.mjs": "console.log('C3 publié');\n" }); git(["add", "-A"], join(ATELIER, "f-passe")); git(["commit", "-q", "-m", "C3"], join(ATELIER, "f-passe"));
const c3 = git(["rev-parse", "HEAD"], join(ATELIER, "f-passe"));
const echoue = forgeFictive("f-echoue", PREUVE.echoue);
forgeFictive("f-code3", PREUVE.code3);
forgeFictive("f-lent", PREUVE.lent);
forgeFictive("f-env", PREUVE.env);
forgeFictive("f-soeur", PREUVE.soeur);
const empreinteAvant = empreinte(passe.rep);

console.log("rejouer-preuves-forges (TF-3339) — forges fictives sous", BASE);

await check("référentiel du pilot — vert : les 13 forges publiques de lib-parc, étapes bornées et sourcées, dates lisibles", () => {
  const ref = lireReferentiel(REFERENTIEL);
  const j = jugerReferentiel(ref, { maintenant: new Date(`${ref.verifie_le}T12:00:00Z`) });
  exiger(!j.erreurs.length, j.erreurs.join(" ; "));
  exiger(forgesAttendues().length === 13 && ref.forges.length === 13, `13 forges attendues, ${ref.forges.length} au référentiel`);
});
await check("référentiel — rouge : forge manquante, date illisible, dossier hors du clone, source sans citation, délai nul", () => {
  const ref = JSON.parse(JSON.stringify(lireReferentiel(REFERENTIEL)));
  const retiree = ref.forges.pop().nom;
  ref.verifie_le = "23/12/2026";
  ref.forges[0].etapes[0].dossier = "../voisin";
  delete ref.forges[1].etapes[0].source.cite;
  ref.forges[2].etapes[0].delai_s = 0;
  const j = jugerReferentiel(ref);
  for (const motif of [new RegExp(`${retiree} : forge attendue absente`), /verifie_le « 23\/12\/2026 »/, /dossier « \.\.\/voisin »/, /source doit porter fichier, ligne, commit et cite/, /delai_s doit être/]) exiger(j.erreurs.some((x) => motif.test(x)), `erreur attendue ${motif} absente : ${j.erreurs.join(" ; ")}`);
});
await check("référentiel — une revue dépassée avertit sans interdire de jouer (2 sens : pas d'avertissement avant l'échéance)", () => {
  const ref = lireReferentiel(REFERENTIEL);
  const apres = jugerReferentiel(ref, { maintenant: new Date(`${ref.revue_prevue}T12:00:00`) });
  const tard = jugerReferentiel(ref, { maintenant: new Date(Date.parse(`${ref.revue_prevue}T12:00:00Z`) + 2 * 86400000) });
  exiger(!tard.erreurs.length && tard.avertissements.some((a) => /revue dépassée/.test(a)), `avertissement attendu : ${JSON.stringify(tard)}`);
  exiger(!apres.avertissements.some((a) => /revue dépassée/.test(a)), "avertissement le jour même de la revue");
});
await check("environnement d'une étape — une clé de fournisseur est retirée, une variable ordinaire passe", () => {
  const nomCle = ["RPF", "FAUSSE", "API", "KEY"].join("_");
  const { env, retirees } = envDeLaPreuve({ [nomCle]: "valeur-de-recette", RPF_ORDINAIRE: "1", PATH: process.env.PATH || "" });
  exiger(!(nomCle in env) && retirees === 1, `clé non retirée (${retirees})`);
  exiger(env.RPF_ORDINAIRE === "1" && env.PYTHONUTF8 === "1", "variable ordinaire perdue");
});
await check("commande — node se trouve, une commande inconnue rend null", () => {
  exiger(trouverCommande("node") === process.execPath, "node introuvable");
  exiger(trouverCommande("commande-absente-rpf-3339") === null, "une commande inconnue est trouvée");
});
await check("PASS — la preuve se joue au commit PUBLIÉ C1, pas au commit local C2 qui échoue ni sur l'arbre sale", async () => {
  const l = await jouer(entree("f-passe"));
  exiger(l.verdict === "PASS" && l.code === 0, `verdict ${l.verdict}, code ${l.code}, motif ${l.motif}`);
  exiger(l.commit === passe.c1 && l.fetch === "ok", `commit ${l.commit} (C1 attendu ${passe.c1}), fetch ${l.fetch}`);
  exiger(l.schema === SCHEMA_LIGNE && l.poste === nomPoste() && /[+-]\d\d:\d\d$/.test(l.ts), "ligne sans schéma, poste ou instant avec fuseau");
});
await check("commit publié — après fetch : le distant porte C3 que le dépôt local ignore, et C3 est joué", async () => {
  git(["fetch", "-q", join(ATELIER, "f-passe"), "HEAD:refs/heads/main"], passe.nu);
  const l = await jouer(entree("f-passe"));
  exiger(l.verdict === "PASS" && l.commit === c3, `commit ${l.commit} (C3 attendu ${c3}), verdict ${l.verdict}`);
});
await check("dépôt d'origine intact — aucun fichier écrit ni touché dans la forge fictive, .git compris, après 2 relevés", () => {
  exiger(empreinte(passe.rep) === empreinteAvant, "l'empreinte du dépôt d'origine a changé");
});
await check("dépôt d'origine — 2e sens : le contrôle voit une écriture dans le dépôt", () => {
  appendFileSync(join(passe.rep, "brouillon.txt"), "une ligne de plus\n");
  exiger(empreinte(passe.rep) !== empreinteAvant, "une écriture dans le dépôt passe inaperçue");
});
await check("FAIL — une étape au code 1 rend FAIL, avec son code et sa dernière ligne ; 2e sens : la preuve verte ne rend pas FAIL", async () => {
  const l = await jouer(entree("f-echoue"));
  exiger(l.verdict === "FAIL" && l.code === 1 && l.commit === echoue.c1, `verdict ${l.verdict}, code ${l.code}`);
  exiger(/étape 1 : code 1 — défaut planté : 0\/1/.test(l.motif || ""), `motif : ${l.motif}`);
  const v = await jouer(entree("f-passe"));
  exiger(v.verdict === "PASS", `la forge verte rend ${v.verdict}`);
});
await check("PREREQUIS_ABSENT — une commande de prerequis absente du PATH est nommée, aucune étape jouée ; 2e sens : présente, PASS", async () => {
  const l = await jouer(entree("f-passe", { prerequis: ["commande-absente-rpf-3339"] }));
  exiger(l.verdict === "PREREQUIS_ABSENT" && /commande « commande-absente-rpf-3339 » absente du PATH/.test(l.prerequis_absent || "") && !l.etapes.length, JSON.stringify(l));
  const v = await jouer(entree("f-passe", { prerequis: ["node"] }));
  exiger(v.verdict === "PASS", `rend ${v.verdict}`);
});
await check("PREREQUIS_ABSENT — le code qu'une forge réserve à un préalable (3) se traduit ; 2e sens : non déclaré, le même code rend FAIL", async () => {
  const l = await jouer(entree("f-code3", { etapes: [etape({ codes_prerequis_absent: { 3: "préalable de banc" } })] }));
  exiger(l.verdict === "PREREQUIS_ABSENT" && /préalable de banc — préalable manquant : banc/.test(l.prerequis_absent || ""), JSON.stringify(l));
  const f = await jouer(entree("f-code3"));
  exiger(f.verdict === "FAIL" && f.code === 3, `rend ${f.verdict} (${f.code})`);
});
await check("PREREQUIS_ABSENT — un dépôt absent du parc est un prérequis nommé, pas un FAIL", async () => {
  const l = await jouer(entree("f-jamais-clone"));
  exiger(l.verdict === "PREREQUIS_ABSENT" && /dépôt absent du parc/.test(l.prerequis_absent || ""), JSON.stringify(l));
});
await check("DELAI — une étape au-delà de son délai est arrêtée par son PID, l'arrêt vérifié par la liste des processus ; 2e sens : délai tenu, PASS", async () => {
  const pidFichier = join(TRACES, "pid-lent.txt");
  const l = await jouer(entree("f-lent", { etapes: [etape({ delai_s: 1 })] }), { ajoutsEnv: { RPF_PID: pidFichier } });
  exiger(l.verdict === "DELAI" && l.etapes[0].arret_verifie === true && /arrêt vérifié/.test(l.motif || ""), JSON.stringify(l));
  const pid = Number(readFileSync(pidFichier, "utf8"));
  exiger(Number.isInteger(pid) && !present(listerProcessus(), pid), `le processus ${pid} vit encore`);
  const v = await jouer(entree("f-lent", { etapes: [etape({ delai_s: 30 })] }));
  exiger(v.verdict === "PASS", `rend ${v.verdict}`);
});
await check("étapes — la première qui ne rend pas PASS décide, la suivante n'est pas jouée, la commande liste les étapes jouées", async () => {
  const l = await jouer(entree("f-passe", { etapes: [etape(), etape({ commande: ["node", "-e", "process.exit(4)"] }), etape({ commande: ["node", "-e", "process.exit(0)"] })] }));
  exiger(l.verdict === "FAIL" && l.code === 4 && l.etapes.length === 2, JSON.stringify(l.etapes));
  exiger(l.commande === "node preuve.mjs && node -e process.exit(4)", `commande : ${l.commande}`);
});
await check("sources — une citation absente du fichier au commit joué se signale ; 2e sens : présente, rien à relire", async () => {
  const l = await jouer(entree("f-passe", { etapes: [etape({ source: { fichier: "README.md", ligne: 3, commit: "c1", cite: "node ancienne-preuve.mjs" } })] }));
  exiger(l.sources_a_relire.length === 1 && l.sources_a_relire[0] === "README.md:3", JSON.stringify(l.sources_a_relire));
  const v = await jouer(entree("f-passe"));
  exiger(!v.sources_a_relire.length, JSON.stringify(v.sources_a_relire));
});
await check("appels payants — la recette d'une forge ne voit pas une clé de fournisseur de l'environnement, voit une variable ordinaire", async () => {
  const trace = join(TRACES, "env.json");
  const l = await jouer(entree("f-env"), { envBase: { ...process.env, [["RPF", "FAUSSE", "API", "KEY"].join("_")]: "valeur-de-recette" }, ajoutsEnv: { RPF_ENV: trace, RPF_ORDINAIRE: "oui" } });
  const vu = JSON.parse(readFileSync(trace, "utf8"));
  exiger(l.verdict === "PASS" && vu.cle === false && vu.ordinaire === "oui" && l.cles_retirees >= 1, JSON.stringify({ vu, retirees: l.cles_retirees }));
});

// La ligne de commande : journal, codes de sortie, reprise et état.
const refFictif = (forges) => { const f = join(BASE, `ref-${forges.map((x) => x.nom).join("-")}.json`); writeFileSync(f, JSON.stringify({ schema: "pilot/preuves-forges@1", version: "0.0.1", date: "2026-12-23", verifie_le: "2026-12-23", revue_prevue: "2099-01-01", sources: [{ nom: "recette" }], forges })); return f; };
const cli = (args) => spawnSync(process.execPath, [SCRIPT, "--racine", PARC, "--dossier", mkdtempSync(join(BASE, "cli-")), ...args], { encoding: "utf8", windowsHide: true, env: { ...process.env, FORGE_ROOT: BASE } });
const journal = join(BASE, "journaux", `preuves-forges-${nomPoste()}.jsonl`);
const debutCli = new Date().toISOString();
await check("ligne de commande — exit 0 tout PASS, 1 un FAIL, 3 un PREREQUIS_ABSENT sans FAIL, 2 référentiel invalide ; une ligne par forge", () => {
  const vert = cli(["--referentiel", refFictif([entree("f-passe")]), "--forges-attendues", "f-passe", "--journal", journal]);
  exiger(vert.status === 0, `exit ${vert.status} : ${vert.stderr}${vert.stdout}`);
  const rouge = cli(["--referentiel", refFictif([entree("f-passe"), entree("f-echoue")]), "--forges-attendues", "f-passe,f-echoue", "--journal", journal]);
  exiger(rouge.status === 1, `exit ${rouge.status}`);
  const pa = cli(["--referentiel", refFictif([entree("f-passe"), entree("f-jamais-clone")]), "--forges-attendues", "f-passe,f-jamais-clone", "--journal", journal]);
  exiger(pa.status === 3, `exit ${pa.status}`);
  const invalide = cli(["--referentiel", refFictif([entree("f-passe")]), "--journal", journal]);
  exiger(invalide.status === 2 && /forge hors des 13 attendues|forge attendue absente/.test(invalide.stderr), `exit ${invalide.status} : ${invalide.stderr.slice(0, 200)}`);
  const lignes = readFileSync(journal, "utf8").trim().split("\n").map((x) => JSON.parse(x));
  exiger(lignes.length === 5 && lignes.map((x) => x.verdict).join(",") === "PASS,PASS,FAIL,PASS,PREREQUIS_ABSENT", lignes.map((x) => `${x.forge}:${x.verdict}`).join(","));
});
await check("journal — on y ajoute, il ne se réécrit jamais : les lignes d'avant restent à l'octet près", () => {
  const avant = readFileSync(journal, "utf8");
  const r = cli(["--referentiel", refFictif([entree("f-passe")]), "--forges-attendues", "f-passe", "--journal", journal, "--forge", "f-passe"]);
  const apres = readFileSync(journal, "utf8");
  exiger(r.status === 0 && apres.startsWith(avant) && apres.split("\n").filter(Boolean).length === 6, `exit ${r.status}, ${apres.split("\n").filter(Boolean).length} lignes`);
});
await check("reprise — --reprendre saute une forge déjà jugée depuis l'instant donné et joue les autres ; 2e sens : avant cet instant, elle est rejouée", () => {
  const ref = refFictif([entree("f-passe"), entree("f-echoue")]);
  const r = cli(["--referentiel", ref, "--forges-attendues", "f-passe,f-echoue", "--journal", journal, "--reprendre", debutCli, "--json"]);
  const j = JSON.parse(r.stdout.trim().split("\n").pop());
  exiger(j.lignes.length === 0, `rejoué alors que déjà jugé : ${j.lignes.map((x) => x.forge).join(",")}`);
  const futur = cli(["--referentiel", ref, "--forges-attendues", "f-passe,f-echoue", "--journal", journal, "--reprendre", new Date(Date.now() + 60000).toISOString(), "--json"]);
  const k = JSON.parse(futur.stdout.trim().split("\n").pop());
  exiger(k.lignes.map((x) => x.forge).join(",") === "f-passe,f-echoue", `joué : ${k.lignes.map((x) => x.forge).join(",")}`);
});
// 24/12/2026 — sur la machine hébergée, le cas du dessus échouait : « rejoué alors que déjà jugé : f-echoue ». Le journal date une ligne à la
// seconde, l'instant de --reprendre porte des millisecondes : une forge jugée dans la seconde de l'instant semblait jugée avant lui.
await check("reprise — une forge jugée dans la même seconde que l'instant donné est déjà jugée ; 2e sens : jugée la seconde d'avant, elle est rejouée", () => {
  const ref = refFictif([entree("f-passe")]);
  const jouees = (tsLigne, instant) => {
    const dossier = mkdtempSync(join(BASE, "meme-seconde-"));
    const j = join(dossier, `preuves-forges-${nomPoste()}.jsonl`);
    writeFileSync(j, JSON.stringify({ schema: SCHEMA_LIGNE, forge: "f-passe", verdict: "PASS", ts: tsLigne, poste: nomPoste() }) + "\n");
    const r = cli(["--referentiel", ref, "--forges-attendues", "f-passe", "--journal", j, "--reprendre", instant, "--json"]);
    return JSON.parse(r.stdout.trim().split("\n").pop()).lignes.map((x) => x.forge).join(",");
  };
  exiger(jouees("2026-12-24T10:00:05+00:00", "2026-12-24T10:00:05.900Z") === "", "rejouée alors que jugée dans la seconde de l'instant");
  exiger(jouees("2026-12-24T10:00:04+00:00", "2026-12-24T10:00:05.900Z") === "f-passe", "sautée alors que jugée la seconde d'avant");
});
await check("état — dernier verdict PASS de moins de 7 jours seulement : un PASS ancien, un PASS suivi d'un FAIL et une forge sans preuve ne comptent pas", () => {
  const m = Date.parse("2026-12-23T12:00:00+01:00");
  const l = (forge, verdict, jours) => ({ schema: SCHEMA_LIGNE, forge, verdict, ts: new Date(m - jours * 86400000).toISOString(), commit: "abc", poste: "p" });
  const e = etatDesPreuves([l("a", "PASS", 1), l("b", "PASS", 10), l("c", "PASS", 2), l("c", "FAIL", 1), l("d", "PREREQUIS_ABSENT", 0.5)], { attendues: ["a", "b", "c", "d", "e"], maintenant: new Date(m) });
  exiger(e.a_jour === 1 && e.phrase === "1 forges sur 5 à preuve de moins de 7 jours", e.phrase);
  const c = e.forges.find((x) => x.forge === "c");
  exiger(c.dernier.verdict === "FAIL" && c.dernier_pass.age_j === 2 && !c.a_jour, JSON.stringify(c));
  exiger(e.forges.find((x) => x.forge === "e").dernier === null, "forge sans preuve");
});
await check("état — la ligne de commande lit les journaux de tous les postes sans rien jouer (--etat --json)", () => {
  const dossier = dirname(journal);
  writeFileSync(join(dossier, "preuves-forges-AUTRE-POSTE.jsonl"), JSON.stringify({ schema: SCHEMA_LIGNE, forge: "f-echoue", verdict: "PASS", ts: new Date(Date.now() + 1000).toISOString(), poste: "AUTRE-POSTE" }) + "\n{illisible\n");
  const r = cli(["--etat", "--json", "--dossier-journaux", dossier, "--forges-attendues", "f-passe,f-echoue,f-code3"]);
  const j = JSON.parse(r.stdout);
  exiger(r.status === 0 && j.a_jour === 2 && j.total === 3 && j.lignes_illisibles === 1 && j.journaux.length === 2, JSON.stringify({ a: j.a_jour, t: j.total, i: j.lignes_illisibles, f: j.journaux }));
  exiger(j.phrase === "2 forges sur 3 à preuve de moins de 7 jours", j.phrase);
});

// Le motif d'un FAIL : le premier cas rouge de la sortie entière, pas sa dernière ligne (TF-3339, relais swot-c5b).
const avecSortie = (script) => entree("f-passe", { etapes: [etape({ commande: ["node", "-e", script] })] });
await check("motif — le premier cas rouge de la sortie, pas sa dernière ligne ; une ligne [PASS] qui cite FAIL ne compte pas", async () => {
  const l = await jouer(avecSortie("console.log('[PASS] a · rouge FAIL (exit 1)');console.log('  [FAIL] cas b : détail');console.log('[FAIL] cas c : second');console.log('[SKIP] d : dernière ligne');process.exit(1)"));
  exiger(l.verdict === "FAIL" && l.motif === "étape 1 : code 1 — premier cas rouge : [FAIL] cas b : détail", l.motif);
});
await check("motif — un cas rouge très en amont d'une sortie de 45 ko est retenu (la fin du flux ne garde que 8 ko) ; une couleur ANSI est ôtée", async () => {
  const loin = await jouer(avecSortie("console.log('ECHEC cas initial : loin');for(let i=0;i<3000;i++)console.log('[PASS] cas '+i);process.exit(1)"));
  exiger(loin.motif === "étape 1 : code 1 — premier cas rouge : ECHEC cas initial : loin", loin.motif);
  const couleur = await jouer(avecSortie("console.log('\\u001b[31m[FAIL] coloré\\u001b[0m');process.exit(1)"));
  exiger(couleur.motif === "étape 1 : code 1 — premier cas rouge : [FAIL] coloré", couleur.motif);
});
await check("motif — sans cas rouge reconnu, le motif le dit et garde la dernière ligne ; sans aucune sortie, il le dit aussi", async () => {
  const s = await jouer(avecSortie("console.log('[PASS] fixture · rouge FAIL (exit 1)');console.log('[SKIP] pas de base');process.exit(1)"));
  exiger(s.verdict === "FAIL" && s.motif === "étape 1 : code 1 — [SKIP] pas de base (aucun cas rouge reconnu : dernière ligne de la sortie)", s.motif);
  const v = await jouer(avecSortie("process.exit(1)"));
  exiger(v.motif === "étape 1 : code 1 — (aucun cas rouge reconnu : sortie vide)", v.motif);
});

// Le montage complet : une forge qui lit une forge sœur la trouve au commit publié (TF-3339, relais swot-c5b).
await check("montage complet — la preuve d'une forge qui lit une sœur passe, la sœur est au commit publié (pas au C2 local) et reste intacte ; 2e sens : sans la sœur au parc monté, FAIL", () => {
  const avant = empreinte(passe.rep);
  const j = join(BASE, "journaux-soeur", "preuves-forges-soeur.jsonl");
  const r = cli(["--referentiel", refFictif([entree("f-soeur"), entree("f-passe")]), "--forges-attendues", "f-soeur,f-passe", "--journal", j, "--forge", "f-soeur", "--json"]);
  const l = JSON.parse(r.stdout.trim().split("\n").pop()).lignes[0];
  exiger(r.status === 0 && l.forge === "f-soeur" && l.verdict === "PASS", `exit ${r.status}, ${l?.verdict} : ${l?.motif} ${r.stderr.slice(0, 200)}`);
  exiger(empreinte(passe.rep) === avant, "le montage a écrit dans le dépôt de la forge sœur");
  const seule = cli(["--referentiel", refFictif([entree("f-soeur")]), "--forges-attendues", "f-soeur", "--journal", j, "--json"]);
  const k = JSON.parse(seule.stdout.trim().split("\n").pop()).lignes[0];
  exiger(seule.status === 1 && k.verdict === "FAIL" && /forge sœur absente du montage/.test(k.motif), `exit ${seule.status}, ${k?.verdict} : ${k?.motif}`);
});

try { rmSync(BASE, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* jetable */ }
if (existsSync(BASE)) console.log(`  (dossier jetable non effacé : ${BASE})`);
console.log(`\nrejouer-preuves-forges (TF-3339) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
