#!/usr/bin/env node
/**
 * oracle-constats-connus.mjs — UN CONSTAT BLOQUANT CLASSÉ « DÉJÀ CONNU » PORTE LA RÉFÉRENCE DE SON RETOUR, SINON IL COMPTE COMME NOUVEAU
 * (TF-3096, 06/12/2026 ; RT-154 de Produit-82).
 *
 * LE FAIT. Le débordement de l'en-tête des pages connectées (règle V1 de `render_page.py`, bloquante : 667 px à 390 px, 822 px à 768 px) figure dans 6 verdicts
 * FAIL de critique du 01/12 au 05/12/2026 (ledger seq 605, 641, 756, 762). Chaque critique l'a classé « déjà connu » ou « antérieur à l'étape », aucune n'a versé
 * de retour au ledger, et l'étape s'est close. Le produit est parti deux fois en production avec ce défaut ; la correction a pris 4 lignes de style. Une classe
 * « déjà connu » sans référence est une porte de sortie : personne ne peut dire qui le connaissait, ni où il est suivi.
 *
 * LA RÈGLE.
 *   CK1 · une ligne d'un rapport de critique, de revue ou de verdict qui porte à la fois un constat BLOQUANT (« bloquant », « blocking », « FAIL ») et une classe
 *         « déjà connu » (« déjà connu », « déjà signalé », « antérieur à l'étape », « préexistant ») porte aussi la RÉFÉRENCE de son retour : `seq <n>` du
 *         ledger, `TF-nnnn` du registre, `RT-nnn` ou `RP-nnn` d'un lot, `RS-nnn`, ou une ligne de `TODO-PRODUIT`. Sans elle, le constat est compté NOUVEAU :
 *         le décompte du verdict le dit, et le FAIL nomme la ligne.
 *   CK2 · avec `--ledger <fichier>`, chaque `seq <n>` cité existe au ledger (une référence inventée n'en est pas une). Les identifiants TF, RT, RP et RS ne se
 *         résolvent pas ici : le registre n'est pas lu.
 * Le remède est joué : ajouter « (ledger seq 605) » ou « (TF-3096) » à la ligne fait passer CK1 (cas 2 et 6 du `--self-test`).
 *
 * NON JUGÉ (déclaré). Que la classe « déjà connu » soit VRAIE (que le constat ait réellement été vu avant) ; qu'un identifiant TF, RT, RP ou RS existe ; un constat
 * dont le niveau et la classe sont sur deux lignes différentes (le contrôle lit ligne à ligne : une ligne de tableau ou de puce) ; la gravité elle-même, que la
 * critique pose. Le contrôle lit, il n'écrit rien : le retour au ledger reste un geste de la session.
 *
 * Usage : node oracles/oracle-constats-connus.mjs <rapport.md>... [--ledger forge/ledger.jsonl] · --self-test
 * Exit : 0 = PASS · 1 = FAIL · 2 = SKIP motivé (aucun fichier lisible).
 */
