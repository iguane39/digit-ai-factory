#!/usr/bin/env node
/**
 * capture.mjs — LA CAPTURE À LA RÉCEPTION, ENREGISTRÉE, CONFRONTÉE ET DATÉE (ISTO 3.2, vague A ; décision D-321 (a) du 23/12/2026 ;
 * règle « Capturer avant de produire », section 1 de `references\INTENTION.md` ; projet validé
 * `output\03-etudes\Digit-AI - Proposition - ISTO 3.2 projet de referentiel - 20261223b.md`).
 *
 * LE GESTE. Le hook de réception (`oracles\hook-lexique.mjs`) garde chaque message humain d'un projet ISTO dans
 * `<dossier de l'utilisateur>\captures\messages\<session>.jsonl` et rappelle la capture avec un jeton `M-<8 caractères>-<rang>`. La
 * session écrit sa capture dans un fichier JSON de son dossier temporaire (modèle : `--gabarit`) et l'enregistre par `--poser`. La
 * commande lit le message gardé, jamais un texte que la session lui passe ; elle confronte chaque citation à ce message, date la
 * capture, juge son ORDRE et l'ajoute à `<dossier de l'utilisateur>\captures\captures\<session>.jsonl`, identifiant `C-<8>-<rang>`.
 *
 * LES CITATIONS. Une citation se cherche après normalisation (NFC, casse, espaces, apostrophes et guillemets typographiques), sur
 * des mots entiers ; une ellipse (« … », « ... », « […] ») la coupe en fragments, tous à retrouver dans un même message et dans
 * son ordre. Un fragment d'un seul mot de moins de 4 lettres, sans chiffre, est trop court pour prouver des mots. Une citation introuvable est nommée
 * en avertissement, et une pièce sans citation retrouvée est « deduite ». Les marques « relayee » et « proxy » se déclarent ; « citee »
 * et « deduite » se calculent. Aucune pièce citée : la capture s'annonce « entièrement déduite ». Avec `--suite`, une pièce absente
 * est héritée de la capture citée, et les citations se confrontent aussi aux messages de toute la chaîne.
 *
 * L'ORDRE. Le tour va de l'heure du message gardé au message gardé suivant de la même session. Ses écritures sont celles
 * d'`ecrituresDuTour` (`oracles\hook-restitution.mjs`, réutilisée et non réécrite), appliquée aux entrées de la transcription hors
 * sous-agents (`isSidechain`), du début du tour à l'heure de la capture. Aucune écriture : `a_l_heure`. Au moins une : `en_retard`,
 * la première nommée. Une trace incomplète rend `indetermine` avec son motif, jamais `a_l_heure` : transcription absente, illisible,
 * sans entrée du tour, ou fenêtre de lecture (les 16 derniers Mo) qui ne remonte pas avant le début du tour. L'écriture du fichier
 * passé à `--poser`, l'appel de cette commande et le lancement d'un agent de lecture seule de la flotte (relecteur, explorateur,
 * verificateur, analyste-echecs) ne comptent pas. Une seconde capture du même message est une révision (`revision_de`) : son ordre
 * est celui de la première.
 *
 * LE SEUIL. « 8 captures sur 10 précèdent la première écriture » se compte sur les tours de travail (tours d'une session interactive
 * qui ont écrit) : un tour de travail sans capture compte contre lui. Sous 10 tours de travail, il est « indéterminé ».
 *
 * VERSION 1.1.0 (ISTO 3.2, vague B, lot F-a, 24/12/2026). Deux enregistrements s'ajoutent, chacun dans son dossier : la ligne de
 * capture garde son format 1.0.1 (`v: 1`), et le hook de réception, qui relit la dernière ligne du fichier des captures pour
 * proposer `--suite`, n'y lit jamais un fil ni un jugement.
 *
 * LE JUGEMENT D'UN TOUR, ENREGISTRÉ À SON PREMIER JUGEMENT. Le fait : le 24/12/2026, `--releve` rendait 2 tours « non jugés » que
 * le relevé de la veille jugeait ; leur transcription avait dépassé la fenêtre de 16 Mo. Un tour jugé une fois le reste : `--poser`,
 * `--fil` (les tours de leur session), `--tours` et `--releve` (tous les tours) ajoutent son jugement à
 * `<dossier de l'utilisateur>\captures\jugements\<session>.jsonl` dès qu'il est lu, et le relisent quand la transcription ne le
 * couvre plus. Un jugement est lu, donc enregistré, quand le tour a écrit (une écriture ne s'efface pas), ou quand il est clos (un
 * message gardé le suit) sans avoir écrit ; un tour encore ouvert qui n'a pas écrit ne s'enregistre pas « non ». L'ordre
 * « indéterminé » d'une capture se rejuge sur la transcription qui porte désormais le tour, et l'ordre lu s'enregistre ; un ordre
 * lu ne se rejuge jamais. Un jugement lu ne se dégrade jamais : une lecture indéterminée ne le remplace pas. La fonction `releve`
 * appelée sans `enregistrer` (par `scripts\premier-coup-juste.mjs`) relit les jugements et n'écrit rien. Un jugement qui ne
 * s'écrit pas ne fait pas échouer la commande : une ligne le dit sur stderr.
 *
 * LE FIL (section 3 du projet validé). Il transpose la capture en lignes F1, F2… : la ou les pièces servies, la stratégie (l'effet
 * visé), la tactique (le choix, sa raison, l'alternative écartée), les opérations (les éléments à produire, nommés) et la partie
 * prenante quand il y en a plusieurs ; puis ses contraintes et ses non-objectifs, une liste vide valant « aucun ». Il s'enregistre
 * avec la capture (clé `fil` du fichier de `--poser`), ou après elle (`--fil`) quand la capture pose une question : il se rattache
 * alors à la capture d'origine (`--capture`). Une capture révisée (`revision_de`) porte le fil de la capture qu'elle révise. Tout
 * envoi qui suit le premier est une révision : une ligne au numéro existant est « revisee », une ligne neuve « ajout », datées de
 * leur envoi, et la ligne reprise reste. Son ordre se juge comme celui de la capture, sur le tour de `--message`, à l'heure de
 * l'envoi ; le fichier passé à `--fil` et l'appel de cette commande ne comptent pas. Le fil d'un tour se lit par `ordreDuFil`.
 *
 * LES AVERTISSEMENTS DU FIL, JAMAIS UN REFUS : l'usage, le critère de succès ou une question à rejouer qu'aucune ligne en vigueur
 * ne sert (une question est une citation de la pièce « questions », ou la pièce entière quand elle n'en porte pas ; une ligne qui
 * sert `questions` les sert toutes) ; une ligne qui ne dit pas sa tactique, ou ne nomme pas ses opérations ; un fil de plus d'une
 * page, soit plus de `BORNE_FIL_SIGNES` = 3 000 signes, espaces comprises, comptés sur les champs de texte des lignes en vigueur,
 * des contraintes et des non-objectifs (une page dactylographiée : 2 feuillets de 1 500 signes).
 *
 * LES FORMATS, lus par 4 lots (une ligne JSON par enregistrement, ajoutée, jamais réécrite) :
 *   captures\captures\<session>.jsonl : la capture, format 1.0.1 inchangé (voir `poserCapture`).
 *   captures\fils\<session>.jsonl, un envoi de fil : { v: 1, id: "F-<8>-<rang>", ts, type: "fil" | "revision", capture: <identifiant
 *     de la capture d'origine>, message: <jeton du tour de l'envoi>, session, projet, lignes: [{ n: "F1", marque: "initiale" | "revisee"
 *     | "ajout", pieces: ["usage" | "succes" | "forme" | "questions" | "questions:N"], strategie, tactique: { choix, raison, ecarte },
 *     operations: [..], partie_prenante }], contraintes: [..] | null, non_objectifs: [..] | null (null : inchangés par la révision),
 *     ordre: "a_l_heure" | "en_retard" | "indetermine", ordre_motif, premiere_ecriture: { quoi, ts } | null, signes, avertissements }.
 *   captures\jugements\<session>.jsonl, un jugement de tour : { v: 1, ts, jeton, session, source: "poser" | "fil" | "tours" | "releve",
 *     clos, a_ecrit: true | false | null, premiere_ecriture: { quoi, ts } | null, interactif: true | false | null, capture: <identifiant>
 *     | null, ordre: "a_l_heure" | "en_retard" | null, ordre_motif }. `a_ecrit` null : la ligne n'enregistre que l'ordre de la capture.
 *   Fonctions exportées : `tours` (champs neufs `jugement` : lu | enregistre | indetermine, et `fil`), `filDeLaCapture` (le fil
 *   assemblé : `lignes` toutes versions, `en_vigueur`, `contraintes`, `non_objectifs`, `revisions`, `ordre`, `signes`,
 *   `avertissements`, `evenements`), `ordreDuFil(dir, jeton)` (pour la règle de fin de tour : { jeton, capture, fil, type,
 *   fil_capture, ordre, ordre_motif, premiere_ecriture, fil_de_la_capture }), `lireJugements`, `controlesDuFil`.
 *
 * Usage :
 *   node scripts\capture.mjs --gabarit
 *   node scripts\capture.mjs --poser <fichier.json> --message <jeton> [--suite <identifiant>] [--json]
 *   node scripts\capture.mjs --fil <fichier.json> --message <jeton> [--capture <identifiant>] [--json]
 *   node scripts\capture.mjs --lire <identifiant> [--json]
 *   node scripts\capture.mjs --tours [--derniers N] [--json]
 *   node scripts\capture.mjs --releve [--depuis AAAA-MM] [--jusqua AAAA-MM] [--json]
 * `--poser --json` et `--lire --json` rendent la capture et sa clé `fil` (le fil assemblé, ou null) ; `--fil --json`, l'envoi enregistré.
 * Le dossier de l'utilisateur est `FORGE_UTILISATEUR_DIR`, sinon `~\.digit-ai` (`oracles\lib-marqueurs-session.mjs`).
 * Exit : 0 = capture ou fil enregistré, ou relevé rendu, avertissements compris · 1 = dossier de l'utilisateur illisible ou non
 *        inscriptible · 2 = usage (jeton inconnu ou absent, fichier illisible, pièce absente hors --suite, capture citée inconnue,
 *        fil sans ligne remplie à --fil, option inconnue).
 *
 * CE QUE LA COMMANDE NE VÉRIFIE PAS, dit plutôt que promis :
 *   · l'affichage de la capture au porteur : la commande rend les 5 lignes, elle ne sait pas si la session les a montrées ;
 *   · qu'une capture est la vraie : une citation retrouvée prouve des mots, pas que la pièce dit l'usage réel du demandeur ;
 *   · un programme lancé par une commande qui écrit lui-même (`node x.mjs`) : `ecrituresDuTour` ne le voit pas, le tour passe à l'heure ;
 *   · qu'une ligne du fil sert l'effet qu'elle dit, ni que ses opérations sont livrées : seul le test du lecteur le juge ; une
 *     pièce « questions » dont le texte commence par « aucune », « néant », « rien » ou « sans objet » ne porte aucune question ;
 *   · l'ordre d'un envoi de fil ne se rejuge pas : il est celui de son heure d'envoi ;
 *   · les messages gardés ont la sensibilité d'une transcription : ils restent dans le dossier de l'utilisateur du poste et ne se
 *     copient dans aucun dépôt ; le relevé (`--releve`) ne rend que des comptes, ni message ni projet.
 * Recette : scripts\capture.test.mjs (données fabriquées, dossier de l'utilisateur jetable).
 */
