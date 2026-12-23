#!/usr/bin/env node
/**
 * relever-usages.mjs — LES USAGES QUOTIDIENS DE LA FACTORY, MESURÉS DANS LES TRANSCRIPTIONS DU POSTE (TF-3340, ACT-09 du diagnostic du 23/12/2026).
 *
 * LE FAIT. Le diagnostic « SWOT Actions de la Factory » du 23/12/2026 a mesuré 1 075 tours humains sur 30 jours par un script jetable
 * (`m-usages.mjs`, rangé dans `output/03-etudes/Digit-AI - Diagnostic - SWOT Actions de la Factory - 20261223a.md.mesures.json`, clé
 * `scripts["m-usages.mjs"]`). Aucun capteur versionné du pilot ne mesurait un usage : la base du « 100 fois » ne se remesurait pas.
 * Ce capteur la reprend et la rend rejouable, avec une mesure de plus : la durée de la demande jusqu'au résultat accepté.
 *
 * CE QUI EST LU, en lecture seule. Les transcriptions de session (`<profil>\projects\<projet>\<session>.jsonl`, sous-agents exclus) des profils
 * `~\.claude*` du poste, modifiées dans la fenêtre (30 jours par défaut). Chaque fichier se lit en flux par `scripts/lib-lecture-flux.mjs` :
 * un fichier non lu est nommé par le début de son identifiant de session et sa taille, jamais sauté en silence.
 *
 * LES DÉFINITIONS (reprises du script jetable).
 *   · Un TOUR HUMAIN s'ouvre sur une ligne `user` dont `origin.kind` vaut `human` (ni résultat d'outil, ni message de hook, ni résumé de
 *     compaction). Il court jusqu'à la dernière ligne qui le sert, avant le message humain suivant ; un tour sans réponse est écarté.
 *   · Les blocs que l'éditeur pose dans le message (`ide_opened_file`, `ide_selection`, `system-reminder`) sont retirés du texte avant le classement.
 *   · Une session AUTOMATIQUE n'est pas un usage : un projet de banc ou d'appel automatique (catégorie `automate`) et une session sans aucun
 *     message humain sont comptés à part (`sessions.automatiques`) et ne portent aucun tour.
 *   · Un tour est REFUSÉ quand le hook de fin de tour (`Stop`) l'a refusé au moins une fois pendant ce tour (pièce jointe `hook_blocking_error`).
 *   · L'ATTENTE de l'humain est le temps entre la fin d'un tour et le message humain suivant de la même session, bornée à 12 heures.
 *   · L'USAGE d'un tour se classe par la table `USAGES` ci-dessous, première règle vraie, du début du message, des skills appelés et des outils du tour.
 *
 * LE NEUF : LA DEMANDE JUSQU'AU RÉSULTAT ACCEPTÉ. Une DEMANDE s'ouvre sur un message humain qui n'est pas une REPRISE. Une reprise est un
 * message humain que le vocabulaire de correction de `oracles/lib-frictions.mjs` (`correctionHumaine`) reconnaît : « non, … », « toujours pas »,
 * « tu as oublié »… La demande est ACCEPTÉE quand le message humain suivant en ouvre une autre, ou quand la session se termine. Sa durée court
 * du message qui l'ouvre à la fin de la dernière réponse qui la sert, reprises et attentes entre elles comprises. Son usage est celui du tour
 * qui l'ouvre. Le relevé rend, par usage : le nombre de demandes, la médiane et le 9e décile de la durée, le nombre médian de reprises et la
 * part des demandes acceptées sans reprise.
 *
 * LIMITE DÉCLARÉE : « accepté » se déduit du SILENCE de l'humain. Une demande abandonnée compte comme acceptée, et une reprise formulée sans
 * le vocabulaire de `lib-frictions` compte comme une nouvelle demande. La durée d'une demande court jusqu'à la dernière réponse, pas jusqu'au
 * moment où l'humain a jugé le résultat bon.
 *
 * ÉCARTS ASSUMÉS AU SCRIPT JETABLE (chacun prouvé par la recette).
 *   · L'attente est rapportée au tour qui la précède. Le script jetable la posait sur le tour d'avant : il mesurait du message humain
 *     N à la fin du tour N-2, soit la durée du tour N-1 en trop, et laissait sans attente les deux derniers tours de chaque session.
 *   · Les commandes d'outil gardées pour le classement viennent des motifs de la table `USAGES`, et non d'un filtre à part : le motif
 *     `scripts/stable` de la règle « version stable » n'était jamais atteint par le filtre d'avant.
 *   · La reprise (`correctionHumaine`) remplace le motif du script jetable sur le début du message suivant.
 *
 * ANONYMAT. Le relevé est agrégé par usage. Le nom d'un dossier de projet ne sert qu'à choisir une catégorie (`CATEGORIES_DE_PROJET`) et ne sort
 * jamais ; une session ne se nomme que par les 8 premiers caractères de son identifiant. Aucun texte de message n'est écrit.
 *
 * NON JUGÉ : les sous-agents ; une session vivante modifiée pendant la lecture ; la qualité du résultat (une demande acceptée au premier coup
 * peut être mauvaise : le fond se lit aux reprises du registre, `scripts/premier-coup-juste.mjs`) ; les transcriptions d'un autre poste ;
 * le classement d'usage, approché par motifs.
 *
 * Usage : node scripts/relever-usages.mjs [--jours <N>] [--depuis <ISO>] [--jusqua <ISO>] [--transcripts <dossier de projet>]... [--json]
 * Exit  : 0 = relevé rendu · 1 = aucune transcription lue · 2 = usage.
 * Recette : scripts/relever-usages.test.mjs (transcriptions fictives).
 */
import { readdirSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { lireLignes, noterSaut, lignesDesSauts, resumeLectures } from "./lib-lecture-flux.mjs";
import { correctionHumaine } from "../oracles/lib-frictions.mjs";
import { dossiersParDefaut } from "./relever-contexte-sessions.mjs";

export const VERSION = "1.0.0";
const MIN = 60000;
export const ATTENTE_MAX_MS = 12 * 3600 * 1000;
const DEBUT_ENTREE = '{"parentUuid"';   // les lignes de la conversation ; les résumés et les instantanés de fichiers n'en font pas partie

// ───────────────────────── la table des catégories de projet ─────────────────────────
// Le nom du dossier d'un projet (`c--dev-<projet>`) ne sert qu'ici : il choisit la catégorie, première règle vraie ; sans règle vraie, `automate`.
export const CATEGORIES_DE_PROJET = [
  { nom: "pilot", motif: /^c--dev-digit-ai-factory$/ },
  { nom: "forge", motif: /^c--dev-digit-ai-forge-|^c--dev--wt-/ },
  { nom: "automate", motif: /^c--dev--stable/ },
  { nom: "produit", motif: /^c--dev-/ },
];
export const CATEGORIE_PAR_DEFAUT = "automate";
export const categorieDeProjet = (nomDossier) => {
  const n = String(nomDossier).toLowerCase();
  return (CATEGORIES_DE_PROJET.find((c) => c.motif.test(n)) || { nom: CATEGORIE_PAR_DEFAUT }).nom;
};

// ───────────────────────── la table des usages ─────────────────────────
// Première règle vraie. Une règle porte des `declencheurs` (l'un d'eux suffit) et des `conditions` (toutes sont requises) ; une règle sans
// l'un ni l'autre est la règle par défaut. Les motifs de texte se jouent sur le début du message (400 caractères), sans accents ni casse.
//   declencheurs : texte (motif), skills (noms exacts), skillsMotif (motif sur le nom), commande (motif sur une commande Bash ou PowerShell),
//                  agentsMin (nombre d'agents lancés dans le tour)
//   conditions   : ecritures (le tour a écrit un fichier), categorie (du projet), ecritOutput (le tour a écrit sous output/),
//                  motsReponseMax (la dernière réponse en texte compte ce nombre de mots au plus)
export const USAGES = [
  { nom: "reecrire_un_prompt", libelle: "Faire réécrire un prompt",
    declencheurs: { texte: /^\s*(optimise|ameliore)(-moi)?\s+(le|ce|mon|un)\s+prompt|\bl99\b|^\s*challenge (le|ce|un) prompt/, skills: ["prompt-analyzer-l99"] } },
  { nom: "traiter_retours_registre", libelle: "Traiter les retours et le registre",
    declencheurs: { texte: /^\s*\/?todos?\b|traite (tous )?les (retours|todos)|vide la boite|avance le registre/, skills: ["todo"] } },
  { nom: "publier_version_stable", libelle: "Publier une version stable",
    declencheurs: { texte: /version stable|publie la stable|nouvelle stable/, commande: /publier-stable|porte-stable|scripts[\\/]stable/ } },
  { nom: "trier_une_veille", libelle: "Trier une veille",
    declencheurs: { texte: /\bveille\b|tri-de-sujets|\bfavoris\b|tiktok|youtu\.?be|regarde (cette|la) video/, skills: ["tri-de-sujets"], skillsMotif: /regarde-une-video/ } },
  { nom: "oeil_critique", libelle: "Jouer l'œil critique",
    declencheurs: { texte: /oeil critique|œil critique|oeil-critique/, skills: ["oeil-critique"] } },
  { nom: "campagne_d_agents", libelle: "Lancer une campagne d'agents", declencheurs: { agentsMin: 3 } },
  { nom: "construire_chez_un_produit", libelle: "Construire chez un produit", conditions: { ecritures: true, categorie: "produit" } },
  { nom: "produire_etude_ou_document", libelle: "Faire produire une étude ou un document", conditions: { ecritures: true, ecritOutput: true } },
  { nom: "modifier_la_factory", libelle: "Faire évoluer la Factory au pilot", conditions: { ecritures: true } },
  { nom: "question_courte", libelle: "Poser une question courte", conditions: { motsReponseMax: 250 } },
  { nom: "question_longue", libelle: "Obtenir une réponse longue sans écriture" },
];

// Les messages qui décident : un sélecteur d'action (« A1 », « D-12 (a) », « 3b ») ou un accord bref (« ok », « go », « valide »). Comptés à part, ils ne classent rien.
export const SELECTEUR = /^\s*((a-?\d+|d-?\d+\s*\(?[a-e]\)?|\d{1,3}\s?[a-e])\b[\s,;.]*(et\s+)?)+\s*$/;
export const ACCORD = /^\s*(ok|oui|go|vas-y|continue|d.accord|valide|parfait|merci|c.est bon|fais-le|lance)\b/;
export const estSelecteurOuAccord = (x) => SELECTEUR.test(x) || (ACCORD.test(x) && x.split(/\s+/).length <= 8);

// Les commandes d'outil qu'une règle regarde : seules celles-là se gardent (200 caractères), le reste du tour n'en a pas besoin.
const MOTIF_COMMANDES = new RegExp(USAGES.map((u) => u.declencheurs?.commande?.source).filter(Boolean).join("|"));
const OUTILS_D_ECRITURE = new Set(["Write", "Edit", "NotebookEdit", "MultiEdit"]);
const OUTILS_D_AGENT = new Set(["Agent", "Task"]);
const BLOCS_DE_L_EDITEUR = [/<ide_opened_file>[\s\S]*?<\/ide_opened_file>/g, /<ide_selection>[\s\S]*?<\/ide_selection>/g, /<system-reminder>[\s\S]*?<\/system-reminder>/g];

export const sansAccent = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Un critère de la table contre un tour : { x, categorie, skills, commandes, agents, ecritures, ecritOutput, motsReponse }. */
function critere(cle, valeur, t) {
  switch (cle) {
    case "texte": return valeur.test(t.x);
    case "skills": return valeur.some((s) => t.skills.includes(s));
    case "skillsMotif": return t.skills.some((s) => valeur.test(s));
    case "commande": return t.commandes.some((c) => valeur.test(c));
    case "agentsMin": return t.agents >= valeur;
    case "ecritures": return (t.ecritures > 0) === valeur;
    case "categorie": return t.categorie === valeur;
    case "ecritOutput": return t.ecritOutput === valeur;
    case "motsReponseMax": return t.motsReponse !== null && t.motsReponse <= valeur;
    default: throw new Error(`critère d'usage inconnu : ${cle}`);
  }
}

/** Le nom de l'usage d'un tour : la première règle de `USAGES` dont l'un des déclencheurs et tous les critères sont vrais. */
export function classerUsage(t) {
  for (const u of USAGES) {
    const d = Object.entries(u.declencheurs || {});
    const c = Object.entries(u.conditions || {});
    if (d.length && !d.some(([k, v]) => critere(k, v, t))) continue;
    if (!c.every(([k, v]) => critere(k, v, t))) continue;
    return u.nom;
  }
  return USAGES[USAGES.length - 1].nom;
}

// ───────────────────────── la lecture d'une session ─────────────────────────

function texteDeMessage(m) {
  if (!m) return null;
  if (typeof m.content === "string") return m.content;
  if (!Array.isArray(m.content)) return null;
  if (m.content.some((b) => b && b.type === "tool_result")) return null;
  return m.content.filter((b) => b && b.type === "text").map((b) => b.text).join("\n");
}

/** Un message tapé par l'humain : origine `human`, ni méta, ni chaîne latérale, ni résumé de compaction, texte non vide. */
export function estHumain(o) {
  if (o.type !== "user" || o.isMeta || o.isSidechain || o.isCompactSummary) return false;
  const t = texteDeMessage(o.message);
  if (t === null || !t.trim()) return false;
  return !!(o.origin && o.origin.kind === "human");
}

/** Le texte d'un message humain, sans les blocs de l'éditeur ; une commande `/nom` devient `/nom arguments`. */
export function texteDeLaDemande(o) {
  let texte = BLOCS_DE_L_EDITEUR.reduce((s, re) => s.replace(re, " "), texteDeMessage(o.message)).trim();
  const cmd = texte.match(/<command-name>\/?([\w:.-]+)<\/command-name>/);
  if (cmd) { const a = texte.match(/<command-args>([\s\S]*?)<\/command-args>/); texte = `/${cmd[1]} ${a ? a[1] : ""}`; }
  return texte || "(message sans texte)";
}

/**
 * Un lecteur de transcription alimenté ligne à ligne. `ligne(texte)` lit une ligne ; `fin()` rend { tours, humains, premierTs, dernierTs, illisibles }.
 * Un tour : { t0, t_fin (null sans réponse), categorie, usage, refus, reprise, selecteur_ou_accord, attente_ms (si un message humain le suit) }.
 */
export function lecteurDeSession(categorie) {
  const tours = [];
  let tour = null, premierTs = null, dernierTs = null, humains = 0, illisibles = 0;
  const fermer = () => { if (!tour) return; tour.usage = classerUsage(tour); tours.push(tour); tour = null; };
  const ligne = (l) => {
    if (!l.startsWith(DEBUT_ENTREE)) return;
    let o; try { o = JSON.parse(l); } catch { illisibles++; return; }
    const ts = o.timestamp ? Date.parse(o.timestamp) : null;
    if (ts) { if (premierTs === null) premierTs = ts; dernierTs = ts; }
    if (o.type === "attachment") {
      const a = o.attachment;
      if (a && a.type === "hook_blocking_error" && a.hookEvent === "Stop" && tour) tour.refus++;
      return;
    }
    if (o.type === "user") {
      if (estHumain(o)) {
        // L'attente se pose sur le tour qui vient de finir, avant qu'il ne soit fermé.
        if (tour && tour.t_fin !== null && ts) tour.attente_ms = ts - tour.t_fin;
        fermer();
        humains++;
        const texte = texteDeLaDemande(o);
        const x = sansAccent(texte).trim();
        tour = { t0: ts, t_fin: null, categorie, x: x.slice(0, 400), reprise: correctionHumaine(texte) !== null, selecteur_ou_accord: estSelecteurOuAccord(x),
          refus: 0, agents: 0, ecritures: 0, ecritOutput: false, skills: [], commandes: [], motsReponse: null };
        return;
      }
      if (tour && ts && Array.isArray(o.message && o.message.content)) tour.t_fin = Math.max(tour.t_fin || 0, ts);
      return;
    }
    if (o.type === "assistant" && o.message && tour) {
      if (ts) tour.t_fin = Math.max(tour.t_fin || 0, ts);
      for (const b of Array.isArray(o.message.content) ? o.message.content : []) {
        if (!b) continue;
        if (b.type === "text" && b.text && b.text.trim()) tour.motsReponse = b.text.trim().split(/\s+/).length;
        if (b.type !== "tool_use") continue;
        const entree = b.input || {};
        if (OUTILS_D_AGENT.has(b.name)) tour.agents++;
        if (OUTILS_D_ECRITURE.has(b.name)) {
          tour.ecritures++;
          const p = String(entree.file_path || "").replace(/\\/g, "/").toLowerCase();
          if (/\/output\//.test(p) && !/scratchpad|\/temp\//.test(p)) tour.ecritOutput = true;
        }
        if (b.name === "Skill" && entree.skill) tour.skills.push(String(entree.skill).replace(/^.*:/, ""));
        if ((b.name === "Bash" || b.name === "PowerShell") && entree.command && MOTIF_COMMANDES.test(String(entree.command))) tour.commandes.push(String(entree.command).slice(0, 200));
      }
    }
  };
  const fin = () => { fermer(); return { tours, humains, premierTs, dernierTs, illisibles }; };
  return { ligne, fin };
}

// ───────────────────────── les demandes ─────────────────────────

/**
 * Les demandes d'une session, dans l'ordre. Un tour qui n'est pas une reprise ouvre une demande ; une reprise s'ajoute à la demande ouverte
 * (sans demande ouverte, elle en ouvre une : il n'y a rien à reprendre). `fin` est la fin de la dernière réponse qui la sert, null sans réponse.
 * Rend [{ t0, usage, categorie, reprises, fin }].
 */
export function grouperDemandes(tours) {
  const demandes = [];
  let d = null;
  for (const t of tours) {
    if (t.reprise && d) {
      d.reprises++;
      if (t.t_fin !== null) d.fin = Math.max(d.fin || 0, t.t_fin);
    } else {
      d = { t0: t.t0, usage: t.usage, categorie: t.categorie, reprises: 0, fin: t.t_fin };
      demandes.push(d);
    }
  }
  return demandes;
}

// ───────────────────────── le calcul ─────────────────────────

const arrondi = (x, d = 1) => (x === null || x === undefined ? null : Math.round(x * 10 ** d) / 10 ** d);
const part = (n, den) => (den ? arrondi((100 * n) / den) : null);
export const mediane = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export const decile9 = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(0.9 * s.length))]; };

