#!/usr/bin/env node
/**
 * premier-coup-juste.mjs — L'INDICATEUR « PREMIER COUP JUSTE » D'ISTO 3.0 (section 6 de `references\INTENTION.md`,
 * D-308 (b) du 20/12/2026). Revue à 30 jours : le 19/01/2027, puis chaque mois.
 *
 * LA FORMULE. Premier coup juste = (livrables remis − livrables repris pour écart d'intention) ÷ livrables remis, par mois.
 * Aucune base n'existait avant ce script : la base de septembre à décembre 2026 se joue avec lui, et la revue compare
 * ce même calcul à lui-même, jamais à un autre.
 *
 * CE QUI SE COMPTE (lecture seule, aucun fichier écrit).
 *   · REMIS — une restitution déposée sous `output\04-plans\` (fichier `Digit-AI - Synthese … - AAAAMMJJx.md`, R-44 : un
 *     tour de travail rendu au porteur), datée par l'indice de son nom. Alternative écartée : les liens « Livré : » (S87) ne
 *     datent que du 29/10/2026 et ne couvrent ni septembre ni octobre ; ils se comptent à côté (`livres_lies`), pas à la
 *     place. Seconde alternative écartée : les tours relus de `todo\relectures-intention.jsonl` (point fin-de-tour), qui
 *     dépendent de l'instrument que ISTO 3.0 réduit ; ils se comptent à côté (`tours_relus`) et donnent un second taux.
 *   · REPRIS POUR ÉCART D'INTENTION — un retour consigné au registre (`todo\TODO.jsonl`, premier événement de création ou
 *     d'ingestion de chaque identifiant) que la RÈGLE DE CLASSEMENT ci-dessous range « intention », daté par `date_demande`.
 *
 * LA RÈGLE DE CLASSEMENT EST UNE RÈGLE PAR MOTS-CLÉS, ET SE DÉCLARE COMME TELLE. Elle ne juge pas qu'un livrable sert ou non :
 * elle lit le texte d'un retour (titre, contenu, pourquoi_produit), sans accents ni casse.
 *   1. voie « classe » : le retour porte, à un de ses événements, une classe (`classe` ou `classe_a_creer.cle`) de la liste
 *      fermée CLASSES_INTENTION, des classes qui décrivent par définition un livrable qui ne sert pas l'usage demandé ;
 *   2. voie « mots » : le texte porte une marque de REFUS du porteur (sa parole citée, son refus, sa correction) ET une
 *      marque d'INTENTION précise (« intention », « ne sert pas », « n'explique rien », « la demande du porteur »…).
 *   Un refus du porteur sans marque d'intention se range « forme » : il est montré, jamais compté.
 * Limites déclarées : (1) faux négatifs — un retour qui n'écrit ni la parole du porteur ni l'un des motifs échappe ; (2)
 * faux positifs — un mot d'intention dans un retour de forme compte ; (3) deux retours sur un même livrable comptent deux ;
 * (4) le dénominateur est le pilot seul, le numérateur tous projets : le taux est un indice de TENDANCE mensuelle, pas un
 * taux absolu ; (5) un retour est daté du jour où il est consigné, qui peut suivre la remise de quelques jours.
 * L'échantillon relu à la main figure au rapport du lot F de la campagne ISTO 3.0 ; `--reperes TF-… ,TF-…` rend le
 * classement de retours nommés, pour le rejouer.
 *
 * `--cout` : voir coutParMois. Les journaux de coût du pilot ne portent aucun champ qui isole un test du lecteur ou une
 * relecture : on rend l'ENVELOPPE HAUTE (tous les agents `verificateur` et `relecteur` de `fiches-agents.jsonl`), datée,
 * et on dit que le rattachement n'est pas possible.
 *
 * LES CAPTURES (ISTO 3.2, vague A, D-321 (a) du 23/12/2026). Le relevé ajoute, sous la clé `captures` du JSON et en quelques
 * lignes, les comptes de `scripts\capture.mjs --releve` : par mois, tours de travail, captures à l'heure, en retard, indéterminées
 * et entièrement déduites, leurs taux et le seuil « 8 captures sur 10 précèdent la première écriture », compté sur les tours de
 * travail. Ils se lisent dans le
 * dossier de l'utilisateur du poste (`--utilisateur <dossier>` pour la recette, sinon FORGE_UTILISATEUR_DIR, sinon `~\.digit-ai`),
 * sur la plage de `--depuis` et `--jusqua` quand elles sont données. Des comptes seulement, ni message ni projet. Sans message
 * gardé, une ligne le dit et la mesure existante est inchangée ; un dossier illisible se dit de même, sans changer le code de sortie.
 *
 * LE FIL ET LE COÛT (ISTO 3.2, vague B, lot M, section 6 de `references\INTENTION.md`). Le relevé ajoute, sous la clé `fil` du JSON et dans un bloc « Fil et
 * coût » du texte, placé après les captures et avant le détail des reprises : des COMPTES, jamais un nom de produit, de client, de personne ni de livrable.
 *   · RUPTURES RELEVÉES AVANT REMISE, par mois : les 3 comptes (promesses non tenues, orphelins, liens qui ne tiennent pas) de la passe 2 du test du lecteur,
 *     lus au registre `todo\relectures-intention.jsonl` (point `fil`), à côté des reprises après remise que la mesure compte déjà. Une ligne `rejeu: true` (rejeu à
 *     écart connu) ne compte ni dans les ruptures réelles ni dans les livrables : elle se compte à part.
 *   · CAPTURES QUI PORTENT UN FIL : lues au relevé de `scripts\capture.mjs` (`captures_avec_fil`), par mois.
 *   · COÛT DES PASSES DE RELECTEUR (points `lecteur` et `fil`, rejeux exclus), en jetons (entrée + sortie de la fiche) et en minutes, par passe et par livrable, lu aux
 *     fiches d'exécution des agents `todo\observabilite\fiches-agents.jsonl`. Une ligne consignée avec `--agent` (`scripts\relecture-intention.mjs` 4.1.0, 24/12/2026) nomme son
 *     relecteur, et son coût se rattache par cet identifiant. Une ligne qui ne le porte pas, comme toutes celles d'avant, se rattache par INFÉRENCE, dite comme telle : la même session (8 premiers caractères), un
 *     agent `relecteur` ou `verificateur`, terminé au plus FENETRE_FICHE_MIN minutes avant la passe, la plus récente fiche non déjà prise. Une passe sans fiche
 *     se compte « coût inconnu », jamais zéro ; une fiche sans jetons rend les jetons inconnus. Les fiches d'un agent REPRIS sont cumulatives (le test du lecteur
 *     en 2 envois reprend le même agent) : le coût d'une passe est celui de sa seule course, la différence avec la fiche précédente du même agent
 *     (`coursesDesFiches`) ; les passes d'un même agent prennent ses courses dans l'ordre, et une course que personne n'a consignée n'est comptée nulle part.
 *   · PRODUITS DONT LA CAPTURE PORTE UN FIL : la section « Le fil » de `forge\CAPTURE.md` (au moins une ligne F-n, la lecture de `oracles\lib-fil-capture.mjs`, commune à l'ouverture), lue en
 *     lecture seule dans chaque dossier de la racine du parc (`--parc`, sinon FORGE_ROOT, sinon le parent du pilot) ; les arbres `_wt-*` et les dossiers cachés
 *     sont ignorés. Le relevé rend des comptes (captures lues, avec fil, sans fil, illisibles), jamais un nom.
 *   · UN COMPTE SANS SOURCE SE DIT « sans mesure », jamais zéro (section 6 : un indicateur n'est recevable que si son capteur a produit au moins une valeur).
 *   · LES 3 SEUILS, fixés d'avance (projet 20261223b, outillage) : captures (8 sur 10 avant la première écriture, repris de `capture.mjs`), fil (au moins 1 rupture
 *     sur les 20 premiers livrables au fil), coût (médiane mensuelle d'une passe sous 60 000 jetons, « sous » : strictement). Sous 20 livrables testés (livrables
 *     distincts qui portent au moins une passe du fil réelle, cumulés depuis la première passe jusqu'au dernier mois du relevé, `--depuis` ne les borne pas), le
 *     verdict des deux seuils du fil et du coût est « indéterminé » et la revue se reporte d'un mois. Le relevé donne compte et verdict ; il ne décide rien.
 *   Limites déclarées : (1) sans `--agent` à la consignation, le rattachement d'une fiche à une passe est une inférence, pas un identifiant ; (2) `jetons_entree` d'une fiche compte le cache écrit et
 *   relu : la médiane en jetons est celle de la fiche, comparable au seuil du projet seulement à ce titre ; (3) un livrable est reconnu par son chemin, sans casse ni
 *   sens des barres ; (4) un mois se lit sur l'horodatage UTC de la ligne du registre, celui des captures sur l'heure locale.
 *
 * Usage : node scripts\premier-coup-juste.mjs [--depuis AAAA-MM] [--jusqua AAAA-MM] [--json] [--cout]
 *                                              [--reperes TF-1,TF-2] [--racine <dossier du pilot>] [--utilisateur <dossier>] [--parc <dossier>]
 * Exit  : 0 = mesure rendue · 1 = source absente ou illisible · 2 = usage.
 * Recette : scripts\premier-coup-juste.test.mjs (données factices).
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { releve as releveCaptures, formaterReleve as formaterCaptures, SEUIL as SEUIL_CAPTURES } from "./capture.mjs";
import { compterFil } from "./relecture-intention.mjs";
import { capturePorteUnFil } from "../oracles/lib-fil-capture.mjs";
import { dossierUtilisateur } from "../oracles/lib-marqueurs-session.mjs";

export const VERSION = "1.2.0";   // 1.2.0 (24/12/2026, ISTO 3.2, lot M) : le fil, le coût des passes de relecteur, les produits qui portent un fil, les 3 seuils ; 1.1.0 : les captures
const ICI = dirname(fileURLToPath(import.meta.url));

// ───────────────────────── la règle de classement (mots-clés, déclarée) ─────────────────────────

/** Texte sans accents ni casse, apostrophes en espaces : les entrées anciennes du registre sont sans accents. */
export function normaliser(s) {
  return String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[\u2018\u2019'`]/g, " ").replace(/\s+/g, " ");
}

/** Marques de REFUS du porteur : sa parole citée, son refus, sa correction. Chaque entrée porte son nom, cité en indice. */
export const MARQUES_REFUS = [
  { nom: "parole du porteur citée", re: /porteur\s*:\s*[«"]|retour humain\s*:\s*[«"]/ },
  { nom: "refus par le porteur", re: /porteur (l a |a |les? )?(refus|rejet)|refus(e|ee|es|ees)? (par|du|de la part du) (le )?(porteur|destinataire)|(le )?(porteur|destinataire) (a )?(corrige|redemande|reprend)\b/ },
  { nom: "correction du porteur", re: /(correction|remarque|reprise|refus) du porteur/ },
  { nom: "désapprobation du porteur", re: /pas terrible|n explique rien|ce n est pas (ca|la raison)/ },
];

/** Marques d'INTENTION, précises : « usage » ou « manque » seuls n'y sont pas, ils feraient compter des retours de forme. */
export const MARQUES_INTENTION = [
  { nom: "intention", re: /intention/ },
  { nom: "ne sert pas", re: /ne sert pas|n explique rien/ },
  { nom: "demande du porteur", re: /(la |sa |une )?demande (du porteur|humaine|initiale)|ce que (le porteur|il) (voulait|demandait|attendait)/ },
  { nom: "usage visé", re: /l usage (vise|attendu|reel|du porteur|de la demande)|usager/ },
  { nom: "livrable attendu absent", re: /sans (version corrigee|document corrige)|propose \d (exercices|options|variantes)|pas terrible|la raison principale/ },
];

/** Classes du registre qui disent, par leur définition, un livrable qui ne sert pas l'usage demandé (liste fermée, relue à la main). */
export const CLASSES_INTENTION = new Set([
  "intention-sans-usager",
  "recommandation-hors-usager",
  "raison-du-porteur-deduite-au-lieu-d-etre-demandee",
  "demande-du-porteur-reduite-par-l-exigence",
  "challenge-sans-document-corrige",
  "suite-de-formation-sans-progression",
  "fonction-de-reference-non-derivee",
]);

/**
 * Classe un retour. `evenements` : tous les événements du registre portant son identifiant (le premier est la création).
 * Rend { classe: "intention" | "forme" | null, regle: "classe" | "mots" | null, indices: [noms] }.
 */
export function classerRetour(evenements) {
  const premier = evenements[0] ?? {};
  const classes = new Set();
  for (const e of evenements) {
    if (e.classe) classes.add(e.classe);
    if (e.classe_a_creer?.cle) classes.add(e.classe_a_creer.cle);
  }
  const parClasse = [...classes].filter((c) => CLASSES_INTENTION.has(c));
  const texte = normaliser(`${premier.titre ?? ""} ${premier.contenu ?? ""} ${premier.pourquoi_produit ?? ""}`);
  const refus = MARQUES_REFUS.filter((m) => m.re.test(texte)).map((m) => m.nom);
  const intention = MARQUES_INTENTION.filter((m) => m.re.test(texte)).map((m) => m.nom);
  if (parClasse.length) return { classe: "intention", regle: "classe", indices: parClasse };
  if (refus.length && intention.length) return { classe: "intention", regle: "mots", indices: [...refus, ...intention] };
  if (refus.length) return { classe: "forme", regle: "mots", indices: refus };
  return { classe: null, regle: null, indices: [] };
}

// ───────────────────────── lecture des sources (lecture seule) ─────────────────────────

const moisDe = (iso) => (/^\d{4}-\d{2}/.test(String(iso ?? "")) ? String(iso).slice(0, 7) : null);

function lireJsonl(fichier) {
  if (!existsSync(fichier)) throw new Error(`source absente : ${fichier}`);
  const lignes = readFileSync(fichier, "utf8").split(/\r?\n/).filter((l) => l.trim());
  return lignes.map((l, i) => {
    try { return JSON.parse(l); } catch { throw new Error(`${fichier} ligne ${i + 1} : JSON illisible`); }
  });
}

/** Les restitutions déposées sous output\04-plans (récursif, hors `old`), datées par l'indice de leur nom. */
export function lireRestitutions(racine) {
  const dossier = join(racine, "output", "04-plans");
  if (!existsSync(dossier)) throw new Error(`source absente : ${dossier}`);
  const fichiers = [];
  const marcher = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "old") marcher(p); } else if (e.name.endsWith(".md") && e.name !== "README.md") fichiers.push(p);
    }
  };
  marcher(dossier);
  const restitutions = [];
  for (const f of fichiers) {
    const nom = basename(f);
    const m = nom.match(/^Digit-AI - Synthese .* - (\d{4})(\d{2})(\d{2})[a-z]+\.md$/);
    if (!m) continue;
    const texte = readFileSync(f, "utf8").split(/\r?\n/);
    const i = texte.findIndex((l) => /^\s*Livr[ée]\s*:/.test(l));
    const liens = [];
    if (i >= 0) {
      let bloc = texte[i];
      for (let j = i + 1; j < texte.length && /^\s*[-*]\s/.test(texte[j]); j++) bloc += ` ${texte[j]}`;
      for (const l of bloc.matchAll(/\]\(([^)\s]+)\)/g)) {
        let cible = l[1];
        try { cible = decodeURIComponent(cible); } catch { /* cible gardée telle quelle */ }
        if (basename(cible) !== nom) liens.push(basename(cible));
      }
    }
    restitutions.push({ nom, mois: `${m[1]}-${m[2]}`, jour: `${m[1]}-${m[2]}-${m[3]}`, livres_lies: new Set(liens).size });
  }
  return restitutions;
}

