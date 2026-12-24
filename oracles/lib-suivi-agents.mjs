/**
 * lib-suivi-agents.mjs — L'ÉTAT DES AGENTS D'UNE SESSION, JUGÉ DE L'EXTÉRIEUR, ET LE « POINT DE SUIVI » QUI LE MONTRE.
 *
 * LE FAIT (relevé du 12/11/2026, prompt `output/04-plans/Digit-AI - Prompt - Suivi des agents toutes les 15 minutes -
 * 20261112g.md`) : sur 30 jours, 267 sous-agents ont tourné plus de 15 minutes, 142 plus d'une heure, le plus long 1 002
 * minutes. La règle d'émission (TF-0094, `gabarits/AGENT-CAMPAGNE.md`) existait depuis le 11/08 et a été réécrite 3 fois ;
 * rien n'obligeait la session à lire l'avancement ni à le montrer au porteur. Ce module ne compte sur aucune coopération :
 * il lit le dossier `subagents\` que le harnais écrit à côté du transcript de la session, et le fichier d'avancement
 * que la consigne de l'agent a nommé.
 *
 * DÉFINITIONS, partagées par le hook (`hook-suivi-agents.mjs`), le juge de fin de tour (`hook-restitution.mjs`,
 * `oracle-synthese.mjs`) et l'oracle de relevé (`oracle-suivi-agents.mjs`) :
 *   · un POINT DE SUIVI est un message de texte de l'assistant dont la première ligne non vide est exactement
 *     `Suivi agents`, suivie d'au moins une ligne d'agent (« - <nom> · <état> (… N min …) · faits : … · restants : … », ou « … · sans avancement déclaré »
 *     quand l'agent n'a déclaré ni faits ni restants, œil critique du 16/12/2026) ; ou sa forme RÉDUITE, une seule ligne `Suivi agents · inchangé depuis HH:MM`
 *     (A-6, 16/12/2026 : rien n'a changé depuis le dernier point entier) ;
 *   · la PREUVE DE VIE d'un agent est la plus récente de deux écritures : la dernière entrée horodatée de son
 *     transcript, la dernière ligne de son fichier d'avancement ;
 *   · ÉTATS : « fini » (le harnais l'a noté : `finished` du `.meta.json`, ou notification de fin au transcript parent),
 *     « commande longue » (la dernière ligne d'avancement porte `commande` et une `fin_attendue` non échue, TF-2434),
 *     « actif » (preuve de vie de moins de 5 min), « silencieux » (5 à 15 min), « présumé arrêté » (plus de 15 min).
 *   · CADENCE : un agent entre dans les points à 14 min de course ; son point est dû 15 min après son lancement, puis
 *     15 min après le dernier point qui l'a couvert. Plusieurs agents d'une session tiennent dans un seul point.
 *
 * HORLOGE : `FORGE_SUIVI_MINUTE_MS` (défaut 60000) accélère la minute pour les bancs UNITAIRES seulement (déclaré).
 */
import { existsSync, readdirSync, readFileSync, statSync, openSync, readSync, closeSync } from "node:fs";
import { join, basename, dirname, isAbsolute } from "node:path";

export const MINUTE = Number(process.env.FORGE_SUIVI_MINUTE_MS || 60000);
export const SEUIL_POINT_MIN = 15;     // un point est dû toutes les 15 minutes
export const ENTREE_POINT_MIN = 14;    // un agent entre dans les points à 14 min de course
export const ACTIF_MIN = 5;
export const ARRETE_MIN = 15;
// TF-3058 (05/12/2026) : au-delà de 90 min de course, un agent rend la main avec ses faits et ses restants et
// l'orchestrateur relance un agent neuf (`gabarits/AGENT-CAMPAGNE.md`, « Taille et durée d'un agent »). Le point de
// suivi le dit sur la ligne de l'agent. Le fait : 4 constructeurs de 7 à 9 sujets ont tourné plus de 6 h, sans borne.
export const BORNE_COURSE_MIN = 90;
export const ETATS = ["actif", "silencieux", "commande longue", "présumé arrêté", "fini"];
/** Début de la consigne que le hook injecte quand un point est dû ; la même chaîne, relue au transcript, date la demande (TF-2958). */
export const MARQUEUR_DEMANDE = "[suivi-agents] Un point de suivi est dû";

const LIGNE_AGENT = new RegExp(`^-\\s+\\S.*\\s·\\s(?:${ETATS.join("|")})(?![A-Za-zÀ-ÿ])[^\\n]*?\\d+\\s?min`);
// A-6 (16/12/2026) : le point réduit d'une ligne, rendu quand rien n'a changé depuis le dernier point entier (voir `ligneInchange`).
const LIGNE_INCHANGE = /^Suivi agents · inchangé depuis \d{2}:\d{2}$/;
const POSE_UN_GESTE = /(?<![A-Za-zÀ-ÿ])[DA]\s*-\s*\d{1,4}(?![0-9])\**\s*(?:[—–:|]|-\s|\(\s*[a-e]\s*\))/m;

/** Lignes d'agent mesurées d'un texte (une ligne d'agent porte un état et un âge en minutes). */
export function lignesAgent(texte) {
  return String(texte || "").split(/\r?\n/).filter((l) => LIGNE_AGENT.test(l.trim()));
}

