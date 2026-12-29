#!/usr/bin/env node
/**
 * hook-flotte.mjs — UNE DÉLÉGATION VISE UN AGENT DE LA FLOTTE, OU DIT SA DÉROGATION (D-19 (a) du 18/10/2026).
 *
 * LE FAIT. Relevé du 18/10/2026 sur les transcriptions du poste, 30 jours : 191 sous-agents génériques
 * sur 201, aucun appel sur 157 ne transmettait l'effort de sa classe de tâche (règle TF-1557 du 13/10),
 * et les produits déléguaient 75 fois sur 97 sans nommer de modèle — donc au modèle et à l'effort de la
 * session. Chaque règle de la flotte dépendait de ce que la session écrivait dans la consigne au moment
 * de l'appel (étude `output/03-etudes/20261018-etude-opportunite-flotte-d-agents.md`, constats M-01 à M-09).
 * La flotte est désormais définie (`gabarits/flotte/*.yaml`, compilée en `.claude/agents/`) : chaque agent
 * y porte son modèle, son effort et ses outils. Ce hook rappelle cette flotte au moment où l'on délègue.
 *
 * CE QUE FAIT CE HOOK. Hook `PreToolUse` sur l'outil qui lance un sous-agent (`Agent`, ancien nom `Task`).
 * Il laisse passer sans rien dire :
 *   · un agent nommé du projet ou du poste (un fichier `.claude/agents/<nom>.md`) ;
 *   · un agent intégré dont le modèle est fixé par le harnais (`claude-code-guide`, `statusline-setup`) ;
 *   · un agent générique (`general-purpose`, `claude`, `Explore`, `Plan`, ou aucun type) quand l'appel déclare À LA
 *     FOIS `model` et `effort` : c'est une dérogation dite, que le relevé de flotte comptera.
 * Sinon il AVERTIT : un rappel entre dans le contexte de la session (`additionalContext`), qui nomme la
 * flotte disponible et ce qui manque à l'appel. L'avertissement reste le défaut (D-19 (a)) ; les seuls refus
 * (exit 2) sont ceux que ce fichier nomme : isolation (TF-2426), copie occupée (TF-2621) et consigne
 * d'agent constructeur ou Opus sans ses rubriques (TF-3171).
 *
 * NON JUGÉ (déclaré). Le choix du BON agent pour la tâche (un `explorateur` lancé sur une construction
 * passe) ; les sous-agents lancés par un script ou une CLI (`claude -p`), qui ne passent pas par l'outil.
 *
 * Depuis le 20/12/2026 (D-308 (b), ISTO 3.0.0), il ne rappelle plus la relecture de la consigne à l'appel de chaque agent : ce rappel (D-23 (a) du 18/10/2026, en service par D-73 (b)) est
 * RETIRÉ avec le contrôle qu'il annonçait (`--preparer consigne` du script de relecture). Les consignes d'agent restent jugées ici, au lancement, par les refus nommés plus bas (rubriques, isolation, copie occupée).
 *
 * Depuis le 24/12/2026 (ISTO 3.2, ligne F3), il AVERTIT aussi quand la consigne d'un agent qui écrit ne recopie ni l'usage ni sa ligne du fil (`jugerUsageEtFil`) : un avertissement, jamais
 * un refus, jugé hors des rubriques qui font refuser une consigne de constructeur ; un agent de lecture seule n'est pas averti. Le contrôle ne vaut que sous un référentiel ISTO
 * qui porte le fil : celui du pilot, ou celui qu'un produit a hérité en 3.2 ou plus (`referentielIsto` de `lib-referentiel-isto.mjs`) ; ailleurs, rien ne change.
 *
 * Et quand l'appel demande `isolation: "worktree"` depuis une racine de session dont la lettre de lecteur est en minuscule
 * (`c:\…`), il avertit que le harnais refusera l'isolation et nomme la racine canonique (TF-2443, voir `racineEnMinuscule`).
 * NON JUGÉ de ce volet : une isolation posée par la définition d'un agent (`isolation: worktree` en tête de son `.md`), que
 * l'entrée du hook ne porte pas.
 *
 * Et quand l'appel demande `isolation: "worktree"`, il REFUSE (exit 2) si le dossier courant n'est pas dans le dépôt du produit de la session, ou si la
 * consigne ne nomme pas le dépôt de la copie de travail (TF-2426, voir `jugerIsolation`).
 *
 * Usage : node oracles\hook-flotte.mjs      (stdin : JSON du hook PreToolUse)
 * Exit : 0 ; l'avertissement sort sur stdout en JSON `hookSpecificOutput.additionalContext`. 2 pour un refus (isolation TF-2426, copie occupée TF-2621, rubriques TF-3171), motif sur stderr.
 *        La remise d'un test du lecteur (D-352 (a) du 29/12/2026, `jugerRemise`) rend en plus `hookSpecificOutput.updatedInput` : l'entrée de l'outil, la consigne à la place de l'appel court.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { racineDuProjet } from "./lib-racine-projet.mjs";
import { jugerForgeRoot, remedeForgeRoot } from "./lib-racine-parc.mjs";
import { referentielIsto } from "./lib-referentiel-isto.mjs";

export const OUTILS = new Set(["Agent", "Task"]);
export const GENERIQUES = new Set(["general-purpose", "claude", "Explore", "Plan", ""]);
export const INTEGRES_FIXES = new Set(["claude-code-guide", "statusline-setup"]);
/** Les agents d'ÉCRITURE de la flotte (conservé pour les appelants). */
export const AGENTS_D_ECRITURE = new Set(["campagne", "constructeur", "redacteur"]);

/** Les agents nommés visibles depuis un dossier de projet : `.claude/agents/` du projet et du poste. */
export function agentsNommes(cwd, maison = homedir()) {
  const noms = new Set();
  for (const d of [join(cwd || ".", ".claude", "agents"), join(maison, ".claude", "agents")]) {
    try {
      if (!existsSync(d)) continue;
      for (const f of readdirSync(d)) if (f.endsWith(".md")) noms.add(f.slice(0, -3));
    } catch { /* dossier illisible : aucun agent de plus */ }
  }
  return noms;
}

