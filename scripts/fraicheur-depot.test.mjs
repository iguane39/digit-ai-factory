#!/usr/bin/env node
/**
 * fraicheur-depot.test.mjs — recette à double sens de la sonde de fraîcheur d'un dépôt (TF-1642).
 *
 * Le fait du 12/10/2026 : un rapport a recommandé un correctif livré depuis 13 jours, parce que le
 * clone lu avait 290 commits de retard et qu'aucun `git fetch` n'avait été joué. Dépôts jetables :
 * un distant nu, la copie lue, et un second clone qui publie.
 *   · rouge — la copie lue est en retard d'un commit publié ailleurs : EN RETARD, exit 1, le geste dit
 *     de lire la référence distante et de prouver une absence par `git grep` sur toute la référence ;
 *   · vert — après `git pull`, la même copie est À JOUR, exit 0 ;
 *   · sans distant : NON JUGEABLE, exit 2 ; `--sans-fetch` ne voit pas un commit qu'il n'a pas tiré.
 */
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { spawnSync, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const SONDE = join(ICI, "fraicheur-depot.mjs");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const T = mkdtempSync(join(tmpdir(), "fraicheur-depot-"));
const git = (d, ...a) => execFileSync("git", ["-C", d, "-c", "user.email=t@t", "-c", "user.name=t", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const sonde = (...a) => spawnSync(process.execPath, [SONDE, ...a], { encoding: "utf8" });

try {
  const nu = join(T, "distant.git"), lue = join(T, "lue"), autre = join(T, "autre");
  execFileSync("git", ["init", "-q", "--bare", "--initial-branch=main", nu]);
  execFileSync("git", ["clone", "-q", nu, lue], { stdio: "ignore" });
  writeFileSync(join(lue, "deploiement.yml"), "etapes: [construire]\n");
  git(lue, "add", "-A"); git(lue, "commit", "-q", "-m", "v0"); git(lue, "push", "-q", "origin", "main");
  execFileSync("git", ["clone", "-q", nu, autre], { stdio: "ignore" });
  writeFileSync(join(autre, "borner-revisions.sh"), "# menage des revisions\n");
  git(autre, "add", "-A"); git(autre, "commit", "-q", "-m", "menage"); git(autre, "push", "-q", "origin", "main");

  const sans = sonde(lue, "--sans-fetch");
  check("--sans-fetch : sans tirage, la copie se croit à jour — c'est pourquoi le tirage est le défaut", () => {
    if (sans.status !== 0 || !/À JOUR/.test(sans.stdout)) throw new Error(`exit ${sans.status} : ${sans.stdout.slice(0, 200)}`);
  });
  const rouge = sonde(lue);
  check("rouge — copie en retard d'un commit publié ailleurs : EN RETARD, exit 1, référence et écart cités", () => {
    if (rouge.status !== 1 || !/EN RETARD/.test(rouge.stdout) || !/1 commit\(s\) de retard/.test(rouge.stdout)) throw new Error(`exit ${rouge.status} : ${rouge.stdout.slice(0, 300)}`);
  });
  check("rouge — le geste dit de lire la référence distante et de prouver une absence par git grep sur toute la référence", () => {
    if (!/show origin\/main:<chemin>/.test(rouge.stdout) || !/grep <motif> origin\/main/.test(rouge.stdout)) throw new Error(rouge.stdout.slice(0, 400));
  });
  git(lue, "pull", "-q", "--ff-only");
  const vert = sonde(lue);
  check("vert — après le tirage, la même copie est À JOUR, exit 0", () => {
    if (vert.status !== 0 || !/À JOUR/.test(vert.stdout) || !/0 commit\(s\) de retard/.test(vert.stdout)) throw new Error(`exit ${vert.status} : ${vert.stdout.slice(0, 200)}`);
  });
  const isole = join(T, "isole");
  execFileSync("git", ["init", "-q", isole]);
  const nj = sonde(isole, "--json");
  check("sans distant : NON JUGEABLE, exit 2 — jamais « à jour » par défaut", () => {
    if (nj.status !== 2 || JSON.parse(nj.stdout).etat !== "non_jugeable") throw new Error(`exit ${nj.status} : ${nj.stdout.slice(0, 200)}`);
  });

  // ---- TF-2966 (01/12/2026) : une racine restée sur main 32 jours, DIVERGE 86/9, n'avait pour remède que « lire origin/main ». La sonde MESURE si la fusion passe
  // (`git merge-tree`, lecture seule) et propose le réalignement en un geste ; elle signale une racine hors de la branche de travail que le produit déclare à son CLAUDE.md.
  const DECLARATION = "# Produit factice\n\n## Branche de travail\n\nLe travail part d'`env/dev` et y revient **par demande de fusion** ; il ne se commite jamais\ndirectement sur `main` ni sur une branche `env/*` d'environnement.\n\nLa correspondance est **écrite**, jamais un préfixe : la table de `azure-pipelines.yml` pour `env/dev` et `main`.\n\n## Autre section\n";
  const monde = (nom, { declaration = false, fichiersPublies = {}, fichiersLocaux = {} } = {}) => {
    const n = join(T, `${nom}-distant.git`), c = join(T, `${nom}-lue`), o = join(T, `${nom}-autre`);
    execFileSync("git", ["init", "-q", "--bare", "--initial-branch=main", n]);
    execFileSync("git", ["clone", "-q", n, c], { stdio: "ignore" });
    writeFileSync(join(c, "base.txt"), "a\nb\nc\n"); if (declaration) writeFileSync(join(c, "CLAUDE.md"), DECLARATION);
    git(c, "add", "-A"); git(c, "commit", "-q", "-m", "v0"); git(c, "push", "-q", "origin", "main");
    execFileSync("git", ["clone", "-q", n, o], { stdio: "ignore" });
    for (const [f, t] of Object.entries(fichiersPublies)) writeFileSync(join(o, f), t);
    git(o, "add", "-A"); git(o, "commit", "-q", "-m", "publié ailleurs"); git(o, "push", "-q", "origin", "main");
    for (const [f, t] of Object.entries(fichiersLocaux)) writeFileSync(join(c, f), t);
    if (Object.keys(fichiersLocaux).length) { git(c, "add", "-A"); git(c, "commit", "-q", "-m", "travail local"); }
    return c;
  };
  const json = (d, ...a) => { const r = sonde(d, "--json", ...a); return { status: r.status, v: JSON.parse(r.stdout), texte: sonde(d, ...a.filter((x) => x !== "--json")).stdout }; };

  const sain = monde("diverge-propre", { fichiersPublies: { "publie.txt": "x\n" }, fichiersLocaux: { "local.txt": "y\n" } });
  const dSain = json(sain);
  check("TF-2966 rouge/vert — divergé SANS conflit : la fusion est mesurée par git merge-tree (lecture seule) et le réalignement s'offre en un geste, sans toucher l'arbre", () => {
    if (dSain.v.etat !== "diverge" || dSain.v.fusion?.passe !== true || dSain.v.fusion?.conflits?.length !== 0) throw new Error(JSON.stringify(dSain.v.fusion));
    if (!/réalignement/.test(dSain.v.geste) || !dSain.v.geste.includes(`merge --no-edit origin/main`) || !/sans conflit/.test(dSain.v.geste)) throw new Error(dSain.v.geste);
    if (git(sain, "rev-parse", "HEAD").trim() !== dSain.v.head) throw new Error("la mesure a déplacé HEAD");
    if (git(sain, "status", "--porcelain").trim() !== "") throw new Error("la mesure a laissé des traces dans l'arbre");
  });
  check("TF-2966 vert — le geste proposé SE JOUE : la fusion se fait sans conflit et la copie n'est plus en retard (le remède qu'on recommande se joue, TF-1013)", () => {
    const m = /(git -C "[^"]+" merge --no-edit origin\/main)/.exec(dSain.v.geste);
    if (!m) throw new Error(dSain.v.geste);
    git(sain, "merge", "--no-edit", "origin/main");
    const apres = json(sain);
    if (apres.v.retard !== 0 || apres.v.etat !== "en_avance") throw new Error(`après le réalignement : ${apres.v.etat}, retard ${apres.v.retard}`);
  });

  const conflit = monde("diverge-conflit", { fichiersPublies: { "base.txt": "a\nB-publie\nc\n" }, fichiersLocaux: { "base.txt": "a\nB-local\nc\n" } });
  const dConf = json(conflit);
  check("TF-2966 rouge — divergé AVEC conflit : les fichiers en conflit sont nommés et AUCUN geste de fusion n'est proposé (jamais un remède qui échouerait)", () => {
    if (dConf.v.fusion?.passe !== false || !dConf.v.fusion.conflits.includes("base.txt")) throw new Error(JSON.stringify(dConf.v.fusion));
    if (/merge --no-edit|merge --ff-only/.test(dConf.v.geste) || !/conflit/.test(dConf.v.geste) || !/base\.txt/.test(dConf.v.geste)) throw new Error(dConf.v.geste);
  });

  const retard = monde("en-retard", { fichiersPublies: { "publie.txt": "x\n" } });
  const dRet = json(retard);
  check("TF-2966 vert — en retard sans commit propre : le réalignement est une avance rapide (`merge --ff-only`)", () => {
    if (dRet.v.etat !== "en_retard" || !dRet.v.geste.includes("merge --ff-only origin/main")) throw new Error(`${dRet.v.etat} ${dRet.v.geste}`);
  });
  writeFileSync(join(retard, "base.txt"), "modifié non enregistré\n");
  const dSale = json(retard);
  check("TF-2966 vert — un arbre non propre se dit dans le geste (enregistrer ou remiser avant), la mesure de la fusion ne change pas", () => {
    if (dSale.v.arbre_propre !== false || !/non propre|enregistrer ou remiser/.test(dSale.v.geste)) throw new Error(dSale.v.geste);
  });

  const horsBranche = monde("hors-branche", { declaration: true, fichiersPublies: { "publie.txt": "x\n" }, fichiersLocaux: { "local.txt": "y\n" } });
  const dHors = json(horsBranche);
  check("TF-2966 rouge — une racine sur `main` alors que le produit déclare ne jamais y travailler (CLAUDE.md § Branche de travail) : signalée HORS de la branche de travail, la déclaration citée", () => {
    const b = dHors.v.branche_declaree;
    if (!b || b.hors !== true || b.branche !== "main" || b.interdites.join() !== "main" || !b.non_jugees.includes("env/*")) throw new Error(JSON.stringify(b));
    if (/yml|env\/dev$/.test(b.interdites.join() + b.non_jugees.join())) throw new Error(`une autre phrase de la section est lue comme une interdiction : ${JSON.stringify(b)}`);
    if (!/HORS de la branche de travail/.test(dHors.v.geste) || !/CLAUDE\.md/.test(dHors.v.geste)) throw new Error(dHors.v.geste);
    if (/merge --no-edit/.test(dHors.v.geste) && !/avant/.test(dHors.v.geste.split("HORS")[1] || "")) throw new Error(`le geste de fusion est proposé sur la branche interdite sans réserve : ${dHors.v.geste}`);
  });
  git(horsBranche, "switch", "-q", "-c", "env/dev1");
  const dTravail = json(horsBranche);
  check("TF-2966 vert — la même racine sur une branche de développeur (`env/dev1`) : ni signal ni réserve ; un motif à joker (`env/*`) n'est jamais jugé, il est nommé « non jugé » (la prose ne dit pas où finit le joker)", () => {
    const b = dTravail.v.branche_declaree;
    if (b?.branche !== "env/dev1" || b.hors !== false || !b.non_jugees.includes("env/*")) throw new Error(JSON.stringify(b));
    if (/HORS de la branche de travail/.test(dTravail.v.geste)) throw new Error(dTravail.v.geste);
  });
  const sansDecl = json(monde("sans-declaration", { fichiersPublies: { "publie.txt": "x\n" }, fichiersLocaux: { "local.txt": "y\n" } }));
  check("TF-2966 vert — un produit qui ne déclare aucune branche de travail : la sonde le DIT (aucune déclaration) et ne signale rien de plus (la première partie seule)", () => {
    const b = sansDecl.v.branche_declaree;
    if (!b || b.source !== null || b.hors !== false || !/aucune/.test(b.motif)) throw new Error(JSON.stringify(b));
    if (/HORS de la branche de travail/.test(sansDecl.v.geste)) throw new Error("un signal est écrit sans déclaration");
  });
} finally {
  try { rmSync(T, { recursive: true, force: true }); } catch { /* verrou toléré */ }
}
console.log(`\nfraicheur-depot (TF-1642) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