import { appendFileSync, closeSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { dossierUtilisateur } from "../oracles/lib-marqueurs-session.mjs";
import { decouperCommande } from "../oracles/lib-decoupe-commande.mjs";
import { ecrituresDuTour, analyserTranscript } from "../oracles/hook-restitution.mjs";
import { AGENTS_LECTURE_SEULE } from "../oracles/hook-flotte.mjs";

export const VERSION = "1.1.0";
/** La fenêtre de lecture d'une transcription, par sa fin : une transcription de ce poste pèse 15 Mo (mesure de la consigne du lot). */
export const FENETRE_OCTETS = 16 * 1024 * 1024;
export const PIECES = [["usage", "Usage"], ["succes", "Critère de succès"], ["forme", "Forme du livrable"], ["questions", "Questions à rejouer"]];
export const MARQUES_DECLARABLES = new Set(["relayee", "proxy"]);
/**
 * Le seuil fixé d'avance (projet ISTO 3.2, outillage) : « 8 captures sur 10 précèdent la première écriture ». Il se compte sur les
 * TOURS DE TRAVAIL, comme l'indicateur de la section 6 du projet (« captures enregistrées avant la première écriture ÷ tours de
 * travail ») : un tour de travail sans capture compte contre lui. Compté sur les seules captures, 10 captures à l'heure pour 20 tours
 * de travail auraient rendu « tenu ». Jugé dès 10 tours de travail ; en dessous, « indéterminé ».
 */
export const SEUIL = { regle: "8 captures sur 10 précèdent la première écriture", base: "tours de travail", sur: 10, tenu_a: 8, minimum: 10 };
const LIBELLE_MARQUE = { citee: "citée", deduite: "déduite", relayee: "relayée", proxy: "proxy" };
const ECRITURES = new Set(["Write", "Edit", "MultiEdit", "NotebookEdit"]);
const COMMANDES = new Set(["Bash", "PowerShell"]);

export const dossierMessages = (dir) => join(dir, "captures", "messages");
export const dossierCaptures = (dir) => join(dir, "captures", "captures");
export const dossierFils = (dir) => join(dir, "captures", "fils");
export const dossierJugements = (dir) => join(dir, "captures", "jugements");
/** Une page de fil : 3 000 signes, espaces comprises (une page dactylographiée, 2 feuillets de 1 500 signes). Au-delà, un avertissement. */
export const BORNE_FIL_SIGNES = 3000;
const ORDRES_LUS = new Set(["a_l_heure", "en_retard"]);

/** Une erreur qui porte son code de sortie : 1 pour le disque, 2 pour l'usage. */
class ErreurCapture extends Error { constructor(sortie, message) { super(message); this.sortie = sortie; } }
const usage = (m) => new ErreurCapture(2, m);
const disque = (m) => new ErreurCapture(1, m);

// ───────────────────────── le modèle du fichier de capture ─────────────────────────

/** Le modèle JSON du fichier de capture que la session remplit (une pièce : { texte, citations, marque? } ; le fil : `gabaritFil`). */
export function gabarit() {
  const p = () => ({ texte: "", citations: [] });
  return { pieces: { usage: p(), succes: p(), forme: p(), questions: p() }, accord: { attendu: false, motif: "" }, parties_prenantes: [], fil: gabaritFil() };
}

/** Le modèle du fil : une ligne par effet visé, puis les contraintes et les non-objectifs (une liste vide vaut « aucun »). */
export function gabaritFil() {
  return { lignes: [{ n: "F1", pieces: [], strategie: "", tactique: { choix: "", raison: "", ecarte: "" }, operations: [], partie_prenante: "" }], contraintes: [], non_objectifs: [] };
}

// ───────────────────────── les citations ─────────────────────────

const APOSTROPHES = /[\u2018\u2019\u201A\u201B\u02BC\u2032\u00B4\u0060]/g;
const GUILLEMETS = /[\u00AB\u00BB\u201C\u201D\u201E\u201F\u2039\u203A"]/g;
const ELLIPSE = /\s*(?:\[\s*(?:\u2026|\.{3})\s*\]|\(\s*(?:\u2026|\.{3})\s*\)|\u2026|\.{3,})\s*/u;

/**
 * Un texte comparable : NFC, sans casse, apostrophes droites, guillemets retirés, espaces réduits. L'espace typographique d'avant
 * une ponctuation (« pas 7 ? », « code », avant ») et celle d'après une parenthèse ouvrante se retirent : sinon la même phrase,
 * citée sans elle, serait introuvable.
 */
export function normaliserCitation(s) {
  return String(s ?? "").normalize("NFC").toLowerCase().replace(APOSTROPHES, "'").replace(GUILLEMETS, " ").replace(/\s+/g, " ")
    .replace(/ (?=[,.;:!?)\]}])/g, "").replace(/(?<=[([{]) /g, "").trim();
}

/** Les fragments d'une citation coupée par une ellipse, normalisés et non vides. */
export function fragmentsDe(citation) {
  return String(citation ?? "").split(ELLIPSE).map(normaliserCitation).filter(Boolean);
}

const BORD_GAUCHE = "(?<![\\p{L}\\p{N}])", BORD_DROIT = "(?![\\p{L}\\p{N}])";
const echapper = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Un fragment prouve des mots quand il en porte au moins 2, ou un mot entier de 4 caractères, ou un sélecteur chiffré (« A1 »,
 * « 321a »). Une lettre seule ou un mot de 2 lettres se retrouve dans n'importe quel message : il ne prouve rien.
 */
export function fragmentSubstantiel(fragment) {
  const mots = String(fragment ?? "").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return mots.length >= 2 || (mots.length === 1 && (mots[0].length >= 4 || /\p{N}/u.test(mots[0])));
}

/** Une citation trop courte pour prouver des mots : aucun fragment, ou un fragment qui n'est pas substantiel. */
export function citationTropCourte(citation) {
  const fragments = fragmentsDe(citation);
  return fragments.length === 0 || fragments.some((f) => !fragmentSubstantiel(f));
}

/**
 * Une citation est retrouvée quand tous ses fragments figurent dans un même texte, SUR DES MOTS ENTIERS et DANS L'ORDRE du texte.
 * `normes` : les textes déjà normalisés. Défaut relevé le 23/12/2026 par la revue de code d'une autre session et rejoué : la
 * recherche par sous-chaîne acceptait une lettre seule (« e »), un morceau de mot (« ptur ») et des fragments dans l'ordre inverse,
 * de sorte qu'une pièce déduite pouvait sortir « citée ».
 */
export function citationRetrouvee(citation, normes) {
  const fragments = fragmentsDe(citation);
  if (!fragments.length || fragments.some((f) => !fragmentSubstantiel(f))) return false;
  return normes.some((t) => {
    let position = 0;
    for (const f of fragments) {
      const re = new RegExp(BORD_GAUCHE + echapper(f) + BORD_DROIT, "gu");
      re.lastIndex = position;
      const m = re.exec(t);
      if (!m) return false;
      position = m.index + m[0].length;
    }
    return true;
  });
}

/** Résout une pièce (ou une partie prenante) : citations confrontées, marque calculée ou déclarée. Les avertissements s'ajoutent à `av`. */
function resoudrePiece(libelle, brute, normes, av, heritee_de = null) {
  const texte = String(brute.texte ?? "").trim();
  if (brute.citations !== undefined && !Array.isArray(brute.citations)) av.push(`${libelle} : « citations » doit être une liste, ignorée`);
  const citations = (Array.isArray(brute.citations) ? brute.citations : []).filter((c) => {
    if (typeof c === "string" && c.trim()) return true;
    av.push(`${libelle} : citation vide ou non textuelle ignorée`);
    return false;
  });
  const introuvables = citations.filter((c) => !citationRetrouvee(c, normes));
  for (const c of introuvables) av.push(citationTropCourte(c)
    ? `${libelle} : citation trop courte pour prouver des mots, « ${c} » (au moins 2 mots, un mot de 4 lettres ou un sélecteur chiffré)`
    : `${libelle} : citation introuvable dans le message gardé, « ${c} »`);
  let marque = null;
  const declaree = brute.marque;
  if (declaree !== undefined && declaree !== null && declaree !== "") {
    if (MARQUES_DECLARABLES.has(declaree)) marque = declaree;
    else av.push(`${libelle} : marque « ${declaree} » ignorée, seules relayee et proxy se déclarent (citee et deduite se calculent)`);
  }
  if (!marque) marque = citations.length > introuvables.length ? "citee" : "deduite";
  return { texte, citations, introuvables, marque, ...(heritee_de ? { heritee_de } : {}) };
}

/** La forme d'une pièce résolue reprise comme pièce brute (héritage) : la marque calculée se recalcule, une marque déclarée se garde. */
const commeBrute = (p) => ({ texte: p?.texte ?? "", citations: p?.citations ?? [], ...(MARQUES_DECLARABLES.has(p?.marque) ? { marque: p.marque } : {}) });

// ───────────────────────── la lecture des fichiers du dossier de l'utilisateur ─────────────────────────

const codeDe = (e) => String(e?.code || e?.message || e);

/** Les lignes JSON d'un fichier ; un fichier absent rend [], une ligne illisible est sautée, un dossier illisible lève (code 1). */
function lireLignes(fichier) {
  let texte;
  try { texte = readFileSync(fichier, "utf8"); } catch (e) {
    if (e?.code === "ENOENT") return [];
    throw disque(`dossier de l'utilisateur illisible : ${basename(fichier)} (${codeDe(e)})`);
  }
  const lignes = [];
  for (const l of texte.split("\n")) { if (!l.trim()) continue; try { const o = JSON.parse(l); if (o && typeof o === "object") lignes.push(o); } catch { /* ligne coupée ou illisible */ } }
  return lignes;
}

/** Les lignes écrites dans un fichier JSONL, comptées comme le hook les compte (un rang par ligne, lisible ou non). */
function lignesDejaPresentes(fichier) {
  let b;
  try { b = readFileSync(fichier); } catch (e) {
    if (e?.code === "ENOENT") return 0;
    throw disque(`dossier de l'utilisateur illisible : ${basename(fichier)} (${codeDe(e)})`);
  }
  let n = 0;
  for (let i = b.indexOf(10); i >= 0; i = b.indexOf(10, i + 1)) n++;
  return b.length && b[b.length - 1] !== 10 ? n + 1 : n;
}

/** Les fichiers `.jsonl` d'un dossier ; un dossier absent rend [], un dossier illisible lève (code 1). */
function listerJsonl(dossier) {
  try { return readdirSync(dossier).filter((f) => /\.jsonl$/i.test(f)).sort(); } catch (e) {
    if (e?.code === "ENOENT") return [];
    throw disque(`dossier de l'utilisateur illisible : ${basename(dossier)} (${codeDe(e)})`);
  }
}

/** Les messages gardés, par session, dans l'ordre de leur fichier (l'ordre de réception). */
export function messagesParSession(dir) {
  const res = new Map();
  for (const f of listerJsonl(dossierMessages(dir))) {
    const msgs = lireLignes(join(dossierMessages(dir), f)).filter((r) => typeof r.id === "string" && typeof r.ts === "string");
    if (msgs.length) res.set(msgs[0].session || f.replace(/\.jsonl$/i, ""), msgs);
  }
  return res;
}

/** Toutes les captures enregistrées, toutes sessions. */
export function lireToutesCaptures(dir) {
  return listerJsonl(dossierCaptures(dir)).flatMap((f) => lireLignes(join(dossierCaptures(dir), f))).filter((c) => typeof c.id === "string");
}

/** Le message qui porte ce jeton et le suivant de sa session : { record, suivant, avertissement } ou null. */
export function trouverMessage(dir, jeton) {
  const m = /^M-([A-Za-z0-9_-]{1,8})-(\d+)$/.exec(String(jeton || ""));
  if (!m) return null;
  const trouves = [];
  for (const f of listerJsonl(dossierMessages(dir)).filter((x) => x.startsWith(m[1]))) {
    const msgs = lireLignes(join(dossierMessages(dir), f));
    const i = msgs.findIndex((r) => r.id === jeton);
    if (i >= 0) trouves.push({ record: msgs[i], suivant: msgs.slice(i + 1).find((r) => typeof r.ts === "string") || null });
  }
  if (!trouves.length) return null;
  trouves.sort((x, y) => String(y.record.ts).localeCompare(String(x.record.ts)));
  return { ...trouves[0], avertissement: trouves.length > 1 ? `jeton porté par ${trouves.length} sessions : la plus récente est retenue (${trouves[0].record.session})` : null };
}

/** La capture de cet identifiant (la plus récente si deux sessions l'ont produit), ou null. */
export function trouverCapture(dir, id) {
  const cs = lireToutesCaptures(dir).filter((c) => c.id === id);
  return cs.length ? cs.sort((x, y) => String(y.ts).localeCompare(String(x.ts)))[0] : null;
}

/** La chaîne des captures liées par `suite`, de la capture citée à l'origine. */
function chaineDe(dir, depart) {
  const chaine = [], vus = new Set();
  for (let c = depart; c && !vus.has(c.id); c = c.suite ? trouverCapture(dir, c.suite) : null) { vus.add(c.id); chaine.push(c); }
  return chaine;
}

// ───────────────────────── la transcription et l'ordre ─────────────────────────

const tailleLisible = (o) => (o >= 1024 * 1024 ? `${Math.round((o / (1024 * 1024)) * 10) / 10} Mo` : `${o} octets`);

/**
 * La fin d'une transcription, sur une fenêtre bornée : { ok, entrees, coupe, fenetre, texte } ou { ok: false, motif }. Quand la
 * fenêtre coupe le fichier, sa première ligne (tronquée) est retirée et `coupe` le dit.
 */
export function lireFenetre(chemin, { fenetre = FENETRE_OCTETS } = {}) {
  if (!chemin) return { ok: false, motif: "transcription absente (aucun chemin gardé avec le message)" };
  let fd = null;
  try {
    const taille = statSync(chemin).size;
    const depart = Math.max(0, taille - fenetre);
    const buf = Buffer.alloc(taille - depart);
    fd = openSync(chemin, "r");
    let lu = 0;
    while (lu < buf.length) { const k = readSync(fd, buf, lu, buf.length - lu, depart + lu); if (!k) break; lu += k; }
    const lignes = buf.subarray(0, lu).toString("utf8").split("\n");
    if (depart > 0) lignes.shift();
    const entrees = [];
    for (const l of lignes) { if (!l.trim()) continue; try { const e = JSON.parse(l); if (e && typeof e === "object" && !Array.isArray(e)) entrees.push(e); } catch { /* ligne illisible */ } }
    if (!entrees.length) return { ok: false, motif: "transcription illisible (aucune entrée JSON lisible)" };
    return { ok: true, entrees, coupe: depart > 0, fenetre, texte: lignes.join("\n") };
  } catch (e) {
    if (e?.code === "ENOENT") return { ok: false, motif: "transcription absente" };
    return { ok: false, motif: `transcription illisible (${codeDe(e)})` };
  } finally { if (fd !== null) { try { closeSync(fd); } catch { /* déjà fermé */ } } }
}

const instant = (x) => (x instanceof Date ? x.getTime() : typeof x === "number" ? x : Date.parse(String(x ?? "")));
const heureDe = (e) => { const t = Date.parse(e?.timestamp ?? ""); return Number.isFinite(t) ? t : null; };
/**
 * L'entrée du message humain qui ouvre le tour précède l'heure du hook (0,65 s, une mesure rapportée par la consigne du lot) : dans
 * cette marge, elle prouve que la transcription porte le tour. Sans elle, une capture enregistrée en première action, dont l'appel
 * n'est peut-être pas encore écrit, serait toujours indéterminée. Elle ne compte jamais comme écriture : les écritures se lisent à
 * partir de l'heure du hook.
 */
export const MARGE_MESSAGE_MS = 30000;
const estMessageUtilisateur = (e) => e?.type === "user" && !e.isMeta && !(Array.isArray(e.message?.content) && e.message.content.some((b) => b?.type === "tool_result"));

/**
 * Les entrées du tour, hors sous-agents, dans l'ordre du fichier : de la première entrée datée à partir de `debut` à la dernière
 * datée avant `fin`. Une entrée sans heure entre les deux reste du tour. Rend { entrees } ou { motif } (trace incomplète) ; un tour
 * dont seul le message humain d'ouverture est écrit rend { entrees: [] }.
 */
export function segmentDuTour(lecture, { debut, fin = null }) {
  const tDebut = instant(debut), tFin = fin === null || fin === undefined ? Infinity : instant(fin);
  const entrees = lecture.entrees.filter((e) => !e.isSidechain);
  if (lecture.coupe) {
    const premiere = entrees.find((e) => heureDe(e) !== null);
    if (!premiere || heureDe(premiere) >= tDebut) return { motif: `fenêtre de lecture (${tailleLisible(lecture.fenetre ?? FENETRE_OCTETS)} de fin) qui ne remonte pas avant le début du tour` };
  }
  const i0 = entrees.findIndex((e) => heureDe(e) !== null && heureDe(e) >= tDebut);
  let i1 = -1;
  if (i0 >= 0) for (let i = entrees.length - 1; i >= i0; i--) { const t = heureDe(entrees[i]); if (t !== null && t < tFin) { i1 = i; break; } }
  if (i0 >= 0 && i1 >= i0) return { entrees: entrees.slice(i0, i1 + 1) };
  const ouverture = entrees.some((e) => estMessageUtilisateur(e) && heureDe(e) !== null && heureDe(e) < tDebut && heureDe(e) >= tDebut - MARGE_MESSAGE_MS);
  return ouverture ? { entrees: [] } : { motif: "aucune entrée du tour dans la transcription" };
}

const jetonsDe = (simple) => (String(simple).match(/"[^"]*"|'[^']*'|\S+/g) || []).map((j) => j.replace(/^["']|["']$/g, ""));
const nomDe = (j) => basename(String(j).replace(/\\/g, "/"));
/** Une commande simple qui lance `capture.mjs` par node (variables posées et opérateur `&` de PowerShell admis devant). */
export function estAppelCapture(simple) {
  const j = jetonsDe(simple);
  let i = 0;
  while (i < j.length && (/^[A-Za-z_]\w*=/.test(j[i]) || j[i] === "&")) i++;
  if (i >= j.length || !/^node(?:\.exe)?$/i.test(nomDe(j[i]))) return false;
  const script = j.slice(i + 1).find((x) => !x.startsWith("-"));
  return Boolean(script) && /^capture\.mjs$/i.test(nomDe(script));
}
const estChangementDeDossier = (s) => !String(s).trim() || /^\s*(?:cd|Set-Location|pushd)\s+\S/i.test(s);
/** Un chemin comparable : barres droites, lecteur de Git Bash (`/c/…`) rendu, sans casse. */
const cleChemin = (p) => {
  let s = String(p ?? "").trim().replace(/^["']|["']$/g, "").replace(/\\/g, "/");
  const g = /^\/([a-zA-Z])\//.exec(s);
  if (g) s = `${g[1]}:/${s.slice(3)}`;
  return s.replace(/\/+$/, "").toLowerCase();
};

/**
 * Le segment sans ce qui ne compte pas : l'appel de `capture.mjs` (une commande dont chaque commande simple est cet appel ou un
 * changement de dossier), l'écriture du fichier passé à `--poser` ou à `--fil` (nommé par `fichiersPoses`, ou lu dans les appels du segment), et
 * le lancement d'un agent de lecture seule de la flotte (`AGENTS_LECTURE_SEULE` du hook de lancement : relecteur, explorateur,
 * verificateur, analyste-echecs). `ecrituresDuTour` compte ce lancement, parce qu'elle juge le niveau d'un tour ; le projet validé
 * ne retient pour la capture que « le lancement d'un agent qui écrit ».
 */
export function elaguerCapture(segment, { fichiersPoses = [] } = {}) {
  const poses = new Set(fichiersPoses.filter(Boolean).map((p) => cleChemin(resolve(String(p)))));
  const blocsDe = (e) => (e?.type === "assistant" && Array.isArray(e.message?.content) ? e.message.content : []);
  for (const e of segment) for (const b of blocsDe(e)) {
    if (b?.type !== "tool_use" || !COMMANDES.has(b.name)) continue;
    for (const s of decouperCommande(String(b.input?.command ?? ""))) {
      if (!estAppelCapture(s)) continue;
      const j = jetonsDe(s);
      for (const option of ["--poser", "--fil"]) { const k = j.indexOf(option); if (k >= 0 && j[k + 1]) poses.add(cleChemin(j[k + 1])); }
    }
  }
  const pose = (p) => { const k = cleChemin(p); return Boolean(k) && [...poses].some((x) => x === k || k.endsWith(`/${x}`) || x.endsWith(`/${k}`)); };
  return segment.map((e) => {
    const blocs = blocsDe(e);
    if (!blocs.length) return e;
    const gardes = blocs.filter((b) => {
      if (b?.type !== "tool_use") return true;
      if (ECRITURES.has(b.name)) return !pose(b.input?.file_path || b.input?.notebook_path);
      if (b.name === "Agent" || b.name === "Task") return !AGENTS_LECTURE_SEULE.has(b.input?.subagent_type);
      if (COMMANDES.has(b.name)) {
        const simples = decouperCommande(String(b.input?.command ?? ""));
        return !(simples.some(estAppelCapture) && simples.every((s) => estAppelCapture(s) || estChangementDeDossier(s)));
      }
      return true;
    });
    return gardes.length === blocs.length ? e : { ...e, message: { ...e.message, content: gardes } };
  });
}

/**
 * Les écritures d'un segment par `ecrituresDuTour`, et la PREMIÈRE dans le temps : le plus court préfixe du segment qui écrit
 * (recherche par dichotomie, le relevé ne faisant que croître avec le segment). Rend { toutes, premiere: { quoi, ts } | null }.
 */
export function ecrituresDuSegment(segment, ecritures = ecrituresDuTour) {
  const toutes = ecritures(segment);
  if (!toutes.length) return { toutes, premiere: null };
  let bas = 0, haut = segment.length;
  while (haut - bas > 1) { const milieu = (bas + haut) >> 1; if (ecritures(segment.slice(0, milieu)).length) haut = milieu; else bas = milieu; }
  const p = ecritures(segment.slice(0, haut));
  return { toutes, premiere: { quoi: p[0] ?? toutes[0], ts: segment[haut - 1]?.timestamp ?? null } };
}

/** L'ordre d'une capture : { ordre: a_l_heure | en_retard | indetermine, ordre_motif, premiere_ecriture }. `fin` : l'heure de la capture, bornée au message suivant. */
export function ordreDeLaCapture({ lecture, debut, fin = null, fichiersPoses = [], ecritures = ecrituresDuTour }) {
  if (!lecture?.ok) return { ordre: "indetermine", ordre_motif: lecture?.motif || "transcription absente", premiere_ecriture: null };
  const seg = segmentDuTour(lecture, { debut, fin });
  if (seg.motif) return { ordre: "indetermine", ordre_motif: seg.motif, premiere_ecriture: null };
  const { premiere } = ecrituresDuSegment(elaguerCapture(seg.entrees, { fichiersPoses }), ecritures);
  if (!premiere) return { ordre: "a_l_heure", ordre_motif: "aucune écriture du tour avant la capture", premiere_ecriture: null };
  return { ordre: "en_retard", ordre_motif: `première écriture avant la capture : ${premiere.quoi}`, premiere_ecriture: premiere };
}

// ───────────────────────── le fil (1.1.0) ─────────────────────────

const texteDe = (x) => (typeof x === "string" ? x.trim() : "");
const listeDe = (x) => (Array.isArray(x) ? x : typeof x === "string" ? [x] : []).filter((e) => typeof e === "string" && e.trim()).map((e) => e.trim());
const sansAccents = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const PIECES_DU_FIL = new Map([["usage", "usage"], ["succes", "succes"], ["critere de succes", "succes"], ["forme", "forme"], ["forme du livrable", "forme"],
  ["questions", "questions"], ["question", "questions"], ["questions a rejouer", "questions"]]);
const MARQUES_DU_FIL = new Map([["initiale", "initiale"], ["revisee", "revisee"], ["ajout", "ajout"]]);
const NUMERO_DE_LIGNE = /^F(\d+)$/;
const parHeure = (x, y) => String(x.ts).localeCompare(String(y.ts)) || Number(/-(\d+)$/.exec(String(x.id))?.[1] ?? 0) - Number(/-(\d+)$/.exec(String(y.id))?.[1] ?? 0);

/** La pièce qu'une ligne du fil dit servir, sous sa clé (`usage`, `succes`, `forme`, `questions`, `questions:N`), ou null. */
export function pieceDuFil(brute) {
  const s = sansAccents(brute);
  const q = /^questions?(?: a rejouer)?\s*[:#]?\s*(\d+)$/.exec(s);
  if (q) return Number(q[1]) >= 1 ? `questions:${Number(q[1])}` : null;
  return PIECES_DU_FIL.get(s) || null;
}

/**
 * Les lignes d'un envoi de fil, normalisées et numérotées : { lignes, avertissements }. `existants` : les numéros du fil déjà
 * enregistré (vide au premier envoi). Une ligne sans numéro prend le suivant libre ; une ligne vide (celle du gabarit) est ignorée.
 * La marque se calcule : « initiale » au premier envoi, puis « revisee » pour un numéro existant et « ajout » pour un numéro neuf.
 */
export function lignesDuFil(brutes, existants = new Set()) {
  const av = [], lignes = [], lues = [];
  if (brutes !== undefined && brutes !== null && !Array.isArray(brutes)) return { lignes, avertissements: ["fil : « lignes » doit être une liste, ignorée"] };
  (brutes || []).forEach((b, i) => {
    if (!b || typeof b !== "object" || Array.isArray(b)) { av.push(`fil : ligne ${i + 1} mal formée, ignorée`); return; }
    const t = b.tactique;
    const tactique = typeof t === "string" ? { choix: t.trim(), raison: "", ecarte: "" }
      : t && typeof t === "object" && !Array.isArray(t) ? { choix: texteDe(t.choix), raison: texteDe(t.raison), ecarte: texteDe(t.ecarte) } : { choix: "", raison: "", ecarte: "" };
    const pieces = [], inconnues = [];
    for (const p of listeDe(b.pieces)) { const k = pieceDuFil(p); if (!k) inconnues.push(p); else if (!pieces.includes(k)) pieces.push(k); }
    const l = { n: texteDe(b.n).toUpperCase(), pieces, strategie: texteDe(b.strategie), tactique, operations: listeDe(b.operations), partie_prenante: texteDe(b.partie_prenante) };
    const vide = !pieces.length && !inconnues.length && !l.strategie && !tactique.choix && !tactique.raison && !tactique.ecarte && !l.operations.length && !l.partie_prenante;
    if (!vide) lues.push({ l, inconnues, marque: b.marque });
  });
  let max = 0;
  for (const n of [...existants, ...lues.map((x) => x.l.n)]) { const m = NUMERO_DE_LIGNE.exec(n); if (m) max = Math.max(max, Number(m[1])); }
  const vus = new Set();
  for (const { l, inconnues, marque } of lues) {
    if (!l.n) l.n = `F${++max}`;
    else if (!NUMERO_DE_LIGNE.test(l.n)) av.push(`ligne « ${l.n} » : numéro hors de la forme F1, F2…, gardé tel quel`);
    if (vus.has(l.n)) { av.push(`ligne ${l.n} en double dans le même envoi : la seconde est ignorée`); continue; }
    vus.add(l.n);
    for (const p of inconnues) av.push(`ligne ${l.n} : pièce « ${p} » inconnue, ignorée (usage, succes, forme, questions ou questions:N)`);
    const calculee = !existants.size ? "initiale" : existants.has(l.n) ? "revisee" : "ajout";
    const declaree = marque === undefined || marque === null || marque === "" ? null : MARQUES_DU_FIL.get(sansAccents(marque)) || String(marque);
    if (declaree && declaree !== calculee) av.push(`ligne ${l.n} : marque « ${marque} » déclarée, « ${calculee} » retenue (${calculee === "ajout" ? "numéro neuf" : calculee === "revisee" ? "numéro déjà au fil" : "premier envoi du fil"})`);
    lignes.push({ n: l.n, marque: calculee, pieces: l.pieces, strategie: l.strategie, tactique: l.tactique, operations: l.operations, partie_prenante: l.partie_prenante });
  }
  return { lignes, avertissements: av };
}

/** Tous les envois de fil enregistrés, toutes sessions. */
export function lireTousFils(dir) {
  return listerJsonl(dossierFils(dir)).flatMap((f) => lireLignes(join(dossierFils(dir), f))).filter((e) => typeof e.id === "string" && typeof e.capture === "string");
}

/** Les signes d'un fil : les champs de texte de ses lignes en vigueur, de ses contraintes et de ses non-objectifs, espaces comprises. */
export function signesDuFil({ en_vigueur = [], contraintes = [], non_objectifs = [] } = {}) {
  const champs = (l) => [l.n, ...(l.pieces || []), l.strategie, l.tactique?.choix, l.tactique?.raison, l.tactique?.ecarte, ...(l.operations || []), l.partie_prenante];
  return [...en_vigueur.flatMap(champs), ...(contraintes || []), ...(non_objectifs || [])].reduce((s, x) => s + String(x ?? "").length, 0);
}

/** Les questions à rejouer d'une capture : les citations de sa pièce « questions », sinon la pièce entière ; aucune quand elle le dit. */
export function questionsARejouer(capture) {
  const q = capture?.pieces?.questions;
  const citations = (Array.isArray(q?.citations) ? q.citations : []).filter((c) => typeof c === "string" && c.trim()).map((c) => c.trim());
  if (citations.length) return citations;
  const texte = String(q?.texte ?? "").trim();
  return !texte || /^(?:aucune?|neant|rien|sans objet)\b/.test(sansAccents(texte)) ? [] : [texte];
}

const milliers = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
/**
 * Les avertissements du fil en vigueur, jamais un refus : une pièce (usage, critère de succès, chaque question à rejouer) qu'aucune
 * ligne ne sert, une ligne sans tactique ou sans opérations, un fil de plus de `BORNE_FIL_SIGNES` signes.
 */
export function controlesDuFil(fil, capture) {
  const av = [];
  const enVigueur = fil?.en_vigueur || [];
  const sert = (k) => enVigueur.some((l) => (l.pieces || []).includes(k));
  if (!sert("usage")) av.push("l'usage n'est servi par aucune ligne du fil");
  if (!sert("succes")) av.push("le critère de succès n'est servi par aucune ligne du fil");
  questionsARejouer(capture).forEach((q, i) => { if (!sert("questions") && !sert(`questions:${i + 1}`)) av.push(`la question à rejouer n° ${i + 1} (« ${q} ») n'est servie par aucune ligne du fil`); });
  for (const l of enVigueur) {
    if (!l.tactique?.choix) av.push(`ligne ${l.n} : la tactique (le choix retenu) n'est pas dite`);
    if (!(l.operations || []).length) av.push(`ligne ${l.n} : les opérations (les éléments à produire) ne sont pas nommées`);
  }
  const signes = signesDuFil(fil);
  if (signes > BORNE_FIL_SIGNES) av.push(`fil de plus d'une page : ${milliers(signes)} signes pour une borne de ${milliers(BORNE_FIL_SIGNES)} (une page dactylographiée) ; découpe le travail en lots, chacun avec son fil d'une page`);
  return av;
}

/**
 * Le fil assemblé de ses envois : `lignes` (toutes les versions, chaque ligne suivie de ses révisions, datées), `en_vigueur` (la
 * dernière version de chaque numéro), les contraintes et non-objectifs en vigueur, l'ordre de son premier envoi, et les
 * avertissements recalculés sur `capture` (la dernière version de ses pièces). Null sans envoi.
 */
export function assemblerFil(evenements, capture = null) {
  const evs = (evenements || []).slice().sort(parHeure);
  if (!evs.length) return null;
  const versions = new Map();
  let contraintes = [], non_objectifs = [];
  for (const e of evs) {
    for (const l of e.lignes || []) { if (!versions.has(l.n)) versions.set(l.n, []); versions.get(l.n).push({ ...l, ts: e.ts, envoi: e.id }); }
    if (Array.isArray(e.contraintes)) contraintes = e.contraintes;
    if (Array.isArray(e.non_objectifs)) non_objectifs = e.non_objectifs;
  }
  const p = evs[0];
  const fil = { capture: p.capture, id: p.id, ts: p.ts, message: p.message, ordre: p.ordre ?? null, ordre_motif: p.ordre_motif ?? null, premiere_ecriture: p.premiere_ecriture ?? null,
    revisions: evs.length - 1, lignes: [...versions.values()].flat(), en_vigueur: [...versions.values()].map((v) => v[v.length - 1]), contraintes, non_objectifs };
  return { ...fil, signes: signesDuFil(fil), avertissements: controlesDuFil(fil, capture), evenements: evs };
}

/** Le fil d'une capture (celui de la capture qu'elle révise, pour une révision), assemblé, ou null. */
export function filDeLaCapture(dir, id) {
  const captures = lireToutesCaptures(dir);
  const c = captures.filter((x) => x.id === id).sort((x, y) => String(y.ts).localeCompare(String(x.ts)))[0] || null;
  const origine = c?.revision_de || id;
  const evs = lireTousFils(dir).filter((e) => e.capture === origine);
  if (!evs.length) return null;
  const versions = captures.filter((x) => x.id === origine || x.revision_de === origine).sort((x, y) => String(x.ts).localeCompare(String(y.ts)));
  return assemblerFil(evs, versions[versions.length - 1] || c);
}

/**
 * L'ordre de l'enregistrement du fil dans le tour de ce jeton, pour la règle de fin de tour : { jeton, capture (celle du tour, ou
 * null), fil (le premier envoi fait dans ce tour, ou null), type (fil | revision), fil_capture (la capture d'origine de cet envoi),
 * ordre (a_l_heure | en_retard | indetermine, null sans envoi dans ce tour), ordre_motif, premiere_ecriture, fil_de_la_capture (le
 * premier envoi du fil de la capture du tour, fait dans ce tour ou un autre, ou null) }.
 */
export function ordreDuFil(dir, jeton) {
  const fils = lireTousFils(dir).sort(parHeure);
  const cs = lireToutesCaptures(dir).filter((c) => c.message === jeton).sort((x, y) => String(x.ts).localeCompare(String(y.ts)));
  const capture = cs.find((c) => !c.revision_de) || cs[0] || null;
  const origine = capture ? capture.revision_de || capture.id : null;
  const e = fils.find((x) => x.message === jeton) || null;
  return { jeton, capture: capture ? capture.id : null, fil: e ? e.id : null, type: e ? e.type ?? null : null, fil_capture: e ? e.capture : null,
    ordre: e ? e.ordre ?? null : null, ordre_motif: e ? e.ordre_motif ?? null : null, premiere_ecriture: e ? e.premiere_ecriture ?? null : null,
    fil_de_la_capture: origine ? fils.find((x) => x.capture === origine)?.id ?? null : null };
}

/** Écrit un envoi de fil (le premier, ou une révision) au fichier de la session du message, et le rend. */
function envoiDeFil({ dir, msg, jeton, origine, prep, brut, premier, ordre, maintenant, capturePieces, evenementsAvant }) {
  const session = String(msg.session || "");
  const fichier = join(dossierFils(dir), `${session}.jsonl`);
  const id = `F-${session.slice(0, 8)}-${lignesDejaPresentes(fichier) + 1}`;
  const liste = (x) => (x === undefined ? (premier ? [] : null) : listeDe(x));
  const evenement = { v: 1, id, ts: maintenant.toISOString(), type: premier ? "fil" : "revision", capture: origine, message: jeton, session, projet: String(msg.projet ?? ""),
    lignes: prep.lignes, contraintes: liste(brut.contraintes), non_objectifs: liste(brut.non_objectifs), ordre: ordre.ordre, ordre_motif: ordre.ordre_motif,
    premiere_ecriture: ordre.premiere_ecriture ?? null, signes: 0, avertissements: [] };
  const assemble = assemblerFil([...evenementsAvant, evenement], capturePieces);
  evenement.signes = assemble.signes;
  evenement.avertissements = [...prep.avertissements, ...assemble.avertissements];
  try {
    mkdirSync(dossierFils(dir), { recursive: true });
    appendFileSync(fichier, JSON.stringify(evenement) + "\n", "utf8");
  } catch (e) { throw disque(`dossier de l'utilisateur non inscriptible : le fil ne s'écrit pas (${codeDe(e)})`); }
  return evenement;
}

// ───────────────────────── le jugement des tours, enregistré (1.1.0) ─────────────────────────

/** Les jugements de tour enregistrés, par jeton, dans l'ordre de leurs fichiers. */
export function lireJugements(dir) {
  const parJeton = new Map();
  for (const f of listerJsonl(dossierJugements(dir))) for (const j of lireLignes(join(dossierJugements(dir), f))) {
    if (typeof j.jeton !== "string") continue;
    if (!parJeton.has(j.jeton)) parJeton.set(j.jeton, []);
    parJeton.get(j.jeton).push(j);
  }
  return parJeton;
}

/** Un jugement d'écriture lu : le tour a écrit (une écriture ne s'efface pas), ou il est clos sans avoir écrit. */
const ecritureLue = (j) => j?.a_ecrit === true || (j?.a_ecrit === false && j?.clos === true);

/**
 * Le jugement d'un tour : la lecture du jour, sinon un jugement enregistré. Un jugement lu l'emporte sur un indéterminé et ne se
 * dégrade jamais. `lecture` : { a_ecrit, premiere_ecriture, motif, interactif }. `jugement` dit d'où il vient : lu, enregistre, indetermine.
 */
export function fusionnerJugement(lecture, enregistres = []) {
  const ecrit = enregistres.find((j) => j.a_ecrit === true), sansEcrire = enregistres.find((j) => j.a_ecrit === false && j.clos === true);
  const interactif = typeof lecture.interactif === "boolean" ? lecture.interactif : enregistres.find((j) => typeof j.interactif === "boolean")?.interactif ?? null;
  if (lecture.a_ecrit === true) return { a_ecrit: true, premiere_ecriture: lecture.premiere_ecriture ?? null, motif: null, interactif, jugement: "lu" };
  if (ecrit) return { a_ecrit: true, premiere_ecriture: ecrit.premiere_ecriture ?? null, motif: null, interactif, jugement: "enregistre" };
  if (lecture.a_ecrit === false) return { a_ecrit: false, premiere_ecriture: null, motif: null, interactif, jugement: "lu" };
  if (sansEcrire) return { a_ecrit: false, premiere_ecriture: null, motif: null, interactif, jugement: "enregistre" };
  return { a_ecrit: null, premiere_ecriture: null, motif: lecture.motif ?? null, interactif, jugement: "indetermine" };
}

/** L'ordre de la capture d'un tour : celui de la capture s'il est lu, sinon un ordre lu enregistré, sinon l'ordre rejugé du jour. */
function ordreFusionne(premiere, enregistres, rejuge) {
  if (!premiere) return { ordre: null, ordre_motif: null, source: null };
  if (ORDRES_LUS.has(premiere.ordre)) return { ordre: premiere.ordre, ordre_motif: premiere.ordre_motif ?? null, source: "capture" };
  const e = enregistres.find((j) => j.capture === premiere.id && ORDRES_LUS.has(j.ordre));
  if (e) return { ordre: e.ordre, ordre_motif: e.ordre_motif ?? null, source: "enregistre" };
  if (rejuge && ORDRES_LUS.has(rejuge.ordre)) return { ordre: rejuge.ordre, ordre_motif: `rejugé sur la transcription : ${rejuge.ordre_motif}`, source: "lu" };
  return { ordre: premiere.ordre ?? null, ordre_motif: premiere.ordre_motif ?? null, source: null };
}

/** Ce que les jugements lisent une fois par appel : les captures par message, les envois de fil par capture, les jugements par jeton. */
function contexteDeJugement(dir) {
  const parMessage = new Map(), fils = new Map();
  for (const c of lireToutesCaptures(dir)) { if (!parMessage.has(c.message)) parMessage.set(c.message, []); parMessage.get(c.message).push(c); }
  for (const e of lireTousFils(dir).sort(parHeure)) { if (!fils.has(e.capture)) fils.set(e.capture, []); fils.get(e.capture).push(e); }
  return { parMessage, fils, jugements: lireJugements(dir) };
}

/**
 * Les tours d'une session, jugés : la lecture du jour fusionnée aux jugements enregistrés. Avec `enregistrer`, un jugement lu et
 * neuf s'ajoute au fichier de la session (`source` dit l'appel). `borne` ferme le tour encore ouvert à l'heure de l'appel (--poser,
 * --fil) ; sans elle, il se lit jusqu'à la fin de la transcription (--tours, --releve). `erreurs` reçoit les jugements non écrits.
 */
function jugerSession(dir, session, msgs, { parMessage, fils, jugements, lire, ecritures, enregistrer = false, maintenant = new Date(), source = "tours", borne = null, fichiersPoses = [], erreurs = [] }) {
  const interactivites = new Map();
  const interactif = (t) => {
    if (!interactivites.has(t)) {
      const l = lire(t);
      let v = null;
      if (l.ok) { try { const r = analyserTranscript(l.texte); v = r.dernierHumain || r.depuis ? !r.nonInteractif : null; } catch { v = null; } }
      interactivites.set(t, v);
    }
    return interactivites.get(t);
  };
  return msgs.map((m, i) => {
    const suivant = msgs.slice(i + 1).find((x) => typeof x.ts === "string") || null;
    const cs = (parMessage.get(m.id) || []).slice().sort((x, y) => String(x.ts).localeCompare(String(y.ts)));
    const premiere = cs.find((c) => !c.revision_de) || cs[0] || null;
    if (!jugements.has(m.id)) jugements.set(m.id, []);
    const enregistres = jugements.get(m.id);
    const lecture = { a_ecrit: null, premiere_ecriture: null, motif: null, interactif: m.transcript ? interactif(m.transcript) : null, clos: Boolean(suivant) };
    let rejuge = null;
    const l = lire(m.transcript || "");
    if (!l.ok) lecture.motif = l.motif;
    else {
      const seg = segmentDuTour(l, { debut: m.ts, fin: suivant ? suivant.ts : borne });
      if (seg.motif) lecture.motif = seg.motif;
      else { const r = ecrituresDuSegment(elaguerCapture(seg.entrees, { fichiersPoses }), ecritures); lecture.a_ecrit = Boolean(r.premiere); lecture.premiere_ecriture = r.premiere; }
      if (premiere && !ORDRES_LUS.has(premiere.ordre) && !enregistres.some((j) => j.capture === premiere.id && ORDRES_LUS.has(j.ordre))) {
        const finCapture = Math.min(instant(premiere.ts), suivant ? instant(suivant.ts) : Infinity);
        if (Number.isFinite(finCapture)) rejuge = ordreDeLaCapture({ lecture: l, debut: m.ts, fin: finCapture, fichiersPoses, ecritures });
      }
    }
    const j = fusionnerJugement(lecture, enregistres);
    const ordre = ordreFusionne(premiere, enregistres, rejuge);
    if (enregistrer && ((ecritureLue(lecture) && !enregistres.some(ecritureLue)) || ordre.source === "lu")) {
      const finale = ecritureLue(lecture) ? lecture : enregistres.find(ecritureLue) || null;
      const lu = ORDRES_LUS.has(ordre.ordre);
      const ligne = { v: 1, ts: maintenant.toISOString(), jeton: m.id, session: m.session || session, source, clos: Boolean(suivant),
        a_ecrit: finale ? finale.a_ecrit : null, premiere_ecriture: finale ? finale.premiere_ecriture ?? null : null, interactif: j.interactif,
        capture: premiere ? premiere.id : null, ordre: lu ? ordre.ordre : null, ordre_motif: lu ? ordre.ordre_motif : null };
      try {
        mkdirSync(dossierJugements(dir), { recursive: true });
        appendFileSync(join(dossierJugements(dir), `${ligne.session}.jsonl`), JSON.stringify(ligne) + "\n", "utf8");
        enregistres.push(ligne);
      } catch (e) { erreurs.push(`jugement de ${m.id} non enregistré (${codeDe(e)})`); }
    }
    const origine = premiere ? premiere.revision_de || premiere.id : null;
    return { jeton: m.id, ts: m.ts, session: m.session || session, projet: String(m.projet ?? ""), a_ecrit: j.a_ecrit, premiere_ecriture: j.premiere_ecriture, motif: j.motif,
      capture: premiere ? premiere.id : null, revisions: cs.length - (premiere ? 1 : 0), ordre: ordre.ordre, entierement_deduite: premiere ? Boolean(premiere.entierement_deduite) : null,
      interactif: j.interactif, jugement: j.jugement, fil: origine ? fils.get(origine)?.[0]?.id ?? null : null };
  });
}

/** Juge et enregistre les tours de la session d'un message (appels --poser et --fil), sur la lecture déjà faite ; ne lève jamais. */
function jugerSessionDuMessage(dir, msg, { lecture = null, fenetre, ecritures, maintenant, source, fichiersPoses }) {
  const erreurs = [];
  try {
    const session = String(msg.session || "");
    const msgs = lireLignes(join(dossierMessages(dir), `${session}.jsonl`)).filter((r) => typeof r.id === "string" && typeof r.ts === "string");
    const lectures = new Map(lecture && msg.transcript ? [[msg.transcript, lecture]] : []);
    const lire = (t) => { if (!lectures.has(t)) lectures.set(t, lireFenetre(t, { fenetre })); return lectures.get(t); };
    jugerSession(dir, session, msgs, { ...contexteDeJugement(dir), lire, ecritures, enregistrer: true, maintenant, source, borne: maintenant, fichiersPoses, erreurs });
  } catch (e) { erreurs.push(`jugements de la session non enregistrés (${codeDe(e)})`); }
  return erreurs;
}

// ───────────────────────── --poser ─────────────────────────

/**
 * Enregistre une capture, et son fil quand le fichier en porte un (clé « fil »). Rend { code: 0, capture, fil (l'envoi enregistré,
 * ou null), erreurs (jugements non écrits) } ou { code: 1 | 2, erreur }. `maintenant`, `fenetre` et `ecritures` ne s'injectent qu'en
 * recette. L'appel juge aussi les tours de la session du message et enregistre les jugements lus (1.1.0).
 */
export function poserCapture({ dir = dossierUtilisateur(), fichier, jeton, suite = null, maintenant = new Date(), fenetre = FENETRE_OCTETS, ecritures = ecrituresDuTour } = {}) {
  try {
    if (!fichier) throw usage("--poser attend le fichier JSON de la capture (modèle : --gabarit)");
    if (!jeton) throw usage("jeton absent : --message <jeton>, celui que le rappel du hook de réception a donné");
    let obj;
    try { obj = JSON.parse(readFileSync(fichier, "utf8").replace(/^\uFEFF/, "")); } catch (e) { throw usage(`fichier de capture illisible : ${fichier} (${e instanceof SyntaxError ? "JSON invalide" : codeDe(e)})`); }
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) throw usage("fichier de capture illisible : un objet JSON est attendu (modèle : --gabarit)");
    const trouve = trouverMessage(dir, jeton);
    if (!trouve) throw usage(`jeton inconnu : ${jeton} (aucun message gardé ne le porte)`);
    const msg = trouve.record;
    const av = trouve.avertissement ? [trouve.avertissement] : [];
    const cite = suite ? trouverCapture(dir, suite) : null;
    if (suite && !cite) throw usage(`capture citée inconnue : ${suite} (--suite)`);
    if ("demande" in obj) av.push("champ « demande » ignoré : la demande enregistrée est le message gardé par le hook, mot pour mot");
    const chaine = cite ? chaineDe(dir, cite) : [];
    const normes = [msg.message, ...chaine.map((c) => c.demande)].filter((t) => typeof t === "string").map(normaliserCitation);

    if (obj.pieces !== undefined && (obj.pieces === null || typeof obj.pieces !== "object" || Array.isArray(obj.pieces))) throw usage("« pieces » doit être un objet (modèle : --gabarit)");
    const pieces = {};
    for (const [k, libelle] of PIECES) {
      const b = obj.pieces?.[k];
      if (b !== undefined && b !== null && (typeof b !== "object" || Array.isArray(b))) throw usage(`pièce « ${k} » mal formée : attendu { texte, citations }`);
      const absente = b === undefined || b === null || !String(b.texte ?? "").trim();
      if (!absente) { pieces[k] = resoudrePiece(libelle, b, normes, av); continue; }
      if (!cite) throw usage(`pièce absente : ${k} (${libelle}) ; hors --suite, les 4 pièces sont dues`);
      pieces[k] = resoudrePiece(libelle, commeBrute(cite.pieces?.[k]), normes, av, cite.id);
    }
    let parties;
    if (obj.parties_prenantes === undefined) parties = cite ? (cite.parties_prenantes || []).map((p) => ({ ...p })) : [];
    else if (!Array.isArray(obj.parties_prenantes)) throw usage("« parties_prenantes » doit être une liste");
    else parties = obj.parties_prenantes.flatMap((p, i) => {
      if (!p || typeof p !== "object" || Array.isArray(p)) { av.push(`partie prenante ${i + 1} mal formée, ignorée`); return []; }
      const qui = String(p.qui ?? "").trim() || `partie prenante ${i + 1}`;
      return [{ qui, ...resoudrePiece(`Partie prenante « ${qui} »`, p, normes, av) }];
    });
    let accord;
    if (obj.accord === undefined || obj.accord === null) {
      if (cite?.accord) accord = { ...cite.accord };
      else { accord = { attendu: null, motif: "" }; av.push("accord non dit : la cinquième ligne dit « non dit »"); }
    } else {
      if (typeof obj.accord !== "object" || Array.isArray(obj.accord)) throw usage("« accord » mal formé : attendu { attendu, motif }");
      const attendu = typeof obj.accord.attendu === "boolean" ? obj.accord.attendu : null;
      if (attendu === null) av.push("accord : « attendu » doit valoir true ou false");
      accord = { attendu, motif: String(obj.accord.motif ?? "").trim() };
    }
    const entierement = !PIECES.some(([k]) => pieces[k].marque === "citee");
    if (entierement) av.push("capture entièrement déduite : aucune pièce n'est citée dans les mots du demandeur");

    const session = String(msg.session || "");
    const fichierSession = join(dossierCaptures(dir), `${session}.jsonl`);
    const precedentes = lireLignes(fichierSession).filter((c) => c.message === jeton);
    const premiere = precedentes.find((c) => !c.revision_de) || precedentes[0] || null;
    const id = `C-${session.slice(0, 8)}-${lignesDejaPresentes(fichierSession) + 1}`;
    // 1.1.0 : le fil posé avec la capture (clé « fil »), préparé avant l'écriture pour que la capture dise un fil laissé vide.
    // Il se rattache à la capture d'origine du message : la première, quand celle-ci en est une révision.
    const origine = premiere ? premiere.id : id;
    let filBrut = null, prep = null, filsAvant = [];
    if (obj.fil !== undefined && obj.fil !== null) {
      if (typeof obj.fil !== "object" || Array.isArray(obj.fil)) av.push("« fil » mal formé (attendu { lignes, contraintes, non_objectifs }) : ignoré");
      else filBrut = obj.fil;
    }
    if (filBrut) {
      filsAvant = lireTousFils(dir).filter((e) => e.capture === origine);
      prep = lignesDuFil(filBrut.lignes, new Set(assemblerFil(filsAvant)?.en_vigueur.map((l) => l.n) || []));
      if (!prep.lignes.length && (!filsAvant.length || (filBrut.contraintes === undefined && filBrut.non_objectifs === undefined))) {
        av.push("fil sans ligne remplie : il ne s'enregistre pas (modèle : la clé « fil » de --gabarit)");
        prep = null;
      }
    }
    let lecture = null;
    const lireUneFois = () => (lecture ??= lireFenetre(msg.transcript, { fenetre }));
    const borne = trouve.suivant ? Math.min(maintenant.getTime(), instant(trouve.suivant.ts)) : maintenant.getTime();
    let ordre;
    if (premiere) {
      ordre = { ordre: premiere.ordre, ordre_motif: `révision de ${premiere.id} : l'ordre se juge sur la première capture (${premiere.ordre_motif || premiere.ordre})`, premiere_ecriture: premiere.premiere_ecriture ?? null };
    } else {
      ordre = ordreDeLaCapture({ lecture: lireUneFois(), debut: msg.ts, fin: borne, fichiersPoses: [fichier], ecritures });
    }
    const capture = { v: 1, id, ts: maintenant.toISOString(), message: jeton, session, projet: String(msg.projet ?? ""), suite: cite ? cite.id : null,
      revision_de: premiere ? premiere.id : null, demande: msg.message, pieces, parties_prenantes: parties, accord, entierement_deduite: entierement,
      ordre: ordre.ordre, ordre_motif: ordre.ordre_motif, premiere_ecriture: ordre.premiere_ecriture, avertissements: av };
    try {
      mkdirSync(dossierCaptures(dir), { recursive: true });
      appendFileSync(fichierSession, JSON.stringify(capture) + "\n", "utf8");
    } catch (e) { throw disque(`dossier de l'utilisateur non inscriptible : la capture ne s'écrit pas (${codeDe(e)})`); }
    let fil = null;
    if (prep) {
      // Posé avec une première capture, le fil a son ordre (même appel, même heure) ; avec une révision, il se juge à son heure.
      const ordreFil = premiere ? ordreDeLaCapture({ lecture: lireUneFois(), debut: msg.ts, fin: borne, fichiersPoses: [fichier], ecritures }) : ordre;
      fil = envoiDeFil({ dir, msg, jeton, origine, prep, brut: filBrut, premier: !filsAvant.length, ordre: ordreFil, maintenant, capturePieces: capture, evenementsAvant: filsAvant });
    }
    const erreurs = jugerSessionDuMessage(dir, msg, { lecture: lireUneFois(), fenetre, ecritures, maintenant, source: "poser", fichiersPoses: [fichier] });
    return { code: 0, capture, fil, erreurs };
  } catch (e) {
    if (e instanceof ErreurCapture) return { code: e.sortie, erreur: e.message };
    throw e;
  }
}

// ───────────────────────── --fil ─────────────────────────

/**
 * Enregistre le fil d'une capture après elle, ou sa révision (1.1.0). `capture` : la capture d'origine (par défaut, celle du message
 * `jeton`) ; `jeton` : le message gardé du tour où le fil s'enregistre, sur lequel son ordre se juge. Le fichier porte le fil seul,
 * ou sous la clé « fil ». Rend { code: 0, fil (l'envoi enregistré), erreurs } ou { code: 1 | 2, erreur }.
 */
export function poserFil({ dir = dossierUtilisateur(), fichier, jeton, capture = null, maintenant = new Date(), fenetre = FENETRE_OCTETS, ecritures = ecrituresDuTour } = {}) {
  try {
    if (!fichier) throw usage("--fil attend le fichier JSON du fil (modèle : la clé « fil » de --gabarit)");
    if (!jeton) throw usage("jeton absent : --message <jeton>, celui du tour où le fil s'enregistre");
    let obj;
    try { obj = JSON.parse(readFileSync(fichier, "utf8").replace(/^\uFEFF/, "")); } catch (e) { throw usage(`fichier du fil illisible : ${fichier} (${e instanceof SyntaxError ? "JSON invalide" : codeDe(e)})`); }
    const objet = (x) => x && typeof x === "object" && !Array.isArray(x);
    const brut = objet(obj) ? (objet(obj.fil) ? obj.fil : obj) : null;
    if (!brut || (brut.lignes === undefined && brut.contraintes === undefined && brut.non_objectifs === undefined)) throw usage("fichier du fil illisible : un objet { lignes, contraintes, non_objectifs } est attendu, seul ou sous la clé « fil »");
    const trouve = trouverMessage(dir, jeton);
    if (!trouve) throw usage(`jeton inconnu : ${jeton} (aucun message gardé ne le porte)`);
    const msg = trouve.record;
    const captures = lireToutesCaptures(dir);
    let cible = null;
    if (capture) {
      cible = trouverCapture(dir, capture);
      if (!cible) throw usage(`capture citée inconnue : ${capture} (--capture)`);
    } else {
      const cs = captures.filter((c) => c.message === jeton).sort((x, y) => String(x.ts).localeCompare(String(y.ts)));
      cible = cs.find((c) => !c.revision_de) || cs[0] || null;
      if (!cible) throw usage(`aucune capture pour ${jeton} : --capture <identifiant> nomme la capture d'origine`);
    }
    const origine = cible.revision_de || cible.id;
    const avant = lireTousFils(dir).filter((e) => e.capture === origine);
    const prep = lignesDuFil(brut.lignes, new Set(assemblerFil(avant)?.en_vigueur.map((l) => l.n) || []));
    if (!avant.length && !prep.lignes.length) throw usage("fil sans ligne remplie : un fil porte au moins une ligne (modèle : la clé « fil » de --gabarit)");
    if (avant.length && !prep.lignes.length && brut.contraintes === undefined && brut.non_objectifs === undefined) throw usage("révision sans ligne remplie, sans contraintes ni non-objectifs : rien à enregistrer");
    const versions = captures.filter((c) => c.id === origine || c.revision_de === origine).sort((x, y) => String(x.ts).localeCompare(String(y.ts)));
    const lecture = lireFenetre(msg.transcript, { fenetre });
    const borne = trouve.suivant ? Math.min(maintenant.getTime(), instant(trouve.suivant.ts)) : maintenant.getTime();
    const ordre = ordreDeLaCapture({ lecture, debut: msg.ts, fin: borne, fichiersPoses: [fichier], ecritures });
    if (trouve.avertissement) prep.avertissements.unshift(trouve.avertissement);
    const fil = envoiDeFil({ dir, msg, jeton, origine, prep, brut, premier: !avant.length, ordre, maintenant, capturePieces: versions[versions.length - 1] || cible, evenementsAvant: avant });
    const erreurs = jugerSessionDuMessage(dir, msg, { lecture, fenetre, ecritures, maintenant, source: "fil", fichiersPoses: [fichier] });
    return { code: 0, fil, erreurs };
  } catch (e) {
    if (e instanceof ErreurCapture) return { code: e.sortie, erreur: e.message };
    throw e;
  }
}

// ───────────────────────── l'affichage ─────────────────────────

const deux = (x) => String(x).padStart(2, "0");
/** L'heure locale du poste, « JJ/MM/AAAA HH:MM:SS ». */
export function heureLocale(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? String(iso) : `${deux(d.getDate())}/${deux(d.getMonth() + 1)}/${d.getFullYear()} ${deux(d.getHours())}:${deux(d.getMinutes())}:${deux(d.getSeconds())}`;
}
export function libelleOrdre(c) {
  if (c.ordre === "a_l_heure") return "à l'heure";
  if (c.ordre === "en_retard") return `en retard (première écriture : ${c.premiere_ecriture?.quoi ?? "non nommée"}${c.premiere_ecriture?.ts ? `, ${heureLocale(c.premiere_ecriture.ts)}` : ""})`;
  return `indéterminé (${c.ordre_motif || "motif non dit"})`;
}
/** La capture en 5 lignes (une par pièce, puis l'accord), sous une ligne d'identifiant, d'heure et d'ordre ; une ligne par partie prenante. */
export function afficherCapture(c) {
  const L = [`Capture ${c.id} · ${heureLocale(c.ts)} · message ${c.message} · ordre : ${libelleOrdre(c)}`];
  for (const [k, libelle] of PIECES) {
    const p = c.pieces?.[k] || {};
    L.push(`${libelle} : ${p.texte || "non dit"} (${LIBELLE_MARQUE[p.marque] || p.marque || "sans marque"}${p.heritee_de ? `, héritée de ${p.heritee_de}` : ""})`);
  }
  const a = c.accord || {};
  L.push(`Accord : ${a.attendu === true ? "attendu" : a.attendu === false ? "non attendu" : "non dit"}${a.motif ? `, ${a.motif}` : ""}`);
  for (const p of c.parties_prenantes || []) L.push(`Partie prenante, ${p.qui} : ${p.texte || "non dit"} (${LIBELLE_MARQUE[p.marque] || p.marque || "sans marque"})`);
  if (c.suite) L.push(`Suite de ${c.suite}.`);
  if (c.revision_de) L.push(`Révision de ${c.revision_de} : l'ordre est celui de la première capture.`);
  for (const x of c.avertissements || []) L.push(`Avertissement : ${x}`);
  return L.join("\n");
}

const LIBELLE_PIECE_DU_FIL = { usage: "usage", succes: "critère de succès", forme: "forme du livrable", questions: "questions à rejouer" };
const libellePieceDuFil = (k) => LIBELLE_PIECE_DU_FIL[k] || (/^questions:\d+$/.test(k) ? `question à rejouer n° ${k.split(":")[1]}` : k);
/** Une ligne du fil en une ligne de texte : pièces servies, stratégie, tactique, opérations, partie prenante quand elle est dite. */
function texteDeLigne(l) {
  const t = l.tactique || {};
  const tactique = t.choix ? `${t.choix}${t.raison ? ` ; raison : ${t.raison}` : ""}${t.ecarte ? ` ; écarté : ${t.ecarte}` : ""}` : "non dite";
  return [`sert : ${(l.pieces || []).length ? l.pieces.map(libellePieceDuFil).join(", ") : "non dit"}`, `stratégie : ${l.strategie || "non dite"}`, `tactique : ${tactique}`,
    `opérations : ${(l.operations || []).length ? l.operations.join(" ; ") : "non nommées"}`, ...(l.partie_prenante ? [`partie prenante : ${l.partie_prenante}`] : [])].join(" · ");
}
/** Le fil assemblé en texte : une ligne d'en-tête, chaque ligne suivie de ses révisions datées, les contraintes et non-objectifs (« aucun » pour une liste vide), les avertissements. */
export function afficherFil(fil) {
  if (!fil) return "Fil : aucun enregistré pour cette capture.";
  const L = [`Fil de ${fil.capture} · fil ${fil.id} · enregistré le ${heureLocale(fil.ts)} · ordre : ${libelleOrdre(fil)} · ${fil.en_vigueur.length} ligne(s) en vigueur, ${fil.revisions} révision(s)`];
  for (const l of fil.lignes) L.push(`${l.marque === "revisee" ? `${l.n} révisée le ${heureLocale(l.ts)}` : l.marque === "ajout" ? `${l.n} ajout le ${heureLocale(l.ts)}` : l.n} · ${texteDeLigne(l)}`);
  const liste = (x) => (x && x.length ? x.join(" ; ") : "aucun");
  L.push(`Contraintes : ${liste(fil.contraintes)}`);
  L.push(`Non-objectifs : ${liste(fil.non_objectifs)}`);
  for (const x of fil.avertissements || []) L.push(`Avertissement du fil : ${x}`);
  return L.join("\n");
}

// ───────────────────────── --tours et --releve ─────────────────────────

/**
 * Un tour par message gardé, tous projets, dans l'ordre du temps : { jeton, ts, session, projet, a_ecrit, premiere_ecriture, motif,
 * capture, revisions, ordre, entierement_deduite, interactif, jugement, fil }. `a_ecrit` et `interactif` valent null quand la trace
 * manque et qu'aucun jugement enregistré ne la couvre ; `jugement` dit d'où vient `a_ecrit` (lu, enregistre, indetermine) ; `fil`
 * nomme le premier envoi du fil de la capture. Une transcription se lit une fois par session, puis se libère. Avec `enregistrer`
 * (appels --tours et --releve), les jugements lus et neufs s'enregistrent ; `erreurs` reçoit ceux qui ne s'écrivent pas.
 */
export function tours(dir = dossierUtilisateur(), { fenetre = FENETRE_OCTETS, ecritures = ecrituresDuTour, enregistrer = false, maintenant = new Date(), source = "tours", erreurs = [] } = {}) {
  const contexte = contexteDeJugement(dir);
  const lignes = [];
  for (const [session, msgs] of messagesParSession(dir)) {
    const lectures = new Map();
    const lire = (t) => { if (!lectures.has(t)) lectures.set(t, lireFenetre(t, { fenetre })); return lectures.get(t); };
    lignes.push(...jugerSession(dir, session, msgs, { ...contexte, lire, ecritures, enregistrer, maintenant, source, erreurs }));
  }
  return lignes.sort((x, y) => instant(x.ts) - instant(y.ts));
}

const moisLocal = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${deux(d.getMonth() + 1)}`; };
const taux = (nb, den) => (den > 0 ? Math.round((nb / den) * 1000) / 1000 : null);
function plage(depuis, jusqua) {
  const mois = [];
  let [an, m] = depuis.split("-").map(Number);
  const [fa, fm] = jusqua.split("-").map(Number);
  while (an < fa || (an === fa && m <= fm)) { mois.push(`${an}-${deux(m)}`); if (++m > 12) { m = 1; an++; } }
  return mois;
}
/** Les comptes d'une liste de tours (un mois, ou la plage entière). */
export function compterTours(liste) {
  const travail = liste.filter((x) => x.interactif === true && x.a_ecrit === true);
  const captures = liste.filter((x) => x.capture);
  const ordre = (o) => captures.filter((x) => x.ordre === o).length;
  const aLHeure = ordre("a_l_heure");
  const travailALHeure = travail.filter((x) => x.ordre === "a_l_heure").length;
  const travailEnRetard = travail.filter((x) => x.ordre === "en_retard").length;
  const travailSansCapture = travail.filter((x) => !x.capture).length;
  return {
    // Les tours de travail par état de leur capture : les 4 comptes font le total des tours de travail.
    travail_a_l_heure: travailALHeure, travail_en_retard: travailEnRetard, travail_sans_capture: travailSansCapture,
    travail_ordre_indetermine: travail.length - travailALHeure - travailEnRetard - travailSansCapture,
    tours: liste.length, tours_de_travail: travail.length, tours_indetermines: liste.filter((x) => x.a_ecrit === null || x.interactif === null).length,
    captures: captures.length, revisions: liste.reduce((s, x) => s + (x.revisions || 0), 0),
    a_l_heure: aLHeure, en_retard: ordre("en_retard"), indeterminees: ordre("indetermine"), entierement_deduites: captures.filter((x) => x.entierement_deduite).length,
    captures_avec_fil: captures.filter((x) => x.fil).length,
    taux_a_l_heure_captures: taux(aLHeure, captures.length),
    taux_a_l_heure_tours_de_travail: taux(travailALHeure, travail.length),
    seuil: travail.length < SEUIL.minimum ? "indéterminé" : travailALHeure * SEUIL.sur >= travail.length * SEUIL.tenu_a ? "tenu" : "non tenu",
  };
}

/**
 * Le relevé mensuel des captures : des comptes seulement, ni message ni projet. Sans message gardé, `mois` est vide et `ligne` le dit.
 * Sans `enregistrer` (l'appel de `premier-coup-juste.mjs`), il relit les jugements enregistrés et n'écrit rien.
 */
export function releve(dir = dossierUtilisateur(), { depuis = null, jusqua = null, fenetre = FENETRE_OCTETS, ecritures = ecrituresDuTour, enregistrer = false, maintenant = new Date(), erreurs = [] } = {}) {
  const t = tours(dir, { fenetre, ecritures, enregistrer, maintenant, source: "releve", erreurs });
  if (!t.length) return { version: VERSION, messages_gardes: 0, depuis, jusqua, seuil: SEUIL, mois: [], total: null, ligne: "aucun message gardé dans le dossier de l'utilisateur, rien à compter" };
  const tous = t.map((x) => moisLocal(x.ts)).sort();
  const debut = depuis ?? tous[0], fin = jusqua ?? tous[tous.length - 1];
  const dans = t.filter((x) => { const m = moisLocal(x.ts); return m >= debut && m <= fin; });
  return { version: VERSION, messages_gardes: t.length, depuis: debut, jusqua: fin, seuil: SEUIL,
    mois: plage(debut, fin).map((m) => ({ mois: m, ...compterTours(dans.filter((x) => moisLocal(x.ts) === m)) })), total: compterTours(dans) };
}

const pct = (x) => (x === null || x === undefined ? "n/d" : `${(x * 100).toFixed(1)} %`);
/** Le relevé en lignes lisibles. */
export function formaterReleve(r) {
  if (!r.messages_gardes) return `Captures (ISTO 3.2) : ${r.ligne}.`;
  // Test du lecteur du 23/12/2026 : chaque colonne se nomme en entier et compte les TOURS DE TRAVAIL, la base du seuil ; les 4 états
  // de capture font le total des tours de travail. Les comptes par capture restent dans le JSON.
  const L = [`Captures (ISTO 3.2, capture ${r.version}) — ${r.depuis} à ${r.jusqua}`,
    `Seuil : « ${SEUIL.regle} », compté sur les tours de travail, jugé dès ${SEUIL.minimum} tours de travail.`];
  const COLONNES = [["mois", (m) => m.mois], ["messages gardés", (m) => m.tours], ["tours de travail", (m) => m.tours_de_travail], ["capture à l'heure", (m) => m.travail_a_l_heure], ["capture en retard", (m) => m.travail_en_retard],
    ["capture à l'ordre indéterminé", (m) => m.travail_ordre_indetermine], ["sans capture", (m) => m.travail_sans_capture], ["taux à l'heure", (m) => pct(m.taux_a_l_heure_tours_de_travail)], ["seuil", (m) => m.seuil],
    ["captures entièrement déduites", (m) => m.entierement_deduites], ["tours non jugés", (m) => m.tours_indetermines]];
  const rangs = [COLONNES.map(([titre]) => titre), ...[...r.mois, { mois: "total", ...r.total }].map((m) => COLONNES.map(([, valeur]) => String(valeur(m))))];
  const largeurs = COLONNES.map((_, k) => Math.max(...rangs.map((rang) => rang[k].length)));
  for (const rang of rangs) L.push(rang.map((cellule, k) => (k === 0 ? cellule.padEnd(largeurs[k]) : cellule.padStart(largeurs[k]))).join(" | "));
  L.push(`Tours avec une capture : ${r.total.captures} ; révisions : ${r.total.revisions}.`);
  L.push(`Captures qui portent un fil : ${r.total.captures_avec_fil} sur ${r.total.captures}.`);
  L.push("Un message gardé ouvre un tour. Tour de travail : tour d'une session interactive qui a écrit. Taux à l'heure : part des tours de travail dont la capture précède la première écriture. Tour non jugé : on ne sait pas s'il a écrit (transcription absente, illisible, ou plus longue que la fenêtre de 16 Mo, et aucun jugement enregistré) ; il ne compte pas dans les tours de travail.");
  return L.join("\n");
}

const projetCourt = (p) => String(p || "").split(/[\\/]/).filter(Boolean).pop() || "—";
const jourHeure = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? [String(iso), ""] : [`${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`, `${deux(d.getHours())}:${deux(d.getMinutes())}`]; };
/** Les tours en tableau ; `total` : le nombre de tours avant la borne `--derniers`, dit à côté. */
export function formaterTours(lignes, total) {
  const L = [`Tours gardés : ${lignes.length} tour(s) affiché(s) sur ${total}, tous projets.`];
  L.push("jeton                jour        heure  session   projet                a écrit (première écriture)                         capture           ordre          interactive");
  for (const x of lignes) {
    const [jour, heure] = jourHeure(x.ts);
    const enregistre = x.jugement === "enregistre" ? ", enregistré" : "";
    const ecrit = x.a_ecrit === null ? `indéterminé (${x.motif || "trace incomplète"})` : x.a_ecrit ? `oui${enregistre} (${x.premiere_ecriture?.quoi ?? "?"})` : `non${enregistre}`;
    const ordre = x.capture ? ({ a_l_heure: "à l'heure", en_retard: "en retard", indetermine: "indéterminé" }[x.ordre] || String(x.ordre)) : "—";
    const inter = x.interactif === null ? "indéterminé" : x.interactif ? "oui" : "non";
    L.push(`${x.jeton.padEnd(19)}  ${jour}  ${heure.padEnd(5)}  ${String(x.session).slice(0, 8).padEnd(8)}  ${projetCourt(x.projet).slice(0, 20).padEnd(20)}  ${ecrit.slice(0, 50).padEnd(50)}  ${(x.capture ? `${x.capture}${x.revisions ? ` (+${x.revisions})` : ""}` : "aucune").padEnd(16)}  ${ordre.padEnd(13)}  ${inter}`);
  }
  return L.join("\n");
}

// ───────────────────────── la ligne de commande ─────────────────────────

const USAGE = "usage : node scripts/capture.mjs --gabarit | --poser <fichier.json> --message <jeton> [--suite <identifiant>] [--json] | --fil <fichier.json> --message <jeton> [--capture <identifiant>] [--json] | --lire <identifiant> [--json] | --tours [--derniers N] [--json] | --releve [--depuis AAAA-MM] [--jusqua AAAA-MM] [--json]";
const OPTIONS = { "--gabarit": false, "--poser": true, "--fil": true, "--capture": true, "--message": true, "--suite": true, "--json": false, "--lire": true, "--tours": false, "--derniers": true, "--releve": false, "--depuis": true, "--jusqua": true };
const MODES = ["--gabarit", "--poser", "--fil", "--lire", "--tours", "--releve"];
/** Les avertissements d'un envoi que le fil assemblé ne redit pas (ceux de la saisie : pièce inconnue, numéro en double…). */
const avertissementsDeLEnvoi = (envoi, fil) => (envoi?.avertissements || []).filter((x) => !(fil?.avertissements || []).includes(x)).map((x) => `Avertissement du fil : ${x}`);

const lanceEnDirect = Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (lanceEnDirect) {
  const args = process.argv.slice(2);
  const sortir = (code, m) => { if (m) console.error(`capture : ${m}`); if (code === 2) console.error(USAGE); process.exit(code); };
  const v = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (!(a in OPTIONS)) sortir(2, `option inconnue : ${a}`);
    if (OPTIONS[a]) { const x = args[i + 1]; if (x === undefined || x.startsWith("--")) sortir(2, `${a} attend une valeur`); v[a] = x; i++; } else v[a] = true;
  }
  const modes = MODES.filter((m) => m in v);
  if (modes.length !== 1) sortir(2, modes.length ? `un seul mode à la fois (${modes.join(", ")})` : "aucun mode : --gabarit, --poser, --fil, --lire, --tours ou --releve");
  for (const o of ["--depuis", "--jusqua"]) if (v[o] && !/^\d{4}-(0[1-9]|1[0-2])$/.test(v[o])) sortir(2, `${o} attend AAAA-MM, reçu « ${v[o]} »`);
  if (v["--depuis"] && v["--jusqua"] && v["--depuis"] > v["--jusqua"]) sortir(2, "--depuis est postérieur à --jusqua");
  if (v["--derniers"] && !/^[1-9]\d*$/.test(v["--derniers"])) sortir(2, `--derniers attend un entier positif, reçu « ${v["--derniers"]} »`);
  const json = Boolean(v["--json"]);
  const dir = dossierUtilisateur();
  try {
    if (v["--gabarit"]) {
      console.log(JSON.stringify(gabarit(), null, 2));
      console.error("capture : les 4 pièces sont usage (qui agit avec le résultat, pour faire quoi), succes (à quoi le demandeur verra que c'est bon), forme (ce qu'il reçoit) et questions (celles qu'il a posées, ou poserait en lisant). Une pièce porte { texte, citations }. « citations » : les mots exacts du message du demandeur qui fondent la pièce ; sans citation retrouvée dans le message gardé, la pièce est marquée déduite. « marque » ne se déclare que pour relayee ou proxy. « accord.attendu » : true quand le travail attend l'accord du demandeur avant de commencer. Une partie prenante : { qui, texte, citations, marque? }. "
        + "Le fil (section 3) : une ligne par effet visé, { n: F1, pieces: [usage, succes, forme, questions ou questions:N], strategie: l'effet visé chez celui qui se servira du résultat, tactique: { choix, raison, ecarte: l'alternative écartée }, operations: [les éléments à produire, nommés], partie_prenante: quand il y en a plusieurs }, puis contraintes et non_objectifs (une liste vide vaut « aucun »). "
        + "Laissé vide, il ne s'enregistre pas ; posé après la réponse à une question : --fil <fichier.json> --message <jeton du tour> --capture <capture d'origine>. Un envoi qui suit le premier révise : ligne au numéro existant « révisée », ligne neuve « ajout ».");
    } else if (v["--poser"]) {
      const r = poserCapture({ dir, fichier: v["--poser"], jeton: v["--message"], suite: v["--suite"] || null });
      if (r.code) sortir(r.code, r.erreur);
      for (const x of r.erreurs || []) console.error(`capture : ${x}`);
      const fil = r.fil ? filDeLaCapture(dir, r.fil.capture) : null;
      console.log(json ? JSON.stringify({ ...r.capture, fil }, null, 2) : [afficherCapture(r.capture), ...(fil ? [afficherFil(fil), ...avertissementsDeLEnvoi(r.fil, fil)] : [])].join("\n"));
    } else if (v["--fil"]) {
      const r = poserFil({ dir, fichier: v["--fil"], jeton: v["--message"], capture: v["--capture"] || null });
      if (r.code) sortir(r.code, r.erreur);
      for (const x of r.erreurs || []) console.error(`capture : ${x}`);
      const fil = filDeLaCapture(dir, r.fil.capture);
      console.log(json ? JSON.stringify(r.fil, null, 2) : [afficherFil(fil), ...avertissementsDeLEnvoi(r.fil, fil)].join("\n"));
    } else if (v["--lire"]) {
      const c = trouverCapture(dir, v["--lire"]);
      if (!c) sortir(2, `capture inconnue : ${v["--lire"]}`);
      const fil = filDeLaCapture(dir, c.id);
      console.log(json ? JSON.stringify({ ...c, fil }, null, 2) : `${afficherCapture(c)}\n${afficherFil(fil)}`);
    } else if (v["--tours"]) {
      const erreurs = [];
      const tous = tours(dir, { enregistrer: true, source: "tours", erreurs });
      for (const x of erreurs) console.error(`capture : ${x}`);
      const affiches = v["--derniers"] ? tous.slice(-Number(v["--derniers"])) : tous;
      console.log(json ? JSON.stringify({ version: VERSION, total: tous.length, affiches: affiches.length, tours: affiches }, null, 2) : formaterTours(affiches, tous.length));
    } else {
      const erreurs = [];
      const r = releve(dir, { depuis: v["--depuis"] || null, jusqua: v["--jusqua"] || null, enregistrer: true, erreurs });
      for (const x of erreurs) console.error(`capture : ${x}`);
      console.log(json ? JSON.stringify(r, null, 2) : formaterReleve(r));
    }
    process.exitCode = 0;
  } catch (e) {
    if (e instanceof ErreurCapture) sortir(e.sortie, e.message);
    sortir(1, `erreur inattendue : ${codeDe(e)}`);
  }
}