/** Les retours du registre : un par identifiant, classés. Les événements d'un identifiant sont regroupés avant le classement. */
export function lireRetours(racine, registre) {
  // `todo\TODO-ARCHIVE.jsonl` garde les événements sortis du registre vivant (jusqu'au 03/09/2026) : lu s'il existe, jamais exigé.
  const archive = registre ? null : join(racine, "todo", "TODO-ARCHIVE.jsonl");
  const evs = [...(archive && existsSync(archive) ? lireJsonl(archive) : []), ...lireJsonl(registre ?? join(racine, "todo", "TODO.jsonl"))];
  const parId = new Map();
  for (const e of evs) { if (e.id) { if (!parId.has(e.id)) parId.set(e.id, []); parId.get(e.id).push(e); } }
  const retours = [];
  for (const [id, liste] of parId) {
    const creation = liste.find((e) => e.ev === "creation" || e.ev === "ingestion");
    if (!creation) continue;
    const c = classerRetour([creation, ...liste.filter((e) => e !== creation)]);
    retours.push({
      id, mois: moisDe(creation.date_demande) ?? moisDe(creation.ts), date: String(creation.date_demande ?? creation.ts ?? "").slice(0, 10),
      titre: String(creation.titre ?? "").slice(0, 110), demandeur: String(creation.demandeur ?? "").slice(0, 40),
      source: String(creation.source ?? "").slice(0, 120), ...c,
    });
  }
  return retours;
}