import { existsSync, readFileSync, statSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { marquesSensRouge } from "./lib-sens-rouge.mjs";

export const VERSION = "1.0.0";
const BLOQUANT = /\b(?:bloquante?s?|blocking|blocker|FAIL)\b/i;
const SANS_BLOQUANT = /\b(?:aucune?|0|z[ée]ro|sans|pas de|non)\s+(?:constat\s+|d[ée]faut\s+|point\s+)?(?:bloquante?s?|blocking)\b/i;
const CONNU = /\bd[ée]j[àa]\s+(?:connu|signal[ée]|relev[ée]|constat[ée]|vu|identifi[ée])\w*|\bant[ée]rieure?s?\s+[àa]\s+l['’]\s*[ée]tape\b|\bpr[ée]existante?s?\b/i;
const REFERENCE = /\bseq\s*(?:n°\s*)?\d+|\bledger\s*(?:seq\s*)?#?\d+|\bT[FP]-\d{3,5}\b|\bR[TPS]-\d+\b|\bTODO-PRODUIT\b[^|\n]{0,40}\b(?:ligne|l\.)\s*\d+/i;

/** Les lignes qui portent un constat bloquant ET une classe « déjà connu », avec leurs références. */
export function constatsConnus(texte) {
  const trouves = [];
  texte.split(/\r?\n/).forEach((ligne, i) => {
    if (!BLOQUANT.test(ligne) || !CONNU.test(ligne) || SANS_BLOQUANT.test(ligne.replace(CONNU, ""))) return;
    const seqs = [...ligne.matchAll(/\bseq\s*(?:n°\s*)?(\d+(?:\s*(?:,|et|;)\s*\d+)*)|\bledger\s*(?:seq\s*)?#?(\d+)/gi)]
      .flatMap((m) => (m[1] ?? m[2]).split(/\s*(?:,|et|;)\s*/).map(Number));
    trouves.push({ n: i + 1, ligne: ligne.trim(), reference: REFERENCE.test(ligne), seqs });
  });
  return trouves;
}

/** Les `seq` d'un ledger JSONL. */
function seqDuLedger(contenu) {
  const s = new Set();
  for (const l of contenu.split(/\r?\n/)) { try { const e = JSON.parse(l); if (Number.isInteger(e.seq)) s.add(e.seq); } catch { /* ligne vide ou illisible : ignorée */ } }
  return s;
}

/** Juge des textes { fichier, texte } ; `ledger` : Set de seq ou null. */
export function jugerTextes(textes, ledger = null) {
  const findings = [];
  let references = 0, nouveaux = 0;
  for (const { fichier, texte } of textes) {
    for (const c of constatsConnus(texte)) {
      if (!c.reference) {
        nouveaux++;
        findings.push({ regle: "CK1", statut: "FAIL", ou: `${fichier}:${c.n}`, message: `constat bloquant classé « déjà connu » sans référence de son retour — compté NOUVEAU : « ${c.ligne.slice(0, 110)} ». `
          + "Ajoute à la ligne « (ledger seq <n>) » ou « (TF-nnnn) » du retour qui le suit ; sans retour, il n'est pas connu, il est nouveau" });
        continue;
      }
      const absents = ledger ? c.seqs.filter((s) => !ledger.has(s)) : [];
      if (absents.length) { nouveaux++; findings.push({ regle: "CK2", statut: "FAIL", ou: `${fichier}:${c.n}`, message: `la référence « seq ${absents.join(", ")} » n'existe pas au ledger : une référence inventée n'en est pas une — compté NOUVEAU` }); continue; }
      references++;
      findings.push({ regle: "CK1", statut: "PASS", ou: `${fichier}:${c.n}`, message: `constat bloquant « déjà connu » référencé${c.seqs.length ? ` (ledger seq ${c.seqs.join(", ")})` : ""}` });
    }
  }
  const verdict = nouveaux ? "FAIL" : "PASS";
  return { verdict, decompte: { bloquants_connus_references: references, bloquants_connus_sans_reference_comptes_nouveaux: nouveaux }, findings };
}

const NON_JUGE = ["que la classe « déjà connu » soit vraie (que le constat ait réellement été vu avant)", "qu'un identifiant TF, RT, RP ou RS existe (le registre n'est pas lu ; seuls les `seq` se résolvent, avec --ledger)",
  "un constat dont le niveau et la classe sont sur deux lignes différentes", "la gravité du constat, que la critique pose"];

const lanceEnDirect = process.argv[1] === fileURLToPath(import.meta.url);
if (lanceEnDirect && process.argv.includes("--self-test")) {
  const echecs = [];
  let n = 0;
  const v = (cas, ok, detail) => { n++; if (!ok) echecs.push(`${cas} : ${detail}`); };
  const juge = (texte, ledger = null) => jugerTextes([{ fichier: "rapport.md", texte }], ledger);
  const ROUGE = "| V1 | débordement de l'en-tête à 390 px | bloquant | déjà connu |";
  const racine = mkdtempSync(join(tmpdir(), "constats-connus-"));
  const resume = (nn) => `oracle-constats-connus --self-test : ${nn} PASS, 0 FAIL — cas ROUGES joués et refusés (bloquant « déjà connu » sans référence compté nouveau, seq inventé CK2, codes de sortie 1 et 2), remèdes joués (seq, TF, RT, RP), négation, non bloquant`;
  try {
    let r = juge(ROUGE);
    v("1 ROUGE — un bloquant « déjà connu » sans référence est refusé et compté nouveau", r.verdict === "FAIL" && r.decompte.bloquants_connus_sans_reference_comptes_nouveaux === 1 && /compté NOUVEAU/.test(r.findings[0].message) && r.findings[0].ou === "rapport.md:1", JSON.stringify(r));
    r = juge(ROUGE.replace("déjà connu", "déjà connu (ledger seq 605)"));
    v("2 VERT — le remède joué : « (ledger seq 605) » ajouté à la ligne", r.verdict === "PASS" && r.decompte.bloquants_connus_references === 1 && /seq 605/.test(r.findings[0].message), JSON.stringify(r));
    v("3 ROUGE — « antérieur à l'étape » est la même classe", juge("- FAIL V1 en-tête : antérieur à l'étape").verdict === "FAIL", "« antérieur à l'étape » non vu");
    v("3 bis ROUGE — « préexistant » et « déjà signalé » aussi", juge("blocking : débordement, préexistant").verdict === "FAIL" && juge("bloquant, déjà signalé la semaine dernière").verdict === "FAIL", "préexistant ou déjà signalé non vu");
    v("4 VERT — un constat bloquant nouveau n'a rien à référencer", juge("| V1 | débordement | bloquant | nouveau |").verdict === "PASS" && juge("| V1 | débordement | bloquant | nouveau |").findings.length === 0, "un constat nouveau est jugé");
    v("5 VERT — un constat connu mais non bloquant (majeur, mineur) n'est pas jugé", juge("| L12 | énumération en prose | mineur | déjà connu |").verdict === "PASS", "un mineur est jugé");
    v("6 VERT — le remède par un identifiant du registre ou d'un lot : TF-3096, RT-154, RP-236", ["(TF-3096)", "(RT-154)", "(RP-236)"].every((ref) => juge(ROUGE + " " + ref).verdict === "PASS"), "un identifiant n'est pas reconnu");
    v("7 VERT — la négation « aucun constat bloquant déjà connu » n'est pas un constat", juge("Aucun constat bloquant déjà connu sur cette étape.").verdict === "PASS" && juge("0 bloquant, 2 déjà connus (mineurs)").verdict === "PASS", "une négation est jugée");
    r = juge([ROUGE, ROUGE.replace("déjà connu", "déjà connu (ledger seq 641)"), ROUGE.replace("V1", "V2")].join("\n"));
    v("8 le décompte : 3 lignes, 1 référencée, 2 comptées nouvelles", r.decompte.bloquants_connus_references === 1 && r.decompte.bloquants_connus_sans_reference_comptes_nouveaux === 2 && r.findings.filter((f) => f.statut === "FAIL").map((f) => f.ou).join() === "rapport.md:1,rapport.md:3", JSON.stringify(r.decompte));
    const ledger = seqDuLedger('{"seq":605,"type":"retour"}\n{"seq":641,"type":"retour"}\n\nillisible\n');
    v("9 CK2 ROUGE — un `seq` absent du ledger n'est pas une référence", juge(ROUGE + " (ledger seq 9999)", ledger).findings[0].regle === "CK2" && juge(ROUGE + " (ledger seq 9999)", ledger).verdict === "FAIL", "un seq inventé passe");
    v("9 bis CK2 VERT — le remède joué : un `seq` du ledger, seul ou en liste (605, 641)", juge(ROUGE + " (ledger seq 605)", ledger).verdict === "PASS" && juge(ROUGE + " (seq 605, 641)", ledger).verdict === "PASS", "un seq présent est refusé");
    v("9 ter — sans --ledger, un `seq` n'est pas résolu (déclaré non jugé)", juge(ROUGE + " (ledger seq 9999)").verdict === "PASS", "un seq est résolu sans ledger");
    // L'appel : la commande telle qu'écrite, jouée en processus fils (codes 1, 0, 2).
    const ici = fileURLToPath(import.meta.url);
    const rouge = join(racine, "rouge.md"), vert = join(racine, "vert.md"), ledgerF = join(racine, "ledger.jsonl");
    writeFileSync(rouge, "# Critique\n\n" + ROUGE + "\n", "utf8");
    writeFileSync(vert, "# Critique\n\n" + ROUGE + " (ledger seq 605)\n", "utf8");
    writeFileSync(ledgerF, '{"seq":605,"type":"retour"}\n', "utf8");
    const jouer = (...a) => { const p = spawnSync(process.execPath, [ici, ...a], { encoding: "utf8" }); let j = null; try { j = JSON.parse(p.stdout); } catch { /* sortie illisible : dite par le cas */ } return { code: p.status, j }; };
    const a = jouer(rouge), b = jouer(vert, "--ledger", ledgerF), c = jouer(join(racine, "absent.md")), d = jouer(vert, "--ledger", join(racine, "ledger-absent.jsonl"));
    v("10 ROUGE — la commande jouée sur une critique dont le bloquant « déjà connu » n'a pas de référence sort en 1", a.code === 1 && a.j && a.j.verdict === "FAIL" && a.j.decompte.bloquants_connus_sans_reference_comptes_nouveaux === 1, `code ${a.code}`);
    v("10 bis VERT — la même commande avec la référence et le ledger sort en 0", b.code === 0 && b.j && b.j.verdict === "PASS", `code ${b.code}`);
    v("10 ter SKIP — un fichier absent sort en 2, jamais en 0", c.code === 2 && c.j && c.j.verdict === "SKIP", `code ${c.code}`);
    v("10 quater SKIP — un ledger illisible sort en 2 (la résolution demandée n'a pas eu lieu), jamais en PASS", d.code === 2 && d.j && d.j.verdict === "SKIP", `code ${d.code}`);
    // L'APPELANT (TF-2466, même leçon) : un contrôle sans appelant ne tient aucune étape. La commande est LUE dans `references\ETAPES-RUN.md`, puis jouée telle qu'écrite.
    const doc = readFileSync(join(dirname(ici), "..", "references", "ETAPES-RUN.md"), "utf8");
    const prescrite = /`(node oracles\\oracle-constats-connus\.mjs <revue-implementation\.md> --ledger <forge\\ledger\.jsonl>)`/.exec(doc);
    v("11 ROUGE puis VERT — l'étape 5 bis de ETAPES-RUN.md prescrit la commande du contrôle", prescrite !== null, "la commande n'est pas écrite dans references\\ETAPES-RUN.md");
    v("11 bis SENS ROUGE de la sonde — un document sans la prescription n'en rend aucune", /`(node oracles\\oracle-constats-connus\.mjs <revue-implementation\.md> --ledger <forge\\ledger\.jsonl>)`/.exec("## 5 bis. Revue graphique\n\n`oracle-taste.mjs`\n") === null, "la sonde trouve une commande dans un document qui n'en porte pas");
    if (prescrite) {
      const jouerPrescrite = (revue) => { const script = prescrite[1].split(" ")[1]; const p = spawnSync(process.execPath, [join(dirname(ici), "..", script.replaceAll("\\", "/")), revue, "--ledger", ledgerF], { encoding: "utf8" }); return p.status; };
      v("11 ter — la commande prescrite, jouée sur une critique fautive, sort en 1 ; sur la critique référencée, en 0", jouerPrescrite(rouge) === 1 && jouerPrescrite(vert) === 0, `codes ${jouerPrescrite(rouge)} / ${jouerPrescrite(vert)}`);
    }
    // I6 (TF-3154) : le résumé déclare ses cas ROUGES dans le vocabulaire fermé que lit `lib-sens-rouge.mjs` ; l'ancien résumé n'en déclarait aucun lisible.
    v("12 VERT — le résumé déclare au moins un cas rouge lisible par l'I6 du harnais", marquesSensRouge(resume(0)).length > 0, "le résumé n'est pas lu comme sens rouge");
    v("12 bis ROUGE — l'ancien résumé, sans mot rouge, n'était pas lu comme sens rouge (la sonde sait refuser)", marquesSensRouge("oracle-constats-connus --self-test : 19 PASS, 0 FAIL — bloquant « déjà connu » sans référence refusé et compté nouveau, remèdes joués (seq, TF, RT, RP), négation, non bloquant, seq inventé (CK2), codes de sortie 1, 0 et 2").length === 0, "la sonde lit un sens rouge dans l'ancien résumé");
  } finally { rmSync(racine, { recursive: true, force: true }); }
  if (echecs.length) { console.error(`oracle-constats-connus --self-test : ${echecs.length} échec(s)\n  - ${echecs.join("\n  - ")}`); process.exit(1); }
  console.log(resume(n));
  process.exit(0);
}

if (lanceEnDirect) {
  const argv = process.argv.slice(2);
  const iL = argv.indexOf("--ledger");
  const cheminLedger = iL >= 0 ? argv[iL + 1] : null;
  const fichiers = argv.filter((a, i) => !a.startsWith("--") && argv[i - 1] !== "--ledger");
  const lisibles = fichiers.filter((f) => existsSync(f) && statSync(f).isFile());
  const sortie = (o, code) => { console.log(JSON.stringify({ oracle: "oracle-constats-connus", version: VERSION, regle: "TF-3096", ...o, non_juge: NON_JUGE })); process.exit(code); };
  if (!lisibles.length) sortie({ verdict: "SKIP", motif: "aucun fichier de critique ou de revue lisible : rien à juger", findings: [] }, 2);
  let ledger = null;
  if (cheminLedger) {
    if (!existsSync(cheminLedger)) sortie({ verdict: "SKIP", motif: `ledger illisible (${cheminLedger}) : les références seq ne se résolvent pas`, findings: [] }, 2);
    ledger = seqDuLedger(readFileSync(cheminLedger, "utf8"));
  }
  const r = jugerTextes(lisibles.map((f) => ({ fichier: f, texte: readFileSync(f, "utf8") })), ledger);
  sortie({ verdict: r.verdict, fichiers_jugés: lisibles.length, decompte: r.decompte, findings: r.findings }, r.verdict === "FAIL" ? 1 : 0);
}
