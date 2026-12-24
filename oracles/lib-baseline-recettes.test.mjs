#!/usr/bin/env node
/**
 * lib-baseline-recettes.test.mjs — le CLIQUET du nombre de cas par recette (TF-0681).
 *
 * LE FAIT QU'IL FERME. Le 26/08/2026, un fichier de recette a été écrasé et ONZE CAS ont
 * disparu. Le harnais a rendu tout vert : il joue le fichier, lit sa ligne de résumé, compte un
 * OK — et ce compte est AUTO-DÉCLARÉ, donc rien ne savait ce qu'il valait la veille.
 *
 * Les promesses, chacune dans les deux sens :
 *   · une BAISSE est un échec, une HAUSSE inscrit la nouvelle valeur ;
 *   · les DEUX formes de résumé du dépôt sont lues — imposer une forme unique ferait sortir du
 *     cliquet toutes les recettes existantes le jour de sa publication ;
 *   · un résumé ILLISIBLE est déclaré non jugé, jamais tenu pour conforme ;
 *   · une recette EN ÉCHEC ne fait pas baisser la baseline — son compte partiel n'a rien à voir
 *     avec la disparition d'un cas ;
 *   · un cas NON JOUÉ sur ce poste pour un motif DÉCLARÉ n'est pas perdu, et un cas manquant sans
 *     déclaration lisible l'est toujours (TF-1434).
 */
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { compteDe, confronter, ecrire, lire, nonJouesDe } from "./lib-baseline-recettes.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => {
  try { fn(); console.log(`  [PASS] ${nom}`); pass++; }
  catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; }
};
const att = (cond, message) => { if (!cond) throw new Error(message); };

const T = mkdtempSync(join(tmpdir(), "baseline-recettes-"));
const JOUR = "2026-08-26";
const ok = (nom, resume) => ({ nom, statut: "OK", resume });

// ── la lecture du compte ─────────────────────────────────────────────────────────────────────

check("les DEUX formes de résumé du dépôt sont lues", () => {
  // Imposer une forme unique ferait sortir du cliquet toutes les recettes existantes le jour de
  // sa publication — le contrôle mesurerait alors l'écart à son auteur, pas la couverture.
  att(compteDe("emettre-travaux (TF-0627) : 24 PASS, 0 FAIL") === 24, "forme « N PASS » mal lue");
  att(compteDe("Self-test unicite : 14/14 PASS (verte PASS…)") === 14, "forme « N/N PASS » mal lue");
  att(compteDe("Self-test conformité projet : 44 PASS, 0 FAIL") === 44, "compte à deux chiffres mal lu");
});

check("le ratio nu est lu SANS exiger le mot « PASS »", () => {
  // Mesure du premier passage du cliquet : exiger « PASS » laissait 39 recettes sur 73 hors du
  // contrôle, dont deux familles parfaitement comptables. Une règle qui impose une forme que le
  // dépôt n'emploie pas mesure l'écart à son auteur, pas la couverture.
  att(compteDe("relever-heritage : 14/14 tests verts") === 14, "« N/N tests verts » non lu");
  att(compteDe("Recette cadence : 16/16 cas") === 16, "« Recette X : N/N cas » non lu");
});

check("TF-0738 — une DATE à barre oblique dans le libellé n'est pas prise pour le compte de cas", () => {
  // Le fait mesuré le 01/09 : « normaliser-lot (TF-0196 + forme hybride du 01/09) : 6 PASS,
  // 0 FAIL » enregistré au cliquet comme « 1 cas » — le ratio nu passait en premier, non ancré,
  // et « 01/09 » matchait avant « 6 PASS ». Une baseline fausse dès son premier passage laisse
  // ensuite cinq cas disparaître sans un mot.
  att(compteDe("normaliser-lot (TF-0196 + forme hybride du 01/09) : 6 PASS, 0 FAIL") === 6,
    "la date du libellé a été lue comme le compte — la baseline naît fausse");
  att(compteDe("recette du 01/09 : 16/16 cas") === 16,
    "avec deux ratios, ce n'est pas le DERNIER qui est lu — le compte clôt un résumé, une date le commence");
});

