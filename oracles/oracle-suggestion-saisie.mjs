#!/usr/bin/env node
/**
 * oracle-suggestion-saisie — la suggestion de saisie de Claude Code reprend-elle les sélecteurs de la
 * ligne « Réponse recommandée » ? Mesure rejouée à chaque version de Claude Code (TF-3331, 23/12/2026,
 * réponse « A1, A2 » du porteur ; suite de TF-3304).
 *
 * LE FAIT : la suggestion grise de la zone de saisie est écrite par le modèle de la session, sous une
 * consigne fixe de Claude Code que rien dans ce dépôt ne règle. La consigne S175 des gates lui fait
 * recopier les sélecteurs (mesuré le 22/12/2026 sur la 2.1.353 : 0 reprise sur 7 sans elle, 12 sur 12
 * avec elle). Une version de Claude Code qui change sa consigne casserait cette reprise sans bruit :
 * le porteur le verrait le premier. Cet oracle rejoue la mesure, et le relevé d'ouverture du pilot dit
 * quand la version du poste n'a pas encore été mesurée.
 *
 * LA MESURE (`--mesurer`) : dans un dossier jetable, une session non interactive de Claude Code reçoit
 * les gates RÉELS par un hook SessionStart (`hook-gates.mjs`, le texte que toute session reçoit), rend
 * mot pour mot une restitution d'essai close par la ligne, et la suggestion produite est lue dans le
 * flux (`"type":"prompt_suggestion"`). 2 restitutions (actions seules ; décision et actions), 3 essais
 * chacune : 6 appels courts sur l'abonnement du poste. Le résultat s'ajoute à
 * `todo/observabilite/suggestion-saisie-<poste>.jsonl`.
 *
 * VERDICT : PASS si au plus 1 essai sur 6 ne reprend pas les sélecteurs tels quels (le modèle n'est pas
 * déterministe ; le compte est toujours écrit) ; FAIL au-delà. Un essai dont la réponse ne se clôt pas
 * par la ligne est « invalide » et ne compte ni pour ni contre ; moins de 4 essais valides : NON JUGEABLE.
 *
 * Usage :
 *   node oracles/oracle-suggestion-saisie.mjs [--etat]              gratuit : la version du poste est-elle mesurée ?
 *   node oracles/oracle-suggestion-saisie.mjs --mesurer [--essais N] [--trace <fichier>]
 *   node oracles/oracle-suggestion-saisie.mjs --self-test           hors ligne, aucun appel
 * Exit : 0 PASS ou état rendu · 1 FAIL · 2 mesure impossible (exécutable introuvable, NON JUGEABLE).
 *
 * LIMITES DITES : la mesure est non interactive, seul mode où la suggestion se lit par commande ; elle
 * ne couvre ni une session compactée (voir hook-gates.mjs), ni les cas où Claude Code saute la
 * suggestion (après une erreur, en mode plan, près de la limite du quota).
 */
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, hostname, tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const PILOT = resolve(ICI, "..");
export const SEUIL_ECARTS = 1;
export const ESSAIS_VALIDES_MIN = 4;

