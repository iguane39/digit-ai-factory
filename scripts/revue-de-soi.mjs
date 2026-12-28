#!/usr/bin/env node
/**
 * revue-de-soi.mjs — LA REVUE DE SOI HEBDOMADAIRE DE LA FACTORY : LES CAPTEURS DU PILOT JOUÉS ENSEMBLE, UN RELEVÉ DATÉ COMPARÉ À CELUI
 * D'AVANT DU MÊME POSTE, ET 5 CANDIDATS AU PLUS PAR REVUE, TIRÉS DE RÈGLES ÉCRITES (TF-3346, ACT-15 du diagnostic « SWOT Actions de la
 * Factory » du 23/12/2026 ; décision du porteur D-324 (c) du 24/12/2026, réponse « 324c »).
 *
 * LA DÉCISION, mot pour mot (option (c) de D-324) : « Le script inscrit aussi 5 candidats au plus par revue, chacun avec sa fiche de
 * décision ; 4 revues d'essai, puis 1 tour de modèle joué à la main ; la planification d'un tour de modèle chaque lundi se décide à part,
 * le 22/02/2027 ». Coût déclaré : « Aucun appel de modèle pour le script ». Retour arrière : « écarter les candidats et retirer
 * l'écriture du script ». Spécification : `output/03-etudes/Digit-AI - Étude - Revue de soi hebdomadaire de la Factory - 20261223d.md`
 * (option O2 de sa section 4, sections « Les bornes retenues » et « Contraintes et non-objectifs »).
 *
 * LE FAIT. Le 23/12/2026, 2,2 % des sujets du registre naissaient de l'observation de la Factory par elle-même (12 sur 538 en 30 jours,
 * M-29 du diagnostic, rapporté) ; 15 mécanismes d'observation existaient, aucun ne les lisait ensemble et aucun n'écrivait seul au registre.
 *
 * CE QU'IL FAIT, dans l'ordre :
 *   1. il juge sa table de règles, `references/REVUE-DE-SOI.json` (datée, sourcée) : une table invalide n'inscrit rien (exit 2) ;
 *   2. il joue les capteurs existants du pilot EN PARALLÈLE, chacun en processus fils sous son délai (`CAPTEURS` ci-dessous) ;
 *   3. il lit le registre et son archive, et le journal de ses revues, un fichier par poste, à ajout seul :
 *      `todo/observabilite/revue-de-soi-<poste>.jsonl` ; la revue suivante du poste compare son relevé à la dernière ligne de ce fichier ;
 *   4. il applique les règles : une règle tire un signal d'une mesure lue, jamais d'une mesure absente ; un signal devient candidat quand
 *      il est franchi sur le nombre de relevés de suite que la règle exige, 2 au moins pour une règle d'indicateur ;
 *   5. il garde : 5 candidats inscrits au plus par revue ; aucun candidat sans fiche de décision complète (celle que `todo/revue-hebdo.mjs`
 *      exige) ; pause de l'inscription après 2 revues de suite sans aucun candidat tranché ; arrêt quand moins de 1 candidat tranché sur 2
 *      est retenu à 30 jours ; une clé déjà portée au registre par un sujet candidat, décidé, en cours ou écarté retient le candidat. Un sujet
 *      né d'ailleurs porte une clé par une mise à jour `revue_de_soi: { cles: [...] }` : il retient le candidat de même, sans compter pour la pause ni l'arrêt ;
 *   6. il inscrit les candidats par `todo/journaliser.mjs`, seul écrivain du registre, puis ajoute la ligne du relevé au journal du poste ;
 *   7. il rend le relevé lisible, une page, sur la sortie standard, et dans le fichier que `--sortie` nomme ;
 *   8. depuis la 1.1.0 (TF-3508, D-337 (a) du 28/12/2026), le relevé et le journal portent 3 grandeurs gardiennes, lues sans seuil
 *      (`GARDIENNES` plus bas) : aucune règle, aucune garde ni aucun candidat n'en dépend ;
 *   9. depuis la 1.2.0 (TF-3509, D-344 (a) du 28/12/2026), le relevé et le journal nomment 2 contrôles, lus au titre des sujets
 *      (`CONTROLES` plus bas) : aucun candidat n'en naît, le tour de modèle joué après la 4e revue d'essai fait la proposition.
 *
 * LES DÉFINITIONS DE L'ÉTUDE (section « Les bornes retenues »). « Tranché » : un candidat sorti de `candidat` (statut `decide`, `en_cours`,
 * `corrige` ou `ecarte`). « Retenu » : `decide`, `en_cours` ou `corrige`. « À 30 jours » : le statut d'un candidat 30 jours après sa
 * création, lu dans l'historique du registre ; un candidat plus jeune n'est pas compté. L'arrêt se calcule sur les seuls candidats tranchés ;
 * sans candidat tranché, il ne se calcule pas. La part des candidats restés sans réponse se rend à côté, jamais contre la revue.
 * LA PAUSE compte les 2 dernières revues DU POSTE, la courante comprise : une revue est « sans candidat tranché » quand un candidat de la
 * revue de soi attendait sa réponse depuis la revue d'avant et qu'aucun n'a été tranché entre les deux. Elle se lève dès qu'un candidat est
 * tranché. LA FENÊTRE de lecture est de 30 jours glissants : elle est passée à chaque capteur qui en prend une, et elle borne les comptes
 * tirés du registre.
 *
 * BORNES TENUES (déclarées ici, chacune prouvée par `scripts/revue-de-soi.test.mjs`) :
 *   · le script n'ouvre aucune transcription de session et n'appelle aucun modèle. Les 3 capteurs qui lisent des transcriptions
 *     (`indicateurs-agents.mjs`, `mesurer-refus-fin-de-tour.mjs`, `relever-usages.mjs`) se jouent tels quels sous leur délai ; un délai dépassé arrête le capteur
 *     et ses descendants par leur PID (`scripts/processus-par-pid.mjs`), le relevé le dit, et la revue continue ;
 *   · il n'applique rien : il ne modifie ni oracle, ni règle, ni seuil, ni produit. Il n'écrit que son journal et, par
 *     `todo/journaliser.mjs`, ses candidats. Les 2 capteurs qui écrivent une vue (`todo/generer-recidives.mjs`,
 *     `scripts/indicateurs-agents.mjs`) l'écrivent dans un dossier jetable du dossier temporaire, effacé à la fin, jamais dans le dépôt ;
 *   · il ne prépare pas le lot des produits (ACT-18) et ne lit pas le dehors (ACT-19) ;
 *   · un capteur absent ou en échec ne fait pas échouer la revue : le relevé le nomme, et aucune règle ne tire un candidat de lui ;
 *   · le pilot est public : d'un capteur, le relevé et le journal ne gardent que des nombres et des identifiants à vocabulaire contrôlé
 *     (forge du parc, outil du référentiel, TF-nnnn, D-n, indicateur, classe) ; un objet hors du motif de sa règle est écarté sans être écrit.
 *
 * Usage :
 *   node scripts/revue-de-soi.mjs [--essai] [--sortie <fichier>] [--json]
 *        joue la revue ; `--essai` rend tout ce qui serait écrit (les créations, par `journaliser.mjs --essai`, et la ligne du journal) sans
 *        rien écrire au registre ni au journal ;
 *   node scripts/revue-de-soi.mjs --etat [--json]
 *        ne joue rien : la ligne d'ouverture (revue due ou non, rang de la revue d'essai, pause, arrêt) ;
 *   node scripts/revue-de-soi.mjs --verifier-regles [--json]
 *        juge la table de règles sans rien jouer.
 *   Options de recette : --racine <pilot> · --regles <fichier> · --registre <TODO.jsonl> (archive : le TODO-ARCHIVE.jsonl voisin) ·
 *   --dossier-journaux <dossier> · --poste <nom> · --maintenant <instant ISO> · --sorties-capteurs <dossier> (des sorties fabriquées,
 *   `<capteur>.json`, lues à la place des capteurs joués).
 * Exit : 0 revue rendue, avec ou sans candidat · 1 inscription refusée par journaliser.mjs · 2 usage, ou table de règles invalide.
 *
 * NON JUGÉ (déclaré) : la justesse d'un candidat et de son score, revus à la décision ; un sujet ouvert par une autre voie sur le même objet,
 * sans la clé de la revue de soi, ne retient pas le candidat ; 2 postes qui inscrivent la même clé avant d'avoir synchronisé leur registre
 * (le relevé suivant compte les doublons de clé) ; un relevé dont le capteur manquait rompt la suite des relevés de ses signaux ; un sujet
 * archivé ne retient plus sa clé (la consigne nomme candidat, décidé, en cours et écarté) ; la part des sujets nés de l'auto-observation au
 * sens large (M-29), mesurée par un script jetable du diagnostic : le relevé ne rend que la part des sujets nés de la revue de soi.
 */
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { hostname, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { instantAvecFuseau } from "./avancement.mjs";
import { arreter } from "./processus-par-pid.mjs";
import { lireReferentiel as lireOutilsAttendus } from "./lib-outils-attendus.mjs";
import { manques, MOTIFS_HUMAINS } from "../todo/revue-hebdo.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
export const PILOT_ICI = resolve(ICI, "..");
export const VERSION = "1.2.0";
export const SCHEMA_TABLE = "pilot/revue-de-soi@1";
export const SCHEMA_LIGNE = "pilot/revue-de-soi-releve@1";
export const TABLE = join(PILOT_ICI, "references", "REVUE-DE-SOI.json");
export const DOSSIER_JOURNAUX = join(PILOT_ICI, "todo", "observabilite");
const JOUR_MS = 86400000;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Les bornes de l'étude, section « Les bornes retenues », figées : « une borne de l'étude ne se change pas » (consigne du lot). Elles ne
 * vivent pas dans la table, qui porte les règles : une borne relevée dans un fichier de données serait la première à céder.
 */
export const BORNES = Object.freeze({
  plafond: 5,              // « Plafond de candidats par revue » : 5, celui des pistes d'agents de l'œil critique
  releves_indicateur: 2,   // « Relevés avant un candidat d'indicateur » : seuil franchi sur 2 relevés de suite
  pause_apres: 2,          // « Pause de l'inscription des candidats » : après 2 revues de suite sans aucun candidat tranché
  arret_part_min: 0.5,     // « Seuil d'arrêt » : moins de 1 candidat tranché sur 2 retenu
  arret_age_j: 30,         // « à 30 jours »
  fenetre_j: 30,           // « Fenêtre de lecture » : 30 jours glissants
  revues_essai: 4,         // « Revues d'essai avant la planification » : 4
  cadence_j: 7,            // « Cadence » : 1 revue par semaine, le lundi
});
/** Les statuts d'un sujet qui retiennent un candidat de même clé (consigne : candidat, décidé, en cours ou écarté). */
export const RETIENNENT = new Set(["candidat", "decide", "en_cours", "ecarte"]);
export const TRANCHES = new Set(["decide", "en_cours", "corrige", "ecarte"]);
export const RETENUS = new Set(["decide", "en_cours", "corrige"]);
export const NATURES_REGLE = ["indicateur", "echeance", "constat"];
/** Les statuts d'un candidat au journal qui le remettent en tête de la revue suivante du poste. */
const EN_ATTENTE = new Set(["reporte", "suspendu", "non_inscrit"]);

/** Le nom du poste dans un nom de fichier : la normalisation de `nomPoste` de `rejouer-preuves-forges.mjs` et de `relever-couts.mjs`. */
export const nomPoste = (nom = hostname()) => String(nom).replace(/[^A-Za-z0-9_-]/g, "-");
export const journalDuPoste = (dossier, poste) => join(dossier, `revue-de-soi-${poste}.jsonl`);

const pad = (n) => String(n).padStart(2, "0");
export const jourLocal = (d) => { const x = new Date(d); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
const num = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const virgule = (x, d = 1) => (Number.isFinite(x) ? (Math.round(x * 10 ** d) / 10 ** d).toString().replace(".", ",") : "?");
const pour100 = (x) => (Number.isFinite(x) ? `${virgule(x * 100, 1)} %` : "non calculable");
const enSlash = (p) => String(p).replace(/\\/g, "/");
// Un texte libre cité dans une fiche : sans accent grave (la fiche l'encadre des siens), coupé à un mot, la coupe dite. Le 24/12/2026, une mesure coupée à 200 caractères finissait au
// milieu d'un mot, sur un accent grave orphelin : le lecteur ne pouvait pas la rejouer.
const abreger = (s, n = 200) => { const t = String(s).replace(/`/g, "'").replace(/\s+/g, " ").trim(); if (t.length <= n) return t; const c = t.slice(0, n); return `${c.slice(0, Math.max(c.lastIndexOf(" "), n - 40)).trimEnd()} […]`; };
const lignesJson = (f) => { if (!f || !existsSync(f)) return []; return readFileSync(f, "utf8").split(/\r?\n/).filter((l) => l.trim()).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } }); };

/** Le vocabulaire contrôlé des objets : un objet de signal qui ne s'y lit pas est écarté sans être écrit (le pilot est public). */
export const MOTIFS = Object.freeze({
  forge: /^digit-ai-(?:factory|forge-[a-z0-9]+(?:-[a-z0-9]+)*)$/,
  outil: /^[A-Za-z0-9][A-Za-z0-9._+-]{0,39}$/,
  sujet: /^TF-\d{4}$/,
  decision: /^D-\d{1,4}$/,
  indicateur: /^P\d{1,2}-[a-z]{1,20}$/,
  classe: /^[a-z0-9][a-z0-9-]{0,119}$/,
});
const VERDICTS_PREUVE = ["PASS", "FAIL", "PREREQUIS_ABSENT", "DELAI"];

/**
 * Les récidives par classe, lues dans la section 1 de la vue que `generer-recidives.mjs` écrit (colonnes Classe et Récidives seulement, jamais
 * la colonne des produits). `classes` : les clés de `todo/CLASSES.json` ; une ligne dont la clé n'y est pas est écartée.
 */
export function recidivesParClasse(md, classes = null) {
  const lignes = String(md).split(/\r?\n/);
  const debut = lignes.findIndex((l) => /^\|\s*Classe\s*\|\s*Famille\s*\|\s*Items\s*\|\s*Fondateurs\s*\|\s*Récidives\s*\|/.test(l));
  if (debut < 0) throw new Error("section 1 « Récidives par classe » introuvable dans la vue");
  const par = {};
  for (const l of lignes.slice(debut + 2)) {
    if (!l.startsWith("|")) break;
    const m = /^\|\s*`([^`]+)`\s*\|[^|]*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|/.exec(l);
    if (m && MOTIFS.classe.test(m[1]) && (!classes || classes.has(m[1])) && Number(m[4]) > 0) par[m[1]] = Number(m[4]);
  }
  return par;
}

/**
 * LES CAPTEURS : des scripts existants du pilot, joués tels quels. `argv` rend les arguments (le contexte porte la racine, la fenêtre et le
 * dossier jetable) ; `lire` ne garde de leur sortie que des nombres et des identifiants à vocabulaire contrôlé ; `pourJournal` retire ce que
 * le journal, publié, n'a pas à porter ; `chiffres` rend les 2 ou 3 nombres que le relevé compare à celui d'avant. Les délais sont posés
 * d'après les durées mesurées le 24/12/2026 sur le poste du lot (rapport de swot-c10), avec la marge de la charge.
 */
export const CAPTEURS = Object.freeze({
  "preuves-forges": {
    libelle: "preuves propres des forges", script: "scripts/rejouer-preuves-forges.mjs", transcriptions: false, delaiS: 120, codes: [0],
    argv: () => ["--etat", "--json"],
    lire: ({ stdout }) => {
      const o = JSON.parse(stdout);
      if (!Array.isArray(o?.forges)) throw new Error("sortie sans liste « forges »");
      return { a_jour: num(o.a_jour), total: num(o.total), lignes_illisibles: num(o.lignes_illisibles),
        forges: o.forges.filter((f) => MOTIFS.forge.test(String(f?.forge))).map((f) => ({ forge: f.forge,
          verdict: VERDICTS_PREUVE.includes(f.dernier?.verdict) ? f.dernier.verdict : null, age_j: num(f.dernier?.age_j), pass_age_j: num(f.dernier_pass?.age_j) })) };
    },
    chiffres: (m) => ({ "forges à preuve à jour": m.a_jour, "forges du parc": m.total }),
  },
  "outils-attendus": {
    libelle: "outils attendus au chemin du poste", script: "scripts/lib-outils-attendus.mjs", transcriptions: false, delaiS: 120, codes: [0],
    argv: () => ["--json"],
    // Un nom d'outil ne se garde que s'il est au référentiel `references/OUTILS-ATTENDUS.json` : le vocabulaire est celui du pilot.
    lire: ({ stdout }, c) => {
      const o = JSON.parse(stdout);
      if (!Array.isArray(o?.absents) || !Array.isArray(o?.presents)) throw new Error("sortie sans listes « presents » et « absents »");
      const connus = new Set((c?.outilsAttendus?.outils || []).map((x) => x?.nom));
      if (!connus.size) throw new Error("référentiel references/OUTILS-ATTENDUS.json illisible : aucun nom d'outil ne se contrôle");
      return { presents: o.presents.length, absents: o.absents.filter((n) => MOTIFS.outil.test(String(n)) && connus.has(n)), hors_referentiel: o.absents.filter((n) => !connus.has(n)).length };
    },
    chiffres: (m) => ({ "outils absents": m.absents.length, "outils présents": m.presents }),
  },
  "revues-datees": {
    libelle: "revues datées des sujets", script: "todo/revues-datees.mjs", transcriptions: false, delaiS: 120, codes: [0],
    argv: (c) => ["--jour", c.jour, "--registre", c.registre],
    lire: ({ stdout }) => {
      const o = JSON.parse(stdout);
      if (!Array.isArray(o?.dues)) throw new Error("sortie sans liste « dues »");
      return { dues: o.dues.filter((d) => MOTIFS.sujet.test(String(d?.id)) && DATE.test(String(d?.revue_le)))
        .map((d) => ({ id: d.id, revue_le: d.revue_le, commande: typeof d.commande === "string" ? abreger(d.commande) : null })), a_venir: Array.isArray(o.a_venir) ? o.a_venir.length : null };
    },
    pourJournal: (m) => ({ ...m, dues: m.dues.map(({ id, revue_le }) => ({ id, revue_le })) }),
    chiffres: (m) => ({ "revues dues": m.dues.length, "revues à venir": m.a_venir }),
  },
  "goulots": {
    libelle: "goulots de décision", script: "scripts/revue-goulots.mjs", transcriptions: false, delaiS: 120, codes: [0, 1],
    argv: (c) => [c.racine, "--json", "--depuis", c.depuisIso],
    lire: ({ stdout }) => {
      const o = JSON.parse(stdout.slice(stdout.indexOf("{")));
      if (!Array.isArray(o?.goulots) || !o.mesures) throw new Error("sortie sans goulots ni mesures");
      const d = o.mesures.decisions || {};
      return { tranchees: num(d.tranchees), ouvertes: num(d.ouvertes), latence_mediane_min: num(d.latence_mediane_min), a_appliquer: Array.isArray(o.a_appliquer) ? o.a_appliquer.length : null,
        goulots_agent: num(o.mesures.goulots_par_famille?.agent),
        en_attente: o.goulots.filter((g) => g?.famille === "decision" && (g.etat === "ouverte" || g.etat === "réversible échue") && MOTIFS.decision.test(String(g.objet)))
          .map((g) => ({ decision: g.objet, etat: g.etat, attente_min: num(g.attente_min) })) };
    },
    chiffres: (m) => ({ "décisions ouvertes": m.ouvertes, "latence médiane (min)": m.latence_mediane_min, "agents au-delà de 90 min": m.goulots_agent }),
  },
  "recidives": {
    libelle: "récidives par classe", script: "todo/generer-recidives.mjs", transcriptions: false, delaiS: 120, codes: [0], fichiers: ["RECIDIVES.md"],
    argv: (c) => ["--sortie", join(c.jetable, "RECIDIVES.md"), "--json", join(c.jetable, "recidives.json")],
    lire: ({ stdout, fichiers }, c) => {
      const o = JSON.parse(stdout.slice(stdout.indexOf("{")));
      if (typeof fichiers?.["RECIDIVES.md"] !== "string") throw new Error("vue RECIDIVES.md absente du dossier jetable");
      if (!c?.classes) throw new Error("référentiel todo/CLASSES.json illisible : aucune clé de classe ne se contrôle");
      return { recidives: num(o.recidives), items_classes: num(o.items_classes), stock_candidats: num(o.stock_candidats), stock_decides_non_clos: num(o.stock_decides_non_clos),
        par_classe: recidivesParClasse(fichiers["RECIDIVES.md"], c.classes) };
    },
    chiffres: (m) => ({ "récidives au registre": m.recidives, "candidats en attente": m.stock_candidats }),
  },
  "indicateurs-agents": {
    // Mesuré le 24/12/2026 : rien rendu en 900 s sur le poste du lot, 2 fois (il relit les transcriptions de tous les profils). L'attendre 900 s faisait durer la revue 15 minutes pour une mesure
    // absente : la revue l'attend 180 s, puis le dit. La règle qui le lit n'est pas jugée tant qu'il ne rend rien dans ce délai.
    libelle: "indicateurs des agents", script: "scripts/indicateurs-agents.mjs", transcriptions: true, delaiS: 180, codes: [0],
    argv: (c) => ["--json", "--jours", String(c.fenetreJ), "--page", join(c.jetable, "indicateurs-agents.md")],
    // Un identifiant d'indicateur ne se garde que s'il est au référentiel `references/INDICATEURS-AGENTS.json`.
    lire: ({ stdout }, c) => {
      const o = JSON.parse(stdout);
      if (!Array.isArray(o?.seuils_franchis) || !o.seuils) throw new Error("sortie sans seuils franchis");
      if (!c?.indicateurs) throw new Error("référentiel references/INDICATEURS-AGENTS.json illisible : aucun identifiant d'indicateur ne se contrôle");
      const unites = new Map((o.paires || []).flatMap((p) => [p?.delai, p?.qualite]).filter(Boolean).map((q) => [q.id, q.unite]));
      return { verdict: ["ALERTE", "TENU", "NON_EVALUE"].includes(o.verdict) ? o.verdict : null, franchis: num(o.seuils.franchis), tenus: num(o.seuils.tenus), non_evalues: num(o.seuils.non_evalues),
        seuils_franchis: o.seuils_franchis.filter((s) => MOTIFS.indicateur.test(String(s?.id)) && c.indicateurs.has(s.id))
          .map((s) => ({ id: s.id, libelle: String(s.libelle || "").slice(0, 120), valeur: num(s.valeur), plancher: num(s.plancher), n: num(s.n), unite: typeof unites.get(s.id) === "string" ? unites.get(s.id) : null })) };
    },
    pourJournal: (m) => ({ ...m, seuils_franchis: m.seuils_franchis.map(({ id, valeur, plancher, n }) => ({ id, valeur, plancher, n })) }),
    chiffres: (m) => ({ "seuils franchis": m.franchis, "seuils tenus": m.tenus }),
  },
  "refus-fin-de-tour": {
    // Mesuré le 24/12/2026 : 56,9 s sur 1 931 transcriptions.
    libelle: "refus de fin de tour", script: "scripts/mesurer-refus-fin-de-tour.mjs", transcriptions: true, delaiS: 300, codes: [0],
    argv: (c) => ["--depuis", c.depuisJour, "--json"],
    lire: ({ stdout }) => {
      const o = JSON.parse(stdout);
      if (o?.outil !== "mesurer-refus-fin-de-tour") throw new Error("sortie d'un autre outil");
      return { refus: num(o.refus), par_semaine: num(o.par_semaine), reference_par_semaine: num(o.reference_par_semaine), fins_de_tour_jugees: num(o.fins_de_tour_jugees),
        taux_de_refus_pct: num(o.taux_de_refus_pct), transcriptions_lues: num(o.lectures?.transcriptions_lues), transcriptions_sautees: Array.isArray(o.lectures?.sautes) ? o.lectures.sautes.length : null };
    },
    chiffres: (m) => ({ "refus par 7 jours": m.par_semaine, "taux de refus (%)": m.taux_de_refus_pct }),
  },
  "premier-coup-juste": {
    libelle: "premier coup juste", script: "scripts/premier-coup-juste.mjs", transcriptions: false, delaiS: 120, codes: [0],
    argv: (c) => ["--json", "--depuis", c.depuisMois],
    lire: ({ stdout }) => {
      const o = JSON.parse(stdout);
      if (!Array.isArray(o?.mois)) throw new Error("sortie sans liste « mois »");
      return { mois: o.mois.slice(-2).map((m) => ({ mois: /^\d{4}-\d{2}$/.test(String(m?.mois)) ? m.mois : null, remis: num(m?.remis), repris_intention: num(m?.repris_intention), premier_coup_juste: num(m?.premier_coup_juste) })) };
    },
    chiffres: (m) => { const d = m.mois.at(-1); return d ? { [`premier coup juste ${d.mois}`]: d.premier_coup_juste, [`remis ${d.mois}`]: d.remis } : {}; },
  },
  "usages": {
    // Mesuré le 28/12/2026 : 12,4 s sur 680 transcriptions. Aucune règle ne lit ce capteur : il sert la seule grandeur gardienne « tours refusés » (D-337 (a)).
    libelle: "usages et tours refusés", script: "scripts/relever-usages.mjs", transcriptions: true, delaiS: 180, codes: [0],
    argv: (c) => ["--jours", String(c.fenetreJ), "--json"],
    lire: ({ stdout }) => {
      const o = JSON.parse(stdout);
      if (o?.outil !== "relever-usages" || !o.ensemble) throw new Error("sortie d'un autre outil, ou sans « ensemble »");
      return { tours: num(o.ensemble.tours), tours_refuses: num(o.ensemble.refus_fin_de_tour?.tours_refuses), pct_tours_refuses: num(o.ensemble.refus_fin_de_tour?.pct_tours), transcriptions_lues: num(o.lectures?.transcriptions_lues) };
    },
    chiffres: (m) => ({ "tours refusés (%)": m.pct_tours_refuses, "tours": m.tours }),
  },
});

/**
 * LES GRANDEURS GARDIENNES (TF-3508, décision du porteur D-337 (a) du 28/12/2026, réponse « 337a ») : « Des grandeurs gardiennes, lues à
 * chaque revue, sans seuil. Chaque relevé montre les 3 grandeurs, leur écart à la revue d'avant et à la base du 23/12. […] Aucun arrêt ni
 * reconduite n'en dépend ». Elles se LISENT : aucune règle, aucune garde, aucun candidat ne naît d'elles, et la recette le prouve.
 * La base est celle du diagnostic « SWOT Actions de la Factory » 20261223e (M-05, M-32, M-33), figée ici comme une borne : un fait daté,
 * pas un réglage. Les définitions, figées elles aussi :
 *   · tours refusés (M-05) : part des tours refusés au moins une fois en fin de tour, sur la fenêtre de la revue, lue au capteur « usages »
 *     (`node scripts/relever-usages.mjs --jours 30 --json`, `ensemble.refus_fin_de_tour.pct_tours`). La base du 23/12 vient du script
 *     jetable que ce capteur a repris : définitions proches, pas identiques ;
 *   · récidives (M-32) : part des créations du registre et de son archive, datées dans la fenêtre de la revue (`date_demande`, sinon `ts`),
 *     qui portent un `recidive_de` non vide ;
 *   · faux positifs (M-33) : nombre de créations de classe « oracle-faux-positif » datées dans les 90 derniers jours.
 * L'âge d'une création se compte en jours entiers entre sa date et le jour de la revue, comme le script du diagnostic ; une date dans le
 * futur ne compte pas. Un numéro présent au registre et à l'archive compte 1 fois. Ce compte diffère de `registre.sujets_crees_fenetre`,
 * qui date une création par son horodatage : le relevé le dit sous le tableau.
 */
export const GARDIENNES = Object.freeze({
  decision: "D-337 (a) du 28/12/2026",
  classe: "oracle-faux-positif",
  fenetre_classe_j: 90,
  base: Object.freeze({ date: "2026-12-23", tours_refuses_pct: 30.1, recidives_pct: 26.5, faux_positifs_90j: 192 }),
});
export function grandeursGardiennes({ registre, archive = join(dirname(registre), "TODO-ARCHIVE.jsonl"), jour, usages = null, classes = null, bornes = BORNES } = {}) {
  const J0 = Date.parse(`${jour}T00:00:00Z`);
  const age = (c) => Math.round((J0 - Date.parse(`${String(c.date_demande || c.ts).slice(0, 10)}T00:00:00Z`)) / JOUR_MS);
  const creations = new Map();
  for (const f of [archive, registre]) for (const e of lignesJson(f)) if (e?.ev === "creation" && e.id) creations.set(e.id, e);
  let crees = 0, recidives = 0, fauxPositifs = 0;
  const parClasse = {};
  for (const c of creations.values()) {
    const a = age(c);
    if (!Number.isFinite(a) || a < 0) continue;   // une date dans le futur est une erreur de saisie : hors de toute fenêtre
    if (a <= bornes.fenetre_j) { crees++; const v = c.recidive_de; if (v && (!Array.isArray(v) || v.length)) recidives++; }
    if (a <= GARDIENNES.fenetre_classe_j && typeof c.classe === "string") { parClasse[c.classe] = (parClasse[c.classe] || 0) + 1; if (c.classe === GARDIENNES.classe) fauxPositifs++; }
  }
  // La classe la plus fréquente ne se nomme que si sa clé est au référentiel des classes : le vocabulaire est celui du pilot.
  const premiere = Object.entries(parClasse).filter(([k]) => MOTIFS.classe.test(k) && (!classes || classes.has(k))).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0] || null;
  return {
    tours_refuses_pct: num(usages?.pct_tours_refuses), tours_refuses: num(usages?.tours_refuses), tours: num(usages?.tours),
    recidives_pct: crees ? Math.round((1000 * recidives) / crees) / 10 : null, recidives, creations_fenetre: crees,
    faux_positifs_90j: fauxPositifs, classe_premiere_90j: premiere ? { cle: premiere[0], n: premiere[1] } : null,
  };
}

/**
 * LES CONTRÔLES NOMMÉS (TF-3509, décision du porteur D-344 (a) du 28/12/2026, réponse « 344a ») : « Le script nomme, le tour de modèle
 * propose. Chaque relevé nomme le contrôle le plus cité au titre des faux positifs sur 30 jours, et le plus cité au titre toutes classes
 * sur 90 jours, avec la part des titres lus. Aucun candidat n'en naît. » La lecture est FIGÉE, celle de l'étude
 * `output/03-etudes/Digit-AI - Étude - Règle à l origine d un sujet du registre - 20261228d.md` :
 *   · le motif lit, dans le TITRE d'une création, un nom de fichier commençant par « oracle- », « hook- », « run- » ou « lib- », ou une
 *     règle numérotée S ou R ; un titre que le motif ne lit pas n'est pas compté, et la part des titres lus le dit ;
 *   · un contrôle se compte au fichier, sauf le juge des restitutions, compté 1 fois sur ses 2 fichiers ;
 *   · un titre compte 1 fois pour chaque contrôle qu'il nomme ; l'âge et le dédoublonnage sont ceux des grandeurs gardiennes.
 * Un titre qui nomme un contrôle ne prouve pas que son verdict a produit le sujet : hors de la classe des faux positifs, le sujet peut
 * demander de l'étendre. Le script COMPTE ; il ne juge aucun contrôle, et aucune règle de la table ne lit ces comptes.
 */
export const CONTROLES = Object.freeze({
  decision: "D-344 (a) du 28/12/2026",
  motifs: Object.freeze([/\b((?:oracle|hook|lib|run)-[a-z0-9]+(?:-[a-z0-9]+)*)/g, /\b(S\d{1,3})\b/g, /\b(R-\d{1,3})\b/g]),
  reunis: Object.freeze({ nom: "juge des restitutions", fichiers: Object.freeze(["hook-restitution", "oracle-synthese"]) }),
  fenetre_faux_positifs_j: 30,
  fenetre_toutes_classes_j: 90,
});
export function controlesNommes({ registre, archive = join(dirname(registre), "TODO-ARCHIVE.jsonl"), jour } = {}) {
  const J0 = Date.parse(`${jour}T00:00:00Z`);
  const age = (c) => Math.round((J0 - Date.parse(`${String(c.date_demande || c.ts).slice(0, 10)}T00:00:00Z`)) / JOUR_MS);
  const creations = new Map();
  for (const f of [archive, registre]) for (const e of lignesJson(f)) if (e?.ev === "creation" && e.id) creations.set(e.id, e);
  const lus = (c) => {
    const v = new Set();
    for (const re of CONTROLES.motifs) for (const m of String(c.titre || "").matchAll(re)) v.add(CONTROLES.reunis.fichiers.includes(m[1]) ? CONTROLES.reunis.nom : m[1]);
    return v;
  };
  const lecture = (fenetre, garder) => {
    const par = {};
    let sujets = 0, titresLus = 0;
    for (const c of creations.values()) {
      const a = age(c);
      if (!Number.isFinite(a) || a < 0 || a > fenetre || !garder(c)) continue;
      sujets++;
      const v = lus(c);
      if (v.size) titresLus++;
      for (const x of v) par[x] = (par[x] || 0) + 1;
    }
    const rangs = Object.entries(par).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    return { fenetre_j: fenetre, sujets, titres_lus: titresLus, controles_distincts: rangs.length,
      premier: rangs[0] ? { nom: rangs[0][0], n: rangs[0][1] } : null, a_egalite: rangs[0] ? rangs.filter(([, n]) => n === rangs[0][1]).length - 1 : 0 };
  };
  return {
    faux_positifs: lecture(CONTROLES.fenetre_faux_positifs_j, (c) => c.classe === GARDIENNES.classe),
    toutes_classes: lecture(CONTROLES.fenetre_toutes_classes_j, () => true),
  };
}

const jours = (x) => virgule(x, 1);
/**
 * LES INDICATEURS : ce qu'une règle lit dans la mesure d'un capteur. `tirer` rend les seuls signaux FRANCHIS au seuil de la règle, chacun
 * avec son objet (contrôlé par `motif`), sa valeur, son poids (le rang entre signaux d'une même règle) et les champs que les modèles de la
 * table peuvent citer (`champs`, la liste fermée que le juge de la table vérifie).
 */
export const INDICATEURS = Object.freeze({
  "preuves-forges": {
    forge_sans_preuve_a_jour: {
      motif: MOTIFS.forge, champs: ["etat", "verdict", "age_j"], cible: "objet",
      tirer: (m, r) => m.forges.filter((f) => f.verdict !== "PASS" || !(f.age_j < r.seuil.valeur)).map((f) => ({
        objet: f.forge, valeur: f.pass_age_j, poids: f.verdict && f.verdict !== "PASS" ? 1000 : (f.age_j ?? 999),
        champs: { verdict: f.verdict ?? "aucun", age_j: f.age_j === null ? "?" : jours(f.age_j),
          etat: !f.verdict ? "aucune preuve datée au journal"
            : f.verdict !== "PASS" ? `dernier verdict ${f.verdict} il y a ${jours(f.age_j)} j, ${f.pass_age_j === null ? "aucun PASS au journal" : `dernier PASS il y a ${jours(f.pass_age_j)} j`}`
            : `dernier PASS il y a ${jours(f.age_j)} j` } })),
    },
  },
  "outils-attendus": {
    outil_absent: {
      motif: MOTIFS.outil, champs: ["forges", "consequence", "repli", "installation"], cible: "forges",
      tirer: (m, r, c) => {
        const ref = c.outilsAttendus;
        return m.absents.flatMap((nom) => {
          const o = ref?.outils?.find((x) => x?.nom === nom);
          if (!o) return [];   // hors du référentiel : le vocabulaire n'est pas contrôlé, aucun signal
          const forges = (o.forges || []).map((f) => f?.nom).filter((n) => MOTIFS.forge.test(String(n)));
          if (!forges.length) return [];
          return [{ objet: nom, valeur: 1, poids: forges.length, cible: forges,
            champs: { forges: forges.join(", "), consequence: String(o.consequence || "non écrite au référentiel").slice(0, 240), repli: String(o.repli || "aucun").slice(0, 200), installation: String(o.installation || "non écrite au référentiel").slice(0, 200) } }];
        });
      },
    },
  },
  "revues-datees": {
    revue_due: {
      // La date de revue entre dans la clé : une revue jouée puis redatée est un candidat neuf, pas un doublon.
      motif: MOTIFS.sujet, champs: ["revue_le", "retard_j", "commande"], cleChamps: ["revue_le"], cible: null,
      tirer: (m, r, c) => m.dues.map((d) => ({ ...d, retard: Math.round((Date.parse(`${c.jour}T00:00:00Z`) - Date.parse(`${d.revue_le}T00:00:00Z`)) / JOUR_MS) }))
        .filter((d) => d.retard >= r.seuil.valeur).map((d) => ({ objet: d.id, valeur: d.retard, poids: d.retard,
          champs: { revue_le: d.revue_le, retard_j: String(d.retard), commande: d.commande ? `\`${d.commande}\`` : "aucune commande écrite au sujet" } })),
    },
  },
  "goulots": {
    decision_ouverte: {
      motif: MOTIFS.decision, champs: ["etat", "attente_j", "attente_min"], cible: null,
      tirer: (m, r) => m.en_attente.filter((g) => g.attente_min > r.seuil.valeur).map((g) => ({ objet: g.decision, valeur: g.attente_min, poids: g.attente_min,
        champs: { etat: g.etat, attente_min: String(g.attente_min), attente_j: jours(g.attente_min / 1440) } })),
    },
  },
  "recidives": {
    classe_en_hausse: {
      motif: MOTIFS.classe, champs: ["total", "delta"], cible: null, lisible: (v) => `+${v}`,
      tirer: (m, r, c) => {
        const avant = c.precedent?.capteurs?.find((x) => x.id === "recidives" && x.etat === "lu")?.mesures?.par_classe;
        if (!avant || typeof avant !== "object") return [];   // sans relevé d'avant lu, aucune hausse ne se mesure
        return Object.entries(m.par_classe).map(([cle, n]) => ({ cle, n, delta: n - (Number(avant[cle]) || 0) })).filter((x) => x.delta >= r.seuil.valeur)
          .map((x) => ({ objet: x.cle, valeur: x.delta, poids: x.delta, champs: { total: String(x.n), delta: `+${x.delta}` } }));
      },
    },
  },
  "indicateurs-agents": {
    seuil_qualite_franchi: {
      motif: MOTIFS.indicateur, champs: ["libelle", "valeur_lisible", "plancher_lisible", "n"], cible: null,
      tirer: (m) => m.seuils_franchis.filter((s) => s.valeur !== null && s.plancher !== null).map((s) => {
        const lis = (v) => (s.unite === "part" ? pour100(v) : virgule(v, 2));
        return { objet: s.id, valeur: s.valeur, poids: s.plancher - s.valeur, lisible: lis,
          champs: { libelle: s.libelle || s.id, valeur_lisible: lis(s.valeur), plancher_lisible: lis(s.plancher), n: String(s.n ?? "?") } };
      }),
    },
  },
});
/** Les champs que tout modèle de la table peut citer, quelle que soit sa règle. */
export const CHAMPS_COMMUNS = ["objet", "seuil", "releves", "suite", "poste", "revue_du", "fenetre"];
const PLACEHOLDER = /\{([a-z_]+)\}/g;

/** Les textes d'un objet, à toute profondeur. */
const textes = (o) => (typeof o === "string" ? [o] : Array.isArray(o) ? o.flatMap(textes) : o && typeof o === "object" ? Object.values(o).flatMap(textes) : []);
const dateValide = (s) => DATE.test(String(s ?? "")) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;

/**
 * Juge la table de règles. Rend { erreurs, avertissements } (phrases). Une erreur interdit d'inscrire ; un avertissement se dit.
 * `classes` : les clés de `todo/CLASSES.json` (une règle qui porte une classe la prend dans le référentiel).
 */
export function jugerTable(ref, { maintenant = new Date(), classes = null } = {}) {
  const erreurs = [], avertissements = [];
  if (!ref || typeof ref !== "object" || Array.isArray(ref)) return { erreurs: ["table illisible : un objet JSON est attendu"], avertissements };
  if (ref.schema !== SCHEMA_TABLE) erreurs.push(`schema « ${ref.schema} » : « ${SCHEMA_TABLE} » attendu`);
  const jour = jourLocal(maintenant);
  for (const cle of ["date", "verifie_le", "revue_prevue"]) if (!dateValide(ref[cle])) erreurs.push(`${cle} « ${ref[cle] ?? ""} » n'est pas une date AAAA-MM-JJ`);
  if (dateValide(ref.verifie_le) && ref.verifie_le > jour) erreurs.push(`verifie_le ${ref.verifie_le} est dans le futur (jour : ${jour})`);
  if (dateValide(ref.verifie_le) && dateValide(ref.revue_prevue) && ref.revue_prevue <= ref.verifie_le) erreurs.push(`revue_prevue ${ref.revue_prevue} ne suit pas verifie_le ${ref.verifie_le}`);
  if (dateValide(ref.revue_prevue) && ref.revue_prevue < jour) avertissements.push(`revue de la table dépassée : prévue le ${ref.revue_prevue} ; relire chaque source, puis inscrire verifie_le et une nouvelle revue_prevue`);
  if (typeof ref.version !== "string" || !ref.version.trim()) erreurs.push("version absente");
  if (!Array.isArray(ref.sources) || !ref.sources.length || ref.sources.some((s) => typeof s !== "string" || !s.trim())) erreurs.push("sources : une liste non vide de phrases est attendue (loi n° 4 : une donnée volatile est sourcée)");
  const regles = Array.isArray(ref.regles) ? ref.regles : [];
  if (!Array.isArray(ref.regles) || !regles.length) { erreurs.push("regles : une liste non vide est attendue"); return { erreurs, avertissements }; }
  const ids = new Set(), rangs = new Set();
  for (const [i, r] of regles.entries()) {
    const q = typeof r?.id === "string" && r.id ? r.id : `regles[${i}]`;
    if (!/^[a-z0-9][a-z0-9-]{1,60}$/.test(String(r?.id))) erreurs.push(`${q} : id absent ou hors forme (minuscules, chiffres, tirets)`);
    if (ids.has(r?.id)) erreurs.push(`${q} : règle écrite deux fois`);
    ids.add(r?.id);
    if (!Number.isInteger(r?.rang) || r.rang < 1) erreurs.push(`${q} : rang doit être un entier positif`);
    else if (rangs.has(r.rang)) erreurs.push(`${q} : rang ${r.rang} déjà pris`);
    else rangs.add(r.rang);
    const ind = INDICATEURS[r?.capteur]?.[r?.indicateur];
    if (!CAPTEURS[r?.capteur]) erreurs.push(`${q} : capteur « ${r?.capteur} » inconnu (${Object.keys(CAPTEURS).join(", ")}) — une règle sans capteur qui la mesure ne s'écrit pas`);
    else if (!ind) erreurs.push(`${q} : indicateur « ${r?.indicateur} » inconnu du capteur ${r.capteur} (${Object.keys(INDICATEURS[r.capteur] || {}).join(", ") || "aucun"})`);
    if (!NATURES_REGLE.includes(r?.nature)) erreurs.push(`${q} : nature « ${r?.nature} » hors de ${NATURES_REGLE.join(", ")}`);
    if (!Number.isInteger(r?.releves_de_suite) || r.releves_de_suite < 1) erreurs.push(`${q} : releves_de_suite doit être un entier positif`);
    else if (r.nature === "indicateur" && r.releves_de_suite < BORNES.releves_indicateur) erreurs.push(`${q} : une règle d'indicateur exige ${BORNES.releves_indicateur} relevés de suite au moins (étude 20261223d, « Relevés avant un candidat d'indicateur »), ${r.releves_de_suite} lu`);
    const s = r?.seuil;
    if (!s || typeof s !== "object" || !(s.valeur === null || Number.isFinite(s.valeur)) || typeof s.unite !== "string" || !s.unite.trim() || typeof s.sens !== "string" || !s.sens.trim() || typeof s.source !== "string" || s.source.trim().length < 10)
      erreurs.push(`${q} : seuil doit porter valeur (nombre ou null), unite, sens et source (10 caractères au moins)`);
    const aClasse = r?.classe !== undefined && r?.classe !== null, aNature = r?.nature_registre !== undefined && r?.nature_registre !== null;
    if (aClasse === aNature) erreurs.push(`${q} : porter soit classe (clé de todo/CLASSES.json), soit nature_registre « opportunite », jamais les deux ni aucun`);
    else if (aNature && r.nature_registre !== "opportunite") erreurs.push(`${q} : nature_registre « ${r.nature_registre} » : seule « opportunite » est admise (todo/journaliser.mjs, NATURES)`);
    else if (aClasse && classes && !classes.has(String(r.classe))) erreurs.push(`${q} : classe « ${r.classe} » absente de todo/CLASSES.json`);
    if (r?.cible !== "du_signal" && !(Array.isArray(r?.cible) && r.cible.length && r.cible.every((f) => MOTIFS.forge.test(String(f))))) erreurs.push(`${q} : cible doit être « du_signal » ou une liste de dépôts du parc`);
    if (r?.cible === "du_signal" && ind && !["objet", "forges"].includes(ind.cible)) erreurs.push(`${q} : cible « du_signal » alors que l'indicateur ${r.indicateur} ne rend pas de cible`);
    if (typeof r?.cle !== "string" || !r.cle.includes("{objet}") || !r.cle.startsWith(`${r.id}:`)) erreurs.push(`${q} : cle doit commencer par « ${r?.id}: » et citer {objet} (une clé par objet, la même sur les 2 postes)`);
    else if (ind) {
      const cleCites = [...r.cle.matchAll(PLACEHOLDER)].map((x) => x[1]).filter((c) => c !== "objet" && !(ind.cleChamps || []).includes(c));
      if (cleCites.length) erreurs.push(`${q} : la clé ne peut citer que {objet}${(ind.cleChamps || []).map((c) => `, {${c}}`).join("")} (vocabulaire contrôlé), lu ${cleCites.map((c) => `{${c}}`).join(", ")}`);
    }
    const sc = r?.score;
    if (!sc || ![sc.gain, sc.preuve, sc.effort].every((v) => Number.isInteger(v) && v >= 1 && v <= 5)) erreurs.push(`${q} : score {gain, preuve, effort} en entiers de 1 à 5`);
    for (const k of ["titre", "contenu"]) if (typeof r?.[k] !== "string" || r[k].trim().length < 10) erreurs.push(`${q} : ${k} (modèle) absent ou trop court`);
    const f = r?.fiche;
    const m = manques(f);
    if (m.length) erreurs.push(`${q} : modèle de fiche de décision incomplet — manque ${m.join(", ")} (todo/revue-hebdo.mjs) : aucun candidat ne naît sans fiche`);
    if (f?.ressort?.humain === true && !MOTIFS_HUMAINS[f.ressort.motif]) erreurs.push(`${q} : ressort humain sans motif reconnu`);
    if (ind) {
      const permis = new Set([...CHAMPS_COMMUNS, ...ind.champs]);
      const cites = new Set([r.cle, r.titre, r.contenu, ...textes(f)].filter((t) => typeof t === "string").flatMap((t) => [...t.matchAll(PLACEHOLDER)].map((x) => x[1])));
      const inconnus = [...cites].filter((c) => !permis.has(c));
      if (inconnus.length) erreurs.push(`${q} : champ(s) inconnu(s) dans les modèles : ${inconnus.map((c) => `{${c}}`).join(", ")} — permis : ${[...permis].map((c) => `{${c}}`).join(", ")}`);
    }
    if (typeof r?.source !== "string" || r.source.trim().length < 10) erreurs.push(`${q} : source de la règle absente (où l'étude ou le diagnostic la fonde)`);
  }
  if (regles.length < 5) erreurs.push(`${regles.length} règle(s) : la consigne en demande 5 au moins`);
  return { erreurs, avertissements };
}

export function lireTable(fichier = TABLE) {
  try { return JSON.parse(readFileSync(fichier, "utf8").replace(/^\uFEFF/, "")); } catch (e) { return { illisible: `${fichier} : ${String(e.message).slice(0, 160)}` }; }
}
const lireClasses = (racine) => { try { return new Set((JSON.parse(readFileSync(join(racine, "todo", "CLASSES.json"), "utf8")).classes || []).map((c) => String(c.cle))); } catch { return null; } };

// ── Le registre ─────────────────────────────────────────────────────────────────────────────────

/**
 * L'historique des sujets nés de la revue de soi (marque `revue_de_soi` à la création), lus dans les actifs et l'archive, et les comptes
 * du registre. Le filtre par chaîne précède l'analyse : 11 000 lignes se lisent sans les analyser toutes (l'ouverture du pilot l'appelle).
 * Rend { candidats: [{ id, cle, regle, cree, statut, historique: [{ts, statut}], tranche }], prochain, creations_fenetre, doublons }.
 */
export function lireRegistre(registre, { archive = join(dirname(registre), "TODO-ARCHIVE.jsonl"), depuis = null, tout = true } = {}) {
  const textes = [registre, archive].map((f) => (existsSync(f) ? readFileSync(f, "utf8") : ""));
  let max = 0;
  const marques = new Map();
  const adoptions = [];
  let creationsFenetre = 0, creationsFenetreRds = 0;
  for (const t of textes) {
    if (tout) for (const m of t.matchAll(/"id"\s*:\s*"TF-(\d{4})"/g)) max = Math.max(max, Number(m[1]));
    for (const l of t.split(/\r?\n/)) {
      if (!l.includes('"revue_de_soi"') && !(depuis !== null && l.includes('"creation"'))) continue;
      let e; try { e = JSON.parse(l); } catch { continue; }
      // Un sujet né d'ailleurs peut PORTER la clé d'un signal : une mise à jour `revue_de_soi: { cles: [...] }` le dit, et la revue ne le double pas. Le fait, le 24/12/2026 : le premier
      // relevé d'essai allait inscrire 4 candidats « preuve-forge » que 2 sujets de la veille portaient déjà, sans clé. Un sujet porteur ne compte ni pour la pause ni pour l'arrêt.
      if (e?.ev === "maj" && e.revue_de_soi && /^TF-\d{4}$/.test(String(e.id))) {
        for (const cle of [].concat(e.revue_de_soi.cles ?? [], e.revue_de_soi.cle ?? [])) if (typeof cle === "string" && cle) adoptions.push({ id: e.id, cle });
        continue;
      }
      if (e?.ev !== "creation") continue;
      const dansFenetre = depuis !== null && Date.parse(e.ts) >= depuis;
      if (dansFenetre) creationsFenetre++;
      if (e.revue_de_soi && typeof e.revue_de_soi.cle === "string" && /^TF-\d{4}$/.test(String(e.id))) {
        if (dansFenetre) creationsFenetreRds++;
        marques.set(e.id, { id: e.id, cle: e.revue_de_soi.cle, regle: e.revue_de_soi.regle ?? null, cree: e.ts, statut: "candidat", historique: [{ ts: e.ts, statut: "candidat" }], tranche: null });
      }
    }
  }
  if (marques.size) {
    for (const t of textes) for (const l of t.split(/\r?\n/)) {
      if (!l.includes('"maj"')) continue;
      const m = /"id"\s*:\s*"(TF-\d{4})"/.exec(l);
      if (!m || !marques.has(m[1])) continue;
      let e; try { e = JSON.parse(l); } catch { continue; }
      if (e?.ev !== "maj" || !e.statut) continue;
      marques.get(e.id).historique.push({ ts: e.ts, statut: e.statut });
    }
    for (const c of marques.values()) {
      c.historique.sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts));
      c.statut = c.historique.at(-1).statut;
      c.tranche = c.historique.find((h) => TRANCHES.has(h.statut))?.ts ?? null;
    }
  }
  const candidats = [...marques.values()];
  const parCle = new Map();
  for (const c of candidats) if (RETIENNENT.has(c.statut)) parCle.set(c.cle, (parCle.get(c.cle) || 0) + 1);
  // Les sujets porteurs d'une clé : leur dernier statut, lu sur toutes leurs lignes datées (création, mises à jour, archive).
  const porteurs = [];
  if (adoptions.length) {
    const ids = new Set(adoptions.map((a) => a.id)), derniers = new Map();
    for (const t of textes) for (const l of t.split(/\r?\n/)) {
      const m = /"id"\s*:\s*"(TF-\d{4})"/.exec(l);
      if (!m || !ids.has(m[1]) || !l.includes('"statut"')) continue;
      let e; try { e = JSON.parse(l); } catch { continue; }
      if (e?.id !== m[1] || !e.statut || !Number.isFinite(Date.parse(e.ts))) continue;
      const vu = derniers.get(e.id);
      if (!vu || Date.parse(e.ts) >= Date.parse(vu.ts)) derniers.set(e.id, { ts: e.ts, statut: e.statut });
    }
    for (const a of adoptions) if (!porteurs.some((p) => p.id === a.id && p.cle === a.cle)) porteurs.push({ id: a.id, cle: a.cle, statut: derniers.get(a.id)?.statut ?? null });
  }
  return { candidats, porteurs, prochain: max + 1, creations_fenetre: depuis !== null ? creationsFenetre : null, creations_fenetre_rds: depuis !== null ? creationsFenetreRds : null,
    doublons: [...parCle.values()].filter((n) => n > 1).length };
}

/** Le statut d'un candidat à un instant, lu dans son historique ; un statut `archive` rend celui qui le précède (corrigé ou écarté). */
export function statutA(c, instant) {
  let s = null, avant = null;
  for (const h of c.historique) { if (Date.parse(h.ts) > instant) break; if (h.statut !== "archive") avant = h.statut; s = h.statut; }
  return s === "archive" ? avant : s;
}

/** L'arrêt (étude, « Seuil d'arrêt ») : la part des candidats tranchés retenus à 30 jours, et à part la part restée sans réponse. */
export function calculerArret(candidats, maintenant, bornes = BORNES) {
  const t = new Date(maintenant).getTime();
  const murs = candidats.filter((c) => Date.parse(c.cree) <= t - bornes.arret_age_j * JOUR_MS);
  let tranches = 0, retenus = 0, sansReponse = 0;
  for (const c of murs) {
    const s = statutA(c, Date.parse(c.cree) + bornes.arret_age_j * JOUR_MS);
    if (TRANCHES.has(s)) { tranches++; if (RETENUS.has(s)) retenus++; } else sansReponse++;
  }
  const part = tranches ? retenus / tranches : null;
  return { candidats_a_30_jours: murs.length, tranches, retenus, sans_reponse: sansReponse, part_retenus: part, part_sans_reponse: murs.length ? sansReponse / murs.length : null,
    actif: part !== null && part < bornes.arret_part_min, calculable: part !== null };
}

/**
 * La pause (étude, « Pause de l'inscription des candidats ») : les `pause_apres` dernières revues du poste, la courante (à `maintenant`)
 * comprise, sont toutes « sans candidat tranché ». `instants` : les instants des revues précédentes du poste, dans l'ordre.
 */
export function calculerPause(instants, maintenant, candidats, bornes = BORNES) {
  const suite = [...instants.map((x) => new Date(x).getTime()).filter(Number.isFinite).sort((a, b) => a - b), new Date(maintenant).getTime()];
  const sansTranche = (k) => {
    const tk = suite[k], avant = k > 0 ? suite[k - 1] : -Infinity;
    const attendait = candidats.some((c) => Date.parse(c.cree) <= tk && (!c.tranche || Date.parse(c.tranche) > avant));
    const tranche = candidats.some((c) => c.tranche && Date.parse(c.tranche) > avant && Date.parse(c.tranche) <= tk);
    return attendait && !tranche;
  };
  let n = 0;
  for (let k = suite.length - 1; k >= 0 && sansTranche(k); k--) n++;
  return { actif: n >= bornes.pause_apres, revues_sans_tranche: n, dernier_tranche: candidats.map((c) => c.tranche).filter(Boolean).sort().at(-1) || null };
}

// ── Le journal ──────────────────────────────────────────────────────────────────────────────────

/** Les lignes de revue de tous les journaux `revue-de-soi-*.jsonl` d'un dossier (tous les postes), dans l'ordre du temps. */
export function lireJournaux(dossier) {
  let fichiers = [];
  try { fichiers = readdirSync(dossier).filter((f) => /^revue-de-soi-.+\.jsonl$/.test(f)); } catch { return []; }
  return fichiers.flatMap((f) => lignesJson(join(dossier, f))).filter((l) => l?.schema === SCHEMA_LIGNE && l.type === "revue" && Number.isFinite(Date.parse(l.revue)))
    .sort((a, b) => Date.parse(a.revue) - Date.parse(b.revue));
}

/**
 * L'état d'ouverture : la revue est due le lundi (sauf déjà jouée ce jour sur le poste) ou quand le dernier relevé du poste a plus de
 * 7 jours, ou n'existe pas ; son rang d'essai compte les revues de tous les postes ; pause et arrêt se lisent au registre.
 */
export function etatOuverture({ dossierJournaux = DOSSIER_JOURNAUX, registre = join(PILOT_ICI, "todo", "TODO.jsonl"), poste = nomPoste(), maintenant = new Date(), bornes = BORNES } = {}) {
  const t = new Date(maintenant);
  const toutes = lireJournaux(dossierJournaux);
  const duPoste = toutes.filter((l) => l.poste === poste);
  const dernier = duPoste.at(-1) || null;
  const age = dernier ? (t.getTime() - Date.parse(dernier.revue)) / JOUR_MS : null;
  const lundi = t.getDay() === 1;
  const raison = !dernier ? "aucun relevé sur ce poste" : age > bornes.cadence_j ? `dernier relevé du poste il y a ${jours(age)} j` : lundi && jourLocal(dernier.revue) !== jourLocal(t) ? "c'est lundi" : null;
  const reg = lireRegistre(registre, { tout: false });
  return { due: raison !== null, raison, rang: toutes.length + 1, hors_essai: toutes.length >= bornes.revues_essai, revues_jouees: toutes.length,
    dernier: dernier ? { revue: dernier.revue, age_j: age } : null,
    pause: calculerPause(duPoste.map((l) => l.revue), t, reg.candidats, bornes), arret: calculerArret(reg.candidats, t, bornes) };
}

/** Les lignes de la section d'ouverture du pilot (`oracles/hook-ouverture.mjs`) : une ligne, adressée à la session. */
export function lignesOuverture(o = {}) {
  const racine = o.racine || PILOT_ICI;
  const e = etatOuverture({ ...o, registre: o.registre || join(racine, "todo", "TODO.jsonl"), dossierJournaux: o.dossierJournaux || join(racine, "todo", "observabilite") });
  const commande = `node ${enSlash(join(racine, "scripts", "revue-de-soi.mjs"))} --sortie <fichier du dossier de travail de la session>`;
  const rang = e.hors_essai ? `revue n° ${e.rang}, hors essai (les ${BORNES.revues_essai} revues d'essai sont jouées)` : `revue d'essai ${e.rang} sur ${BORNES.revues_essai}`;
  const garde = e.arret.actif ? ` ; **à l'arrêt** : ${e.arret.retenus} candidat(s) retenu(s) sur ${e.arret.tranches} tranché(s) à 30 jours, moins de 1 sur 2 (étude 20261223d) : la revue ne rend que le relevé`
    : e.pause.actif ? ` ; **en pause** : ${e.pause.revues_sans_tranche} revues de suite sans candidat tranché, la revue ne rend que le relevé jusqu'au premier candidat tranché` : "";
  const titre = ["", "## Revue de soi hebdomadaire (TF-3346, D-324 (c) du 24/12/2026, scripts/revue-de-soi.mjs)"];
  if (!e.due) return [...titre, `- dernier relevé du poste le ${e.dernier.revue.slice(0, 10)} (${jours(e.dernier.age_j)} j) : revue non due, la prochaine le lundi ou à 7 jours ; ${e.revues_jouees} revue(s) jouée(s) sur les ${BORNES.revues_essai} d'essai${garde}`];
  return [...titre, `- **revue de soi due** (${e.raison}), ${rang} : la session la joue d'elle-même, une fois la demande du porteur servie, sans la lui demander : \`${commande}\` ; ses candidats entrent au registre par todo/journaliser.mjs${garde}`];
}

// ── Les capteurs joués ──────────────────────────────────────────────────────────────────────────

/** Joue un capteur en processus fils, borné par son délai ; rend { id, etat, code, duree_s, stdout, fichiers, motif }. */
export function jouerUnCapteur(id, ctx, { arreterPid = arreter } = {}) {
  const def = CAPTEURS[id];
  const script = join(ctx.racine, def.script);
  const delaiS = ctx.delais?.[id] ?? def.delaiS;
  return new Promise((rendre) => {
    const t0 = Date.now();
    const fin = (r) => rendre({ id, duree_s: Math.round((Date.now() - t0) / 100) / 10, ...r });
    if (!existsSync(script)) { fin({ etat: "absent", code: null, motif: `script absent : ${def.script}` }); return; }
    let enfant;
    try { enfant = spawn(process.execPath, [script, ...def.argv(ctx)], { cwd: ctx.racine, env: { ...process.env, PYTHONUTF8: "1" }, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] }); }
    catch (e) { fin({ etat: "echec", code: null, motif: `non démarré : ${e.code || e.message}` }); return; }
    const morceaux = [];
    let depasse = false, arret = null, fini = false, secours = null, drain = null;
    enfant.stdout.on("data", (b) => morceaux.push(b));
    // La sortie d'erreur d'un capteur n'est jamais recopiée : elle peut porter un chemin du poste, donc un nom de produit, et le journal est publié.
    enfant.stderr.on("data", () => {});
    const minuteur = setTimeout(() => {
      depasse = true;
      arret = enfant.pid ? arreterPid(enfant.pid, { arbre: true, attenteS: 15 }) : null;
      // Un arrêt dont les flux ne se ferment pas (un descendant les tient) ne suspend pas la revue : elle conclut 30 s plus tard.
      secours = setTimeout(() => conclure(null, null), 30000);
    }, delaiS * 1000);
    const conclure = (code, erreur) => {
      if (fini) return; fini = true;
      clearTimeout(minuteur); clearTimeout(secours); clearTimeout(drain);
      enfant.stdout.destroy(); enfant.stderr.destroy();
      const stdout = Buffer.concat(morceaux).toString("utf8");
      if (depasse) { fin({ etat: "delai", code, motif: `délai de ${delaiS} s dépassé : arrêté avec ses descendants par son PID, arrêt ${arret?.code === 0 ? "vérifié" : "NON vérifié"} par la liste des processus` }); return; }
      if (erreur) { fin({ etat: "echec", code: null, motif: `non démarré : ${erreur}` }); return; }
      const fichiers = {};
      for (const f of def.fichiers || []) { try { fichiers[f] = readFileSync(join(ctx.jetable, f), "utf8"); } catch { /* dit par la lecture */ } }
      if (!def.codes.includes(code)) { fin({ etat: "echec", code, motif: `code de sortie ${code}, sortie d'erreur non recopiée ; rejouer \`node ${def.script} ${def.argv(ctx).join(" ")}\` pour la lire` }); return; }
      fin({ etat: "joue", code, stdout, fichiers });
    };
    enfant.on("error", (e) => conclure(null, e.code || "erreur"));
    // `exit` décide ; `close` attend la fin des flux, qu'un descendant détaché peut tenir ouverts : 5 s de grâce au plus.
    enfant.on("exit", (code) => { drain = setTimeout(() => conclure(code, null), 5000); });
    enfant.on("close", (code) => conclure(code, null));
  });
}