check("TF-1169 — une DATE en FIN de résumé n'est pas prise pour le compte de cas non plus", () => {
  // Le fait mesuré le 17/09 : « hook-restitution : 23/23 — … du tour (17/09), hors format … »
  // enregistré au cliquet comme 17 cas, et le harnais en échec sur « 22 → 17 cas, 5 DISPARU(S) »
  // alors que la recette venait de GAGNER un cas. TF-0738 avait déplacé la lecture du PREMIER ratio
  // au DERNIER ; le même défaut est revenu par l'autre bout. Les deux cas ci-dessous ne diffèrent
  // que par la POSITION de la date, et les deux doivent rendre 23 : c'est la seule forme qui prouve
  // que la lecture s'ancre sur la FORME du compte et non sur un bout de ligne.
  att(compteDe("hook-restitution : 23/23 — marqueur lu en tête de ligne (17/09), hors format refusé") === 23,
    "la date en fin de résumé a été lue comme le compte — le harnais annonce des cas perdus qui n'existent pas");
  att(compteDe("hook-restitution (correction du 17/09) : 23/23 — marqueur lu en tête de ligne") === 23,
    "la date en tête de résumé a été lue comme le compte — c'est le défaut de TF-0738, par l'autre bout");
  // SENS ROUGE : un résumé dont le SEUL ratio est une date n'a aucun compte lisible. Rendre le
  // nombre de la date serait une baseline fausse dès son premier passage, et personne ne verrait
  // naître l'erreur ; `null` fait NOMMER la recette au harnais.
  att(compteDe("relever-heritage : tous les tests verts (17/09)") === null,
    "un résumé dont le seul ratio est une date a produit un compte au lieu d'être déclaré illisible");
});

check("un verdict d'ÉTAT du parc n'est pas pris pour un compte de cas", () => {
  // Les oracles d'état rendent « I4 — PASS sur le parc » : aucun chiffre, donc rien à compter.
  // Les compter à zéro ferait échouer le cliquet à chaque exécution sur une absence normale.
  att(compteDe("I4 — PASS sur le parc") === null, "un verdict d'état a produit un compte");
  att(compteDe("I3 — familles numérotées : disque et tables d'accord") === null,
    "une ligne sans chiffre a produit un compte");
});

check("un résumé sans compte rend `null`, et `null` n'est PAS zéro", () => {
  // Zéro cas serait un FAIT ; illisible est un AVEU. Les confondre ferait tomber la baseline
  // d'une recette à chaque changement de sa mise en forme.
  att(compteDe("tout va bien") === null, "un résumé sans chiffre a rendu un compte");
  att(compteDe("") === null, "un résumé vide a rendu un compte");
  att(compteDe(undefined) === null, "une absence de résumé a levé ou rendu un compte");
});

// ── le cliquet ───────────────────────────────────────────────────────────────────────────────

check("une BAISSE est dénoncée, avec le nombre exact de cas perdus", () => {
  // Le cas fondateur, aux chiffres près : 22 cas devenus 11.
  const b = confronter([ok("todo/x.test.mjs", "x : 11 PASS, 0 FAIL")],
    { "todo/x.test.mjs": { cas: 22, vu_le: "2026-08-25" } }, JOUR);
  att(b.baisses.length === 1, "la baisse n'est pas dénoncée");
  att(b.baisses[0].perdus === 11, `${b.baisses[0].perdus} cas perdus annoncés au lieu de 11`);
  att(b.baseline["todo/x.test.mjs"].cas === 22, "la baseline a été abaissée sans décision");
});

check("une HAUSSE inscrit la nouvelle valeur — le cliquet ne descend jamais", () => {
  const b = confronter([ok("todo/x.test.mjs", "x : 24 PASS, 0 FAIL")],
    { "todo/x.test.mjs": { cas: 11, vu_le: "2026-08-25" } }, JOUR);
  att(b.baisses.length === 0, "une hausse a été prise pour une baisse");
  att(b.baseline["todo/x.test.mjs"].cas === 24, "la hausse n'a pas été inscrite");
  att(b.baseline["todo/x.test.mjs"].vu_le === JOUR, "la date de la hausse n'est pas inscrite");
});

check("un compte ÉGAL ne bouge rien — ni écriture, ni verdict", () => {
  const b = confronter([ok("todo/x.test.mjs", "x : 11 PASS, 0 FAIL")],
    { "todo/x.test.mjs": { cas: 11, vu_le: "2026-08-25" } }, JOUR);
  att(b.baisses.length === 0 && b.montees.length === 0, "un compte stable a produit un mouvement");
  att(b.baseline["todo/x.test.mjs"].vu_le === "2026-08-25", "la date a bougé sans raison");
});