/** Le résumé d'un ensemble de tours et des demandes ouvertes par ces tours. */
export function resumer(tours, demandes) {
  const duree = tours.map((t) => (t.t_fin - t.t0) / MIN);
  const attentes = tours.filter((t) => typeof t.attente_ms === "number" && t.attente_ms < ATTENTE_MAX_MS).map((t) => t.attente_ms / MIN);
  const refuses = tours.filter((t) => t.refus > 0).length;
  const servies = demandes.filter((d) => d.fin !== null);
  const dureeDemande = servies.map((d) => (d.fin - d.t0) / MIN);
  return {
    tours: tours.length,
    par_categorie: tours.reduce((a, t) => { a[t.categorie] = (a[t.categorie] || 0) + 1; return a; }, {}),
    duree_min: { mediane: arrondi(mediane(duree)), q90: arrondi(decile9(duree)) },
    refus_fin_de_tour: { tours_refuses: refuses, pct_tours: part(refuses, tours.length) },
    attente_humain_min: { n: attentes.length, mediane: arrondi(mediane(attentes)), q90: arrondi(decile9(attentes)) },
    messages_selecteur_ou_accord: tours.filter((t) => t.selecteur_ou_accord).length,
    demandes: {
      n: servies.length,
      acceptees_au_premier_coup_pct: part(servies.filter((d) => d.reprises === 0).length, servies.length),
      duree_min: { mediane: arrondi(mediane(dureeDemande)), q90: arrondi(decile9(dureeDemande)) },
      reprises_mediane: mediane(servies.map((d) => d.reprises)),
    },
  };
}

