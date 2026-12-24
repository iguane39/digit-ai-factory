#!/usr/bin/env node
/**
 * lib-confidentiel.test.mjs — TF-3429 (24/12/2026) : L'EXTENSION DE LA TABLE DES PRODUITS S'ENREGISTRE ET S'ENVOIE AU CANAL.
 *
 * LE FAIT PAYÉ : le 24/12/2026, la table des produits du canal portait 14 entrées, 7 rattachements et 7 pseudonymes
 * inscrits sur un poste depuis le 26/11, ni enregistrés ni envoyés. Pendant 4 semaines, l'autre poste a pu donner les
 * mêmes numéros à d'autres produits. La règle « toute extension se commet et se pousse dans la foulée » n'était qu'en prose.
 *
 * Double sens, sur des canaux jetables (un dépôt git et son distant nu sous le répertoire temporaire), noms INVENTÉS :
 *   VERT  : une table inchangée ne produit ni enregistrement ni envoi ;
 *   ROUGE : une table étendue restait modifiée et non envoyée → elle est enregistrée, envoyée, et le distant la porte ;
 *   VERT  : la table des clients, modifiée à la main, n'est pas emportée par cet enregistrement ;
 *   ROUGE : un distant injoignable → « non envoyé », dit avec son motif ; l'enregistrement part à l'appel suivant ;
 *   VERT  : des tables désignées par l'environnement, un dossier sans dépôt git, un banc hors du répertoire temporaire
 *           ne publient jamais rien ;
 *   CÂBLAGE : `todo/ingerer-lot.mjs` publie à la fin d'une ingestion, et ne publie rien sur des tables désignées.
 *
 * Joué par `oracles\self-tests.mjs` (I2). Exit : 0 = tous les sens tenus · 1 = au moins un sens perdu.
 */
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { publierTables, publicationInterdite, messagePublication } from "./lib-confidentiel.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const INGESTION = join(ICI, "..", "todo", "ingerer-lot.mjs");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const att = (ok, msg) => { if (!ok) throw new Error(msg); };

// Aucune variable de table héritée du poste : ce banc désigne ses canaux par leur racine, jamais par voisinage.
for (const k of ["FORGE_NOMS_INTERDITS", "FORGE_PRODUITS_PSEUDO", "FORGE_CONFIDENTIEL", "FORGE_ROOT", "FORGE_REGISTRE_JETABLE"]) delete process.env[k];

const T = mkdtempSync(join(tmpdir(), "canal-publie-"));
const git = (depot, ...a) => spawnSync("git", ["-C", depot, ...a], { encoding: "utf8" });
const CLIENTS = { noms: ["Fictilabs"], identifiants: [], sigles: [], pseudonymes: { Fictilabs: "Client-Z" } };
const REL_PRODUITS = "tables/produits-pseudonymes.json", REL_CLIENTS = "tables/noms-interdits.json";

/** Un parc jetable : un canal (dépôt git, 2 tables enregistrées) et son distant nu, déjà à jour l'un de l'autre. */
const parc = ({ distant = true, depot = true } = {}) => {
  const r = mkdtempSync(join(T, "parc-"));
  const canal = join(r, "_confidentiel"), nu = join(r, "distant.git");
  mkdirSync(join(canal, "tables"), { recursive: true });
  writeFileSync(join(canal, REL_PRODUITS), JSON.stringify({ produits: { "alpha-un": "Produit-01" } }, null, 1), "utf8");
  writeFileSync(join(canal, REL_CLIENTS), JSON.stringify(CLIENTS, null, 1), "utf8");
  if (depot) {
    git(canal, "init", "-q", "-b", "main");
    for (const [k, v] of [["user.email", "banc@exemple.invalid"], ["user.name", "banc"], ["commit.gpgsign", "false"], ["core.autocrlf", "false"]]) git(canal, "config", k, v);
    git(canal, "add", "-A"); git(canal, "commit", "-q", "-m", "tables de départ");
    if (distant) {
      spawnSync("git", ["init", "-q", "--bare", "-b", "main", nu], { encoding: "utf8" });
      git(canal, "remote", "add", "origin", nu);
      const p = git(canal, "push", "-q", "-u", "origin", "main");
      if (p.status !== 0) throw new Error("le canal jetable n'a pas pu être monté : " + String(p.stderr).trim());
    }
  }
  return { r, canal, nu };
};
const etendre = (p, cle = "gamma-trois", pseudo = "Produit-02") => {
  const t = JSON.parse(readFileSync(join(p.canal, REL_PRODUITS), "utf8"));
  t.produits[cle] = pseudo;
  writeFileSync(join(p.canal, REL_PRODUITS), JSON.stringify(t, null, 1), "utf8");
};
const tete = (depot) => git(depot, "rev-parse", "HEAD").stdout.trim();
const teteDistante = (p) => spawnSync("git", ["--git-dir", p.nu, "rev-parse", "refs/heads/main"], { encoding: "utf8" }).stdout.trim();
const nbEnregistrements = (depot) => Number(git(depot, "rev-list", "--count", "HEAD").stdout.trim());
const etatDe = (depot, rel) => git(depot, "status", "--porcelain", "--", rel).stdout.trim();