/** Les sorties fabriquées d'un dossier (`<capteur>.json` : { stdout, fichiers?, code?, etat?, motif? }), à la place des capteurs joués. */
export function sortiesFabriquees(dossier) {
  const sorties = {};
  for (const id of Object.keys(CAPTEURS)) {
    const f = join(dossier, `${id}.json`);
    if (!existsSync(f)) continue;
    try { sorties[id] = JSON.parse(readFileSync(f, "utf8")); } catch (e) { sorties[id] = { etat: "echec", motif: `sortie fabriquée illisible : ${String(e.message).slice(0, 80)}` }; }
  }
  return sorties;
}

/**
 * Une sortie (jouée ou fabriquée) lue par son capteur : { id, etat: lu | absent | echec | delai | illisible, duree_s, code, motif, mesures }.
 * Un JSON illisible se dit sans extrait : le message de `JSON.parse` cite un morceau de la sortie, qui pourrait porter un nom.
 */
export function lireSortie(id, s, ctx = {}) {
  const base = { id, duree_s: num(s?.duree_s) ?? 0, code: s?.code ?? null };
  if (!s) return { ...base, etat: "absent", motif: "aucune sortie" };
  if (s.etat && s.etat !== "joue") return { ...base, etat: s.etat, motif: String(s.motif || s.etat).slice(0, 240) };
  try { return { ...base, etat: "lu", mesures: CAPTEURS[id].lire({ stdout: String(s.stdout ?? ""), fichiers: s.fichiers || {} }, ctx) }; }
  catch (e) { return { ...base, etat: "illisible", motif: e instanceof SyntaxError ? "sortie illisible : JSON non conforme" : `sortie illisible : ${String(e.message).slice(0, 160)}` }; }
}

