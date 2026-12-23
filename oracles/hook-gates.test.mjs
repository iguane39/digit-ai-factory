#!/usr/bin/env node
/**
 * hook-gates.test.mjs — après un compactage, les gates de la session sont redits, eux seuls (TF-3330, 23/12/2026).
 *
 * Sens vert : au pilot comme chez un produit, le hook rend en `hookSpecificOutput.additionalContext` le bloc « Gates actifs » avec la
 * consigne de suggestion de saisie (S175), en moins de 10 s, sans tirer, sans relevé, sans écrire un fichier ni toucher aux réglages ;
 * le gabarit des produits, les réglages du pilot, le lanceur et le contrat d'héritage le câblent, en synchrone, au matcher « compact ».
 * Sens rouge : un câblage sans le matcher « compact », en asynchrone ou absent est refusé par le même contrôle ; un relevé
 * d'ouverture complet (titres « Fraîcheur », « Héritage ») ne passerait pas pour un rappel des gates.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const PILOT = join(ICI, "..");
const HOOK = join(ICI, "hook-gates.mjs");
// TF-0957 : le hook lance `hook-ouverture.mjs` en sous-processus, avec l'environnement de la recette. Les tables d'anonymisation
// de la session ne s'héritent pas : la recette désigne les siennes, jetables, avant tout appel (mesuré le 23/12/2026, la porte de
// la version stable accusait cette recette par `todo\bancs-isoles.mjs`).
const TABLES = mkdtempSync(join(tmpdir(), "hook-gates-tables-"));
process.env.FORGE_NOMS_INTERDITS = join(TABLES, "_noms-interdits.json");
process.env.FORGE_PRODUITS_PSEUDO = join(TABLES, "_produits-pseudonymes.json");
writeFileSync(process.env.FORGE_NOMS_INTERDITS, JSON.stringify({ noms: [], identifiants: [], sigles: [], pseudonymes: {} }), "utf8");
writeFileSync(process.env.FORGE_PRODUITS_PSEUDO, JSON.stringify({ produits: {} }), "utf8");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const att = (ok, message) => { if (!ok) throw new Error(message); };

/** Joue le hook comme le harnais : entrée SessionStart « compact » sur l'entrée standard, racine du projet dans l'environnement. */
function jouer(racine, options = []) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [HOOK, ...options], { encoding: "utf8", cwd: racine, timeout: 60000,
    input: JSON.stringify({ hook_event_name: "SessionStart", source: "compact", session_id: "s" }), env: { ...process.env, CLAUDE_PROJECT_DIR: racine } });
  let contexte = "";
  try { contexte = JSON.parse(r.stdout).hookSpecificOutput.additionalContext; } catch { contexte = ""; }
  return { code: r.status, brut: r.stdout || "", contexte, evenement: (() => { try { return JSON.parse(r.stdout).hookSpecificOutput.hookEventName; } catch { return null; } })(), ms: Date.now() - t0 };
}
const CONSIGNE = /Suggestion de saisie \(S175, TF-3304\) : quand il t'est demandé de prédire ou de suggérer le prochain message de l'utilisateur et que ta dernière réponse se clôt par « Réponse recommandée : <sélecteurs> », la suggestion est exactement ces sélecteurs/;

