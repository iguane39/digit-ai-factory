#!/usr/bin/env node
/**
 * avec-env.mjs — PASSER UNE CLÉ À UN PROCESSUS SANS L'AFFICHER (TF-2861, 05/12/2026 ; fiche d'accès : TF-2990).
 *
 * `oracles\hook-fichiers-env.mjs` refuse qu'une session lise ou nomme un fichier d'environnement (D-106 (b)). Son intention est
 * qu'AUCUNE VALEUR de secret n'entre dans une transcription, pas que la session ne puisse plus rien faire des clés : un banc
 * réel, un corpus d'évaluation, un essai de bout en bout réel (smoke) ont besoin de la clé dans l'environnement d'un
 * processus. Le 23/11/2026, faute de voie, ces procédures sont revenues au porteur (RS-55 de Produit-12 : « un aller-retour
 * humain avant la décision de mise en production »). Ce geste est la voie : il lit le fichier lui-même, met les valeurs dans
 * l'environnement du processus lancé, et ne laisse sortir de ce processus aucune valeur qu'il vient de recevoir.
 *
 * Usage :
 *   node scripts\avec-env.mjs <fichier> [--cles A,B] [--coque] -- <commande> [arguments…]
 *   node scripts\avec-env.mjs --fiche-acces <ACCES-*.local.md> --compte <identifiant> [--coque] -- <commande> [arguments…]
 *
 *   · `<fichier>` : un fichier d'environnement (`.env`, `.env.local`…), lu par ce script ; toutes ses clés passent, ou les seules
 *     `--cles` (un nom absent du fichier refuse le geste, sans citer de valeur) ;
 *   · `--fiche-acces` et `--compte` : la ligne de la fiche d'accès locale d'un produit (TF-2605) dont l'identifiant est `--compte` ;
 *     le processus reçoit ACCES_IDENTIFIANT, ACCES_MOT_DE_PASSE et chaque autre colonne de la fiche (ACCES_ROLE, ACCES_SECRET…) ;
 *   · `--coque` : lance la commande par la coque (nécessaire pour un `.cmd` ou `npm` sous Windows ; détecté seul pour `npm`, `npx`,
 *     `pnpm`, `yarn` et un `.cmd`/`.bat`) ;
 *   · tout ce qui suit `--` est la commande, avec son code de sortie : le script rend celui du processus.
 *
 * CE QUE FAIT LE GESTE. (1) Il lit la source, jamais la session. (2) Il lance la commande SANS coque (arguments passés tels quels)
 * avec les variables ajoutées à l'environnement du poste. (3) Il relit la sortie standard et la sortie d'erreur du processus ligne
 * à ligne et remplace par `********` toute valeur qu'il a passée (telle quelle, échappée JSON ou encodée pour une adresse), les
 * lignes d'une valeur sur plusieurs lignes comprises. (4) Il dit sur la sortie d'erreur les NOMS passés, jamais une valeur.
 *
 * Ce qui est masqué : la valeur d'une clé dont le nom évoque un secret (mot de passe, clé, jeton, secret, identifiant d'accès…) à
 * partir de 4 caractères ; la valeur de toute autre clé à partir de 8 caractères, sauf une valeur banale (booléen, nombre, mot
 * en minuscules, adresse sans identifiants, chemin) que le masquage rendrait illisible sans protéger rien.
 *
 * CE QUE LE GESTE NE COUVRE PAS (dit, non tu) :
 *   · une valeur de moins de 4 caractères, ou banale d'une clé sans nom de secret, n'est pas masquée si le processus l'affiche ;
 *   · une valeur que le processus transforme avant de l'afficher (base64, hachage, découpée sur deux lignes, tronquée) n'est pas
 *     reconnue : le geste cache ce qu'il a donné tel quel, il ne rend pas le processus sûr. Une commande qui AFFICHE
 *     volontairement sa clé reste un défaut de cette commande ;
 *   · un processus qui écrit la clé dans un fichier, un journal ou le réseau : hors de la sortie, hors de ce que ce geste voit ;
 *   · la sortie est relue ligne à ligne : une ligne sans fin n'apparaît qu'à la fin du processus (ou par tranches de 64 Ko) ;
 *   · la validité d'une clé, que seule l'API qui la reçoit juge.
 * Aucun hachage. Recette : scripts\avec-env.test.mjs. Exit : celui du processus ; 2 usage ; 1 refus ou processus non lançable.
 */
