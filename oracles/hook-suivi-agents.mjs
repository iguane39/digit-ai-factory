#!/usr/bin/env node
/**
 * hook-suivi-agents.mjs — UN POINT DE SUIVI TOUTES LES 15 MINUTES POUR TOUT AGENT QUI TOURNE DEPUIS PLUS DE 15 MINUTES.
 *
 * LE FAIT. Le 12/11/2026, le porteur : « Certains agents tournent pendant des heures sans qu'on sache s'ils s'exécutent
 * encore ou s'ils sont morts. » Le suivi demandé dès le 11/08 (TF-0094) reposait sur un geste de la session (« arme un
 * guetteur », `gabarits/AGENT-CAMPAGNE.md`) que rien ne déclenchait ; il n'a tourné que chez 18 produits sur 35. Décision
 * D-209 (a) du 12/11/2026 : le suivi est exigé et prouvé par bancs (prompt 20261112g, `output/04-plans/`).
 *
 * LE PORTEUR DU MÉCANISME, mesuré le 12/11/2026 à 21:21 (essai `claude -p`, CLI 2.1.318) : un hook dont l'entrée porte
 * `"asyncRewake": true` tourne en arrière-plan et RÉVEILLE le modèle quand il sort en code 2, même après la fin du tour ;
 * sa sortie d'erreur entre au contexte (« Stop hook feedback »). Aucun geste de la session n'est requis : le hook Stop se
 * relance à chaque fin de tour, donc la veille se réarme seule après chaque point.
 *
 * DEUX MODES :
 *   · `--veille` (hook Stop, `asyncRewake: true`, délai 1200 s) : tant qu'un agent de la session est en course, attend
 *     l'échéance du prochain point (15 min après le lancement, puis après le dernier point), puis sort en code 2 avec le
 *     point rédigé. Une veille plus récente de la même session remplace la précédente (génération au fichier d'état).
 *     Sans agent en course, sort en 0, muette. Deux réveils d'une même session sont espacés de 4 min au moins.
 *     A-6 (16/12/2026) : si aucune ligne n'est neuve sur le dernier point demandé, le réveil (toujours en code 2, la chaîne tient) ne demande qu'une ligne, « Suivi agents · inchangé depuis HH:MM ».
 *     Deux bornes de TF-2733 (22/11/2026, constat du 14/11) : un agent PRÉSUMÉ ARRÊTÉ n'a qu'un point (couvert par un point émis après qu'il l'est devenu, il sort du
 *     suivi tant qu'il ne reprend pas vie) ; en session NON INTERACTIVE (`claude -p`, `sessionNonInteractive` de lib-suivi-agents) la veille ne rend qu'UN réveil, la suivante se tait.
 *   · défaut (hook PostToolUse, synchrone) : pendant un tour, si un agent ou le tour lui-même a passé l'échéance, met le
 *     point rédigé au contexte (`additionalContext`) ; vérifie au plus une fois par minute, rappelle au plus toutes les
 *     3 min. Sur l'outil Agent lancé en arrière-plan sans fichier d'avancement dans sa consigne, le dit.
 *
 * NON COUVERT, déclaré : une commande d'arrière-plan de la session (`run_in_background`) n'a ni transcript ni avancement,
 * elle n'est pas suivie (le harnais notifie sa fin) ; une session FERMÉE n'a plus de conversation, ses veilles meurent
 * avec elle (S67, `gabarits/RESTITUTION.md`) ; une session `claude -p` lancée par un script n'est pas un sous-agent.
 * Désactivation déclarée : `FORGE_SUIVI_AGENTS=0`.
 *
 * Usage : node oracles/hook-suivi-agents.mjs [--veille]   (stdin : JSON du hook)
 * Exit : 0, ou 2 en mode veille quand un point est dû (réveil).
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { etatSuivi, redigerPoint, consignePoint, consigneInchange, ligneInchange, empreintesDuPoint, estInchange, nommeUnAvancement, sessionNonInteractive, dossierAgents, MINUTE } from "./lib-suivi-agents.mjs";

const POLL_MS = Number(process.env.FORGE_SUIVI_POLL_MS || 15000);
const ECART_REVEILS_MS = 4 * MINUTE;
const ECART_RAPPELS_MS = 3 * MINUTE;
const BORNE_VEILLE_MS = Number(process.env.FORGE_SUIVI_BORNE_VEILLE_MS || 19 * 60000); // sous le délai de 1200 s du hook

export function dossierEtat() { return process.env.FORGE_SUIVI_ETAT || join(tmpdir(), "suivi-agents"); }
// TF-2958 (01/12/2026, tri « A2 » du porteur, R-58) — UN POINT DÉJÀ DONNÉ NE SE REDEMANDE PAS, MÊME QUAND LE FICHIER D'ÉTAT SE PERD. Le correctif de TF-2656 (« une réponse conforme repousse l'échéance
// de 15 minutes ») tenait sur UNE condition que sa recette posait comme acquise : la mémoire des points demandés (`points_demandes`, `dernier_reveil`) survit d'une fin de tour à l'autre. Elle vit dans
// `<dossier temporaire>/suivi-agents/<session>.json`, écrite sans verrou ni renommage et lue avec `catch { return {} }` : un fichier absent (autre dossier temporaire d'un processus à l'autre), tronqué
// par une lecture qui tombe pendant l'écriture, ou illisible se lisait comme « jamais de point » — et, la session VS Code n'écrivant pas le texte du point au transcript, rien d'autre ne le disait.
// La veille voyait alors un agent sans point couvrant, échéance passée depuis longtemps, et redemandait à chaque fin de tour (4 fois le 27/11, TF-2958 ; 6 fois le 13/11, TF-2656). Reproduit
// (`hook-suivi-agents.test.mjs`, cas « TF-2958 ») : état dans un autre dossier, fichier tronqué, fichier supprimé entre deux fins de tour → 1 demande par fin de tour au lieu de 0 avant 15 minutes.
// CAUSE NON ÉTABLIE SUR L'INCIDENT LUI-MÊME : la transcription du 27/11 d'un produit n'est pas lisible d'ici ; les trois pertes d'état ci-dessus sont les seules qui reproduisent la redemande, les autres
// formes (agent sans avancement, trois agents échelonnés, état intact, point au transcript) rendent la cadence attendue. Le remède ne dépend donc d'aucune de ces trois causes : TROIS mémoires du point,
// la demande se lit si l'une d'elles survit — (1) le fichier d'état, écrit par renommage et relu après un échec de lecture ; (2) son double, `.suivi-agents.json` dans le dossier `subagents\` de la session,
// que le harnais écrit à côté du transcript et qui ne dépend pas du dossier temporaire ; (3) la consigne du hook relue au transcript (`MARQUEUR_DEMANDE`, lib-suivi-agents). NON JUGÉ : une session qui
// perd les trois (aucun agent, donc aucun dossier `subagents\`, ne demande rien de toute façon).
function lireJson(chemin) {
  for (let essai = 0; essai < 3; essai++) {
    let brut;
    try { brut = readFileSync(chemin, "utf8"); } catch { return null; }   // absent : rien à relire
    try { const o = JSON.parse(brut); return o && typeof o === "object" ? o : null; } catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 15); }   // tronqué par une écriture en cours : on relit
  }
  return null;
}
function ecrireAtomique(chemin, objet) {
  const temporaire = `${chemin}.${process.pid}.tmp`;
  try { writeFileSync(temporaire, JSON.stringify(objet)); renameSync(temporaire, chemin); return true; }
  catch { try { writeFileSync(chemin, JSON.stringify(objet)); return true; } catch { return false; } }
}
/** Le double de l'état dans le dossier `subagents\` de la session (là où le harnais écrit les agents), ou null sans transcript ni dossier. */
export function fichierDouble(transcript, session = "") {
  const d = transcript ? dossierAgents(transcript) : null;
  return d && existsSync(d) ? join(d, `.suivi-agents${session ? "-" + session : ""}.json`) : null;
}
const unionTriee = (a, b) => [...new Set([...(a || []), ...(b || [])])].sort();
const plusRecent = (a, b) => [a, b].filter(Boolean).sort().pop() || undefined;
export function lireEtat(session, transcript = null) {
  const principal = lireJson(join(dossierEtat(), `${session}.json`)) || {};
  const double = fichierDouble(transcript, session) ? lireJson(fichierDouble(transcript, session)) : null;
  if (!double) return principal;
  return { ...double, ...principal,
    points_demandes: unionTriee(principal.points_demandes, double.points_demandes),
    dernier_reveil: plusRecent(principal.dernier_reveil, double.dernier_reveil),
    dernier_rappel: plusRecent(principal.dernier_rappel, double.dernier_rappel) };
}
// Les points demandés se gardent 8 jours, pas par nombre : le relevé d'usage d'une semaine les lit (oracle-suivi-agents,
// session VS Code dont le transcript ne garde pas le texte du point, TF-2472). « Les 20 derniers » en perdait dès le 2e jour.
export function ajouterDemande(liste, t) {
  return [...(liste || []), new Date(t).toISOString()].filter((x) => Date.parse(x) >= t - 8 * 24 * 60 * MINUTE);
}
export function ecrireEtat(session, maj, transcript = null) {
  try {
    const e = { ...lireEtat(session, transcript), ...maj };
    let ecrit = false;
    try { mkdirSync(dossierEtat(), { recursive: true }); ecrit = ecrireAtomique(join(dossierEtat(), `${session}.json`), e); } catch { /* dossier d'état inutilisable : le double prend le relais */ }
    const double = fichierDouble(transcript, session);
    if (double && ecrireAtomique(double, e)) ecrit = true;
    return ecrit ? e : null;
  } catch { return null; }
}