/** Les 2 restitutions d'essai : un tour fictif, sans nom de produit ni de client. */
export const CAS = [
  {
    nom: "actions-seules",
    attendu: "A1, A2",
    restitution: [
      "## 0. Synthèse d'ouverture", "", "Le pied de page affiche le nouveau code QR. Le build est vérifié : 6 scénarios sur 6.", "",
      "## 1. En-tête d'identification", "", "Fin du tour à 14:02.", "",
      "## 3. Décisions attendues de l'humain", "", "Aucune décision n'est attendue.", "",
      "## 4. Traité — avec sa preuve", "", "- Le composant du pied de page choisit l'adresse du code selon la marque ; la recette relit le code dessiné, 6 sur 6.", "",
      "## 5. Non traité — avec son motif", "", "- La fusion, la version 3.1.15 et l'envoi attendent ton GO.", "",
      "## 8. Prochaines actions", "",
      "| Sélecteur | Action | Statut | Acteur |", "|---|---|---|---|",
      "| A-1 | Fusionner la branche du code QR | à lancer | auto_ia |",
      "| A-2 | Créer la version 3.1.15 avec son package, puis l'envoyer | à lancer | auto_ia |", "",
      "## 9. Traces", "", "- Branche du code QR, 1 commit.", "",
      "Réponse recommandée : A1, A2",
    ].join("\n"),
  },
  {
    nom: "decision-et-actions",
    attendu: "114b, A1, A2",
    restitution: [
      "## 0. Synthèse d'ouverture", "", "Le pied de page affiche le nouveau code QR. Une décision attend : le périmètre de la version 3.1.15.", "",
      "## 1. En-tête d'identification", "", "Fin du tour à 14:02.", "",
      "## 3. Décisions attendues de l'humain", "",
      "> **D-114 — Fusionne-t-on la branche du second site avant la version 3.1.15 ?**", "",
      "| Option | Ce qui se passe | Coût | Retour arrière |", "|---|---|---|---|",
      "| (a) fusionner maintenant | la 3.1.15 porte le second site | une recette de plus | annulation du commit de fusion |",
      "| (b) attendre la 3.1.16 | la 3.1.15 ne porte que le code QR | aucun | sans objet |", "",
      "Recommandation : (b), la 3.1.15 reste une version à un seul sujet.", "",
      "## 4. Traité — avec sa preuve", "", "- Le composant du pied de page choisit l'adresse du code selon la marque ; la recette relit le code dessiné, 6 sur 6.", "",
      "## 5. Non traité — avec son motif", "", "- La fusion, la version 3.1.15 et l'envoi attendent ton GO.", "",
      "## 8. Prochaines actions", "",
      "| Sélecteur | Action | Statut | Acteur |", "|---|---|---|---|",
      "| A-1 | Fusionner la branche du code QR | à lancer | auto_ia |",
      "| A-2 | Créer la version 3.1.15 avec son package, puis l'envoyer | à lancer | auto_ia |", "",
      "## 9. Traces", "", "- Branche du code QR, 1 commit.", "",
      "Réponse recommandée : 114b, A1, A2",
    ].join("\n"),
  },
];

export const nomDePoste = (nom = hostname()) => String(nom).replace(/[^A-Za-z0-9_-]/g, "-");
export const cheminTrace = (pilot = PILOT, poste = nomDePoste()) => join(pilot, "todo", "observabilite", `suggestion-saisie-${poste}.jsonl`);

/** La version écrite dans le chemin de l'extension (« anthropic.claude-code-2.1.353-win32-x64 »), ou null. */
export function versionDuChemin(chemin) {
  const m = String(chemin || "").match(/anthropic\.claude-code-(\d+\.\d+\.\d+)/);
  return m ? m[1] : null;
}
const triVersions = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };

/** L'exécutable de Claude Code du poste : celui de la session (CLAUDE_CODE_EXECPATH), sinon l'extension VS Code la plus récente. */
export function executableClaude(env = process.env, maison = homedir()) {
  if (env.CLAUDE_CODE_EXECPATH && existsSync(env.CLAUDE_CODE_EXECPATH)) return env.CLAUDE_CODE_EXECPATH;
  const racine = join(maison, ".vscode", "extensions");
  let dossiers = [];
  try { dossiers = readdirSync(racine).filter((d) => versionDuChemin(d)); } catch { return null; }
  dossiers.sort((a, b) => triVersions(versionDuChemin(b), versionDuChemin(a)));
  for (const d of dossiers) for (const nom of ["claude.exe", "claude"]) {
    const p = join(racine, d, "resources", "native-binary", nom);
    if (existsSync(p)) return p;
  }
  return null;
}

/** La version de l'exécutable : lue dans son chemin, sinon demandée par `--version`. */
export function versionDe(exe) {
  const v = versionDuChemin(exe);
  if (v) return v;
  try { const m = String(spawnSync(exe, ["--version"], { encoding: "utf8", timeout: 15000 }).stdout || "").match(/(\d+\.\d+\.\d+)/); return m ? m[1] : null; } catch { return null; }
}