/** Les fichiers de transcription d'un dossier de projet : les sessions à la racine, jamais les sous-agents. */
function transcriptionsDe(dossier) {
  let entrees; try { entrees = readdirSync(dossier, { withFileTypes: true }); } catch { return []; }
  return entrees.filter((e) => e.isFile() && e.name.endsWith(".jsonl")).map((e) => join(dossier, e.name));
}

/**
 * Le relevé. `dossiers` : les dossiers de projet (`<profil>\projects\<projet>`). `depuis` et `jusqu` : millisecondes. `lecteur` : la lecture en flux
 * (injectable pour la recette d'un fichier illisible). Rend l'objet du relevé, sans aucun nom de projet.
 */
export function relever({ dossiers, depuis, jusqu, lecteur = lireLignes }) {
  const lectures = { lues: 0, sautes: [], lignes_trop_longues: 0, lignes_illisibles: 0 };
  const sessions = { ouvertes: 0, par_categorie: {}, automatiques: {} };
  const tours = [];
  const demandes = [];
  const dans = (t) => t !== null && t >= depuis && t <= jusqu;
  for (const dossier of dossiers) {
    const categorie = categorieDeProjet(basename(dossier));
    for (const fichier of transcriptionsDe(dossier)) {
      let st; try { st = statSync(fichier); } catch { continue; }
      if (st.mtimeMs < depuis) continue;
      const l = lecteurDeSession(categorie);
      const bilan = lecteur(fichier, l.ligne);
      lectures.lignes_trop_longues += bilan.lignes_trop_longues || 0;
      if (bilan.erreur) {
        noterSaut(lectures.sautes, fichier, bilan.erreur, st.size);
        const s = lectures.sautes[lectures.sautes.length - 1];
        s.session = s.session.slice(0, 8);   // le début de l'identifiant suffit à la désigner
        continue;
      }
      lectures.lues++;
      const s = l.fin();
      lectures.lignes_illisibles += s.illisibles;
      const ouverteDansLaFenetre = dans(s.premierTs);
      if (categorie === "automate" || s.humains === 0) {
        if (ouverteDansLaFenetre) sessions.automatiques[categorie] = (sessions.automatiques[categorie] || 0) + 1;
        continue;
      }
      if (ouverteDansLaFenetre) { sessions.ouvertes++; sessions.par_categorie[categorie] = (sessions.par_categorie[categorie] || 0) + 1; }
      for (const t of s.tours) if (t.t_fin !== null && dans(t.t0)) tours.push(t);
      for (const d of grouperDemandes(s.tours)) if (dans(d.t0)) demandes.push(d);
    }
  }
  const demandesDe = (usage) => demandes.filter((d) => d.usage === usage);
  const usages = USAGES.map((u) => ({ usage: u.nom, libelle: u.libelle, ...resumer(tours.filter((t) => t.usage === u.nom), demandesDe(u.nom)) }));
  return {
    outil: "relever-usages", version: VERSION,
    fenetre: { depuis: new Date(depuis).toISOString(), jusqu_au: new Date(jusqu).toISOString(), jours: arrondi((jusqu - depuis) / 864e5) },
    lectures: { transcriptions_lues: lectures.lues, lignes_illisibles: lectures.lignes_illisibles, ...resumeLectures(lectures) },
    sessions,
    ensemble: resumer(tours, demandes),
    usages,
    limites: [
      "transcriptions de ce poste seulement, sessions principales (sous-agents exclus)",
      "« accepté » se déduit du silence de l'humain : une demande abandonnée compte comme acceptée",
      "une reprise est un message que le vocabulaire de correction de lib-frictions reconnaît ; une reprise sans ces mots ouvre une demande",
      "usage classé par motifs sur le début du message, les skills appelés et les outils du tour : approché",
      "un tour refusé l'est par le contrôle de fin de tour, qui juge la forme d'une restitution : ce taux n'est pas un taux d'erreur de fond",
      "attente de l'humain : fin du tour jusqu'au message suivant de la même session, bornée à 12 heures",
    ],
  };
}

