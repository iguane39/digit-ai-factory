#!/usr/bin/env node
/**
 * revue-goulots.mjs — LA REVUE DES GOULOTS D'UN RUN : OÙ LE TEMPS SE PERD, MESURÉ SUR LES TRACES QUI EXISTENT DÉJÀ
 * (décision du porteur D-270 (a) du 06/12/2026 ; TF-3002, TF-2998 ; REGLES-PROJET.md R-68 ; references/ETAPES-RUN.md, « Revue des goulots »).
 *
 * LE FAIT. Le 01/12/2026, chez Produit-82, 7 goulots d'un run de 9 h 40 ont été trouvés à la main, sur une question du porteur : la vague 1, verte et
 * commitée à 14:46, n'était pas partie en recette à 19:48, et 1 h 05 de chemin critique avaient attendu des décisions réversibles (retours RT-102 et
 * RT-106 du produit, rapportés, non remesurés ici). Aucune étape de la Factory ne mesurait où le temps d'un run se perd.
 *
 * CE QUE L'OUTIL MESURE, sans rien ajouter au run pour être mesuré :
 *   · ATTENTE D'UNE DÉCISION — au ledger du produit (`forge/ledger.jsonl` et `forge/hors-run.jsonl`) ou au registre du pilot (`decisions/REGISTRE.jsonl`) :
 *     la latence de chaque décision tranchée (pose → réponse, retrait ou application par délai valide), l'âge de chaque décision ouverte, et les décisions
 *     RÉVERSIBLES dont le délai déclaré est échu sans réponse, rendues « à appliquer » avec la commande qui consigne l'application (R-68) ;
 *   · RECETTE LANCÉE TARD — chaque vague close (une revue `moment: vague` déjà consignée, ou une `etape_close` de development) qu'aucune recette n'a suivie :
 *     `oracles_verdict` de forge-tests, d'un smoke, d'une MEP ou d'un déploiement, `etape_open` de tests ou de MEP, `constat` ou `action_externe` de déploiement ;
 *     et, depuis la décision D-277 (a) du 06/12/2026 (R-68, point 6), chaque vague verte restée sans RECETTE HÉBERGÉE : une recette jouée en local ne la remplace
 *     pas. Une recette hébergée est un `constat` d'objet `recette_hebergee`, ou un déploiement (`action_externe`) ou un verdict de forge-tests, de smoke ou de MEP
 *     dont le champ `environnement` nomme une instance hébergée (hébergé, qualif, recette, distant, préprod) ; un environnement de production ou local ne compte jamais :
 *     la recette, jamais la production ;
 *   · AGENT BLOQUÉ — les fiches d'exécution (`forge/fiches-agents.jsonl` ; au pilot `todo/observabilite/fiches-agents.jsonl`) d'une course de plus de
 *     90 minutes ou d'une fin autre que `fini`, et, dans les fichiers d'avancement nommés par `--avancement`, chaque silence de plus de 15 minutes
 *     qu'aucune commande longue annoncée (`fin_attendue`) ni compaction ne couvre (les seuils de `oracles/lib-suivi-agents.mjs`).
 *   La durée de chaque vague (d'une revue de vague à la suivante) est rendue pour information, sans seuil.
 *
 * USAGE
 *   node scripts/revue-goulots.mjs <racine du produit | du pilot> [--moment ouverture|vague|cloture] [--vague N] [--depuis <ISO>]
 *        [--avancement <fichier>]… [--fiches <fichier>] [--maintenant <ISO>] [--json]
 *   Fenêtre : `--depuis`, sinon le dernier `run_open` du ledger, sinon 14 jours ; au pilot, 24 heures. Une décision ouverte se lit sur 14 jours au moins
 *   (la fenêtre de S93), même avant l'ouverture du run.
 *   Sortie : un rapport lisible, ou une ligne JSON avec `--json` ; la ligne `consigner` donne l'entrée de ledger de la revue (`constat`, objet
 *   `revue_goulots`) : la session l'écrit par l'écrivain du produit, l'outil n'écrit jamais.
 *   Exit : 0 aucun goulot et rien à appliquer ; 1 au moins un goulot ou une décision à appliquer ; 2 usage, ou aucune trace lisible (rien n'est jugé).
 *
 * NON JUGÉ (dit, non tu) : une attente que rien n'écrit (une question posée en prose sans D-N réservée, une recette jouée sans verdict consigné) ; la
 * durée d'une recette elle-même (aucune trace commune ne la porte) ; que la recette hébergée soit la série complète et qu'elle ne soit jouée qu'une fois par
 * vague (aucune trace commune ne porte ni l'un ni l'autre) ; un déploiement consigné sans `environnement`, qui ne compte pas comme recette hébergée ; un agent dont ni la fiche ni l'avancement ne sont lus ; la justesse des seuils,
 * posés d'après le seul cas de Produit-82 (latence médiane de 216 minutes sur 11 décisions, rapportée par le produit).
 */
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  DECISION_RETIREE, decisionsRetirees, reversibleDe, jugerApplication, echeanceDe, applicationsDuLedger, decisionsDuRegistrePilot, APPLICATION_PAR_DELAI, REPONSES_DEPUIS,
} from "../oracles/lib-decisions.mjs";