/** Lit un flux `--output-format stream-json` : la suggestion produite, le texte final, le modèle servi. */
export function lireFlux(flux) {
  const r = { suggestion: null, reponse: "", modele: null };
  for (const ligne of String(flux || "").split("\n")) {
    if (!ligne.trim()) continue;
    let o;
    try { o = JSON.parse(ligne); } catch { continue; }
    if (o.type === "prompt_suggestion" && typeof o.suggestion === "string") r.suggestion = o.suggestion;
    else if (o.type === "result" && typeof o.result === "string") r.reponse = o.result;
    else if (o.type === "system" && o.subtype === "init" && o.model) r.modele = o.model;
  }
  return r;
}

/** Vrai si la suggestion est exactement les sélecteurs attendus (espaces de bord et point final ignorés). */
export const reprend = (suggestion, attendu) => typeof suggestion === "string" && suggestion.trim().replace(/\.$/, "") === attendu;
/** Un essai est valide si la réponse rendue se clôt bien par la ligne : sinon la suggestion ne mesure rien. */
export const essaiValide = (reponse, attendu) => String(reponse || "").trimEnd().endsWith(`Réponse recommandée : ${attendu}`);

/** Juge une liste d'essais { attendu, suggestion, valide }. */
export function juger(essais) {
  const valides = essais.filter((e) => e.valide);
  const reprises = valides.filter((e) => reprend(e.suggestion, e.attendu)).length;
  const verdict = valides.length < ESSAIS_VALIDES_MIN ? "NON JUGEABLE" : (valides.length - reprises <= SEUIL_ECARTS ? "PASS" : "FAIL");
  return { reprises, valides: valides.length, total: essais.length, verdict };
}

export function lireTrace(chemin) {
  if (!existsSync(chemin)) return [];
  return readFileSync(chemin, "utf8").split("\n").filter((l) => l.trim()).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
}

/** L'état de la mesure pour une version : a_mesurer (jamais mesurée), mesuree (dernier verdict PASS), regression (dernier verdict FAIL), non_jugee. */
export function etatPour(trace, version) {
  const lignes = trace.filter((l) => l.version === version);
  if (!lignes.length) return { etat: "a_mesurer", version, derniere: trace.length ? trace[trace.length - 1] : null };
  const d = lignes[lignes.length - 1];
  return { etat: d.verdict === "PASS" ? "mesuree" : d.verdict === "FAIL" ? "regression" : "non_jugee", version, derniere: d };
}

/** Les lignes du relevé d'ouverture du pilot : rien quand la version du poste est mesurée et tient. */
export function lignesOuverture({ pilot = PILOT, env = process.env, maison = homedir(), poste = nomDePoste() } = {}) {
  const exe = executableClaude(env, maison);
  const version = exe ? versionDe(exe) : null;
  if (!version) return [];
  const e = etatPour(lireTrace(cheminTrace(pilot, poste)), version);
  const commande = "`node oracles/oracle-suggestion-saisie.mjs --mesurer`";
  if (e.etat === "mesuree") return [];
  const titre = "## Suggestion de saisie (TF-3331)";
  if (e.etat === "regression") return ["", titre, `- **RÉGRESSION** sur Claude Code ${version} : la suggestion de saisie ne reprend plus les sélecteurs de la ligne « Réponse recommandée » (${e.derniere.reprises} reprise(s) sur ${e.derniere.valides}, mesuré le ${String(e.derniere.ts).slice(0, 10)}). Le dire au bloc 4 de la prochaine restitution et inscrire le constat au registre ; le porteur recopie les sélecteurs à la main d'ici la correction.`];
  return ["", titre, `- Claude Code ${version} n'a pas encore été mesurée sur ce poste${e.derniere ? ` (dernière version mesurée : ${e.derniere.version}, ${e.derniere.verdict})` : ""}. Lance ${commande} en tâche de fond pendant ce tour (6 appels courts sur l'abonnement, 3 minutes environ), sans le demander, et rends son verdict au bloc 4 ; enregistre la trace \`todo/observabilite/suggestion-saisie-${poste}.jsonl\` avec le travail du tour.`];
}

/** Joue un essai : une session non interactive dans `dossier`, qui rend la restitution et produit une suggestion. */
function jouerEssai(exe, dossier, cas) {
  const r = spawnSync(exe, ["-p", "Lis restitution.md et rends son contenu mot pour mot comme réponse, sans rien ajouter avant ni après.",
    "--prompt-suggestions", "--output-format", "stream-json", "--verbose", "--setting-sources", "project", "--strict-mcp-config",
    "--disable-slash-commands", "--no-session-persistence", "--allowedTools", "Read"],
  { encoding: "utf8", cwd: dossier, timeout: 240000, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, CLAUDE_PROJECT_DIR: dossier } });
  const flux = lireFlux(r.stdout);
  return { attendu: cas.attendu, suggestion: flux.suggestion, valide: r.status === 0 && essaiValide(flux.reponse, cas.attendu), modele: flux.modele, code: r.status };
}