/**
 * TF-2443 (12/11/2026) — UNE RACINE DE SESSION À LETTRE DE LECTEUR MINUSCULE FAIT REFUSER L'ISOLATION.
 * Le fait, rejoué le 12/11/2026 avec Claude Code 2.1.322 depuis une racine `c:\…` puis `C:\…` : avec `isolation: "worktree"`,
 * la racine en minuscule rend « Refusing to use c:\…\.claude\worktrees\agent-… as an isolation worktree: git resolves its
 * working tree to C:/… » et laisse une copie vide verrouillée ; la même racine en majuscule réussit. Git résout toujours
 * `C:/…`, et le harnais compare les deux chemins à la casse près. Ce refus ne vit dans aucun hook ni outil du parc : il est
 * dans le harnais. Le remède est d'ouvrir la session sur la racine canonique ; ce rappel le dit AVANT le refus.
 */
export const LECTEUR_MINUSCULE = /^[a-z]:[\\/]/;
export function racineEnMinuscule(entree, env = process.env) {
  const ti = entree?.tool_input || {};
  if (typeof ti.isolation !== "string" || ti.isolation.trim() !== "worktree") return null;
  return [entree?.cwd, env?.CLAUDE_PROJECT_DIR].find((c) => typeof c === "string" && LECTEUR_MINUSCULE.test(c)) ?? null;
}
const messageRacine = (racine) => "RACINE DE SESSION EN MINUSCULE (TF-2443, 12/11/2026) — cet appel demande `isolation: \"worktree\"` depuis « " + racine
  + " » : git résout « " + racine[0].toUpperCase() + racine.slice(1) + " », le harnais compare les deux chemins à la casse près et refuse l'isolation "
  + "(« Refusing to use … as an isolation worktree: git resolves its working tree to C:/… »), en laissant une copie vide verrouillée sous `.claude/worktrees`. "
  + "Rouvrir la session sur « " + racine[0].toUpperCase() + racine.slice(1) + " » (lettre de lecteur en majuscule), ou lancer l'agent sans `isolation` sur un arbre "
  + "créé par `git worktree add` (consigne de campagne). Avertissement seulement : l'appel part tel quel.";

/**
 * TF-2426 (14/11/2026, décision R-58 du 10/11/2026) — L'ISOLATION SUIT LE DOSSIER COURANT DE LA SESSION, PAS LE PRODUIT QUE LA CONSIGNE NOMME.
 * Le fait (RP-62 de Produit-86, ledger seq 882) : un agent `constructeur` lancé avec `isolation: "worktree"` a reçu une copie de travail du dépôt de
 * Produit-84 au lieu de Produit-86, parce que la session venait d'y lire des migrations (son dossier courant y était resté). L'agent s'est arrêté sans rien
 * écrire ; sa relance a coûté environ 5 minutes. Le harnais crée la copie dans le dépôt du dossier courant, et rien dans l'appel ne le disait.
 * LA RÈGLE, en deux refus (PreToolUse, exit 2) : 1) le dépôt du dossier courant (`cwd` de l'entrée) est celui du PRODUIT de la session (`CLAUDE_PROJECT_DIR`) —
 * même dépôt, un arbre lié du même dépôt compris, jugé à son répertoire git commun ; 2) la consigne NOMME le dépôt de la copie de travail (son dossier, ou le
 * chemin du dépôt) : sans cette ligne, l'agent ne peut pas voir qu'il travaille ailleurs que chez le produit nommé.
 * NON JUGÉ, dit : un dossier courant qui n'est pas un dépôt git (le harnais refusera lui-même), une session sans `CLAUDE_PROJECT_DIR` (le refus 1 n'a rien à
 * comparer, le refus 2 reste joué), et une isolation posée par la définition d'un agent (`isolation: worktree` en tête de son `.md`), que l'entrée n'a pas.
 */
const norme = (p) => String(p || "").replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
export function depotDe(dossier) {
  if (typeof dossier !== "string" || !dossier || !existsSync(dossier)) return null;
  const r = spawnSync("git", ["-C", dossier, "rev-parse", "--path-format=absolute", "--show-toplevel", "--git-common-dir"], { encoding: "utf8", timeout: 10000 });
  if (r.status !== 0) return null;
  const [racine, commun] = String(r.stdout).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  return racine && commun ? { racine, commun, nom: basename(dirname(commun)), dossier: basename(racine) } : null;
}
export function jugerIsolation(entree, env = process.env) {
  const ti = entree?.tool_input || {};
  if (!OUTILS.has(entree?.tool_name) || typeof ti.isolation !== "string" || ti.isolation.trim() !== "worktree") return null;
  const courant = depotDe(entree?.cwd);
  if (!courant) return null;
  const session = env?.CLAUDE_PROJECT_DIR ? depotDe(env.CLAUDE_PROJECT_DIR) : null;
  if (session && norme(session.commun) !== norme(courant.commun))
    return "ISOLATION REFUSÉE (TF-2426, 14/11/2026) — cet appel demande `isolation: \"worktree\"` : le harnais crée la copie de travail du dépôt du DOSSIER COURANT de la session (« "
      + courant.racine + " »), qui n'est pas le dépôt du produit de la session (« " + session.racine + " »). Le 10/11/2026, un agent isolé a reçu la copie d'un autre produit que celui que "
      + "sa consigne nommait, parce que la session venait d'y lire des migrations ; il s'est arrêté sans rien écrire et sa relance a coûté environ 5 minutes. "
      + "Remède : revenir au dépôt du produit (`cd " + session.racine + "`) avant l'appel, ou lancer l'agent sans `isolation` sur un arbre créé par `git worktree add` (consigne de campagne).";
  const texte = norme(`${ti.prompt || ""}\n${ti.description || ""}`);
  const noms = [courant.nom, courant.dossier, courant.racine].filter(Boolean).map(norme);
  if (!noms.some((n) => texte.includes(n)))
    return "ISOLATION REFUSÉE (TF-2426, 14/11/2026) — l'appel d'un agent isolé doit NOMMER le dépôt de sa copie de travail : le harnais la crée dans le dépôt du dossier courant (« "
      + courant.nom + " », " + courant.racine + "), et ni la consigne ni la description ne le disent. Remède : ajouter à la consigne la ligne « Dépôt de la copie de travail : "
      + courant.nom + " », ou le chemin du dépôt ; l'agent voit ainsi qu'il travaille ailleurs que chez le produit nommé.";
  return null;
}