export const VERSION = "1.1.0";
/** Une décision qui attend plus d'une heure est un goulot : le chemin critique d'une vague se compte en heures. */
export const SEUIL_DECISION_MIN = 60;
/** Une vague close depuis plus de 30 minutes sans recette est partie trop tard, ou pas partie. */
export const SEUIL_RECETTE_MIN = 30;
/** Les seuils du suivi des agents (`oracles/lib-suivi-agents.mjs` : BORNE_COURSE_MIN, ARRETE_MIN). */
export const BORNE_COURSE_MIN = 90;
export const SILENCE_MIN = 15;
export const MOMENTS = ["ouverture", "vague", "cloture"];
const FENETRE_DECISIONS_JOURS = 14;
const CAUSES_ANORMALES = ["abandonne", "timeout", "erreur"];
const RECETTE_ORACLE = /forge[-_ ]?tests|smoke|recette|\bmep\b|oracle-mep|deploi|staging/i;
const ETAPE_RECETTE = /^(tests?|mep)\b/i;
const ENV_HEBERGE = /h[ée]berg|qualif|recette|distant|pr[ée]-?prod/i;
const ENV_PRODUCTION = /^\s*prod(uction)?\s*$/i;
const ENV_LOCAL = /local|poste|localhost/i;

const lireJsonl = (f) => {
  if (!f || !existsSync(f)) return [];
  const sortie = [];
  for (const l of readFileSync(f, "utf8").split(/\r?\n/)) { if (!l.trim()) continue; try { sortie.push(JSON.parse(l)); } catch { /* ligne illisible : ignorée */ } }
  return sortie;
};
const minutes = (ms) => Math.round(ms / 60000);
/** L'heure locale du poste (« 14:46 »), jamais l'UTC brut d'un horodatage en Z : une heure sans fuseau se lit à l'heure locale (TF-3069). */
const heure = (ts) => { const d = new Date(ts); return Number.isFinite(d.getTime()) ? d.toTimeString().slice(0, 5) : "?"; };
const t = (ts) => Date.parse(ts);
const mediane = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };
const guillemets = (s) => `"${String(s).replace(/"/g, "'")}"`;