/** Les tours relus (point fin-de-tour, chaque chaîne une fois) et, parmi eux, les écarts majeurs relevés avant remise. */
export function lireRelectures(racine, fichier) {
  const evs = lireJsonl(fichier ?? join(racine, "todo", "relectures-intention.jsonl"));
  const refusees = new Set(evs.filter((e) => e.ev === "confirmation" && e.confirme === false).map((e) => e.id));
  const tours = new Map();
  for (const e of evs) {
    if (e.ev !== "relecture" || e.point !== "fin-de-tour" || e.type === "consigne") continue;
    const cle = e.chaine ?? e.id;
    const prec = tours.get(cle);
    if (!prec || (e.passe ?? 0) < (prec.passe ?? 0)) tours.set(cle, e);
  }
  return [...tours.values()].map((e) => ({
    id: e.id, mois: moisDe(e.ts),
    ecart: e.verdict === "derive" && (e.gravite === "majeure" || e.gravite === "bloquante") && !refusees.has(e.id),
  }));
}

// ───────────────────────── le calcul ─────────────────────────

export function plageDeMois(depuis, jusqua) {
  const mois = [];
  let [a, m] = depuis.split("-").map(Number);
  const [fa, fm] = jusqua.split("-").map(Number);
  while (a < fa || (a === fa && m <= fm)) { mois.push(`${a}-${String(m).padStart(2, "0")}`); if (++m > 12) { m = 1; a++; } }
  return mois;
}

const arrondi = (x) => (x === null ? null : Math.round(x * 1000) / 1000);

export function mesurer({ racine, depuis = null, jusqua = null, registre = null, relectures = null }) {
  const restitutions = lireRestitutions(racine);
  const retours = lireRetours(racine, registre);
  const tours = lireRelectures(racine, relectures);
  const tous = [...restitutions.map((r) => r.mois), ...retours.map((r) => r.mois), ...tours.map((t) => t.mois)].filter(Boolean).sort();
  const debut = depuis ?? tous[0];
  const fin = jusqua ?? tous[tous.length - 1];
  if (!debut || !fin) throw new Error("aucune donnée datée dans les sources");
  const mois = plageDeMois(debut, fin).map((m) => {
    const remis = restitutions.filter((r) => r.mois === m);
    const reprises = retours.filter((r) => r.mois === m && r.classe === "intention");
    const forme = retours.filter((r) => r.mois === m && r.classe === "forme");
    const relus = tours.filter((t) => t.mois === m);
    const taux = (nb, den) => (den > 0 && nb <= den ? arrondi((den - nb) / den) : null);
    return {
      mois: m,
      remis: remis.length,
      repris_intention: reprises.length,
      premier_coup_juste: taux(reprises.length, remis.length),
      livres_lies: remis.reduce((s, r) => s + r.livres_lies, 0),
      tours_relus: relus.length,
      premier_coup_juste_tours_relus: taux(reprises.length, relus.length),
      repris_forme_non_comptes: forme.length,
      premier_coup_juste_toutes_causes: taux(reprises.length + forme.length, remis.length),
      ecarts_releves_avant_remise: relus.filter((t) => t.ecart).length,
      reprises: reprises.map(({ id, date, regle, indices, titre, demandeur, source }) => ({ id, date, regle, indices, titre, demandeur, source })),
    };
  });
  return { version: VERSION, depuis: debut, jusqua: fin, mois, retours };
}