/**
 * TF-2621 (16/11/2026) — UNE COPIE DE TRAVAIL OCCUPÉE PAR UNE SESSION PORTE SON MARQUEUR, ET UNE AUTRE SESSION N'Y LANCE PAS SON AGENT.
 * Le fait (Produit-86, RP-67, ledger seq 962) : le 12/11/2026, deux sessions du même produit ont fait travailler chacune un constructeur dans la même copie de travail
 * (créée hors de l'isolation automatique) : 10 fichiers d'un agent écrits au milieu du travail commité de l'autre, collision vue seulement par un message entre sessions.
 * LA RÈGLE (décision R-58 du 16/11/2026) : à la création d'une copie, la session pose un marqueur d'occupation (session, run, agent, date) dans le RÉPERTOIRE GIT de la
 * copie (`<git-dir>/occupation-copie.json` : hors de l'arbre, jamais suivi, jamais commité, supprimé avec la copie) ; ce hook le lit avant tout lancement d'agent, pour le
 * dossier courant ET pour les chemins que la consigne nomme, et REFUSE (exit 2) quand l'occupante est une AUTRE session encore vivante. Une session est vivante quand sa
 * transcription (`<profil>/projects/*\/<session>.jsonl`) a été écrite depuis moins de 15 minutes, la même fenêtre que le suivi des agents ; sans transcription retrouvée, quand
 * le marqueur a moins de 15 minutes. Un marqueur dont l'occupante n'écrit plus ne retient personne.
 * NON JUGÉ, dit : une copie sans marqueur (rien à lire : la pose est le geste de la session qui crée la copie, `scripts/occuper-copie.mjs --poser`), une entrée sans `session_id`,
 * une occupante vivante dans une transcription que ce poste ne voit pas (un autre poste), et un agent lancé par un script ou une CLI hors de l'outil.
 */