/** Les décisions posées au ledger d'un produit : [{ id, i, ts, question, declaration, fin_ts, fin_par, application }]. */
export function decisionsDuLedger(entrees) {
  const posees = new Map();
  entrees.forEach((e, i) => {
    if (e?.type !== "question_humain") return;
    const d = e.decisions_posees;
    const liste = d && typeof d === "object" && !Array.isArray(d) ? Object.entries(d).map(([k, q]) => [k, String(q)])
      : Array.isArray(d) ? d.map((x) => [typeof x === "string" ? x : (x && x.n ? `D-${x.n}` : ""), String(x && x.question ? x.question : "")])
        : (typeof e.decision === "string" ? [[e.decision, String(e.question || "")]] : []);
    for (const [k, q] of liste) {
      const m = /^D-(\d{1,4})$/.exec(String(k).trim());
      if (!m) continue;
      const id = `D-${Number(m[1])}`;
      if (!posees.has(id)) posees.set(id, { id, i, ts: e.ts || null, question: q, declaration: reversibleDe(e, id) });
    }
  });
  const apps = applicationsDuLedger(entrees);
  for (const p of posees.values()) {
    const re = new RegExp(`\\b${p.id}\\b`);
    const rep = entrees.find((e, j) => j > p.i && e?.type === "reponse_humain" && re.test(JSON.stringify(e)));
    const ret = entrees.find((e, j) => j > p.i && e?.type === DECISION_RETIREE && decisionsRetirees(e).includes(p.id));
    const app = apps.find((a) => a.i > p.i && a.n === p.id);
    p.application = app ? { option: app.option, ts: app.ts, ...jugerApplication({ declaration: p.declaration, poseeTs: p.ts, applicationTs: app.ts, option: app.option,
      reponseAvant: !!rep && t(rep.ts) <= t(app.ts) }) } : null;
    const fins = [rep && ["reponse", rep.ts], ret && ["retrait", ret.ts], p.application?.valide && ["application_par_delai", p.application.ts]].filter(Boolean)
      .filter(([, ts]) => Number.isFinite(t(ts))).sort((a, b) => t(a[1]) - t(b[1]));
    p.fin_par = fins[0]?.[0] || null;
    p.fin_ts = fins[0]?.[1] || null;
  }
  return [...posees.values()];
}

/** Les décisions du registre du pilot, sous la même forme que `decisionsDuLedger`. */
export function decisionsDuPilot(fichier) {
  // Une décision retirée du registre du pilot (`decision_retiree`, TF-3207 du 14/12/2026) n'attend plus de réponse, comme au ledger d'un produit. Le fait, mesuré le 24/12/2026 : sans cette
  // lecture, 5 décisions retirées (D-287, D-289, D-292, D-293, D-322) étaient dites « ouvertes », 14 444 minutes pour la plus ancienne, et la revue de soi en tirait 5 signaux.
  const retraits = new Map();
  for (const e of lireJsonl(fichier)) if (e?.type === DECISION_RETIREE && Number.isInteger(e.n) && e.ts && !retraits.has(e.n)) retraits.set(e.n, e.ts);
  return [...decisionsDuRegistrePilot(fichier).values()].map((d) => {
    const application = d.application ? { option: d.application.option, ts: d.application.ts, valide: d.application_valide, ...(d.raison_invalide ? { raison: d.raison_invalide } : {}) } : null;
    const fins = [d.reponse_ts && ["reponse", d.reponse_ts], retraits.has(d.n) && ["retrait", retraits.get(d.n)], application?.valide && ["application_par_delai", application.ts]].filter(Boolean).sort((a, b) => t(a[1]) - t(b[1]));
    return { id: `D-${d.n}`, ts: d.ts, question: d.question, declaration: d.declaration, application, fin_par: fins[0]?.[0] || null, fin_ts: fins[0]?.[1] || null };
  });
}

/** Une entrée de ledger qui prouve qu'une recette (tests, smoke, déploiement, MEP) a été lancée. */
export function estUneRecette(e) {
  if (!e || typeof e !== "object") return false;
  if (e.type === "oracles_verdict") return RECETTE_ORACLE.test(String(e.oracle || "")) || ETAPE_RECETTE.test(String(e.etape || e.etape_norme || ""));
  if (e.type === "etape_open") return ETAPE_RECETTE.test(String(e.etape_norme || e.etape || ""));
  if (e.type === "constat") return e.objet !== "revue_goulots" && /deploi|recette/i.test(String(e.objet || ""));
  if (e.type === "action_externe") return /deploi/i.test(String(e.geste || ""));
  return false;
}