/**
 * `--cout` — l'enveloppe haute des agents de relecture. `fiches-agents.jsonl` porte, par agent, le type, la durée et les
 * jetons, mais ni la mission ni le livrable : un `verificateur` ou un `relecteur` peut avoir joué un test du lecteur, une
 * relecture d'intention, ou toute autre vérification. Aucun journal de coût ne se rattache donc à un test du lecteur : on
 * rend la borne haute, par mois, et les mois sans fiche se disent « non relevé ».
 */
export function coutParMois(racine, mois, fiches = null) {
  const fichier = fiches ?? join(racine, "todo", "observabilite", "fiches-agents.jsonl");
  const lignes = lireJsonl(fichier);
  const premier = lignes.map((l) => l.ts).filter(Boolean).sort()[0] ?? null;
  const parMois = mois.map((m) => {
    const f = lignes.filter((l) => moisDe(l.ts) === m.mois && (l.type === "verificateur" || l.type === "relecteur"));
    const present = lignes.some((l) => moisDe(l.ts) === m.mois);
    if (!present) return { mois: m.mois, releve: false };
    const somme = (k) => f.reduce((s, l) => s + (Number(l[k]) || 0), 0);
    return {
      mois: m.mois, releve: true, agents_relecture: f.length, duree_s: somme("duree_s"),
      jetons_entree: somme("jetons_entree"), jetons_sortie: somme("jetons_sortie"),
      par_livrable_remis: m.remis > 0 ? { agents: arrondi(f.length / m.remis), jetons_entree: Math.round(somme("jetons_entree") / m.remis) } : null,
    };
  });
  return {
    nature: "enveloppe haute : tous les agents verificateur et relecteur, tests du lecteur et relectures d'intention compris",
    rattachable_au_test_du_lecteur: false,
    raison: "fiches-agents.jsonl ne porte ni la mission ni le livrable de l'agent ; les journaux couts-pilot-*.jsonl comptent des sessions entières, par étape de run, sans repère de relecture",
    premiere_fiche: premier,
    ajout_necessaire: "un champ « role » (test du lecteur, relecture d'intention, autre) sur la fiche d'agent, ou le jeton de l'agent consigné avec --consigner",
    mois: parMois,
  };
}

/**
 * Les captures d'ISTO 3.2 : les comptes de `scripts\capture.mjs --releve`, lus dans le dossier de l'utilisateur. Un dossier illisible
 * rend { erreur } et ne fait pas tomber la mesure existante.
 */
export function capturesDuReleve(dir, { depuis = null, jusqua = null } = {}) {
  try { return releveCaptures(dir, { depuis, jusqua }); } catch (e) { return { erreur: String(e?.message || e) }; }
}

/** Les captures en quelques lignes : une seule quand aucun message n'est gardé ou que le dossier est illisible. */
export function formaterTexteCaptures(captures) {
  if (captures?.erreur) return `Captures (ISTO 3.2) : relevé impossible, ${captures.erreur}.`;
  return formaterCaptures(captures);
}

// ───────────────────────── le fil et le coût (ISTO 3.2, lot M) ─────────────────────────

export const SEUIL_FIL = { regle: "les étapes 4 et 5 relèvent au moins 1 rupture sur leurs 20 premiers livrables", livrables: 20, ruptures_min: 1 };
export const SEUIL_COUT = { regle: "la médiane mensuelle d'une passe tient sous 60 000 jetons", jetons: 60000 };
export const LIVRABLES_MIN = 20;
export const FENETRE_FICHE_MIN = 60;
export const TYPES_RELECTEUR = ["relecteur", "verificateur"];
const SANS_MESURE = "sans mesure";

const nombre = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const somme = (liste) => liste.reduce((s, x) => s + x, 0);
const arrondi1 = (x) => (x === null ? null : Math.round(x * 10) / 10);
const espaces = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const cleLivrable = (fichier, id) => (fichier ? String(fichier).replace(/\\/g, "/").toLowerCase() : `sans-fichier:${id}`);

/** La médiane d'une liste de nombres ; null quand elle est vide. */
export function mediane(liste) {
  if (!liste.length) return null;
  const t = [...liste].sort((a, b) => a - b), m = t.length >> 1;
  return t.length % 2 ? t[m] : (t[m - 1] + t[m]) / 2;
}

/**
 * Les passes du test du lecteur au registre (points `lecteur` et `fil`, rejeux compris, marqués) : un objet par ligne, avec les 3 comptes du fil tels que la ligne les
 * porte. Le livrable se désigne par son chemin sans casse ni sens des barres (`fichier`), jamais rendu au relevé.
 */
export function lirePassesDuFil(racine, fichier = null) {
  return lireJsonl(fichier ?? join(racine, "todo", "relectures-intention.jsonl"))
    .filter((l) => l.ev === "relecture" && (l.point === "lecteur" || l.point === "fil"))
    .map((l) => ({
      id: l.id, ts: l.ts, mois: moisDe(l.ts), point: l.point, test: l.test ?? null, fichier: cleLivrable(l.fichier, l.id), session: String(l.session ?? ""), agent_id: l.agent_id ?? null,
      rejeu: l.rejeu === true, promesses_non_tenues: Number(l.promesses_non_tenues) || 0, orphelins: Number(l.orphelins) || 0, liens_qui_ne_tiennent_pas: Number(l.liens_qui_ne_tiennent_pas) || 0,
    }));
}

/**
 * Les COURSES des fiches : une ligne par arrêt d'agent, qui ne porte que le coût de la course finie là. Le fait (24/12/2026, 2 rejeux de la vague B) : un agent
 * repris écrit une ligne de plus, qui le mesure EN ENTIER (« la dernière ligne d'un `agent_id` fait foi », `oracles\lib-fiches-agents.mjs`) ; le test du lecteur
 * en 2 envois reprend le même agent, et sa 2e passe aurait compté les 2 (220 000 jetons lus pour 148 000). La 1re ligne d'un agent est gardée telle quelle ;
 * chaque ligne suivante rend, pour les jetons d'entrée, de sortie et la durée, sa différence avec la ligne précédente du même agent. Une différence qui ne se
 * calcule pas (valeur absente d'un côté, cumul qui recule) vaut null : la course est « coût inconnu », jamais zéro ni négative. Lignes rendues dans l'ordre du
 * temps ; l'entrée n'est pas modifiée. Pur.
 */
export function coursesDesFiches(fiches) {
  const precedente = new Map();
  const ecart = (f, p, cle) => { const a = nombre(f[cle]), b = nombre(p[cle]); return a !== null && b !== null && a >= b ? a - b : null; };
  return fiches.map((f, rang) => ({ f, rang })).sort((a, b) => String(a.f.ts).localeCompare(String(b.f.ts)) || a.rang - b.rang).map(({ f }) => {
    const p = f.agent_id ? precedente.get(f.agent_id) : null;
    if (f.agent_id) precedente.set(f.agent_id, f);
    return p ? { ...f, jetons_entree: ecart(f, p, "jetons_entree"), jetons_sortie: ecart(f, p, "jetons_sortie"), duree_s: ecart(f, p, "duree_s") } : f;
  });
}

