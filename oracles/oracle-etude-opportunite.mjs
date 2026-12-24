#!/usr/bin/env node
/**
 * oracle-etude-opportunite.mjs — juge une étude d'opportunité contre le gabarit
 * gabarits\ETUDE-OPPORTUNITE.md (TF-0155, décidé le 13/08).
 *
 * Règles (E1-E7, chacune binaire) :
 *   E1 sections du gabarit présentes (partition, non-recouvrement, état de l'art,
 *      options, verdict) ;
 *   E2 chaque ligne du tableau de non-recouvrement porte une CITATION non vide ;
 *   E3 état de l'art : ≥ 5 sources datées (< 24 mois non jugeable hors ligne : la DATE
 *      est exigée, sa fraîcheur relève de la revue) OU mention « non instruit » motivée ;
 *   E4 jeu fermé O0-O4 : O0 présente et traitée (réfutée ou retenue), aucune option O5+ ;
 *   E5 verdict UNIQUE (« Option retenue : » suivie d'une seule option) ;
 *   E6 zéro terme subjectif nu (élégant, moderne, séduisant, prometteur sans mesure) ;
 *   E7 plan de revue daté (AAAA-MM-JJ ou AAAAMMJJ) ;
 *   E8 aucun effort chiffré en JOURS sur une ligne de coût/estimation (TF-0408, 20/08 :
 *      avec l'IA un nombre de jours n'a pas de sens — complexité simple|moyen|complexe|
 *      très complexe × durée court|moyen|long|très long, comme au rapport d'audit) ;
 *
 * Règles RETIRÉES le 20/12/2026 (D-308 (b), ISTO 3.0 ; les retraits par rapport à la version 2.1.0 se lisent dans
 * l'historique git de references\INTENTION.md et dans references\ISTO-OUTILLAGE.md) — leurs numéros ne sont pas réemployés :
 *   E9  (section « Intention de l'utilisateur » présente) — remplacée par E12 (capture en 4
 *       pièces), E11 (réponse en tête), E13 (usages) et E14 (bornes avec alternative) ;
 *   E10 (test rétro présent, joué par l'auteur) — remplacée par E15 (test du lecteur).
 *   Le fait qui les a portées : le refus du 01/09/2026, « cette étude n'explique rien. Je ne sais
 *   pas ce qu'on peut faire avec ces outils […] pourquoi 6 marchés et pas 7 » — une étude qui
 *   passait E9 et E10 sans jamais écrire les usages possibles.
 *
 * Règles NEUVES (20/12/2026, D-308 (b)), AVERTISSANTES : statut « AVERT », jamais de FAIL, exit 0 ;
 * leur effet se mesure d'abord. Une étude datée d'avant le 2026-12-20 n'est pas jugée par elles
 * (antériorité : date du nom de fichier, à défaut celle du titre, à défaut `verifie_le`/`date`).
 *   E11 la réponse et sa recommandation sont la PREMIÈRE section (remplace E9) ;
 *   E12 la capture porte les 4 pièces (usage, critère de succès, forme du livrable, questions à
 *       rejouer), chacune citée (guillemets) ou marquée « déduite » (remplace E9) ;
 *   E13 une section des usages possibles : ce qu'on peut faire, avec quelles données, pour quel
 *       usage, quel intérêt (remplace E9) ;
 *   E14 une section des bornes retenues, chacune avec son alternative écartée (remplace E9) ;
 *   E15 la ligne « Test du lecteur » du verdict, renseignée (remplace E10).
 * Non jugé : que la capture est la vraie, que les usages sont justes, que le test du lecteur a eu
 * lieu avec un relecteur indépendant — seule la présence se mesure.
 *
 * Usage : node oracle-etude-opportunite.mjs <etude.md>        → verdict JSON
 *         node oracle-etude-opportunite.mjs --self-test       → fixtures double sens
 * Exit : 0 PASS · 1 FAIL · 2 non jugeable.
 */