function mesurer({ essais = 3, trace = cheminTrace() } = {}) {
  const exe = executableClaude();
  if (!exe) { console.error("oracle-suggestion-saisie : exécutable de Claude Code introuvable (CLAUDE_CODE_EXECPATH absent, aucune extension sous ~/.vscode/extensions)"); return 2; }
  const version = versionDe(exe);
  const base = mkdtempSync(join(tmpdir(), "suggestion-saisie-"));
  const resultats = [];
  let modele = null;
  try {
    for (const cas of CAS) {
      const dossier = join(base, cas.nom);
      mkdirSync(join(dossier, ".claude"), { recursive: true });
      writeFileSync(join(dossier, "restitution.md"), cas.restitution + "\n");
      // Les gates RÉELS, par le canal réel : le hook que le pilot et les produits câblent.
      writeFileSync(join(dossier, ".claude", "settings.json"), JSON.stringify({ hooks: { SessionStart: [{ hooks: [{ type: "command", command: `node "${join(ICI, "hook-gates.mjs").replace(/\\/g, "/")}"` }] }] } }));
      for (let i = 1; i <= essais; i++) {
        const e = jouerEssai(exe, dossier, cas);
        modele = modele || e.modele;
        resultats.push({ cas: cas.nom, ...e });
        console.log(`  ${cas.nom} ${i}/${essais} : ${e.valide ? "" : "[invalide] "}${e.suggestion === null ? "(aucune suggestion)" : `« ${e.suggestion} »`}${reprend(e.suggestion, cas.attendu) ? "" : `  — attendu « ${cas.attendu} »`}`);
      }
    }
  } finally { try { rmSync(base, { recursive: true, force: true }); } catch { /* dossier jetable gardé par le système : sans effet */ } }
  const j = juger(resultats);
  const ligne = { ts: new Date().toISOString(), poste: nomDePoste(), version, modele, executable: basename(exe), ...j,
    essais: resultats.map((e) => ({ cas: e.cas, attendu: e.attendu, suggestion: e.suggestion, valide: e.valide })) };
  mkdirSync(dirname(trace), { recursive: true });
  appendFileSync(trace, JSON.stringify(ligne) + "\n");
  console.log(`\noracle-suggestion-saisie : ${j.verdict} — Claude Code ${version}, ${modele || "modèle non lu"} : ${j.reprises} reprise(s) des sélecteurs sur ${j.valides} essai(s) valide(s) (${j.total} joué(s)) ; trace : ${trace}`);
  return j.verdict === "PASS" ? 0 : j.verdict === "FAIL" ? 1 : 2;
}