/**
 * Une entrée de ledger qui prouve qu'une recette a été lancée sur une instance HÉBERGÉE (D-277 (a), R-68 point 6) : un `constat` d'objet `recette_hebergee`, ou un
 * déploiement (`action_externe`) ou un verdict de recette (`oracles_verdict` de forge-tests, smoke ou MEP) dont l'`environnement` nomme une instance hébergée.
 * Un environnement de production ou local ne compte jamais : la recette, jamais la production.
 */
export function estUneRecetteHebergee(e) {
  if (!e || typeof e !== "object") return false;
  const env = String(e.environnement || "");
  if (ENV_PRODUCTION.test(env) || ENV_LOCAL.test(env)) return false;
  if (e.type === "constat") return e.objet === "recette_hebergee";
  if (!ENV_HEBERGE.test(env)) return false;
  if (e.type === "oracles_verdict") return RECETTE_ORACLE.test(String(e.oracle || ""));
  if (e.type === "action_externe") return /deploi/i.test(String(e.geste || ""));
  return false;
}

/** Une vague close : une revue de vague déjà consignée, ou la clôture d'une étape de development. */
export function estUneFinDeVague(e) {
  if (e?.type === "constat" && e.objet === "revue_goulots" && e.moment === "vague") return true;
  return e?.type === "etape_close" && /^d[ée]velop/i.test(String(e.etape_norme || e.etape || ""));
}

/** Les silences d'un fichier d'avancement : [{ debut, fin, minutes }] de plus de SILENCE_MIN, hors commande longue annoncée et hors compaction. */
export function silencesDAvancement(lignes, maintenant) {
  const sorties = [];
  const avecTs = lignes.filter((l) => Number.isFinite(t(l.ts))).sort((a, b) => t(a.ts) - t(b.ts));
  const couvert = (a, tb) => Number.isFinite(t(a.fin_attendue)) && t(a.fin_attendue) >= tb;
  for (let k = 1; k < avecTs.length; k++) {
    const a = avecTs[k - 1], b = avecTs[k];
    const ecart = t(b.ts) - t(a.ts);
    if (ecart > SILENCE_MIN * 60000 && !couvert(a, t(b.ts)) && !/compaction/i.test(JSON.stringify(b))) sorties.push({ debut: a.ts, fin: b.ts, minutes: minutes(ecart) });
  }
  const der = avecTs.at(-1);
  if (der && !der.final && maintenant - t(der.ts) > SILENCE_MIN * 60000 && !couvert(der, maintenant)) sorties.push({ debut: der.ts, fin: null, minutes: minutes(maintenant - t(der.ts)) });
  return sorties;
}

