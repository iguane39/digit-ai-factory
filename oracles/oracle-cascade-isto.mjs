#!/usr/bin/env node
/**
 * oracle-cascade-isto — le fil d'un produit qui tient une cascade : elle ne juge que l'orphelin et la promesse non tenue.
 *
 * ISTO 3.2.0 (`references\INTENTION.md`, section 3) : « Un produit qui tient une cascade l'emploie comme fil. » La cascade
 * Intention → Stratégie → Tactique → Opération est NON BLOQUANTE depuis ISTO 3.0.0 (20/12/2026, D-308 (b)), qui l'avait rangée
 * en annexe ; ISTO 3.1.0 a retiré l'annexe (D-312 (a), 22/12/2026) et la cascade est restée facultative. Jusqu'à la
 * version 1.1.0 de cet oracle (ISTO 2.0.0), vingt règles bloquaient la cascade — présence d'une citation, validation
 * tracée de l'intention, indicateurs structurés, valeur actuelle datée, justification des tactiques, historique…
 * Le fait : elles jugeaient la FORME d'une cascade, jamais qu'elle serve ; le contrôle qui dit si un livrable sert est
 * le test du lecteur (INTENTION.md, section 4), pas cet oracle.
 *
 * ============================================================================================
 * CE QUI RESTE JUGÉ — EN AVERTISSEMENT, JAMAIS EN ÉCHEC
 * ============================================================================================
 *
 * Deux défauts de CHAÎNE, les seuls qu'une machine voie sans rien deviner du fond :
 *
 *   O1  ORPHELIN — une exigence (ou une opération) rattachée à AUCUNE tactique active : une exigence du référentiel
 *       qu'aucune tactique active ne cite (avec `--exigences`), une exigence ou un autre élément que seule porte une
 *       tactique retirée. Remplace O1 de la version 1.1.0 SANS sa clause « une seule tactique » : un rattachement
 *       MULTIPLE est admis, une exigence peut servir plusieurs tactiques (ISTO 3.0.0, retraits : historique git de INTENTION.md).
 *   T3  PROMESSE NON TENUE (tactique) — une tactique active qu'aucune opération ne réalise (ni exigence, ni autre
 *       élément). Reprend T3 de la version 1.1.0.
 *   S3  PROMESSE NON TENUE (stratégie) — une stratégie active qu'aucune tactique active portant au moins une opération
 *       ne réalise. Reprend S3 de la version 1.1.0, étendue aux tactiques sans opération (« qu'aucune opération ne
 *       réalise »).
 *
 * Le verdict reste PASS et le code de sortie 0 devant un avertissement. Seuls un fichier illisible ou un format
 * inconnu sont des erreurs d'usage (exit 2) : l'oracle n'a pas pu juger.
 *
 * ============================================================================================
 * CE QUI EST RETIRÉ (ISTO 3.0.0 ; le tableau des retraits se lit dans l'historique git de `references\INTENTION.md`)
 * ============================================================================================
 *
 *   F1 (version et date), U1 (identifiants uniques), I1 à I4 (citation, validation tracée, arbitrage, contraintes et
 *   non-objectifs), I5 (utilisateur final : gardé en MESURE M5), S1 et S2 (indicateur structuré, valeur actuelle),
 *   T1, T2 et T4 (justification, stratégie connue, types d'éléments), O1 « une seule » et « exigence inconnue » (gardée
 *   en MESURE M6), H1 et H2 (historique, motif de retrait), et les mesures M1 (cibles à fixer), M2 (justifications
 *   reconstruites) et M4 (stratégies non mesurées), qui exigeaient des indicateurs « non mesurés ». Aucune de ces
 *   règles ne juge plus rien : une cascade écrite sous 2.1.0, ou lacunaire, reste VALIDE (le format
 *   `pilot/cascade-isto@1` reste lisible), et ses lacunes ne sont ni comptées ni signalées ici.
 *
 * CE QUI SE GARDE COMME INFORMATION (`mesures`, sans jugement) :
 *   M3  exigences qu'aucun test ne cite (avec `--tests`) — alimente la colonne « Citées par un test » de la vue ;
 *   M5  aucune partie prenante n'est l'utilisateur final (`utilisateur_final: true`) — le rappel de la section 1
 *       d'ISTO 3.2 (l'usage se capture chez celui qui s'en sert), sans bloquer ni avertir ;
 *   M6  exigences que la cascade cite et que le référentiel ignore (ancien O1, troisième clause) ;
 *   M7  exigences rattachées à plusieurs tactiques — la preuve que le rattachement multiple est lu.
 *
 * oracle-du-socle: ce fichier EST l'oracle de la cascade ISTO ; le domaine du registre qui le recouvre en surface juge une page de tableau de bord, pas une cascade.
 *
 * Contrat : JSON {oracle, version, cible, verdict, avertissements, findings[], mesures, non_juge[]} · exit 0/2.
 *   findings[].statut : PASS | AVERTISSEMENT | ERREUR.
 * Usage : node oracle-cascade-isto.mjs <CASCADE.json> [--exigences <EXIGENCES.json>]
 *                                      [--tests <dossier>] [--motif <regex>]
 *         node oracle-cascade-isto.mjs --self-test
 * `--motif` : le motif des identifiants d'exigence cherchés dans les tests (M3). Par défaut il se lit sur les préfixes du référentiel donné par
 * `--exigences` (EF-, ENF-, E-… : `motifDesExigences`, TF-3121) ; sans référentiel, les préfixes E, EF et ENF.
 */