/**
 * Les fiches d'exécution des agents, rendues en COURSES (`coursesDesFiches`) : { etat: "lu" | "absent" | "illisible", fiches }. Une source absente ou illisible
 * ne fait pas tomber le relevé : toutes les passes seront « coût inconnu ».
 */
export function lireFiches(racine, fichier = null) {
  const f = fichier ?? join(racine, "todo", "observabilite", "fiches-agents.jsonl");
  if (!existsSync(f)) return { etat: "absent", fiches: [] };
  try { return { etat: "lu", fiches: coursesDesFiches(lireJsonl(f)) }; } catch { return { etat: "illisible", fiches: [] }; }
}

/**
 * Le rattachement d'une fiche d'agent à chaque passe : Map identifiant de passe → { fiche, rattachement: "agent_id" | "session_heure" | null }. Les passes se prennent dans l'ordre
 * du temps ; une fiche ne sert qu'une passe. 1) l'identifiant d'agent de la ligne, quand elle en porte un ; 2) sinon la même session (8 premiers caractères), un agent
 * relecteur ou verificateur, terminé au plus `fenetreMin` minutes avant la passe : la plus récente non prise. Sinon null : la passe est « coût inconnu ». Pur.
 */
export function rattacherFiches(passes, fiches, { fenetreMin = FENETRE_FICHE_MIN } = {}) {
  const prises = new Set(), res = new Map();
  const t = (x) => Date.parse(x);
  for (const p of [...passes].sort((a, b) => String(a.ts).localeCompare(String(b.ts)))) {
    let fiche = null, mode = null;
    if (p.agent_id) { fiche = fiches.find((f) => f.agent_id === p.agent_id && !prises.has(f)) || null; if (fiche) mode = "agent_id"; }
    if (!fiche && p.session && p.session !== "inconnue") {
      const fin = t(p.ts), pre = p.session.slice(0, 8);
      fiche = fiches.filter((f) => !prises.has(f) && TYPES_RELECTEUR.includes(f.type) && String(f.session ?? "").slice(0, 8) === pre && t(f.ts) <= fin && fin - t(f.ts) <= fenetreMin * 60000)
        .sort((a, b) => t(b.ts) - t(a.ts))[0] || null;
      if (fiche) mode = "session_heure";
    }
    if (fiche) prises.add(fiche);
    res.set(p.id, { fiche, rattachement: mode });
  }
  return res;
}

/** Le coût d'une fiche : des jetons (entrée + sortie) et des minutes, chacun null quand la fiche ne le porte pas. */
function coutDeLaFiche(fiche) {
  if (!fiche) return { jetons: null, minutes: null };
  const e = nombre(fiche.jetons_entree), s = nombre(fiche.jetons_sortie), d = nombre(fiche.duree_s);
  return { jetons: e !== null && s !== null ? e + s : null, minutes: d !== null ? d / 60 : null };
}

/** Le coût des passes d'un mois, par passe et par livrable. Rien n'est jamais ramené à zéro : un compte sans valeur connue est null. */
function coutDuMois(passes, rattachement) {
  const lignes = passes.map((p) => ({ p, fiche: rattachement.get(p.id)?.fiche ?? null, mode: rattachement.get(p.id)?.rattachement ?? null, ...coutDeLaFiche(rattachement.get(p.id)?.fiche ?? null) }));
  const jetons = lignes.map((l) => l.jetons).filter((x) => x !== null), minutes = lignes.map((l) => l.minutes).filter((x) => x !== null);
  const parLivrable = new Map();
  for (const l of lignes) { if (!parLivrable.has(l.p.fichier)) parLivrable.set(l.p.fichier, []); parLivrable.get(l.p.fichier).push(l); }
  const livrables = [...parLivrable.values()].map((ls) => ({ connus: ls.filter((l) => l.jetons !== null).length, total: ls.length, jetons: somme(ls.filter((l) => l.jetons !== null).map((l) => l.jetons)) }));
  const complets = livrables.filter((v) => v.connus === v.total);
  return {
    passes: lignes.length, passes_sans_fiche: lignes.filter((l) => !l.fiche).length, passes_jetons_connus: jetons.length, passes_minutes_connues: minutes.length,
    cout_inconnu: lignes.length - jetons.length,
    jetons_total: jetons.length ? somme(jetons) : null, mediane_jetons_par_passe: mediane(jetons), minutes_total: minutes.length ? arrondi1(somme(minutes)) : null,
    rattachement: { agent_id: lignes.filter((l) => l.mode === "agent_id").length, session_heure: lignes.filter((l) => l.mode === "session_heure").length },
    livrables: {
      total: livrables.length, cout_complet: complets.length, cout_partiel: livrables.filter((v) => v.connus > 0 && v.connus < v.total).length, cout_inconnu: livrables.filter((v) => v.connus === 0).length,
      mediane_jetons_par_livrable: mediane(complets.map((v) => v.jetons)),
    },
  };
}

/**
 * Une ligne F-n dans la section « Le fil » d'un fichier de capture : la lecture de `oracles\lib-fil-capture.mjs`, la même que celle de l'ouverture
 * (`oracles\hook-ouverture.mjs`), à la tolérance de la règle T9 de forge-conception. Réexportée ici pour les lecteurs du relevé.
 */
export { capturePorteUnFil };

/**
 * Les produits dont la capture porte un fil : des comptes sur les `forge\CAPTURE.md` des dossiers de la racine du parc, lus en lecture seule. Les arbres `_wt-*` et les
 * dossiers cachés sont ignorés. Rend { etat: "mesuré", captures_de_produit, lisibles, avec_fil, sans_fil, illisibles } ou { etat: "sans mesure", raison }. Jamais un nom.
 */
export function produitsAvecFil(parc) {
  let entrees;
  try { entrees = readdirSync(parc, { withFileTypes: true }); } catch { return { etat: SANS_MESURE, raison: "racine du parc illisible ou absente" }; }
  let captures = 0, lisibles = 0, avec = 0, illisibles = 0;
  for (const e of entrees) {
    if (!e.isDirectory() || e.name.startsWith(".") || e.name.startsWith("_wt-")) continue;
    const f = join(parc, e.name, "forge", "CAPTURE.md");
    if (!existsSync(f)) continue;
    captures++;
    try { if (capturePorteUnFil(readFileSync(f, "utf8"))) avec++; lisibles++; } catch { illisibles++; }
  }
  if (!captures) return { etat: SANS_MESURE, raison: "aucune forge\\CAPTURE.md de produit sous la racine du parc" };
  return { etat: "mesuré", captures_de_produit: captures, lisibles, avec_fil: avec, sans_fil: lisibles - avec, illisibles };
}