try {
  check("VERT — une table inchangée ne produit ni enregistrement ni envoi", () => {
    const p = parc();
    const r = publierTables({ racine: p.r });
    att(r.etat === "a_jour", `état attendu « a_jour », reçu ${JSON.stringify(r)}`);
    att(nbEnregistrements(p.canal) === 1, "un enregistrement a été créé pour une table inchangée");
    att(messagePublication(r) === null, "une table à jour est dite à l'écran : " + messagePublication(r));
  });

  check("ROUGE — une table étendue est enregistrée, envoyée, et le distant la porte ; le message ne cite aucune clé", () => {
    const p = parc();
    etendre(p);
    att(etatDe(p.canal, REL_PRODUITS) !== "", "la table étendue n'est pas vue modifiée : le cas ne prouve rien");
    const r = publierTables({ racine: p.r, motif: "l'ingestion d'un lot" });
    att(r.etat === "envoye" && r.enregistre === true && r.entrees === 1, `état attendu « envoye », 1 entrée : ${JSON.stringify(r)}`);
    att(etatDe(p.canal, REL_PRODUITS) === "", "la table reste modifiée après la publication");
    att(nbEnregistrements(p.canal) === 2, `2 enregistrements attendus, ${nbEnregistrements(p.canal)}`);
    att(teteDistante(p) === tete(p.canal), "le distant ne porte pas l'enregistrement de la table");
    const message = git(p.canal, "log", "-1", "--format=%B").stdout;
    att(!/gamma-trois|alpha-un/.test(message), "le message d'enregistrement cite une clé de la table : " + message.trim());
    att(/TF-3429/.test(message) && /1 entrée/.test(message), "le message d'enregistrement ne dit ni son origine ni son compte : " + message.trim());
    const dit = messagePublication(r);
    att(dit && /envoyée/.test(dit) && !/gamma-trois/.test(dit), "le message à l'écran ne dit pas l'envoi, ou cite une clé : " + dit);
  });

  check("VERT — la table des clients, modifiée à la main, n'est pas emportée par l'enregistrement", () => {
    const p = parc();
    etendre(p);
    writeFileSync(join(p.canal, REL_CLIENTS), JSON.stringify({ ...CLIENTS, noms: ["Fictilabs", "Zorglub"] }, null, 1), "utf8");
    const r = publierTables({ racine: p.r });
    att(r.etat === "envoye", `état attendu « envoye » : ${JSON.stringify(r)}`);
    att(etatDe(p.canal, REL_CLIENTS) !== "", "la table des clients a été enregistrée avec celle des produits");
    const fichiers = git(p.canal, "show", "--name-only", "--format=", "HEAD").stdout.trim().split(/\r?\n/).filter(Boolean);
    att(fichiers.length === 1 && fichiers[0] === REL_PRODUITS, `l'enregistrement porte ${JSON.stringify(fichiers)} au lieu de la seule table des produits`);
  });

  check("ROUGE — un distant injoignable : « non envoyé », dit avec son motif ; l'enregistrement part à l'appel suivant", () => {
    const p = parc();
    git(p.canal, "remote", "set-url", "origin", join(p.r, "distant-absent.git"));
    etendre(p);
    const r = publierTables({ racine: p.r });
    att(r.etat === "non_envoye" && r.enregistre === true && typeof r.motif === "string" && r.motif.length > 3, `état attendu « non_envoye », enregistré, motivé : ${JSON.stringify(r)}`);
    att(teteDistante(p) !== tete(p.canal), "le distant porte l'enregistrement alors que l'envoi a échoué");
    const dit = messagePublication(r);
    att(dit && /^\[CANAL NON ENVOYÉ\]/.test(dit) && !/gamma-trois/.test(dit), "le message à l'écran ne dit pas l'échec, ou cite une clé : " + dit);
    git(p.canal, "remote", "set-url", "origin", p.nu);
    const r2 = publierTables({ racine: p.r });
    att(r2.etat === "envoye" && r2.enregistre === false, `le second appel devait envoyer l'enregistrement en attente : ${JSON.stringify(r2)}`);
    att(teteDistante(p) === tete(p.canal), "l'enregistrement en attente n'est pas parti au second appel");
  });

  check("VERT — des tables désignées par l'environnement ne publient rien, même sur un canal modifié", () => {
    const p = parc();
    etendre(p);
    const jetable = join(p.r, "produits-designes.json");
    writeFileSync(jetable, JSON.stringify({ produits: {} }), "utf8");
    process.env.FORGE_PRODUITS_PSEUDO = jetable;
    let r;
    try { r = publierTables({ racine: p.r }); } finally { delete process.env.FORGE_PRODUITS_PSEUDO; }
    att(r.etat === "hors_canal", `état attendu « hors_canal » : ${JSON.stringify(r)}`);
    att(nbEnregistrements(p.canal) === 1 && etatDe(p.canal, REL_PRODUITS) !== "", "le canal a été touché alors que les tables étaient désignées par l'environnement");
    att(messagePublication(r) === null, "un état hors canal est dit à l'écran");
  });

  check("VERT — un dossier de canal qui n'est pas un dépôt git : rien n'est tenté, et c'est dit", () => {
    const p = parc({ depot: false });
    const r = publierTables({ racine: p.r });
    att(r.etat === "sans_depot", `état attendu « sans_depot » : ${JSON.stringify(r)}`);
    att(/^\[CANAL NON ENVOYÉ\]/.test(String(messagePublication(r))), "l'absence de dépôt n'est pas dite : " + messagePublication(r));
  });

  check("GARDE — un banc ou un essai sur registre jetable ne publie qu'un canal du répertoire temporaire", () => {
    const hors = "C:/un/chemin/hors/du/repertoire/temporaire/_confidentiel";
    const p = parc();
    att(publicationInterdite(hors) === true, "ce banc pourrait publier un canal hors du répertoire temporaire");
    att(publicationInterdite(p.canal) === false, "la garde bloque le canal JETABLE d'un banc correct");
    // Hors banc : un enfant dont le point d'entrée n'est pas un banc, lancé avec ou sans marqueur.
    const enfant = join(p.r, "enfant.mjs");
    writeFileSync(enfant, `import { publicationInterdite } from ${JSON.stringify(pathToFileURL(join(ICI, "lib-confidentiel.mjs")).href)};\n`
      + "process.stdout.write(String(publicationInterdite(process.argv[2])));\n", "utf8");
    const jouer = (extra) => {
      const env = { ...process.env, ...extra };
      for (const k of ["FORGE_CONTEXTE_BANC", "FORGE_REGISTRE_JETABLE"]) if (!(k in extra)) delete env[k];
      return spawnSync(process.execPath, [enfant, hors], { encoding: "utf8", env }).stdout;
    };
    att(jouer({}) === "false", "une ingestion RÉELLE, hors banc, se voit interdire la publication du canal");
    att(jouer({ FORGE_CONTEXTE_BANC: "1" }) === "true", "un sous-processus lancé par un banc peut publier un canal hors du répertoire temporaire");
    att(jouer({ FORGE_REGISTRE_JETABLE: "C:/x/TODO.jsonl" }) === "true", "un essai sur registre jetable peut publier un canal hors du répertoire temporaire");
  });

  // ---- CÂBLAGE : l'ingestion publie à sa fin -------------------------------------------------------------------------
  // Le produit du lot est DÉJÀ à la table (un essai sur registre jetable n'étend jamais la table du canal, TF-1431) :
  // l'extension en attente est posée par le banc, et c'est la fin de l'ingestion qui doit l'enregistrer et l'envoyer.
  // Lot daté du 28/09/2026, comme ceux des recettes voisines : les sections exigées depuis ne sont pas l'objet de ce banc.
  const LOT_CONFORME = "# lot\n\n## Remarques restées au produit\n\nAucune remarque n'est restée au produit — vérifié le 2026-09-28.\n\n"
    + "## Retours sur les documents produits\n\nAucun document produit depuis un gabarit.\n";
  const ingerer = (p, extra = {}) => {
    const d = mkdtempSync(join(T, "lot-"));
    const base = "alpha-un - RETOURS - 20260928a";
    writeFileSync(join(d, `${base}.md`), LOT_CONFORME, "utf8");
    const ligne = (t) => JSON.stringify({ schema: 1, titre: `pilot : ${t}`, contenu: `constat ${t} remonté par le produit`, demandeur: "alpha-un",
      source: `lot ${base}`, date_demande: "2026-09-28", forges_cibles_initiales: ["digit-ai-factory"], preuve_du_cout: "mesuré sur pièce",
      classe: "anonymisation-portee-partielle" });
    writeFileSync(join(d, `${base}.tf.jsonl`), ligne("un") + "\n" + ligne("deux") + "\n", "utf8");
    const registre = join(d, "TODO.jsonl");
    writeFileSync(registre, "", "utf8");
    const env = { ...process.env, FORGE_ROOT: p.r, ...extra };
    const res = spawnSync(process.execPath, [INGESTION, join(d, `${base}.tf.jsonl`), "--registre", registre, "--sans-fetch"], { encoding: "utf8", timeout: 240000, env });
    return { status: res.status, sortie: (res.stdout || "") + (res.stderr || "") };
  };

  check("CÂBLAGE — la fin d'une ingestion enregistre et envoie la table étendue du canal, et le dit", () => {
    const p = parc();
    etendre(p);
    const { status, sortie } = ingerer(p);
    att(status === 0, `ingestion refusée (exit ${status}) : ${sortie.slice(0, 500)}`);
    att(etatDe(p.canal, REL_PRODUITS) === "" && nbEnregistrements(p.canal) === 2, "la table étendue n'est pas enregistrée à la fin de l'ingestion");
    att(teteDistante(p) === tete(p.canal), "la table enregistrée n'est pas envoyée à la fin de l'ingestion");
    att(/\[CANAL\]/.test(sortie) && /envoyée/.test(sortie), "l'ingestion ne dit pas l'envoi de la table : " + sortie.slice(-400));
  });

  check("CÂBLAGE — une ingestion sur des tables désignées ne touche pas le canal", () => {
    const p = parc();
    etendre(p);
    writeFileSync(join(p.r, "noms.json"), JSON.stringify(CLIENTS), "utf8");
    writeFileSync(join(p.r, "produits.json"), JSON.stringify({ produits: { "alpha-un": "Produit-01" } }), "utf8");
    const { status, sortie } = ingerer(p, { FORGE_NOMS_INTERDITS: join(p.r, "noms.json"), FORGE_PRODUITS_PSEUDO: join(p.r, "produits.json") });
    att(status === 0, `ingestion refusée (exit ${status}) : ${sortie.slice(0, 500)}`);
    att(etatDe(p.canal, REL_PRODUITS) !== "" && nbEnregistrements(p.canal) === 1, "le canal a été enregistré par une ingestion sur des tables désignées");
    att(!/\[CANAL/.test(sortie), "l'ingestion parle du canal alors que ses tables étaient désignées : " + sortie.slice(-300));
  });
} finally { rmSync(T, { recursive: true, force: true }); }
console.log(`\nlib-confidentiel (TF-3429, double sens) : ${pass} PASS, ${fail} FAIL`
  + (fail ? "" : " — cas rouges : table étendue restée modifiée ENREGISTRÉE et ENVOYÉE, distant injoignable DIT « non envoyé », banc hors du répertoire temporaire INTERDIT de publier"));
process.exit(fail ? 1 : 0);