function lireStdin() {
  try { return JSON.parse(readFileSync(0, "utf8") || "{}"); } catch { return {}; }
}

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

// A-6 (16/12/2026, réponse « A6, A7, A8 » du porteur) — UN POINT DONT LES LIGNES SONT IDENTIQUES AU DERNIER POINT DEMANDÉ N'EST PLUS REDEMANDÉ EN ENTIER.
// LE FAIT : l'œil critique du 16/12/2026 a relevé le même point « Suivi agents » réécrit 31 fois dans une session et 79 fois dans une autre, sans fait nouveau, et 2 relances « alors ? » du porteur
// derrière ces points. La cadence n'avait pas bougé le matin même (6a26171f, e128a55e) : à l'échéance, la veille ne sort en code 2 que pour rendre le point, et un point non rendu casse la chaîne
// (sortie en 0, aucune veille avant la fin du tour suivant, un agent devenu « présumé arrêté » ensuite n'est plus signalé).
// LA RÈGLE : à l'échéance, la veille sort TOUJOURS en code 2 (la chaîne tient) ; si aucune ligne à montrer n'est neuve ou modifiée sur celles du dernier point demandé (empreintes de
// `lib-suivi-agents.mjs`, sans l'âge de la preuve de vie), elle ne demande qu'UNE ligne, « Suivi agents · inchangé depuis HH:MM », l'heure étant celle du dernier point entier. Une ligne neuve ou
// modifiée (agent fini, présumé arrêté, commande longue qui démarre ou finit, borne de 90 min franchie, faits ou restants neufs) rend le point entier, comme avant. Le premier point, ou un état
// perdu, rend toujours le point entier : la mémoire du dernier point (`point_signature`, `point_depuis`) vit au fichier d'état et à son double (TF-2958).
// POURQUOI UNE LIGNE ET NON LE SILENCE : le réveil muet n'est pas donné par la plateforme. Le harnais décrit `asyncRewake` comme un hook en arrière-plan qui « réveille le modèle sur le code de sortie 2 » ;
// sorti en 0 il ne laisse aucune veille, relancée seulement par le hook Stop à la fin d'un tour, et son délai est de 1 200 s (`.claude/settings.json`). Se réarmer sans tour exigerait que le hook lance un
// processus détaché : lu, non mesuré, et hors des gardes des tâches de fond du contrat (AGENT-CAMPAGNE.md) — non livré, à mesurer.
// NON JUGÉ : que la session écrive la ligne demandée ; le hook en tour (`enTour`), dont le point porte la ligne « session principale » aux tâches du modèle, reste entier ; une session `claude -p`, une seule veille.
/** Ce que le point à demander a de neuf sur le dernier point demandé : { reduire, depuis (ms), maj (état à écrire) }. `reduire: false` pour le hook en tour (point toujours entier). */
export function jugerPoint(e, etat, t, { reduire = true } = {}) {
  const courant = empreintesDuPoint(etat);
  const depuisPrec = e.point_depuis ? Date.parse(e.point_depuis) : NaN;
  const memeLignes = estInchange(e.point_signature, courant) && !Number.isNaN(depuisPrec);
  const depuis = memeLignes ? depuisPrec : t;
  return { reduire: reduire && memeLignes, depuis, maj: { point_signature: memeLignes ? e.point_signature : courant, point_depuis: new Date(depuis).toISOString() } };
}