/** Le verdict du seuil du fil : « sans mesure » sans livrable testé, « indéterminé » sous 20 livrables, puis tenu ou non tenu. */
export function verdictFil({ livrables, ruptures }) {
  if (!livrables) return SANS_MESURE;
  if (livrables < LIVRABLES_MIN) return "indéterminé";
  return ruptures >= SEUIL_FIL.ruptures_min ? "tenu" : "non tenu";
}

/** Le verdict du seuil du coût : « sans mesure » sans coût connu, « indéterminé » sous 20 livrables testés, puis la médiane contre 60 000 jetons (« sous » : strictement). */
export function verdictCout({ mediane: m, livrables }) {
  if (m === null || m === undefined) return SANS_MESURE;
  if (livrables < LIVRABLES_MIN) return "indéterminé";
  return m < SEUIL_COUT.jetons ? "tenu" : "non tenu";
}

/**
 * Le fil et le coût du relevé. `mois` : les mois du relevé [{ mois, repris_intention }] (le premier coup juste existant les rend) ; `captures` : le relevé de `capture.mjs`
 * ou { erreur } ; `parc` : la racine du parc, ou null. Lecture seule. Rend { depuis, jusqua, mois, seuils, produits, cout_source }.
 */
export function mesurerFil({ racine, mois, captures = null, parc = null, relectures = null, fiches = null }) {
  const passes = lirePassesDuFil(racine, relectures);
  const lu = lireFiches(racine, fiches);
  const reelles = passes.filter((p) => !p.rejeu), rejeux = passes.filter((p) => p.rejeu);
  const passes1 = new Set(passes.filter((p) => p.point === "lecteur").map((p) => p.id));
  const rattachement = rattacherFiches(reelles, lu.fiches);
  const capOk = Boolean(captures && !captures.erreur && captures.messages_gardes > 0);
  const capParMois = new Map((capOk ? captures.mois : []).map((m) => [m.mois, m]));
  const filsJusque = (m) => reelles.filter((p) => p.point === "fil" && p.mois && p.mois <= m).sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
  const livrablesJusque = (m) => new Set(filsJusque(m).map((p) => p.fichier)).size;
  const lignes = mois.map(({ mois: m, repris_intention }) => {
    const du = (liste) => liste.filter((p) => p.mois === m);
    const fils = du(reelles).filter((p) => p.point === "fil");
    const c = compterFil(fils, passes1), mesure = fils.length > 0;
    const rj = du(rejeux), rf = compterFil(rj, passes1);
    const cap = capParMois.get(m), capMesure = Boolean(cap && cap.captures > 0);
    return {
      mois: m, passes_du_fil: fils.length, livrables: new Set(fils.map((p) => p.fichier)).size, sans_test_lie: c.sans_test,
      etat_ruptures: mesure ? "mesuré" : SANS_MESURE,
      promesses_non_tenues: mesure ? c.promesses_non_tenues : null, orphelins: mesure ? c.orphelins : null, liens_qui_ne_tiennent_pas: mesure ? c.liens_qui_ne_tiennent_pas : null,
      ruptures: mesure ? c.ruptures : null, passes_avec_rupture: mesure ? c.passes_avec_rupture : null,
      reprises_apres_remise: repris_intention ?? null,
      etat_captures: capMesure ? "mesuré" : SANS_MESURE, captures: capMesure ? cap.captures : null, captures_avec_fil: capMesure ? cap.captures_avec_fil : null,
      rejeux: { lignes: rj.length, tests: rj.filter((p) => p.point === "lecteur").length, passes_fil: rf.passes, ruptures: rf.ruptures, promesses_non_tenues: rf.promesses_non_tenues, orphelins: rf.orphelins, liens_qui_ne_tiennent_pas: rf.liens_qui_ne_tiennent_pas },
      cout: coutDuMois(du(reelles), rattachement),
    };
  });
  const fin = mois.length ? mois[mois.length - 1].mois : null;
  // Seuil 1 — les captures : le verdict est celui de capture.mjs, qui garde son propre minimum de tours de travail.
  const total = capOk ? captures.total : null;
  const sCaptures = { id: "captures", regle: SEUIL_CAPTURES.regle, tours_de_travail: total ? total.tours_de_travail : null, a_l_heure: total ? total.travail_a_l_heure : null,
    taux: total ? total.taux_a_l_heure_tours_de_travail : null, minimum_de_tours: SEUIL_CAPTURES.minimum, verdict: total ? total.seuil : SANS_MESURE };
  // Seuil 2 — le fil : les 20 premiers livrables au fil (ordre de leur première passe), cumulés jusqu'au dernier mois du relevé.
  const fils = fin ? filsJusque(fin) : [];
  const ordre = [...new Set(fils.map((p) => p.fichier))], vingt = new Set(ordre.slice(0, SEUIL_FIL.livrables));
  const ruptures20 = somme(fils.filter((p) => vingt.has(p.fichier)).map((p) => p.promesses_non_tenues + p.orphelins + p.liens_qui_ne_tiennent_pas));
  const vFil = verdictFil({ livrables: ordre.length, ruptures: ruptures20 });
  const sFil = { id: "fil", regle: SEUIL_FIL.regle, livrables_testes: ordre.length, ruptures_dans_les_20_premiers: ordre.length ? ruptures20 : null, verdict: vFil,
    suite: vFil === "indéterminé" ? "sous 20 livrables testés, le verdict est indéterminé et la revue se reporte d'un mois"
      : vFil === "non tenu" ? "le projet prévoit : un rejeu à écart connu vérifie que les étapes 4 et 5 détectent, puis la décision revient au porteur"
      : vFil === SANS_MESURE ? "aucune passe du fil réelle au registre : le capteur n'a produit aucune valeur" : "seuil tenu" };
  // Seuil 3 — le coût : la médiane des jetons par passe, mois par mois ; les livrables testés se cumulent jusqu'à chaque mois.
  const moisCout = lignes.map((l) => {
    const livrables = livrablesJusque(l.mois);
    return { mois: l.mois, passes_a_cout_connu: l.cout.passes_jetons_connus, mediane_jetons: l.cout.mediane_jetons_par_passe, livrables_testes: livrables, verdict: verdictCout({ mediane: l.cout.mediane_jetons_par_passe, livrables }) };
  });
  const dernier = moisCout[moisCout.length - 1];
  const sCout = { id: "cout", regle: SEUIL_COUT.regle, mois: moisCout, verdict: dernier ? dernier.verdict : SANS_MESURE,
    suite: dernier && dernier.verdict === "indéterminé" ? "sous 20 livrables testés, le verdict est indéterminé et la revue se reporte d'un mois"
      : dernier && dernier.verdict === "non tenu" ? "le projet prévoit : la décision revient au porteur, alléger la passe ou la garder ; les passes continuent d'ici là" : "" };
  return { depuis: mois.length ? mois[0].mois : null, jusqua: fin, mois: lignes, seuils: [sCaptures, sFil, sCout], produits: parc ? produitsAvecFil(parc) : { etat: SANS_MESURE, raison: "racine du parc non désignée" },
    cout_source: { fiches: lu.etat, fenetre_fiche_min: FENETRE_FICHE_MIN, types_de_fiche: TYPES_RELECTEUR } };
}

