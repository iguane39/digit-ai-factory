#!/usr/bin/env node
/**
 * lancer-essai-nocturne.test.mjs — recette à double sens du lanceur de l'essai nocturne de la porte de version stable (TF-3337, ACT-06, 23/12/2026).
 *
 * La vraie porte (`publier-version-stable.mjs --essai`, 70 à 100 minutes) n'est JAMAIS jouée ici : le lanceur reçoit une commande FACTICE après `--`, des scripts node écrits
 * dans un dossier jetable. Le poste est jetable aussi (`--racine`, registre des tâches `FORGE_TACHES_DIR`) : le vrai journal du canal stable et le vrai registre ne sont pas touchés.
 *   · vert — une commande qui rend la sortie d'une porte verte, exit 0 : exit 0, une ligne `essai_nocturne` nocturne au journal (verdict vert, candidat, 3 échecs, durée, fichier de sortie),
 *     la sortie ENTIÈRE gardée dans un fichier daté du dossier du canal, le verrou retiré, et le passage par le relais de `processus-par-pid` (console masquée, PID noté) ;
 *   · rouge — une porte rouge, exit 1 : verdict rouge, 4 échecs, la sortie gardée ; une commande qui plante sans dire « porte ROUGE » est « erreur », jamais « rouge » ;
 *   · trop longue — coupée passé `--duree-max-min` avec ses descendants : verdict coupe, aucun processus de la commande ne reste ;
 *   · déjà en cours — un verrou tenu par un PID vivant : exit 3, ligne `essai_nocturne_refuse`, aucun essai joué, verrou intact ; le verrou d'un lanceur mort et celui d'un lanceur trop vieux sont repris ;
 *   · usage — durée invalide et `--` sans commande : exit 2 ; le lanceur ne contient jamais `--publier` : la nuit ne publie rien.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { debutDeNuit } from "./lib-essai-nocturne.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const LANCEUR = join(ICI, "lancer-essai-nocturne.mjs");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const att = (c, m) => { if (!c) throw new Error(m); };

const base = mkdtempSync(join(tmpdir(), "essai-nocturne-"));
const poste = join(base, "poste"), canal = join(poste, "_stable"), scripts = join(base, "scripts");
const tachesDir = join(base, "taches");
mkdirSync(scripts, { recursive: true });
const env = { ...process.env, FORGE_TACHES_DIR: tachesDir, FORGE_RACINE_POSTE: "", FORGE_ROOT: poste };
delete env.FORGE_TACHES_MAX; delete env.FORGE_TACHE_DUREE_MAX_MIN;

// Les commandes factices : la sortie qu'une porte verte, une porte rouge et une porte qui ne finit pas écrivent.
const ecrire = (nom, lignes) => { const f = join(scripts, nom); writeFileSync(f, lignes.join("\n") + "\n", "utf8"); return f; };
const VERT = ecrire("porte-verte.mjs", [
  'console.log("[0 s] candidat stable-20261224a : 14 dépôts à leur origin/main ; version stable précédente : stable-20261223a");',
  'console.log("[40 s] P1 installabilité : verte (7/7 contrôles verts)");',
  'console.log("[4200 s] P2 recette du pilot : 3 échec(s) pour 3 à la version précédente → verte");',
  'console.log("[ok] porte verte pour stable-20261224a (essai) : rien n\'est publié");',
]);
const ROUGE = ecrire("porte-rouge.mjs", [
  'console.log("[0 s] candidat stable-20261224a : 14 dépôts à leur origin/main ; version stable précédente : stable-20261223a");',
  'console.log("[40 s] P1 installabilité : verte (7/7 contrôles verts)");',
  'console.log("[4200 s] P2 recette du pilot : 4 échec(s) pour 3 à la version précédente → ROUGE (régression)");',
  'console.log("[FAIL] porte ROUGE pour stable-20261224a : rien n\'est publié");',
  'for (const e of ["a", "b", "c", "d"]) console.log("  - P2 [ECHEC ] recette-" + e + ".test.mjs");',
  "process.exit(1);",
]);
const PLANTE = ecrire("plante.mjs", ['console.error("[FAIL] origin : fetch refusé (hors ligne)");', "process.exit(1);"]);
const PID_LONG = join(base, "long.pid");
const LONGUE = ecrire("porte-longue.mjs", [
  'import { writeFileSync } from "node:fs";',
  `writeFileSync(${JSON.stringify(PID_LONG)}, String(process.pid));`,
  'console.log("[0 s] candidat stable-20261224a : 14 dépôts à leur origin/main ; version stable précédente : aucune");',
  "setInterval(() => {}, 1000);",
]);

const lancer = (...a) => { const r = spawnSync(process.execPath, [LANCEUR, "--racine", poste, ...a], { encoding: "utf8", windowsHide: true, env, timeout: 120000 }); return { code: r.status, out: r.stdout || "", err: r.stderr || "" }; };
const journal = () => (existsSync(join(canal, "journal.jsonl")) ? readFileSync(join(canal, "journal.jsonl"), "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)) : []);
const essais = () => journal().filter((e) => e.geste === "essai_nocturne");
const vivant = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; } };
const attendre = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const verrou = join(canal, "essai-nocturne.verrou");

try {
  // ---- vert ----
  check("vert — une porte verte : exit 0, UNE ligne `essai_nocturne` nocturne au journal (vert, candidat, 3 échecs, durée, fichier de sortie), la sortie entière gardée dans un fichier daté du canal, le verrou retiré", () => {
    const r = lancer("--", process.execPath, VERT);
    att(r.code === 0, `exit ${r.code} : ${r.out}${r.err}`);
    const e = essais();
    att(e.length === 1, `${e.length} ligne(s) d'essai au journal, 1 attendue`);
    const x = e[0];
    att(x.nocturne === true && x.verdict === "vert" && x.candidat === "stable-20261224a" && x.echecs === 3 && x.p1 === true && x.p2 === true && x.code_sortie === 0, `ligne : ${JSON.stringify(x)}`);
    att(Number.isFinite(Date.parse(x.ts)) && Number.isInteger(x.duree_s) && x.duree_s >= 0, `ts ou durée : ${JSON.stringify(x)}`);
    att(/essai-nocturne-\d{8}-\d{4}\.log$/.test(x.sortie) && existsSync(x.sortie) && x.sortie.startsWith(canal), `fichier de sortie : ${x.sortie}`);
    const log = readFileSync(x.sortie, "utf8");
    att(/\[ok\] porte verte pour stable-20261224a/.test(log) && /P2 recette du pilot : 3 échec/.test(log) && log.split(/\r?\n/).filter(Boolean).length === 4, `la sortie n'est pas entière : ${JSON.stringify(log)}`);
    att(!existsSync(verrou), "le verrou est resté posé");
  });
  check("vert — la commande est passée par le relais de `processus-par-pid` (console masquée, PID noté, durée bornée) : son journal des tâches porte la fin de la commande, le registre des tâches est vide", () => {
    const j = join(tachesDir, "journal.jsonl");
    att(existsSync(j), "aucun journal des tâches : la commande n'est pas passée par le relais");
    const fins = readFileSync(j, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)).filter((e) => e.evenement === "fin_de_tache" && /porte-verte\.mjs/.test(e.commande));
    att(fins.length === 1 && fins[0].code_sortie === 0, `fins de tâche : ${JSON.stringify(fins)}`);
    const restantes = existsSync(tachesDir) ? readdirSync(tachesDir).filter((n) => /^\d+\.json$/.test(n)) : [];
    att(restantes.length === 0, `inscriptions restantes : ${restantes.join(", ")}`);
  });

  // ---- rouge ----
  check("rouge — une porte rouge (exit 1, « porte ROUGE ») : exit 1, verdict rouge, 4 échecs, la sortie entière gardée ; la ligne vient APRÈS celle du vert", () => {
    const avant = essais().length;
    const r = lancer("--", process.execPath, ROUGE);
    att(r.code === 1, `exit ${r.code} : ${r.out}${r.err}`);
    const e = essais();
    att(e.length === avant + 1, `${e.length} ligne(s), ${avant + 1} attendue(s)`);
    const x = e[e.length - 1];
    att(x.nocturne === true && x.verdict === "rouge" && x.echecs === 4 && x.p2 === false && x.p1 === true && x.code_sortie === 1 && x.candidat === "stable-20261224a", `ligne : ${JSON.stringify(x)}`);
    att(/porte ROUGE pour stable-20261224a/.test(readFileSync(x.sortie, "utf8")) && /essai-nocturne-\d{8}-\d{4}(-\d+)?\.log$/.test(x.sortie), `sortie : ${x.sortie}`);
    att(!existsSync(verrou), "le verrou est resté posé");
  });
  check("rouge — une commande qui plante sans dire « porte ROUGE » (fetch refusé) est « erreur », pas « rouge » : le verdict ne se confond pas avec un échec de la porte", () => {
    const r = lancer("--", process.execPath, PLANTE);
    att(r.code === 1, `exit ${r.code}`);
    const x = essais().pop();
    att(x.verdict === "erreur" && x.echecs === null && x.candidat === null && x.code_sortie === 1, `ligne : ${JSON.stringify(x)}`);
  });
  check("rouge — deux essais dans la même minute : deux fichiers de sortie distincts, aucun n'écrase l'autre", () => {
    const sorties = essais().map((e) => e.sortie);
    att(new Set(sorties).size === sorties.length, `fichiers en double : ${sorties.join(" ; ")}`);
    att(readdirSync(canal).filter((n) => /^essai-nocturne-.*\.log$/.test(n)).length === sorties.length, "un fichier de sortie manque ou s'est ajouté");
  });

  // ---- trop longue ----
  check("trop longue — coupée passé `--duree-max-min` (0.05 min = 3 s) : exit 1, verdict coupe, `arret: duree_max` au journal, et le processus de la commande n'est plus dans la liste", () => {
    const t0 = Date.now();
    const r = lancer("--duree-max-min", "0.05", "--", process.execPath, LONGUE);
    const ms = Date.now() - t0;
    att(r.code === 1, `exit ${r.code} : ${r.out}${r.err}`);
    const x = essais().pop();
    att(x.verdict === "coupe" && x.arret === "duree_max" && x.duree_max_min === 0.05 && x.candidat === "stable-20261224a", `ligne : ${JSON.stringify(x)}`);
    att(ms < 90000, `${ms} ms : la coupe n'a pas eu lieu à la durée dite`);
    const pid = Number(readFileSync(PID_LONG, "utf8"));
    for (let i = 0; i < 20 && vivant(pid); i++) attendre(500);
    att(!vivant(pid), `le processus de la commande (PID ${pid}) tourne encore après la coupe`);
    att(!existsSync(verrou), "le verrou est resté posé");
  });

  // ---- déjà en cours ----
  check("déjà en cours — un verrou tenu par un PID vivant : exit 3, `essai_nocturne_refuse` au journal, AUCUN essai joué, le verrou n'est pas volé", () => {
    writeFileSync(verrou, JSON.stringify({ pid: process.pid, debut: new Date().toISOString(), duree_max_min: 180 }), "utf8");
    const avant = essais().length;
    const r = lancer("--", process.execPath, VERT);
    att(r.code === 3, `exit ${r.code} : ${r.out}${r.err}`);
    att(/REFUSÉ/.test(r.err) && /tourne déjà/.test(r.err), `message : ${r.err}`);
    att(essais().length === avant, "un essai a été joué malgré le verrou");
    const refus = journal().filter((e) => e.geste === "essai_nocturne_refuse");
    att(refus.length === 1 && /tourne déjà/.test(refus[0].raison), `refus au journal : ${JSON.stringify(refus)}`);
    att(JSON.parse(readFileSync(verrou, "utf8")).pid === process.pid, "le verrou a été réécrit");
  });
  check("déjà en cours — le verrou d'un lanceur MORT est repris : l'essai se joue et le verrou est retiré", () => {
    const pidMort = Number((spawnSync(process.execPath, ["-p", "process.pid"], { encoding: "utf8", windowsHide: true }).stdout || "").trim());   // le PID d'un processus fini
    att(Number.isInteger(pidMort) && !vivant(pidMort), "pas de PID mort disponible pour le banc");
    writeFileSync(verrou, JSON.stringify({ pid: pidMort, debut: new Date().toISOString(), duree_max_min: 180 }), "utf8");
    const avant = essais().length;
    const r = lancer("--", process.execPath, VERT);
    att(r.code === 0 && essais().length === avant + 1, `exit ${r.code}, ${essais().length - avant} essai(s) joué(s) : ${r.err}`);
    att(!existsSync(verrou), "le verrou est resté posé");
  });
  check("déjà en cours — le verrou d'un lanceur trop vieux (PID vivant mais 10 heures, pour 180 minutes permises) est repris", () => {
    writeFileSync(verrou, JSON.stringify({ pid: process.pid, debut: new Date(Date.now() - 10 * 3600000).toISOString(), duree_max_min: 180 }), "utf8");
    const avant = essais().length;
    const r = lancer("--", process.execPath, VERT);
    att(r.code === 0 && essais().length === avant + 1, `exit ${r.code}, ${essais().length - avant} essai(s) joué(s) : ${r.err}`);
  });

  // ---- le rattrapage : un essai par nuit (D-327 (b) du 24/12/2026) ----
  // La tâche se déclenche à l'heure dite et à chaque déverrouillage de la session : c'est le lanceur qui ne joue qu'un essai par nuit. L'heure dite des cas est relative à l'instant du banc.
  const heureIlYA = (minutes) => { const d = new Date(Date.now() - minutes * 60000); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
  const lancerSur = (racine, ...a) => { const r = spawnSync(process.execPath, [LANCEUR, "--racine", racine, ...a], { encoding: "utf8", windowsHide: true, env, timeout: 120000 }); return { code: r.status, out: r.stdout || "", err: r.stderr || "" }; };
  const journalDe = (racine) => { const f = join(racine, "_stable", "journal.jsonl"); return existsSync(f) ? readFileSync(f, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)) : []; };
  const essaisDe = (racine) => journalDe(racine).filter((e) => e.geste === "essai_nocturne");
  const posteAvec = (nom, lignes) => { const p = join(base, nom); mkdirSync(join(p, "_stable"), { recursive: true }); if (lignes.length) writeFileSync(join(p, "_stable", "journal.jsonl"), lignes.join("\n") + "\n", "utf8"); return p; };
  const essaiDate = (finIlYAMin, dureeS, verdict = "vert") => JSON.stringify({ ts: new Date(Date.now() - finIlYAMin * 60000).toISOString(), geste: "essai_nocturne", nocturne: true, verdict, candidat: "stable-20261223a", echecs: 0, duree_s: dureeS, sortie: "x" });

  check("rattrapage — la nuit déjà jouée (un essai vert ou rouge depuis l'heure dite) : exit 0, « rien à jouer », AUCUNE ligne ajoutée au journal ; rouge : sans `--rattrapage`, le même lancement joue un essai de plus", () => {
    const avant = journal().length;   // ce poste porte déjà les essais verts et rouges des cas d'avant, tous de la dernière minute
    const r = lancer("--rattrapage", "--heure", heureIlYA(120), "--", process.execPath, VERT);
    att(r.code === 0 && /rien à jouer — l'essai de la nuit est déjà joué/.test(r.out), `exit ${r.code} : ${r.out}${r.err}`);
    att(journal().length === avant, `${journal().length - avant} ligne(s) écrite(s) alors que rien n'est joué`);
    const sans = lancer("--", process.execPath, VERT);
    att(sans.code === 0 && journal().length === avant + 1, `sans --rattrapage, l'essai devait se jouer (exit ${sans.code})`);
  });
  check("rattrapage — une nuit sans essai : l'essai se joue, sa ligne porte `declenche: rattrapage` et son retard sur l'heure dite ; rouge : parti dans les 10 minutes de l'heure dite, il est dit `heure_dite`", () => {
    const p = posteAvec("poste-rattrape", []);
    const r = lancerSur(p, "--rattrapage", "--heure", heureIlYA(120), "--", process.execPath, VERT);
    const e = essaisDe(p);
    att(r.code === 0 && e.length === 1 && e[0].verdict === "vert" && e[0].nocturne === true, `exit ${r.code}, lignes : ${JSON.stringify(e)} ${r.err}`);
    att(e[0].declenche === "rattrapage" && e[0].retard_min >= 119 && e[0].retard_min <= 122, `déclencheur et retard : ${JSON.stringify({ d: e[0].declenche, r: e[0].retard_min })}`);
    const q = posteAvec("poste-a-l-heure", []);
    const h = lancerSur(q, "--rattrapage", "--heure", heureIlYA(2), "--", process.execPath, VERT);
    const f = essaisDe(q);
    att(h.code === 0 && f.length === 1 && f[0].declenche === "heure_dite" && f[0].retard_min <= 4, `à l'heure dite : ${JSON.stringify(f)}`);
  });
  check("rattrapage — un essai coupé ou non joué se retente, 2 essais au plus par nuit : le 3e lancement ne joue rien ; rouge : après 1 seul essai non joué, le 2e lancement rejoue", () => {
    const p = posteAvec("poste-tentatives", []), h = heureIlYA(120);
    const un = lancerSur(p, "--rattrapage", "--heure", h, "--", process.execPath, PLANTE);
    att(un.code === 1 && essaisDe(p).length === 1 && essaisDe(p)[0].verdict === "erreur", `1er lancement : exit ${un.code}, ${JSON.stringify(essaisDe(p))}`);
    const deux = lancerSur(p, "--rattrapage", "--heure", h, "--", process.execPath, PLANTE);
    att(deux.code === 1 && essaisDe(p).length === 2, `2e lancement : exit ${deux.code}, ${essaisDe(p).length} essai(s) — après 1 seul essai non joué, il devait rejouer`);
    const trois = lancerSur(p, "--rattrapage", "--heure", h, "--", process.execPath, VERT);
    att(trois.code === 0 && /rien à jouer — 2 essais coupés ou non joués/.test(trois.out) && essaisDe(p).length === 2, `3e lancement : exit ${trois.code}, ${essaisDe(p).length} essai(s) : ${trois.out}`);
  });
  check("rattrapage — un essai appartient à la nuit par son DÉPART : fini il y a 30 heures, ou parti avant l'heure dite et fini après, il ne clôt pas la nuit et l'essai se rejoue ; rouge : parti après l'heure dite, il la clôt", () => {
    const h = heureIlYA(120);
    const veille = posteAvec("poste-veille", [essaiDate(30 * 60, 60)]);
    att(lancerSur(veille, "--rattrapage", "--heure", h, "--", process.execPath, VERT).code === 0 && essaisDe(veille).length === 2, `essai de la veille : ${essaisDe(veille).length} ligne(s), 2 attendues`);
    const cheval = posteAvec("poste-a-cheval", [essaiDate(110, 3600)]);   // fini il y a 110 minutes, parti il y a 170 minutes : avant l'heure dite d'il y a 120 minutes
    att(lancerSur(cheval, "--rattrapage", "--heure", h, "--", process.execPath, VERT).code === 0 && essaisDe(cheval).length === 2, `essai à cheval : ${essaisDe(cheval).length} ligne(s), 2 attendues`);
    const nuit = posteAvec("poste-de-la-nuit", [essaiDate(60, 60, "rouge")]);
    const r = lancerSur(nuit, "--rattrapage", "--heure", h, "--", process.execPath, VERT);
    att(r.code === 0 && /déjà joué \(rouge/.test(r.out) && essaisDe(nuit).length === 1, `essai de la nuit : exit ${r.code}, ${essaisDe(nuit).length} ligne(s) : ${r.out}`);
  });
  check("rattrapage — un essai tourne déjà : exit 0, « rien à jouer », AUCUNE ligne de refus (un déverrouillage ne remplit pas le journal) ; rouge : sans `--rattrapage`, le même verrou rend exit 3 et une ligne de refus", () => {
    const p = posteAvec("poste-occupe", []);
    writeFileSync(join(p, "_stable", "essai-nocturne.verrou"), JSON.stringify({ pid: process.pid, debut: new Date().toISOString(), duree_max_min: 180 }), "utf8");
    const r = lancerSur(p, "--rattrapage", "--heure", heureIlYA(120), "--", process.execPath, VERT);
    att(r.code === 0 && /rien à jouer — un essai nocturne tourne déjà/.test(r.out) && journalDe(p).length === 0, `exit ${r.code}, ${journalDe(p).length} ligne(s) : ${r.out}${r.err}`);
    const sans = lancerSur(p, "--", process.execPath, VERT);
    att(sans.code === 3 && journalDe(p).filter((e) => e.geste === "essai_nocturne_refuse").length === 1, `sans --rattrapage : exit ${sans.code}`);
  });
  check("rattrapage — le début de la nuit est la dernière heure dite passée : à 02:59 la nuit a commencé la veille, à 03:00 elle commence ; rouge : `--heure 25:00`, et `--heure` sans `--rattrapage`, rendent exit 2", () => {
    const a = new Date(2026, 11, 24, 2, 59, 0).getTime(), b = new Date(2026, 11, 24, 3, 0, 0).getTime();
    att(debutDeNuit("03:00", a) === new Date(2026, 11, 23, 3, 0, 0).getTime(), "à 02:59, la nuit devait avoir commencé la veille à 03:00");
    att(debutDeNuit("03:00", b) === b, "à 03:00, la nuit devait commencer à l'instant");
    att(lancer("--rattrapage", "--heure", "25:00", "--", process.execPath, VERT).code === 2, "heure 25:00 non refusée");
    att(lancer("--heure", "03:00", "--", process.execPath, VERT).code === 2, "--heure sans --rattrapage non refusée");
  });

  // ---- usage ----
  check("usage — durée invalide ou `--` sans commande : exit 2, rien au journal ; le lanceur ne contient jamais `--publier` : la nuit ne publie rien", () => {
    const avant = journal().length;
    att(lancer("--duree-max-min", "abc").code === 2, "durée invalide non refusée");
    att(lancer("--duree-max-min", "0").code === 2, "durée nulle non refusée");
    att(lancer("--").code === 2, "`--` sans commande non refusé");
    att(journal().length === avant, "une ligne a été écrite au journal sur un refus d'usage");
    const source = readFileSync(LANCEUR, "utf8");
    att(!source.includes("--publier"), "le lanceur nomme `--publier`");
    att(/"--essai"/.test(source) && /publier-version-stable\.mjs/.test(source), "la commande par défaut n'est pas `publier-version-stable.mjs --essai`");
  });
} finally {
  rmSync(base, { recursive: true, force: true });
}

console.log(`\nRecette lancer-essai-nocturne (essai nocturne de la porte de version stable, TF-3337) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