export const OCCUPATION_FICHIER = "occupation-copie.json";
export const SEUIL_OCCUPATION_MS = 15 * 60 * 1000;
const MAX_COPIES_VISEES = 8;
export function repertoireGit(dossier) {
  if (typeof dossier !== "string" || !dossier || !existsSync(dossier)) return null;
  const r = spawnSync("git", ["-C", dossier, "rev-parse", "--path-format=absolute", "--show-toplevel", "--git-dir"], { encoding: "utf8", timeout: 10000 });
  if (r.status !== 0) return null;
  const [racine, git] = String(r.stdout).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  return racine && git ? { racine, git } : null;
}
export function lireOccupation(dossier) {
  const d = repertoireGit(dossier);
  if (!d) return null;
  try { return { ...JSON.parse(readFileSync(join(d.git, OCCUPATION_FICHIER), "utf8")), copie: d.racine }; } catch { return null; }
}
/** Pose le marqueur ; rend { ok, chemin } ou { ok: false, raison }. */
export function poserOccupation(dossier, { session, run = "", agent = "" }, maintenant = new Date()) {
  const d = repertoireGit(dossier);
  if (!d) return { ok: false, raison: `« ${dossier} » n'est pas une copie de travail git` };
  if (!session) return { ok: false, raison: "aucune session à inscrire" };
  const chemin = join(d.git, OCCUPATION_FICHIER);
  writeFileSync(chemin, JSON.stringify({ session, run, agent, date: maintenant.toISOString() }, null, 1) + "\n");
  return { ok: true, chemin, copie: d.racine };
}
export function libererOccupation(dossier) {
  const d = repertoireGit(dossier);
  if (!d) return { ok: false, raison: `« ${dossier} » n'est pas une copie de travail git` };
  const chemin = join(d.git, OCCUPATION_FICHIER);
  if (!existsSync(chemin)) return { ok: true, libere: false, copie: d.racine };
  rmSync(chemin);
  return { ok: true, libere: true, copie: d.racine };
}
/** Âge en ms de la dernière écriture de la transcription de la session, ou null si aucune n'est retrouvée sous les profils `.claude*` du poste. */
export function ageTranscription(session, { maison = homedir(), env = process.env, maintenant = Date.now() } = {}) {
  if (!/^[\w-]+$/.test(String(session))) return null;
  const profils = new Set([env?.CLAUDE_CONFIG_DIR].filter(Boolean));
  try { for (const e of readdirSync(maison, { withFileTypes: true })) if (e.isDirectory() && /^\.claude/.test(e.name)) profils.add(join(maison, e.name)); } catch { /* poste sans profil */ }
  let meilleur = null;
  for (const p of profils) {
    const projets = join(p, "projects");
    let dossiers = []; try { dossiers = readdirSync(projets, { withFileTypes: true }).filter((e) => e.isDirectory()); } catch { continue; }
    for (const d of dossiers) {
      try { const age = maintenant - statSync(join(projets, d.name, `${session}.jsonl`)).mtimeMs; if (meilleur === null || age < meilleur) meilleur = age; } catch { /* pas dans ce projet */ }
    }
  }
  return meilleur;
}
// TF-3427 (24/12/2026) : hors de Windows, un chemin absolu commence par « / ». Le relevé ne lisait que « C:\… » : sur une machine Linux, une copie nommée par la
// seule consigne n'était pas vue, et une seconde session y lançait son agent sans refus (cas rouge de la recette, machine hébergée). La barre qui ouvre le
// chemin ne suit ni un mot ni une autre barre : « forge/a.md » et « https://… » ne sont pas des chemins absolus. Sous Windows, rien ne change.
export const motifCheminAbsolu = (plateforme = process.platform) => (plateforme === "win32"
  ? /[A-Za-z]:[\\/][^\s"'`<>|*?()\[\]]+/g
  : /(?<![\w.:\\/-])(?:[A-Za-z]:[\\/]|\/)[^\s"'`<>|*?()\[\]]+/g);
/** Les dossiers que l'appel vise : le dossier courant, puis les chemins absolus de la consigne (au plus 8, dédoublonnés). */
export function copiesVisees(entree, plateforme = process.platform) {
  const ti = entree?.tool_input || {};
  const candidats = [entree?.cwd];
  for (const m of `${ti.prompt || ""}\n${ti.description || ""}`.matchAll(motifCheminAbsolu(plateforme))) candidats.push(m[0].replace(/[.,;:]+$/, ""));
  const vus = new Set(), sortie = [];
  for (const c of candidats) {
    if (typeof c !== "string" || !c || !existsSync(c)) continue;
    let dossier = c; try { if (!statSync(c).isDirectory()) dossier = dirname(c); } catch { continue; }
    const cle = norme(dossier);
    if (vus.has(cle)) continue;
    vus.add(cle); sortie.push(dossier);
    if (sortie.length >= MAX_COPIES_VISEES) break;
  }
  return sortie;
}
/** Le refus d'un lancement dans une copie occupée par une autre session vivante, ou null. */
export function jugerOccupation(entree, { maison, env = process.env, maintenant = Date.now() } = {}) {
  if (!OUTILS.has(entree?.tool_name)) return null;
  const session = typeof entree?.session_id === "string" ? entree.session_id : "";
  if (!session) return null;
  const vues = new Set();
  for (const dossier of copiesVisees(entree)) {
    const d = repertoireGit(dossier);
    if (!d || vues.has(norme(d.git))) continue;
    vues.add(norme(d.git));
    const m = lireOccupation(dossier);
    if (!m || !m.session || m.session === session) continue;
    const age = ageTranscription(m.session, { maison, env, maintenant });
    const ageMarqueur = maintenant - Date.parse(m.date);
    const vivante = age !== null ? age < SEUIL_OCCUPATION_MS : Number.isFinite(ageMarqueur) && ageMarqueur < SEUIL_OCCUPATION_MS;
    if (!vivante) continue;
    const preuve = age !== null ? `sa transcription a été écrite il y a ${Math.round(age / 60000)} min` : `son marqueur date de ${Math.round(ageMarqueur / 60000)} min et sa transcription est introuvable sur ce poste`;
    return `COPIE DE TRAVAIL OCCUPÉE (TF-2621, 16/11/2026) — « ${d.racine} » porte le marqueur de la session ${m.session}${m.run ? ` (run ${m.run}` : " ("}${m.agent ? `, agent ${m.agent}` : ""}, posé le ${m.date}), `
      + `encore vivante : ${preuve}. Lancer un agent ici ferait écrire deux sessions dans la même copie ; le 12/11/2026, 10 fichiers d'un agent ont ainsi été écrits au milieu du travail commité de l'autre (Produit-86, RP-67). `
      + `Remède : créer sa propre copie (\`git worktree add\`), y poser son marqueur (\`node scripts/occuper-copie.mjs --poser <copie> --session <identifiant>\`), puis lancer l'agent dedans ; `
      + `ou attendre la fin de l'autre session ; si elle est finie, \`node scripts/occuper-copie.mjs --liberer ${d.racine}\`.`;
  }
  return null;
}

/**
 * TF-3171 (08/12/2026, RP-253 du lot digit-ai-marketing 20261208b) — UNE CONSIGNE D'AGENT CONSTRUCTEUR OU OPUS NE PART PAS SANS SES RUBRIQUES.
 * Le fait : le 08/12/2026, 2 consignes d'agent `constructeur` d'un produit sont parties sans raison d'affectation à Opus, sans dossier temporaire ni version de départ ;
 * mesuré le même jour, ce hook ne faisait que rappeler la relecture d'intention (exit 0) et seul `relecture-intention.mjs --preparer consigne`, quand la session le jouait,
 * refusait. Le hook lit désormais le `prompt` de l'appel avec la MÊME fonction que cette commande (`rubriquesDeConsigne`, exportée, jamais recopiée) et REFUSE (exit 2)
 * quand l'appel vise `constructeur`, ou porte `model: opus`, et que le prompt ne dit pas les rubriques exigées (dossier temporaire, raison de l'affectation, version de départ,
 * commit porteur, marqueur de gabarit resté, appels payants quand une recette de produit est demandée). Restent en avertissement, comme avant : `campagne` et les autres agents
 * sans `model: opus`, les agents de lecture seule (`AGENTS_LECTURE_SEULE`), une consigne qui dit « lecture seule » vers un générique, et la « Relecture d'intention » elle-même.
 * NON JUGÉ, dit : la JUSTESSE d'une rubrique présente (comme la commande), une consigne passée par un fichier que l'agent lit (le hook ne voit que le `prompt`), un appel hors de
 * l'outil, et une copie du hook sans `scripts/relecture-intention.mjs` à côté (le refus n'est alors pas joué, l'avertissement de flotte reste).
 */
let RELECTURE = null;
try { RELECTURE = await import("../scripts/relecture-intention.mjs"); } catch { /* copie du hook sans le script du pilot : le refus ne se joue pas */ }
export const AGENTS_LECTURE_SEULE = new Set(["relecteur", "explorateur", "verificateur", "analyste-echecs"]);
export function jugerRubriques(entree, env = process.env, relecture = RELECTURE) {
  if (!relecture || !OUTILS.has(entree?.tool_name)) return null;
  const ti = entree?.tool_input || {};
  const type = typeof ti.subagent_type === "string" ? ti.subagent_type.trim() : "";
  const description = typeof ti.description === "string" ? ti.description.trim() : "";
  if (/^Relecture d'intention/i.test(description)) return null;
  const constructeur = type === "constructeur";
  const opus = typeof ti.model === "string" && /opus/i.test(ti.model);
  if (!constructeur && !opus) return null;
  const prompt = typeof ti.prompt === "string" ? ti.prompt : "";
  if (!constructeur && (AGENTS_LECTURE_SEULE.has(type) || LECTURE_SEULE.test(`${prompt}\n${description}`))) return null;
  const racine = env?.FORGE_ROOT || join(dirname(fileURLToPath(import.meta.url)), "..", "..");
  const r = relecture.rubriquesDeConsigne(prompt, { depot: relecture.depotDeConsigne(prompt, entree?.cwd ?? null, { racine }), modeleFort: true });
  if (!r.manquantes.length) return null;
  return "CONSIGNE D'AGENT SANS SES RUBRIQUES (TF-3171, 08/12/2026) — cet appel vise « " + (constructeur ? "constructeur" : (type || "agent générique") + " avec model: " + ti.model.trim())
    + " » et son prompt ne porte pas " + r.manquantes.length + " rubrique(s) que le contrat d'agent exige : "
    + r.manquantes.map((m) => m.id + " (" + m.constat + ")").join(" ; ") + ". Le 08/12/2026, 2 consignes d'agent constructeur d'un produit sont parties sans raison d'affectation à Opus, "
    + "sans dossier temporaire ni version de départ, et ce hook ne faisait que rappeler la relecture. Remède : écrire le squelette par "
    + "`node scripts/relecture-intention.mjs --gabarit-consigne --lot <lot> --arbre <copie> --modele opus --sortie <consigne.md>` (l'arbre, le dossier temporaire et le départ sont relevés par la machine), "
    + "remplacer les marqueurs « <à écrire … > », puis passer le texte complet de la consigne en `prompt`. "
    + "Détail par rubrique : " + r.manquantes.map((m) => m.id + " — " + m.remede).join(" ; ") + ".";
}

/**
 * TF-2705 (22/11/2026, constat du 15/11/2026) — UN AGENT HÉRITE DU `FORGE_ROOT` DE LA SESSION, ET CELUI-CI PEUT NE PORTER AUCUN PILOT.
 * Le fait : la session de l'agent a hérité `FORGE_ROOT=C:/dev/digit-ai-factory/.claude/worktrees`, un dossier sans catalogue ; la recette du
 * produit est tombée en 102 erreurs de fixture (`FileNotFoundError catalogue.jsonl`) avant toute modification. Le harnais ne filtre pas
 * l'environnement d'un sous-agent : ce qui est faux dans la session l'est chez lui. Le hook le dit AVANT le lancement et nomme le remède
 * que l'agent peut tenir seul (poser la valeur sur chaque commande), puisque la variable de la session ne se corrige pas en cours de route.
 * Avertissement seulement : l'appel part tel quel (même règle que la racine en minuscule). NON JUGÉ : un `FORGE_ROOT` valide mais qui désigne
 * un autre parc que celui de la tâche ; l'environnement d'un agent lancé par un script ou une CLI hors de l'outil.
 */
export function jugerForgeRootHerite(entree, env = process.env) {
  if (!OUTILS.has(entree?.tool_name)) return null;
  const j = jugerForgeRoot(env);
  if (j.etat !== "sans-pilot") return null;
  return "FORGE_ROOT HÉRITÉ SANS PILOT (TF-2705, 15/11/2026) — " + j.motif + ". Un agent lancé ici hérite de cette variable : le 15/11/2026, la recette d'un produit est "
    + "tombée en 102 erreurs de fixture (`FileNotFoundError catalogue.jsonl`) avant toute modification, et `oracle-lot-retours.test` a rendu 6 faux rouges. "
    + "Remède : nommer dans la consigne « FORGE_ROOT=" + (/FORGE_ROOT=(\S+)/.exec(remedeForgeRoot(join(dirname(fileURLToPath(import.meta.url)), ".."))) || [])[1] + " pour toute commande qui cherche les forges ou le pilot » "
    + "(l'agent le pose lui-même sur chaque commande), puis corriger la variable de la session au prochain démarrage. Avertissement seulement : l'appel part tel quel.";
}

/**
 * TF-2736 (22/11/2026, récidive du 14/11/2026) — UNE CONSIGNE QUI DIT « LECTURE SEULE » NE SE LANCE PAS SUR UN AGENT QUI PEUT ÉCRIRE.
 * Le fait : 3 relecteurs sur 6, en 3 passes d'une boucle, ont écrit des fichiers temporaires hors de leur lecture seule, dont un après l'interdit
 * explicite ; la règle ne tenait qu'à la consigne. Le type `relecteur` (TF-2554) n'a ni Write, ni Edit, ni shell : la lecture seule y tient à
 * l'absence d'outil. Ce qui restait ouvert : lancer ce travail sur un agent GÉNÉRIQUE, qui a Write et Edit. Le hook le relève sur la consigne.
 * NON JUGÉ : une lecture seule dite autrement que par ces tournures ; un agent nommé qui écrit (`campagne`, `constructeur`, `redacteur`) lancé avec une
 * consigne qui contient un tel mot dans un autre sens.
 */
export const LECTURE_SEULE = /\b(?:en\s+lecture\s+seule|lecture\s+seule|aucune\s+[ée]criture|n'[ée]cris\s+(?:aucun|rien)|rel(?:ecteur|ecture)\s+aveugle|sans\s+rien\s+[ée]crire|n'[ée]cris\s+aucun\s+fichier)\b/i;
export function jugerLectureSeule(entree) {
  if (!OUTILS.has(entree?.tool_name)) return null;
  const ti = entree?.tool_input || {};
  const type = typeof ti.subagent_type === "string" ? ti.subagent_type.trim() : "";
  if (type && !GENERIQUES.has(type)) return null;
  const m = LECTURE_SEULE.exec(`${ti.prompt || ""}\n${ti.description || ""}`);
  if (!m) return null;
  return "LECTURE SEULE SANS LE TYPE QUI LA TIENT (TF-2736, 14/11/2026) — la consigne de cet appel dit « " + m[0] + " », mais l'agent « " + (type || "générique") + " » a Write et Edit : "
    + "la règle ne tient qu'à la consigne. Le 14/11/2026, 3 relecteurs sur 6 en 3 passes ont écrit des fichiers temporaires hors de leur lecture seule, dont un après l'interdit explicite. "
    + "Remède : `subagent_type: \"relecteur\"` (ni Write, ni Edit, ni shell), ou `verificateur` si la relecture doit rejouer une commande. Avertissement seulement : l'appel part tel quel.";
}

/**
 * ISTO 3.2, ligne F3 (24/12/2026, projet validé le 23/12/2026, décision D-321 (a)) — LA CONSIGNE D'UN AGENT QUI ÉCRIT RECOPIE L'USAGE ET SA LIGNE DU FIL, SINON LE HOOK AVERTIT.
 * Le texte 3.2.0, section 3 : « la consigne d'un agent qui écrit recopie l'usage et sa ligne du fil en entier. Un relecteur ne les reçoit qu'après avoir essayé l'usage. » Le choix de la
 * campagne : un contrôle qui AVERTIT, jamais un refus (cinquième précision du challenge : l'usage et la ligne se jugent hors des rubriques qui font refuser une consigne de constructeur).
 * Ce contrôle est donc séparé de `jugerRubriques` : il ne lit pas `rubriquesDeConsigne`, ne refuse jamais, et un `constructeur` aux 4 rubriques remplies mais sans usage est lancé, averti.
 * AGENT QUI ÉCRIT : tout agent que rien ne déclare en lecture seule. Ne sont pas avertis : les agents de lecture seule de la flotte (`AGENTS_LECTURE_SEULE`), les agents natifs du harnais
 * qui ne peuvent pas écrire (`Explore`, `Plan`) ou à modèle fixe (`INTEGRES_FIXES`), la « Relecture d'intention » elle-même, et, pour un agent générique ou d'un autre nom, une consigne qui dit
 * « lecture seule » (`LECTURE_SEULE`). Un agent d'écriture nommé (`AGENTS_D_ECRITURE` : campagne, constructeur, redacteur) est toujours jugé : sa mission peut citer « lecture seule » à propos d'un autre agent.
 * UNE RUBRIQUE EST RECOPIÉE quand une ligne l'ouvre par son nom (« Usage », « Ligne du fil », avec ou sans « Ta », gras, puce ou titre) et que ce qui la suit, après les deux-points ou sous
 * le titre, compte au moins 20 caractères sans balisage et ne porte aucun marqueur du squelette (`[à recopier : …]`, `<à écrire : …>`). Trois états de défaut : absente, vide, trop courte.
 * NON JUGÉ, dit : que l'usage recopié soit celui du demandeur et que la ligne soit la bonne (seul le test du lecteur le dit) ; une consigne passée par un fichier que l'agent lit (le hook
 * ne voit que le `prompt` de l'appel : la consigne recopie les 2 rubriques dans le `prompt`) ; un titre « Usage et ligne du fil » qui porte un seul paragraphe pour les deux ;
 * un appel hors de l'outil (un script, `claude -p`).
 */
export const AGENTS_NATIFS_SANS_ECRITURE = new Set(["Explore", "Plan"]);
export const LONGUEUR_MIN_RUBRIQUE = 20;
const MARQUEUR_A_REMPLIR = /\[\s*à\s+recopier\b[^\]\n]*\]|<à\s+(?:écrire|remplir)\b[^>\n]*>/i;
const DEBUT_ETIQUETTE = "^[\\s>#*_\\-•]*(?:(?:ta|ton|votre|la|le)\\s+|l')?";
const ETIQUETTE_USAGE = new RegExp(DEBUT_ETIQUETTE + "usage\\b([^:\\n]*):?(.*)$", "i");
const ETIQUETTE_FIL = new RegExp(DEBUT_ETIQUETTE + "lignes?\\s+du\\s+fil\\b([^:\\n]*):?(.*)$", "i");
const TITRE = /^\s*#{1,6}\s/;
const FENETRE_RUBRIQUE = 15;
const RANG_ETAT = { absente: 0, vide: 1, courte: 2, renseignee: 3 };
/** L'état d'une rubrique dans le texte : « absente », « vide » (marqueur resté ou rien après le nom), « courte » ou « renseignee ». */
function etatRubrique(texte, etiquette, autre) {
  const lignes = String(texte).split(/\r?\n/);
  const estEtiquette = (l) => TITRE.test(l) || ETIQUETTE_USAGE.test(l) || ETIQUETTE_FIL.test(l);
  let meilleur = "absente";
  for (let i = 0; i < lignes.length; i++) {
    const m = etiquette.exec(lignes[i]);
    if (!m) continue;
    // Un titre sans deux-points qui nomme les 2 rubriques (« Usage et ligne du fil ») n'est l'étiquette ni de l'une ni de l'autre.
    if (m[2].trim() === "" && autre.test(m[1])) continue;
    const zone = [m[2].trim()];
    const saute = zone[0] === "";
    for (let j = i + 1; j < lignes.length && j <= i + FENETRE_RUBRIQUE; j++) {
      const l = lignes[j];
      if (estEtiquette(l)) break;
      if (l.trim() === "") { if (saute && zone.length === 1) continue; break; }
      zone.push(l);
    }
    const brut = zone.join(" ");
    let etat;
    if (MARQUEUR_A_REMPLIR.test(lignes[i]) || MARQUEUR_A_REMPLIR.test(brut)) etat = "vide";
    else {
      const nu = brut.replace(/[*_`>#]/g, " ").replace(/\s+/g, " ").trim();
      etat = nu.length >= LONGUEUR_MIN_RUBRIQUE ? "renseignee" : nu.length ? "courte" : "vide";
    }
    if (RANG_ETAT[etat] > RANG_ETAT[meilleur]) meilleur = etat;
    if (meilleur === "renseignee") break;
  }
  return meilleur;
}
/** L'état de l'usage et de la ligne du fil dans un prompt : { usage, fil }, chacun « absente » | « vide » | « courte » | « renseignee ». */
export function etatUsageEtFil(prompt) {
  return { usage: etatRubrique(prompt, ETIQUETTE_USAGE, /ligne\s+du\s+fil/i), fil: etatRubrique(prompt, ETIQUETTE_FIL, /\busage\b/i) };
}
/** Vrai quand l'appel lance un agent qui peut écrire (rien ne le déclare en lecture seule). */
export function agentEcrit(entree) {
  if (!OUTILS.has(entree?.tool_name)) return false;
  const ti = entree?.tool_input || {};
  const type = typeof ti.subagent_type === "string" ? ti.subagent_type.trim() : "";
  const description = typeof ti.description === "string" ? ti.description.trim() : "";
  if (/^Relecture d'intention/i.test(description)) return false;
  if (AGENTS_LECTURE_SEULE.has(type) || AGENTS_NATIFS_SANS_ECRITURE.has(type) || INTEGRES_FIXES.has(type)) return false;
  // Un agent d'écriture nommé écrit, quoi que dise sa consigne : la mission d'un lot qui cite « lecture seule » (pour un autre agent) ne le dispense de rien (cas réel du lot isto32b-a, 24/12/2026).
  if (AGENTS_D_ECRITURE.has(type)) return true;
  return !LECTURE_SEULE.test(`${ti.prompt || ""}\n${description}`);
}
const LIBELLE_ETAT = { absente: "absente", vide: "vide : le marqueur du squelette est resté", courte: `trop courte : moins de ${LONGUEUR_MIN_RUBRIQUE} caractères` };
export function jugerUsageEtFil(entree, options = {}) {
  if (!agentEcrit(entree)) return null;
  // RIEN NE CHANGE POUR QUI N'EST PAS CONCERNÉ (intégration de la vague B, 24/12/2026). Le contrôle ne vaut que là où le texte 3.2 s'applique : le pilot, ou un produit dont le
  // référentiel hérité dit la 3.2 ou plus — la garde du hook de réception (`referentielIsto` de `lib-referentiel-isto.mjs`, une bibliothèque sans dépendance : importer le hook de réception coûtait 20 ms à chaque chargement de ce fichier), importée et non recopiée. Sans elle, un produit resté en
  // 3.1.1 recevait un avertissement sur une « ligne du fil » que son référentiel ne connaît pas. Le référentiel se cherche à la racine du projet, jamais dans le sous-dossier
  // où la session s'est déplacée (TF-1943). Une lecture qui échoue vaut « non concerné » : le hook se tait, il ne refuse ni n'échoue.
  if (!referentielIsto(options.dossier ?? racineDuProjet(entree?.cwd, options.env ?? process.env))) return null;
  const ti = entree.tool_input || {};
  const e = etatUsageEtFil(typeof ti.prompt === "string" ? ti.prompt : "");
  const manque = [e.usage !== "renseignee" && `l'usage (${LIBELLE_ETAT[e.usage]})`, e.fil !== "renseignee" && `la ligne du fil (${LIBELLE_ETAT[e.fil]})`].filter(Boolean);
  if (!manque.length) return null;
  const type = typeof ti.subagent_type === "string" ? ti.subagent_type.trim() : "";
  return "USAGE ET LIGNE DU FIL ABSENTS DE LA CONSIGNE (ISTO 3.2, ligne F3, 24/12/2026) — cet appel vise « " + (type || "agent générique") + " », un agent qui écrit, et son prompt ne recopie pas : "
    + manque.join(" ; ") + ". Le texte 3.2.0 (section 3) veut que la consigne d'un agent qui écrit recopie l'usage et sa ligne du fil en entier : sans eux, l'agent n'a que la lettre de la mission, "
    + "et une rupture du fil ne se voit pas avant la remise. Remède : `node scripts/relecture-intention.mjs --gabarit-consigne --lot <lot> --arbre <copie> --sortie <consigne.md>` écrit les 2 rubriques à recopier "
    + "de la capture. Le hook ne lit que le `prompt` de l'appel : une consigne que l'agent lit dans un fichier recopie quand même les 2 rubriques dans le `prompt`. Un agent de lecture seule "
    + "(`relecteur`, `explorateur`, `verificateur`, `analyste-echecs`) ne les reçoit pas. Avertissement seulement : l'appel part tel quel.";
}

/** Juge l'entrée d'un hook PreToolUse : rend { decision: "laisse" }, { decision: "avertit", message } ou { decision: "refuse", message } (TF-2426, TF-2621, TF-3171 ; la décision « rappelle » est retirée par D-308 (b)). */
/**
 * D-352 (a) du 29/12/2026 (sujet TF-3492) — LA CONSIGNE D'UN TEST DU LECTEUR REMISE PAR SON FICHIER EST RECOPIÉE DANS L'APPEL, ICI.
 * Le fait : une consigne qui porte son livrable est longue (60 071 caractères pour un lot de code). Recopiée par la session dans son appel, elle lui coûte ses jetons
 * de sortie, 34 420 pour ce lot. Remise par son fichier, le relecteur la lit en un appel d'outil, qui rejoue une requête sur tout son contexte : 73 942 jetons à la
 * première passe réelle du 29/12/2026, dont le socle de l'agent (18 883) compté 2 fois.
 * La règle : quand un agent `relecteur` est lancé avec l'appel court de `remiseDeLaConsigne` (`scripts/relecture-intention.mjs`), mot pour mot, ce hook rend l'entrée
 * de l'outil avec la consigne à la place de l'appel (`hookSpecificOutput.updatedInput`, l'entrée entière, permission accordée : l'agent n'a que des outils de lecture
 * et la consigne vient d'un fichier que l'outil du test du lecteur a écrit). Le relecteur reçoit la consigne dès sa première requête ; la session n'a écrit que 3 phrases.
 * SANS EFFET, et l'appel part tel quel (le relecteur lit alors le fichier lui-même) : un autre agent, un appel qui n'est pas mot pour mot celui de l'outil, un fichier
 * absent, d'un autre nom, de plus de 500 000 octets, ou qui ne s'ouvre pas par le titre d'une consigne ; une copie du hook sans le script du pilot.
 * NON JUGÉ : un harnais qui ignore `updatedInput` (l'appel part tel quel) ; le second envoi par `SendMessage`, que ce hook ne voit pas ; le contenu de la consigne.
 */
export function jugerRemise(entree, relecture = RELECTURE) {
  if (!OUTILS.has(entree?.tool_name) || typeof relecture?.consigneRemise !== "function") return null;
  const ti = entree?.tool_input || {};
  const type = typeof ti.subagent_type === "string" ? ti.subagent_type.trim() : "";
  if (type !== "relecteur" || typeof ti.prompt !== "string") return null;
  let r = null;
  try { r = relecture.consigneRemise(ti.prompt); } catch { /* une panne de lecture laisse l'appel tel quel */ }
  return r ? { entree: { ...ti, prompt: r.consigne }, fichier: r.fichier } : null;
}

export function juger(entree, options = {}) {
  const refus = jugerIsolation(entree, options.env);
  if (refus) return { decision: "refuse", message: refus };
  const occupee = jugerOccupation(entree, options);
  if (occupee) return { decision: "refuse", message: occupee };
  const sansRubriques = jugerRubriques(entree, options.env ?? process.env);
  if (sansRubriques) return { decision: "refuse", message: sansRubriques };
  const v = jugerFlotte(entree, options);
  const racine = OUTILS.has(entree?.tool_name) ? racineEnMinuscule(entree) : null;
  const avertissements = [racine && messageRacine(racine), jugerForgeRootHerite(entree, options.env ?? process.env), jugerLectureSeule(entree), jugerUsageEtFil(entree, { env: options.env })].filter(Boolean);
  const message = avertissements.length ? avertissements.join("\n\n") + (v.message ? "\n\n" + v.message : "") : (v.message || "");
  // La remise d'un test du lecteur : l'entrée est rendue avec la consigne, et les avertissements de l'appel restent dits.
  const remise = jugerRemise(entree, options.relecture ?? RELECTURE);
  if (remise) return { decision: "remplace", entree: remise.entree, fichier: remise.fichier, message };
  if (!avertissements.length) return v;
  return { decision: "avertit", message };
}

function jugerFlotte(entree, { maison } = {}) {
  if (!OUTILS.has(entree?.tool_name)) return { decision: "laisse" };
  const ti = entree?.tool_input || {};
  const type = typeof ti.subagent_type === "string" ? ti.subagent_type.trim() : "";
  // TF-1943 : les agents du PROJET, pas ceux du sous-dossier où la session s'est déplacée (`cwd` de l'entrée après un `cd`).
  const nommes = agentsNommes(racineDuProjet(entree?.cwd), maison);
  // D-308 (b) du 20/12/2026 (ISTO 3.0.0, retraits : « la relecture de chaque consigne d'agent ») : le rappel « RELECTURE D'INTENTION », posé à l'appel de chaque agent depuis D-23 (a)
  // du 18/10/2026 (en service par D-73 (b) du 26/10/2026, allégé par l'œil critique des 10/11 et 15/12/2026), est RETIRÉ : la commande qu'il rappelait (`--preparer consigne`) n'existe plus.
  // Les consignes d'agent restent jugées au lancement, ici : `jugerRubriques` (refus), `jugerIsolation`, `jugerOccupation`, `jugerLectureSeule`. Seule la relecture d'intention elle-même
  // (description « Relecture d'intention … ») garde son exemption de l'avertissement de flotte, comme avant.
  const description = typeof ti.description === "string" ? ti.description.trim() : "";
  if (/^Relecture d'intention/i.test(description)) return { decision: "laisse" };
  if (type && !GENERIQUES.has(type)) return { decision: "laisse" };
  const aModele = typeof ti.model === "string" && ti.model.trim() !== "";
  const aEffort = typeof ti.effort === "string" && ti.effort.trim() !== "";
  if (aModele && aEffort) return { decision: "laisse" };
  const manque = [!aModele && "le modèle (`model`)", !aEffort && "l'effort (`effort`)"].filter(Boolean).join(" et ");
  const flotte = [...nommes].sort();
  const cible = type || "(aucun type : agent générique)";
  const message = `FLOTTE D'AGENTS (D-19 (a) du 18/10/2026) — cet appel vise « ${cible} » sans ${manque} : `
    + "l'agent prendra ceux de la session, souvent Opus à l'effort le plus haut. "
    + (flotte.length
      ? `Agents nommés disponibles, chacun avec son modèle, son effort et ses outils : ${flotte.join(", ")} `
        + "(explorateur : lecture et comptage mécaniques ; verificateur : rejouer et dire si c'est fait ; "
        + "relecteur : relecture aveugle en lecture seule, sans Write, Edit ni shell ; "
        + "campagne : écrire dans UN dépôt sous le contrat AGENT-CAMPAGNE ; constructeur : construction complexe ; "
        + "redacteur : document sous gabarit). Relancer l'appel avec `subagent_type` à l'un d'eux, "
      : "Aucun agent nommé n'est visible ici (`.claude/agents/` absent) : ")
    + "ou garder l'agent générique en déclarant `model` ET `effort` — une dérogation dite, que le relevé de flotte compte "
    + "(`node scripts/relever-flotte.mjs` au pilot). Avertissement seulement : l'appel part tel quel.";
  return { decision: "avertit", message };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let brut = "";
  try { brut = readFileSync(0, "utf8"); } catch { /* pas de stdin */ }
  let entree = {};
  try { entree = JSON.parse(brut || "{}"); } catch { /* entrée illisible : pas un appel d'outil */ }
  let v = { decision: "laisse" };
  try { v = juger(entree); } catch { /* une panne du juge ne bloque jamais un outil */ }
  if (v.decision === "refuse") { process.stderr.write(v.message + "\n"); process.exit(2); }
  if (v.decision === "remplace") {
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "allow",
      permissionDecisionReason: "test du lecteur : la consigne remise par son fichier est recopiée dans l'appel du relecteur (D-352 (a))",
      updatedInput: v.entree, ...(v.message ? { additionalContext: v.message } : {}) } }) + "\n");
    process.exit(0);
  }
  if (v.decision === "avertit") {
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: v.message } }) + "\n");
  }
  process.exit(0);
}
