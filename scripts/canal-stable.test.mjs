#!/usr/bin/env node
/**
 * canal-stable.test.mjs — recette à double sens du CANAL STABLE (D-262 (a) du 01/12/2026).
 *
 * Tout se joue sur des dépôts ÉPHÉMÈRES : 14 dépôts sources (le pilot et les 13 forges publiques de lib-parc, réduits
 * à leur preuve) servent de « GitHub » par `--source`, et un poste jetable porte un faux arbre de travail du pilot.
 *
 *   1. ordre des versions et version suivante (a < b < z < aa ; le jour d'après repart à a) ;
 *   2. `--etat` sans version sur le poste : les produits lisent l'arbre de travail ;
 *   3. `--mettre-a-jour` construit la version, vérifie, bascule le pointeur, relie les données vivantes ; rejoué, « à jour » ;
 *   4. le lanceur des produits (gabarits/hooks-factory.mjs) lit le pilot de la VERSION, avec FORGE_ROOT = la version ;
 *      FORGE_CANAL=dev force l'arbre de travail ; une version qui ne porte pas le hook retombe sur l'arbre de travail ;
 *   5. une version suivante bascule et garde la précédente ; ROUGE : une version dont un dépôt n'a pas le tag ne bascule
 *      pas, et ne laisse aucun chantier ;
 *   6. ROUGE : une version modifiée sur disque est dite malsaine ; `--revenir` rebascule sur la précédente.
 * Joué par oracles/self-tests.mjs (I2).
 */
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, readdirSync, copyFileSync, lstatSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { comparerVersions, versionSuivante, plusRecente, depotsDuParc, lireCourante, DONNEES_VIVANTES, rejouerLesRouges, ecrireRouges, facteurDeCharge } from "./lib-canal-stable.mjs";
import { verifierVersion } from "./canal-stable.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const CANAL = join(ICI, "canal-stable.mjs");
const LANCEUR = join(ICI, "..", "gabarits", "hooks-factory.mjs");
const echecs = [];
let verifs = 0;
const att = (c, m) => { verifs++; if (!c) echecs.push(m); };
const git = (argv, cwd) => spawnSync("git", argv, { cwd, encoding: "utf8", windowsHide: true });
const envPropre = { ...process.env, FORGE_RACINE_POSTE: "", FORGE_CANAL: "", FORGE_CANAL_STABLE: "", GIT_TERMINAL_PROMPT: "0" };
const canal = (poste, src, ...a) => {
  const r = spawnSync(process.execPath, [CANAL, ...a, "--racine", poste, "--source", src, "--json"], { encoding: "utf8", env: envPropre });
  let o = null;
  try { o = JSON.parse((r.stdout || "").trim().split(/\r?\n/).pop()); } catch { /* attendu illisible : l'assertion le dit */ }
  return { code: r.status, o, brut: (r.stdout || "") + (r.stderr || "") };
};
const HOOK = (marque) => `console.log(JSON.stringify({ marque: ${JSON.stringify(marque)}, ici: import.meta.url, root: process.env.FORGE_ROOT || "", version: process.env.FORGE_CANAL_STABLE || "", poste: process.env.FORGE_RACINE_POSTE || "" }));\n`;

