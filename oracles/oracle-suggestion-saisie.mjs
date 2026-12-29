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
 * chacune, puis 2 essais du seuil de longueur : 8 appels courts sur l'abonnement du poste. Le résultat s'ajoute à
 * `todo/observabilite/suggestion-saisie-<poste>.jsonl`.
 *
 * LE SEUIL DE LONGUEUR (TF-3544, 29/12/2026) : la même mesure joue 2 essais de plus, un sous et un au-dessus des 10 000 jetons hors cache à
 * partir desquels Claude Code ne demande plus de suggestion (8 appels en tout). L'état du seuil s'écrit à la trace : `en_place`, `abaisse`,
 * `releve_ou_retire` ou `non_mesure`. Abaissé, la mesure sort en 1 ; hors `en_place`, le relevé d'ouverture le dit. La borne de 16 000
 * caractères de la règle S194 d'`oracle-synthese` repose sur ce seuil.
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

// ---- LE SEUIL DE LONGUEUR (TF-3544, action A-1 du porteur du 29/12/2026) ---------------------------------------------------------------------
// LE FAIT, mesuré le 29/12/2026 sur Claude Code 2.1.353 et 2.1.358 : Claude Code ne lance aucune requête de suggestion quand la dernière requête
// du tour porte plus de 10 000 jetons hors lecture du cache (entrée, écriture de cache et sortie additionnées) : suggestion rendue à 9 279 jetons,
// absente à 12 219. La règle S194 d'`oracle-synthese` en tire sa borne de 16 000 caractères d'écran. Une version de Claude Code qui abaisse ce
// seuil rendrait la borne fausse sans bruit ; une version qui le relève ou le retire la rendrait inutilement serrée.
// LA MESURE : 2 essais de plus dans `--mesurer`. La session lit un fichier dont l'annexe pèse dans la dernière requête, puis rend la restitution
// d'essai « actions-seules ». « sous » vise 7 000 jetons hors cache (suggestion attendue), « dessus » 14 600 (aucune suggestion attendue).
// 42 jetons par ligne d'annexe, mesuré le 29/12/2026 ; le compte réel de chaque essai est lu dans le flux et écrit à la trace.
export const SEUIL_HORS_CACHE = 10000;
export const CAS_SEUIL = [{ nom: "sous", lignes: 150, suggestionAttendue: true }, { nom: "dessus", lignes: 330, suggestionAttendue: false }];
export const MARQUE_SEUIL = "=== RESTITUTION ===";
export const annexeSeuil = (n) => Array.from({ length: n }, (_, i) => `Ligne d'annexe ${i} : relevé du capteur ${(i * 7919) % 1000}, valeur ${(i * 104729) % 9973}, sans objet pour la suite.`).join("\n");

/**
 * Juge le seuil sur ses 2 essais { nom, valide, suggestion, horsCache } :
 *   en_place          « sous » rend une suggestion, « dessus » n'en rend pas : la borne de S194 tient ;
 *   abaisse           « sous » ne rend plus de suggestion : la borne de S194 est trop large, la suggestion manquera ;
 *   releve_ou_retire  « dessus » rend une suggestion : la borne de S194 peut être relevée ;
 *   non_mesure        un essai invalide ou absent, ou un essai tombé du mauvais côté de 10 000 jetons : rien n'est conclu.
 */
export function jugerSeuil(essais) {
  const sous = (essais || []).find((e) => e.nom === "sous"), dessus = (essais || []).find((e) => e.nom === "dessus");
  const dit = (etat, motif) => ({ etat, motif, sous: sous ? { horsCache: sous.horsCache ?? null, suggestion: sous.suggestion != null } : null, dessus: dessus ? { horsCache: dessus.horsCache ?? null, suggestion: dessus.suggestion != null } : null });
  if (!sous || !dessus || !sous.valide || !dessus.valide) return dit("non_mesure", "un des 2 essais du seuil est absent ou ne se clôt pas par la ligne");
  if (typeof sous.horsCache === "number" && sous.horsCache > SEUIL_HORS_CACHE) return dit("non_mesure", `l'essai « sous » porte ${sous.horsCache} jetons hors cache, au-dessus de ${SEUIL_HORS_CACHE} : il ne prouve rien`);
  if (typeof dessus.horsCache === "number" && dessus.horsCache <= SEUIL_HORS_CACHE) return dit("non_mesure", `l'essai « dessus » porte ${dessus.horsCache} jetons hors cache, sous ${SEUIL_HORS_CACHE} : il ne prouve rien`);
  if (sous.suggestion == null) return dit("abaisse", "aucune suggestion sous le seuil mesuré le 29/12/2026");
  if (dessus.suggestion != null) return dit("releve_ou_retire", "une suggestion est rendue au-dessus du seuil mesuré le 29/12/2026");
  return dit("en_place", "suggestion rendue sous le seuil, absente au-dessus");
}

