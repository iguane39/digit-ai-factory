#!/usr/bin/env node
/**
 * lib-outils-attendus.test.mjs — recette de scripts/lib-outils-attendus.mjs (ACT-07, TF-3338).
 *
 * Ce qu'elle prouve, dans les deux sens à chaque fois, sur des chemins fabriqués :
 *   1. les noms candidats : PATHEXT sous Windows pour un nom nu, le nom tel quel s'il porte une extension ;
 *   2. la recherche au chemin : outil présent trouvé, outil absent null, fichier sans extension refusé sous Windows ;
 *   3. la lecture réelle d'un dossier : outil présent trouvé (casse comprise), dossier vide ou absent null ;
 *   4. le référentiel : le vrai est exploitable, chaque défaut de forme est nommé, absent et illisible se disent ;
 *   5. la revue prévue : passée, la revue est périmée ; à venir, elle ne l'est pas ;
 *   6. la phrase d'un outil absent : nom, forge, conséquence ; « pas encore appelé » pour une attente à envelopper ;
 *   7. la relecture des sources : ligne conforme vérifiée, ligne qui a bougé en écart, dépôt absent non jugé ;
 *   8. la voie conteneur (D-331 (b) du 28/12/2026) : l'image déclarée, la sortie de `docker image inspect` lue sans
 *      confondre un moteur arrêté avec une image absente, un seul appel pour toutes les images, et le relevé qui
 *      range un outil servi par conteneur hors des absents. Aucun appel réel à Docker : la sonde est injectée.
 *
 * Joué par oracles/self-tests.mjs (invariant I2 : tout *.test.mjs du dépôt est joué).
 */
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, chmodSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  candidats, dossiersDuChemin, trouverAuChemin, releverOutils, lireReferentiel, defautsReferentiel,
  revuePerimee, phraseOutilAbsent, verifierSources, CHEMIN_REFERENTIEL, SCHEMA,
  lireSortieDocker, sonderImagesDocker, phraseOutilParConteneur,
} from "./lib-outils-attendus.mjs";

const echecs = [];
const nonJuge = [];
let joues = 0;
let defautsNommes = 0;
const verifie = (nom, condition, detail = "") => { joues += 1; if (!condition) echecs.push(`${nom}${detail ? ` — ${detail}` : ""}`); };