const base = mkdtempSync(join(tmpdir(), "canal-stable-"));
try {
  // 1. ordre ------------------------------------------------------------------------------------
  att(comparerVersions("stable-20261201a", "stable-20261201b") < 0, "1 : a doit précéder b");
  att(comparerVersions("stable-20261201z", "stable-20261201aa") < 0, "1 : z doit précéder aa");
  att(comparerVersions("stable-20261201z", "stable-20261202a") < 0, "1 : le jour d'après doit suivre");
  att(plusRecente(["stable-20261201b", "v1.17.30", "stable-20261201aa", "stable-20261130c"]) === "stable-20261201aa", "1 : plusRecente doit ignorer v1.17.30 et rendre aa");
  const jour = new Date("2026-12-01T10:00:00Z");
  att(versionSuivante([], jour) === "stable-20261201a", "1 : première version du jour = a");
  att(versionSuivante(["stable-20261201a", "stable-20261130f"], jour) === "stable-20261201b", "1 : suivante de a = b");
  att(versionSuivante(["stable-20261201z"], jour) === "stable-20261201aa", "1 : suivante de z = aa");

  // Les dépôts sources ----------------------------------------------------------------------------
  const src = join(base, "src");
  const depots = depotsDuParc();
  att(depots.length === 14 && depots[0].nom === "digit-ai-factory", `le parc d'une version doit compter le pilot et 13 forges, obtenu ${depots.length}`);
  for (const d of depots) {
    const rep = join(src, d.nom);
    mkdirSync(dirname(join(rep, d.preuve)), { recursive: true });
    writeFileSync(join(rep, d.preuve), "preuve\n");
    if (d.nom === "digit-ai-factory") { mkdirSync(join(rep, "oracles"), { recursive: true }); writeFileSync(join(rep, "oracles", "hook-lexique.mjs"), HOOK("stable")); }
    git(["init", "-q", "-b", "main"], rep);
    git(["-c", "user.email=r@e", "-c", "user.name=recette", "add", "-A"], rep);
    git(["-c", "user.email=r@e", "-c", "user.name=recette", "commit", "-q", "-m", "v1"], rep);
    git(["tag", "stable-20261201a"], rep);
  }
  // Le poste : un arbre de travail du pilot, une donnée vivante, un produit.
  const poste = join(base, "poste");
  const dev = join(poste, "digit-ai-factory");
  mkdirSync(join(dev, "oracles"), { recursive: true });
  writeFileSync(join(dev, "bootstrap.mjs"), "\n");
  writeFileSync(join(dev, "oracles", "hook-lexique.mjs"), HOOK("dev"));
  writeFileSync(join(dev, "oracles", "hook-ecriture.mjs"), HOOK("dev"));
  mkdirSync(join(poste, DONNEES_VIVANTES[0]), { recursive: true });
  writeFileSync(join(poste, DONNEES_VIVANTES[0], "table.json"), "{}\n");
  const produit = join(poste, "produit");
  mkdirSync(join(produit, "forge", "hooks"), { recursive: true });
  copyFileSync(LANCEUR, join(produit, "forge", "hooks", "factory.mjs"));
  const lancer = (hook, env = {}) => {
    const r = spawnSync(process.execPath, [join(produit, "forge", "hooks", "factory.mjs"), hook], { encoding: "utf8", input: "", env: { ...envPropre, FORGE_ROOT: poste, ...env } });
    try { return JSON.parse((r.stdout || "").trim()); } catch { return { brut: (r.stdout || "") + (r.stderr || "") }; }
  };

  // 2. sans version ---------------------------------------------------------------------------------
  const e0 = canal(poste, src, "--etat");
  att(e0.code === 0 && e0.o && e0.o.courante === null && e0.o.derniere === "stable-20261201a", `2 : --etat sans version doit rendre courante null et dernière a, obtenu ${e0.brut.slice(0, 300)}`);
  att(lancer("lexique").marque === "dev", "2 : sans version, le lanceur doit lire l'arbre de travail");

  // 3. première version -------------------------------------------------------------------------------
  const m1 = canal(poste, src, "--mettre-a-jour");
  att(m1.code === 0 && m1.o && m1.o.bascule === true && m1.o.courante === "stable-20261201a", `3 : la mise à jour doit basculer sur a, obtenu ${m1.brut.slice(0, 400)}`);
  const c1 = lireCourante(poste);
  att(c1 && c1.version === "stable-20261201a" && Object.keys(c1.shas || {}).length === 14, "3 : le pointeur doit désigner a avec 14 commits");
  att(c1 && existsSync(join(c1.parc, "digit-ai-forge-websec", "oracles", "self-test.mjs")), "3 : chaque forge de la version doit porter sa preuve");
  const lien = c1 && join(c1.parc, DONNEES_VIVANTES[0]);
  att(lien && existsSync(join(lien, "table.json")) && lstatSync(lien).isSymbolicLink(), "3 : la donnée vivante doit être reliée par une jonction, pas copiée");
  const m1b = canal(poste, src, "--mettre-a-jour");
  att(m1b.code === 0 && m1b.o && m1b.o.bascule === false, `3 : rejouée, la mise à jour doit dire « à jour » sans basculer, obtenu ${m1b.brut.slice(0, 300)}`);

  // 4. le lanceur ---------------------------------------------------------------------------------------
  const l1 = lancer("lexique");
  att(l1.marque === "stable" && l1.version === "stable-20261201a", `4 : le lanceur doit lire le pilot de la version a, obtenu ${JSON.stringify(l1).slice(0, 300)}`);
  att(l1.root && l1.root.endsWith("stable-20261201a") && l1.poste && !l1.poste.includes("_stable"), "4 : FORGE_ROOT doit désigner la version, FORGE_RACINE_POSTE la racine vivante");
  att(lancer("lexique", { FORGE_CANAL: "dev" }).marque === "dev", "4 : FORGE_CANAL=dev doit forcer l'arbre de travail");
  att(lancer("ecriture").marque === "dev", "4 : un hook absent de la version doit retomber sur l'arbre de travail");

  // 5. version suivante, puis version incomplète ------------------------------------------------------------
  // Une forge qui n'a pas bougé porte les deux tags sur le même commit : le 04/12/2026, `describe --exact-match` y rendait
  // le plus ancien, et le tirage de stable-20261203a a été refusé pour 9 forges inchangées depuis stable-20261201a.
  for (const d of depots) {
    const rep = join(src, d.nom);
    if (d.nom !== "digit-ai-forge-websec") {
      writeFileSync(join(rep, "v2.txt"), "2\n");
      git(["-c", "user.email=r@e", "-c", "user.name=recette", "add", "-A"], rep);
      git(["-c", "user.email=r@e", "-c", "user.name=recette", "commit", "-q", "-m", "v2"], rep);
    }
    git(["tag", "stable-20261201b"], rep);
  }
  const m2 = canal(poste, src, "--mettre-a-jour");
  const c2 = lireCourante(poste);
  att(m2.code === 0 && c2 && c2.version === "stable-20261201b" && c2.precedente && c2.precedente.version === "stable-20261201a", `5 : la version b doit basculer en gardant a, obtenu ${m2.brut.slice(0, 300)}`);
  git(["tag", "stable-20261202a"], join(src, "digit-ai-factory"));   // le tag manque aux 13 forges
  const m3 = canal(poste, src, "--mettre-a-jour");
  att(m3.code === 1 && m3.o && m3.o.verdict === "FAIL" && lireCourante(poste).version === "stable-20261201b", `5 : ROUGE — une version incomplète ne doit pas basculer, obtenu ${m3.brut.slice(0, 300)}`);
  att(!readdirSync(join(poste, "_stable")).some((n) => n.includes("construction")), "5 : ROUGE — une construction ratée ne doit laisser aucun chantier");
  att(!existsSync(join(poste, "_stable", "stable-20261202a")), "5 : ROUGE — la version incomplète ne doit pas exister sur disque");
  git(["tag", "-d", "stable-20261202a"], join(src, "digit-ai-factory"));

  // 6. version abîmée, retour arrière -----------------------------------------------------------------------
  writeFileSync(join(c2.parc, "digit-ai-forge-ops", "oracles", "self-test.mjs"), "modifié\n");
  const v = verifierVersion(c2.parc, "stable-20261201b");
  att(!v.ok && v.defauts.some((d) => d.includes("digit-ai-forge-ops")), `6 : ROUGE — une version modifiée doit être dite malsaine, obtenu ${JSON.stringify(v.defauts)}`);
  const r = canal(poste, src, "--revenir");
  att(r.code === 0 && lireCourante(poste).version === "stable-20261201a", `6 : --revenir doit rebasculer sur a, obtenu ${r.brut.slice(0, 300)}`);
  att(lancer("lexique").version === "stable-20261201a", "6 : après le retour, le lanceur doit lire a");
  const journal = readFileSync(join(poste, "_stable", "journal.jsonl"), "utf8").trim().split(/\r?\n/).map((l) => JSON.parse(l).geste);
  att(journal.join(",") === "bascule,bascule,echec,retour", `6 : le journal doit tracer bascule, bascule, echec, retour ; obtenu ${journal.join(",")}`);

  // 6 bis. D-285 (a) du 14/12/2026 : après une bascule, seules la courante et la précédente restent ; la purge défait les
  // jonctions vers les données vivantes sans toucher leur cible. Courante a, précédente b : la version c bascule depuis a,
  // b devient la plus ancienne et part.
  const vivante = join(poste, DONNEES_VIVANTES[0], "table.json");
  att(existsSync(vivante), "6 bis : la donnée vivante doit exister avant la purge");
  for (const d of depots) git(["tag", "stable-20261201c"], join(src, d.nom));
  const m4 = canal(poste, src, "--mettre-a-jour");
  const c4 = lireCourante(poste);
  att(m4.code === 0 && c4.version === "stable-20261201c" && c4.precedente.version === "stable-20261201a", `6 bis : c doit basculer en gardant a, obtenu ${m4.brut.slice(0, 300)}`);
  att(m4.o && Array.isArray(m4.o.purgees) && m4.o.purgees.join(",") === "stable-20261201b", `6 bis : b doit être purgée, obtenu ${JSON.stringify(m4.o && m4.o.purgees)}`);
  att(!existsSync(join(poste, "_stable", "stable-20261201b")), "6 bis : ROUGE — la version purgée ne doit plus exister sur disque");
  att(existsSync(join(poste, "_stable", "stable-20261201a")) && existsSync(join(poste, "_stable", "stable-20261201c")), "6 bis : la courante et la précédente doivent rester");
  att(existsSync(vivante), "6 bis : ROUGE — la purge ne doit jamais toucher la cible d'une jonction vers les données vivantes");
  const p2 = canal(poste, src, "--purger");
  att(p2.code === 0 && p2.o && p2.o.purgees.length === 0, `6 bis : --purger rejoué ne doit rien retirer, obtenu ${p2.brut.slice(0, 200)}`);

  // 7. TF-3083 : la porte rejoue deux fois seule une recette rouge, garde sa sortie entière et la charge de chaque rejeu ---------------------------------
  // Le fait (RT-142 de Produit-82, 05/12/2026) : `hook-ouverture.test.mjs` rouge à la porte de stable-20261205a, 122 PASS rejouée seule au même commit ; la recette complète ne garde qu'une ligne.
  {
    const LIGNE = "[ECHEC ] oracles/hook-ouverture.test.mjs   122 PASS, 1 FAIL";
    const LIGNE_PARC = "[ECHEC ] scripts/parc.test.mjs (parc réel) 3 FAIL";
    // `scenario` : les statuts successifs des rejeux ; la charge monte à chaque mesure (80, 160, 240 ms de démarrage nu de Node).
    const jouer = (echecsEntree, scenario) => {
      let rejeux = 0, pauses = 0, mesures = 0;
      const r = rejouerLesRouges({
        echecs: echecsEntree,
        rejouer: (recette) => { const s = scenario[rejeux++]; return { status: s, sortie: `sortie entière de ${recette}, rejeu ${rejeux}\nligne 2 : ${s === 0 ? "122 PASS, 0 FAIL" : "FAIL cas 77"}\n` }; },
        mesurerCharge: () => ({ mediane: 80 * ++mesures, max: 90 * mesures }),
        pause: () => { pauses++; },
      });
      return { ...r, rejeux, pauses };
    };
    const vertAuPremier = jouer([LIGNE], [0]);
    att(vertAuPremier.instables.join() === "oracles/hook-ouverture.test.mjs" && !vertAuPremier.restants.length && vertAuPremier.rejeux === 1 && vertAuPremier.pauses === 0,
      `7 : VERT — une recette verte au premier rejeu seul est instable, sans pause ni second rejeu, obtenu ${JSON.stringify({ i: vertAuPremier.instables, r: vertAuPremier.restants, n: vertAuPremier.rejeux, p: vertAuPremier.pauses })}`);
    const vertAuSecond = jouer([LIGNE], [1, 0]);
    att(vertAuSecond.instables.length === 1 && !vertAuSecond.restants.length && vertAuSecond.rejeux === 2 && vertAuSecond.pauses === 1,
      `7 : VERT — rouge au premier rejeu, verte au second après UNE pause : instable (la charge du poste, pas le code), obtenu ${JSON.stringify({ i: vertAuSecond.instables, r: vertAuSecond.restants, n: vertAuSecond.rejeux, p: vertAuSecond.pauses })}`);
    const deuxRouges = jouer([LIGNE], [1, 1]);
    att(deuxRouges.restants.join() === LIGNE && !deuxRouges.instables.length && deuxRouges.rejeux === 2 && deuxRouges.pauses === 1 && deuxRouges.rouges[0].verdict === "rouge",
      `7 : ROUGE — rouge aux deux rejeux seule : la recette reste accusée (le vrai positif n'est pas blanchi), obtenu ${JSON.stringify({ i: deuxRouges.instables, r: deuxRouges.restants, n: deuxRouges.rejeux })}`);
    const parc = jouer([LIGNE_PARC], [0]);
    att(parc.restants.join() === LIGNE_PARC && parc.rejeux === 0, `7 : un échec « parc réel » ne se rejoue pas, obtenu ${JSON.stringify({ r: parc.restants, n: parc.rejeux })}`);
    const sansFichier = jouer(["[ECHEC ] oracles/oracle-x.mjs   --self-test 3 FAIL"], [0]);
    att(sansFichier.restants.length === 1 && sansFichier.rejeux === 0, "7 : une ligne qui ne désigne pas un fichier `.test.mjs` reste accusée, sans rejeu");
    // la charge et la sortie de chaque rejeu sont gardées
    const d = deuxRouges.rouges[0];
    att(d.rejeux.length === 2 && d.rejeux[0].charge_mediane_ms === 80 && d.rejeux[1].charge_mediane_ms === 160 && d.rejeux[0].facteur_de_charge === 2 && d.rejeux[1].facteur_de_charge === 4,
      `7 : la charge mesurée avant chaque rejeu (80 puis 160 ms, facteurs 2 et 4) doit être gardée, obtenu ${JSON.stringify(d.rejeux.map((x) => [x.charge_mediane_ms, x.facteur_de_charge]))}`);
    att(d.rejeux[0].sortie.includes("sortie entière de oracles/hook-ouverture.test.mjs, rejeu 1") && d.rejeux[0].sortie.includes("FAIL cas 77") && d.rejeux[1].sortie.includes("rejeu 2"),
      "7 : la sortie ENTIÈRE de chaque rejeu doit être gardée, pas la seule ligne [ECHEC]");
    att(facteurDeCharge(10) === 1 && facteurDeCharge(40) === 1 && facteurDeCharge(200) === 5, "7 : le facteur de charge ne descend jamais sous 1 et vaut médiane/40 ms (témoin de TF-2511)");
    // l'écriture : un journal par rejeu, l'index sans les sorties, rien quand aucune recette n'a été rouge
    const poste7 = join(base, "poste7");
    att(ecrireRouges(poste7, "stable-20261206a", []) === null && !existsSync(join(poste7, "_stable")), "7 : aucune recette rouge, aucun fichier écrit");
    const f7 = ecrireRouges(poste7, "stable-20261206a", deuxRouges.rouges, { chargeDepart: { mediane: 50, max: 70 }, chargeFin: { mediane: 120, max: 200 } });
    const idx = JSON.parse(readFileSync(f7, "utf8"));
    const log1 = join(poste7, "_stable", idx.rouges[0].rejeux[0].sortie_fichier);
    att(existsSync(log1) && readFileSync(log1, "utf8") === d.rejeux[0].sortie && idx.rouges[0].rejeux[0].sortie === undefined && idx.charge_depart.mediane === 50 && idx.charge_fin.max === 200,
      `7 : l'index doit pointer le journal entier de chaque rejeu et porter la charge de la recette complète, obtenu ${JSON.stringify(idx).slice(0, 300)}`);
  }
} catch (e) { echecs.push(`harnais : ${String(e && e.stack || e).slice(0, 400)}`); }
finally { try { rmSync(base, { recursive: true, force: true }); } catch { /* jetable */ } }

if (echecs.length) { console.error(`canal-stable : FAIL (${verifs - echecs.length}/${verifs})\n  - ` + echecs.join("\n  - ")); process.exit(1); }
console.log(`canal-stable : ${verifs}/${verifs} — une version arrive complète ou ne bascule pas (ROUGE : tag manquant à 13 forges, rien sur disque, aucun chantier), le lanceur des produits lit le pilot de la version avec FORGE_ROOT sur elle, FORGE_CANAL=dev et un hook absent retombent sur l'arbre de travail, une version modifiée est dite malsaine (ROUGE) et --revenir rebascule sur la précédente`);