import { existsSync, readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { StringDecoder } from "node:string_decoder";
import { fileURLToPath } from "node:url";
import { analyser } from "./fusionner-env.mjs";
import { COLONNE_SECRETE, colonneIdentifiant, lignesDeFiche } from "./env-masque.mjs";

const USAGE = "node scripts/avec-env.mjs <fichier> [--cles A,B] [--coque] -- <commande> [arguments…]   |   node scripts/avec-env.mjs --fiche-acces <fiche> --compte <identifiant> [--coque] -- <commande> [arguments…]";

// ---------------------------------------------------------------------------------------------------
// Le masquage : pur, sans lecture
// ---------------------------------------------------------------------------------------------------

const NOM_DE_SECRET = /pass|pwd|secret|token|jeton|key|cle|clé|credential|auth|private|dsn|salt|signature|identifiant|login/i;
const VALEUR_BANALE = /^(?:true|false|null|none|yes|no|\d+(?:\.\d+)?|[a-z][a-z\-]*|https?:\/\/[^@\s]*|[A-Za-z]:[\\/][^\s@]*|\/[^\s@]*)$/i;

/** Faut-il masquer cette valeur ? La clé qui a un nom de secret est masquée dès 4 caractères, une autre dès 8 si la valeur n'est pas banale. */
export function aMasquer(nom, valeur) {
  const v = String(valeur ?? "");
  if (!v) return false;
  if (NOM_DE_SECRET.test(nom)) return v.length >= 4;
  return v.length >= 8 && !VALEUR_BANALE.test(v);
}

/** Les formes sous lesquelles une valeur peut sortir telle que donnée : brute, échappée JSON, encodée pour une adresse, et chaque ligne. */
function formesDe(valeur) {
  const formes = new Set();
  const ajouter = (f) => { if (f && f.length >= 4) formes.add(f); };
  ajouter(valeur);
  ajouter(JSON.stringify(valeur).slice(1, -1));
  try { ajouter(encodeURIComponent(valeur)); } catch { /* chaîne mal formée : sans objet */ }
  for (const ligne of String(valeur).split(/\r?\n/)) ajouter(ligne.trim());
  return [...formes];
}

/** Remplace par ******** chaque valeur à masquer dans un texte. Les formes longues d'abord. */
export function masquerValeurs(texte, valeurs) {
  const formes = [...new Set(valeurs.flatMap(formesDe))].sort((a, b) => b.length - a.length);
  let t = String(texte);
  for (const f of formes) if (t.includes(f)) t = t.split(f).join("********");
  return t;
}

// ---------------------------------------------------------------------------------------------------
// Les sources de variables
// ---------------------------------------------------------------------------------------------------

const normalise = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");

/** Variables d'un fichier d'environnement : { variables: Map(nom → valeur), absentes: [noms demandés et absents] }. Jamais une valeur dans une erreur. */
export function variablesDuFichier(contenu, cles) {
  const { cles: lues } = analyser(String(contenu));
  const variables = new Map();
  const absentes = [];
  if (cles && cles.length) {
    for (const nom of cles) { const l = lues.get(nom); if (l && l.valeur !== "") variables.set(nom, l.valeur); else absentes.push(nom); }
  } else {
    for (const [nom, l] of lues) if (l.valeur !== "") variables.set(nom, l.valeur);
  }
  return { variables, absentes };
}

/** Variables d'un compte de la fiche d'accès locale : ACCES_<COLONNE> pour chaque colonne. Rend { variables, secretes: Set de noms, refus }. */
export function variablesDeLaFiche(contenu, compte) {
  const lignes = lignesDeFiche(contenu);
  const iId = colonneIdentifiant;
  const sansTics = (c) => String(c ?? "").replace(/`/g, "").trim();
  const trouvees = lignes.filter((l) => { const i = iId(l.entetes); return i >= 0 && sansTics(l.cellules[i]).toLowerCase() === String(compte).trim().toLowerCase(); });
  if (trouvees.length === 0) {
    const ids = [...new Set(lignes.map((l) => sansTics(l.cellules[iId(l.entetes)])).filter((x) => x && !/^\(non renseign/i.test(x)))];
    return { refus: `aucun compte « ${String(compte).slice(0, 60)} » dans la fiche${ids.length ? ` ; comptes présents : ${ids.join(", ")}` : " (aucun identifiant lisible)"}` };
  }
  if (trouvees.length > 1) return { refus: `${trouvees.length} lignes de la fiche portent le compte « ${String(compte).slice(0, 60)} » : un compte, une ligne` };
  const { entetes, cellules } = trouvees[0];
  const variables = new Map(), secretes = new Set(), manquantes = [];
  entetes.forEach((e, i) => {
    const nom = `ACCES_${normalise(e)}`;
    const v = sansTics(cellules[i]);
    if (!normalise(e) || v === "") return;
    if (/^\(non renseign/i.test(v)) { manquantes.push(nom); return; }
    if (/^ouvrir |^adresse non renseign/i.test(v)) return;                // la consigne d'essai, pas une valeur
    variables.set(nom, v);
    if (COLONNE_SECRETE.test(e)) secretes.add(nom);
  });
  if (!variables.has("ACCES_IDENTIFIANT") && iId(entetes) >= 0) variables.set("ACCES_IDENTIFIANT", sansTics(cellules[iId(entetes)]));
  if (manquantes.length) return { refus: `la ligne du compte « ${String(compte).slice(0, 60)} » n'a pas de valeur pour : ${manquantes.join(", ")} (fiche à régénérer : node forge/generer-acces-local.mjs)` };
  return { variables, secretes };
}

// ---------------------------------------------------------------------------------------------------
// Le lancement
// ---------------------------------------------------------------------------------------------------

/** Un flux de sortie relu ligne à ligne, masqué. */
function fluxMasque(destination, valeurs) {
  const decodeur = new StringDecoder("utf8");
  const garde = Math.max(1, ...valeurs.flatMap(formesDe).map((f) => f.length));
  let tampon = "";
  const ecrire = (t) => { if (t) destination.write(masquerValeurs(t, valeurs)); };
  return {
    pousser(morceau) {
      tampon += decodeur.write(morceau);
      let i;
      while ((i = tampon.indexOf("\n")) >= 0) { ecrire(tampon.slice(0, i + 1)); tampon = tampon.slice(i + 1); }
      if (tampon.length > 65536 + garde) { ecrire(tampon.slice(0, tampon.length - garde)); tampon = tampon.slice(tampon.length - garde); }
    },
    fin() { tampon += decodeur.end(); ecrire(tampon); tampon = ""; },
  };
}

export function lancer(commande, args, variables, valeursAMasquer, { coque }) {
  const env = { ...process.env, ...Object.fromEntries(variables) };
  const surWindows = process.platform === "win32";
  const parCoque = coque || (surWindows && (/^(?:npm|npx|pnpm|yarn|corepack)$/i.test(commande) || /\.(?:cmd|bat)$/i.test(commande)));
  const citer = (a) => (/^[\w@%+=:,./\\-]+$/.test(a) ? a : `"${String(a).replace(/"/g, '\\"')}"`);
  const enfant = parCoque
    ? spawn([commande, ...args].map(citer).join(" "), { env, shell: true, stdio: ["inherit", "pipe", "pipe"], windowsHide: true })
    : spawn(commande, args, { env, stdio: ["inherit", "pipe", "pipe"], windowsHide: true });
  const sortie = fluxMasque(process.stdout, valeursAMasquer);
  const erreur = fluxMasque(process.stderr, valeursAMasquer);
  enfant.stdout.on("data", (m) => sortie.pousser(m));
  enfant.stderr.on("data", (m) => erreur.pousser(m));
  return new Promise((resolve) => {
    enfant.on("error", (e) => resolve({ code: 1, erreur: e.code || "erreur" }));
    enfant.on("close", (code, signal) => { sortie.fin(); erreur.fin(); resolve({ code: code ?? (signal ? 1 : 0) }); });
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  const iSep = argv.indexOf("--");
  const avant = iSep >= 0 ? argv.slice(0, iSep) : argv;
  const commandeEtArgs = iSep >= 0 ? argv.slice(iSep + 1) : [];
  const usage = (m) => { process.stderr.write(`avec-env : ${m}\nusage : ${USAGE}\n`); process.exit(2); };
  const valeurDe = (nom) => { const i = avant.indexOf(nom); return i >= 0 && i + 1 < avant.length ? avant[i + 1] : null; };
  const OPTIONS = ["--cles", "--fiche-acces", "--compte", "--coque", "--aide", "--help"];
  const positionnels = avant.filter((a, i) => !a.startsWith("--") && !["--cles", "--fiche-acces", "--compte"].includes(avant[i - 1]));
  const inconnue = avant.find((a) => a.startsWith("--") && !OPTIONS.includes(a));
  if (avant.includes("--aide") || avant.includes("--help")) usage("aide");
  if (inconnue) usage(`option inconnue « ${inconnue.slice(0, 40)} »`);
  if (!commandeEtArgs.length) usage("aucune commande après `--`");
  const ficheAcces = valeurDe("--fiche-acces");
  let variables, secretes = null;

  if (ficheAcces) {
    const compte = valeurDe("--compte");
    if (!compte) usage("--fiche-acces demande --compte <identifiant>");
    if (positionnels.length) usage("--fiche-acces n'accepte pas de fichier d'environnement en plus");
    if (!existsSync(ficheAcces)) { process.stderr.write(`avec-env : fiche illisible : ${ficheAcces}\n`); process.exit(1); }
    let contenu;
    try { contenu = readFileSync(ficheAcces, "utf8"); } catch { process.stderr.write(`avec-env : fiche illisible : ${ficheAcces}\n`); process.exit(1); }
    const r = variablesDeLaFiche(contenu, compte);
    if (r.refus) { process.stderr.write(`avec-env : ${r.refus}\n`); process.exit(1); }
    variables = r.variables; secretes = r.secretes;
  } else {
    if (positionnels.length !== 1) usage("un fichier d'environnement attendu avant `--`");
    const fichier = positionnels[0];
    let contenu;
    try { contenu = readFileSync(fichier, "utf8"); } catch { process.stderr.write(`avec-env : fichier illisible : ${fichier}\n`); process.exit(1); }
    const cles = valeurDe("--cles") ? valeurDe("--cles").split(",").map((s) => s.trim()).filter(Boolean) : null;
    if (avant.includes("--cles") && !cles?.length) usage("--cles demande une liste de noms séparés par des virgules");
    const r = variablesDuFichier(contenu, cles);
    if (r.absentes.length) { process.stderr.write(`avec-env : clé(s) absente(s) ou vide(s) dans ${fichier} : ${r.absentes.join(", ")}\n`); process.exit(1); }
    if (!r.variables.size) { process.stderr.write(`avec-env : aucune variable à passer depuis ${fichier}\n`); process.exit(1); }
    variables = r.variables;
  }

  const aCacher = [...variables].filter(([nom, v]) => (secretes ? secretes.has(nom) && v.length >= 4 : aMasquer(nom, v))).map(([, v]) => v);
  process.stderr.write(`avec-env : ${variables.size} variable(s) dans l'environnement du processus (${[...variables.keys()].join(", ")}) ; ${aCacher.length} valeur(s) masquée(s) dans sa sortie\n`);
  const r = await lancer(commandeEtArgs[0], commandeEtArgs.slice(1), variables, aCacher, { coque: avant.includes("--coque") });
  if (r.erreur) process.stderr.write(`avec-env : commande non lançable (${r.erreur})\n`);
  process.exit(r.code);
}