// ── La revue ────────────────────────────────────────────────────────────────────────────────────

/**
 * Le contexte des capteurs : la fenêtre de 30 jours glissants (étude, « Fenêtre de lecture ») passée à chaque capteur qui en prend une —
 * `--depuis` instant pour les goulots, `--jours` pour les indicateurs des agents, `--depuis` jour pour les refus, `--depuis` mois pour le
 * premier coup juste. Les 4 autres capteurs lisent un état (preuves datées, outils, revues dues, récidives cumulées) : leur fenêtre est sans objet.
 */
export function contexteDesCapteurs({ racine = PILOT_ICI, registre = join(racine, "todo", "TODO.jsonl"), maintenant = new Date(), bornes = BORNES, delais = null } = {}) {
  const t = new Date(maintenant);
  const depuis = t.getTime() - bornes.fenetre_j * JOUR_MS;
  return { racine, registre, jour: jourLocal(t), depuisIso: new Date(depuis).toISOString(), depuisJour: jourLocal(depuis), depuisMois: jourLocal(depuis).slice(0, 7), fenetreJ: bornes.fenetre_j, delais, jetable: null };
}

const remplir = (t, champs) => String(t).replace(PLACEHOLDER, (tout, k) => (champs[k] !== undefined && champs[k] !== null ? String(champs[k]) : tout));
const remplirTout = (o, champs) => (typeof o === "string" ? remplir(o, champs) : Array.isArray(o) ? o.map((x) => remplirTout(x, champs)) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, remplirTout(v, champs)])) : o);
export const valeurDuScore = ({ gain, preuve, effort }) => Math.round(((gain * preuve) / effort) * 10) / 10;

