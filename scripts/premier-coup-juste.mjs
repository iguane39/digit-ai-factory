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
 * Usage : node scripts\premier-coup-juste.mjs [--depuis AAAA-MM] [--jusqua AAAA-MM] [--json] [--cout]
 *                                              [--reperes TF-1,TF-2] [--racine <dossier du pilot>] [--utilisateur <dossier>]
 * Exit  : 0 = mesure rendue · 1 = source absente ou illisible · 2 = usage.
 * Recette : scripts\premier-coup-juste.test.mjs (données factices).
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { releve as releveCaptures, formaterReleve as formaterCaptures } from "./capture.mjs";
import { dossierUtilisateur } from "../oracles/lib-marqueurs-session.mjs";

export const VERSION = "1.1.0";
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

// ───────────────────────── le rendu ─────────────────────────

const pct = (x) => (x === null ? "n/d" : `${(x * 100).toFixed(1)} %`);

/**
 * Le relevé en texte. `captures` (le relevé de `capture.mjs`, ou { erreur }) se place avec les indicateurs, avant le détail des
 * reprises : test du lecteur du 23/12/2026, le bloc qui porte le seuil ne se lit pas sous le détail. Sans lui, le texte est celui d'avant.
 */
export function formaterTexte(res, cout = null, captures = null) {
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
  const usage = (m) => { if (m) console.error(m); console.error("usage : node premier-coup-juste.mjs [--depuis AAAA-MM] [--jusqua AAAA-MM] [--json] [--cout] [--reperes TF-1,TF-2] [--racine <dossier>] [--utilisateur <dossier>]"); process.exit(2); };
  const valeur = (nom) => { const i = args.indexOf(nom); if (i < 0) return null; if (!args[i + 1] || args[i + 1].startsWith("--")) usage(`${nom} attend une valeur`); return args[i + 1]; };
  const inconnues = args.filter((a) => a.startsWith("--") && !["--depuis", "--jusqua", "--json", "--cout", "--reperes", "--racine", "--utilisateur"].includes(a));
  if (inconnues.length) usage(`option inconnue : ${inconnues.join(", ")}`);
  const depuis = valeur("--depuis"), jusqua = valeur("--jusqua"), reperes = valeur("--reperes"), racineArg = valeur("--racine"), utilisateurArg = valeur("--utilisateur");
  for (const [n, v] of [["--depuis", depuis], ["--jusqua", jusqua]]) if (v && !/^\d{4}-(0[1-9]|1[0-2])$/.test(v)) usage(`${n} attend AAAA-MM, reçu « ${v} »`);
  if (depuis && jusqua && depuis > jusqua) usage("--depuis est postérieur à --jusqua");
  const racine = resolve(racineArg ?? join(ICI, ".."));
  try {
    const res = mesurer({ racine, depuis, jusqua });
    const cout = args.includes("--cout") ? coutParMois(racine, res.mois) : null;
    const rep = reperes ? reperes.split(",").map((id) => { const r = res.retours.find((x) => x.id === id.trim()); return r ? { id: r.id, date: r.date, classe: r.classe, regle: r.regle, indices: r.indices } : { id: id.trim(), classe: "absent du registre" }; }) : null;
    const captures = capturesDuReleve(resolve(utilisateurArg ?? dossierUtilisateur()), { depuis, jusqua });
    const { retours, ...sortie } = res;
    if (args.includes("--json")) console.log(JSON.stringify({ ...sortie, ...(cout ? { cout } : {}), ...(rep ? { reperes: rep } : {}), captures }, null, 2));
    else {
      console.log(formaterTexte(res, cout, captures));
      if (rep) { console.log("\nRepères"); for (const r of rep) console.log(`  ${r.id}  ${r.classe}${r.regle ? ` [${r.regle}: ${r.indices.join(", ")}]` : ""}`); }
    }
    process.exit(0);
  } catch (e) { console.error(`premier-coup-juste : ${e.message}`); process.exit(1); }
}