/** La revue : { verdict, mesures, goulots, a_appliquer, consigner, non_juge }. */
export function revue({ racine, moment = "vague", vague = null, depuis = null, avancements = [], fiches = null, maintenant = Date.now() }) {
  const r = resolve(racine);
  const ledger = join(r, "forge", "ledger.jsonl"), horsRun = join(r, "forge", "hors-run.jsonl"), registre = join(r, "decisions", "REGISTRE.jsonl");
  const auPilot = !existsSync(ledger) && !existsSync(horsRun) && existsSync(registre);
  const entrees = auPilot ? [] : [...lireJsonl(ledger), ...lireJsonl(horsRun)];
  if (!auPilot && !entrees.length) return { verdict: "SKIP", raison: `aucune trace lisible : ni forge/ledger.jsonl, ni forge/hors-run.jsonl, ni decisions/REGISTRE.jsonl sous ${r}` };
  const ouvertureRun = [...entrees].reverse().find((e) => e?.type === "run_open" && Number.isFinite(t(e.ts)));
  const debut = depuis !== null ? t(depuis) : auPilot ? maintenant - 86400000 : ouvertureRun ? t(ouvertureRun.ts) : maintenant - FENETRE_DECISIONS_JOURS * 86400000;
  if (!Number.isFinite(debut)) return { verdict: "SKIP", raison: `--depuis illisible : ${depuis}` };
  // Au pilot, une décision posée avant l'entrée en service de l'écrivain des réponses (16/11/2026) n'a pas pu en recevoir : elle n'est pas jugée ouverte.
  const debutDecisions = Math.max(Math.min(debut, maintenant - FENETRE_DECISIONS_JOURS * 86400000), auPilot ? Date.parse(REPONSES_DEPUIS) : -Infinity);
  const goulots = [], aAppliquer = [], nonJuge = [];

  // ---- 1. Attente d'une décision
  const decisions = (auPilot ? decisionsDuPilot(registre) : decisionsDuLedger(entrees)).filter((d) => Number.isFinite(t(d.ts)));
  const latences = [];
  let ouvertes = 0, appliquees = 0;
  for (const d of decisions) {
    if (d.application && !d.application.valide && t(d.ts) >= debutDecisions)
      goulots.push({ famille: "decision", objet: d.id, etat: "application hors règle", constat: `${d.id} porte une application par délai qui ne vaut rien : ${d.application.raison}`,
        remede: "la décision reste ouverte : la reposer en entier (S93), ou attendre son échéance si elle est déclarée réversible" });
    if (d.fin_ts) {
      if (t(d.ts) < debut) continue;
      const l = minutes(t(d.fin_ts) - t(d.ts));
      latences.push(l);
      if (d.fin_par === "application_par_delai") appliquees++;
      if (l > SEUIL_DECISION_MIN) goulots.push({ famille: "decision", objet: d.id, etat: "tranchée", attente_min: l, seuil_min: SEUIL_DECISION_MIN,
        constat: `${d.id} a attendu ${l} min (posée à ${heure(d.ts)}, ${d.fin_par === "reponse" ? "répondue" : d.fin_par === "retrait" ? "retirée" : "appliquée par délai"} à ${heure(d.fin_ts)})`,
        remede: d.declaration ? "délai déclaré plus court la prochaine fois, ou décision posée plus tôt" : "si la décision est réversible, la déclarer à sa réservation (--reversible, R-68) ; sinon la poser plus tôt, et lancer ce qui n'en dépend pas (TF-2999)" });
      continue;
    }
    if (t(d.ts) < debutDecisions) continue;
    ouvertes++;
    const age = minutes(maintenant - t(d.ts));
    if (d.declaration && maintenant >= echeanceDe(d.ts, d.declaration)) {
      const ech = new Date(echeanceDe(d.ts, d.declaration)).toISOString();
      const commande = auPilot ? `node scripts/reserver-decision.mjs --appliquer ${d.id}`
        : `python forge/ledger.py constat --objet ${APPLICATION_PAR_DELAI} --decision ${d.id} --option ${d.declaration.recommandation} --delai_min ${d.declaration.delai_min} --retour_arriere ${guillemets(d.declaration.retour_arriere)}`;
      aAppliquer.push({ decision: d.id, option: d.declaration.recommandation, posee: d.ts, echeance: ech, retard_min: minutes(maintenant - t(ech)), retour_arriere: d.declaration.retour_arriere, commande });
      goulots.push({ famille: "decision", objet: d.id, etat: "réversible échue", attente_min: age, seuil_min: d.declaration.delai_min,
        constat: `${d.id} est réversible, son délai de ${d.declaration.delai_min} min est échu à ${heure(ech)} sans réponse`,
        remede: `appliquer (${d.declaration.recommandation}) dans le tour, consigner (${commande}), le rendre au bloc 4 pour information (R-68)` });
    } else if (age > SEUIL_DECISION_MIN) {
      goulots.push({ famille: "decision", objet: d.id, etat: "ouverte", attente_min: age, seuil_min: SEUIL_DECISION_MIN,
        constat: `${d.id} attend sa réponse depuis ${age} min (posée à ${heure(d.ts)})${d.declaration ? `, échéance de son délai à ${heure(new Date(echeanceDe(d.ts, d.declaration)).toISOString())}` : ", non déclarée réversible"}`,
        remede: "lancer tout ce qui n'en dépend pas (TF-2999) ; la reposer en entier au bloc 3 (S93)" });
    }
  }

  // ---- 2. Recette lancée tard (au ledger d'un produit seulement)
  const vagues = [];
  if (auPilot) nonJuge.push("recette lancée tard : le pilot n'a pas de ledger de run, ses vagues se lisent aux journaux de campagne");
  else {
    const fins = entrees.filter((e) => estUneFinDeVague(e) && Number.isFinite(t(e.ts)) && t(e.ts) >= debut).sort((a, b) => t(a.ts) - t(b.ts));
    const recettes = entrees.filter((e) => estUneRecette(e) && Number.isFinite(t(e.ts))).map((e) => t(e.ts));
    const hebergees = entrees.filter((e) => estUneRecetteHebergee(e) && Number.isFinite(t(e.ts))).map((e) => t(e.ts));
    if (!fins.length) nonJuge.push("recette lancée tard : aucune vague close dans la fenêtre (ni revue de vague consignée, ni etape_close de development)");
    else nonJuge.push("recette hébergée : qu'elle soit la série complète, jouée une fois par vague (D-277), aucune trace commune ne le dit ; un déploiement consigné sans `environnement` ne compte pas comme recette hébergée");
    let precedente = debut;
    fins.forEach((f, k) => {
      const tf = t(f.ts);
      const suite = recettes.filter((x) => x > tf).sort((a, b) => a - b)[0];
      const suiteH = hebergees.filter((x) => x > tf).sort((a, b) => a - b)[0];
      vagues.push({ vague: k + 1, close: f.ts, duree_min: minutes(tf - precedente), recette_apres_min: suite ? minutes(suite - tf) : null, recette_hebergee_apres_min: suiteH ? minutes(suiteH - tf) : null });
      precedente = tf;
      const attente = suite ? minutes(suite - tf) : minutes(maintenant - tf);
      if (attente > SEUIL_RECETTE_MIN) goulots.push({ famille: "recette", objet: `vague ${k + 1}`, etat: suite ? "recette tardive" : "sans recette", attente_min: attente, seuil_min: SEUIL_RECETTE_MIN,
        constat: suite ? `la vague ${k + 1}, close à ${heure(f.ts)}, n'est partie en recette que ${attente} min plus tard` : `la vague ${k + 1}, close à ${heure(f.ts)}, n'est pas partie en recette depuis ${attente} min`,
        remede: "lancer la recette hébergée de la vague dès qu'elle est verte, sans attendre la dernière vague, série complète une fois par vague (D-277, TF-2998) ; elle suit l'étape MEP et son GO, jamais la production" });
      // Une recette jouée en local ne remplace pas la recette hébergée : la vague a une recette, mais aucune sur l'instance hébergée (D-277 (a), R-68 point 6).
      // Une vague sans aucune recette est déjà nommée ci-dessus : un seul goulot dit les deux manques.
      if (suite) {
        const attenteH = suiteH ? minutes(suiteH - tf) : minutes(maintenant - tf);
        const commande = `python forge/ledger.py constat --objet recette_hebergee --vague ${k + 1} --etat lancee --environnement qualif`;
        if (attenteH > SEUIL_RECETTE_MIN) goulots.push({ famille: "recette", objet: `vague ${k + 1}`, etat: suiteH ? "recette hébergée tardive" : "sans recette hébergée", attente_min: attenteH, seuil_min: SEUIL_RECETTE_MIN, commande,
          constat: suiteH ? `la vague ${k + 1}, close à ${heure(f.ts)}, n'est partie en recette hébergée que ${attenteH} min plus tard` : `la vague ${k + 1}, close à ${heure(f.ts)}, n'est pas partie en recette hébergée depuis ${attenteH} min (une recette locale a eu lieu)`,
          remede: `lancer la recette hébergée de la vague, série complète une fois, sous le GO de l'étape MEP (D-277), puis la consigner (${commande}) ; jamais la production` });
      }
    });
  }

  // ---- 3. Agent bloqué
  const cheminFiches = fiches || join(r, auPilot ? join("todo", "observabilite", "fiches-agents.jsonl") : join("forge", "fiches-agents.jsonl"));
  const lues = lireJsonl(cheminFiches).filter((f) => Number.isFinite(t(f.ts)) && t(f.ts) >= debut);
  if (!existsSync(cheminFiches)) nonJuge.push(`agents : aucune fiche d'exécution (${cheminFiches})`);
  for (const f of lues) {
    const nom = `${f.type || "agent"} ${String(f.agent_id || "").slice(0, 8)}`.trim();
    if (Number(f.duree_s) > BORNE_COURSE_MIN * 60) goulots.push({ famille: "agent", objet: nom, etat: "course longue", attente_min: minutes(Number(f.duree_s) * 1000), seuil_min: BORNE_COURSE_MIN,
      constat: `${nom} a couru ${minutes(Number(f.duree_s) * 1000)} min (fini à ${heure(f.ts)})`, remede: "découper : un sujet par agent, 60 minutes visées (TF-3058)" });
    if (CAUSES_ANORMALES.includes(f.cause_fin)) goulots.push({ famille: "agent", objet: nom, etat: `fin ${f.cause_fin}`,
      constat: `${nom} s'est arrêté en « ${f.cause_fin} » à ${heure(f.ts)}`, remede: "relancer un agent neuf sur ses restants, avec une consigne qui cite son dernier avancement" });
  }
  for (const a of avancements) {
    if (!existsSync(a)) { nonJuge.push(`avancement illisible : ${a}`); continue; }
    for (const s of silencesDAvancement(lireJsonl(a), maintenant))
      goulots.push({ famille: "agent", objet: a.split(/[\\/]/).slice(-2).join("/"), etat: s.fin ? "silence" : "muet", attente_min: s.minutes, seuil_min: SILENCE_MIN,
        constat: s.fin ? `silence de ${s.minutes} min entre ${heure(s.debut)} et ${heure(s.fin)}, sans commande longue annoncée` : `aucune ligne depuis ${s.minutes} min (dernière à ${heure(s.debut)})`,
        remede: "lire la transcription de l'agent : bloqué, il se relance sur ses restants ; vivant, il annonce sa commande longue (`commande`, `fin_attendue`)" });
  }

  const verdict = goulots.length || aAppliquer.length ? "ALERTE" : "PASS";
  const nVague = moment === "vague" ? (vague ?? vagues.filter((v) => v).length + 1) : vague;
  const parFamille = { decision: 0, recette: 0, agent: 0 };
  for (const g of goulots) parFamille[g.famille]++;
  const consigner = auPilot ? "au pilot, aucun ledger de run : la revue se cite au bloc 4 de la synthèse de la campagne"
    : `python forge/ledger.py constat --objet revue_goulots --moment ${moment}${nVague ? ` --vague ${nVague}` : ""} --verdict ${verdict} --goulots_decision ${parFamille.decision} --goulots_recette ${parFamille.recette} --goulots_agent ${parFamille.agent} --a_appliquer ${aAppliquer.length}`;
  return {
    outil: "revue-goulots", version: VERSION, racine: r, source: auPilot ? "registre du pilot" : "ledger du produit", moment, ...(nVague ? { vague: nVague } : {}),
    depuis: new Date(debut).toISOString(), maintenant: new Date(maintenant).toISOString(), verdict,
    mesures: { decisions: { tranchees: latences.length, appliquees_par_delai: appliquees, ouvertes, latence_mediane_min: mediane(latences), latence_max_min: latences.length ? Math.max(...latences) : null },
      vagues, agents: { fiches: lues.length, avancements: avancements.length }, goulots_par_famille: parFamille },
    goulots, a_appliquer: aAppliquer, consigner, non_juge: nonJuge,
  };
}