import { readFileSync, readdirSync, statSync, existsSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const VERSION = "2.0.0";
export const FORMAT = "pilot/cascade-isto@1";
/** Les opérations hors exigences, une par phase d'ISTO (jeu documenté par le gabarit ; plus jugé depuis ISTO 3.0.0). */
export const TYPES_ELEMENTS = ["ecran", "composant", "test", "commande_mep", "indicateur_exploitation",
  "controle_securite", "flux_donnees", "page_referencement", "document", "autre"];

const plein = (v) => typeof v === "string" ? v.trim() !== "" : v !== undefined && v !== null;
const active = (x) => (x?.statut ?? "active") !== "retiree";
const liste = (v) => (Array.isArray(v) ? v : []);
/** Un élément « autre » est un objet {id, type, libelle} ou une chaîne : on lit son identifiant. */
const idDe = (e) => (e && typeof e === "object" ? e.id : e);

/**
 * Juge une cascade. Rend `{ findings, mesures, erreur }` : `erreur` est vrai quand le FORMAT est inconnu (l'oracle n'a pas
 * pu juger : exit 2 en ligne de commande) ; sinon aucun finding n'est un échec, au plus un AVERTISSEMENT.
 */
export function juger(cascade, { referentiel = null, testsCites = null } = {}) {
  const findings = [];
  const ok = (regle, message) => findings.push({ regle, statut: "PASS", message });
  const avert = (regle, message, ou) => findings.push({ regle, statut: "AVERTISSEMENT", message, ...(ou ? { ou } : {}) });
  const regle = (id, defauts, message) => (defauts.length
    ? defauts.forEach((d) => avert(id, d.message ?? d, d.ou)) : ok(id, message));

  // Le format, avant tout : une cascade à un autre format n'est pas jugeable. Erreur d'usage, jamais un avertissement.
  if (cascade?.format !== FORMAT) {
    findings.push({ regle: "F1", statut: "ERREUR",
      message: `format « ${cascade?.format ?? "absent"} » au lieu de « ${FORMAT} » — gabarit : gabarits\\CASCADE-ISTO.json` });
    return { findings, mesures: {}, erreur: true };
  }

  const strategies = liste(cascade.strategies);
  const tactiques = liste(cascade.tactiques);
  const actives = tactiques.filter(active);
  const ops = (t) => liste(t.exigences).length + liste(t.autres_elements).length;

  // Les rattachements : exigence → tactiques ACTIVES qui la citent. Plusieurs tactiques par exigence sont admises.
  const rattachement = new Map();
  for (const t of actives) for (const e of liste(t.exigences)) rattachement.set(e, [...(rattachement.get(e) ?? []), t.id]);

  // O1 — l'orphelin : rien ne le rattache à une tactique active.
  const orphelins = [];
  if (referentiel) {
    for (const e of referentiel) if (!rattachement.has(e)) orphelins.push(`${e} rattachée à aucune tactique active — opération orpheline`);
  }
  const dejaDites = new Set(orphelins.map((m) => m.split(" ")[0]));
  for (const t of tactiques.filter((x) => !active(x))) {
    const reprise = tactiques.find((a) => a.id === t.remplacee_par && active(a));
    for (const e of liste(t.exigences))
      if (!rattachement.has(e) && !dejaDites.has(e)) { orphelins.push(`${e} ne tient qu'à la tactique retirée ${t.id} — opération orpheline`); dejaDites.add(e); }
    if (!reprise) for (const e of liste(t.autres_elements))
      orphelins.push(`${idDe(e) ?? "élément"} ne tient qu'à la tactique retirée ${t.id}, sans remplaçante active — opération orpheline`);
  }
  regle("O1", orphelins, referentiel
    ? `${referentiel.length}/${referentiel.length} exigence(s) rattachée(s) à au moins une tactique active, aucune opération orpheline`
    : "aucune opération orpheline (référentiel non fourni : les exigences du référentiel ne sont pas confrontées)");

  // T3 — la promesse non tenue d'une tactique : elle ne se réalise par rien.
  regle("T3", actives.filter((t) => ops(t) === 0).map((t) => `${t.id} ne porte aucune opération — promesse non tenue`),
    `${actives.length} tactique(s) active(s), chacune réalisée par au moins une opération`);

  // S3 — la promesse non tenue d'une stratégie : aucune tactique active ne la réalise par une opération.
  regle("S3", strategies.filter(active).flatMap((s) => {
    const sous = actives.filter((t) => t.strategie === s.id);
    if (sous.some((t) => ops(t) > 0)) return [];
    return [sous.length
      ? `${s.id} n'est réalisée par aucune opération : ses tactiques actives (${sous.map((t) => t.id).join(", ")}) n'en portent aucune — promesse non tenue`
      : `${s.id} n'est servie par aucune tactique active — promesse non tenue`];
  }), `${strategies.filter(active).length} stratégie(s) active(s), chacune réalisée par au moins une opération`);

  // Mesures — de l'information, jamais un jugement.
  const parties = liste(cascade.parties_prenantes);
  const mesures = {
    M5_sans_utilisateur_final: parties.length && !parties.some((p) => p?.utilisateur_final === true) ? [cascade.projet ?? "cascade"] : [],
    M7_rattachements_multiples: [...rattachement].filter(([, ts]) => ts.length > 1).map(([e, ts]) => `${e} → ${ts.join(", ")}`),
  };
  if (referentiel) mesures.M6_exigences_inconnues_du_referentiel = [...rattachement.keys()].filter((e) => !new Set(referentiel).has(e)).sort();
  if (testsCites) mesures.M3_exigences_sans_test = [...rattachement.keys()].filter((e) => !testsCites.has(e)).sort();
  return { findings, mesures, erreur: false };
}

const NON_JUGE = [
  "la VÉRITÉ de l'intention : qu'une citation soit la vraie intention du demandeur. Ni la présence de la citation ni sa "
  + "validation ne sont plus jugées depuis ISTO 3.0.0 ; seul le test du lecteur (INTENTION.md, section 4) dit si le livrable sert",
  "la PERTINENCE d'un rattachement : qu'une tactique serve réellement sa stratégie, qu'une exigence serve "
  + "réellement sa tactique. L'oracle voit le lien, pas le sens",
  "la FORME de la cascade : indicateurs, valeurs actuelles, justifications, historique, identifiants — retirés d'ISTO par la "
  + "version 3.0.0, une cascade lacunaire reste valide",
  "la COUVERTURE par les tests : M3 lit l'identifiant dans le texte des tests — citée n'est pas testée",
];

/**
 * Le motif par défaut des identifiants d'exigence qu'on cherche dans les tests (TF-3121, 07/12/2026). Il se lit sur les PRÉFIXES du référentiel
 * (`EF-12`, `EF-102`, `ENF-03`, `E-001` donnent EF, ENF et E, chiffres en nombre quelconque) : l'ancien défaut `\bE-\d{3}\b` ne voyait que `E-001`
 * et comptait 64 exigences citées par des tests comme « sans test ». Sans référentiel lisible : les préfixes E, EF et ENF.
 */
export function motifDesExigences(ids = null) {
  const prefixes = new Set();
  for (const id of ids ?? []) { const m = /^([A-Za-z]+(?:-[A-Za-z]+)*)-\d+$/.exec(String(id)); if (m) prefixes.add(m[1]); }
  if (!prefixes.size) for (const p of ["E", "EF", "ENF"]) prefixes.add(p);
  return `\\b(?:${[...prefixes].sort((a, b) => b.length - a.length || a.localeCompare(b)).join("|")})-\\d+\\b`;
}

export function lireTestsCites(dossier, motif) {
  const re = new RegExp(motif, "g");
  const cites = new Set();
  const parcourir = (d) => {
    for (const nom of readdirSync(d)) {
      const p = join(d, nom);
      if (statSync(p).isDirectory()) { if (!/^(node_modules|\.git|__pycache__)$/.test(nom)) parcourir(p); }
      else if ([".py", ".mjs", ".js", ".ts", ".tsx", ".feature"].includes(extname(nom)))
        for (const m of readFileSync(p, "utf8").matchAll(re)) cites.add(m[0]);
    }
  };
  parcourir(dossier);
  return cites;
}

/** Le verdict ne dépend que des erreurs d'usage : un avertissement ne bloque jamais (ISTO 3.0.0). */
export const verdictDe = (f) => (f.some((x) => x.statut === "ERREUR") ? "ERREUR" : "PASS");
export const avertissementsDe = (f) => f.filter((x) => x.statut === "AVERTISSEMENT");

// --- self-test : la fixture verte ne dit rien, chaque fixture rouge avertit sur SA règle sans jamais bloquer ---
export function fixtureVerte() {
  return {
    format: FORMAT, projet: "Recette", version: "1.1.0", date: "2026-12-20", statut: "ratifiée",
    regle: "references/INTENTION.md 3.2.0",
    intention: {
      citations: [{ texte: "Je veux passer moins de temps sur le courrier sans rien perdre.", source: "BRIEF.md § Problème" }],
      reformulation: "Rendre au cabinet le temps du courrier de faible valeur.",
      validation: { date: "2026-10-02", par: "porteur du produit", trace: "ledger seq 12, D-3 (a)" },
    },
    parties_prenantes: [{ id: "PP-1", role: "cabinet", intention: "gagner du temps" },
      { id: "PP-2", role: "locataires", intention: "une réponse rapide", utilisateur_final: true }],
    arbitrage: "Le temps du cabinet prime, sans allonger le délai de réponse aux locataires.",
    contraintes: [{ id: "C-1", enonce: "données personnelles traitées sur le poste", source: "RGPD, brief" }],
    non_objectifs: [{ id: "N-1", enonce: "envoyer sans relecture", motif: "le cabinet garde la main" }],
    strategies: [
      { id: "STR-1", effet: "relire au lieu d'écrire", manque: "tout s'écrit à la main",
        indicateur: { formule: "brouillons ÷ mails typés", numerateur: "brouillons déposés", denominateur: "mails typés", source: "statistiques" },
        valeur_actuelle: { valeur: "0 sur 14", mesuree_le: "2026-10-02", source: "base de production, lecture seule" },
        cible: "jalon 1 : un type en mode brouillon" },
      { id: "STR-2", effet: "ancienne stratégie", manque: "x", cible: "x", statut: "retiree", motif_retrait: "fusionnée dans STR-1",
        indicateur: { formule: "a ÷ b", numerateur: "a", denominateur: "b", source: "s" },
        valeur_actuelle: { non_mesuree: "retirée avant mesure" } },
    ],
    tactiques: [{ id: "TAC-1", strategie: "STR-1", moyen: "brouillon déposé", alternative_ecartee: "envoi automatique",
      justification: "le brief demande un brouillon", source: "BRIEF.md", statut_justification: "sourcée",
      exigences: ["E-001", "E-002"], autres_elements: [{ id: "ECR-1", type: "ecran", libelle: "liste des brouillons" }] }],
    historique: [
      { version: "1.0.0", date: "2026-10-02", niveau: "I", resume: "cascade initiale", decision: "D-3 (a)" },
      { version: "1.1.0", date: "2026-12-20", niveau: "O", resume: "rattachements multiples admis", decision: "D-308 (b)" },
    ],
  };
}

/** La fixture verte, ses exigences remplacées par `ids` (TF-3121). */
function fixtureEF(ids) {
  const c = fixtureVerte();
  c.tactiques[0].exigences = [...ids];
  return c;
}

function selfTest() {
  const ref = ["E-001", "E-002"];
  const cas = [];
  const regleAvertit = (findings, id) => findings.some((f) => f.regle === id && f.statut === "AVERTISSEMENT");
  /** Rouge : la règle AVERTIT, et le verdict reste PASS (non bloquant). */
  const rouge = (nom, regleAttendue, muter, opts = { referentiel: ref }) => {
    const c = fixtureVerte(); muter(c);
    const { findings } = juger(c, opts);
    cas.push({ nom: `cas rouge — ${nom}`, attendu: `${regleAttendue} AVERTISSEMENT, verdict PASS`,
      ok: regleAvertit(findings, regleAttendue) && verdictDe(findings) === "PASS" });
  };
  const verte = juger(fixtureVerte(), { referentiel: ref });
  cas.push({ nom: "fixture verte : aucun avertissement", attendu: "PASS",
    ok: verdictDe(verte.findings) === "PASS" && avertissementsDe(verte.findings).length === 0 && verte.erreur === false });

  // Le texte courant : le gabarit et la fixture citent la règle d'aujourd'hui, ni la 3.0.0 ni « annexe » (ISTO 3.2, section 3 : un produit
  // qui tient une cascade l'emploie comme fil). Double sens : le détecteur refuse les formes d'avant, le gabarit et la fixture le passent.
  {
    const perime = (t) => /annexe|INTENTION\.md 3\.0\.0/i.test(t);
    const gabarit = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "gabarits", "CASCADE-ISTO.json"), "utf8"));
    cas.push({ nom: "cas rouge — le détecteur refuse « annexe d'ISTO 3.0 » et « INTENTION.md 3.0.0 »", attendu: "périmé",
      ok: perime("ANNEXE d'ISTO 3.0 (references/INTENTION.md 3.0.0)") && perime("references/INTENTION.md 3.0.0") && !perime("references/INTENTION.md 3.2.0, section 3") });
    cas.push({ nom: "le gabarit CASCADE-ISTO.json cite la règle d'aujourd'hui, la même que la fixture verte, sans « annexe » ni 3.0.0", attendu: "à jour",
      ok: gabarit.regle === fixtureVerte().regle && !perime(gabarit.regle) && !perime(gabarit._mode_emploi) });
  }

  // L'orphelin.
  rouge("exigence du référentiel rattachée à aucune tactique", "O1", () => {}, { referentiel: [...ref, "E-003"] });
  rouge("exigence que seule porte une tactique retirée", "O1", (c) => {
    c.tactiques.push({ id: "TAC-2", strategie: "STR-1", moyen: "m", exigences: ["E-009"], autres_elements: [{ id: "X-1", type: "ecran", libelle: "x" }] });
    c.tactiques[1].statut = "retiree"; c.tactiques[1].motif_retrait = "abandonnée";
  });
  rouge("élément que seule porte une tactique retirée, sans remplaçante", "O1", (c) => {
    c.tactiques.push({ id: "TAC-2", strategie: "STR-1", moyen: "m", exigences: [], autres_elements: [{ id: "X-1", type: "ecran", libelle: "x" }], statut: "retiree", motif_retrait: "abandonnée" });
  });
  {
    const c = fixtureVerte();
    c.tactiques.push({ id: "TAC-2", strategie: "STR-1", moyen: "m", exigences: [], autres_elements: [{ id: "X-1", type: "ecran", libelle: "x" }], statut: "retiree", remplacee_par: "TAC-1" });
    const { findings } = juger(c, { referentiel: ref });
    cas.push({ nom: "un élément de tactique retirée REPRISE par une tactique active n'est pas orphelin", attendu: "PASS",
      ok: !regleAvertit(findings, "O1") });
  }
  // La promesse non tenue.
  rouge("tactique sans opération", "T3", (c) => { c.tactiques[0].exigences = []; c.tactiques[0].autres_elements = []; }, { referentiel: [] });
  rouge("stratégie active sans tactique", "S3", (c) => {
    c.strategies.push({ id: "STR-3", effet: "e", manque: "m", cible: "c" });
  });
  rouge("stratégie dont la seule tactique ne porte aucune opération", "S3", (c) => {
    c.tactiques[0].exigences = []; c.tactiques[0].autres_elements = [];
  }, { referentiel: [] });
  // Le rattachement multiple est admis et lu.
  {
    const c = fixtureVerte();
    c.strategies.push({ id: "STR-3", effet: "e" });
    c.tactiques.push({ id: "TAC-2", strategie: "STR-3", moyen: "m", exigences: ["E-001"], autres_elements: [] });
    const r = juger(c, { referentiel: ref });
    cas.push({ nom: "une exigence sous deux tactiques est admise (rattachement multiple) et listée en M7", attendu: "PASS + M7",
      ok: verdictDe(r.findings) === "PASS" && avertissementsDe(r.findings).length === 0 && r.mesures.M7_rattachements_multiples[0] === "E-001 → TAC-1, TAC-2" });
  }
  // Les retraits : une cascade ANCIENNE ou lacunaire reste valide, aucune règle retirée ne juge plus rien.
  {
    const c = fixtureVerte();
    delete c.intention.validation; c.intention.citations = []; delete c.contraintes; delete c.non_objectifs; delete c.arbitrage;
    delete c.strategies[0].indicateur; delete c.strategies[0].valeur_actuelle; c.strategies[0].cible = "à fixer";
    delete c.tactiques[0].alternative_ecartee; c.tactiques[0].statut_justification = "évidente";
    c.tactiques[0].autres_elements[0].type = "gadget"; c.historique = []; delete c.strategies[1].motif_retrait;
    c.version = "v1"; delete c.date; c.tactiques.push({ ...c.tactiques[0], id: "STR-1", exigences: ["E-001"], autres_elements: [] });
    const r = juger(c, { referentiel: ref });
    cas.push({ nom: "cascade lacunaire (U1, I1 à I4, S1, S2, T1, T4, H1, H2, F1 version retirés) : valide, sans avertissement", attendu: "PASS",
      ok: verdictDe(r.findings) === "PASS" && avertissementsDe(r.findings).length === 0 });
  }
  // Le format inconnu est une erreur d'usage, pas un avertissement.
  {
    const c = fixtureVerte(); c.format = "produit/cascade";
    const r = juger(c, { referentiel: ref });
    cas.push({ nom: "cas rouge — format étranger : erreur d'usage (F1 ERREUR)", attendu: "ERREUR",
      ok: r.erreur === true && verdictDe(r.findings) === "ERREUR" && r.findings[0].regle === "F1" });
  }
  // Les mesures d'information, non jugées.
  {
    const sans = fixtureVerte(); delete sans.parties_prenantes[1].utilisateur_final;
    const r = juger(sans, { referentiel: ref });
    cas.push({ nom: "aucun utilisateur final : compté en M5, sans avertissement", attendu: "PASS + M5",
      ok: verdictDe(r.findings) === "PASS" && avertissementsDe(r.findings).length === 0 && r.mesures.M5_sans_utilisateur_final.length === 1 });
    const avec = juger(fixtureVerte(), { referentiel: ref });
    cas.push({ nom: "utilisateur final nommé : M5 vide", attendu: "M5 vide", ok: avec.mesures.M5_sans_utilisateur_final.length === 0 });
    const m = fixtureVerte(); m.tactiques[0].exigences.push("E-099");
    const rm = juger(m, { referentiel: ref, testsCites: new Set(["E-001"]) });
    cas.push({ nom: "exigence citée inconnue du référentiel : M6, et exigence sans test : M3, sans avertissement", attendu: "PASS + M3 + M6",
      ok: verdictDe(rm.findings) === "PASS" && avertissementsDe(rm.findings).length === 0
        && rm.mesures.M6_exigences_inconnues_du_referentiel[0] === "E-099" && rm.mesures.M3_exigences_sans_test.join() === "E-002,E-099" });
  }
  // TF-3121 : le motif par défaut se lit sur les préfixes du référentiel. Rouge d'avant : le défaut `\bE-\d{3}\b` ne voit pas EF-xx ni ENF-xx, et toutes les exigences paraissent sans test.
  {
    const ids = ["EF-01", "EF-102", "ENF-03", "E-004"];
    const motif = motifDesExigences(ids);
    cas.push({ nom: "motif par défaut : les préfixes du référentiel (EF, ENF, E), chiffres en nombre quelconque", attendu: "motif ordonné", ok: motif === "\\b(?:ENF|EF|E)-\\d+\\b" });
    cas.push({ nom: "motif par défaut sans référentiel : E, EF et ENF", attendu: "motif ordonné", ok: motifDesExigences() === motif && motifDesExigences([]) === motif });
    const dossier = mkdtempSync(join(tmpdir(), "cascade-isto-"));
    try {
      writeFileSync(join(dossier, "test_exigences.py"), "# couvre EF-01, EF-102 et ENF-03 ; REF-9 et XEF-02 ne sont pas des exigences\n# E-004 aussi\n", "utf8");
      const ancien = lireTestsCites(dossier, "\\bE-\\d{3}\\b");
      const nouveau = lireTestsCites(dossier, motif);
      cas.push({ nom: "cas rouge d'avant — l'ancien défaut E-\\d{3} ne cite que E-004 : EF-01, EF-102 et ENF-03 paraissent sans test", attendu: "3 faux M3",
        ok: [...ancien].join() === "E-004" && juger(fixtureEF(ids), { referentiel: ids, testsCites: ancien }).mesures.M3_exigences_sans_test.length === 3 });
      cas.push({ nom: "motif par défaut — les 4 exigences citées sont vues, REF-9 et XEF-02 ne sont pas prises pour des exigences, M3 est vide", attendu: "M3 vide",
        ok: [...nouveau].sort().join() === "E-004,EF-01,EF-102,ENF-03" && juger(fixtureEF(ids), { referentiel: ids, testsCites: nouveau }).mesures.M3_exigences_sans_test.length === 0 });
    } finally { rmSync(dossier, { recursive: true, force: true }); }
  }
  // La ligne de commande : le code de sortie, de bout en bout. Un avertissement sort en 0 ; seuls l'illisible et le format inconnu sortent en 2.
  {
    const dossier = mkdtempSync(join(tmpdir(), "cascade-isto-cli-"));
    try {
      const moi = fileURLToPath(import.meta.url);
      const ecrire = (nom, contenu) => { const p = join(dossier, nom); writeFileSync(p, typeof contenu === "string" ? contenu : JSON.stringify(contenu), "utf8"); return p; };
      const jouer = (...a) => spawnSync(process.execPath, [moi, ...a], { encoding: "utf8" });
      const exig = ecrire("EXIGENCES.json", { exigences: [{ id: "E-001" }, { id: "E-002" }, { id: "E-003" }] });
      const orph = jouer(ecrire("orphelin.json", fixtureVerte()), "--exigences", exig);
      let rapport = null; try { rapport = JSON.parse(orph.stdout); } catch { /* laissé à null */ }
      cas.push({ nom: "cas rouge de bout en bout — une exigence orpheline : exit 0, avertissement O1 dit", attendu: "exit 0 + O1 AVERTISSEMENT",
        ok: orph.status === 0 && rapport?.verdict === "PASS" && rapport?.avertissements === 1 && regleAvertit(rapport.findings, "O1") });
      const verte = jouer(ecrire("verte.json", fixtureVerte()), "--exigences", ecrire("EXIGENCES-2.json", { exigences: [{ id: "E-001" }, { id: "E-002" }] }));
      cas.push({ nom: "fixture verte de bout en bout → exit 0, 0 avertissement", attendu: "exit 0", ok: verte.status === 0 && JSON.parse(verte.stdout).avertissements === 0 });
      cas.push({ nom: "cas rouge — fichier illisible (JSON cassé) → exit 2, jamais un plantage", attendu: "exit 2", ok: jouer(ecrire("casse.json", "{ pas du json")).status === 2 });
      cas.push({ nom: "cas rouge — fichier absent → exit 2", attendu: "exit 2", ok: jouer(join(dossier, "absent.json")).status === 2 });
      cas.push({ nom: "cas rouge — format inconnu → exit 2", attendu: "exit 2", ok: jouer(ecrire("etranger.json", { format: "produit/cascade" })).status === 2 });
    } finally { rmSync(dossier, { recursive: true, force: true }); }
  }
  for (const c of cas) console.log(`  [${c.ok ? "PASS" : "FAIL"}] ${c.nom} → ${c.attendu}`);
  const casse = cas.filter((c) => !c.ok);
  console.log(`\noracle-cascade-isto self-test : ${cas.length - casse.length}/${cas.length} PASS (double sens : chaque règle avertit sur sa fixture rouge sans jamais bloquer, et le gabarit à jour passe là où le texte périmé est refusé)`);
  process.exit(casse.length ? 1 : 0);
}