check("vert — au pilot : les gates et la consigne de suggestion entrent au contexte, sous l'événement SessionStart", () => {
  const r = jouer(PILOT);
  att(r.code === 0, `exit ${r.code}`);
  att(r.evenement === "SessionStart", `événement ${r.evenement}`);
  att(r.contexte.startsWith("## Rappel après compactage (TF-3330)"), `en-tête : ${r.contexte.slice(0, 80)}`);
  att(/## Gates actifs dans cette session \(R-44\)/.test(r.contexte), "le bloc des gates manque");
  att(CONSIGNE.test(r.contexte), "la consigne de suggestion de saisie manque");
  att(/Réponse recommandée : <sélecteurs>/.test(r.contexte) && /suit gabarits\\RESTITUTION\.md v\d+\.\d+\.\d+/.test(r.contexte), "le format de restitution manque");
});

check("vert — au pilot : ni tirage ni relevé, et moins de 10 s", () => {
  const r = jouer(PILOT);
  att(!/## Fraîcheur|## Héritage|## Relevé d'ouverture|bootstrap/.test(r.contexte), "le relevé complet a été joué");
  att(r.contexte.length > 1500 && r.contexte.length < 12000, `${r.contexte.length} caractères, attendu entre 1 500 et 12 000`);
  att(r.ms < 10000, `rendu en ${r.ms} ms`);
});

check("vert — chez un produit : les gates se disent avec les chemins du pilot, rien n'est écrit, les réglages restent intacts", () => {
  const P = mkdtempSync(join(tmpdir(), "hook-gates-"));
  try {
    mkdirSync(join(P, ".claude"), { recursive: true });
    mkdirSync(join(P, "forge", "hooks"), { recursive: true });
    writeFileSync(join(P, "forge", "hooks", "factory.mjs"), "// lanceur de test\n");
    // Un réglage que le relevé d'ouverture corrigerait (hook synchrone, entrées du gabarit absentes) : le rappel n'y touche pas.
    const reglage = JSON.stringify({ permissions: { allow: ["Bash(npm test)"] }, hooks: { SessionStart: [{ hooks: [{ type: "command", command: "node forge/hooks/factory.mjs ouverture --sans-readme", timeout: 240 }] }] } }, null, 2);
    writeFileSync(join(P, ".claude", "settings.json"), reglage);
    const avant = readdirSync(P, { recursive: true }).map(String).sort().join("|");
    const r = jouer(P);
    att(r.code === 0 && CONSIGNE.test(r.contexte), `exit ${r.code}, consigne ${CONSIGNE.test(r.contexte)}`);
    att(r.contexte.includes("scripts/readme-dossiers.mjs") && /--base \./.test(r.contexte), "la forme « produit » des gates (commande du pilot avec --base) manque");
    att(readFileSync(join(P, ".claude", "settings.json"), "utf8") === reglage, "les réglages du produit ont été modifiés");
    att(readdirSync(P, { recursive: true }).map(String).sort().join("|") === avant, "un fichier a été écrit chez le produit");
  } finally { rmSync(P, { recursive: true, force: true }); }
});

check("vert — depuis un sous-dossier : la racine du projet fait foi, pas le répertoire courant", () => {
  const r = spawnSync(process.execPath, [HOOK, "--texte"], { encoding: "utf8", cwd: join(PILOT, "oracles"), timeout: 60000, env: { ...process.env, CLAUDE_PROJECT_DIR: PILOT } });
  att(r.status === 0 && /## Gates actifs dans cette session/.test(r.stdout), `exit ${r.status}`);
  att(/`node scripts\/readme-dossiers\.mjs`|README d'input/.test(r.stdout) && !/--base \./.test(r.stdout), "le pilot a été pris pour un produit");
});

check("vert — `--texte` rend le même contenu en clair, pour la lecture humaine", () => {
  const r = spawnSync(process.execPath, [HOOK, "--texte"], { encoding: "utf8", cwd: PILOT, timeout: 60000, env: { ...process.env, CLAUDE_PROJECT_DIR: PILOT } });
  att(r.status === 0 && r.stdout.trim() === jouer(PILOT).contexte, "les deux sorties diffèrent");
});

/** Le câblage attendu d'un fichier de réglages : une seule commande, sous SessionStart, matcher « compact », synchrone. */
function cablage(reglages, motif) {
  const trouves = [];
  for (const [evenement, groupes] of Object.entries(reglages.hooks || {})) for (const g of groupes || []) for (const h of g.hooks || []) {
    if (motif.test(String(h.command || ""))) trouves.push({ evenement, matcher: g.matcher ?? null, async: h.async === true });
  }
  if (trouves.length !== 1) return `${trouves.length} commande(s), attendu 1`;
  const t = trouves[0];
  if (t.evenement !== "SessionStart") return `événement ${t.evenement}`;
  if (t.matcher !== "compact") return `matcher ${t.matcher}`;
  if (t.async) return "asynchrone";
  return null;
}
const MOTIF_PRODUIT = /forge\/hooks\/factory\.mjs"?\s+gates$/;
const MOTIF_PILOT = /oracles\/hook-gates\.mjs"?$/;
const gabarit = JSON.parse(readFileSync(join(PILOT, "gabarits", "settings-produit.json"), "utf8"));

check("vert — le gabarit des produits câble `gates` une fois, sous SessionStart, matcher « compact », en synchrone", () => {
  att(cablage(gabarit, MOTIF_PRODUIT) === null, String(cablage(gabarit, MOTIF_PRODUIT)));
});
check("vert — les réglages du pilot câblent `hook-gates.mjs` de la même façon", () => {
  const pilot = JSON.parse(readFileSync(join(PILOT, ".claude", "settings.json"), "utf8"));
  att(cablage(pilot, MOTIF_PILOT) === null, String(cablage(pilot, MOTIF_PILOT)));
});
check("rouge — un câblage sur « startup|resume », en asynchrone, doublé ou absent est refusé", () => {
  const variante = (f) => { const j = JSON.parse(JSON.stringify(gabarit)); f(j.hooks.SessionStart.find((g) => g.hooks.some((h) => MOTIF_PRODUIT.test(h.command))), j); return cablage(j, MOTIF_PRODUIT); };
  att(variante((g) => { g.matcher = "startup|resume"; }) === "matcher startup|resume", "un matcher sans « compact » passe");
  att(variante((g) => { g.hooks[0].async = true; }) === "asynchrone", "un câblage asynchrone passe");
  att(variante((g, j) => { j.hooks.Stop.push({ hooks: [{ ...g.hooks[0] }] }); }) === "2 commande(s), attendu 1", "un câblage doublé passe");
  att(variante((g) => { g.hooks = []; }) === "0 commande(s), attendu 1", "un câblage absent passe");
});
check("vert — le lanceur des produits connaît le nom `gates` et le contrat d'héritage en exige le motif", () => {
  att(/const NOMS = new Set\(\[[^\]]*"gates"[^\]]*\]\)/.test(readFileSync(join(PILOT, "gabarits", "hooks-factory.mjs"), "utf8")), "le lanceur ne connaît pas « gates »");
  const contrat = JSON.parse(readFileSync(join(PILOT, "gabarits", "HERITAGE.json"), "utf8"));
  att(contrat.artefacts.find((a) => a.cible === ".claude/settings.json").motif_exige.includes("forge/hooks/factory.mjs gates"), "le motif n'est pas exigé par HERITAGE.json");
});
check("vert — par le lanceur, comme chez un produit : `factory.mjs gates` rend les gates", () => {
  const P = mkdtempSync(join(tmpdir(), "hook-gates-lanceur-"));
  try {
    mkdirSync(join(P, "forge", "hooks"), { recursive: true });
    writeFileSync(join(P, "forge", "hooks", "factory.mjs"), readFileSync(join(PILOT, "gabarits", "hooks-factory.mjs")));
    const r = spawnSync(process.execPath, [join(P, "forge", "hooks", "factory.mjs"), "gates"], { encoding: "utf8", cwd: P, timeout: 60000,
      input: JSON.stringify({ hook_event_name: "SessionStart", source: "compact" }), env: { ...process.env, CLAUDE_PROJECT_DIR: P, FORGE_ROOT: dirname(PILOT), FORGE_CANAL: "dev" } });
    att(r.status === 0 && !/hook inconnu|pilot introuvable/.test(r.stderr), `exit ${r.status} ${r.stderr.slice(0, 200)}`);
    att(CONSIGNE.test(JSON.parse(r.stdout).hookSpecificOutput.additionalContext), "la consigne manque à la sortie du lanceur");
  } finally { rmSync(P, { recursive: true, force: true }); }
});
check("rouge — le relevé d'ouverture complet n'est pas un rappel des gates : `--gates-seuls` est ce qui le borne", () => {
  const sans = spawnSync(process.execPath, [join(ICI, "hook-ouverture.mjs"), "--gates-seuls"], { encoding: "utf8", cwd: PILOT, timeout: 60000 });
  att(sans.status === 0 && sans.stdout.split("\n")[0].startsWith("## Rappel après compactage") && !/## Fraîcheur/.test(sans.stdout), "`--gates-seuls` ne borne pas la sortie");
  att(sans.stdout.split("\n").filter((l) => l.startsWith("## ")).length <= 4, `${sans.stdout.split("\n").filter((l) => l.startsWith("## ")).length} sections, 4 au plus attendues`);
});

rmSync(TABLES, { recursive: true, force: true });
console.log(`\nhook-gates : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