import { existsSync, readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

function juger(texte, nomFichier = "") {
  const findings = [];
  const ok = (regle, message) => findings.push({ regle, statut: "PASS", message });
  const ko = (regle, message) => findings.push({ regle, statut: "FAIL", message });

  // E1 — sections
  const sections = [
    [/partition du probl/i, "1. Partition du problème"],
    [/non-recouvrement/i, "2. Non-recouvrement contre l'existant"],
    [/état de l'art|etat de l'art/i, "3. État de l'art daté"],
    [/options?\s*[—–-]\s*jeu fermé|## 4\.\s*options/i, "4. Options — jeu fermé O0-O4"],
    [/## 5\.\s*verdict|^## verdict/im, "5. Verdict"],
  ];
  const absentes = sections.filter(([re]) => !re.test(texte)).map(([, nom]) => nom);
  absentes.length
    ? ko("E1", `section(s) absente(s) : ${absentes.join(" · ")}`)
    : ok("E1", "les 5 sections du gabarit sont présentes");

  // E2 — citations du non-recouvrement : lignes de tableau à 3 colonnes après l'en-tête
  // TF-1435 (28/09/2026, retour Produit-78 20260928a RP-1) : découper sur CHAQUE occurrence du
  // mot « non-recouvrement » coupait le bloc à la 2e mention — une phrase d'intro qui reprend le
  // mot de section (« Ce non-recouvrement se vérifie… ») réduisait le bloc lu à quelques mots, et
  // le tableau réel (après cette phrase) tombait dans la coupure suivante, invisible. On découpe
  // désormais sur la LIGNE DE TITRE (`^##…`), comme E9 le fait déjà pour l'intention.
  const blocNR = (texte.split(/^##[^\n]*non-recouvrement[^\n]*$/im)[1] || "").split(/\n## /)[0];
  const lignesNR = blocNR.split("\n").filter((l) => /^\|/.test(l.trim()))
    .filter((l) => !/^\|[\s:-]+\|/.test(l.trim())) // séparateur markdown
    .slice(1); // en-tête
  if (!lignesNR.length) ko("E2", "aucune ligne au tableau de non-recouvrement — le verdict n'est pas instruit");
  else {
    const sansCitation = lignesNR.filter((l) => {
      const cellules = l.split("|").map((c) => c.trim());
      return (cellules[2] || "").length < 5; // colonne « Citation »
    });
    sansCitation.length
      ? ko("E2", `${sansCitation.length} ligne(s) de non-recouvrement SANS citation — « ne semble pas exister » n'est pas un verdict`)
      : ok("E2", `${lignesNR.length} ligne(s) de non-recouvrement, toutes citées`);
  }

  // DATES RECONNUES (D-55 (a) du 03/10/2026, Produit-02 RT-125). LE FAIT : une étude datait ses 5
  // sources « 13/03/2026 », « 23/09/2026 »… et son plan de revue « le 15/10/2026 », la convention
  // de date française des livrables. E3 rendait « 0 source(s) datée(s) » et E7 « plan de revue
  // absent ou non daté » : les deux motifs n'acceptaient que l'année EN TÊTE, et le produit a
  // réécrit ses dates en AAAA-MM-JJ pour passer, contre sa propre convention. Les deux formes sont
  // reconnues par une seule alternative : une date n'est comptée qu'une fois.
  const DATE_SRC = String.raw`(?:\b20\d{2}[-/.]?\d{2}(?:[-/.]?\d{2})?\b|\b(?:0?[1-9]|[12]\d|3[01])/(?:0?[1-9]|1[0-2])/20\d{2}\b)`;
  const RE_DATE_G = new RegExp(DATE_SRC, "g");
  const RE_PLAN_DATE = new RegExp(String.raw`plan de revue[^\n]*` + DATE_SRC, "i");

  // E3 — sources datées ou « non instruit » motivé
  // TF-1435 (28/09/2026, retour Produit-78 20260928a RP-1) : LE FAIT MESURÉ. Une 2e mention de
  // « état de l'art » dans la PHRASE D'INTRODUCTION de la section (« Cet état de l'art recense… »)
  // faisait de cette phrase la fin du bloc lu — `.split()` coupe sur CHAQUE occurrence, et prendre
  // `[1]` ne rend que ce qui vit ENTRE la 1re et la 2e. Sur l'étude qui a payé ce défaut, le bloc
  // lu tombait à 2 mots et les 21 sources réelles, situées après la 2e mention, vivaient dans
  // `[2]`, jamais lu : l'oracle rendait « 0 source(s) datée(s) » sur une étude qui en portait 21.
  // Le remède, déjà tenu par E9 pour l'intention : découper sur la LIGNE DE TITRE (`^##…`), qui
  // n'apparaît qu'une fois — une mention DANS la prose du corps ne commence jamais une ligne par
  // `##` et ne peut donc plus se faire passer pour une 2e section.
  const blocEA = (texte.split(/^##[^\n]*(?:état de l'art|etat de l'art)[^\n]*$/im)[1] || "").split(/\n## /)[0];
  const nonInstruit = /non instruit/i.test(blocEA);
  const datees = (blocEA.match(RE_DATE_G) || []).length;
  if (nonInstruit && /non instruit[^\n]{6,}/i.test(blocEA))
    ok("E3", "état de l'art déclaré « non instruit », motivé — jamais d'entre-deux");
  else if (nonInstruit) ko("E3", "« non instruit » sans motif");
  else if (datees >= 5) ok("E3", `${datees} source(s) datée(s)`);
  else ko("E3", `${datees} source(s) datée(s) — ≥ 5 exigées, ou « non instruit » motivé`);

  // E4 — jeu fermé, O0 traitée
  const options = new Set((texte.match(/\bO([0-9])\b/g) || []).map((o) => o));
  const horsJeu = [...options].filter((o) => Number(o.slice(1)) > 4);
  if (!options.has("O0")) ko("E4", "O0 (ne rien faire) absente — le statu quo se réfute ou se retient, jamais par omission");
  else if (horsJeu.length) ko("E4", `option(s) hors jeu fermé O0-O4 : ${horsJeu.join(", ")}`);
  else ok("E4", `jeu fermé tenu (${[...options].sort().join(", ")}), O0 traitée`);

  // E5 — verdict unique
  const retenues = texte.match(/option retenue[^\n]*/gi) || [];
  if (retenues.length !== 1) ko("E5", `${retenues.length} mention(s) « Option retenue » — il en faut exactement une`);
  else if (/O\d.*\bet\b.*O\d/i.test(retenues[0])) ko("E5", "verdict multiple — un verdict désigne UNE option");
  else ok("E5", `verdict unique : ${retenues[0].slice(0, 70)}`);

  // E6 — termes subjectifs nus
  // TF-0474 bis (23/08) : `\b` est ASCII, donc `\b(élégant` ne matchait JAMAIS « élégant » et
  // `séduisant` était mort lui aussi — la règle cherchait deux mots qu'elle ne pouvait pas voir.
  // Trouvé par `oracle-pieges-regex` sur le parc. La borne connaît désormais les accents.
  const subjectifs = (texte.match(/(?<![0-9A-Za-zÀ-ÿ])((?:élégant|elegant)(?:e|es|s)?|modernes?|séduisant(?:e|es|s)?|prometteu(?:r|se)s?|intuitifs?|intuitives?)(?![0-9A-Za-zÀ-ÿ])/gi) || []);
  subjectifs.length
    ? ko("E6", `terme(s) subjectif(s) sans mesure : ${[...new Set(subjectifs.map((s) => s.toLowerCase()))].join(", ")}`)
    : ok("E6", "aucun critère subjectif nu");

  // E7 — plan de revue daté
  RE_PLAN_DATE.test(texte)
    ? ok("E7", "plan de revue daté")
    : ko("E7", "plan de revue absent ou non daté — un verdict sans rendez-vous avec les faits ne se corrige jamais");

  // E8 — l'effort ne se chiffre pas en jours (TF-0408) : sur toute ligne portant un
  // marqueur de coût/estimation, une unité « j / jours / j-h » chiffrée est un défaut.
  // Les FAITS datés (« trois jours de production », préavis 60 jours) vivent hors de ces
  // lignes et ne sont pas jugés — la règle vise l'ESTIMATION, pas la mesure.
  const lignesCout = texte.split("\n").filter((l) => /co[uû]t|estimation|effort estimé|charge estimée/i.test(l));
  const enJours = lignesCout.filter((l) => /(?:\d+(?:[.,]\d+)?|½)\s*(?:à\s*\d+(?:[.,]\d+)?\s*)?j(?:ours?)?\b|jours?[- ]hommes?/i.test(l));
  enJours.length
    ? ko("E8", `${enJours.length} ligne(s) de coût chiffrée(s) en JOURS — avec l'IA un nombre de jours n'a pas de sens : complexité (simple|moyen|complexe|très complexe) × durée (court|moyen|long|très long). Ex. : ${enJours[0].trim().slice(0, 90)}`)
    : ok("E8", "aucune estimation en jours — l effort parle en complexité × durée");

  // E9 et E10 sont RETIRÉES (20/12/2026, D-308 (b)) : voir l'en-tête. Les règles qui les
  // remplacent suivent ; elles avertissent, elles ne bloquent jamais.
  const av = (regle, message) => findings.push({ regle, statut: "AVERT", message: `${message} — règle neuve, avertissante (ISTO 3.0, D-308 (b)) ; ${REMPLACE[regle]}` });
  const date = dateDeLEtude(texte, nomFichier);
  if (date && date < DATE_ISTO3) {
    findings.push({ regle: "E11-E15", statut: "SANS_OBJET", message: `étude datée du ${date}, antérieure au ${DATE_ISTO3} : les règles neuves de l'ISTO 3.0 ne la jugent pas (antériorité)` });
    return findings;
  }
  const parties = sectionsDe(texte);

  // E11 — la réponse et sa recommandation sont en tête : la PREMIÈRE section de l'étude.
  const premiere = parties[0];
  premiere && /r[ée]ponse|recommandation/i.test(premiere.titre) && /recommand/i.test(premiere.corps) && premiere.corps.replace(/\s/g, "").length >= 40
    ? findings.push({ regle: "E11", statut: "PASS", message: `la réponse et sa recommandation ouvrent l'étude (« ${premiere.titre.slice(0, 50)} »)` })
    : av("E11", premiere ? `la première section (« ${premiere.titre.slice(0, 50)} ») n'est pas la réponse et sa recommandation — un lecteur qui s'arrête en tête doit savoir quoi décider` : "aucune section — la réponse et sa recommandation sont à écrire en tête");

  // E12 — la capture en 4 pièces, chacune citée (guillemets) ou marquée « déduite ».
  const capture = parties.find((s) => /capture/i.test(s.titre));
  if (!capture) av("E12", "section de capture absente — l'usage, le critère de succès, la forme du livrable et les questions à rejouer s'écrivent avant l'étude");
  else {
    const PIECES = [
      ["usage", /^[\s|*\-•]*\**usage\b/i],
      ["critère de succès", /^[\s|*\-•]*\**crit[èe]re de succ[èe]s/i],
      ["forme du livrable", /^[\s|*\-•]*\**forme du livrable/i],
      ["questions à rejouer", /^[\s|*\-•]*\**questions?\s+(?:à|a)\s+rejouer/i],
    ];
    const lignes = capture.corps.split("\n");
    const absentes = [], nues = [];
    for (const [nom, re] of PIECES) {
      const i = lignes.findIndex((l) => re.test(l));
      if (i < 0) { absentes.push(nom); continue; }
      let j = i + 1; // la pièce court jusqu'à la ligne vide ou la pièce suivante
      while (j < lignes.length && lignes[j].trim() && !PIECES.some(([, r]) => r.test(lignes[j]))) j++;
      const segment = lignes.slice(i, j).join(" ");
      if (!/[«»“”"]|d[ée]duite?s?\b/i.test(segment)) nues.push(nom);
    }
    absentes.length || nues.length
      ? av("E12", [absentes.length ? `pièce(s) absente(s) de la capture : ${absentes.join(", ")}` : "", nues.length ? `pièce(s) ni citée(s) ni marquée(s) « déduite » : ${nues.join(", ")}` : ""].filter(Boolean).join(" · "))
      : findings.push({ regle: "E12", statut: "PASS", message: "les 4 pièces de la capture sont présentes, chacune citée ou marquée « déduite »" });
  }

  // E13 — les usages possibles : ce qu'on peut faire, avec quelles données, pour quel usage, quel intérêt.
  const usages = parties.find((s) => /\busages?\b/i.test(s.titre) && !/capture/i.test(s.titre));
  if (!usages) av("E13", "section des usages possibles absente — le lecteur ne sait pas ce qu'on peut faire, avec quelles données, pour quel usage et quel intérêt");
  else {
    const t = tableauDe(usages.corps);
    const entete = t ? t.entete.join(" | ") : "";
    const vide = t ? t.lignes.filter((c) => c.some((x) => x.length < 3)).length : 0;
    if (t) {
      !t.lignes.length ? av("E13", "tableau des usages sans ligne")
        : !(/donn[ée]es/i.test(entete) && /int[ée]r[êe]t/i.test(entete)) ? av("E13", "tableau des usages sans colonne « données » ou sans colonne « intérêt »")
        : vide ? av("E13", `${vide} ligne(s) d'usage avec une case vide ou de moins de 3 caractères`)
        : findings.push({ regle: "E13", statut: "PASS", message: `${t.lignes.length} usage(s) décrit(s), avec leurs données et leur intérêt` });
    } else /donn[ée]es/i.test(usages.corps) && /int[ée]r[êe]t/i.test(usages.corps) && usages.corps.replace(/\s/g, "").length >= 100
      ? findings.push({ regle: "E13", statut: "PASS", message: "section des usages en prose, qui nomme données et intérêt" })
      : av("E13", "section des usages sans tableau ni prose qui nomme les données et l'intérêt");
  }

  // E14 — les bornes retenues, chacune avec son alternative écartée.
  const bornes = parties.find((s) => /\bbornes?\s+retenues?\b/i.test(s.titre));
  if (!bornes) av("E14", "section des bornes absente — « pourquoi 6 marchés et pas 7 » ne se lit nulle part");
  else {
    const t = tableauDe(bornes.corps);
    if (t) {
      const col = t.entete.findIndex((c) => /altern/i.test(c));
      const sans = col < 0 ? -1 : t.lignes.filter((c) => (c[col] || "").length < 5).length;
      !t.lignes.length ? av("E14", "tableau des bornes sans ligne")
        : col < 0 ? av("E14", "tableau des bornes sans colonne « alternative écartée »")
        : sans ? av("E14", `${sans} borne(s) sans alternative écartée`)
        : findings.push({ regle: "E14", statut: "PASS", message: `${t.lignes.length} borne(s), chacune avec son alternative écartée` });
    } else /altern/i.test(bornes.corps) && bornes.corps.replace(/\s/g, "").length >= 60
      ? findings.push({ regle: "E14", statut: "PASS", message: "bornes en prose, avec leur alternative écartée" })
      : av("E14", "section des bornes sans tableau ni prose qui nomme l'alternative écartée");
  }

  // E15 — la ligne « Test du lecteur » : qui l'a joué, quand, le résultat. Seule la présence se mesure.
  const corpsSansComm = texte.replace(/<!--[\s\S]*?-->/g, "");
  const ls = corpsSansComm.split("\n");
  // La ligne porte le libellé en tête (puce, case de tableau ou gras) : une mention dans la prose ne compte pas.
  const k = ls.findIndex((l) => /^\s*(?:[-*•]\s*)?(?:\|\s*)?\**\s*test du lecteur/i.test(l));
  const kt = ls.findIndex((l) => /^\s*#+[^\n]*test du lecteur/i.test(l));
  let reste = null;
  if (k >= 0) {
    reste = ls[k].replace(/^.*?test du lecteur[\s*:—–-]*/i, "");
    for (let n = k + 1; n < ls.length && ls[n].trim() && !/^\s*(?:[-*•]\s|#|\|)/.test(ls[n]); n++) reste += " " + ls[n];
  } else if (kt >= 0) {
    reste = "";
    for (let n = kt + 1; n < ls.length && !/^\s*#/.test(ls[n]); n++) reste += " " + ls[n];
  }
  reste !== null && reste.replace(/[\s*|]/g, "").length >= 25
    ? findings.push({ regle: "E15", statut: "PASS", message: "ligne « Test du lecteur » renseignée" })
    : av("E15", reste === null ? "ligne « Test du lecteur » absente du verdict — un livrable à enjeu se fait lire par quelqu'un qui ne l'a pas écrit avant la remise" : "ligne « Test du lecteur » vide ou squelettique — qui l'a joué, quand, avec quel résultat");

  return findings;
}

// ISTO 3.0 (D-308 (b) du 20/12/2026) — les règles neuves ne jugent que les études datées de ce jour ou après.
const DATE_ISTO3 = "2026-12-20";
const REMPLACE = {
  E11: "remplace E9 (retirée), avec E12, E13 et E14",
  E12: "remplace E9 (retirée : section « Intention de l'utilisateur »)",
  E13: "remplace E9 (retirée), avec E11, E12 et E14",
  E14: "remplace E9 (retirée), avec E11, E12 et E13",
  E15: "remplace E10 (retirée : test rétro joué par l'auteur)",
};

// La date d'une étude : le nom de fichier (AAAAMMJJ, en tête ou avant l'indice), à défaut le
// titre (« — 20261220c »), à défaut `verifie_le` ou `date` du préambule. Rend AAAA-MM-JJ ou null.
function dateDeLEtude(texte, nomFichier) {
  const RE = /(?<!\d)(20\d{2})(\d{2})(\d{2})(?!\d)/;
  const depuis = (s) => { const m = RE.exec(s || ""); return m ? `${m[1]}-${m[2]}-${m[3]}` : null; };
  const nom = (nomFichier || "").split(/[\\/]/).pop();
  const titre = (texte.split("\n").find((l) => /^# /.test(l)) || "");
  const front = /^---\n([\s\S]*?)\n---/.exec(texte);
  const iso = front ? /^(?:verifie_le|date)\s*:\s*(20\d{2}-\d{2}-\d{2})/m.exec(front[1]) : null;
  return depuis(nom) || depuis(titre) || (iso ? iso[1] : null);
}

// Les sections de niveau 2 (`## …`), dans l'ordre : { titre, corps }.
function sectionsDe(texte) {
  const sans = texte.replace(/<!--[\s\S]*?-->/g, "").replace(/^---\n[\s\S]*?\n---\n/, "");
  const morceaux = sans.split(/^## /m).slice(1);
  return morceaux.map((m) => { const i = m.indexOf("\n"); return { titre: (i < 0 ? m : m.slice(0, i)).trim(), corps: i < 0 ? "" : m.slice(i + 1) }; });
}

// Le premier tableau markdown d'un bloc : { entete: [cellules], lignes: [[cellules]] }, ou null.
function tableauDe(bloc) {
  const l = bloc.split("\n").map((x) => x.trim());
  const i = l.findIndex((x, n) => /^\|/.test(x) && /^\|[\s:|-]+\|?$/.test(l[n + 1] || ""));
  if (i < 0) return null;
  const cellules = (x) => x.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  const lignes = [];
  for (let n = i + 2; n < l.length && /^\|/.test(l[n]); n++) lignes.push(cellules(l[n]));
  return { entete: cellules(l[i]), lignes };
}

function verdictDe(findings) {
  return findings.some((f) => f.statut === "FAIL") ? "FAIL" : "PASS";
}

const arg = process.argv[2];
if (arg === "--self-test") {
  const dir = mkdtempSync(join(tmpdir(), "etude-"));
  // La verte suit le gabarit 2.0.0 (20/12/2026, D-308 (b)) : elle est datée du jour des règles neuves,
  // donc E11 à E15 la jugent, et elle les passe toutes.
  const verte = `# Étude d'opportunité — test — 20261220a
## La réponse et sa recommandation
Un oracle d'étude vaut d'être construit : il tient la forme à moindre coût. Recommandation : retenir O1,
un gabarit et son oracle, complexité moyen, durée court.
## Seuil de déclenchement
Objet durable créé : oui (oracle).
## Capture de la demande
| Pièce | Dans les mots du demandeur, ou « déduite » |
|---|---|
| Usage | « Savoir si un oracle d'étude vaut d'être construit, pour décider moi-même. » |
| Critère de succès | déduite : je sais pourquoi O1 et pas O2 |
| Forme du livrable | déduite : une étude à jeu fermé d'options |
| Questions à rejouer | « Pour quels usages, avec quels intérêts ? » |
## Les usages possibles
| Ce qu'on peut faire | Avec quelles données | Pour quel usage | Quel intérêt |
|---|---|---|---|
| Refuser une étude sans citation | les lignes du tableau de non-recouvrement | décider avant d'engager un travail | éviter une re-instruction payée 3 fois |
## Les bornes retenues
| Borne | Valeur retenue | Alternative écartée | Raison |
|---|---|---|---|
| Nombre d'options | 5 (O0 à O4) | un jeu ouvert sans plafond | un jeu ouvert ne se compare pas |
## Contraintes et non-objectifs
Contrainte : aucun appel payant (REGLES-PROJET.md). Non-objectif : juger le fond du verdict.
## 0. Traitement des entrants
Les impératifs de TF-9999 sont cités, jamais exécutés.
## 1. Partition du problème
Deux sous-questions : A (grille), B (mémoire des refus).
## 2. Non-recouvrement contre l'existant
Ce non-recouvrement se vérifie ligne à ligne, existant par existant (TF-1435 : 2e mention du
mot de section dans l'intro — la citation réelle doit rester lisible malgré elle).
| Existant examiné | Citation | Verdict |
|---|---|---|
| quality-oracles | registre-oracles.md §3 « aucun oracle d'étude » | ne recouvre pas |
## 3. État de l'art daté
Cet état de l'art recense cinq sources indépendantes, datées et vérifiées (TF-1435 : 2e mention
du mot de section dans l'intro — les dates réelles, plus bas, doivent rester lisibles malgré elle).
Sources : ADR (2025-03-01) · RFC (2025-06-11) · DACI (2026-01-08) · gabarit X (2025-11-30) · revue Y (2026-05-02).
## 4. Options — jeu fermé O0-O4
- O0 — ne rien faire : réfutée, coût du statu quo cité (re-instruction payée 3 fois, BOUCLE l.584).
- O1 — gabarit + oracle. Coût : complexité moyen · durée court ; dette nulle.
## 5. Verdict
- Option retenue : O1.
- Plan de revue : 2027-03-20.
- Test du lecteur : joué le 20/12/2026 par un relecteur sans le contexte ; il décide O1 avec la seule étude, 0 question sans réponse.
`;
  const TEST_LECTEUR = "- Test du lecteur : joué le 20/12/2026 par un relecteur sans le contexte ; il décide O1 avec la seule étude, 0 question sans réponse.\n";
  const rouge = verte.replace("registre-oracles.md §3 « aucun oracle d'étude »", " ") // citation vidée
    .replace("Sources : ADR (2025-03-01) · RFC (2025-06-11) · DACI (2026-01-08) · gabarit X (2025-11-30) · revue Y (2026-05-02).",
      "Sources : ADR (2025-03-01) · RFC (2025-06-11).") // sources insuffisantes (E3), malgré la 2e mention
    .replace("Coût : complexité moyen · durée court ; dette nulle.", "Coût : 2-3 j."); // estimation en jours
  // RT-125 : la même verte, dates écrites JJ/MM/AAAA ; E3 compte toujours 5 sources, E7 voit le plan.
  const verteFr = verte
    .replace("Sources : ADR (2025-03-01) · RFC (2025-06-11) · DACI (2026-01-08) · gabarit X (2025-11-30) · revue Y (2026-05-02).",
      "Sources : ADR (01/03/2025) · RFC (11/06/2025) · DACI (08/01/2026) · gabarit X (30/11/2025) · revue Y (02/05/2026).")
    .replace("- Plan de revue : 2027-03-20.", "- Plan de revue : le 20/03/2027.");
  writeFileSync(join(dir, "verte-fr.md"), verteFr, "utf8");
  writeFileSync(join(dir, "verte.md"), verte, "utf8");
  writeFileSync(join(dir, "rouge.md"), rouge, "utf8");
  const moi = fileURLToPath(import.meta.url);
  const rv = spawnSync(process.execPath, [moi, join(dir, "verte.md")], { encoding: "utf8" });
  const rr = spawnSync(process.execPath, [moi, join(dir, "rouge.md")], { encoding: "utf8" });
  const casse = [];
  if (rv.status !== 0) casse.push("la fixture VERTE ne passe pas : " + rv.stdout);
  else {
    // TF-1435 — LA VERTE PORTE DÉSORMAIS UNE 2e MENTION du mot de section dans l'intro de E2 et
    // E3 (comme le défaut mesuré) : si le découpage retombait sur la coupure « chaque occurrence »,
    // ces deux règles ne verraient plus ni la citation ni les 5 dates, et la verte FAILrait. Les
    // voir PASS, avec le compte EXACT, est la preuve que le bloc lu est bien celui d'après le
    // TITRE, pas celui d'entre les deux mentions.
    if (!/"E3"[^}]*PASS[^}]*5 source\(s\) dat/.test(rv.stdout))
      casse.push("la verte (état de l'art mentionné 2 fois) ne compte plus 5 sources datées sur E3 — la 2e mention (dans l'intro de section) recoupe encore le bloc lu");
    if (!/"E2"[^}]*PASS[^}]*1 ligne\(s\) de non-recouvrement, toutes cit/.test(rv.stdout))
      casse.push("la verte (non-recouvrement mentionné 2 fois) ne retrouve plus sa ligne citée sur E2 — la 2e mention (dans l'intro de section) recoupe encore le bloc lu");
  }
  const rf = spawnSync(process.execPath, [moi, join(dir, "verte-fr.md")], { encoding: "utf8" });
  if (rf.status !== 0 || !/"E3"[^}]*PASS[^}]*5 source\(s\) dat/.test(rf.stdout) || !/"E7"[^}]*PASS/.test(rf.stdout))
    casse.push("la verte aux dates JJ/MM/AAAA (RT-125) ne passe pas E3 à 5 sources et E7 : " + rf.stdout.slice(0, 300));
  // TF-2938 : E6 doit voir les flexions féminines et plurielles des termes subjectifs. Une fixture
  // rouge par forme (E6 seul), une verte voisine (mots qui contiennent un terme sans en être un).
  const jouer = (nom, texte) => {
    writeFileSync(join(dir, nom), texte, "utf8");
    const r = spawnSync(process.execPath, [moi, join(dir, nom)], { encoding: "utf8" });
    let findings = [];
    try { findings = JSON.parse(r.stdout).findings; } catch { /* sortie illisible : aucun constat, la fixture échoue plus bas */ }
    return {
      code: r.status,
      echecs: findings.filter((f) => f.statut === "FAIL").map((f) => f.regle),
      averts: findings.filter((f) => f.statut === "AVERT").map((f) => f.regle),
      regles: findings.map((f) => f.regle),
      findings,
    };
  };
  const O1 = "- O1 — gabarit + oracle. Coût : complexité moyen · durée court ; dette nulle.";
  for (const forme of ["élégant", "élégante", "élégantes", "elegant", "moderne", "modernes", "séduisante", "séduisants", "prometteur", "prometteuse", "prometteuses", "intuitif", "intuitive", "intuitives"]) {
    const r = jouer(`subj-${forme}.md`, verte.replace(O1, `- O1 — une approche ${forme}. Coût : complexité moyen · durée court ; dette nulle.`));
    if (r.code !== 1 || r.echecs.join() !== "E6") casse.push(`la forme « ${forme} » n'échoue pas sur E6 seule (TF-2938) : code ${r.code}, échecs [${r.echecs.join(",")}]`);
  }
  const voisine = jouer("subj-voisine.md", verte.replace(O1, "- O1 — modernisation par intuition ; élégamment écartée. Coût : complexité moyen · durée court ; dette nulle."));
  if (voisine.code !== 0) casse.push(`une phrase sans terme subjectif (modernisation, intuition, élégamment) échoue : [${voisine.echecs.join(",")}] (TF-2938)`);
  // TF-2939 : une revue datée d'une année seule n'a pas d'échéance ; E7 doit rester rouge (verrouillé sur fixture).
  for (const [libelle, plan] of [["une année seule", "revue en 2027."], ["une année et un trimestre", "au T2 2027"]]) {
    const r = jouer("revue-annee.md", verte.replace("- Plan de revue : 2027-03-20.", `- Plan de revue : ${plan}`));
    if (r.code !== 1 || r.echecs.join() !== "E7") casse.push(`un plan de revue daté de ${libelle} n'échoue pas sur E7 seule (TF-2939) : code ${r.code}, échecs [${r.echecs.join(",")}]`);
  }
  if (rr.status !== 1) casse.push("la fixture ROUGE (citation vidée, sources réduites) ne FAIL pas");
  else {
    if (!/"E2"[^}]*FAIL/.test(rr.stdout)) casse.push("la rouge échoue mais pas sur E2");
    // Sources réduites à 2 dates (sur les 5 attendues), la 2e mention de « état de l'art » toujours
    // dans l'intro : E3 doit rester capable de FAIL pour la BONNE raison (compte réel insuffisant),
    // pas d'être rendue aveugle — dans un sens comme dans l'autre — par la 2e mention.
    if (!/"E3"[^}]*FAIL[^}]*2 source\(s\) dat/.test(rr.stdout)) casse.push("la rouge (sources réduites à 2) échoue mais pas sur E3, ou avec un compte faux");
    if (!/"E8"[^}]*FAIL/.test(rr.stdout)) casse.push("la rouge (coût en jours) échoue mais pas sur E8");
  }

  // ISTO 3.0 (D-308 (b)) — E9 et E10 sont retirées ; E11 à E15 les remplacent, en avertissement.
  // 1) La verte (datée 20261220a) passe les 5 règles neuves, sans avertissement.
  const vv = jouer("neuve-verte.md", verte);
  const neuves = ["E11", "E12", "E13", "E14", "E15"];
  if (vv.code !== 0 || vv.averts.length || !neuves.every((r) => vv.findings.some((f) => f.regle === r && f.statut === "PASS")))
    casse.push(`la verte (gabarit 2.0.0) ne passe pas E11 à E15 sans avertissement : code ${vv.code}, avertissements [${vv.averts.join(",")}]`);
  // 2) Une rouge par règle neuve : elle avertit sur CETTE règle seule, exit 0 (jamais bloquante), et le
  //    message nomme la règle retirée qu'elle remplace. Chaque remède est la verte elle-même.
  const rougesNeuves = [
    ["E11", "réponse non placée en tête", verte.replace("## La réponse et sa recommandation", "## Contexte"), /remplace E9/],
    ["E12", "pièce « forme du livrable » absente", verte.replace(/\| Forme du livrable[^\n]*\n/, ""), /remplace E9/],
    ["E12", "pièce « usage » ni citée ni déduite", verte.replace("| « Savoir si un oracle d'étude vaut d'être construit, pour décider moi-même. » |", "| savoir si un oracle vaut le coup |"), /remplace E9/],
    ["E13", "section des usages absente", verte.replace("## Les usages possibles", "## Aperçu"), /remplace E9/],
    ["E13", "usage sans intérêt (case vide)", verte.replace("| éviter une re-instruction payée 3 fois |", "| |"), /remplace E9/],
    ["E14", "borne sans alternative écartée", verte.replace("| un jeu ouvert sans plafond |", "| |"), /remplace E9/],
    ["E14", "section des bornes absente", verte.replace("## Les bornes retenues", "## Réglages"), /remplace E9/],
    ["E15", "ligne « Test du lecteur » absente", verte.replace(TEST_LECTEUR, ""), /remplace E10/],
    ["E15", "ligne « Test du lecteur » vide", verte.replace(TEST_LECTEUR, "- Test du lecteur : fait.\n"), /remplace E10/],
  ];
  rougesNeuves.forEach(([regle, motif, texte], i) => {
    const r = jouer(`neuve-rouge-${i}.md`, texte);
    const f = r.findings.find((x) => x.regle === regle && x.statut === "AVERT");
    if (r.code !== 0 || r.averts.join() !== regle || r.echecs.length) casse.push(`rouge « ${motif} » : attendu un avertissement ${regle} seul et exit 0 ; obtenu code ${r.code}, avertissements [${r.averts.join(",")}], échecs [${r.echecs.join(",")}]`);
    else if (!rougesNeuves[i][3].test(f.message) || !/avertissante/.test(f.message)) casse.push(`rouge « ${motif} » : le message de ${regle} ne dit pas la règle retirée qu'il remplace, ni qu'il avertit`);
  });
  // 3) Antériorité : la même étude sans aucune pièce neuve, datée de la veille, n'est pas jugée par les règles neuves.
  const ancienne = verte.replace("20261220a", "20261219a")
    .replace(/## La réponse et sa recommandation[\s\S]*?## Seuil/, "## Seuil")
    .replace(/## Capture de la demande[\s\S]*?## 0\./, "## 0.")
    .replace(TEST_LECTEUR, "");
  const av = jouer("ancienne.md", ancienne);
  if (av.code !== 0 || av.averts.length || av.echecs.length || !av.findings.some((f) => f.regle === "E11-E15" && f.statut === "SANS_OBJET"))
    casse.push(`une étude datée du 2026-12-19 est jugée par les règles neuves (antériorité) : code ${av.code}, avertissements [${av.averts.join(",")}], échecs [${av.echecs.join(",")}]`);
  //    La date du nom de fichier prime : la même étude, nommée au 20261219, reste hors des règles neuves.
  writeFileSync(join(dir, "20261219-etude-opportunite-x.md"), verte.replace(TEST_LECTEUR, ""), "utf8");
  const rn = spawnSync(process.execPath, [moi, join(dir, "20261219-etude-opportunite-x.md")], { encoding: "utf8" });
  if (rn.status !== 0 || !/SANS_OBJET/.test(rn.stdout)) casse.push("la date du nom de fichier (20261219) ne prime pas sur celle du titre (20261220)");
  // 4) Retraits : sans section « Intention de l'utilisateur » ni test rétro, une étude postérieure ne reçoit plus E9 ni E10.
  if (vv.regles.includes("E9") || vv.regles.includes("E10") || av.regles.includes("E9") || av.regles.includes("E10"))
    casse.push("E9 ou E10 sont encore jugées : leur retrait n'est pas effectif");
  // 5) Le gabarit porte ce que l'oracle juge : sa première section, sa capture, ses usages, ses bornes, sa ligne de test du lecteur.
  try {
    const gabarit = readFileSync(join(fileURLToPath(new URL("..", import.meta.url)), "gabarits", "ETUDE-OPPORTUNITE.md"), "utf8");
    const sg = sectionsDe(gabarit);
    if (!sg[0] || !/r[ée]ponse/i.test(sg[0].titre)) casse.push("gabarits/ETUDE-OPPORTUNITE.md : la première section n'est pas « La réponse et sa recommandation » (E11)");
    for (const [re, nom, regle] of [[/capture/i, "capture", "E12"], [/\busages?\b/i, "usages possibles", "E13"], [/\bbornes?\s+retenues?\b/i, "bornes retenues", "E14"]])
      if (!sg.some((s) => re.test(s.titre))) casse.push(`gabarits/ETUDE-OPPORTUNITE.md : section « ${nom} » absente (${regle})`);
    if (!/^- \*\*Test du lecteur\*\*/m.test(gabarit)) casse.push("gabarits/ETUDE-OPPORTUNITE.md : ligne « Test du lecteur » absente du verdict (E15)");
    if (/^##[^\n]*intention de l['’]utilisateur/im.test(gabarit)) casse.push("gabarits/ETUDE-OPPORTUNITE.md : la section « Intention de l'utilisateur » (E9, retirée) est encore là");
  } catch (e) { casse.push("gabarit illisible : " + e.message); }
  console.log(casse.length ? "SELF-TEST FAIL : " + casse.join(" · ") : "Self-test étude d'opportunité : 9/9 PASS (verte aux dates JJ/MM/AAAA PASS — RT-125 ; verte PASS malgré une 2e mention du mot de section dans l'intro de E2 et E3 — TF-1435 ; rouge FAIL sur E2, E3 et E8 ; E6 et E7 verrouillées par forme — TF-2938, TF-2939 ; verte du gabarit 2.0.0 PASS sur E11 à E15 ; 9 rouges neuves avertissant chacune sur leur règle seule, exit 0 ; antériorité au 2026-12-20, date du nom de fichier prioritaire ; E9 et E10 retirées ; gabarit cohérent avec l'oracle)");
  process.exit(casse.length ? 1 : 0);
}

if (!arg || !existsSync(arg)) {
  console.log(JSON.stringify({ oracle: "oracle-etude-opportunite", verdict: "ERREUR", message: "étude introuvable — usage : node oracle-etude-opportunite.mjs <etude.md> | --self-test" }));
  process.exit(2);
}
const findings = juger(readFileSync(arg, "utf8"), arg);
const verdict = verdictDe(findings);
console.log(JSON.stringify({
  oracle: "oracle-etude-opportunite",
  version: "2.0.0",
  cible: arg,
  verdict,
  avertissements: findings.filter((f) => f.statut === "AVERT").length,
  findings,
  non_juge: [
    "la justesse de la capture, des usages et des bornes, et le test du lecteur lui-même (E11 à E15 mesurent la présence, en avertissement) — relecteur indépendant",
    "les contraintes et non-objectifs déclarés (section du gabarit, sans règle)",
    "la fraîcheur réelle des sources (< 24 mois) et leur pertinence — revue humaine",
    "la justesse du verdict — l'oracle tient la FORME opposable, pas le fond",
  ],
}, null, 1));
process.exit(verdict === "PASS" ? 0 : 1);