check("une recette INCONNUE de la baseline est une première mesure, pas une baisse", () => {
  const b = confronter([ok("todo/neuve.test.mjs", "neuve : 5 PASS, 0 FAIL")], {}, JOUR);
  att(b.baisses.length === 0, "une recette neuve a été prise pour une baisse");
  att(b.montees.length === 1 && b.montees[0].avant === null, "la première mesure n'est pas signalée comme telle");
  att(b.baseline["todo/neuve.test.mjs"].cas === 5, "la première mesure n'est pas inscrite");
});

// ── les bornes ───────────────────────────────────────────────────────────────────────────────

check("une recette EN ÉCHEC ne fait pas baisser la baseline", () => {
  // Une recette en échec a déjà son verdict. Lire son compte partiel ferait baisser la baseline
  // pour une raison qui n'a RIEN à voir avec la disparition d'un cas — et le vrai défaut, une
  // fois la recette réparée, passerait alors inaperçu.
  const b = confronter([{ nom: "todo/x.test.mjs", statut: "ECHEC", resume: "x : 3 PASS, 8 FAIL" }],
    { "todo/x.test.mjs": { cas: 11, vu_le: "2026-08-25" } }, JOUR);
  att(b.baisses.length === 0, "une recette en échec a été comptée comme une baisse");
  att(b.baseline["todo/x.test.mjs"].cas === 11, "la baseline a bougé sur une recette en échec");
});

check("un résumé ILLISIBLE est DÉCLARÉ non jugé, jamais tenu pour conforme", () => {
  // Sans cela, une recette qui change son format de sortie sortirait du cliquet SANS QUE
  // PERSONNE NE LE VOIE — exactement la classe de défaut que ce cliquet existe pour fermer.
  const b = confronter([ok("todo/muette.test.mjs", "tout va bien")],
    { "todo/muette.test.mjs": { cas: 11, vu_le: "2026-08-25" } }, JOUR);
  att(b.nonLus.length === 1, "la recette illisible n'est pas déclarée");
  att(b.baisses.length === 0, "un résumé illisible a été pris pour une baisse");
  att(b.baseline["todo/muette.test.mjs"].cas === 11, "la baseline a bougé sur un résumé illisible");
});

check("une baseline absente ou abîmée rend un objet vide, jamais une exception", () => {
  // Un cliquet qui lève sur son propre fichier transformerait une donnée manquante en panne du
  // harnais entier — et le harnais est ce qui juge tout le reste.
  att(Object.keys(lire(join(T, "il-n-existe-pas.json"))).length === 0, "un fichier absent a levé");
  const abime = join(T, "abime.json");
  writeFileSync(abime, "{ ceci n'est pas du JSON", "utf8");
  att(Object.keys(lire(abime)).length === 0, "un fichier abîmé a levé");
  const tableau = join(T, "tableau.json");
  writeFileSync(tableau, "[1,2,3]", "utf8");
  att(Object.keys(lire(tableau)).length === 0, "un tableau a été accepté comme baseline");
});

check("le fichier écrit est TRIÉ — un fichier versionné dont l'ordre bouge est illisible", () => {
  const f = join(T, "baseline.json");
  ecrire(f, { "z/z.test.mjs": { cas: 1 }, "a/a.test.mjs": { cas: 2 } });
  const relu = readFileSync(f, "utf8");
  att(relu.indexOf("a/a.test.mjs") < relu.indexOf("z/z.test.mjs"), "les clés ne sont pas triées");
  att(Object.keys(lire(f)).length === 2, "le fichier écrit ne se relit pas");
});

check("TF-1082 rouge — une recette ENTIÈRE disparue du passage est NOMMÉE, son entrée gardée, rien d'inventé", () => {
  // Le cliquet comptait des CAS, pas des FICHIERS : une recette disparue entière sortait en silence.
  // Elle est désormais nommée ; le compte de cas, lui, ne la déclare pas « baisse » (autre objet).
  const b = confronter([], { "todo/disparue.test.mjs": { cas: 11, vu_le: "2026-08-25" } }, JOUR);
  att(b.disparues.length === 1 && b.disparues[0].nom === "todo/disparue.test.mjs" && b.disparues[0].cas === 11, "la disparition n'est pas nommée");
  att(b.baisses.length === 0 && b.nonLus.length === 0, "la disparition a été comptée comme une baisse de cas ou un non-lu");
  att(b.baseline["todo/disparue.test.mjs"].cas === 11, "l'entrée d'une recette absente a été perdue en silence");
  att(Object.keys(b.baseline).length === 1, "une recette a été inventée");
});

