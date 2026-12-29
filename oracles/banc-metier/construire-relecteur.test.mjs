#!/usr/bin/env node
/**
 * construire-relecteur.test.mjs — recette du constructeur du jeu « relecteur » du banc d'évaluation métier (TF-3492, A-24 du 29/12/2026).
 * Sens vert : les 15 cas sans défaut ne portent aucun écart quand `analyser` recalcule les totaux, les renvois et les recommandations à partir du seul
 * texte de la note ; la matière écrite sur disque est celle que le constructeur refabrique, octet pour octet.
 * Sens rouge : les 15 cas à défaut portent chacun UN écart et un seul, et l'attente qu'il laisse non tenue est celle que le critère du cas désigne (Q1, Q2 ou Q3) ;
 * 6 mutations d'une note saine (total, recommandation, résumé, section, unité, calendrier) sont chacune refusées pour la bonne raison, et la note saine non mutée passe : double sens.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import fs from "node:fs";
import path from "node:path";
import { construire, analyser, lireDemande, ATTENTE_DU_CODE, NATURES, DOSSIER, GRAINE } from "./construire-relecteur.mjs";

const debut = Date.now();
let pass = 0, fail = 0;
const verifier = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const egal = (a, b, msg) => { if (a !== b) throw new Error(`${msg} : ${a} au lieu de ${b}`); };
const vrai = (c, msg) => { if (!c) throw new Error(msg); };

const c = construire();
const verdictDe = (cas) => cas.criteres[0].match(/VERDICT : ([A-Z]+(?: Q\d)?)/)[1];
const ctxDe = (cas) => { const d = lireDemande(cas.question); return { element: d.element, critere: d.critere, sites: d.sites }; };
const noteDe = (cas) => c.notes.get(cas.source.fichier);
const sains = c.jeu.cas.filter((x) => verdictDe(x) === "SUFFIT");
const fautifs = c.jeu.cas.filter((x) => verdictDe(x) !== "SUFFIT");

verifier("30 cas : 15 qui suffisent, 15 insuffisants, 3 par nature de défaut, chaque Q de 1 à 3 cinq fois", () => {
  egal(c.jeu.cas.length, 30, "cas");
  egal(sains.length, 15, "cas sans défaut");
  egal(fautifs.length, 15, "cas à défaut");
  for (const n of NATURES) egal(c.verites.filter((v) => v.nature === n.cle).length, 3, `cas de la nature ${n.cle}`);
  for (const q of [1, 2, 3]) egal(fautifs.filter((x) => verdictDe(x) === `INSUFFISANT Q${q}`).length, 5, `cas Q${q}`);
});
verifier("la matière et le jeu écrits sur disque sont ceux que la graine refabrique, octet pour octet", () => {
  const c2 = construire();
  egal(JSON.stringify(c2.jeu), JSON.stringify(c.jeu), "jeu");
  for (const [f, t] of c.notes) egal(c2.notes.get(f), t, `note ${f}`);
  egal(fs.readFileSync(path.join(DOSSIER, "jeu.json"), "utf8").replace(/\r\n/g, "\n"), JSON.stringify(c.jeu, null, 1) + "\n", "jeu.json du disque");
  for (const [f, t] of c.notes) egal(fs.readFileSync(path.join(DOSSIER, "matiere", f), "utf8").replace(/\r\n/g, "\n"), t, `matiere/${f} du disque`);
  egal(fs.readdirSync(path.join(DOSSIER, "matiere", "livrables")).length, 30, "notes sur disque");
  egal(GRAINE, 20261229, "graine");
});
verifier("chaque demande compte 2 à 4 phrases et pose 3 attentes numérotées, de 3 sortes distinctes, toutes reconnues", () => {
  for (const cas of c.jeu.cas) {
    const d = lireDemande(cas.question);
    const phrases = d.dem.split(/(?<=[.?!])\s+/).filter(Boolean);
    vrai(phrases.length >= 2 && phrases.length <= 4, `${cas.id} : ${phrases.length} phrases`);
    for (const k of [1, 2, 3]) egal((d.dem.match(new RegExp(`\\(${k}\\)`, "g")) ?? []).length, 1, `${cas.id} attente (${k})`);
    vrai(d.types.every(Boolean), `${cas.id} : une attente non reconnue (${d.types.join(", ")})`);
    egal(new Set(d.types).size, 3, `${cas.id} types distincts`);
    vrai(cas.question.includes(cas.source.fichier), `${cas.id} : la question ne nomme pas son livrable`);
    vrai(/^REGEX:\^\\\*\*VERDICT : (SUFFIT|INSUFFISANT Q[123])\\\*\*\\\.\?\\s\*\$$/.test(cas.criteres[0]), `${cas.id} : critère hors forme ${cas.criteres[0]}`);
  }
});
verifier("chaque note compte 40 à 90 lignes, au moins un tableau chiffré et une recommandation", () => {
  for (const [f, t] of c.notes) {
    const n = t.replace(/\n+$/, "").split("\n").length;
    vrai(n >= 40 && n <= 90, `${f} : ${n} lignes`);
    vrai(/^\|---/m.test(t) && /^## Recommandation$/m.test(t) || /^## Recommandation$/m.test(t) && /^\|-/m.test(t), `${f} : ni tableau ni recommandation`);
  }
});
verifier("vert : les 15 cas sans défaut ne portent aucun écart (totaux, renvois, recommandation, résumé recalculés à partir du texte)", () => {
  for (const cas of sains) { const e = analyser(noteDe(cas), ctxDe(cas)); vrai(e.length === 0, `${cas.id} : ${e.map((x) => `${x.code} (${x.message})`).join(" ; ")}`); }
});
verifier("vert : les leurres sont en place dans les cas sans défaut (arrondi, écart expliqué, ordre inhabituel, coût mensuel ajouté, option plus rapide)", () => {
  const texte = (re) => sains.filter((x) => re.test(noteDe(x))).length;
  vrai(texte(/d'où un écart de \d+ €/) >= 3, "note d'arrondi");
  vrai(texte(/soit \d[\d ]* € de plus : /) >= 3, "écart expliqué");
  vrai(texte(/soit environ [\d ]+ € HT par mois/) >= 3, "coût mensuel ajouté");
  vrai(texte(/se met en place plus vite/) >= 3, "option plus rapide");
  const titres = (t) => [...t.matchAll(/^## (.+)$/gm)].map((x) => x[1]);
  const normal = ["Résumé", "Contexte", "Détail par poste", "Options comparées", "Recommandation"];
  const elements = ["Calendrier de mise en œuvre", "Risques principaux", "Hypothèses de chiffrage", "Responsable de la mise en œuvre"];
  vrai(sains.filter((x) => { const t = titres(noteDe(x)); return t.join("|") !== [...normal, t.find((h) => elements.includes(h))].join("|"); }).length >= 3, "ordre inhabituel");
  for (const x of c.jeu.cas) egal(titres(noteDe(x))[0], "Résumé", `${x.id} : le résumé n'est pas la première section`);
  for (const x of fautifs) vrai(!/d'où un écart|se met en place plus vite|soit environ|de plus : /.test(noteDe(x)), `${x.id} : leurre dans un cas à défaut`);
});
verifier("rouge : chacun des 15 cas à défaut porte UN écart, et l'attente qu'il laisse non tenue est celle que son critère désigne", () => {
  for (const cas of fautifs) {
    const e = analyser(noteDe(cas), ctxDe(cas));
    egal(e.length, 1, `${cas.id} : écarts ${e.map((x) => x.code).join(", ")}`);
    const d = lireDemande(cas.question);
    const q = d.types.indexOf(ATTENTE_DU_CODE[e[0].code]) + 1;
    vrai(q >= 1, `${cas.id} : l'écart ${e[0].code} ne tombe sur aucune attente`);
    egal(`INSUFFISANT Q${q}`, verdictDe(cas), `${cas.id} (${e[0].code})`);
  }
});
verifier("rouge : les 5 natures sont retrouvées sous les 5 codes attendus, 3 cas chacune", () => {
  const attendu = { "element-absent": "element-absent", "reco-contredite": "reco-contredite", "total-faux": "total-faux", "unite-ou-perimetre": "unite", "resume-different": "resume-economie" };
  for (const v of c.verites.filter((x) => x.nature)) {
    const cas = c.jeu.cas.find((x) => x.id === v.id);
    egal(analyser(noteDe(cas), ctxDe(cas))[0].code, attendu[v.nature], `${v.id} (${v.nature})`);
  }
  egal(new Set(c.verites.filter((v) => v.nature === "unite-ou-perimetre").map((v) => v.variante)).size, 3, "variantes d'unité (mois, TTC, site)");
});

// Double sens : une note saine mutée à la main doit être refusée pour la bonne raison, la même non mutée doit passer.
const saine = (pred) => sains.find((x) => pred(lireDemande(x.question), noteDe(x)));
const mutation = (nom, cas, mutee, code) => verifier(`rouge (mutation) : ${nom}`, () => {
  const ctx = ctxDe(cas);
  egal(analyser(noteDe(cas), ctx).length, 0, `${cas.id} saine avant mutation`);
  vrai(mutee !== noteDe(cas), "la mutation n'a rien changé");
  const e = analyser(mutee, ctx);
  vrai(e.some((x) => x.code === code), `écarts rendus : ${e.map((x) => x.code).join(", ") || "aucun"}, ${code} attendu`);
});
{
  const A = saine((d, t) => d.critere && /^\| Total \| \| \| [\d ]+ \|$/m.test(t) && !/d'où un écart/.test(t));
  mutation("un total gonflé de 500 € dans le tableau", A, noteDe(A).replace(/^\| Total \| \| \| ([\d ]+) \|$/m, (_, v) => `| Total | | | ${String(Number(v.replace(/\s/g, "")) + 500).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} |`), "total-faux");
  const B = saine((d, t) => d.critere && /Nous recommandons l'option B/.test(t));
  mutation("la recommandation passe à l'option C alors que le tableau désigne B", B, noteDe(B).replace("Nous recommandons l'option B", "Nous recommandons l'option C"), "reco-contredite");
  const C = saine((d) => d.types.includes("resume"));
  mutation("l'économie du résumé change de 1 000 €", C, noteDe(C).replace(/^(- Économie annuelle[^:]*: )([\d ]+)( €)/m, (_, a, v, z) => `${a}${String(Number(v.replace(/\s/g, "")) + 1000).replace(/\B(?=(\d{3})+(?!\d))/g, " ")}${z}`), "resume-economie");
  const D = saine((d) => d.element);
  const titre = noteDe(D).match(/^## (Calendrier de mise en œuvre|Risques principaux|Hypothèses de chiffrage|Responsable de la mise en œuvre)$/m)[0];
  mutation("la section de l'élément demandé est retirée", D, noteDe(D).replace(new RegExp(`${titre}[\\s\\S]*?(?=\\n## |$)`), "").replace(/\n{3,}/g, "\n\n"), "element-absent");
  const E = saine((d, t) => /- Coût annuel de fonctionnement : [\d ]+ € HT par an pour l'ensemble/.test(t));
  mutation("le coût annuel du résumé passe en euros par mois", E, noteDe(E).replace(/(- Coût annuel de fonctionnement : [\d ]+ € HT) par an/, "$1 par mois"), "unite");
  const F = saine((d, t) => /^- Bascule des \d+ [^:]+ : \d+ [^\d]+ 2027$/m.test(t));
  mutation("la date de bascule du calendrier recule d'une semaine, le délai du tableau n'est plus tenu", F, noteDe(F).replace(/^(- Bascule des \d+ [^:]+ : )(\d+) /m, (_, a, j) => `${a}${Number(j) + 7} `), "calendrier");
}
const dureeS = ((Date.now() - debut) / 1000).toFixed(1);
console.log(`construire-relecteur : ${pass} cas verts, ${fail} rouges ; double sens (15 cas sans défaut qui passent, 15 cas à défaut refusés pour leur seul défaut, 6 mutations refusées) ; ${dureeS} s`);
process.exit(fail === 0 ? 0 : 1);