const base = mkdtempSync(join(tmpdir(), "outils-attendus-"));
try {
  // 1. les noms candidats ---------------------------------------------------------------------------------
  verifie("candidats win32 : un nom nu prend chaque extension de PATHEXT", candidats("jq", { plateforme: "win32", pathext: ".EXE;.CMD" }).join("|") === "jq.EXE|jq.CMD");
  verifie("candidats win32 : un nom qui porte une extension reste tel quel", candidats("zap.bat", { plateforme: "win32", pathext: ".EXE;.CMD" }).join("|") === "zap.bat");
  verifie("candidats win32 : un script .py reste tel quel", candidats("zap-baseline.py", { plateforme: "win32", pathext: ".EXE" }).join("|") === "zap-baseline.py");
  verifie("candidats win32 : PATHEXT absent, les 4 extensions par défaut", candidats("jq", { plateforme: "win32" }).length === 4);
  verifie("candidats posix : le nom seul", candidats("jq", { plateforme: "linux", pathext: ".EXE" }).join("|") === "jq");
  verifie("dossiersDuChemin win32 : point-virgule, guillemets et vides retirés", dossiersDuChemin('C:\\a;"C:\\Program Files\\b";;', "win32").join("|") === "C:\\a|C:\\Program Files\\b");
  verifie("dossiersDuChemin posix : deux-points", dossiersDuChemin("/a:/b::", "linux").join("|") === "/a|/b");

  // 2. la recherche au chemin, sur des fichiers dits (aucun disque) ------------------------------------------
  const posix = (presents) => ({ chemin: "/a:/b", plateforme: "linux", existe: (f) => presents.includes(f) });
  verifie("posix, outil présent : trouvé dans le second dossier", trouverAuChemin("jq", posix(["/b/jq"])) === "/b/jq");
  verifie("posix, outil absent : null", trouverAuChemin("jq", posix(["/b/autre"])) === null);
  verifie("posix, premier dossier prioritaire", trouverAuChemin("jq", posix(["/a/jq", "/b/jq"])) === "/a/jq");
  const win = (presents) => ({ chemin: "C:\\x;C:\\y", plateforme: "win32", pathext: ".EXE;.CMD", existe: (f) => presents.includes(f) });
  verifie("win32, outil présent par une extension de PATHEXT", trouverAuChemin("jq", win(["C:\\y\\jq.CMD"])) === "C:\\y\\jq.CMD");
  verifie("win32, un fichier sans extension n'est pas un exécutable : null", trouverAuChemin("jq", win(["C:\\x\\jq"])) === null);
  verifie("win32, une extension hors PATHEXT : null", trouverAuChemin("jq", win(["C:\\x\\jq.txt"])) === null);
  verifie("win32, zap.bat se cherche tel quel", trouverAuChemin("zap.bat", win(["C:\\x\\zap.bat"])) === "C:\\x\\zap.bat");

  // 3. la lecture réelle d'un dossier ----------------------------------------------------------------------------
  const reel = join(base, "bin"), vide = join(base, "vide");
  mkdirSync(reel); mkdirSync(vide);
  const enWin = process.platform === "win32";
  const nomReel = enWin ? "FAKE-OUTIL-TF3338.EXE" : "fake-outil-tf3338";
  writeFileSync(join(reel, nomReel), "x\n");
  if (!enWin) chmodSync(join(reel, nomReel), 0o755);
  const sep = enWin ? ";" : ":";
  verifie("lecture réelle : l'outil du dossier est trouvé (casse du fichier sans effet sous Windows)", trouverAuChemin("fake-outil-tf3338", { chemin: `${vide}${sep}${reel}`, pathext: ".COM;.EXE" }) !== null);
  verifie("lecture réelle : dossier vide, puis dossier absent : null", trouverAuChemin("fake-outil-tf3338", { chemin: `${vide}${sep}${join(base, "absent")}`, pathext: ".COM;.EXE" }) === null);
  verifie("lecture réelle : un autre nom dans le même dossier : null", trouverAuChemin("autre-outil-tf3338", { chemin: reel, pathext: ".COM;.EXE" }) === null);
  if (!enWin) {
    chmodSync(join(reel, nomReel), 0o644);
    verifie("lecture réelle posix : un fichier sans le droit d'exécution n'est pas un outil", trouverAuChemin("fake-outil-tf3338", { chemin: reel }) === null);
  } else nonJuge.push("le droit d'exécution d'un fichier posix : non jugé sous Windows, qui n'en a pas");

  // 4. le référentiel ------------------------------------------------------------------------------------------------
  const lu = lireReferentiel(CHEMIN_REFERENTIEL);
  verifie("le référentiel du dépôt est exploitable", lu.etat === "ok", `${lu.etat} : ${lu.detail}`);
  const noms = lu.referentiel ? lu.referentiel.outils.map((o) => o.nom) : [];
  for (const attendu of ["jq", "semgrep", "zap", "osv-scanner", "conftest"]) verifie(`le référentiel porte ${attendu}`, noms.includes(attendu));
  const bon = () => JSON.parse(JSON.stringify(lu.referentiel));
  verifie("référentiel vert : aucun défaut", defautsReferentiel(bon()).length === 0);
  const motifs = [
    [(r) => { r.schema = "autre@1"; }, "schéma"],
    [(r) => { delete r.verifie_le; }, "verifie_le"],
    [(r) => { r.revue_prevue = "demain"; }, "revue_prevue"],
    [(r) => { r.date = "2026-02-30"; }, "date"],
    [(r) => { r.outils = []; }, "outils"],
    [(r) => { r.outils[0].attente = "peut-etre"; }, "attente"],
    [(r) => { r.outils[0].executables = []; }, "executables"],
    [(r) => { delete r.outils[0].repli; }, "repli"],
    [(r) => { r.outils[0].forges = []; }, "forge"],
    [(r) => { r.outils[0].forges[0].fondements[0].ligne = 0; }, "fondement"],
    [(r) => { r.outils[0].forges[0].fondements = []; }, "fondement"],
    [(r) => { r.outils[0].consequence = ""; }, "consequence"],
  ];
  for (const [mutation, motif] of motifs) {
    const r = bon(); mutation(r);
    const d = defautsReferentiel(r);
    verifie(`référentiel rouge, « ${motif} » : un défaut qui le nomme`, d.some((x) => x.includes(motif)), d.join(" | ") || "aucun défaut rendu");
    defautsNommes += 1;
  }
  // un fichier absent, illisible, invalide : chaque état se dit, rien ne tombe
  verifie("référentiel absent : état « absent »", lireReferentiel(join(base, "n-existe-pas.json")).etat === "absent");
  writeFileSync(join(base, "casse.json"), "{ ceci n'est pas du json");
  verifie("référentiel illisible : état « illisible »", lireReferentiel(join(base, "casse.json")).etat === "illisible");
  writeFileSync(join(base, "faux.json"), JSON.stringify({ schema: SCHEMA }));
  verifie("référentiel invalide : état « invalide »", lireReferentiel(join(base, "faux.json")).etat === "invalide");
  writeFileSync(join(base, "tableau.json"), "[]");
  verifie("référentiel qui n'est pas un objet : état « invalide »", lireReferentiel(join(base, "tableau.json")).etat === "invalide");
  writeFileSync(join(base, "bom.json"), "\uFEFF" + JSON.stringify(bon()));
  verifie("référentiel avec marque d'ordre des octets : lisible", lireReferentiel(join(base, "bom.json")).etat === "ok");

  // 5. la revue prévue -----------------------------------------------------------------------------------------------
  verifie("revue passée : périmée", revuePerimee({ revue_prevue: "2026-01-01" }, "2026-12-23") === true);
  verifie("revue le jour même : pas périmée", revuePerimee({ revue_prevue: "2026-12-23" }, "2026-12-23") === false);
  verifie("revue à venir : pas périmée", revuePerimee({ revue_prevue: "2027-03-23" }, "2026-12-23") === false);

  // 6. la phrase d'un outil absent ---------------------------------------------------------------------------------------
  const jq = lu.referentiel.outils.find((o) => o.nom === "jq"), osv = lu.referentiel.outils.find((o) => o.nom === "osv-scanner"), sem = lu.referentiel.outils.find((o) => o.nom === "semgrep");
  const pJq = phraseOutilAbsent(jq);
  verifie("phrase : nom, forge et conséquence", pJq.includes("jq") && pJq.includes("digit-ai-forge-agents") && pJq.includes(jq.consequence));
  verifie("phrase : dit que le verdict du poste ne change pas", pJq.includes("n'affecte pas le verdict du poste"));
  verifie("phrase : une attente à envelopper se dit « pas encore appelé »", phraseOutilAbsent(osv).includes("pas encore appelé") && !pJq.includes("pas encore appelé"));
  verifie("phrase : le repli et l'installation de la forge s'y lisent", phraseOutilAbsent(sem).includes("repli prévu") && phraseOutilAbsent(sem).includes("installation : pip install --user semgrep"));
  verifie("phrase : une seule ligne", !/[\r\n]/.test(pJq) && !/[\r\n]/.test(phraseOutilAbsent(sem)));

  // le relevé complet sur un chemin fabriqué : un outil présent, quatre absents
  const releve = releverOutils(lu.referentiel, { chemin: "/a", plateforme: "linux", existe: (f) => f === "/a/jq" });
  verifie("relevé : jq présent, les 4 autres absents", releve.presents.map((o) => o.nom).join() === "jq" && releve.absents.map((o) => o.nom).join() === "semgrep,zap,osv-scanner,conftest", `${releve.presents.map((o) => o.nom)} / ${releve.absents.map((o) => o.nom)}`);
  const releveZap = releverOutils(lu.referentiel, { chemin: "/a", plateforme: "linux", existe: (f) => f === "/a/zap-api-scan.py" });
  verifie("relevé : l'un des exécutables de zap suffit", releveZap.presents.map((o) => o.nom).join() === "zap");

  // 7. la relecture des sources -----------------------------------------------------------------------------------------
  const parc = join(base, "parc"), forge = join(parc, "forge-factice");
  mkdirSync(forge, { recursive: true });
  writeFileSync(join(forge, "gate.sh"), "# en-tête\n# Dépendances : bash + OUTIL-FACTICE\nreste\n");
  const mini = (ligne, contient, depot = "forge-factice") => ({ outils: [{ nom: "x", forges: [{ nom: depot, fondements: [{ fichier: "gate.sh", ligne, contient }] }] }] });
  const vert = verifierSources(mini(2, "outil-factice"), parc);
  verifie("sources vertes : la ligne citée contient le mot (casse sans effet)", vert.verifies === 1 && vert.ecarts.length === 0);
  const rougeSrc = verifierSources(mini(3, "outil-factice"), parc);
  verifie("sources rouges : une ligne qui a bougé est un écart nommé", rougeSrc.ecarts.length === 1 && /gate\.sh:3 ne contient plus/.test(rougeSrc.ecarts[0]));
  verifie("sources rouges : une ligne hors du fichier est un écart", verifierSources(mini(99, "x"), parc).ecarts.length === 1);
  verifie("sources non jugées : un dépôt absent se dit, ne fait pas d'écart", (() => { const r = verifierSources(mini(2, "x", "forge-absente"), parc); return r.ecarts.length === 0 && r.nonJuges.length === 1; })());

  // 8. la voie conteneur (D-331 (b) du 28/12/2026) -----------------------------------------------------------------------
  // Le référentiel du dépôt déclare l'image des 3 outils que le contrôle d'application du poste refuse.
  const imagesDeclarees = lu.referentiel.outils.filter((o) => o.conteneur).map((o) => `${o.nom}=${o.conteneur.image}`);
  verifie("le référentiel déclare la voie conteneur de semgrep, de zap et de conftest, et d'eux seuls",
    lu.referentiel.outils.filter((o) => o.conteneur).map((o) => o.nom).join() === "semgrep,zap,conftest", imagesDeclarees.join(" | "));
  verifie("l'image de zap est épinglée par son empreinte, celle de semgrep par sa version",
    /@sha256:[0-9a-f]{64}$/.test(lu.referentiel.outils.find((o) => o.nom === "zap").conteneur.image) && /:\d+\.\d+\.\d+$/.test(sem.conteneur.image));
  for (const [mutation, motif] of [
    [(r) => { r.outils.find((o) => o.nom === "semgrep").conteneur = "semgrep/semgrep"; }, "conteneur"],
    [(r) => { r.outils.find((o) => o.nom === "semgrep").conteneur = { image: "" }; }, "conteneur"],
    [(r) => { r.outils.find((o) => o.nom === "semgrep").conteneur = { image: "a b" }; }, "conteneur"],
  ]) {
    const r = bon(); mutation(r);
    const d = defautsReferentiel(r);
    verifie(`référentiel rouge, « ${motif} » mal formé : un défaut qui le nomme`, d.some((x) => x.includes(motif)), d.join(" | ") || "aucun défaut rendu");
    defautsNommes += 1;
  }

  // la lecture de la sortie de `docker image inspect`, sur des sorties relevées le 28/12/2026 (Docker 29.4.2)
  const IMG = ["semgrep/semgrep:1.140.0", "image-absente:0.0.1", "openpolicyagent/conftest"];
  const tout = lireSortieDocker({ status: 0, stdout: "sha256:aaa\nsha256:bbb\nsha256:ccc\n", stderr: "" }, IMG);
  verifie("docker, exit 0 : les 3 images sont présentes", IMG.every((i) => tout.get(i) === "presente"));
  const une = lireSortieDocker({ status: 1, stdout: "sha256:aaa\nsha256:ccc\n", stderr: "Error response from daemon: No such image: image-absente:0.0.1\n" }, IMG);
  verifie("docker, une image absente : elle seule est dite absente", une.get(IMG[1]) === "image_absente" && une.get(IMG[0]) === "presente" && une.get(IMG[2]) === "presente", JSON.stringify([...une]));
  const sansEtiquette = lireSortieDocker({ status: 1, stdout: "sha256:aaa\n", stderr: "Error response from daemon: No such image: openpolicyagent/conftest:latest\nError response from daemon: No such image: depot.local:5000/outil:latest\n" }, ["semgrep/semgrep:1.140.0", "openpolicyagent/conftest", "depot.local:5000/outil"]);
  verifie("docker, image sans étiquette absente : Docker la nomme avec « :latest », elle est dite absente",
    sansEtiquette.get("openpolicyagent/conftest") === "image_absente" && sansEtiquette.get("depot.local:5000/outil") === "image_absente" && sansEtiquette.get("semgrep/semgrep:1.140.0") === "presente", JSON.stringify([...sansEtiquette]));
  const arrete = lireSortieDocker({ status: 1, stdout: "", stderr: 'error during connect: Get "http://%2F%2F.%2Fpipe%2FdockerDesktopLinuxEngine/v1.51/images/x/json": open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.\n' }, IMG);
  verifie("docker, moteur arrêté sous Windows : aucune image n'est dite absente", IMG.every((i) => arrete.get(i) === "moteur_arrete"), JSON.stringify([...arrete]));
  const arretePosix = lireSortieDocker({ status: 1, stdout: "", stderr: "Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?\n" }, IMG);
  verifie("docker, moteur arrêté sous Linux : même lecture", IMG.every((i) => arretePosix.get(i) === "moteur_arrete"));
  const sansDocker = lireSortieDocker({ error: Object.assign(new Error("spawnSync docker ENOENT"), { code: "ENOENT" }), status: null, stdout: "", stderr: "" }, IMG);
  verifie("docker absent du chemin : « docker_absent »", IMG.every((i) => sansDocker.get(i) === "docker_absent"));
  const muet = lireSortieDocker({ error: Object.assign(new Error("spawnSync docker ETIMEDOUT"), { code: "ETIMEDOUT" }), status: null, stdout: "", stderr: "" }, IMG);
  verifie("docker qui ne répond pas dans le délai : « non_lue », jamais « absente »", IMG.every((i) => muet.get(i) === "non_lue"));
  const inconnu = lireSortieDocker({ status: 1, stdout: "", stderr: "panne que ce relevé ne connaît pas\n" }, IMG);
  verifie("docker, échec non reconnu : « non_lue », jamais « absente »", IMG.every((i) => inconnu.get(i) === "non_lue"));
  // la sonde : UN appel pour toutes les images, les arguments de `docker image inspect`
  const appels = [];
  const sonde = sonderImagesDocker(IMG, { lancer: (cmd, args) => { appels.push([cmd, ...args]); return { status: 1, stdout: "sha256:aaa\nsha256:ccc\n", stderr: "Error response from daemon: No such image: image-absente:0.0.1\n" }; } });
  verifie("sonde : un seul appel à docker pour les 3 images", appels.length === 1 && appels[0][0] === "docker" && appels[0].slice(1, 3).join(" ") === "image inspect" && IMG.every((i) => appels[0].includes(i)), JSON.stringify(appels));
  verifie("sonde : rend l'état de chaque image", sonde.get(IMG[1]) === "image_absente" && sonde.get(IMG[0]) === "presente");
  verifie("sonde : aucune image à lire, aucun appel", (() => { const a = []; sonderImagesDocker([], { lancer: (...x) => { a.push(x); return { status: 0, stdout: "", stderr: "" }; } }); return a.length === 0; })());

  // le relevé : un outil absent du chemin dont l'image est sur le poste est servi par conteneur
  const imgSem = sem.conteneur.image, imgZap = lu.referentiel.outils.find((o) => o.nom === "zap").conteneur.image, imgConf = lu.referentiel.outils.find((o) => o.nom === "conftest").conteneur.image;
  const cheminJq = { chemin: "/a", plateforme: "linux", existe: (f) => f === "/a/jq" || f === "/a/osv-scanner" };
  const vues = [];
  const sondeDe = (etats) => (images) => { vues.push(images.slice()); return new Map(images.map((i) => [i, etats[i] || "image_absente"])); };
  const rTout = releverOutils(lu.referentiel, { ...cheminJq, sondeConteneurs: sondeDe({ [imgSem]: "presente", [imgZap]: "presente", [imgConf]: "presente" }) });
  verifie("relevé, 3 images présentes : semgrep, zap et conftest sont servis par conteneur, plus aucun absent",
    rTout.presents.map((o) => o.nom).join() === "jq,osv-scanner" && rTout.parConteneur.map((o) => o.nom).join() === "semgrep,zap,conftest" && rTout.absents.length === 0,
    `${rTout.presents.map((o) => o.nom)} / ${rTout.parConteneur.map((o) => o.nom)} / ${rTout.absents.map((o) => o.nom)}`);
  verifie("relevé : la sonde ne reçoit que les images des outils absents du chemin, en un appel", vues.length === 1 && vues[0].join() === [imgSem, imgZap, imgConf].join(), JSON.stringify(vues));
  vues.length = 0;
  const rSemAuChemin = releverOutils(lu.referentiel, { chemin: "/a", plateforme: "linux", existe: (f) => f === "/a/semgrep", sondeConteneurs: sondeDe({ [imgZap]: "presente" }) });
  verifie("relevé : un outil présent au chemin n'interroge pas son image", rSemAuChemin.presents.map((o) => o.nom).join() === "semgrep" && !vues[0].includes(imgSem) && rSemAuChemin.parConteneur.map((o) => o.nom).join() === "zap");
  const rArrete = releverOutils(lu.referentiel, { ...cheminJq, sondeConteneurs: sondeDe({ [imgSem]: "moteur_arrete", [imgZap]: "moteur_arrete", [imgConf]: "moteur_arrete" }) });
  verifie("relevé, moteur arrêté : les 3 outils restent absents, et le disent", rArrete.parConteneur.length === 0 && rArrete.absents.map((o) => `${o.nom}:${o.voie_conteneur}`).join() === "semgrep:moteur_arrete,zap:moteur_arrete,conftest:moteur_arrete");
  const pArrete = phraseOutilAbsent(rArrete.absents[0]);
  verifie("phrase, moteur arrêté : elle dit que le moteur Docker est arrêté, et pas que l'image manque", /moteur Docker est arrêté/.test(pArrete) && !/image absente/.test(pArrete) && !/[\r\n]/.test(pArrete), pArrete);
  const rAbsente = releverOutils(lu.referentiel, { ...cheminJq, sondeConteneurs: sondeDe({ [imgZap]: "presente", [imgConf]: "presente" }) });
  verifie("relevé, une image absente : cet outil seul reste absent", rAbsente.absents.map((o) => `${o.nom}:${o.voie_conteneur}`).join() === "semgrep:image_absente" && rAbsente.parConteneur.map((o) => o.nom).join() === "zap,conftest");
  verifie("phrase, image absente : elle nomme l'image à tirer", phraseOutilAbsent(rAbsente.absents[0]).includes(`image absente du poste : ${imgSem}`));
  const rSansSonde = releverOutils(lu.referentiel, cheminJq);
  verifie("relevé sans sonde : aucun outil n'est dit servi par conteneur, les 3 restent absents sans état de voie",
    rSansSonde.parConteneur.length === 0 && rSansSonde.absents.map((o) => o.nom).join() === "semgrep,zap,conftest" && rSansSonde.absents.every((o) => o.voie_conteneur === undefined));
  verifie("phrase d'un outil servi par conteneur : nom, image, et le moteur qui doit tourner", (() => { const p = phraseOutilParConteneur(rTout.parConteneur[0]); return p.includes("semgrep") && p.includes(imgSem) && /moteur Docker/.test(p) && !/[\r\n]/.test(p); })());
} catch (err) {
  echecs.push(`harnais : ${String(err).slice(0, 400)}`);
} finally {
  try { rmSync(base, { recursive: true, force: true }); } catch { /* verrou résiduel toléré */ }
}

for (const n of nonJuge) console.log(`  NON JUGÉ — ${n}`);
if (echecs.length) { console.error("lib-outils-attendus : FAIL\n  - " + echecs.join("\n  - ")); process.exit(1); }
console.log(`lib-outils-attendus : ${joues}/${joues}${nonJuge.length ? ` (+${nonJuge.length} non jugé(s), déclaré(s) plus haut)` : ""} — noms candidats (PATHEXT), recherche au chemin à double sens, lecture réelle d'un dossier, référentiel (vert, ${defautsNommes} défauts nommés, absent, illisible, invalide), revue prévue, phrase d'un outil absent, relecture des sources, voie conteneur (moteur arrêté, image absente, image présente)`);