/** Les manques d'une création née d'un modèle : un champ non rempli, ou une fiche que la revue hebdomadaire ne rendrait pas. */
export function manquesDeLaCreation(e) {
  const m = manques(e.fiche_decision).map((x) => `fiche_decision.${x}`);
  const restes = [...new Set(textes(e).flatMap((t) => [...t.matchAll(PLACEHOLDER)].map((x) => `{${x[1]}}`)))];
  if (restes.length) m.push(`champ(s) non rempli(s) : ${restes.join(", ")}`);
  return m;
}

/**
 * La revue entière. `sorties` : des sorties fabriquées par capteur (recette) ; sans elles, les capteurs se jouent. `essai` : rien n'est écrit.
 * `bornes` est injectable pour la seule preuve à double sens de la recette (le code d'avant une garde) ; la ligne de commande ne l'expose pas.
 */
export async function revue({ racine = PILOT_ICI, table = TABLE, registre = join(racine, "todo", "TODO.jsonl"), dossierJournaux = join(racine, "todo", "observabilite"),
  poste = nomPoste(), maintenant = new Date(), essai = false, sorties = null, bornes = BORNES, delais = null, verifierFiche = true, jugerLaTable = true } = {}) {
  const t = new Date(maintenant);
  const ref = lireTable(table);
  const juge = ref.illisible ? { erreurs: [ref.illisible], avertissements: [] } : jugerLaTable ? jugerTable(ref, { maintenant: t, classes: lireClasses(racine) }) : { erreurs: [], avertissements: [] };
  if (juge.erreurs.length) return { code: 2, refus: `table de règles invalide (${table}) : ${juge.erreurs.join(" ; ")}` };
  const archive = join(dirname(registre), "TODO-ARCHIVE.jsonl");
  const ctx = contexteDesCapteurs({ racine, registre, maintenant: t, bornes, delais });
  const depuis = Date.parse(ctx.depuisIso);
  // Les 3 référentiels qui contrôlent le vocabulaire des objets : outils attendus, classes de défaut, indicateurs des agents.
  const outils = lireOutilsAttendus(join(racine, "references", "OUTILS-ATTENDUS.json"));
  ctx.outilsAttendus = outils.etat === "ok" ? outils.referentiel : null;
  ctx.classes = lireClasses(racine);
  try { ctx.indicateurs = new Set(JSON.parse(readFileSync(join(racine, "references", "INDICATEURS-AGENTS.json"), "utf8")).paires.flatMap((p) => [p?.delai?.id, p?.qualite?.id]).filter(Boolean)); } catch { ctx.indicateurs = null; }
  const toutes = lireJournaux(dossierJournaux);
  const duPoste = toutes.filter((l) => l.poste === poste);
  const precedent = duPoste.at(-1) || null;

  // 2. Les capteurs : fabriqués (recette) ou joués en parallèle, chacun sous son délai, dans un dossier jetable effacé à la fin.
  const jetable = mkdtempSync(join(tmpdir(), "revue-de-soi-"));
  ctx.jetable = jetable;
  const ids = Object.keys(CAPTEURS);
  let bruts;
  const t0 = Date.now();
  try { bruts = sorties ? ids.map((id) => ({ id, ...(sorties[id] || { etat: "absent", motif: "sortie fabriquée absente" }) })) : await Promise.all(ids.map((id) => jouerUnCapteur(id, ctx))); }
  finally { rmSync(jetable, { recursive: true, force: true }); }
  const dureeCapteursS = Math.round((Date.now() - t0) / 100) / 10;
  const capteurs = bruts.map((b) => lireSortie(b.id, b, ctx));
  const mesuresDe = new Map(capteurs.filter((c) => c.etat === "lu").map((c) => [c.id, c.mesures]));

  // 3. Le registre et ses comptes dans la fenêtre.
  const reg = lireRegistre(registre, { archive, depuis });
  const retenues = new Map(reg.candidats.filter((c) => RETIENNENT.has(c.statut)).map((c) => [c.cle, c]));
  // Un sujet né d'ailleurs qui porte la clé la retient aussi, tant qu'il est candidat, décidé, en cours ou écarté.
  for (const p of reg.porteurs) if (RETIENNENT.has(p.statut) && !retenues.has(p.cle)) retenues.set(p.cle, p);

  // 4. Les signaux de chaque règle, dans l'ordre du rang ; puis leur suite de relevés du poste.
  const cIndic = { jour: ctx.jour, precedent, outilsAttendus: ctx.outilsAttendus };
  const regles = [...ref.regles].sort((a, b) => a.rang - b.rang);
  const signaux = [], nonJugees = [];
  for (const r of regles) {
    const ind = INDICATEURS[r.capteur][r.indicateur];
    const m = mesuresDe.get(r.capteur);
    if (!m) { nonJugees.push({ regle: r.id, motif: `capteur ${r.capteur} ${capteurs.find((c) => c.id === r.capteur)?.etat ?? "absent"} : aucune règle ne tire un candidat d'une mesure absente` }); continue; }
    if (r.indicateur === "classe_en_hausse" && !precedent?.capteurs?.some((x) => x.id === "recidives" && x.etat === "lu")) nonJugees.push({ regle: r.id, motif: "aucun relevé d'avant du poste où les récidives par classe ont été lues : la hausse ne se mesure qu'entre 2 relevés" });
    let tires = [];
    try { tires = ind.tirer(m, r, cIndic); } catch (e) { nonJugees.push({ regle: r.id, motif: `mesure inexploitable : ${String(e.message).slice(0, 120)}` }); continue; }
    let horsMotif = 0;
    for (const s of tires) {
      if (!ind.motif.test(String(s.objet))) { horsMotif++; continue; }
      const cle = remplir(r.cle, { ...Object.fromEntries((ind.cleChamps || []).map((c) => [c, s.champs?.[c]])), objet: s.objet });
      if (!/^[a-z0-9-]+:[A-Za-z0-9._:+-]+$/.test(cle)) { horsMotif++; continue; }
      // La suite : ce relevé, puis chaque relevé précédent du poste qui porte la même clé, jusqu'au premier qui ne la porte pas.
      const valeurs = [s.valeur];
      for (let k = duPoste.length - 1; k >= 0; k--) {
        const avant = (duPoste[k].signaux || []).find((x) => x.cle === cle);
        if (!avant) break;
        valeurs.unshift(avant.valeur);
      }
      signaux.push({ ...s, regle: r, cle, releves: valeurs.length, valeurs });
    }
    if (horsMotif) nonJugees.push({ regle: r.id, motif: `${horsMotif} objet(s) hors du motif de la règle, écarté(s) sans être écrit(s)` });
  }

  // 5. Les gardes : pause et arrêt, puis le sort de chaque signal.
  const pause = calculerPause(duPoste.map((l) => l.revue), t, reg.candidats, bornes);
  const arret = calculerArret(reg.candidats, t, bornes);
  const enAttente = new Set((precedent?.candidats || []).filter((c) => EN_ATTENTE.has(c.statut)).map((c) => c.cle));
  const ordre = new Map(regles.map((r, i) => [r.id, i]));
  const candidats = signaux.filter((s) => s.releves >= s.regle.releves_de_suite)
    .sort((a, b) => (Number(enAttente.has(b.cle)) - Number(enAttente.has(a.cle))) || (ordre.get(a.regle.id) - ordre.get(b.regle.id)) || (b.poids - a.poids) || a.cle.localeCompare(b.cle));
  const aConfirmer = signaux.filter((s) => s.releves < s.regle.releves_de_suite);
  const revueIso = t.toISOString();
  const jour = ctx.jour;
  let versables = 0, prochain = reg.prochain;
  const sorts = candidats.map((s, i) => {
    const base = { cle: s.cle, regle: s.regle.id, rang: i + 1, en_attente: enAttente.has(s.cle), releves: s.releves };
    const item = retenues.get(s.cle);
    if (item) return { ...base, statut: "retenu", item: item.id, item_statut: item.statut };
    const ind = INDICATEURS[s.regle.capteur][s.regle.indicateur];
    const lis = s.lisible || ind.lisible || ((v) => (v === null || v === undefined ? "?" : String(v)));
    const champs = { ...s.champs, objet: s.objet, seuil: s.regle.seuil.valeur === null ? s.regle.seuil.sens : String(s.regle.seuil.valeur), releves: String(s.releves),
      suite: s.valeurs.map(lis).join(" puis "), poste, revue_du: jour, fenetre: String(bornes.fenetre_j) };
    const r = s.regle;
    const evenement = {
      ev: "creation", id: null, titre: remplir(r.titre, champs), contenu: remplir(r.contenu, champs),
      ...(r.classe ? { classe: r.classe } : { nature: r.nature_registre }),
      demandeur: `pilot, revue de soi du ${jour} (poste ${poste})`,
      source: `scripts/revue-de-soi.mjs ${VERSION}, règle « ${r.id} » de references/REVUE-DE-SOI.json ${ref.version} (capteur ${r.capteur}) ; ${r.source}`,
      // Cible « du signal » : les forges que le signal nomme (un outil attendu), sinon son objet, qui est alors un dépôt du parc (une preuve de forge).
      date_demande: jour, forges_cibles_initiales: r.cible === "du_signal" ? (Array.isArray(s.cible) && s.cible.length ? s.cible : [s.objet]) : r.cible,
      score: { ...r.score, valeur: valeurDuScore(r.score) }, statut: "candidat",
      fiche_decision: remplirTout(r.fiche, champs),
      revue_de_soi: { cle: s.cle, regle: r.id, revue: revueIso, poste },
    };
    const m = manquesDeLaCreation(evenement);
    if (verifierFiche && m.length) return { ...base, statut: "refuse_fiche", motif: `aucun candidat sans fiche de décision : ${m.join(", ")}` };
    if (arret.actif) return { ...base, statut: "suspendu", motif: "arrêt : moins de 1 candidat tranché sur 2 retenu à 30 jours" };
    if (pause.actif) return { ...base, statut: "suspendu", motif: `pause : ${pause.revues_sans_tranche} revues de suite sans candidat tranché` };
    versables++;
    if (versables > bornes.plafond) return { ...base, statut: "reporte", motif: `au-delà du plafond de ${bornes.plafond} candidats par revue` };
    evenement.id = `TF-${String(prochain++).padStart(4, "0")}`;
    return { ...base, statut: "a_inscrire", id: evenement.id, evenement };
  });

  // 6. L'inscription par journaliser.mjs (essai : `--essai`, rien d'écrit), puis la vérification au registre.
  const aInscrire = sorts.filter((s) => s.statut === "a_inscrire");
  let journaliser = null, code = 0;
  if (aInscrire.length) {
    const dossier = mkdtempSync(join(tmpdir(), "revue-de-soi-ev-"));
    try {
      const fichier = join(dossier, "creations.json");
      writeFileSync(fichier, JSON.stringify(aInscrire.map((s) => s.evenement), null, 1), "utf8");
      const p = spawnSync(process.execPath, [join(racine, "todo", "journaliser.mjs"), "--fichier", fichier, "--registre", registre, ...(essai ? ["--essai"] : [])], { cwd: racine, encoding: "utf8", timeout: 180000, windowsHide: true });
      let o = null; try { o = JSON.parse(p.stdout); } catch { /* dit ci-dessous */ }
      journaliser = { code: p.status, message: String(o?.message || p.stderr || "").slice(0, 400), verdict_avant: o?.verdict_avant ?? null, verdict_apres: o?.verdict_apres ?? null, ecrits: Array.isArray(o?.ecrits) ? o.ecrits : [] };
    } finally { rmSync(dossier, { recursive: true, force: true }); }
    if (essai) for (const s of aInscrire) s.statut = journaliser.code === 0 ? "a_inscrire" : "non_inscrit";
    else {
      const apres = lireRegistre(registre, { archive, tout: false });
      for (const s of aInscrire) {
        const c = apres.candidats.find((x) => x.id === s.id && x.cle === s.cle);
        s.statut = journaliser.code === 0 && c ? "inscrit" : "non_inscrit";
        if (s.statut === "non_inscrit") s.motif = `journaliser.mjs a rendu ${journaliser.code} : ${journaliser.message.slice(0, 200)}`;
      }
      if (journaliser.code !== 0) code = 1;
    }
  }

  // 7. La ligne du journal du poste (rien en essai), et le relevé.
  const compte = (st) => sorts.filter((s) => s.statut === st).length;
  const ligne = {
    schema: SCHEMA_LIGNE, type: "revue", ts: instantAvecFuseau(t), revue: revueIso, poste, version: VERSION, table: { version: ref.version, date: ref.date },
    rang: toutes.length + 1, essai_sur: bornes.revues_essai, fenetre: { jours: bornes.fenetre_j, depuis: ctx.depuisIso }, duree_capteurs_s: dureeCapteursS,
    capteurs: capteurs.map((c) => ({ id: c.id, etat: c.etat, duree_s: c.duree_s, code: c.code, ...(c.motif ? { motif: c.motif } : {}),
      ...(c.etat === "lu" ? { mesures: (CAPTEURS[c.id].pourJournal || ((x) => x))(c.mesures) } : {}) })),
    signaux: signaux.map((s) => ({ cle: s.cle, regle: s.regle.id, objet: s.objet, valeur: s.valeur, releves: s.releves })),
    candidats: sorts.map(({ evenement, ...s }) => s),
    gardes: { plafond: bornes.plafond, pause, arret },
    registre: { sujets_crees_fenetre: reg.creations_fenetre, nes_de_la_revue_fenetre: reg.creations_fenetre_rds, candidats_de_la_revue: reg.candidats.length,
      candidats_de_la_revue_ouverts: reg.candidats.filter((c) => c.statut === "candidat").length, doublons_de_cle: reg.doublons },
    // Lues, jamais jugées (D-337 (a)) : aucune règle ni aucune garde ci-dessus ne les lit.
    gardiennes: grandeursGardiennes({ registre, archive, jour, usages: mesuresDe.get("usages") || null, classes: ctx.classes, bornes }),
    // Nommés, jamais jugés (D-344 (a)) : aucun candidat n'en naît, le tour de modèle d'après la 4e revue d'essai fait la proposition.
    controles: controlesNommes({ registre, archive, jour }),
    non_jugees: nonJugees,
    bilan: { signaux: signaux.length, a_confirmer: aConfirmer.length, candidats: sorts.length, inscrits: compte("inscrit"), a_inscrire: compte("a_inscrire"), reportes: compte("reporte"),
      suspendus: compte("suspendu"), retenus: compte("retenu"), refuses_fiche: compte("refuse_fiche"), non_inscrits: compte("non_inscrit") },
  };
  const journal = journalDuPoste(dossierJournaux, poste);
  if (!essai) { mkdirSync(dossierJournaux, { recursive: true }); appendFileSync(journal, JSON.stringify(ligne) + "\n", "utf8"); }
  return { code, essai, journal, ligne, precedent, evenements: aInscrire.map((s) => s.evenement), journaliser, avertissements: juge.avertissements, a_confirmer: aConfirmer };
}