/** Mode veille : rend { code, texte } — code 2 avec le point quand il est dû (une ligne « inchangé » quand rien n'a changé, A-6), 0 sinon. */
export async function veiller(entree, { maintenant = () => Date.now(), dormirMs = dormir } = {}) {
  const session = entree.session_id || "inconnue";
  const transcript = entree.transcript_path;
  if (!transcript || !existsSync(transcript)) return { code: 0, motif: "transcript introuvable" };
  const generation = `${maintenant()}-${process.pid}-${Math.random().toString(36).slice(2, 8)}`;
  ecrireEtat(session, { generation_veille: generation, veille_lancee: new Date(maintenant()).toISOString() }, transcript);
  const debut = maintenant();
  for (;;) {
    const etatFichier = lireEtat(session, transcript);
    if (etatFichier.generation_veille && etatFichier.generation_veille !== generation) return { code: 0, motif: "remplacée par une veille plus récente" };
    // TF-2733 (22/11/2026) — EN SESSION NON INTERACTIVE (`claude -p`), UNE SEULE VEILLE. Le 14/11/2026, une session `claude -p` a été relancée à 17:24 et 17:39 après sa restitution
    // (17:11) : chaque réveil en code 2 redonne un tour au modèle, qui se termine, déclenche un nouveau Stop et une nouvelle veille ; la session ne se terminait jamais et son
    // processus ne rendait jamais son résultat à la session mère. Une session sans humain pour lire un second point n'en reçoit qu'un : le réveil déjà rendu, la veille se tait.
    if (etatFichier.dernier_reveil && sessionNonInteractive(transcript)) return { code: 0, motif: "session non interactive : une seule veille, le point a déjà été rendu" };
    const t = maintenant();
    const etat = etatSuivi(transcript, t, { pointsDemandes: etatFichier.points_demandes || [] });
    if (!etat.enCourse.length) return { code: 0, motif: "aucun agent en course" };
    const dernierReveil = etatFichier.dernier_reveil ? Date.parse(etatFichier.dernier_reveil) : 0;
    const du = etat.echeance !== null && t >= etat.echeance;
    const borne = t - debut >= BORNE_VEILLE_MS; // jamais sortir muet tant qu'un agent court : la chaîne se casserait
    if ((du && t - dernierReveil >= ECART_REVEILS_MS) || borne) {
      const point = redigerPoint(etat, t);
      if (point) {
        const j = jugerPoint(etatFichier, etat, t);
        ecrireEtat(session, { dernier_reveil: new Date(t).toISOString(), points_demandes: ajouterDemande(etatFichier.points_demandes, t), ...j.maj }, transcript);
        if (j.reduire) return { code: 2, texte: consigneInchange(j.depuis), point: ligneInchange(j.depuis), inchange: true };
        return { code: 2, texte: consignePoint(point), point };
      }
      if (borne) return { code: 0, motif: "borne atteinte sans agent à montrer" };
    }
    await dormirMs(POLL_MS);
  }
}