/**
 * Vrai si le texte EST un point de suivi : première ligne non vide exactement `Suivi agents`, au moins une ligne d'agent
 * mesurée, aucun titre Markdown, aucune décision D-N ni action A-N posée, 60 lignes au plus ; ou sa forme réduite (A-6), une seule
 * ligne `Suivi agents · inchangé depuis HH:MM`. Un texte qui porte le motif sans ligne d'agent mesurée (le « faux point ») n'en est pas un.
 */
export function estPointDeSuivi(texte) {
  const lignes = String(texte || "").split(/\r?\n/);
  const pleines = lignes.filter((l) => l.trim());
  // A-6 : le point réduit tient sur UNE ligne, sans ligne d'agent ; avec une autre ligne, ce n'est plus lui.
  if (pleines.length === 1 && LIGNE_INCHANGE.test(pleines[0].trim())) return true;
  if (!pleines.length || pleines[0].trim() !== "Suivi agents") return false;
  if (pleines.length > 60) return false;
  if (pleines.some((l) => /^#{1,6}\s/.test(l.trim()))) return false;
  if (POSE_UN_GESTE.test(texte)) return false;
  return lignesAgent(texte).length >= 1;
}

/**
 * TF-2733 (22/11/2026) — LA SESSION EST-ELLE NON INTERACTIVE (`claude -p`, SDK) ? Même règle que `sessionProgrammatique` de `hook-restitution.mjs` (TF-2280, mesurée le
 * 09/11/2026 sur 609 transcriptions) : un message humain porte `turnOrigin: "sdk"` et aucun ne porte `turnOrigin: "human"` ni `origin.kind: "human"` ; ou le premier porte
 * `entrypoint: "sdk-cli"`. `entrypoint` seul ne suffit pas : lancée depuis l'extension VS Code, une session `-p` hérite de `claude-vscode`. Lit les 256 premiers Ko du
 * transcript. Une transcription illisible, ou sans aucun de ces champs (versions anciennes du CLI), est lue comme interactive, comme avant. `FORGE_SUIVI_NON_INTERACTIF=1|0` force.
 */
export function sessionNonInteractive(cheminTranscript, env = process.env) {
  if (env.FORGE_SUIVI_NON_INTERACTIF === "1") return true;
  if (env.FORGE_SUIVI_NON_INTERACTIF === "0") return false;
  let tete = "";
  try {
    const fd = openSync(cheminTranscript, "r");
    try { const tampon = Buffer.alloc(256 * 1024); const n = readSync(fd, tampon, 0, tampon.length, 0); tete = tampon.subarray(0, n).toString("utf8"); } finally { closeSync(fd); }
  } catch { return false; }
  let sdk = false, cli = false;
  for (const ligne of tete.split(/\r?\n/)) {
    if (!ligne.trim()) continue;
    let e; try { e = JSON.parse(ligne); } catch { continue; }
    if (e?.type !== "user" || e.isMeta || e.isSidechain || e.isCompactSummary) continue;
    if (e.turnOrigin === "human" || e.origin?.kind === "human") return false;
    if (e.turnOrigin === "sdk") sdk = true;
    if (e.entrypoint === "sdk-cli") cli = true;
  }
  return sdk || cli;
}

/** Lit au plus `octets` à la fin d'un fichier (les transcripts dépassent souvent 10 Mo). */
export function lireFin(chemin, octets = 8 * 1024 * 1024) {
  const taille = statSync(chemin).size;
  if (taille <= octets) return readFileSync(chemin, "utf8");
  const fd = openSync(chemin, "r");
  try {
    const tampon = Buffer.alloc(octets);
    readSync(fd, tampon, 0, octets, taille - octets);
    const t = tampon.toString("utf8");
    return t.slice(t.indexOf("\n") + 1);
  } finally { closeSync(fd); }
}

function lireDebut(chemin, octets = 256 * 1024) {
  const fd = openSync(chemin, "r");
  try {
    const tampon = Buffer.alloc(octets);
    const n = readSync(fd, tampon, 0, octets, 0);
    return tampon.subarray(0, n).toString("utf8");
  } finally { closeSync(fd); }
}

const parser = (l) => { try { return JSON.parse(l); } catch { return null; } };
const tsDe = (e) => (e && e.timestamp ? Date.parse(e.timestamp) : NaN);

function texteAssistant(e) {
  if (!e || e.type !== "assistant" || !e.message) return null;
  const c = e.message.content;
  if (typeof c === "string") return c;
  if (!Array.isArray(c)) return null;
  const t = c.filter((b) => b && b.type === "text").map((b) => b.text || "").join("\n");
  return t || null;
}

function estMessageHumain(e) {
  // Le résumé de compaction est écrit APRÈS le message humain, à l'heure de la compaction : le prendre pour un début de
  // tour a fait dire « tour en cours depuis 553 min » au premier outil d'un tour neuf (13/11/2026).
  if (!e || e.type !== "user" || e.isMeta || e.isCompactSummary || e.isVisibleInTranscriptOnly) return false;
  const c = e.message && e.message.content;
  if (typeof c === "string") return !/^<task-notification>/.test(c.trim());
  if (!Array.isArray(c)) return false;
  if (c.some((b) => b && b.type === "tool_result")) return false;
  const t = c.filter((b) => b && b.type === "text").map((b) => b.text || "").join("\n").trim();
  return Boolean(t) && !/^<task-notification>/.test(t);
}

/**
 * Lecture du transcript PARENT : heures des points de suivi, début du tour en cours (dernier message humain), agents
 * notifiés finis (`<task-notification>` au statut terminal).
 */
export function lireParent(cheminTranscript) {
  const res = { points: [], debutTour: null, notifiesFinis: new Map(), premierTs: null, dernierTs: null };
  if (!cheminTranscript || !existsSync(cheminTranscript)) return res;
  const texte = lireFin(cheminTranscript);
  for (const l of texte.split("\n")) {
    if (!l) continue;
    const e = parser(l);
    if (!e) continue;
    const ts = tsDe(e);
    if (!Number.isNaN(ts)) { if (res.premierTs === null) res.premierTs = ts; res.dernierTs = ts; }
    const ta = texteAssistant(e);
    if (ta && estPointDeSuivi(ta) && !Number.isNaN(ts)) res.points.push({ ts, texte: ta });
    // TF-2958 (01/12/2026) — LA DEMANDE DU HOOK, ÉCRITE AU TRANSCRIPT, EST UNE TROISIÈME TRACE DU POINT. Le texte du point n'entre pas toujours au transcript (session VS Code), et le fichier d'état de
    // `hook-suivi-agents` peut manquer (autre dossier temporaire, fichier illisible) : sans trace, la veille croit qu'aucun point n'a été donné et le redemande à chaque fin de tour. La consigne que le hook
    // injecte (`consignePoint`) porte `MARQUEUR_DEMANDE` ; l'entrée qui la porte, hors message de l'assistant et hors résultat d'outil (qui cite des fichiers), date une demande.
    if (!Number.isNaN(ts) && e.type !== "assistant" && l.includes(MARQUEUR_DEMANDE) && !l.includes('"tool_result"')) res.points.push({ ts, texte: null, demande: true });
    if (estMessageHumain(e) && !Number.isNaN(ts)) res.debutTour = ts;
    if (l.includes("<task-notification>")) {
      for (const m of l.matchAll(/<task-id>([^<]+)<\/task-id>[\s\S]*?<status>([^<]+)<\/status>/g)) {
        if (/completed|failed|killed|stopped|error|cancel/i.test(m[2]) && !Number.isNaN(ts)) res.notifiesFinis.set(m[1].trim(), ts);
      }
    }
  }
  return res;
}

// TF-3427 (24/12/2026, second passage sur la machine hébergée) : hors de Windows, la barre qui OUVRE un chemin absolu ne suit ni un mot ni une autre
// barre. Sans cette borne, « forge/avancement.jsonl » (une ligne de `git status`) rendait « /avancement.jsonl », que `estAbsoluNomme` tient pour absolu
// sous Linux : le suivi inventait un journal à la racine du disque. Sous Windows le motif ne change pas : le filtre y écarte déjà une barre nue.
export const motifAvancement = (plateforme = process.platform) => (plateforme === "win32"
  ? /(?:[A-Za-z]:[\\/]|\/)[^\s"'`<>|*?]*avancement[^\s"'`<>|*?]*\.jsonl/gi
  : /(?<![\w.:\\/-])(?:[A-Za-z]:[\\/]|\/)[^\s"'`<>|*?]*avancement[^\s"'`<>|*?]*\.jsonl/gi);
// Le chemin suit souvent l'étiquette « Avancement : `…\campagne-a2\L1.jsonl` » sans contenir le mot (6 consignes du 12/11/2026).
export const motifEtiquette = (plateforme = process.platform) => (plateforme === "win32"
  ? /avancement[^\n]{0,80}?((?:[A-Za-z]:[\\/]|\/)[^\s"'`<>|*?]+\.jsonl)/gi
  : /avancement[^\n]{0,80}?((?<![\w.:\\/-])(?:[A-Za-z]:[\\/]|\/)[^\s"'`<>|*?]+\.jsonl)/gi);
const MOTIF_AVANCEMENT = motifAvancement();
const MOTIF_ETIQUETTE = motifEtiquette();
/** Un chemin relatif écrit avec des barres inverses (une consigne rédigée sous Windows) se lit avec des barres obliques hors de Windows, où `\` n'est pas un séparateur. */
export const relatifDuSysteme = (r, plateforme = process.platform) => (plateforme === "win32" ? r : String(r).replace(/\\/g, "/"));
/** Vrai si une consigne nomme un fichier d'avancement (chemin qui contient le mot, ou chemin `.jsonl` après l'étiquette). */
export function nommeUnAvancement(consigne) {
  const t = String(consigne || "");
  return /avancement[^\s"'`]*\.jsonl/i.test(t) || /avancement[^\n]{0,80}?\.jsonl/i.test(t);
}

// TF-3059 (05/12/2026) : une consigne nomme souvent le journal par un chemin RELATIF à la copie de travail de l'agent, et
// parfois avec un paramètre (`forge\etapes\<étape>\avancement-<lot>.jsonl`). Le suivi ne lisait qu'un chemin absolu : il
// déclarait « non déclaré par l'agent » 4 constructeurs qui avaient écrit 28 à 44 lignes. Il lisait aussi le transcript
// encore échappé en JSON : `\n` y est un texte, et la fin d'une ligne de `git status` (« …avancement.jsonl\n M
// forge/couts-….jsonl ») passait pour un chemin absolu « /couts-….jsonl ».
const MOTIF_RELATIF = /(?<![\w:\\/.<>-])((?:[\w.<>-]+[\\/])+[^\s"'`|*?\\/]*avancement[^\s"'`|*?\\/]*\.jsonl)/gi;
// TF-3427 (24/12/2026) : hors de Windows, un chemin absolu commence par « / ». Le suivi ne reconnaissait que « C:\… » et « /c/… » (Git Bash) : sur une machine
// Linux, aucun journal d'avancement n'était trouvé et tout agent passait pour « présumé arrêté » (21 cas rouges de la recette sur la machine hébergée, du 14/12
// au 24/12/2026). `plateforme` s'injecte pour la recette ; sous Windows, rien ne change.
export const estAbsoluNomme = (x, plateforme = process.platform) => /^(?:[A-Za-z]:[\\/]|\/[a-z]\/)/i.test(String(x)) || (plateforme !== "win32" && String(x).startsWith("/"));
export const motifAbsolu = (plateforme = process.platform) => (plateforme === "win32"
  ? /(?<![\w.\\/-])(?:[A-Za-z]:[\\/]|\/[a-z]\/)[^\s"'`<>|*?]+/gi
  : /(?<![\w.:\\/-])(?:[A-Za-z]:[\\/]|\/)[^\s"'`<>|*?]+/gi); // « : » exclu devant la barre : la fin d'une adresse (« https://… ») n'est pas un chemin
const MOTIF_ABSOLU = motifAbsolu();
const FENETRE_DEBUT = 1024 * 1024; // le premier journal écrit par un agent de lot est apparu à 591 Ko de son transcript

const deJson = (t) => t.replace(/\\r\\n|\\n|\\r/g, "\n").replace(/\\t/g, " ").replace(/\\"/g, '"').replace(/\\\\/g, "\\");
export const versWindows = (p, plateforme = process.platform) => (plateforme === "win32" && /^\/[a-z]\//i.test(p) ? `${p[1]}:${p.slice(2)}` : p); // /c/… (Git Bash) → c:/…, sous Windows seulement

/** Fichiers qui répondent à un chemin à paramètre (`avancement-<lot>.jsonl`) : le paramètre vaut n'importe quel nom. */
function selonGabarit(chemin) {
  if (!/<[^<>]*>/.test(chemin)) return existsSync(chemin) ? [chemin] : [];
  const dossier = dirname(chemin);
  if (/<[^<>]*>/.test(dossier) || !existsSync(dossier)) return [];
  const motif = new RegExp(`^${basename(chemin).split(/<[^<>]*>/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[^\\\\/]+")}$`, "i");
  try { return readdirSync(dossier).filter((f) => motif.test(f)).map((f) => join(dossier, f)); } catch { return []; }
}

/** Les dossiers contre lesquels un chemin relatif se résout : le `cwd` du transcript, et chaque ancêtre d'un chemin absolu cité. */
function basesDe(texte) {
  const bases = new Set();
  for (const m of texte.matchAll(/"cwd"\s*:\s*"([^"]+)"/g)) bases.add(versWindows(m[1].replace(/\\\\/g, "\\")));
  for (const m of texte.matchAll(MOTIF_ABSOLU)) {
    let d = versWindows(m[0].replace(/[.,;:)\]]+$/, ""));
    for (let i = 0; i < 6 && d && dirname(d) !== d; i++) { bases.add(d); d = dirname(d); }
  }
  return [...bases];
}

/** Le chemin d'avancement nommé dans la consigne de l'agent ou dans ses premières écritures (le premier qui existe). */
export function cheminAvancement(cheminAgent) {
  let brut = "";
  try { brut = lireDebut(cheminAgent, FENETRE_DEBUT); } catch { return null; }
  const debut = deJson(brut);
  const vus = new Set();
  const absolus = [...[...debut.matchAll(MOTIF_ETIQUETTE)].map((m) => m[1]), ...[...debut.matchAll(MOTIF_AVANCEMENT)].map((m) => m[0])]
    .filter((x) => estAbsoluNomme(x));
  for (const x of absolus) {
    const p = versWindows(x);
    if (vus.has(p)) continue;
    vus.add(p);
    const trouves = selonGabarit(p);
    if (trouves.length) return plusRecent(trouves);
  }
  const relatifs = [...new Set([...debut.matchAll(MOTIF_RELATIF)].map((m) => relatifDuSysteme(m[1])))];
  if (relatifs.length) {
    const candidats = new Set();
    const bases = basesDe(debut);
    for (const r of relatifs) for (const b of bases) for (const f of selonGabarit(join(b, r))) candidats.add(f);
    if (candidats.size) return plusRecent([...candidats]);
  }
  const absolusVus = [...vus].filter((p) => isAbsolute(p) || /^[A-Za-z]:/.test(p));
  return absolusVus.length ? absolusVus[0] : null;
}

/** Le plus récemment écrit de plusieurs fichiers candidats (une copie de travail par agent : en pratique, un seul existe). */
function plusRecent(fichiers) {
  let meilleur = fichiers[0], t = -1;
  for (const f of fichiers) { try { const m = statSync(f).mtimeMs; if (m > t) { t = m; meilleur = f; } } catch { /* disparu */ } }
  return meilleur;
}

const enListe = (v) => {
  if (v === null || v === undefined || v === "") return null;
  if (Array.isArray(v)) return v.length ? v.map((x) => (typeof x === "object" ? (x.nom || x.id || JSON.stringify(x)) : String(x))).join(", ") : "aucune";
  if (typeof v === "number") return `${v}`;
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
};
const premier = (o, cles) => { for (const c of cles) if (o && o[c] !== undefined && o[c] !== null && o[c] !== "") return o[c]; return undefined; };
const couper = (s, n = 180) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Heure attendue d'une ligne d'avancement : ISO 8601, ou « HH:MM » rapportée au jour de la ligne (lendemain si passée de plus de 12 h). */
export function finAttendue(ligne, tsLigne) {
  const v = premier(ligne, ["fin_attendue", "fin_attendue_iso", "fin_prevue_commande"]);
  if (!v) return null;
  const iso = Date.parse(v);
  if (!Number.isNaN(iso) && /\d{4}-\d{2}-\d{2}/.test(String(v))) return iso;
  const m = String(v).match(/(\d{1,2})[:h](\d{2})/);
  if (!m || !tsLigne) return null;
  const d = new Date(tsLigne);
  d.setHours(Number(m[1]), Number(m[2]), 0, 0);
  let t = d.getTime();
  if (t < tsLigne - 12 * 3600000) t += 24 * 3600000;
  return t;
}

/** Dernière ligne d'avancement lisible : { ts, ligne, faits, restants, commande, fin }. */
export function lireAvancement(chemin) {
  if (!chemin || !existsSync(chemin)) return null;
  let texte = "";
  try { texte = lireFin(chemin, 256 * 1024); } catch { return null; }
  const lignes = texte.split(/\r?\n/).filter(Boolean).map(parser).filter((o) => o && typeof o === "object");
  const mtime = statSync(chemin).mtimeMs;
  if (!lignes.length) return { ts: mtime, ligne: null, faits: null, restants: null, commande: null, fin: null };
  const d = lignes[lignes.length - 1];
  const tsBrut = premier(d, ["ts", "horodatage", "emis_a", "heure_emission", "emission"]);
  const tsL = tsBrut && /\d{4}-\d{2}-\d{2}/.test(String(tsBrut)) ? Date.parse(tsBrut) : mtime;
  const faits = enListe(premier(d, ["faits", "taches_faites", "realise", "réalisé", "fait", "termine", "termines"]));
  const restants = enListe(premier(d, ["restants", "taches_restantes", "raf", "reste", "restant", "a_faire"]));
  const commande = premier(d, ["commande", "commande_longue"]);
  const fin = commande ? finAttendue(d, Number.isNaN(tsL) ? mtime : tsL) : null;
  return { ts: Math.max(Number.isNaN(tsL) ? 0 : tsL, mtime), ligne: d, faits, restants, commande: commande ? String(commande) : null, fin };
}

function derniereEntree(cheminAgent) {
  let premierTs = null, dernierTs = null;
  try {
    for (const l of lireDebut(cheminAgent, 64 * 1024).split("\n")) { const ts = tsDe(parser(l)); if (!Number.isNaN(ts)) { premierTs = ts; break; } }
    const fin = lireFin(cheminAgent, 256 * 1024).split("\n");
    for (let i = fin.length - 1; i >= 0; i--) { const ts = tsDe(parser(fin[i])); if (!Number.isNaN(ts)) { dernierTs = ts; break; } }
  } catch { /* fichier en cours d'écriture : relu au passage suivant */ }
  return { premierTs, dernierTs };
}

/** Dossier `subagents\` d'une session, à côté de son transcript `<session>.jsonl`. */
export function dossierAgents(cheminTranscript) {
  return cheminTranscript ? join(cheminTranscript.replace(/\.jsonl$/i, ""), "subagents") : null;
}

/**
 * Les agents de la session, mesurés à `maintenant` : [{ id, nom, lancement, vie, fini, finA, avancement, etat, ageVieMin, courseMin, faits, restants, fin }].
 * Ne lit que les agents dont le transcript a bougé dans les 48 dernières heures.
 */
export function agentsDeSession(cheminTranscript, maintenant = Date.now(), parent = null) {
  const dossier = dossierAgents(cheminTranscript);
  if (!dossier || !existsSync(dossier)) return [];
  const p = parent || lireParent(cheminTranscript);
  const res = [];
  for (const f of readdirSync(dossier)) {
    if (!/^agent-.+\.jsonl$/.test(f)) continue;
    const chemin = join(dossier, f);
    let st;
    try { st = statSync(chemin); } catch { continue; }
    if (maintenant - st.mtimeMs > 48 * 3600000) continue;
    const id = basename(f, ".jsonl").replace(/^agent-/, "");
    let meta = {};
    try { meta = JSON.parse(readFileSync(chemin.replace(/\.jsonl$/, ".meta.json"), "utf8")); } catch { /* méta absente : agent lu sans nom */ }
    const { premierTs, dernierTs } = derniereEntree(chemin);
    const lancement = premierTs ?? st.birthtimeMs ?? st.mtimeMs;
    const cheminAv = cheminAvancement(chemin);
    const av = lireAvancement(cheminAv);
    const vieTranscript = dernierTs ?? st.mtimeMs;
    const vie = Math.max(vieTranscript, av ? av.ts : 0);
    const notifie = p.notifiesFinis.get(id);
    const fini = meta.finished === true || notifie !== undefined;
    const finA = fini ? (notifie ?? vieTranscript) : null;
    const ageVieMin = Math.max(0, (maintenant - vie) / MINUTE);
    let etat;
    if (fini) etat = "fini";
    else if (av && av.commande && av.fin && av.fin > maintenant) etat = "commande longue";
    else if (ageVieMin < ACTIF_MIN) etat = "actif";
    else if (ageVieMin < ARRETE_MIN) etat = "silencieux";
    else etat = "présumé arrêté";
    const nom = [meta.description, meta.agentType].filter(Boolean).join(", ") || `agent ${id.slice(0, 8)}`;
    res.push({ id, nom, lancement, vie, fini, finA, avancement: cheminAv, etat, ageVieMin, courseMin: ((finA ?? maintenant) - lancement) / MINUTE,
      faits: av ? av.faits : null, restants: av ? av.restants : null, fin: av ? av.fin : null, aAvancement: Boolean(av) });
  }
  return res.sort((a, b) => a.lancement - b.lancement);
}

/** Dernier point qui a couvert l'agent : un point émis quand l'agent avait au moins 14 min de course. */
export function dernierPointCouvrant(agent, points) {
  let d = null;
  for (const pt of points) if (pt.ts >= agent.lancement + ENTREE_POINT_MIN * MINUTE && (!agent.finA || pt.ts <= agent.finA + 17 * MINUTE)) d = pt.ts;
  return d;
}

/** Échéance du prochain point pour un agent en course : 15 min après son lancement, puis après le dernier point qui l'a couvert. */
export function echeanceAgent(agent, points) {
  const d = dernierPointCouvrant(agent, points);
  return (d ?? agent.lancement) + SEUIL_POINT_MIN * MINUTE;
}

const hhmm = (t) => new Date(t).toTimeString().slice(0, 5);

// ŒIL CRITIQUE DU 16/12/2026 — UNE LIGNE SANS AVANCEMENT DÉCLARÉ NE PORTE PAS DEUX CHAMPS VIDES.
// LE FAIT : l'œil critique a relu les échanges du poste du 17/11 au 07/12/2026. Pour chaque agent sans fichier d'avancement, le point écrivait
// « faits : non déclaré par l'agent · restants : non déclaré par l'agent » : 280 occurrences dans une seule session (184, 172 dans deux autres),
// 126 champs dans 27 blocs, 79 points dans une session ; 2 relances « alors ? » du porteur suivent ces points. Ces lignes ne lui apprenaient rien.
// LA RÈGLE : un agent dont le point n'a ni faits ni restants à montrer (aucun fichier d'avancement, ou un fichier dont la dernière ligne ne déclare ni
// l'un ni l'autre) se réduit à son nom, son état et « sans avancement déclaré » ; l'âge et la borne de 90 min restent dits. Un agent qui déclare un
// champ garde les deux : l'autre reste « non déclaré par l'agent », car c'est une information (il a écrit l'un et omis l'autre).
// NON JUGÉ : que l'agent sans avancement soit vraiment sans avancement (le suivi ne lit que le fichier que sa consigne a nommé) ; la cadence des
// points : un point dont aucune ligne n'a changé n'est plus redemandé en entier, voir « A-6 » plus bas.
const sansAvancementDe = (a) => !a.aAvancement || ((a.faits ?? null) === null && (a.restants ?? null) === null);
const borneDepassee = (a) => a.etat !== "fini" && a.courseMin > BORNE_COURSE_MIN;
/** Ligne d'agent du point (contenu fixé par l'ÉTAPE 3.3 du prompt : nom, état et âge, faits, restants ; réduite au nom et à l'état sans avancement déclaré). */
export function ligneDe(a, maintenant = Date.now()) {
  const age = Math.round(a.ageVieMin);
  let etat;
  if (a.etat === "fini") etat = `fini (fin il y a ${Math.max(0, Math.round((maintenant - a.finA) / MINUTE))} min)`;
  else if (a.etat === "commande longue") etat = `commande longue (fin attendue ${hhmm(a.fin)}, preuve de vie il y a ${age} min)`;
  else etat = `${a.etat} (preuve de vie il y a ${age} min)`;
  const champs = sansAvancementDe(a)
    ? "sans avancement déclaré"
    : `faits : ${couper(a.faits ?? "non déclaré par l'agent")} · restants : ${couper(a.restants ?? "non déclaré par l'agent")}`;
  const borne = borneDepassee(a)
    ? ` · borne de ${BORNE_COURSE_MIN} min dépassée (${Math.round(a.courseMin)} min de course) : l'agent rend la main avec ses faits et ses restants, un agent neuf reprend (TF-3058)`
    : "";
  return `- ${a.nom} · ${etat} · ${champs}${borne}`;
}

// A-6 (16/12/2026, réponse « A6, A7, A8 » du porteur ; action « trancher la cadence du point de suivi inchangé ») — UN POINT IDENTIQUE AU PRÉCÉDENT NE SE REDEMANDE PAS EN ENTIER.
// LE FAIT : l'œil critique du 16/12/2026 a relevé le même point « Suivi agents » réécrit 31 fois dans une session et 79 fois dans une autre, sans fait nouveau ; 2 relances « alors ? » du porteur
// les suivent. La campagne du matin (6a26171f, e128a55e) a réduit les lignes sans avancement et laissé la cadence, parce que la veille ne se réarme que par ses réveils : un point non émis à
// l'échéance casserait la chaîne (`veiller`, hook-suivi-agents.mjs).
// LA RÈGLE : à l'échéance, si les lignes à montrer n'ont rien de neuf sur celles du dernier point demandé (mêmes agents, mêmes états, mêmes faits et restants, même fin de commande, même
// dépassement de la borne de 90 min ; l'âge de la preuve de vie, les minutes de course sous la borne et l'horodatage ne comptent pas), la session n'écrit qu'UNE ligne, « Suivi agents ·
// inchangé depuis HH:MM » (HH:MM : l'heure du dernier point entier). La veille sort toujours en code 2 à la même échéance : la chaîne tient. Dès qu'une ligne change (agent fini, présumé
// arrêté, commande longue qui démarre ou finit, borne franchie, faits ou restants neufs), le point entier est demandé comme avant. Un agent qui sort des lignes (fini déjà montré, présumé arrêté
// déjà signalé) n'est pas un fait neuf : seule une ligne NEUVE ou MODIFIÉE rend le point.
// LE RÉVEIL MUET N'EST PAS DONNÉ PAR LA PLATEFORME (lu, non mesuré sous harnais) : le champ `asyncRewake` est décrit par le harnais 2.1.348 comme « hook qui tourne en arrière-plan et réveille
// le modèle sur le code de sortie 2 » ; le hook Stop qui porte la veille ne se relance qu'à la fin d'un tour du modèle (`hook-suivi-agents.mjs`, en-tête) ; sorti en 0, il ne laisse aucune veille,
// et son délai est de 1 200 s (`.claude/settings.json`). Réarmer sans tour demanderait un processus détaché que le hook lancerait lui-même : rien ici ne prouve que le harnais l'épargne à la
// sortie du hook, ni que les gardes des tâches de fond (AGENT-CAMPAGNE.md, « bornée et sans fenêtre ») le suivraient. Forme livrée : le point d'une ligne, sur la même échéance.
// NON JUGÉ : que la session écrive vraiment la ligne demandée (elle reste un tour du modèle, de coût moindre) ; le point d'une session avec ligne « session principale » (`etat.session`, hook en tour),
// dont les tâches sont celles du modèle que le hook ne connaît pas : il n'est jamais réduit ; la mémoire du point précédent, gardée au fichier d'état et à son double, perdue elle redonne le point entier.
/** Empreinte de ce que la ligne d'un agent MONTRE (sans l'âge de la preuve de vie ni les minutes de course) : deux lignes d'empreinte égale se lisent à l'identique. */
export function empreinteLigne(a) {
  const champs = sansAvancementDe(a) ? "sans avancement" : `${couper(a.faits ?? "non déclaré par l'agent")}§${couper(a.restants ?? "non déclaré par l'agent")}`;
  return [a.id ?? a.nom, a.etat, a.etat === "commande longue" ? hhmm(a.fin) : "", champs, borneDepassee(a) ? "borne" : ""].join("|");
}
/** Les empreintes des lignes d'agent d'un point (hors ligne « session principale », jamais comparée). */
export function empreintesDuPoint(etat) { return etat.montres.map(empreinteLigne); }
/** Vrai si `courant` n'a aucune ligne neuve ou modifiée sur `precedent` (liste vide, ou mémoire absente : faux, le point entier est dû). */
export function estInchange(precedent, courant) {
  if (!Array.isArray(precedent) || !Array.isArray(courant) || !courant.length) return false;
  return courant.every((x) => precedent.includes(x));
}
/** Le point réduit : une ligne, l'heure étant celle du dernier point entier. */
export function ligneInchange(depuis) { return `Suivi agents · inchangé depuis ${hhmm(depuis)}`; }

/**
 * L'état de suivi d'une session à `maintenant` : agents en course, agents à montrer, échéance du prochain point.
 * `tourEnCours` ajoute la session elle-même quand son tour dépasse 15 min (hook PostToolUse).
 */
export function etatSuivi(cheminTranscript, maintenant = Date.now(), { tourEnCours = false, pointsDemandes = [] } = {}) {
  const parent = lireParent(cheminTranscript);
  // Les points que le hook a DEMANDÉS comptent pour la cadence, même absents du transcript : mesuré le 12/11/2026 dans une session
  // VS Code (harnais 2.1.322), des textes de l'assistant, dont 2 points de suivi, n'entrent pas au transcript (seul leur résumé de
  // pensée y figure). Sans ce relais, le hook redemanderait un point toutes les 3 minutes. L'oracle de relevé, lui, ne lit que le transcript.
  const demandes = pointsDemandes.map((t) => (typeof t === "number" ? t : Date.parse(t))).filter((t) => !Number.isNaN(t) && t <= maintenant);
  if (demandes.length) {
    parent.points = [...parent.points, ...demandes.map((ts) => ({ ts, texte: null, demande: true }))].sort((a, b) => a.ts - b.ts);
  }
  const agents = agentsDeSession(cheminTranscript, maintenant, parent);
  const dernierPoint = parent.points.length ? parent.points[parent.points.length - 1].ts : null;
  // TF-2733 (22/11/2026, constat du 14/11/2026) — UN AGENT PRÉSUMÉ ARRÊTÉ N'A QU'UN POINT. Une session `claude -p` a été relancée à 17:24 et 17:39 pour un explorateur présumé
  // arrêté depuis 25 puis 40 min, et ne s'est jamais terminée : chaque réveil rendait la main au modèle, qui écrivait un point, et la veille suivante attendait encore le point
  // suivant pour le même agent. Un agent présumé arrêté, couvert par un point émis APRÈS qu'il l'est devenu (sa dernière preuve de vie + 15 min), a eu son point : il sort des
  // agents en course (plus d'échéance) et des lignes montrées. S'il reprend vie, sa preuve de vie avance et il redevient suivi.
  const dejaSignale = (a) => a.etat === "présumé arrêté" && parent.points.some((pt) => pt.ts >= a.vie + ARRETE_MIN * MINUTE);
  const enCourse = agents.filter((a) => !a.fini && !dejaSignale(a));
  const echeances = enCourse.map((a) => echeanceAgent(a, parent.points));
  let session = null;
  if (tourEnCours && parent.debutTour) {
    const debut = parent.debutTour;
    const pointsTour = parent.points.filter((p) => p.ts >= debut + ENTREE_POINT_MIN * MINUTE);
    const d = pointsTour.length ? pointsTour[pointsTour.length - 1].ts : debut;
    session = { debut, echeance: d + SEUIL_POINT_MIN * MINUTE, courseMin: (maintenant - debut) / MINUTE };
    echeances.push(session.echeance);
  }
  const echeance = echeances.length ? Math.min(...echeances) : null;
  const montres = agents.filter((a) => {
    if (!a.fini) return (maintenant - a.lancement) >= ENTREE_POINT_MIN * MINUTE && !dejaSignale(a);
    // un agent fini figure UNE dernière fois, dans le premier point qui suit sa fin, s'il a couru au moins 14 min ; sans point
    // antérieur, seulement s'il a fini dans les 17 dernières minutes (relevé le 12/11/2026 : un agent fini 193 min plus tôt montré)
    const repere = Math.max(dernierPoint ?? 0, maintenant - 17 * MINUTE);
    return a.courseMin >= ENTREE_POINT_MIN && a.finA > repere;
  });
  return { agents, enCourse, montres, echeance, session, points: parent.points, dernierPoint };
}

/** Le texte du point de suivi, prêt à recopier. */
export function redigerPoint(etat, maintenant = Date.now()) {
  const lignes = ["Suivi agents"];
  if (etat.session && etat.session.courseMin >= ENTREE_POINT_MIN) {
    lignes.push(`- session principale · actif (tour en cours depuis ${Math.round(etat.session.courseMin)} min) · faits : <tes tâches faites dans ce tour> · restants : <tes tâches restantes>`);
  }
  for (const a of etat.montres) lignes.push(ligneDe(a, maintenant));
  return lignes.length > 1 ? lignes.join("\n") : null;
}

/** A-6 : consigne du point réduit (même marqueur que la consigne entière : la demande se date de même au transcript, TF-2958). */
export function consigneInchange(depuis) {
  return [
    `${MARQUEUR_DEMANDE} : un agent de cette session tourne depuis plus de 15 minutes, et rien n'a changé depuis le dernier point entier (mêmes agents, mêmes états, mêmes faits et restants).`,
    `Écris maintenant, seule sur son message, la ligne suivante telle quelle, sans rien ajouter, puis termine ton tour : la veille se réarme seule à la fin du tour.`,
    "",
    ligneInchange(depuis),
  ].join("\n");
}

/** Consigne qui accompagne le point dans le contexte de la session. */
export function consignePoint(point, { enTour = false } = {}) {
  return [
    `${MARQUEUR_DEMANDE} : un agent de cette session tourne depuis plus de 15 minutes${enTour ? ", ou ton propre tour dépasse 15 minutes" : ""}.`,
    `Écris ${enTour ? "maintenant, avant ton prochain appel d'outil," : "maintenant"} un message de texte qui reprend le point ci-dessous tel quel, première ligne exactement « Suivi agents ».`,
    enTour ? "Remplace les marques <…> de la ligne « session principale » par tes tâches réelles, puis reprends ton travail." : "N'ajoute rien d'autre, puis termine ton tour : la veille se réarme seule à la fin du tour.",
    "",
    point,
  ].join("\n");
}