// ── Le relevé lisible ───────────────────────────────────────────────────────────────────────────

const fmt = (v) => (v === null || v === undefined ? "—" : typeof v === "number" ? virgule(v, 2) : String(v));
const ecart = (a, b) => (Number.isFinite(a) && Number.isFinite(b) ? (a - b === 0 ? "=" : `${a - b > 0 ? "+" : "−"}${virgule(Math.abs(a - b), 2)}`) : "—");

/** Le relevé d'une page : capteurs comparés au relevé d'avant du poste, candidats et leur sort, gardes. */
export function releveLisible(r) {
  const l = r.ligne, p = r.precedent;
  const L = [];
  const jour = l.revue.slice(0, 10);
  L.push(`# Revue de soi du ${jour}, poste ${l.poste} — ${l.rang <= l.essai_sur ? `revue d'essai ${l.rang} sur ${l.essai_sur}` : `revue n° ${l.rang}, hors essai`}${r.essai ? " — ESSAI : rien n'est écrit" : ""}`);
  L.push("");
  L.push(`Fenêtre de ${l.fenetre.jours} jours glissants depuis le ${l.fenetre.depuis.slice(0, 10)}. Relevé d'avant du poste : ${p ? `${p.revue.slice(0, 16).replace("T", " ")} UTC` : "aucun"}. Capteurs joués en parallèle en ${virgule(l.duree_capteurs_s, 1)} s. Table de règles ${l.table.version} du ${l.table.date}.`);
  L.push("");
  // En bref (test du lecteur du 24/12/2026) : ce que la revue a trouvé, en une ligne, avant le tableau.
  const parRegle = new Map();
  for (const s of l.signaux || []) parRegle.set(s.regle, (parRegle.get(s.regle) || 0) + 1);
  if (parRegle.size) { L.push(`En bref : ${l.signaux.length} signal(aux) franchi(s) — ${[...parRegle].map(([k, n]) => `${n} par la règle « ${k} »`).join(", ")}.`); L.push(""); }
  L.push("| Capteur | État | Durée | Mesure | Relevé d'avant | Écart |", "|---|---|---|---|---|---|");
  for (const c of l.capteurs) {
    const def = CAPTEURS[c.id];
    const avant = p?.capteurs?.find((x) => x.id === c.id && x.etat === "lu");
    if (c.etat !== "lu") { L.push(`| ${def.libelle} | **${c.etat}** | ${virgule(c.duree_s, 1)} s | ${String(c.motif || "").replace(/\|/g, "/").slice(0, 120)} | — | — |`); continue; }
    const ch = def.chiffres(c.mesures), cha = avant ? def.chiffres(avant.mesures) : {};
    const noms = Object.keys(ch);
    L.push(`| ${def.libelle}${def.transcriptions ? " (lit les transcriptions)" : ""} | lu | ${virgule(c.duree_s, 1)} s | ${noms.map((k) => `${k} : ${fmt(ch[k])}`).join(" ; ")} | ${avant ? noms.map((k) => fmt(cha[k])).join(" ; ") : "—"} | ${avant ? noms.map((k) => ecart(ch[k], cha[k])).join(" ; ") : "—"} |`);
  }
  L.push("");
  const b = l.bilan;
  L.push(`## Candidats : ${b.signaux} signal(aux) franchi(s), ${b.candidats} candidat(s), plafond de ${l.gardes.plafond} par revue`);
  L.push("");
  L.push(`Les candidats s'inscrivent dans l'ordre des règles, puis par poids ; ceux qu'un relevé a reportés passent en tête du suivant.${r.essai ? " En essai, les numéros TF sont provisoires : ils se recalculent à l'inscription." : ""}`);
  L.push("");
  const de = (st) => l.candidats.filter((c) => c.statut === st);
  const dire = (xs, f) => (xs.length ? xs.slice(0, 8).map(f).join(" ; ") + (xs.length > 8 ? ` ; … (${xs.length - 8} de plus, au journal)` : "") : "aucun");
  L.push(`- ${r.essai ? "à inscrire (essai)" : "inscrits"} : ${r.essai ? b.a_inscrire : b.inscrits} — ${dire(de(r.essai ? "a_inscrire" : "inscrit"), (c) => `${c.id} \`${c.cle}\``)}`);
  if (b.non_inscrits) L.push(`- NON inscrits, refusés par journaliser.mjs : ${b.non_inscrits} — ${dire(de("non_inscrit"), (c) => `\`${c.cle}\``)} ; ${String(de("non_inscrit")[0]?.motif || "").slice(0, 160)}`);
  L.push(`- reportés au relevé suivant (au-delà du plafond) : ${b.reportes} — ${dire(de("reporte"), (c) => `\`${c.cle}\``)}`);
  L.push(`- suspendus (pause ou arrêt) : ${b.suspendus} — ${dire(de("suspendu"), (c) => `\`${c.cle}\``)}`);
  L.push(`- retenus par une clé déjà au registre : ${b.retenus} — ${dire(de("retenu"), (c) => `\`${c.cle}\` (${c.item}, ${c.item_statut})`)}`);
  L.push(`- à confirmer au relevé suivant (règle d'indicateur franchie moins de 2 fois de suite) : ${b.a_confirmer} — ${dire(r.a_confirmer || [], (s) => `\`${s.cle}\``)}`);
  if (b.refuses_fiche) L.push(`- refusés faute de fiche de décision complète : ${b.refuses_fiche} — ${dire(de("refuse_fiche"), (c) => `\`${c.cle}\``)}`);
  L.push("");
  const creations = r.evenements || [];
  if (creations.length) {
    const deSession = creations.filter((e) => e.fiche_decision?.ressort?.humain === false).length;
    L.push(`Qui tranche : ${deSession} candidat(s) de ressort de session, qu'une session du pilot prend sans vous les demander et vous rend pour information ; ${creations.length - deSession} de votre ressort, à trancher à la revue hebdomadaire. Un candidat est tranché dès qu'il quitte l'état « candidat ».`);
    L.push("");
  }
  const a = l.gardes.arret, pz = l.gardes.pause, rg = l.registre;
  L.push("## Gardes et mesure de la revue elle-même");
  L.push("");
  L.push(`- pause : ${pz.actif ? `**active**, ${pz.revues_sans_tranche} revues de suite sans candidat tranché ; elle se lève au premier candidat tranché` : `non (${pz.revues_sans_tranche} revue(s) de suite sans candidat tranché, pause à ${BORNES.pause_apres})`}.`);
  L.push(`- arrêt : ${!a.calculable ? "non calculable, aucun candidat tranché à 30 jours (seuil : moins de 1 candidat tranché sur 2 retenu à 30 jours)" : a.actif ? `**actif**, ${a.retenus} retenu(s) sur ${a.tranches} tranché(s), ${pour100(a.part_retenus)}, sous 1 sur 2` : `non, ${a.retenus} retenu(s) sur ${a.tranches} tranché(s), ${pour100(a.part_retenus)}`} ; candidats de 30 jours ou plus : ${a.candidats_a_30_jours}.`);
  L.push(`- à part, candidats restés sans réponse à 30 jours : ${a.sans_reponse} sur ${a.candidats_a_30_jours}${a.candidats_a_30_jours ? `, ${pour100(a.part_sans_reponse)}` : ""} (le débit de décision, pas la revue).`);
  L.push(`- registre, fenêtre de ${l.fenetre.jours} jours : ${fmt(rg.sujets_crees_fenetre)} sujet(s) créé(s), dont ${fmt(rg.nes_de_la_revue_fenetre)} né(s) de la revue de soi ; ${rg.candidats_de_la_revue} candidat(s) de la revue au registre, ${rg.candidats_de_la_revue_ouverts} sans réponse ; doublons de clé : ${rg.doublons_de_cle}.`);
  const g = l.gardiennes;
  if (g) {
    const ga = p?.gardiennes || null, gb = GARDIENNES.base;
    const rangee = (nom, v, detail, cle, unite, absente = "non lue") => `| ${nom} | ${v === null || v === undefined ? absente : `${fmt(v)}${unite}${detail}`} | ${ga ? `${fmt(ga[cle])}${ga[cle] === null || ga[cle] === undefined ? "" : unite}` : "—"} | ${ga ? ecart(v, ga[cle]) : "—"} | ${fmt(gb[cle])}${unite} | ${ecart(v, gb[cle])} |`;
    L.push("");
    L.push(`## Grandeurs gardiennes : lues à chaque revue, sans seuil (${GARDIENNES.decision})`);
    L.push("");
    L.push(`| Grandeur | Ce relevé | Relevé d'avant | Écart | Base du ${gb.date.split("-").reverse().join("/")} | Écart à la base |`, "|---|---|---|---|---|---|");
    L.push(rangee(`Tours refusés au moins une fois en fin de tour, ${l.fenetre.jours} jours`, g.tours_refuses_pct, ` (${fmt(g.tours_refuses)} sur ${fmt(g.tours)})`, "tours_refuses_pct", " %"));
    L.push(rangee(`Récidives parmi les sujets créés, ${l.fenetre.jours} jours`, g.recidives_pct, ` (${g.recidives} sur ${g.creations_fenetre})`, "recidives_pct", " %", "non calculable, aucun sujet créé"));
    L.push(rangee(`Sujets créés de classe « ${GARDIENNES.classe} », ${GARDIENNES.fenetre_classe_j} jours`, g.faux_positifs_90j, "", "faux_positifs_90j", ""));
    L.push("");
    if (p && !ga) L.push(`Le relevé d'avant du poste ne portait pas ces grandeurs, ajoutées à la version 1.1.0 : l'écart entre 2 relevés se lit à partir du suivant.`, "");
    L.push(`Aucune règle, aucune garde ni aucun candidat ne dépend de ces grandeurs : elles bougent aussi pour des raisons que la revue ne commande pas. La base des tours refusés vient d'un script à définition proche, pas identique. Les sujets créés se comptent ici par leur date de demande, en jours entiers, comme la base ; la ligne « registre » plus haut les compte par leur horodatage, sans réunir registre et archive, et avant l'inscription des candidats de cette revue.${g.tours_refuses_pct === null ? " Tours refusés non lus : le capteur des usages n'a rien rendu." : ""}${g.classe_premiere_90j ? ` Classe la plus fréquente sur ${GARDIENNES.fenetre_classe_j} jours : \`${g.classe_premiere_90j.cle}\`, ${g.classe_premiere_90j.n} sujet(s).` : ""}`);
  }
  const k = l.controles;
  if (k) {
    const nommer = (x) => (x.nom === CONTROLES.reunis.nom ? `le ${x.nom} (${CONTROLES.reunis.fichiers.map((f) => `\`${f}\``).join(" et ")}, comptés pour 1)` : `\`${x.nom}\``);
    const dire = (quoi, v) => `- ${quoi}, ${v.fenetre_j} jours : ${v.premier ? `${nommer(v.premier)}, ${v.premier.n} sujet(s)${v.a_egalite ? `, à égalité avec ${v.a_egalite} autre(s) contrôle(s)` : ""}` : "aucun contrôle lu"} ; le motif lit un contrôle dans ${v.titres_lus} titre(s) sur ${v.sujets}.`;
    L.push("");
    L.push(`## Contrôle le plus nommé au titre des sujets : lu, sans candidat (${CONTROLES.decision})`);
    L.push("");
    L.push(dire(`Sujets créés de classe « ${GARDIENNES.classe} »`, k.faux_positifs));
    L.push(dire("Sujets créés de toutes classes", k.toutes_classes));
  }
  if (l.non_jugees.length) { L.push(""); L.push(`Non jugé cette semaine : ${l.non_jugees.slice(0, 6).map((x) => `${x.regle} (${x.motif})`).join(" ; ")}${l.non_jugees.length > 6 ? ` ; … (${l.non_jugees.length - 6} de plus, au journal)` : ""}.`); }
  if (r.avertissements?.length) L.push(`Table de règles : ${r.avertissements.join(" ; ")}.`);
  L.push("");
  L.push(`Hors de cette revue : elle compare des mesures par règles écrites et ne cherche aucune fonctionnalité nouvelle ; le tour de modèle joué à la main après la revue d'essai ${l.essai_sur} le fera.${k ? ` Aucun candidat ne naît des 2 lignes du contrôle le plus nommé : ce tour de modèle propose de le modifier ou de le retirer. Un titre nomme un contrôle sans prouver que son verdict a produit le sujet ; les titres que le motif ne lit pas ne sont pas comptés.` : ""}`);
  L.push("");
  if (r.essai) {
    L.push(`Essai : ni le registre ni le journal n'ont été écrits. Ce qui serait écrit : ${r.evenements.length} création(s) au registre par todo/journaliser.mjs${r.journaliser ? ` (essai rendu ${r.journaliser.code === 0 ? "accepté" : `REFUSÉ : ${r.journaliser.message.slice(0, 160)}`})` : ""}, et 1 ligne au journal ${enSlash(r.journal)}.`);
    for (const e of r.evenements) L.push(`- ${e.id} — ${e.titre.slice(0, 170)}`);
  } else L.push(`Journal du poste : ${enSlash(r.journal)}. Les candidats se trient à la revue hebdomadaire (todo/revue-hebdo.mjs), qui ne garde que ceux à fiche complète.`);
  return L.join("\n");
}