// ───────────────────────── le rendu ─────────────────────────

const nb = (x) => (x === null || x === undefined ? "n/d" : String(x).replace(".", ","));
const g = (s, n) => String(s).padEnd(n);
const d = (s, n) => String(s).padStart(n);

export function formaterTexte(r) {
  const L = [];
  L.push(`Usages de la Factory — ${r.fenetre.depuis.slice(0, 10)} à ${r.fenetre.jusqu_au.slice(0, 10)}, ${nb(r.fenetre.jours)} jours (relever-usages ${r.version})`);
  const cat = (o) => Object.entries(o).map(([k, v]) => `${k} ${v}`).join(", ") || "aucune";
  L.push(`  transcriptions lues : ${r.lectures.transcriptions_lues} ; sessions ouvertes avec un message humain : ${r.sessions.ouvertes} (${cat(r.sessions.par_categorie)}) ; sessions automatiques écartées : ${cat(r.sessions.automatiques)}`);
  L.push(...lignesDesSauts({ sautes: r.lectures.sautes, lignes_trop_longues: r.lectures.lignes_trop_longues }));
  if (r.lectures.lignes_illisibles) L.push(`  ATTENTION — ${r.lectures.lignes_illisibles} ligne(s) de JSON illisible(s), sautée(s)`);
  L.push("");
  L.push(`${g("usage", 42)}${d("tours", 6)}${d("durée méd.", 11)}${d("refusés %", 10)}${d("attente méd.", 13)} |${d("demandes", 9)}${d("durée méd.", 11)}${d("durée q90", 10)}${d("reprises méd.", 14)}${d("1er coup %", 11)}`);
  const ligne = (nom, u) => L.push(`${g(nom, 42)}${d(u.tours, 6)}${d(nb(u.duree_min.mediane), 11)}${d(nb(u.refus_fin_de_tour.pct_tours), 10)}${d(nb(u.attente_humain_min.mediane), 13)} |${d(u.demandes.n, 9)}${d(nb(u.demandes.duree_min.mediane), 11)}${d(nb(u.demandes.duree_min.q90), 10)}${d(nb(u.demandes.reprises_mediane), 14)}${d(nb(u.demandes.acceptees_au_premier_coup_pct), 11)}`);
  for (const u of [...r.usages].sort((a, b) => b.tours - a.tours)) ligne(u.libelle, u);
  ligne("ensemble des tours", r.ensemble);
  L.push("durées en minutes ; refusés : part des tours refusés au moins une fois en fin de tour ; attente : de la fin du tour au message suivant ; 1er coup : demandes sans reprise.");
  L.push(`messages qui sont un sélecteur ou un accord : ${r.ensemble.messages_selecteur_ou_accord} sur ${r.ensemble.tours} tours.`);
  L.push("Limites :");
  for (const l of r.limites) L.push(`  - ${l}`);
  return L.join("\n");
}