const LANCE_EN_DIRECT = process.argv[1] === fileURLToPath(import.meta.url);
if (LANCE_EN_DIRECT) {
  const args = process.argv.slice(2);
  if (args[0] === "--self-test") selfTest();
  const opt = (nom) => { const i = args.indexOf(nom); return i >= 0 ? args[i + 1] : null; };
  const erreurUsage = (message, cible = null) => {
    console.log(JSON.stringify({ oracle: "oracle-cascade-isto", version: VERSION, verdict: "ERREUR", ...(cible ? { cible } : {}), message }));
    process.exit(2);
  };
  const cible = args[0];
  if (!cible || cible.startsWith("--") || !existsSync(cible))
    erreurUsage("cascade introuvable — usage : node oracle-cascade-isto.mjs <CASCADE.json> [--exigences <EXIGENCES.json>] [--tests <dossier>] [--motif <regex>] | --self-test");
  let cascade;
  try { cascade = JSON.parse(readFileSync(cible, "utf8")); } catch (e) { erreurUsage(`cascade illisible (JSON) : ${e.message.slice(0, 120)}`, cible); }
  const fExig = opt("--exigences");
  let referentiel = null;
  if (fExig) {
    try { referentiel = (JSON.parse(readFileSync(fExig, "utf8")).exigences ?? []).map((e) => e.id); }
    catch (e) { erreurUsage(`référentiel d'exigences illisible : ${e.message.slice(0, 120)}`, fExig); }
  }
  const dTests = opt("--tests");
  const testsCites = dTests ? lireTestsCites(dTests, opt("--motif") ?? motifDesExigences(referentiel)) : null;
  const { findings, mesures } = juger(cascade, { referentiel, testsCites });
  const verdict = verdictDe(findings);
  console.log(JSON.stringify({ oracle: "oracle-cascade-isto", version: VERSION, cible, verdict,
    avertissements: avertissementsDe(findings).length, findings, mesures, non_juge: NON_JUGE }, null, 1));
  process.exit(verdict === "ERREUR" ? 2 : 0);
}