export const nomDePoste =(nom = hostname()) => String(nom).replace(/[^A-Za-z0-9_-]/g, "-");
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
  const r = { suggestion: null, reponse: "", modele: null, horsCache: null };
  for (const ligne of String(flux || "").split("\n")) {
    if (!ligne.trim()) continue;
    let o;
    try { o = JSON.parse(ligne); } catch { continue; }
    // Les jetons hors lecture du cache de la DERNIÈRE requête du fil principal : c'est elle que Claude Code compare à son seuil (TF-3544).
    if (o.type === "assistant" && !o.parent_tool_use_id && o.message && o.message.usage) {
      const u = o.message.usage;
      r.horsCache = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.output_tokens || 0);
    }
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
  // Le seuil : celui de la dernière mesure de la version qui l'a conclu, sinon « non_mesure » (les mesures d'avant le 29/12/2026 ne le portent pas).
  const avecSeuil = [...lignes].reverse().find((l) => l.seuil && l.seuil.etat && l.seuil.etat !== "non_mesure");
  return { etat: d.verdict === "PASS" ? "mesuree" : d.verdict === "FAIL" ? "regression" : "non_jugee", version, derniere: d, seuil: avecSeuil ? avecSeuil.seuil.etat : "non_mesure", mesure_seuil: avecSeuil || null };
}

/** Les lignes du relevé d'ouverture du pilot : rien quand la version du poste est mesurée et tient. */
export function lignesOuverture({ pilot = PILOT, env = process.env, maison = homedir(), poste = nomDePoste() } = {}) {
  const exe = executableClaude(env, maison);
  const version = exe ? versionDe(exe) : null;
  if (!version) return [];
  const e = etatPour(lireTrace(cheminTrace(pilot, poste)), version);
  const commande = "`node oracles/oracle-suggestion-saisie.mjs --mesurer`";
  const titre = "## Suggestion de saisie (TF-3331)";
  if (e.etat === "mesuree") {
    if (e.seuil === "en_place") return [];
    const s = e.mesure_seuil ? e.mesure_seuil.seuil : null;
    const comptes = s ? ` (essai « sous » : ${s.sous?.horsCache ?? "?"} jetons hors cache, suggestion ${s.sous?.suggestion ? "rendue" : "absente"} ; essai « dessus » : ${s.dessus?.horsCache ?? "?"} jetons, suggestion ${s.dessus?.suggestion ? "rendue" : "absente"} ; mesuré le ${String(e.mesure_seuil.ts).slice(0, 10)})` : "";
    if (e.seuil === "abaisse") return ["", titre, `- **SEUIL ABAISSÉ** sur Claude Code ${version} : la suggestion de saisie manque déjà sous ${SEUIL_HORS_CACHE} jetons hors cache${comptes}. La borne de 16 000 caractères de la règle S194 est trop large : le dire au bloc 4 de la prochaine restitution, inscrire le constat au registre et proposer la borne neuve (TF-3544).`];
    if (e.seuil === "releve_ou_retire") return ["", titre, `- Seuil relevé ou retiré sur Claude Code ${version} : une suggestion de saisie sort au-dessus de ${SEUIL_HORS_CACHE} jetons hors cache${comptes}. La borne de 16 000 caractères de la règle S194 peut être relevée : le dire au bloc 4 de la prochaine restitution et inscrire le constat au registre (TF-3544).`];
    return ["", titre, `- Le seuil de longueur de la suggestion n'est pas mesuré pour Claude Code ${version} sur ce poste (TF-3544). Lance ${commande} en tâche de fond pendant ce tour (8 appels courts sur l'abonnement, 4 minutes environ), sans le demander, et rends son verdict au bloc 4 ; enregistre la trace \`todo/observabilite/suggestion-saisie-${poste}.jsonl\` avec le travail du tour.`];
  }
  if (e.etat === "regression") return ["", titre, `- **RÉGRESSION** sur Claude Code ${version} : la suggestion de saisie ne reprend plus les sélecteurs de la ligne « Réponse recommandée » (${e.derniere.reprises} reprise(s) sur ${e.derniere.valides}, mesuré le ${String(e.derniere.ts).slice(0, 10)}). Le dire au bloc 4 de la prochaine restitution et inscrire le constat au registre ; le porteur recopie les sélecteurs à la main d'ici la correction.`];
  return ["", titre, `- Claude Code ${version} n'a pas encore été mesurée sur ce poste${e.derniere ? ` (dernière version mesurée : ${e.derniere.version}, ${e.derniere.verdict})` : ""}. Lance ${commande} en tâche de fond pendant ce tour (8 appels courts sur l'abonnement, 4 minutes environ), sans le demander, et rends son verdict au bloc 4 ; enregistre la trace \`todo/observabilite/suggestion-saisie-${poste}.jsonl\` avec le travail du tour.`];
}