check("TF-1082 rouge — une EXEMPTION disparue est nommée aussi : sans compte, elle n'avait aucune autre protection", () => {
  const b = confronter([ok("oracles/a.test.mjs", "a : 3 PASS, 0 FAIL")],
    { "oracles/a.test.mjs": { cas: 3 }, "oracle-x.mjs (parc réel)": { non_lu: true, motif: "état du parc" } }, JOUR);
  att(b.disparues.length === 1 && b.disparues[0].exemption === true, "l'exemption disparue n'est pas nommée comme telle");
});

check("TF-1082 borne — une recette présente et EN ÉCHEC n'est PAS une disparition", () => {
  const b = confronter([{ nom: "oracles/a.test.mjs", statut: "ECHEC", resume: "a : 1 PASS, 2 FAIL" }], { "oracles/a.test.mjs": { cas: 3 } }, JOUR);
  att(b.disparues.length === 0, "une recette en échec est prise pour une disparition");
});

// ── TF-1434 : un cas NON JOUÉ pour un motif déclaré n'est pas un cas PERDU ──────────────────────
//
// Le fait du 28/09 : le cliquet relevé à 19 sur le poste qui joue le cas 5 bis de bootstrap, 17/17
// sur l'autre, et « 19 → 17 cas, 2 DISPARU(S) » à chaque passage sans qu'aucun cas ait été retiré.
// La recette est construite comme le harnais la voit : sa sortie ENTIÈRE, et sa dernière ligne.
const recette = (nom, ...lignes) => ({ nom, statut: "OK", sortie: lignes.join("\n") + "\n", resume: lignes[lignes.length - 1] });
const DECLARATION = "[NON JOUÉ] 2 cas — bootstrap 5 bis (TF-1337) : le contrôle de frontmatter de forge-agents est absent de ce poste";
const CLIQUET_19 = { "./bootstrap.test.mjs": { cas: 19, vu_le: "2026-09-27" } };

check("TF-1434 vert — 17 cas joués et 2 DÉCLARÉS non joués face à un cliquet de 19 : pas accusé, et nommé", () => {
  const b = confronter([recette("./bootstrap.test.mjs", DECLARATION, "bootstrap : 17/17 — vierge clone 14/14")], CLIQUET_19, JOUR);
  att(b.baisses.length === 0, `un cas non joué pour un motif déclaré est accusé comme perdu : ${JSON.stringify(b.baisses)}`);
  att(b.nonJoues.length === 1 && b.nonJoues[0].nom === "./bootstrap.test.mjs" && b.nonJoues[0].joues === 17 && b.nonJoues[0].nonJoues === 2,
    `la déclaration n'est pas rendue pour être nommée : ${JSON.stringify(b.nonJoues)}`);
  att(/5 bis \(TF-1337\)/.test(b.nonJoues[0].declarations[0].motif), "le motif de la déclaration est perdu : le harnais ne pourrait pas dire POURQUOI");
  att(b.baseline["./bootstrap.test.mjs"].cas === 19 && b.baseline["./bootstrap.test.mjs"].vu_le === "2026-09-27", "le cliquet a bougé sur un compte égal");
});

check("TF-1434 rouge — 17 cas joués SANS déclaration face à un cliquet de 19 : toujours accusé, 2 perdus", () => {
  const b = confronter([recette("./bootstrap.test.mjs", "bootstrap : 17/17 — vierge clone 14/14")], CLIQUET_19, JOUR);
  att(b.baisses.length === 1 && b.baisses[0].perdus === 2, `une vraie disparition passe : ${JSON.stringify(b.baisses)}`);
  att(b.nonJoues.length === 0, "un non-jeu a été inventé");
});

check("TF-1434 rouge — un cas VRAIMENT disparu reste accusé même quand d'autres sont déclarés non joués", () => {
  // 16 joués + 2 déclarés = 18 : la déclaration ne couvre que ce qu'elle déclare.
  const b = confronter([recette("./bootstrap.test.mjs", DECLARATION, "bootstrap : 16/16 — vierge clone 14/14")], CLIQUET_19, JOUR);
  att(b.baisses.length === 1 && b.baisses[0].perdus === 1 && b.baisses[0].vu === 18 && b.baisses[0].nonJoues === 2,
    `la déclaration a masqué un cas disparu : ${JSON.stringify(b.baisses)}`);
});

check("TF-1434 rouge — un « NON JOUÉ » hors de la forme fermée n'est pas lu : le cas manquant reste accusé", () => {
  // La ligne que le banc écrivait avant ce correctif : sans crochets ni compte, elle ne dit pas COMBIEN.
  const b = confronter([recette("./bootstrap.test.mjs",
    "bootstrap 5 bis (TF-1337) : NON JOUÉ — le contrôle de frontmatter de forge-agents est absent de ce poste",
    "bootstrap : 17/17 — vierge clone 14/14")], CLIQUET_19, JOUR);
  att(b.baisses.length === 1 && b.baisses[0].perdus === 2, `une déclaration sans compte a été créditée : ${JSON.stringify(b.baisses)}`);
});