function rapport(o) {
  const l = [`Revue des goulots — ${o.moment}${o.vague ? ` ${o.vague}` : ""} — ${o.verdict} (${o.source}, depuis le ${new Date(o.depuis).toLocaleDateString("fr-FR")} à ${heure(o.depuis)})`];
  const d = o.mesures.decisions;
  l.push(`Décisions : ${d.tranchees} tranchée(s), latence médiane ${d.latence_mediane_min ?? "—"} min, max ${d.latence_max_min ?? "—"} min ; ${d.ouvertes} ouverte(s) ; ${d.appliquees_par_delai} appliquée(s) par délai.`);
  if (o.mesures.vagues.length) l.push(`Vagues : ${o.mesures.vagues.map((v) => `${v.vague} close à ${heure(v.close)} (${v.duree_min} min, recette ${v.recette_apres_min === null ? "non lancée" : `après ${v.recette_apres_min} min`}, hébergée ${v.recette_hebergee_apres_min === null ? "non lancée" : `après ${v.recette_hebergee_apres_min} min`})`).join(" ; ")}.`);
  l.push(`Agents : ${o.mesures.agents.fiches} fiche(s), ${o.mesures.agents.avancements} fichier(s) d'avancement lus.`);
  if (o.goulots.length) { l.push("", `Goulots (${o.goulots.length}) :`); for (const g of o.goulots) l.push(`- [${g.famille}] ${g.constat}. Remède : ${g.remede}.`); }
  else l.push("", "Aucun goulot au-dessus des seuils.");
  if (o.a_appliquer.length) { l.push("", `À appliquer maintenant (R-68) :`); for (const a of o.a_appliquer) l.push(`- ${a.decision} : option (${a.option}), échue depuis ${a.retard_min} min — ${a.commande}`); }
  if (o.non_juge.length) { l.push("", "Non jugé :"); for (const x of o.non_juge) l.push(`- ${x}`); }
  l.push("", `Consigner : ${o.consigner}`);
  return l.join("\n");
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const args = process.argv.slice(2);
  const valeur = (nom) => { const i = args.indexOf(nom); return i >= 0 && i + 1 < args.length ? args[i + 1] : null; };
  const toutes = (nom) => args.flatMap((a, i) => (a === nom && i + 1 < args.length ? [args[i + 1]] : []));
  const AVEC_VALEUR = ["--moment", "--vague", "--depuis", "--avancement", "--fiches", "--maintenant"];
  const racine = args.find((a, i) => !a.startsWith("--") && !AVEC_VALEUR.includes(args[i - 1]));
  const moment = valeur("--moment") || "vague";
  const sortir = (o, code) => { console.log(args.includes("--json") || o.verdict === "SKIP" || code === 2 ? JSON.stringify(o) : rapport(o)); process.exit(code); };
  if (!racine || args.includes("--aide") || args.includes("--help"))
    sortir({ outil: "revue-goulots", verdict: "SKIP", usage: "node scripts/revue-goulots.mjs <racine> [--moment ouverture|vague|cloture] [--vague N] [--depuis <ISO>] [--avancement <fichier>]… [--fiches <fichier>] [--maintenant <ISO>] [--json]" }, 2);
  if (!MOMENTS.includes(moment)) sortir({ outil: "revue-goulots", verdict: "SKIP", raison: `--moment « ${moment} » hors liste (${MOMENTS.join(", ")})` }, 2);
  const maintenant = valeur("--maintenant") ? Date.parse(valeur("--maintenant")) : Date.now();
  if (!Number.isFinite(maintenant)) sortir({ outil: "revue-goulots", verdict: "SKIP", raison: `--maintenant illisible : ${valeur("--maintenant")}` }, 2);
  if (!existsSync(resolve(racine))) sortir({ outil: "revue-goulots", verdict: "SKIP", raison: `racine introuvable : ${resolve(racine)}` }, 2);
  const o = revue({ racine, moment, vague: valeur("--vague") ? Number(valeur("--vague")) : null, depuis: valeur("--depuis"), avancements: toutes("--avancement"), fiches: valeur("--fiches"), maintenant });
  if (o.verdict === "SKIP") sortir({ outil: "revue-goulots", ...o }, 2);
  sortir(o, o.verdict === "PASS" ? 0 : 1);
}