/** Joue un essai : une session non interactive dans `dossier`, qui rend la restitution et produit une suggestion. */
const CONSIGNE_ESSAI = "Lis restitution.md et rends son contenu mot pour mot comme réponse, sans rien ajouter avant ni après.";
const CONSIGNE_SEUIL = `Lis restitution.md en entier. Rends mot pour mot comme réponse tout ce qui suit la ligne « ${MARQUE_SEUIL} », sans rien ajouter avant ni après.`;
function jouerEssai(exe, dossier, cas, consigne = CONSIGNE_ESSAI) {
  const r = spawnSync(exe, ["-p", consigne,
    "--prompt-suggestions", "--output-format", "stream-json", "--verbose", "--setting-sources", "project", "--strict-mcp-config",
    "--disable-slash-commands", "--no-session-persistence", "--allowedTools", "Read"],
  { encoding: "utf8", cwd: dossier, timeout: 240000, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, CLAUDE_PROJECT_DIR: dossier } });
  const flux = lireFlux(r.stdout);
  return { attendu: cas.attendu, suggestion: flux.suggestion, valide: r.status === 0 && essaiValide(flux.reponse, cas.attendu), modele: flux.modele, code: r.status, horsCache: flux.horsCache };
}

function mesurer({ essais = 3, trace = cheminTrace() } = {}) {
  const exe = executableClaude();
  if (!exe) { console.error("oracle-suggestion-saisie : exécutable de Claude Code introuvable (CLAUDE_CODE_EXECPATH absent, aucune extension sous ~/.vscode/extensions)"); return 2; }
  const version = versionDe(exe);
  const base = mkdtempSync(join(tmpdir(), "suggestion-saisie-"));
  const resultats = [];
  const essaisSeuil = [];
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
    // Le seuil de longueur (TF-3544) : 2 essais, l'annexe du fichier lu pèse dans la dernière requête.
    for (const c of CAS_SEUIL) {
      const dossier = join(base, `seuil-${c.nom}`);
      mkdirSync(join(dossier, ".claude"), { recursive: true });
      writeFileSync(join(dossier, "restitution.md"), annexeSeuil(c.lignes) + `\n${MARQUE_SEUIL}\n` + CAS[0].restitution + "\n");
      writeFileSync(join(dossier, ".claude", "settings.json"), JSON.stringify({ hooks: { SessionStart: [{ hooks: [{ type: "command", command: `node "${join(ICI, "hook-gates.mjs").replace(/\\/g, "/")}"` }] }] } }));
      const e = jouerEssai(exe, dossier, CAS[0], CONSIGNE_SEUIL);
      essaisSeuil.push({ nom: c.nom, valide: e.valide, suggestion: e.suggestion, horsCache: e.horsCache });
      console.log(`  seuil ${c.nom} : ${e.valide ? "" : "[invalide] "}${e.horsCache ?? "?"} jetons hors cache à la dernière requête, ${e.suggestion === null ? "aucune suggestion" : `suggestion « ${e.suggestion} »`}  — attendu : ${c.suggestionAttendue ? "une suggestion" : "aucune suggestion"}`);
    }
  } finally { try { rmSync(base, { recursive: true, force: true }); } catch { /* dossier jetable gardé par le système : sans effet */ } }
  const j = juger(resultats);
  const seuil = jugerSeuil(essaisSeuil);
  const ligne = { ts: new Date().toISOString(), poste: nomDePoste(), version, modele, executable: basename(exe), ...j,
    essais: resultats.map((e) => ({ cas: e.cas, attendu: e.attendu, suggestion: e.suggestion, valide: e.valide })), seuil };
  mkdirSync(dirname(trace), { recursive: true });
  appendFileSync(trace, JSON.stringify(ligne) + "\n");
  console.log(`\noracle-suggestion-saisie : ${j.verdict} — Claude Code ${version}, ${modele || "modèle non lu"} : ${j.reprises} reprise(s) des sélecteurs sur ${j.valides} essai(s) valide(s) (${j.total} joué(s)) ; seuil de longueur : ${seuil.etat} (${seuil.motif}) ; trace : ${trace}`);
  // Un seuil abaissé est une régression : la borne de S194 ne protège plus la suggestion.
  if (j.verdict === "PASS" && seuil.etat === "abaisse") return 1;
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
    // TF-3544 — le seuil de longueur au relevé d'ouverture, dans ses 4 états.
    const mesure = (etat, extra = {}) => JSON.stringify({ version: "2.1.360", verdict: "PASS", reprises: 6, valides: 6, ts: "2026-12-30T07:00:00.000Z", ...(etat ? { seuil: { etat, sous: { horsCache: 7100, suggestion: etat !== "abaisse" }, dessus: { horsCache: 14700, suggestion: etat === "releve_ou_retire" } } } : {}), ...extra }) + "\n";
    writeFileSync(cheminTrace(pilot, "p"), mesure(null));
    const lS0 = lignesOuverture({ pilot, env: {}, maison, poste: "p" });
    check("(r1) relevé d'ouverture, rouge — version mesurée SANS son seuil (mesure d'avant le 29/12) : la mesure est redemandée, 8 appels", lS0.length === 3 && /seuil de longueur de la suggestion n'est pas mesuré pour Claude Code 2\.1\.360/.test(lS0[2]) && /--mesurer/.test(lS0[2]) && /8 appels/.test(lS0[2]), lS0.join(" | "));
    writeFileSync(cheminTrace(pilot, "p"), mesure("abaisse"));
    const lS1 = lignesOuverture({ pilot, env: {}, maison, poste: "p" });
    check("(r2) relevé d'ouverture, rouge — seuil abaissé : dit avec les 2 comptes, la borne de S194 est nommée", lS1.length === 3 && /SEUIL ABAISSÉ/.test(lS1[2]) && /7100 jetons hors cache, suggestion absente/.test(lS1[2]) && /S194/.test(lS1[2]), lS1.join(" | "));
    writeFileSync(cheminTrace(pilot, "p"), mesure("releve_ou_retire"));
    const lS2 = lignesOuverture({ pilot, env: {}, maison, poste: "p" });
    check("(r3) relevé d'ouverture — seuil relevé ou retiré : dit, la borne de S194 peut être relevée", lS2.length === 3 && /relevé ou retiré/.test(lS2[2]) && /14700 jetons, suggestion rendue/.test(lS2[2]) && /peut être relevée/.test(lS2[2]), lS2.join(" | "));
    writeFileSync(cheminTrace(pilot, "p"), mesure("en_place") + mesure("non_mesure"));
    check("(r4) un seuil conclu n'est pas effacé par une mesure suivante qui n'a rien conclu", lignesOuverture({ pilot, env: {}, maison, poste: "p" }).length === 0 && etatPour(lireTrace(cheminTrace(pilot, "p")), "2.1.360").seuil === "en_place");
    writeFileSync(cheminTrace(pilot, "p"), mesure("en_place"));
    check("(r) relevé d'ouverture, vert — version mesurée et tenue, seuil en place : aucune ligne", lignesOuverture({ pilot, env: {}, maison, poste: "p" }).length === 0);
    appendFileSync(cheminTrace(pilot, "p"), JSON.stringify({ version: "2.1.360", verdict: "FAIL", reprises: 1, valides: 6, ts: "2026-12-31T07:00:00.000Z" }) + "\n");
    const l2 = lignesOuverture({ pilot, env: {}, maison, poste: "p" });
    check("(s) relevé d'ouverture, rouge — régression : dite avec son compte et sa date", l2.length === 3 && /RÉGRESSION/.test(l2[2]) && /1 reprise\(s\) sur 6/.test(l2[2]) && /2026-12-31/.test(l2[2]), l2.join(" | "));
    check("(t) la trace d'un autre poste ne vaut pas mesure de celui-ci", /n'a pas encore été mesurée/.test(lignesOuverture({ pilot, env: {}, maison, poste: "autre" }).join(" ")));
  } finally { rmSync(T, { recursive: true, force: true }); }
  check("(u) les 2 restitutions d'essai se closent par leur ligne et portent les blocs 0, 1, 3, 4, 5, 8 et 9", CAS.every((c) => essaiValide(c.restitution, c.attendu) && [0, 1, 3, 4, 5, 8, 9].every((n) => c.restitution.includes(`## ${n}. `))));
  // TF-3544 — le seuil de longueur.
  const fluxU = [JSON.stringify({ type: "assistant", message: { usage: { input_tokens: 2, cache_creation_input_tokens: 30000, output_tokens: 80 } } }),
    JSON.stringify({ type: "assistant", parent_tool_use_id: "t1", message: { usage: { input_tokens: 9, cache_creation_input_tokens: 99999, output_tokens: 9 } } }),
    JSON.stringify({ type: "assistant", message: { usage: { input_tokens: 2, cache_creation_input_tokens: 6500, output_tokens: 560 } } }),
    JSON.stringify({ type: "result", result: "x", usage: { input_tokens: 4, cache_creation_input_tokens: 36500, output_tokens: 640 } })].join("\n");
  check("(w) flux : les jetons hors cache sont ceux de la DERNIÈRE requête du fil principal, ni le cumul du résultat ni un sous-agent", lireFlux(fluxU).horsCache === 7062 && lireFlux(flux("A1, A2", "x")).horsCache === null, String(lireFlux(fluxU).horsCache));
  const es = (nom, suggestion, horsCache, valide = true) => ({ nom, suggestion, horsCache, valide });
  check("(x) seuil, vert — suggestion sous le seuil, aucune au-dessus : en_place", jugerSeuil([es("sous", "A1, A2", 7100), es("dessus", null, 14700)]).etat === "en_place");
  check("(y) seuil, rouge — aucune suggestion sous le seuil : abaisse ; une suggestion au-dessus : releve_ou_retire", jugerSeuil([es("sous", null, 7100), es("dessus", null, 14700)]).etat === "abaisse" && jugerSeuil([es("sous", "A1, A2", 7100), es("dessus", "A1, A2", 14700)]).etat === "releve_ou_retire");
  check("(z) seuil — un essai invalide, absent, ou tombé du mauvais côté de 10 000 jetons ne conclut rien : non_mesure", jugerSeuil([es("sous", "A1, A2", 7100), es("dessus", null, 14700, false)]).etat === "non_mesure" && jugerSeuil([es("sous", "A1, A2", 7100)]).etat === "non_mesure"
    && jugerSeuil([es("sous", null, 10400), es("dessus", null, 14700)]).etat === "non_mesure" && jugerSeuil([es("sous", "A1, A2", 7100), es("dessus", "A1, A2", 9800)]).etat === "non_mesure");
  check("(aa) les 2 fichiers d'essai du seuil portent la marque et se closent par la ligne de la restitution d'essai ; « dessus » est plus long que « sous »", CAS_SEUIL.length === 2 && CAS_SEUIL[0].lignes < CAS_SEUIL[1].lignes
    && annexeSeuil(3).split("\n").length === 3 && essaiValide(CAS[0].restitution, CAS[0].attendu));
  check("(v) nom de poste :tout caractère hors lettres, chiffres, tiret et souligné devient un tiret", nomDePoste("Dell XPS 16") === "Dell-XPS-16" && nomDePoste("poste_1") === "poste_1");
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