check("TF-1434 — le RELEVÉ est le même d'un poste à l'autre pour un même code : première mesure 19 des deux côtés", () => {
  const joue = confronter([recette("./bootstrap.test.mjs", "bootstrap : 19/19 — vierge clone 14/14")], {}, JOUR);
  const nonJoue = confronter([recette("./bootstrap.test.mjs", DECLARATION, "bootstrap : 17/17 — vierge clone 14/14")], {}, JOUR);
  att(joue.baseline["./bootstrap.test.mjs"].cas === 19 && nonJoue.baseline["./bootstrap.test.mjs"].cas === 19,
    `le cliquet dépend du poste : ${joue.baseline["./bootstrap.test.mjs"].cas} là où le cas est joué, ${nonJoue.baseline["./bootstrap.test.mjs"].cas} ailleurs`);
  att(Object.keys(nonJoue.baseline["./bootstrap.test.mjs"]).sort().join() === "cas,vu_le", "le poste a laissé une trace dans le relevé");
});

check("TF-1434 — la lecture : plusieurs déclarations s'additionnent, fins de ligne CRLF comprises, et rien n'est lu ailleurs", () => {
  const d = nonJouesDe("  [PASS] a\r\n[NON JOUÉ] 2 cas — x : absent\r\n  [NON JOUE] 1 cas : y absent\r\nrésumé : 3/3\r\n");
  att(d.length === 2 && d[0].cas === 2 && d[1].cas === 1 && d[0].motif === "x : absent" && d[1].motif === "y absent", JSON.stringify(d));
  att(nonJouesDe("un texte qui cite [NON JOUÉ] 2 cas au milieu d'une phrase").length === 0, "une citation en milieu de ligne a été lue comme une déclaration");
  att(nonJouesDe("[NON JOUÉ] deux cas — sans chiffre").length === 0, "une déclaration sans compte a été lue");
  att(nonJouesDe(undefined).length === 0 && nonJouesDe(null).length === 0, "une sortie absente a levé ou rendu une déclaration");
});