// ───────────────────────── la ligne de commande ─────────────────────────

export function executer(argv, env = process.env, maison = undefined, maintenant = Date.now()) {
  const a = { jours: 30, depuis: null, jusqua: null, transcripts: [], json: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    const val = () => { const v = argv[++i]; if (v === undefined || v.startsWith("--")) throw new Error(`${x} attend une valeur`); return v; };
    try {
      if (x === "--jours") a.jours = Number(val());
      else if (x === "--depuis") a.depuis = val();
      else if (x === "--jusqua") a.jusqua = val();
      else if (x === "--transcripts") a.transcripts.push(val());
      else if (x === "--json") a.json = true;
      else return { code: 2, sortie: `relever-usages : option inconnue : ${x}` };
    } catch (e) { return { code: 2, sortie: `relever-usages : ${e.message}` }; }
  }
  const fin = a.jusqua ? Date.parse(a.jusqua) : maintenant;
  const debut = a.depuis ? Date.parse(a.depuis) : fin - a.jours * 86400000;
  if (!Number.isFinite(a.jours) || a.jours <= 0 || !Number.isFinite(fin) || !Number.isFinite(debut) || debut >= fin) {
    return { code: 2, sortie: "relever-usages : --jours attend un nombre positif, --depuis et --jusqua une date ISO, la première avant la seconde" };
  }
  const dossiers = a.transcripts.length ? a.transcripts : dossiersParDefaut(env, maison);
  const r = relever({ dossiers, depuis: debut, jusqu: fin });
  const code = r.lectures.transcriptions_lues === 0 ? 1 : 0;
  return { code, sortie: a.json ? JSON.stringify(r, null, 1) : formaterTexte(r) };
}

const lanceEnDirect = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (lanceEnDirect) {
  const r = executer(process.argv.slice(2));
  console.log(r.sortie);
  process.exit(r.code);
}
