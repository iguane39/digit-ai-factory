#!/usr/bin/env node
/**
 * retirer-arbres-campagne.test.mjs — le retrait des arbres de campagne, dans les deux sens (D-281 (a), TF-3174, 14/12/2026).
 *
 * Un parc de fixture sous le dossier temporaire : un dépôt distant nu, son clone principal, et des arbres liés `_wt-*` dans
 * chaque état que l'outil doit distinguer. Seul l'arbre propre, publié, inactif et sans occupante vivante se retire ; chacun
 * des autres reste et dit pourquoi. Le relevé sans --retirer ne touche rien. Aucun dépôt réel n'est lu.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { executer, defaireRestes } from "./retirer-arbres-campagne.mjs";
import { poserOccupation } from "../oracles/hook-flotte.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => {
  try { fn(); console.log(`  [PASS] ${nom}`); pass++; }
  catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; }
};
const att = (c, m) => { if (!c) throw new Error(m); };
const T = mkdtempSync(join(tmpdir(), "arbres-campagne-"));
const git = (dossier, ...a) => {
  const r = spawnSync("git", ["-c", "user.name=essai", "-c", "user.email=essai@example.invalid", "-c", "init.defaultBranch=main", "-C", dossier, ...a], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${a.join(" ")} : ${r.stderr}`);
  return r.stdout.trim();
};

const parc = join(T, "parc");
mkdirSync(parc);
const distant = join(T, "distant.git");
mkdirSync(distant);
git(distant, "init", "--bare");
const principal = join(parc, "depot");
mkdirSync(principal);
git(principal, "init");
writeFileSync(join(principal, "a.txt"), "a\n");
git(principal, "add", "a.txt");
git(principal, "commit", "-m", "premier");
git(principal, "remote", "add", "origin", distant);
git(principal, "push", "-u", "origin", "main");
git(principal, "fetch", "origin");

const arbre = (nom, ...extra) => { const c = join(parc, nom); git(principal, "worktree", "add", "-b", `br-${nom}`, c, ...extra); return c; };
const propre = arbre("_wt-propre");
const sale = arbre("_wt-sale");
writeFileSync(join(sale, "neuf.txt"), "x\n");
const local = arbre("_wt-local");
writeFileSync(join(local, "b.txt"), "b\n");
git(local, "add", "b.txt");
git(local, "commit", "-m", "non publié");
const occupe = arbre("_wt-occupe");
poserOccupation(occupe, { session: "session-autre-vivante", run: "essai" });
const miens = arbre("_wt-mien");
poserOccupation(miens, { session: "session-courante", run: "essai" });
const clone = join(parc, "_wt-clone");
spawnSync("git", ["clone", "-q", distant, clone], { encoding: "utf8" });
mkdirSync(join(parc, "autre-dossier"));

const env = { ...process.env, CLAUDE_CODE_SESSION_ID: "session-courante", USERPROFILE: T, HOME: T, CLAUDE_CONFIG_DIR: "" };
const plusTard = Date.now() + 3 * 3600000; // 3 h plus tard : les arbres sont inactifs, le marqueur de 3 h est mort
const lancer = (args, maintenant = Date.now()) => executer(["--racine", parc, "--sans-fetch", "--json", ...args], env, maintenant);
const detail = (r) => Object.fromEntries(JSON.parse(r.sortie).detail.map((d) => [d.nom, d]));

check("relevé sans --retirer : rien n'est touché, un arbre propre et inactif est retirable", () => {
  const r = lancer([], plusTard);
  att(r.code === 0, `exit ${r.code}`);
  const d = detail(r);
  att(d["_wt-propre"].retirable, `propre : ${d["_wt-propre"].motif}`);
  att(existsSync(propre), "le relevé a retiré un arbre");
  att(!("autre-dossier" in d), "un dossier hors motif _wt-* a été relevé");
});

check("un fichier non suivi garde l'arbre, motif dit", () => {
  const d = detail(lancer([], plusTard));
  att(!d["_wt-sale"].retirable && /non suivi/.test(d["_wt-sale"].motif), d["_wt-sale"].motif);
});

check("un commit non publié garde l'arbre, compte dit", () => {
  const d = detail(lancer([], plusTard));
  att(!d["_wt-local"].retirable && /1 commit\(s\) non contenus dans origin\/main/.test(d["_wt-local"].motif), d["_wt-local"].motif);
});

check("un clone complet n'est pas un arbre lié : gardé", () => {
  const d = detail(lancer([], plusTard));
  att(!d["_wt-clone"].retirable && /clone complet/.test(d["_wt-clone"].motif), d["_wt-clone"].motif);
});

check("un arbre actif depuis moins de --age-min est gardé ; --age-min 0 le libère", () => {
  const d = detail(lancer([]));
  att(!d["_wt-propre"].retirable && /actif il y a/.test(d["_wt-propre"].motif), d["_wt-propre"].motif);
  const d0 = detail(lancer(["--age-min", "0"]));
  att(d0["_wt-propre"].retirable, d0["_wt-propre"].motif);
});

check("une autre session vivante qui occupe l'arbre le garde ; le marqueur de la session courante ne bloque pas", () => {
  const d = detail(lancer(["--age-min", "0"]));
  att(!d["_wt-occupe"].retirable && /session-autre-vivante/.test(d["_wt-occupe"].motif), d["_wt-occupe"].motif);
  att(d["_wt-mien"].retirable, `mien : ${d["_wt-mien"].motif}`);
});

check("une occupante morte (marqueur de plus de 15 min, sans transcription) ne bloque plus", () => {
  const d = detail(lancer([], plusTard));
  att(d["_wt-occupe"].retirable, d["_wt-occupe"].motif);
});

check("--arbre borne le retrait : seul l'arbre nommé part", () => {
  const r = lancer(["--retirer", "--arbre", miens], plusTard);
  att(r.code === 0, `exit ${r.code} ${r.sortie}`);
  att(!existsSync(miens), "l'arbre nommé n'a pas été retiré");
  att(existsSync(propre) && existsSync(occupe), "un arbre non nommé a été retiré");
});

check("--retirer retire les arbres retirables et garde les autres ; le dépôt garde ses commits", () => {
  const r = lancer(["--retirer"], plusTard);
  att(r.code === 0, `exit ${r.code} ${r.sortie}`);
  const s = JSON.parse(r.sortie);
  att(s.retires === 2, `retirés : ${s.retires}`);
  att(!existsSync(propre) && !existsSync(occupe), "un arbre retirable subsiste");
  att(existsSync(sale) && existsSync(local) && existsSync(clone), "un arbre à garder a été retiré");
  att(!git(principal, "worktree", "list").includes("_wt-propre"), "git worktree list nomme encore l'arbre retiré");
  att(git(principal, "branch", "--list", "br-_wt-local") !== "", "la branche d'un arbre gardé a disparu");
});

check("sortie texte : chaque arbre gardé est nommé avec son motif", () => {
  const r = executer(["--racine", parc, "--sans-fetch"], env, plusTard);
  att(/\[gardé\]\s+_wt-sale — .*non suivi/.test(r.sortie) && /\[gardé\]\s+_wt-local/.test(r.sortie), r.sortie);
});

check("un reste fait de liens seuls se défait sans toucher à la cible ; un vrai fichier arrête le retrait", () => {
  const cible = join(T, "cible-liee");
  mkdirSync(cible);
  writeFileSync(join(cible, "garde.txt"), "g\n");
  const reste = join(T, "reste-liens");
  mkdirSync(reste);
  symlinkSync(cible, join(reste, "node_modules"), "junction");
  const r = defaireRestes(reste);
  att(r.ok && r.liens === 1, JSON.stringify(r));
  att(!existsSync(reste), "le dossier de liens subsiste");
  att(existsSync(join(cible, "garde.txt")), "la cible du lien a été touchée");
  const plein = join(T, "reste-plein");
  mkdirSync(plein);
  writeFileSync(join(plein, "vrai.txt"), "v\n");
  const r2 = defaireRestes(plein);
  att(!r2.ok && existsSync(join(plein, "vrai.txt")), JSON.stringify(r2));
});

// D-286 (a) du 14/12/2026 : branche intégrée par rebase, arbre vidé sous le dossier temporaire, arbres relevés par --depot.
const rebase = arbre("_wt-rebase");
writeFileSync(join(rebase, "c.txt"), "c\n");
git(rebase, "add", "c.txt");
git(rebase, "commit", "-m", "intégré par rebase");
git(principal, "cherry-pick", git(rebase, "rev-parse", "HEAD"));
git(principal, "commit", "--amend", "-m", "intégré par rebase (réécrit)", "--date", "2026-12-01T10:00:00");
git(principal, "push", "origin", "main");
git(principal, "fetch", "origin");
const faux = join(T, "faux-temp");
mkdirSync(faux);
const videTemp = join(faux, "wt-vide");
git(principal, "worktree", "add", "-b", "br-vide-temp", videTemp);
rmSync(join(videTemp, "a.txt"));
rmSync(join(videTemp, "c.txt"));
const videParc = arbre("_wt-vide-parc");
rmSync(join(videParc, "a.txt"));
const lancerD286 = (args) => executer(["--racine", parc, "--sans-fetch", "--json", "--temporaire", faux, "--age-min", "0", ...args], env);

check("D-286 : une branche dont chaque commit a un équivalent publié (rebase) est retirable", () => {
  const d = detail(lancerD286([]));
  att(d["_wt-rebase"].retirable && /intégrés par rebase/.test(d["_wt-rebase"].motif), d["_wt-rebase"].motif);
});

check("D-286 : un commit sans équivalent publié garde l'arbre et se compte", () => {
  const d = detail(lancerD286([]));
  att(!d["_wt-local"].retirable && /dont 1 sans équivalent publié/.test(d["_wt-local"].motif), d["_wt-local"].motif);
});

check("D-286 : un arbre vidé hors du dossier temporaire reste gardé", () => {
  const d = detail(lancerD286([]));
  att(!d["_wt-vide-parc"].retirable && /modifié/.test(d["_wt-vide-parc"].motif), d["_wt-vide-parc"].motif);
});

check("D-286 : --depot relève les arbres enregistrés hors racine ; l'arbre vidé sous le dossier temporaire se retire de force", () => {
  const r0 = lancerD286(["--depot", principal, "--arbre", videTemp]);
  att(JSON.parse(r0.sortie).detail.filter((x) => x.nom === "wt-vide").length === 1, "un arbre nommé deux fois (--depot et --arbre) doit être jugé une fois");
  const d = detail(r0);
  att(d["wt-vide"] && d["wt-vide"].retirable && d["wt-vide"].force && /vidé par le nettoyage/.test(d["wt-vide"].motif), JSON.stringify(d["wt-vide"]));
  const r = lancerD286(["--retirer", "--arbre", videTemp]);
  if (r.code !== 0) console.error(JSON.stringify(JSON.parse(r.sortie).detail.filter((x) => x.erreur)));
  att(r.code === 0 && !existsSync(videTemp), `retrait forcé : ${r.sortie.slice(0, 300)}`);
  att(existsSync(videParc) && existsSync(local), "un arbre à garder a été retiré");
  att(git(principal, "branch", "--list", "br-vide-temp") !== "", "la branche de l'arbre vidé a disparu");
});

// 24/12/2026 : `--depot . --arbre <4 arbres> --age-min 0 --retirer` a retiré 8 arbres, dont 4 qu'une autre session venait de créer pour ses agents.
// --depot ajoutait tous les arbres enregistrés, et la borne de --arbre, tenue sans --depot (cas plus haut), ne tenait plus.
check("--arbre borne le retrait même avec --depot : l'arbre non nommé que --depot relève reste en place, et la sortie le dit", () => {
  const nomme = arbre("_wt-nomme");
  const voisin = arbre("_wt-voisin");
  const r = lancerD286(["--retirer", "--depot", principal, "--arbre", nomme]);
  att(r.code === 0, `exit ${r.code} ${r.sortie.slice(0, 300)}`);
  att(!existsSync(nomme), "l'arbre nommé n'a pas été retiré");
  att(existsSync(voisin) && existsSync(rebase), "un arbre non nommé, relevé par --depot, a été retiré");
  const s = JSON.parse(r.sortie);
  const d = Object.fromEntries(s.detail.map((x) => [x.nom, x]));
  att(d["_wt-voisin"].retirable && d["_wt-voisin"].hors_borne === true && !d["_wt-voisin"].retire, JSON.stringify(d["_wt-voisin"]));
  att(s.retires === 1 && s.hors_borne === 2, `retirés ${s.retires}, hors borne ${s.hors_borne}`);
  const texte = executer(["--racine", parc, "--sans-fetch", "--temporaire", faux, "--age-min", "0", "--depot", principal, "--arbre", sale], env).sortie;
  att(/\[hors borne\] _wt-voisin — .*non nommé par --arbre/.test(texte) && /--arbre borne le retrait/.test(texte), texte);
  const tout = lancerD286(["--retirer", "--depot", principal]);
  att(tout.code === 0 && !existsSync(voisin) && !existsSync(rebase), `sans --arbre, --depot retire encore ses arbres retirables : ${tout.sortie.slice(0, 300)}`);
});

check("usage invalide : exit 2", () => {
  att(executer(["--inconnue"], env).code === 2, "option inconnue acceptée");
  att(executer(["--racine", join(T, "absente")], env).code === 2, "racine absente acceptée");
  att(executer(["--age-min", "x"], env).code === 2, "--age-min non numérique accepté");
});

rmSync(T, { recursive: true, force: true });
console.log(`retirer-arbres-campagne.test : ${pass} PASS, ${fail} FAIL — couverture à double sens : arbres retirés, arbres gardés avec leur motif`);
process.exit(fail ? 1 : 0);