// ── TF-2480 (13/11/2026) : dans un arbre de campagne (worktree git lié), les hausses ne s'inscrivent pas toutes seules ──
// Le 12/11, la recette entière d'un agent avait réécrit la référence dans son arbre : 5 entrées relevées d'un coup. Chaque cas se joue dans les deux
// sens : l'arbre ordinaire inscrit (comportement d'origine), l'arbre de campagne non, et `--ecrire-baseline` l'inscrit sciemment.
{
  const { spawnSync } = await import("node:child_process");
  const { dirname, join: jn } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const { copyFileSync, mkdirSync: mk, existsSync, rmSync } = await import("node:fs");
  const { arbreLie, arbreDeCampagne, decisionInscription } = await import("./lib-baseline-recettes.mjs");
  const ICI = dirname(fileURLToPath(import.meta.url));
  const montee = { montees: [{ nom: "a.test.mjs", avant: 3, vu: 5, nonJoues: 0 }], baisses: [], disparues: [] };

  check("TF-2480 — arbreLie : le répertoire git d'un arbre lié n'est pas le répertoire commun ; fins de barre, séparateurs et casse ne comptent pas", () => {
    att(arbreLie("C:/depot/.git/worktrees/wt-a", "C:/depot/.git") === true, "un arbre lié n'est pas reconnu");
    att(arbreLie("C:/depot/.git", "C:/depot/.git") === false, "l'arbre principal est pris pour un arbre lié");
    att(arbreLie("/depot/.git/", "/depot/.git") === false, "la barre finale fait un arbre lié");
    // Sous Windows seulement : la barre inverse y sépare et la casse n'y compte pas. Ailleurs, « C:\depot\.git\ » est un nom de fichier, pas ce chemin
    // (vu rouge sur la machine hébergée du 14/12 au 24/12/2026, TF-3427).
    if (process.platform === "win32") {
      att(arbreLie("C:\\depot\\.git\\", "C:/depot/.git") === false, "la forme du chemin (séparateurs, barre finale) fait un arbre lié");
      att(arbreLie("c:/DEPOT/.git", "C:/depot/.git") === false, "la casse d'un chemin Windows fait un arbre lié");
    }
  });

  check("TF-2480 — decisionInscription : une hausse s'inscrit en arbre ordinaire, pas en arbre de campagne sauf geste écrit ; une baisse ou une disparition n'inscrit jamais", () => {
    let d = decisionInscription(montee, { campagne: false, forcer: false });
    att(d.ecrire === true && d.campagne === false, `arbre ordinaire : ${JSON.stringify(d)}`);
    d = decisionInscription(montee, { campagne: true, forcer: false });
    att(d.ecrire === false && d.campagne === true, `arbre de campagne : ${JSON.stringify(d)}`);
    d = decisionInscription(montee, { campagne: true, forcer: true });
    att(d.ecrire === true && d.campagne === false, `arbre de campagne, --ecrire-baseline : ${JSON.stringify(d)}`);
    for (const [nom, bilan] of [["baisse", { ...montee, baisses: [{ nom: "b", avant: 4, vu: 2, perdus: 2 }] }], ["disparition", { ...montee, disparues: [{ nom: "c", exemption: false, cas: 3 }] }], ["rien", { montees: [], baisses: [], disparues: [] }]]) {
      for (const campagne of [false, true]) {
        const r = decisionInscription(bilan, { campagne, forcer: true });
        att(r.ecrire === false, `${nom} (campagne ${campagne}) : le harnais a inscrit une hausse malgré ${nom}`);
      }
    }
  });

  const git = (cwd, ...a) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...a], { cwd, encoding: "utf8" });
  const TG = mkdtempSync(join(tmpdir(), "cliquet-arbres-"));
  const principal = join(TG, "principal"), lie = join(TG, "lie");
  mk(join(principal, "oracles"), { recursive: true });
  for (const f of ["self-tests.mjs", "lib-baseline-recettes.mjs", "lib-sens-rouge.mjs", "lib-garde-arbre-suivi.mjs", "lib-recettes-dediees.mjs", "lib-racine-parc.mjs", "lib-detail-echecs.mjs"]) copyFileSync(join(ICI, f), join(principal, "oracles", f));
  // TF-2720 : `self-tests.mjs` charge `lib-racine-parc.mjs`, qui lit `scripts/lib-parc.mjs` ; sans eux le harnais copié meurt à l'import, avant tout verdict.
  mk(join(principal, "scripts"), { recursive: true });
  copyFileSync(join(ICI, "..", "scripts", "lib-parc.mjs"), join(principal, "scripts", "lib-parc.mjs"));
  writeFileSync(join(principal, "oracles", "oracle-fictif.mjs"), "if (process.argv.includes(\"--self-test\")) { console.log(\"oracle-fictif : 5 PASS, 0 FAIL (cas rouge joué)\"); process.exit(0); }\n");
  writeFileSync(join(principal, "oracles", "baseline-recettes.json"), JSON.stringify({ "oracle-fictif.mjs": { cas: 3, vu_le: "2026-01-01" } }, null, 1) + "\n");
  git(principal, "init", "-q"); git(principal, "add", "-A"); git(principal, "commit", "-q", "-m", "base");
  const lier = git(principal, "worktree", "add", "-q", lie, "-b", "campagne");

  check("TF-2480 — arbreDeCampagne sur de vrais arbres git : l'arbre principal non, le worktree lié oui, un dossier hors dépôt non", () => {
    att(lier.status === 0, `git worktree add a échoué : ${lier.stderr}`);
    att(arbreDeCampagne(principal) === false, "l'arbre principal est pris pour un arbre de campagne");
    att(arbreDeCampagne(lie) === true, "le worktree lié n'est pas reconnu comme arbre de campagne");
    att(arbreDeCampagne(join(TG, "hors-depot-inexistant")) === false, "un dossier absent est pris pour un arbre de campagne");
  });

  // Le harnais entier joué dans un dépôt minimal (un oracle fictif de 5 cas, référence à 3) : le chemin que la recette du pilot emprunte à chaque passage.
  const baseDe = (dossier) => JSON.parse(readFileSync(join(dossier, "oracles", "baseline-recettes.json"), "utf8"))["oracle-fictif.mjs"].cas;
  const jouer = (dossier, ...args) => spawnSync(process.execPath, [join(dossier, "oracles", "self-tests.mjs"), ...args], { cwd: dossier, encoding: "utf8" }).stdout || "";
  check("TF-2480 — le harnais joué dans un arbre ORDINAIRE inscrit la hausse (3 → 5) ; joué dans le worktree LIÉ, il la dit et ne l'inscrit pas (reste 3) ; avec --ecrire-baseline il l'inscrit (5)", () => {
    const sortiePrincipal = jouer(principal);
    att(baseDe(principal) === 5, `arbre ordinaire : la hausse n'est pas inscrite (${baseDe(principal)})`);
    att(!/arbre de campagne/.test(sortiePrincipal), "l'arbre ordinaire a dit « arbre de campagne »");
    const sortieLie = jouer(lie);
    att(baseDe(lie) === 3, `arbre de campagne : la référence a été réécrite (${baseDe(lie)} au lieu de 3)`);
    att(/arbre de campagne \(worktree git lié\) : 1 hausse\(s\) vue\(s\) et NON inscrite\(s\)/.test(sortieLie), `l'arbre de campagne ne dit pas la hausse non inscrite : ${sortieLie.split("\n").filter((l) => /CLIQUET/.test(l)).join(" / ")}`);
    jouer(lie, "--ecrire-baseline");
    att(baseDe(lie) === 5, `--ecrire-baseline n'a pas inscrit la hausse (${baseDe(lie)})`);
  });

  // TF-3140 (07/12/2026) : un lancement de la recette entière n'a rien écrit pendant 3 h. Le harnais écrit désormais, sur la sortie d'erreur, une ligne par recette jouée et un battement.
  const jouerAvecErreur = (dossier, env = {}) => { const r = spawnSync(process.execPath, [join(dossier, "oracles", "self-tests.mjs")], { cwd: dossier, encoding: "utf8", env: { ...process.env, ...env }, timeout: 120000 }); return { out: r.stdout || "", err: r.stderr || "", code: r.status }; };
  check("rouge — TF-3140 : le harnais écrit sur la sortie d'erreur UNE ligne d'avancement par recette jouée (rang, nom, verdict, durée), et la sortie standard garde sa forme", () => {
    const { out, err } = jouerAvecErreur(principal);
    att(/\[AVANCEMENT \d\d:\d\d:\d\d\] 1 oracle-fictif\.mjs : OK en \d+,\d s/.test(err), `aucune ligne d'avancement pour oracle-fictif.mjs : « ${err.slice(0, 300)} »`);
    att(/\[OK    \] oracle-fictif\.mjs/.test(out) && !/AVANCEMENT|BATTEMENT/.test(out), `la sortie standard a changé de forme ou porte l'avancement : « ${out.slice(0, 300)} »`);
  });
  check("rouge — TF-3140 : une recette ÉCHOUÉE est dite ECHEC dans l'avancement, et `FORGE_RECETTE_AVANCEMENT` reçoit les mêmes événements en JSONL", () => {
    const TF = mkdtempSync(join(tmpdir(), "avancement-recette-"));
    try {
      mk(join(TF, "oracles"), { recursive: true }); mk(join(TF, "scripts"), { recursive: true });
      for (const f of ["self-tests.mjs", "lib-baseline-recettes.mjs", "lib-sens-rouge.mjs", "lib-garde-arbre-suivi.mjs", "lib-recettes-dediees.mjs", "lib-racine-parc.mjs", "lib-detail-echecs.mjs"]) copyFileSync(join(ICI, f), join(TF, "oracles", f));
      copyFileSync(join(ICI, "..", "scripts", "lib-parc.mjs"), join(TF, "scripts", "lib-parc.mjs"));
      writeFileSync(join(TF, "oracles", "oracle-casse.mjs"), "if (process.argv.includes(\"--self-test\")) { console.log(\"oracle-casse : 1 PASS, 1 FAIL\"); process.exit(1); }\n");
      const journal = join(TF, "avancement.jsonl");
      const { err } = jouerAvecErreur(TF, { FORGE_RECETTE_AVANCEMENT: journal });
      att(/\[AVANCEMENT \d\d:\d\d:\d\d\] 1 oracle-casse\.mjs : ECHEC en \d+,\d s/.test(err), `l'échec n'est pas dit : « ${err.slice(0, 300)} »`);
      const lignes = existsSync(journal) ? readFileSync(journal, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
      att(lignes.some((l) => l.evenement === "recette" && l.nom === "oracle-casse.mjs" && l.verdict === "ECHEC" && l.rang === 1 && typeof l.duree_s === "number"), `fichier d'avancement : ${JSON.stringify(lignes)}`);
    } finally { rmSync(TF, { recursive: true, force: true }); }
  });
  check("rouge — TF-3140 : pendant une recette lente, un battement nomme la recette en cours et son âge (écrit par un fil à part, le fil principal est bloqué dans spawnSync)", () => {
    const TF = mkdtempSync(join(tmpdir(), "battement-recette-"));
    try {
      mk(join(TF, "oracles"), { recursive: true }); mk(join(TF, "scripts"), { recursive: true });
      for (const f of ["self-tests.mjs", "lib-baseline-recettes.mjs", "lib-sens-rouge.mjs", "lib-garde-arbre-suivi.mjs", "lib-recettes-dediees.mjs", "lib-racine-parc.mjs", "lib-detail-echecs.mjs"]) copyFileSync(join(ICI, f), join(TF, "oracles", f));
      copyFileSync(join(ICI, "..", "scripts", "lib-parc.mjs"), join(TF, "scripts", "lib-parc.mjs"));
      writeFileSync(join(TF, "oracles", "oracle-lent.mjs"), "if (process.argv.includes(\"--self-test\")) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2500); console.log(\"oracle-lent : 1 PASS, 0 FAIL (cas rouge joué)\"); process.exit(0); }\n");
      const { err } = jouerAvecErreur(TF, { FORGE_RECETTE_BATTEMENT_S: "0.5" });
      const battements = err.split("\n").filter((l) => /\[BATTEMENT/.test(l) && /en cours : oracle-lent\.mjs depuis \d+,\d s/.test(l));
      att(battements.length >= 2, `moins de 2 battements pendant une recette de 2,5 s au rythme de 0,5 s : ${battements.length} — « ${err.slice(0, 400)} »`);
    } finally { rmSync(TF, { recursive: true, force: true }); }
  });
}

// ── TF-1477 : DEUX recettes réelles du dépôt se déclaraient NON JOUÉES hors de la forme fermée ──
// (sans crochets, sans compte) quand leur environnement d'exécution manque sur ce poste. Lues par
// CE cliquet, une telle ligne ne vaut RIEN (cf. ci-dessus, « hors de la forme fermée ») : la
// recette sort alors des « sans compte lisible » (`nonLus`, affiché « [NON JUGÉ] ») plutôt que
// d'être comptée. Les deux fallbacks sont forcés ici par l'environnement, réellement rejoués.
{
  const { spawnSync } = await import("node:child_process");
  const { dirname, join: jn } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const RACINE = jn(dirname(fileURLToPath(import.meta.url)), "..");

  check("TF-1477 — verifier-ooxml.test.mjs sans python déclare ses 3 cas dans la forme comptée", () => {
    // PATH vidé : les trois binaires (python, python3, py) deviennent introuvables, sans toucher
    // au poste — c'est la MÊME branche que « aucun interpréteur python sur ce poste ».
    const r = spawnSync(process.execPath, [jn(RACINE, "scripts", "verifier-ooxml.test.mjs")],
      { encoding: "utf8", env: { ...process.env, PATH: "", Path: "" } });
    att(r.status === 0, `exit ${r.status} attendu 0 (déclaré, pas supposé vert) : ${(r.stdout || "") + (r.stderr || "")}`);
    const d = nonJouesDe(r.stdout || "");
    att(d.length === 1 && d[0].cas === 3,
      `le fallback sans python n'est pas lu par le cliquet (forme hors de « [NON JOUÉ] <n> cas ») : ${JSON.stringify(d)} — sortie : ${r.stdout}`);
  });

  // TF-1715 (15/10/2026) : la recette d'oracle-enclenchement passe de 27 à 30 cas (rectification de
  // forges_mobilisees) ; le compte déclaré hors mécanisme suit, 30 joués quand le mécanisme est joignable.
  check("TF-1477 — oracle-enclenchement.test.mjs sans mécanisme joignable déclare ses 38 cas dans la forme comptée", () => {
    // FORGE_ROOT pointé vers un dossier vide : forge-tests n'y existe pas, MECANISME_REEL est
    // introuvable — même branche que sur un poste sans le clone.
    const T = mkdtempSync(join(tmpdir(), "enclenchement-vide-"));
    const r = spawnSync(process.execPath, [jn(RACINE, "oracles", "oracle-enclenchement.test.mjs")],
      { encoding: "utf8", env: { ...process.env, FORGE_ROOT: T } });
    att(r.status === 0, `exit ${r.status} attendu 0 : ${(r.stdout || "") + (r.stderr || "")}`);
    const d = nonJouesDe(r.stdout || "");
    att(d.length === 1 && d[0].cas === 38,
      `le fallback sans mécanisme n'est pas lu par le cliquet : ${JSON.stringify(d)} — sortie : ${r.stdout}`);
  });
}

console.log(`\nbaseline-recettes (TF-0681) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