/** Le fil et le coût pour le relevé : une erreur de lecture rend { erreur } et ne fait pas tomber la mesure existante. */
export function filDuReleve(args) {
  try { return mesurerFil(args); } catch (e) { return { erreur: String(e?.message || e) }; }
}

/** Le bloc « Fil et coût » en lignes contiguës (aucune ligne vide). */
export function formaterFil(f) {
  if (f?.erreur) return `Fil et coût (ISTO 3.2) : relevé impossible, ${f.erreur}.`;
  const v = (x) => (x === null || x === undefined ? SANS_MESURE : String(x));
  const tableau = (colonnes, rangs) => {
    const cases = [colonnes, ...rangs];
    const largeurs = colonnes.map((_, k) => Math.max(...cases.map((r) => r[k].length)));
    return cases.map((r) => r.map((c, k) => (k === 0 ? c.padEnd(largeurs[k]) : c.padStart(largeurs[k]))).join(" | "));
  };
  const L = [`Fil et coût (ISTO 3.2, premier-coup-juste ${VERSION}) — ${f.depuis} à ${f.jusqua}`];
  L.push("Ruptures relevées avant remise : les 3 comptes de la passe 2 du test du lecteur (étapes 4 et 5), lus au registre des tests du lecteur, rejeux à écart connu exclus ; « sans mesure » : aucune valeur ce mois, ce n'est pas zéro.");
  L.push(...tableau(["mois", "passes du fil", "livrables", "promesses non tenues", "orphelins", "liens qui ne tiennent pas", "ruptures", "reprises après remise", "captures avec fil"],
    f.mois.map((m) => [m.mois, String(m.passes_du_fil), String(m.livrables), v(m.promesses_non_tenues), v(m.orphelins), v(m.liens_qui_ne_tiennent_pas), v(m.ruptures), v(m.reprises_apres_remise),
      m.etat_captures === "mesuré" ? `${m.captures_avec_fil} sur ${m.captures}` : SANS_MESURE])));
  L.push("Coût des passes de relecteur, lu aux fiches d'agents : une passe sans fiche se compte « coût inconnu », jamais zéro ; les jetons sont l'entrée et la sortie de la fiche.");
  L.push(...tableau(["mois", "passes", "à coût connu", "coût inconnu", "jetons connus", "jetons médians par passe", "minutes connues", "livrables : complet / partiel / inconnu", "jetons médians par livrable complet"],
    f.mois.map((m) => { const c = m.cout, l = c.livrables; return [m.mois, String(c.passes), String(c.passes_jetons_connus), String(c.cout_inconnu), c.jetons_total === null ? SANS_MESURE : espaces(c.jetons_total),
      c.mediane_jetons_par_passe === null ? SANS_MESURE : espaces(c.mediane_jetons_par_passe), c.minutes_total === null ? SANS_MESURE : String(c.minutes_total), `${l.cout_complet} / ${l.cout_partiel} / ${l.cout_inconnu}`,
      l.mediane_jetons_par_livrable === null ? SANS_MESURE : espaces(l.mediane_jetons_par_livrable)]; })));
  const rattaches = f.mois.reduce((s, m) => ({ agent_id: s.agent_id + m.cout.rattachement.agent_id, session_heure: s.session_heure + m.cout.rattachement.session_heure }), { agent_id: 0, session_heure: 0 });
  const etatFiches = f.cout_source.fiches === "lu" ? "" : ` Fiches d'agents ${f.cout_source.fiches === "absent" ? "absentes" : "illisibles"} : toutes les passes sont « coût inconnu ».`;
  L.push(`Rattachement des fiches : ${rattaches.agent_id} par identifiant d'agent, ${rattaches.session_heure} par inférence (même session, agent ${TYPES_RELECTEUR.join(" ou ")}, terminé au plus ${f.cout_source.fenetre_fiche_min} min avant la passe).${etatFiches}`);
  const rj = f.mois.reduce((s, m) => ({ lignes: s.lignes + m.rejeux.lignes, tests: s.tests + m.rejeux.tests, passes_fil: s.passes_fil + m.rejeux.passes_fil, ruptures: s.ruptures + m.rejeux.ruptures }), { lignes: 0, tests: 0, passes_fil: 0, ruptures: 0 });
  L.push(`Rejeux à écart connu (comptés à part, hors des comptes ci-dessus) : ${rj.lignes} ligne(s), ${rj.tests} test(s) du lecteur, ${rj.passes_fil} passe(s) du fil, ${rj.ruptures} rupture(s).`);
  const p = f.produits;
  L.push(p.etat === "mesuré" ? `Produits dont la capture porte un fil : ${p.avec_fil} sur ${p.lisibles} captures de produit lues (${p.illisibles} illisible(s)) ; aucun nom au relevé.`
    : `Produits dont la capture porte un fil : ${SANS_MESURE} (${p.raison}).`);
  const [sc, sf, so] = f.seuils;
  L.push("Seuils fixés d'avance (le relevé donne le compte et le verdict, il ne décide rien) :");
  L.push(`  1. « ${sc.regle} » : ${sc.tours_de_travail === null ? SANS_MESURE : `${sc.a_l_heure} à l'heure sur ${sc.tours_de_travail} tours de travail${sc.taux === null ? "" : ` (${pct(sc.taux)})`}, jugé dès ${sc.minimum_de_tours} tours de travail`} — ${sc.verdict}.`);
  L.push(`  2. « ${sf.regle} » : ${sf.livrables_testes} livrable(s) testé(s) au fil, ${sf.ruptures_dans_les_20_premiers === null ? `${SANS_MESURE} de rupture` : `${sf.ruptures_dans_les_20_premiers} rupture(s) dans les 20 premiers`} — ${sf.verdict} (${sf.suite}).`);
  L.push(`  3. « ${so.regle} » : ${so.mois.map((m) => `${m.mois} médiane ${m.mediane_jetons === null ? SANS_MESURE : espaces(m.mediane_jetons)} sur ${m.passes_a_cout_connu} passe(s) à coût connu, ${m.livrables_testes} livrable(s) testé(s) au fil : ${m.verdict}`).join(" ; ")}${so.suite ? ` (${so.suite})` : ""}.`);
  return L.join("\n");
}

// ───────────────────────── le rendu ─────────────────────────

const pct = (x) => (x === null ? "n/d" : `${(x * 100).toFixed(1)} %`);

/**
 * Le relevé en texte. `captures` (le relevé de `capture.mjs`, ou { erreur }) se place avec les indicateurs, avant le détail des
 * reprises : test du lecteur du 23/12/2026, le bloc qui porte le seuil ne se lit pas sous le détail. Sans lui, le texte est celui d'avant.
 * `fil` (le résultat de `mesurerFil`, ou { erreur }) se place juste après, au même titre : sans lui non plus, le texte est celui d'avant.
 */
export function formaterTexte(res, cout = null, captures = null, fil = null) {
  const L = [];
  L.push(`Premier coup juste — ${res.depuis} à ${res.jusqua} (premier-coup-juste ${res.version})`);
  L.push("");
  L.push("SÉRIE A (indicateur) : remis = restitutions déposées sous output\\04-plans ; repris = retours classés « intention » ; la borne basse compte aussi les refus de forme.");
  L.push("mois     remis  repris(intention)  premier coup juste | repris(+forme)  borne basse | tours relus  taux sur tours relus | écarts avant remise  liens Livré");
  for (const m of res.mois) {
    L.push(`${m.mois}  ${String(m.remis).padStart(5)}  ${String(m.repris_intention).padStart(17)}  ${pct(m.premier_coup_juste).padStart(18)} | ${String(m.repris_intention + m.repris_forme_non_comptes).padStart(13)}  ${pct(m.premier_coup_juste_toutes_causes).padStart(11)} | ${String(m.tours_relus).padStart(10)}  ${pct(m.premier_coup_juste_tours_relus).padStart(21)} | ${String(m.ecarts_releves_avant_remise).padStart(19)}  ${String(m.livres_lies).padStart(11)}`);
  }
  L.push("");
  L.push("SÉRIE B (« tours relus ») : tours de fin de relecture d'intention, tous projets, depuis le 18/10/2026 ; elle dépend de l'instrument que ISTO 3.0 réduit.");
  L.push("Repris = retours du registre classés par une règle de MOTS-CLÉS (voir l'en-tête du script) : tendance, pas taux absolu. Un mois sans remis ou à repris supérieur aux remis rend n/d.");
  if (captures) { L.push(""); L.push(formaterTexteCaptures(captures)); }
  // Lot M : le bloc du fil et du coût suit celui des captures, avant le détail des reprises, pour la même raison (il porte les seuils).
  if (fil) { L.push(""); L.push(formaterFil(fil)); }
  for (const m of res.mois) {
    if (!m.reprises.length) continue;
    L.push("");
    L.push(`Reprises de ${m.mois} (${m.reprises.length})`);
    for (const r of m.reprises) L.push(`  ${r.id}  ${r.date}  [${r.regle}: ${r.indices.join(", ")}]  ${r.titre}  — source : ${r.source || r.demandeur}`);
  }
  if (cout) {
    L.push("");
    L.push(`Coût — ${cout.nature}.`);
    L.push(`Rattachable au test du lecteur : non. ${cout.raison}.`);
    L.push(`Première fiche d'agent : ${cout.premiere_fiche ?? "aucune"}. À ajouter : ${cout.ajout_necessaire}.`);
    for (const c of cout.mois) {
      if (!c.releve) { L.push(`  ${c.mois}  non relevé (aucune fiche d'agent ce mois)`); continue; }
      const p = c.par_livrable_remis ? `, ${c.par_livrable_remis.agents} agent(s) et ${c.par_livrable_remis.jetons_entree} jetons d'entrée par livrable remis` : "";
      L.push(`  ${c.mois}  ${c.agents_relecture} agents de relecture, ${c.duree_s} s, ${c.jetons_entree} jetons d'entrée, ${c.jetons_sortie} jetons de sortie${p}`);
    }
  }
  return L.join("\n");
}

// ───────────────────────── la ligne de commande ─────────────────────────

const lanceEnDirect = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (lanceEnDirect) {
  const args = process.argv.slice(2);
  const usage = (m) => { if (m) console.error(m); console.error("usage : node premier-coup-juste.mjs [--depuis AAAA-MM] [--jusqua AAAA-MM] [--json] [--cout] [--reperes TF-1,TF-2] [--racine <dossier>] [--utilisateur <dossier>] [--parc <dossier>]"); process.exit(2); };
  const valeur = (nom) => { const i = args.indexOf(nom); if (i < 0) return null; if (!args[i + 1] || args[i + 1].startsWith("--")) usage(`${nom} attend une valeur`); return args[i + 1]; };
  const inconnues = args.filter((a) => a.startsWith("--") && !["--depuis", "--jusqua", "--json", "--cout", "--reperes", "--racine", "--utilisateur", "--parc"].includes(a));
  if (inconnues.length) usage(`option inconnue : ${inconnues.join(", ")}`);
  const depuis = valeur("--depuis"), jusqua = valeur("--jusqua"), reperes = valeur("--reperes"), racineArg = valeur("--racine"), utilisateurArg = valeur("--utilisateur"), parcArg = valeur("--parc");
  for (const [n, v] of [["--depuis", depuis], ["--jusqua", jusqua]]) if (v && !/^\d{4}-(0[1-9]|1[0-2])$/.test(v)) usage(`${n} attend AAAA-MM, reçu « ${v} »`);
  if (depuis && jusqua && depuis > jusqua) usage("--depuis est postérieur à --jusqua");
  const racine = resolve(racineArg ?? join(ICI, ".."));
  try {
    const res = mesurer({ racine, depuis, jusqua });
    const cout = args.includes("--cout") ? coutParMois(racine, res.mois) : null;
    const rep = reperes ? reperes.split(",").map((id) => { const r = res.retours.find((x) => x.id === id.trim()); return r ? { id: r.id, date: r.date, classe: r.classe, regle: r.regle, indices: r.indices } : { id: id.trim(), classe: "absent du registre" }; }) : null;
    const captures = capturesDuReleve(resolve(utilisateurArg ?? dossierUtilisateur()), { depuis, jusqua });
    // Lot M : la racine du parc se lit comme partout dans la Factory — `--parc`, sinon FORGE_ROOT, sinon le parent du pilot.
    const parc = resolve(parcArg ?? (process.env.FORGE_ROOT || dirname(racine)));
    const fil = filDuReleve({ racine, mois: res.mois, captures, parc });
    const { retours, ...sortie } = res;
    if (args.includes("--json")) console.log(JSON.stringify({ ...sortie, ...(cout ? { cout } : {}), ...(rep ? { reperes: rep } : {}), captures, fil }, null, 2));
    else {
      console.log(formaterTexte(res, cout, captures, fil));
      if (rep) { console.log("\nRepères"); for (const r of rep) console.log(`  ${r.id}  ${r.classe}${r.regle ? ` [${r.regle}: ${r.indices.join(", ")}]` : ""}`); }
    }
    process.exit(0);
  } catch (e) { console.error(`premier-coup-juste : ${e.message}`); process.exit(1); }
}