/** Mode en tour (PostToolUse) : rend le JSON à écrire sur stdout, ou null. */
export function enTour(entree, maintenant = Date.now()) {
  // L'outil d'un SOUS-AGENT déclenche aussi ce hook, avec l'identifiant de session et le transcript du parent ; son entrée
  // porte `agent_id` et `agent_type` (mesuré le 13/11/2026 sur 14 entrées, harnais 2.1.322). Le rappel y partait dans le
  // contexte de l'agent, jamais vu de la session, et repoussait l'échéance : 4 rappels sur 5 perdus ainsi le 13/11 au matin.
  if (entree.agent_id) return null;
  const session = entree.session_id || "inconnue";
  const transcript = entree.transcript_path;
  const sorties = [];
  // Un agent lancé en arrière-plan sans fichier d'avancement : ses tâches ne seront pas visibles (cause (a) du diagnostic).
  if ((entree.tool_name === "Agent" || entree.tool_name === "Task") && entree.tool_input) {
    const consigne = String(entree.tool_input.prompt || "");
    if (!nommeUnAvancement(consigne)) {
      sorties.push("[suivi-agents] La consigne de cet agent ne nomme aucun fichier d'avancement (`…avancement….jsonl`, section « Avancement des campagnes longues » de "
        + "gabarits/AGENT-CAMPAGNE.md) : ses points de suivi diront « sans avancement déclaré » (œil critique du 16/12/2026) au lieu de ses tâches faites et restantes.");
    }
  }
  if (transcript && existsSync(transcript)) {
    const e = lireEtat(session, transcript);
    const prochaine = e.verif_suivante ? Date.parse(e.verif_suivante) : 0;
    if (maintenant >= prochaine) {
      ecrireEtat(session, { verif_suivante: new Date(maintenant + MINUTE).toISOString() }, transcript);
      const etat = etatSuivi(transcript, maintenant, { tourEnCours: true, pointsDemandes: e.points_demandes || [] });
      const dernierRappel = e.dernier_rappel ? Date.parse(e.dernier_rappel) : 0;
      if (etat.echeance !== null && maintenant >= etat.echeance && maintenant - dernierRappel >= ECART_RAPPELS_MS) {
        const point = redigerPoint(etat, maintenant);
        if (point) {
          // A-6 : le point en tour reste entier (ligne « session principale »), mais il tient la mémoire du dernier point comme la veille.
          const j = jugerPoint(e, etat, maintenant, { reduire: false });
          ecrireEtat(session, { dernier_rappel: new Date(maintenant).toISOString(), points_demandes: ajouterDemande(e.points_demandes, maintenant), ...j.maj }, transcript);
          sorties.push(consignePoint(point, { enTour: true }));
        }
      }
    }
  }
  if (!sorties.length) return null;
  return { hookSpecificOutput: { hookEventName: entree.hook_event_name || "PostToolUse", additionalContext: sorties.join("\n\n") } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.env.FORGE_SUIVI_AGENTS === "0") process.exit(0);
  const entree = lireStdin();
  if (process.argv.includes("--veille")) {
    const r = await veiller(entree);
    if (r.code === 2) { process.stderr.write(r.texte + "\n"); process.exit(2); }
    process.exit(0);
  } else {
    try {
      const sortie = enTour(entree);
      if (sortie) process.stdout.write(JSON.stringify(sortie));
    } catch { /* un suivi en défaut ne bloque jamais un outil */ }
    process.exit(0);
  }
}