// ── La ligne de commande ────────────────────────────────────────────────────────────────────────

export async function principal(argv, { sortie = (t) => process.stdout.write(t + "\n"), erreur = (t) => process.stderr.write(t + "\n") } = {}) {
  const AVEC_VALEUR = ["--sortie", "--racine", "--regles", "--registre", "--dossier-journaux", "--poste", "--maintenant", "--sorties-capteurs"];
  const CONNUES = new Set([...AVEC_VALEUR, "--essai", "--json", "--etat", "--verifier-regles"]);
  for (const [i, a] of argv.entries()) {
    if (a.startsWith("--") && !CONNUES.has(a)) { erreur(`revue-de-soi : option inconnue : ${a}`); return 2; }
    if (AVEC_VALEUR.includes(a) && (!argv[i + 1] || argv[i + 1].startsWith("--"))) { erreur(`revue-de-soi : ${a} attend une valeur`); return 2; }
  }
  const val = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  const json = argv.includes("--json");
  const racine = resolve(val("--racine") || PILOT_ICI);
  const table = resolve(val("--regles") || join(racine, "references", "REVUE-DE-SOI.json"));
  const registre = resolve(val("--registre") || join(racine, "todo", "TODO.jsonl"));
  const dossierJournaux = resolve(val("--dossier-journaux") || join(racine, "todo", "observabilite"));
  const poste = nomPoste(val("--poste") || hostname());
  const maintenant = val("--maintenant") ? new Date(val("--maintenant")) : new Date();
  if (!Number.isFinite(maintenant.getTime())) { erreur("revue-de-soi : --maintenant attend un instant ISO 8601"); return 2; }

  if (argv.includes("--verifier-regles")) {
    const ref = lireTable(table);
    const j = ref.illisible ? { erreurs: [ref.illisible], avertissements: [] } : jugerTable(ref, { maintenant, classes: lireClasses(racine) });
    if (json) sortie(JSON.stringify({ verdict: j.erreurs.length ? "FAIL" : "PASS", table, regles: Array.isArray(ref.regles) ? ref.regles.length : 0, ...j }));
    else {
      sortie(`${j.erreurs.length ? "[FAIL]" : "[PASS]"} table ${enSlash(table)} : ${Array.isArray(ref.regles) ? ref.regles.length : 0} règle(s), ${j.erreurs.length} erreur(s), ${j.avertissements.length} avertissement(s)`);
      for (const x of j.erreurs) sortie(`  [erreur] ${x}`);
      for (const x of j.avertissements) sortie(`  [avert] ${x}`);
    }
    return j.erreurs.length ? 2 : 0;
  }
  if (argv.includes("--etat")) {
    const e = etatOuverture({ dossierJournaux, registre, poste, maintenant });
    if (json) sortie(JSON.stringify(e));
    else sortie(lignesOuverture({ racine, dossierJournaux, registre, poste, maintenant }).filter(Boolean).join("\n"));
    return 0;
  }
  const r = await revue({ racine, table, registre, dossierJournaux, poste, maintenant, essai: argv.includes("--essai"), sorties: val("--sorties-capteurs") ? sortiesFabriquees(resolve(val("--sorties-capteurs"))) : null });
  if (r.code === 2) { erreur(`revue-de-soi : ${r.refus}`); return 2; }
  const texte = releveLisible(r);
  if (val("--sortie")) { mkdirSync(dirname(resolve(val("--sortie"))), { recursive: true }); writeFileSync(resolve(val("--sortie")), texte + "\n", "utf8"); }
  if (json) sortie(JSON.stringify({ outil: "revue-de-soi", version: VERSION, essai: r.essai, code: r.code, ligne: r.ligne, evenements: r.evenements, journaliser: r.journaliser }));
  else sortie(texte);
  return r.code;
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === resolve(fileURLToPath(import.meta.url)).toLowerCase()) {
  principal(process.argv.slice(2)).then((code) => process.exit(code), (e) => { process.stderr.write(`revue-de-soi : ${e.stack || e.message}\n`); process.exit(2); });
}