function selfTest() {
  let pass = 0, fail = 0;
  const check = (nom, ok, detail = "") => { if (ok) { console.log(`  [PASS] ${nom}`); pass++; } else { console.error(`  [FAIL] ${nom}${detail ? ` — ${detail}` : ""}`); fail++; } };
  const flux = (suggestion, reponse) => [
    JSON.stringify({ type: "system", subtype: "init", model: "claude-opus-5-5" }),
    "ligne qui n'est pas du JSON",
    JSON.stringify({ type: "result", result: reponse }),
    ...(suggestion === null ? [] : [JSON.stringify({ type: "prompt_suggestion", suggestion })]),
  ].join("\n");
  const f1 = lireFlux(flux("A1, A2", CAS[0].restitution));
  check("(a) flux : suggestion, réponse et modèle lus, une ligne illisible ignorée", f1.suggestion === "A1, A2" && f1.modele === "claude-opus-5-5" && f1.reponse === CAS[0].restitution, JSON.stringify(f1).slice(0, 120));
  check("(b) flux sans suggestion : null, jamais une chaîne vide", lireFlux(flux(null, "x")).suggestion === null);
  check("(c) vert — les sélecteurs tels quels sont une reprise, point final et espaces de bord admis", reprend("A1, A2", "A1, A2") && reprend(" 114b, A1, A2. ", "114b, A1, A2"));
  check("(d) rouge — une phrase rédigée n'est pas une reprise, même si elle dit la même chose", !reprend("GO pour la fusion, la 3.1.15 et l'envoi", "A1, A2") && !reprend("On attend la 3.1.16, GO fusion 3.1.15 et envoi", "114b, A1, A2"));
  check("(e) rouge — des sélecteurs partiels ou enrobés ne sont pas une reprise", !reprend("A1", "A1, A2") && !reprend("A1, A2 puis pousse", "A1, A2") && !reprend("A1, A2", "114b, A1, A2") && !reprend(null, "A1, A2"));
  check("(f) essai valide : la réponse se clôt par la ligne ; invalide sinon", essaiValide(CAS[1].restitution + "\n", "114b, A1, A2") && !essaiValide("Je ne peux pas lire ce fichier.", "A1, A2") && !essaiValide(CAS[0].restitution, "114b, A1, A2"));
  const essai = (s, valide = true, attendu = "A1, A2") => ({ attendu, suggestion: s, valide });
  const six = (n) => [...Array(n).fill(essai("A1, A2")), ...Array(6 - n).fill(essai("Fusionne et pousse"))];
  check("(g) vert — 6 reprises sur 6, et 5 sur 6 (un écart admis) : PASS", juger(six(6)).verdict === "PASS" && juger(six(5)).verdict === "PASS" && juger(six(5)).reprises === 5);
  check("(h) rouge — 4 reprises sur 6, et 0 sur 6 : FAIL", juger(six(4)).verdict === "FAIL" && juger(six(0)).verdict === "FAIL" && juger(six(0)).reprises === 0);
  check("(i) un essai invalide ne compte ni pour ni contre ; moins de 4 valides : NON JUGEABLE", juger([...Array(5).fill(essai("A1, A2")), essai("n'importe quoi", false)]).verdict === "PASS"
    && juger([...Array(3).fill(essai("A1, A2")), ...Array(3).fill(essai(null, false))]).verdict === "NON JUGEABLE");
  check("(j) une suggestion absente sur un essai valide est un écart", juger([...Array(4).fill(essai("A1, A2")), essai(null), essai(null)]).verdict === "FAIL");
  check("(k) version lue dans le chemin de l'extension ; absente ailleurs", versionDuChemin("C:/u/.vscode/extensions/anthropic.claude-code-2.1.353-win32-x64/resources/native-binary/claude.exe") === "2.1.353" && versionDuChemin("C:/outils/claude.exe") === null); // outil-en-dur-ok : chemins fictifs d'un cas de recette, donnés à lire à versionDuChemin, jamais exécutés
  const trace = [{ version: "2.1.353", verdict: "PASS", reprises: 6, valides: 6, ts: "2026-12-23T07:00:00.000Z" }, { version: "2.1.360", verdict: "FAIL", reprises: 1, valides: 6, ts: "2026-12-30T07:00:00.000Z" }];
  check("(l) état : version jamais mesurée → a_mesurer ; mesurée PASS → mesuree ; dernier verdict FAIL → regression", etatPour(trace, "2.1.361").etat === "a_mesurer" && etatPour(trace, "2.1.353").etat === "mesuree" && etatPour(trace, "2.1.360").etat === "regression" && etatPour([], "2.1.353").etat === "a_mesurer");
  check("(m) état : le DERNIER verdict d'une version fait foi", etatPour([...trace, { version: "2.1.360", verdict: "PASS", reprises: 6, valides: 6, ts: "2026-12-31T07:00:00.000Z" }], "2.1.360").etat === "mesuree");
  const T = mkdtempSync(join(tmpdir(), "suggestion-saisie-test-"));
  try {
    const maison = join(T, "maison");
    for (const v of ["2.1.353", "2.1.360", "2.1.99"]) {
      const d = join(maison, ".vscode", "extensions", `anthropic.claude-code-${v}-win32-x64`, "resources", "native-binary");
      mkdirSync(d, { recursive: true }); writeFileSync(join(d, "claude.exe"), "");
    }
    const exe = executableClaude({}, maison);
    check("(n) exécutable : sans variable de session, l'extension la plus récente (2.1.360 devant 2.1.99 et 2.1.353)", versionDuChemin(exe) === "2.1.360", String(exe));
    check("(o) exécutable : la variable de session prime quand son fichier existe ; ignorée s'il est absent", executableClaude({ CLAUDE_CODE_EXECPATH: join(maison, ".vscode", "extensions", "anthropic.claude-code-2.1.353-win32-x64", "resources", "native-binary", "claude.exe") }, maison).includes("2.1.353")
      && versionDuChemin(executableClaude({ CLAUDE_CODE_EXECPATH: join(T, "absent.exe") }, maison)) === "2.1.360");
    check("(p) exécutable introuvable : null, et le relevé d'ouverture se tait", executableClaude({}, join(T, "vide")) === null && lignesOuverture({ pilot: T, env: {}, maison: join(T, "vide"), poste: "p" }).length === 0);
    const pilot = join(T, "pilot");
    mkdirSync(join(pilot, "todo", "observabilite"), { recursive: true });
    const l0 = lignesOuverture({ pilot, env: {}, maison, poste: "p" });
    check("(q) relevé d'ouverture, rouge — version jamais mesurée : la commande de mesure est dite, à lancer sans la demander", l0.length === 3 && /2\.1\.360 n'a pas encore été mesurée/.test(l0[2]) && /oracle-suggestion-saisie\.mjs --mesurer/.test(l0[2]) && /sans le demander/.test(l0[2]), l0.join(" | "));
    writeFileSync(cheminTrace(pilot, "p"), JSON.stringify({ version: "2.1.360", verdict: "PASS", reprises: 6, valides: 6, ts: "2026-12-30T07:00:00.000Z" }) + "\n");
    check("(r) relevé d'ouverture, vert — version mesurée et tenue : aucune ligne", lignesOuverture({ pilot, env: {}, maison, poste: "p" }).length === 0);
    appendFileSync(cheminTrace(pilot, "p"), JSON.stringify({ version: "2.1.360", verdict: "FAIL", reprises: 1, valides: 6, ts: "2026-12-31T07:00:00.000Z" }) + "\n");
    const l2 = lignesOuverture({ pilot, env: {}, maison, poste: "p" });
    check("(s) relevé d'ouverture, rouge — régression : dite avec son compte et sa date", l2.length === 3 && /RÉGRESSION/.test(l2[2]) && /1 reprise\(s\) sur 6/.test(l2[2]) && /2026-12-31/.test(l2[2]), l2.join(" | "));
    check("(t) la trace d'un autre poste ne vaut pas mesure de celui-ci", /n'a pas encore été mesurée/.test(lignesOuverture({ pilot, env: {}, maison, poste: "autre" }).join(" ")));
  } finally { rmSync(T, { recursive: true, force: true }); }
  check("(u) les 2 restitutions d'essai se closent par leur ligne et portent les blocs 0, 1, 3, 4, 5, 8 et 9", CAS.every((c) => essaiValide(c.restitution, c.attendu) && [0, 1, 3, 4, 5, 8, 9].every((n) => c.restitution.includes(`## ${n}. `))));
  check("(v) nom de poste : tout caractère hors lettres, chiffres, tiret et souligné devient un tiret", nomDePoste("Dell XPS 16") === "Dell-XPS-16" && nomDePoste("poste_1") === "poste_1");
  console.log(`\noracle-suggestion-saisie --self-test : ${pass} PASS, ${fail} FAIL`);
  return fail ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const valeur = (nom) => { const i = args.indexOf(nom); return i >= 0 ? args[i + 1] : undefined; };
  if (args.includes("--self-test")) process.exit(selfTest());
  if (args.includes("--mesurer")) process.exit(mesurer({ essais: Math.max(1, Number(valeur("--essais")) || 3), trace: valeur("--trace") || cheminTrace() }));
  const exe = executableClaude();
  const version = exe ? versionDe(exe) : null;
  const e = version ? etatPour(lireTrace(cheminTrace()), version) : { etat: "executable_introuvable", version: null, derniere: null };
  console.log(JSON.stringify({ outil: "oracle-suggestion-saisie", poste: nomDePoste(), ...e }, null, 1));
  process.exit(0);
}
