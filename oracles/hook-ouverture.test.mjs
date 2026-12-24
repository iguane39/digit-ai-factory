#!/usr/bin/env node
/**
 * hook-ouverture.test.mjs — recette à double sens du geste `.env` local (TF-0869).
 *
 * Ce que la recette prouve. Le 06/09, un produit n'avait aucun `.env` local et rien ne prescrivait
 * d'en créer un : le commanditaire a saisi sa clé d'API dans le `.env.example`, VERSIONNÉ. Le hook
 * d'ouverture crée désormais ce `.env` — gitignoré — dès qu'un `.env.example` existe et qu'aucun
 * `.env` ne l'accompagne. La place où poser une valeur existe donc AVANT qu'on ait besoin d'en
 * poser une.
 *
 * Les deux sens :
 *   · SENS CRÉATION — `.env.example` seul → `.env` créé, valeurs « # à fournir : » VIDES ;
 *   · SENS GARDE — un `.env` déjà présent n'est JAMAIS touché : il porte des valeurs que
 *     personne d'autre ne connaît, et un écrasement les détruirait sans recours (aucun git ne
 *     les rattraperait, le fichier étant ignoré par construction).
 *
 * Le hook est joué avec `--sans-bootstrap` (aucun accès réseau) et `--sans-readme` sur un produit
 * temporaire ; rien n'est écrit dans le dépôt.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir, hostname } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { creerFiltre, conclureFiltre } from "./lib-filtre-cas.mjs";
import { retirer } from "./hook-ecriture.mjs";
import { dateLocale, lignesEssaiNocturne } from "../scripts/lib-essai-nocturne.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const hook = join(ICI, "hook-ouverture.mjs");
// TF-0957 (bancs isolés) : le hook joué ici touche la chaîne de pseudonymisation (journal du relevé
// d'héritage, consigne du générateur d'index nommée par TF-1652). Ses tables sont désignées sous un
// dossier temporaire et VOLONTAIREMENT ABSENTES : jamais celles du canal du poste, et, référentiel
// manquant, le hook ne journalise pas le relevé des produits jouets dans `todo/HERITAGE-RELEVES.jsonl`,
// qui est suivi (il le dit : « relevé NON journalisé »). Des tables vides l'y faisaient écrire.
const TABLES = mkdtempSync(join(tmpdir(), "hook-ouverture-tables-"));
// Boussole (21/11/2026) : la progression de l'utilisateur ne s'écrit jamais dans le vrai `~/.digit-ai` sous recette.
process.env.FORGE_UTILISATEUR_DIR = mkdtempSync(join(tmpdir(), "hook-ouverture-utilisateur-"));
process.env.FORGE_TRANSCRIPTS_DIR = join(process.env.FORGE_UTILISATEUR_DIR, "transcripts"); // jamais les vraies transcriptions
process.env.FORGE_NOMS_INTERDITS = join(TABLES, "_noms-interdits.json");
process.env.FORGE_PRODUITS_PSEUDO = join(TABLES, "_produits-pseudonymes.json");
const PILOT = join(ICI, "..");
// TF-2511 (14/11/2026) — LES BORNES DE DURÉE SE LISENT CONTRE UNE MESURE TÉMOIN, PAS EN MILLISECONDES ABSOLUES. Le fait : le 13/11/2026, sous la charge du poste (une dizaine d'agents), la recette
// rougissait au hasard — le relevé d'un produit, borné à 20 s, mesuré à 23 s (3,8 s au repos, 3,69 s pour le relevé de 45 s) ; le relevé de la flotte, que le hook coupe à 60 s, tué alors qu'il
// rend en 2 s au repos ; vert joué seul et dans la recette entière. Le témoin est le démarrage nu de Node (`node -e ""`, 7 passages, la médiane), que la charge ralentit comme elle ralentit
// le hook : le facteur de charge vaut cette médiane sur `TEMOIN_REPOS_MS`, et chaque borne vaut sa valeur au repos fois ce facteur (jamais moins d'une fois). Au repos, les bornes restent
// celles d'avant (20 s, 45 s, 2 s) ; un relevé réellement ralenti, à poste calme, les dépasse toujours et reste rouge.
// `TEMOIN_REPOS_MS` : médiane de 20 passages, mesurée sur 9 séries le 14/11/2026 sur le poste de la recette, de 35 à 51 ms d'une série à l'autre.
const TEMOIN_REPOS_MS = 40;
/** La médiane, en ms, de `n` démarrages nus de Node, joués maintenant. */
const mesurerTemoinMs = (n = 5) => {
  const d = [];
  for (let i = 0; i < n; i++) { const t0 = process.hrtime.bigint(); spawnSync(process.execPath, ["-e", ""], { encoding: "utf8" }); d.push(Number(process.hrtime.bigint() - t0) / 1e6); }
  d.sort((a, b) => a - b);
  return d[Math.floor(n / 2)];
};
/** Le facteur de charge d'un témoin : jamais sous 1, de sorte qu'un poste calme garde la borne au repos. */
const facteurDeCharge = (temoinMs = mesurerTemoinMs()) => Math.max(1, temoinMs / TEMOIN_REPOS_MS);
/** La borne (ms) d'une durée dont la valeur au repos est `reposMs`, à l'échelle de la charge mesurée par le témoin. */
const borneSousCharge = (reposMs, facteur) => Math.round(reposMs * facteur);
// Les DÉLAIS des appels (`timeout`, 120 s au repos) se posent d'un facteur gardé 30 s : un délai n'est pas un verdict, et mesurer le témoin avant chaque appel coûterait le temps qu'il protège.
// Les BORNES jugées ci-dessous mesurent le témoin à neuf, avant et après l'opération. Sous la charge, un appel qui dépasse son délai au repos plantait la recette (ETIMEDOUT) au lieu d'un verdict.
let facteurGarde = { t: 0, f: 1 };
const delaiSousCharge = (reposMs) => { if (Date.now() - facteurGarde.t > 30000) facteurGarde = { t: Date.now(), f: facteurDeCharge() }; return Math.round(reposMs * facteurGarde.f); };
// D-135 (a) : l'ouverture du pilot lance, une fois par semaine, le rejeu de tous les consommateurs des skills (jusqu'à 50 minutes). Ce banc ne
// doit JAMAIS déclencher le vrai : le lancement est coupé pour tous les passages ci-dessous, et seul le banc du rejeu (fin de fichier) le rétablit,
// sur une table factice et une trace jetable.
process.env.FORGE_SANS_REJEU_HEBDOMADAIRE = "1";
// TF-2442 : l'ouverture du pilot lance aussi, en arrière-plan, le relevé des workflows hébergés des produits (`gh run list`, réseau). Ce banc ne doit JAMAIS
// le déclencher en vrai : le lancement est coupé pour tous les passages ci-dessous, la trace désignée est jetable, et seul le banc dédié (fin de fichier) le
// rétablit, sur un faux `gh` et des dépôts jetables.
process.env.FORGE_SANS_RELEVE_WORKFLOWS = "1";
process.env.FORGE_TRACE_WORKFLOWS = join(TABLES, "workflows-heberges.json");
// TF-3333 : l'ouverture du pilot lit aussi la recette hébergée du pilot (`gh run list`, réseau) et, après 3 échecs de suite, écrit un candidat au registre. Ce banc ne doit JAMAIS
// lire le vrai `gh` ni écrire le vrai registre : la lecture est coupée pour tous les passages ci-dessous, et seul le banc dédié (fin de fichier) la rétablit, sur un faux `gh`
// et un registre jetable.
process.env.FORGE_SANS_RECETTE_HEBERGEE = "1";
// TF-3337 : l'ouverture du pilot lit aussi l'essai nocturne de la porte de version stable (le journal du canal stable du poste, et `schtasks /Query`, lecture seule). Ce banc ne doit JAMAIS lire le vrai
// journal ni le vrai planificateur : la lecture est coupée pour tous les passages ci-dessous, et seul le banc dédié (fin de fichier) la rétablit, sur un faux `schtasks` et une racine du poste jetable.
process.env.FORGE_SANS_ESSAI_NOCTURNE = "1";
// TF-2067 : une recette n'écrit pas le registre du dépôt qui la joue. L'ouverture du pilot écrit, dans des fichiers SUIVIS, le passage
// hebdomadaire des récidives (todo/observabilite/snapshots-recidives.jsonl et RECIDIVES.json, dès que le dernier relevé a 7 jours) et le journal
// d'héritage (todo/HERITAGE-RELEVES.jsonl). Les deux sont coupés ici, une fois pour tout le fichier, et non appel par appel : le passage
// des consommateurs (TF-2048) n'avait pas le drapeau et réécrivait ces fichiers à chaque recette jouée après 7 jours sans relevé.
// L'observation est SAUTÉE plutôt que déroutée : son plan écrit par des chemins relatifs à la racine du pilot. Le journal d'héritage, lui,
// est dérouté vers un fichier jetable, que le banc « TF-2067 » ci-dessous lit pour prouver que l'écriture a bien lieu — ailleurs.
process.env.FORGE_SANS_OBSERVATION = "1";
const HERITAGE_JETABLE = join(TABLES, "HERITAGE-RELEVES.jsonl");
process.env.FORGE_HERITAGE_RELEVES = HERITAGE_JETABLE;
// D-219 (e), TF-2563 (lot L4) : l'ouverture du pilot joue `scripts/indicateurs-agents.mjs`, qui réécrit sa page à chaque appel. La page n'est pas suivie
// (vue générée, D-4 (a)), mais un banc qui l'écrirait d'après ses profils synthétiques la ferait mentir jusqu'à l'ouverture suivante : elle est déroutée
// ici, une fois pour tout le fichier, vers un fichier jetable que le banc « D-219 (e) » ci-dessous lit pour prouver qu'elle est réécrite.
const PAGE_INDICATEURS_JETABLE = join(TABLES, "indicateurs-agents.md");
process.env.FORGE_PAGE_INDICATEURS_AGENTS = PAGE_INDICATEURS_JETABLE;
// A-5 (TF-3251), 16/12/2026 — voir aussi le bloc au-dessus de l'appel du balayage de secrets dans `hook-ouverture.mjs`. LE FAIT, mesuré le 16/12/2026 : l'ouverture du pilot
// jouée par ce banc, sur un parc jetable, durait 99 s, dont 60 s (le délai du hook) passés à tuer `scripts/indicateurs-agents.mjs`, qui relit les transcriptions réelles du poste
// (plus de 300 s à découvert, 0,3 s sur un profil vide) ; la recette entière du pilot a été coupée à 120 minutes avec ce banc en cours depuis 1 765 s. Seule la section D-219 (e)
// (« indicateurs des agents ») juge ce relevé, sur un profil synthétique et avec son propre délai (`FORGE_DELAI_INDICATEURS_AGENTS_S` posé appel par appel, qui prime sur cette
// valeur par défaut) ; les autres sections ne le jugent pas, elles ne paient plus 60 s par ouverture. Un relevé coupé se dit « ILLISIBLE » dans l'ouverture, jamais un blocage.
// NON JUGÉ : la lenteur de `indicateurs-agents.mjs` lui-même sur les transcriptions réelles (hors de cette recette, signalée au rapport de la campagne).
if (!process.env.FORGE_DELAI_INDICATEURS_AGENTS_S) process.env.FORGE_DELAI_INDICATEURS_AGENTS_S = "3";

const NL = String.fromCharCode(10);
const EXEMPLE = [
  "# ne jamais renseigner de secret ici",
  "PORT=8000",
  "CLE_TIERCE=deja-remplie-a-tort # à fournir :",
  "",
].join(NL);

const joue = (produit) => execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", "--pilot", PILOT],
  { cwd: produit, encoding: "utf8", timeout: delaiSousCharge(120000) });

let pass = 0, fail = 0;
// TF-2256 (06/11/2026) : `FORGE_CAS_OUVERTURE=2214` (ou `1521,1214`, `1635-1642`) ne joue que les sections de ces numéros — le numéro du TF de
// l'en-tête de la section, ou du D-N de la décision (D-23, D-135) ; voir `lib-filtre-cas.mjs`. Chaque section commence par `veut(<numéros>)` :
// il pose la section courante, et `check` n'exécute que les contrôles d'une section voulue. Une section en bloc `{ }` est gardée par
// `if (veut(…))`, qui épargne aussi son installation ; un relevé coûteux commun à plusieurs sections se garde par `voudrait(…)`.
const filtre = creerFiltre("FORGE_CAS_OUVERTURE");
let sectionVoulue = true;
const veut = (...ids) => (sectionVoulue = filtre.veut(...ids));
const voudrait = (...ids) => filtre.voudrait(...ids);
const check = (nom, fn) => { if (!sectionVoulue) return; try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };

veut(869);
// ---- SENS CRÉATION ---------------------------------------------------------------------------
const neuf = mkdtempSync(join(tmpdir(), "hook-env-neuf-"));
writeFileSync(join(neuf, ".env.example"), EXEMPLE);
const sortieNeuf = sectionVoulue ? joue(neuf) : "";

check("création : un .env.example sans .env fait naître le .env local", () => {
  if (!existsSync(join(neuf, ".env"))) throw new Error(".env non créé");
});

check("création : la variable « # à fournir : » naît VIDE, la valeur sûre est conservée", () => {
  const t = readFileSync(join(neuf, ".env"), "utf8");
  if (!/^PORT=8000$/m.test(t)) throw new Error("la valeur par défaut sûre PORT=8000 n'a pas été reprise");
  if (/deja-remplie-a-tort/.test(t)) throw new Error("la valeur posée à tort dans l'exemple a été recopiée dans le .env");
  if (!/^CLE_TIERCE=\s*#/m.test(t)) throw new Error("la variable « à fournir » n'est pas vidée, marqueur conservé");
});

check("création : le compte rendu DIT le geste et où poser un secret", () => {
  if (!/\.env — créé depuis \.env\.example/.test(sortieNeuf)) throw new Error("geste non annoncé dans le compte rendu du hook");
  if (!/TF-0869/.test(sortieNeuf)) throw new Error("le compte rendu ne cite pas l'item qui motive le geste");
});

veut(869);
// ---- SENS GARDE ------------------------------------------------------------------------------
const habite = mkdtempSync(join(tmpdir(), "hook-env-habite-"));
writeFileSync(join(habite, ".env.example"), EXEMPLE);
const DEJA = "PORT=9999" + NL + "CLE_TIERCE=valeur-que-seul-l-humain-connait" + NL;
writeFileSync(join(habite, ".env"), DEJA);
const sortieHabite = sectionVoulue ? joue(habite) : "";

check("garde : un .env déjà présent n'est JAMAIS écrasé", () => {
  if (readFileSync(join(habite, ".env"), "utf8") !== DEJA) throw new Error(".env existant modifié — les valeurs locales sont irrécupérables");
});

check("garde : rien n'est annoncé quand rien n'a été fait", () => {
  if (/\.env — créé depuis/.test(sortieHabite)) throw new Error("le hook annonce une création qui n'a pas eu lieu");
});

veut(1521, 1214);
// ---- TF-1521 : LE REJEU D'UN DÉPLACEMENT EN ATTENTE, À L'OUVERTURE DU PILOT ------------------
//
// La règle 7 bis (TF-1503) tolère qu'une version antérieure reste en place tant que le ledger du
// produit porte un `deplacement_en_attente` non clos. Rien ne rappelait cette attente à l'ouverture
// du tour suivant : une consignation oubliée garde deux versions côte à côte sans limite de durée.
// Le hook d'ouverture, joué SANS `--pilot` (c'est-à-dire comme à l'ouverture du PILOT lui-même, pas
// d'un produit), doit désormais lister les attentes de tous les produits relevés sous `FORGE_ROOT`.
import { mkdirSync } from "node:fs";

const racineParcTest = mkdtempSync(join(tmpdir(), "hook-ouverture-parc-"));
const produitAttente = join(racineParcTest, "produit-attente");
mkdirSync(join(produitAttente, "forge"), { recursive: true });
writeFileSync(join(produitAttente, "forge", "ledger.jsonl"), [
  JSON.stringify({ type: "deplacement_en_attente", ancien: "output/Rapport - 20260930a.html",
    nouveau: "output/old/Rapport - 20260930a.html", motif: "application de lecture tenue ouverte",
    ts: "2026-09-30T10:00:00.000Z" }),
].join(NL) + NL, "utf8");
const produitClos = join(racineParcTest, "produit-clos");
mkdirSync(join(produitClos, "forge"), { recursive: true });
writeFileSync(join(produitClos, "forge", "ledger.jsonl"), [
  JSON.stringify({ type: "deplacement_en_attente", ancien: "output/Note - 20260920a.html", ts: "2026-09-20T10:00:00.000Z" }),
  JSON.stringify({ type: "deplacement_effectue", ancien: "output/Note - 20260920a.html", ts: "2026-09-21T09:00:00.000Z" }),
].join(NL) + NL, "utf8");

const lancerOuverturePilot = () => { const f = facteurDeCharge();   // TF-2511 : délais de l'appel et du relevé de la flotte à l'échelle de la charge
  return execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme"],
    { cwd: PILOT, encoding: "utf8", timeout: Math.round(120000 * f), env: { ...process.env, FORGE_SANS_OBSERVATION: "1", FORGE_ROOT: racineParcTest, FORGE_DELAI_RELEVE_FLOTTE_S: String(Math.round(60 * f)) } }); };
const sortieOuverturePilot = voudrait(1521, 1214, 1301, 2151, 1635, 3251) ?lancerOuverturePilot() : "";   // relevé lu par ces cinq sections

check("TF-1521 — un déplacement EN ATTENTE est listé à l'ouverture, avec sa date et son motif", () => {
  if (!/Déplacements de version en attente/.test(sortieOuverturePilot))
    throw new Error("aucune section n'annonce les déplacements en attente : " + sortieOuverturePilot.slice(0, 400));
  if (!/produit-attente/.test(sortieOuverturePilot)) throw new Error("le produit porteur de l'attente n'est pas nommé");
  if (!/Rapport - 20260930a\.html/.test(sortieOuverturePilot)) throw new Error("le chemin de l'ancienne version n'est pas cité");
  if (!/application de lecture tenue ouverte/.test(sortieOuverturePilot)) throw new Error("le motif consigné n'est pas repris");
  if (!/git mv/.test(sortieOuverturePilot)) throw new Error("le rejeu proposé ne donne pas le geste (`git mv`)");
});

check("TF-1521 borne — un déplacement CLOS (`deplacement_effectue` postérieur) n'est plus listé", () => {
  if (/Note - 20260920a\.html/.test(sortieOuverturePilot))
    throw new Error("une attente CLOSE par un événement plus récent est encore listée — le ledger est en ajout seul, le DERNIER événement fait foi");
});

check("TF-1214 — la boîte d'entrée dit le POSTE qui juge : un dépôt d'un autre poste n'y est pas visible", () => {
  if (!sortieOuverturePilot.includes(`jugée sur le poste **${hostname()}**`))
    throw new Error("la section « Boîte d'entrée des retours » ne nomme pas le poste : " + (sortieOuverturePilot.split("Boîte d'entrée des retours")[1] || "(section absente)").slice(0, 300));
  if (!/AUTRE poste n'y est pas visible/.test(sortieOuverturePilot)) throw new Error("la limite (autre poste) n'est pas dite");
});
// A-5 (TF-3251), 16/12/2026 — le balayage de secrets de l'ouverture est BORNÉ et DIT ce qu'il n'a pas jugé. Témoin : sur le parc jetable de ce banc (aucun porteur), l'ouverture garde
// son « aucun porteur » sans réserve. Rouge : un budget épuisé (FORGE_SECRETS_BUDGET_S=0) sur un parc fabriqué (un `.env` non ignoré dans un dépôt, un `.env` hors de tout dépôt)
// fait dire « balayage BORNÉ », JAMAIS « aucun porteur », et le cas fondateur (hors dépôt) reste signalé. Avant la correction, la ligne « balayage BORNÉ » n'existait pas.
if (veut(3251)) {
  check("A-5 témoin — un balayage complet (parc jetable sans porteur) garde « aucun porteur de secret hors périmètre. » sans réserve et ne se dit pas borné", () => {
    if (!/- aucun porteur de secret hors périmètre\.\r?\n/.test(sortieOuverturePilot)) throw new Error(((sortieOuverturePilot.split("## Secrets hors périmètre")[1] || "(section absente)").slice(0, 300)));
    if (/balayage BORNÉ/.test(sortieOuverturePilot)) throw new Error("un balayage complet se dit borné");
  });
  const parcSecrets = mkdtempSync(join(tmpdir(), "hook-ouverture-secrets-parc-"));
  const depotSecrets = join(parcSecrets, "produit-secrets");
  mkdirSync(depotSecrets, { recursive: true });
  execFileSync("git", ["-C", depotSecrets, "init", "-q"]);
  writeFileSync(join(depotSecrets, ".env"), "CLE=valeur\n", "utf8");   // dans un dépôt qui ne l'ignore pas : à juger (git), donc non jugé à budget épuisé
  writeFileSync(join(parcSecrets, ".env"), "CLE=valeur\n", "utf8");    // hors de tout dépôt : le cas fondateur, jugé sans git
  const fBorne = facteurDeCharge();
  const sortieBornee = execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme"],
    { cwd: PILOT, encoding: "utf8", timeout: Math.round(120000 * fBorne),
      env: { ...process.env, FORGE_SANS_OBSERVATION: "1", FORGE_ROOT: parcSecrets, FORGE_SECRETS_BUDGET_S: "0", FORGE_DELAI_RELEVE_FLOTTE_S: String(Math.round(60 * fBorne)) } });
  const sectionBornee = sortieBornee.split("## Secrets hors périmètre")[1] || "";
  check("A-5 rouge — un balayage au budget épuisé dit « balayage BORNÉ : 1 porteur(s) … NON JUGÉ », jamais « aucun porteur »", () => {
    if (!/- balayage BORNÉ : 1 porteur\(s\) situé\(s\) dans un dépôt NON JUGÉ\(S\), budget de 0 s épuisé/.test(sectionBornee)) throw new Error(sectionBornee.slice(0, 400) || "section absente");
    if (/- aucun porteur de secret hors périmètre\.\r?\n/.test(sectionBornee)) throw new Error("« aucun porteur » est dit alors que le balayage est borné");
  });
  check("A-5 rouge — le cas fondateur n'est pas affaibli : le `.env` hors de tout dépôt reste signalé quand le budget est épuisé", () => {
    if (!/- SP1 : 1 porteur\(s\) hors de tout dépôt/.test(sectionBornee)) throw new Error(sectionBornee.slice(0, 400) || "section absente");
  });
}
// D-23 (a) du 18/10/2026 — l'ouverture du pilot affiche, dans « Flotte d'agents », les relectures d'intention de l'essai et dit
// si le seuil d'arrêt (plus de 6 000 000 de jetons de relecture par jour, D-165 (c) du 04/11/2026 ; 4 000 000 par D-25 du 18/10/2026) est franchi. Transcriptions SYNTHÉTIQUES d'un profil
// jetable : ni le vrai poste (USERPROFILE/HOME vidés), ni le vrai relevé.
if (veut(23)) {
  const maisonVide = mkdtempSync(join(tmpdir(), "hook-ouverture-maison-"));
  const profilRelecture = (nom, n) => {
    const profil = mkdtempSync(join(tmpdir(), `hook-ouverture-${nom}-`));
    const d = join(profil, "projects", "projet-essai");
    mkdirSync(join(d, "s1", "subagents"), { recursive: true });
    const maintenant = new Date().toISOString();
    writeFileSync(join(d, "s1.jsonl"), JSON.stringify({ type: "assistant", timestamp: maintenant, message: { id: "a0", model: "claude-opus-5-5", usage: { output_tokens: 1 }, content: [{ type: "text", text: "x" }] } }) + NL);
    for (let i = 0; i < n; i++) {
      const rep = (id) => JSON.stringify({ type: "assistant", timestamp: maintenant, effort: "medium", message: { id, model: "claude-sonnet-5-5", usage: { input_tokens: 5, output_tokens: 10, cache_read_input_tokens: 700000, cache_creation_input_tokens: 100 }, content: [{ type: "text", text: "x" }] } });
      writeFileSync(join(d, "s1", "subagents", `agent-${i}.jsonl`), [rep(`r1-${i}`), rep(`r2-${i}`)].join(NL) + NL);
      writeFileSync(join(d, "s1", "subagents", `agent-${i}.meta.json`), JSON.stringify({ agentType: "verificateur", description: "Relecture d'intention fin-de-tour" }));
    }
    return profil;
  };
  // TF-2511 : le délai de l'appel et celui du relevé de la flotte (60 s dans le hook) valent leur valeur au repos fois le facteur de charge mesuré par le témoin ;
  // `delaiFlotteS` pose le délai du relevé (en secondes) pour le cas rouge, où il est volontairement trop court.
  const ouvrirAvec = (profil, delaiFlotteS = null) => {
    const f = facteurDeCharge();
    return execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme"],
      { cwd: PILOT, encoding: "utf8", timeout: Math.round(120000 * f), env: { ...process.env, FORGE_SANS_OBSERVATION: "1", FORGE_ROOT: racineParcTest, CLAUDE_CONFIG_DIR: profil, USERPROFILE: maisonVide, HOME: maisonVide,
        FORGE_DELAI_RELEVE_FLOTTE_S: String(delaiFlotteS ?? Math.round(60 * f)) } });
  };
  const sortieTenu = ouvrirAvec(profilRelecture("tenu", 2)), sortieFranchi = ouvrirAvec(profilRelecture("franchi", 5));
  check("D-23 vert — l'ouverture du pilot affiche les relectures d'intention (2 relectures, 2 800 460 jetons) et un seuil TENU", () => {
    // D-64 (a) du 21/10/2026 : l'alarme de l'essai vit dans la section « Œil critique », qui remplace « Flotte d'agents ».
    if (!/## Œil critique/.test(sortieTenu)) throw new Error("section « Œil critique » absente");
    if (/## Flotte d'agents|## Surveillance des récidives/.test(sortieTenu)) throw new Error("une section remplacée par « Œil critique » est encore affichée");
    if (!/poste [^\n]+ : (aucune exécution|dernière analyse jusqu'au)/.test(sortieTenu)) throw new Error("le repère du poste n'est pas dit");
    if (!/relectures d'intention \(essai du 2026-10-18 au 2026-11-01, plafond conservé par D-308 \(b\), revue le 2027-01-19.*2 relecture\(s\), 2 800 460 jetons.*seuil de 6 000 000 jetons par jour tenu/.test(sortieTenu))
      throw new Error((sortieTenu.match(/relectures d'intention[^\n]*/) || ["ligne absente"])[0]);
    if (/FRANCHI/.test(sortieTenu)) throw new Error("seuil dit franchi à 2 800 460 jetons");
  });
  check("D-23 rouge — plus de 6 000 000 de jetons de relecture en un jour (5 relectures, 7 001 150) : l'ouverture dit FRANCHI et demande l'arrêt des relectures", () => {
    if (!/5 relecture\(s\), 7 001 150 jetons.*\*\*FRANCHI : arrêter les relectures et demander à l'humain\*\*/.test(sortieFranchi))
      throw new Error((sortieFranchi.match(/relectures d'intention[^\n]*/) || ["ligne absente"])[0]);
  });
  // TF-2511 rouge → vert — un relevé de la flotte qui dépasse son délai reste ROUGE : le délai posé à 1 ms, plus court que n'importe quel relevé, tue le relevé ; le hook le dit ILLISIBLE
  // et la ligne des relectures est absente (le hook ne bloque jamais). Au délai de la recette (cas D-23 ci-dessus), le relevé rend. Le délai est ce qui sépare un relevé lent d'un relevé tué.
  check("TF-2511 rouge — le relevé de la flotte coupé à son délai (1 ms) est dit ILLISIBLE et la ligne des relectures disparaît ; vert — au délai de la recette, elle est là", () => {
    const coupe = ouvrirAvec(profilRelecture("coupe", 2), 0.001);
    if (!/relevé de la flotte ILLISIBLE/.test(coupe) || /relectures d'intention \(essai/.test(coupe)) throw new Error((coupe.match(/relevé de la flotte[^\n]*|relectures d'intention[^\n]*/) || ["ni alarme ni ligne"])[0]);
    if (!/relectures d'intention \(essai/.test(sortieTenu) || /relevé de la flotte ILLISIBLE/.test(sortieTenu)) throw new Error("au délai de la recette, le relevé de la flotte n'a pas rendu");
  });
}
// D-219 (e) du 15/11/2026 (TF-2563, mandat 20261115b, lot L4) — un seuil d'indicateur des agents franchi se dit en UNE ligne de la section « Œil critique »,
// jamais un blocage, et un relevé coupé à son délai se dit ILLISIBLE. Données SYNTHÉTIQUES : un fichier de fiches vide (FORGE_FICHES_AGENTS) écarte les
// fiches réelles, donc P1 à P3 sont non mesurables quel que soit le pilot ; le profil jetable porte un seul agent de 35 minutes, suivi à 15 et 30 minutes
// ou jamais. Le seuil est celui du référentiel du dépôt (P4 : au moins 80 %), que 0 % franchit et que 100 % tient.
if (veut(2563, 219)) {
  const maisonIndicateurs = mkdtempSync(join(tmpdir(), "hook-ouverture-ind-maison-"));
  const fichesVides = join(TABLES, "fiches-vides.jsonl");
  writeFileSync(fichesVides, "", "utf8");
  const profilAgent = (nom, points) => {
    const p = mkdtempSync(join(tmpdir(), `hook-ouverture-ind-${nom}-`)), d = join(p, "projects", "projet-indicateurs"), sid = `banc-indicateurs-${nom}`;
    mkdirSync(join(d, sid, "subagents"), { recursive: true });
    const T0 = Date.now() - 40 * 60000, iso = (m) => new Date(T0 + m * 60000).toISOString();
    const lignes = [JSON.stringify({ type: "user", timestamp: iso(0), message: { role: "user", content: "Lance le banc." } })];
    for (const m of points) lignes.push(JSON.stringify({ type: "assistant", timestamp: iso(m), message: { role: "assistant", content: [{ type: "text", text: "Suivi agents\n- banc · actif (preuve de vie il y a 1 min) · faits : a · restants : b" }] } }));
    lignes.push(JSON.stringify({ type: "assistant", timestamp: iso(36), message: { role: "assistant", content: [{ type: "text", text: "Fini." }] } }));
    writeFileSync(join(d, `${sid}.jsonl`), lignes.join(NL) + NL, "utf8");
    writeFileSync(join(d, sid, "subagents", "agent-banc01.jsonl"), [JSON.stringify({ type: "user", timestamp: iso(0.2), message: { role: "user", content: "banc" } }),
      JSON.stringify({ type: "assistant", timestamp: iso(35), message: { role: "assistant", content: [{ type: "text", text: "fini" }] } })].join(NL) + NL, "utf8");
    writeFileSync(join(d, sid, "subagents", "agent-banc01.meta.json"), JSON.stringify({ description: "banc", agentType: "campagne", finished: true }), "utf8");
    return p;
  };
  // TF-2511 : délais de l'appel, du relevé de la flotte et des indicateurs à l'échelle de la charge ; `delaiS` pose celui des indicateurs pour le cas rouge.
  const ouvrirIndicateurs = (profil, delaiS = null) => {
    const f = facteurDeCharge();
    return execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme"], { cwd: PILOT, encoding: "utf8", timeout: Math.round(120000 * f),
      env: { ...process.env, FORGE_SANS_OBSERVATION: "1", FORGE_ROOT: racineParcTest, CLAUDE_CONFIG_DIR: profil, USERPROFILE: maisonIndicateurs, HOME: maisonIndicateurs,
        FORGE_FICHES_AGENTS: fichesVides, FORGE_DELAI_RELEVE_FLOTTE_S: String(Math.round(60 * f)), FORGE_DELAI_INDICATEURS_AGENTS_S: String(delaiS ?? Math.round(60 * f)) } });
  };
  retirer(PAGE_INDICATEURS_JETABLE); // TF-2597 : `rmSync` ne retire rien sous un chemin accentué (Node 25.2.1, Windows) ; la page restée faisait lire « réécrite » à tort
  const sortieSuivi = ouvrirIndicateurs(profilAgent("suivi", [15.3, 30.4]));
  const pageReecrite = existsSync(PAGE_INDICATEURS_JETABLE);
  const sortieMuet = ouvrirIndicateurs(profilAgent("muet", []));
  const sortieCoupe = ouvrirIndicateurs(profilAgent("coupe", []), 0.001);
  const ligneIndicateurs = (s) => (s.match(/^- indicateurs des agents[^\n]*$/m) || [null])[0];
  check("D-219 (e) vert — un agent de 35 minutes suivi à 15 et 30 minutes : aucun seuil franchi, aucune ligne des indicateurs, et la page réécrite hors du dépôt", () => {
    if (ligneIndicateurs(sortieSuivi)) throw new Error(ligneIndicateurs(sortieSuivi));
    if (!pageReecrite) throw new Error("la page des indicateurs n'a pas été réécrite à l'ouverture (FORGE_PAGE_INDICATEURS_AGENTS)");
  });
  check("D-219 (e) rouge — le même agent sans point de suivi : P4 passe sous son plancher de 80 %, UNE ligne dans « Œil critique », et l'ouverture rend 0", () => {
    const l = ligneIndicateurs(sortieMuet);
    if (!l || !/^- indicateurs des agents \(D-219 \(e\), `references\\INDICATEURS-AGENTS\.json` du \d{4}-\d{2}-\d{2}\) : \*\*1 seuil\(s\) franchi\(s\)\*\* — P4-qualite « [^»]+ » 0,0 % pour un plancher de 80,0 % \(1 agent\(s\) jugé\(s\)\)/.test(l)) throw new Error(l || "ligne d'alerte absente");
    if (!(sortieMuet.split("## Œil critique")[1] || "").includes(l)) throw new Error("la ligne d'alerte n'est pas dans la section « Œil critique »");
    if ((sortieMuet.match(/^- indicateurs des agents/gm) || []).length !== 1) throw new Error("plus d'une ligne des indicateurs");
  });
  check("D-219 (e) rouge — les indicateurs coupés à leur délai (1 ms) sont dits ILLISIBLES, sans ligne d'alerte, et l'ouverture continue", () => {
    const l = ligneIndicateurs(sortieCoupe);
    if (!l || !/^- indicateurs des agents ILLISIBLES \(exit/.test(l) || /seuil\(s\) franchi\(s\)/.test(sortieCoupe)) throw new Error(l || "ni alarme ni ligne");
    if (!/## Œil critique/.test(sortieCoupe)) throw new Error("l'ouverture s'est arrêtée avant la section « Œil critique »");
  });
}
veut(1301);
// TF-1301 — l'ouverture du pilot publie le stock d'items ouverts sans classe (une mesure, jamais un blocage).
check("TF-1301 — l'ouverture du pilot publie le stock d'items ouverts sans classe, par statut", () => {
  if (!/## Items ouverts sans classe \(TF-1301/.test(sortieOuverturePilot)) throw new Error("section absente de l'ouverture du pilot");
  if (!/item\(s\) ouvert\(s\) sans classe|aucun item ouvert sans classe/.test(sortieOuverturePilot)) throw new Error("ni compte ni constat d'absence de stock");
});
// TF-1576 — l'annonce des README dit l'état MESURÉ des crochets du projet ouvert.
if (veut(1576)) {
  const sansCrochet = mkdtempSync(join(tmpdir(), "hook-readme-sans-"));
  mkdirSync(join(sansCrochet, ".claude"), { recursive: true });
  writeFileSync(join(sansCrochet, ".claude", "settings.json"), JSON.stringify({ hooks: { SessionStart: [{ hooks: [] }], Stop: [{ hooks: [] }] } }), "utf8");
  const avecCrochet = mkdtempSync(join(tmpdir(), "hook-readme-avec-"));
  mkdirSync(join(avecCrochet, ".claude"), { recursive: true });
  // TF-1667 (14/10/2026) : le crochet se reconnaît à sa COMMANDE. Le témoin vert déclare la régénération
  // des README ; le témoin « autres crochets » porte ceux d'un produit réel (page-html, écriture), qui ne
  // régénèrent rien — l'annonce les prenait pour le crochet des README.
  writeFileSync(join(avecCrochet, ".claude", "settings.json"), JSON.stringify({ hooks: { PostToolUse: [{ matcher: "Write", hooks: [{ type: "command", command: "node scripts/readme-dossiers.mjs --silencieux" }] }] } }), "utf8");
  const autresCrochets = mkdtempSync(join(tmpdir(), "hook-readme-autres-"));
  mkdirSync(join(autresCrochets, ".claude"), { recursive: true });
  writeFileSync(join(autresCrochets, ".claude", "settings.json"), JSON.stringify({ hooks: { PostToolUse: [{ matcher: "Write|Edit|MultiEdit", hooks: [{ type: "command", command: "node forge/hooks/factory.mjs page-html" }, { type: "command", command: "node forge/hooks/factory.mjs ecriture" }] }] } }), "utf8");
  const sortieSans = joue(sansCrochet), sortieAvec = joue(avecCrochet), sortieAutres = joue(autresCrochets);
  check("TF-1667 rouge → vert — un produit dont les PostToolUse ne régénèrent pas les README : l'annonce dit qu'ils ne se régénèrent PAS", () => {
    if (!/ATTENTION, état MESURÉ.*ne déclare aucun crochet PostToolUse qui régénère les README/.test(sortieAutres)) throw new Error("l'annonce prend les crochets page-html et écriture pour celui des README");
  });
  check("TF-1652, TF-1667 — chez un produit, la consigne nomme le script du pilot, --base . et --racines borné", () => {
    // TF-1887 : le chemin du pilot s'écrit avec des barres obliques (Git Bash avale la barre inverse).
    const attendu = `node "${join(PILOT, "scripts", "readme-dossiers.mjs").replace(/\\/g, "/")}" --base . --racines`;
    if (!sortieAutres.includes(attendu)) throw new Error("la commande prescrite au produit n'est pas celle du pilot bornée au dossier écrit");
    if (/`node scripts\\\\readme-dossiers\.mjs`/.test(sortieAutres)) throw new Error("la consigne prescrit encore un chemin qui n'existe pas chez un produit");
  });
  // TF-1887 (19/10/2026) — LES COMMANDES PRESCRITES S'ÉCRIVENT AVEC DES BARRES OBLIQUES. Sous Git Bash, la barre
  // inverse non protégée est avalée : `--racines output\03-Syntheses` devenait `output03-Syntheses` (exit 2).
  // Node accepte la barre oblique sous Windows comme sous Bash. Le cas ROUGE est la commande du relevé
  // d'ouverture rejouée dans un shell POSIX réel (sh), qui doit atteindre le dossier ; le VERT est qu'aucune
  // commande prescrite (`node …`) ne porte plus de barre inverse, la prose des documents restant intacte.
  check("TF-1887 — la commande readme-dossiers prescrite au produit ne porte AUCUNE barre inverse, placeholder de dossier compris", () => {
    const m = /`(node "[^"`]*readme-dossiers\.mjs" --base \. --racines <[^>`]*>)`/.exec(sortieAutres);
    if (!m) throw new Error("commande readme-dossiers prescrite au produit introuvable");
    if (m[1].includes("\\")) throw new Error(`barre inverse dans la commande prescrite : ${m[1]}`);
  });
  check("TF-1887 — aucune commande `node …` du relevé d'ouverture du pilot ne porte une barre inverse", () => {
    const fautives = [...sortieOuverturePilot.matchAll(/`(node [^`]*\\[^`]*)`/g)].map((x) => x[1]);
    if (fautives.length) throw new Error(`commande(s) prescrite(s) à barre inverse : ${fautives.slice(0, 3).join(" | ")}`);
  });
  check("TF-1301 borne — l'ouverture d'un PRODUIT ne publie pas le stock du registre du pilot", () => {
    if (/Items ouverts sans classe/.test(sortieSans)) throw new Error("le stock du pilot est publié chez un produit");
  });
  check("TF-1576 rouge — un produit sans PostToolUse : l'annonce dit que les README ne se régénèrent PAS", () => {
    if (!/ATTENTION, état MESURÉ.*ne déclare aucun crochet PostToolUse/.test(sortieSans)) throw new Error("l'annonce n'a pas mesuré l'absence du crochet");
    if (/se régénèrent après chaque écriture par un outil/.test(sortieSans)) throw new Error("l'annonce affirme encore un crochet absent");
  });
  check("TF-1576 vert — un projet qui déclare PostToolUse garde l'annonce, avec sa borne (écriture par commande)", () => {
    if (!/se régénèrent après chaque écriture par un outil/.test(sortieAvec)) throw new Error("l'annonce a disparu chez un projet qui a le crochet");
    if (/ATTENTION, état MESURÉ/.test(sortieAvec)) throw new Error("faux avertissement chez un projet doté du crochet");
  });
}

veut(1635);
// ---- 13/10/2026 : LA SORTIE JSON DU MODE ASYNCHRONE ------------------------------------------
//
// Le hook est déclaré `async` (l'extension VS Code coupe à 60 s une initialisation que ses gestes
// réseau dépassaient). Mesuré sur le CLI 2.1.296 : en `async`, le texte brut n'atteint JAMAIS le
// contexte de l'assistant, la forme `hookSpecificOutput.additionalContext` l'atteint. Le contrat :
// sous `--contexte-json`, la sortie est UN objet JSON valide, l'événement est SessionStart, et le
// contexte porte TOUT le relevé texte — rien de perdu au passage — précédé de l'en-tête qui dit
// l'asynchronie. Sens rouge : une ligne du relevé absente du contexte, ou une sortie non JSON.
const sortieJson = !voudrait(1635, 1636) ? "" : execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", "--contexte-json"],
  { cwd: PILOT, encoding: "utf8", timeout: delaiSousCharge(120000), env: { ...process.env, FORGE_SANS_OBSERVATION: "1", FORGE_ROOT: racineParcTest } });

check("--contexte-json : la sortie est UN objet JSON SessionStart, sans texte autour", () => {
  let j;
  try { j = JSON.parse(sortieJson); } catch { throw new Error("sortie non JSON : " + sortieJson.slice(0, 200)); }
  const h = j && j.hookSpecificOutput;
  if (!h || h.hookEventName !== "SessionStart") throw new Error("hookSpecificOutput.hookEventName ≠ SessionStart");
  if (typeof h.additionalContext !== "string" || !h.additionalContext) throw new Error("additionalContext absent ou vide");
});

veut(2151);
// Deux lancements successifs diffèrent par construction sur des valeurs VIVANTES seulement : l'horodatage du relevé précédent (le
// premier lancement l'a écrit), une durée en millisecondes et, depuis TF-2151, les COMPTES que les lignes MS2 et le verdict d'
// `oracle-modeles-en-service` lisent dans les transcripts du poste (« 229 réponse(s) lues », « sur 400 fichier(s) ») : d'autres
// sessions les font grandir entre les deux lancements. Elles sont neutralisées, et rien d'autre : toute autre différence reste une perte.
const neutreAvant = (t) => t.replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z/g, "<horodatage>").replace(/\ben \d+ ms\b/g, "en <durée> ms");
// TF-2684 : la ligne « relectures d'intention » (essai D-23) lit les transcripts VIVANTS du poste, comme les comptes MS2 : son nombre de relectures, ses jetons
// et le « jour le plus chargé » grandissent entre deux lancements. Seuls ces trois chiffres sont neutralisés — l'essai, sa revue et le seuil restent lus.
const neutre = (t) => neutreAvant(t).replace(/\b\d+( réponse\(s\))/g, "<n>$1").replace(/\b(lue\(s\) sur )\d+( fichier\(s\))/g, "$1<n>$2")
  .replace(/: \d+ relecture\(s\), [\d ]+ jetons(?: ; jour le plus chargé \d{4}-\d{2}-\d{2} : [\d ]+ jetons)?/g, ": <n> relecture(s), <n> jetons");

check("TF-2151 rouge → vert — des comptes de transcripts qui ont grandi entre deux lancements ne comptent plus pour une perte du relevé", () => {
  const grandi = sortieOuverturePilot.replace(/\b(\d+)( réponse\(s\))/g, (_, n, s) => `${Number(n) + 7}${s}`).replace(/(lue\(s\) sur )(\d+)( fichier\(s\))/g, (_, a, n, s) => `${a}${Number(n) + 3}${s}`);
  if (grandi === sortieOuverturePilot) throw new Error("le relevé ne porte aucun compte de transcripts : le cas ne prouve rien (ligne MS2 absente ?)");
  const perdues = (a, b, f) => f(a).split(NL).map((l) => l.trimEnd()).filter(Boolean).filter((l) => !f(b).includes(l));
  if (!perdues(sortieOuverturePilot, grandi, neutreAvant).length) throw new Error("rouge perdu : l'ancienne neutralisation accepte déjà des comptes qui ont grandi");
  const apres = perdues(sortieOuverturePilot, grandi, neutre);
  if (apres.length) throw new Error(`${apres.length} ligne(s) encore perdue(s) après neutralisation, dont : ${apres[0].slice(0, 160)}`);
  // La borne : une AUTRE différence (une version servie qui change de nom) reste une perte.
  const autre = sortieOuverturePilot.replace(/claude-[a-z]+-\d+-\d+/, "claude-autre-9-9");
  if (autre !== sortieOuverturePilot && !perdues(sortieOuverturePilot, autre, neutre).length) throw new Error("une version servie qui change de nom n'est plus vue comme une perte");
});

veut(1635);
check("--contexte-json : le contexte porte TOUT le relevé texte, et l'en-tête d'asynchronie", () => {
  const ctx = neutre(JSON.parse(sortieJson).hookSpecificOutput.additionalContext);
  const manquantes = neutre(sortieOuverturePilot).split(NL).map((l) => l.trimEnd()).filter(Boolean).filter((l) => !ctx.includes(l));
  if (manquantes.length) throw new Error(`${manquantes.length} ligne(s) du relevé absente(s) du contexte, dont : ${manquantes[0].slice(0, 120)}`);
  if (!/hook SessionStart asynchrone/.test(ctx)) throw new Error("l'en-tête qui dit l'asynchronie manque");
});

veut(1635);
// TF-1635 (13/10/2026) — UN PRODUIT DONT LE HOOK D'OUVERTURE EST SYNCHRONE SE RÉPARE À L'OUVERTURE.
// Mesuré le 13/10 : 19 produits sur 19 portaient le hook synchrone à 240 s, que l'extension VS Code
// coupe à 60 s. Le hook, lancé sous cette forme, passe l'entrée en `async` + `--contexte-json`, garde
// le reste du fichier (permissions, autres hooks, CRLF, indentation) et rend la main aussitôt avec
// les règles de session. Sens rouge : sans la réparation, le réglage reste synchrone et le hook
// joue son relevé complet.
const { passerOuvertureEnAsync } = await import(new URL("./lib-ouverture-async.mjs", import.meta.url));
const SETTINGS_SYNC = JSON.stringify({
  permissions: { allow: ["Bash(npm test)"] },
  hooks: {
    SessionStart: [{ hooks: [{ type: "command", command: "node forge/hooks/factory.mjs ouverture --sans-readme", timeout: 240 }] }],
    Stop: [{ hooks: [{ type: "command", command: "node forge/hooks/factory.mjs restitution", timeout: 60 }] }],
  },
}, null, 4).replace(/\n/g, "\r\n") + "\r\n";

check("TF-1635 — le hook lancé en synchrone chez un produit passe son réglage en async et rend la main avec les gates", () => {
  const P = mkdtempSync(join(tmpdir(), "ouverture-async-"));
  mkdirSync(join(P, ".claude"), { recursive: true });
  const f = join(P, ".claude", "settings.json");
  writeFileSync(f, SETTINGS_SYNC, "utf8");
  const chargeAvant1 = facteurDeCharge();
  const t0 = Date.now();
  const sortie = joue(P);
  const duree = Date.now() - t0;
  const apres = readFileSync(f, "utf8");
  const j = JSON.parse(apres);
  const h = j.hooks.SessionStart[0].hooks[0];
  if (h.async !== true) throw new Error("le hook d'ouverture n'est pas passé en async");
  if (!/--contexte-json/.test(h.command)) throw new Error("--contexte-json manque à la commande");
  if (j.permissions.allow[0] !== "Bash(npm test)" || j.hooks.Stop[0].hooks[0].timeout !== 60) throw new Error("le reste du réglage a été touché");
  if (!apres.includes("\r\n    \"hooks\"")) throw new Error("fins de ligne ou indentation du produit perdues");
  if (!/## Gates actifs dans cette session \(R-44\)/.test(sortie)) throw new Error("les gates de session manquent à la sortie");
  if (/## Fraîcheur|## Héritage/.test(sortie)) throw new Error("le relevé complet a été joué au lieu de rendre la main");
  const borne1 = borneSousCharge(20000, Math.max(chargeAvant1, facteurDeCharge()));   // TF-2511
  if (duree > borne1) throw new Error(`rendu en ${duree} ms, au-delà de ${borne1} ms (20 s au repos, à l'échelle de la charge mesurée par le témoin)`);
  if (passerOuvertureEnAsync(f).etat !== "deja") throw new Error("une seconde passe n'est pas idempotente");
});

check("TF-1635 — sens rouge et bords : réglage sans hook de la factory, illisible ou absent, jamais réécrit", () => {
  const P = mkdtempSync(join(tmpdir(), "ouverture-async-bords-"));
  const f = join(P, "settings.json");
  if (passerOuvertureEnAsync(f).etat !== "absent") throw new Error("fichier absent non reconnu");
  writeFileSync(f, "{ pas du json", "utf8");
  if (passerOuvertureEnAsync(f).etat !== "illisible" || readFileSync(f, "utf8") !== "{ pas du json") throw new Error("fichier illisible réécrit");
  const autre = JSON.stringify({ hooks: { SessionStart: [{ hooks: [{ command: "node mon-hook.mjs", timeout: 30 }] }] } });
  writeFileSync(f, autre, "utf8");
  if (passerOuvertureEnAsync(f).etat !== "sans_hook" || readFileSync(f, "utf8") !== autre) throw new Error("un hook étranger à la factory a été touché");
  writeFileSync(f, SETTINGS_SYNC, "utf8");
  const avant = JSON.parse(readFileSync(f, "utf8")).hooks.SessionStart[0].hooks[0];
  if (avant.async === true) throw new Error("témoin rouge mal construit : déjà async");
});

veut(1755);
// ---- TF-1755 (15/10/2026) : TOUTE ENTRÉE DU GABARIT QUI MANQUE AU PRODUIT S'Y AJOUTE À L'OUVERTURE --
// Mesuré le 15/10 sur 21 produits : publication-hebergee câblé chez 2, droits-accordes chez 2. Vert : un
// produit qui porte le lanceur reçoit chaque entrée absente du gabarit, sans perdre ses hooks, ses
// permissions ni ses délais, sans doublon, et une exclusion déclarée est respectée. Rouge : un produit
// sans lanceur n'est pas touché ; une seconde passe n'ajoute rien.
const { fusionnerHooksDuGabarit } = await import(new URL("./lib-ouverture-async.mjs", import.meta.url));
const GABARIT_SETTINGS = join(PILOT, "gabarits", "settings-produit.json");
const nomsDe = (j) => Object.values(j.hooks || {}).flat().flatMap((g) => g.hooks || [])
  .map((h) => (String(h.command).match(/forge\/hooks\/factory\.mjs"?\s+([\w-]+)/) || [])[1]).filter(Boolean); // TF-1903 : chemin ancré entre guillemets
const nomsGabarit = nomsDe(JSON.parse(readFileSync(GABARIT_SETTINGS, "utf8")));
const SETTINGS_ANCIEN = JSON.stringify({
  permissions: { allow: ["Bash(npm test)"] },
  _hooks_factory_exclus: [{ commande: "forge/hooks/factory.mjs droits-accordes", motif: "aucun script d'infrastructure dans ce produit" }],
  hooks: {
    SessionStart: [{ matcher: "startup|resume", hooks: [{ type: "command", command: "node forge/hooks/factory.mjs ouverture --sans-readme --contexte-json", timeout: 240, async: true }] }],
    Stop: [{ hooks: [{ type: "command", command: "node forge/hooks/factory.mjs restitution", timeout: 90 }] }],
    PostToolUse: [{ matcher: "Write|Edit|MultiEdit", hooks: [{ type: "command", command: "node scripts/mon-hook.mjs", timeout: 5 }, { type: "command", command: "node forge/hooks/factory.mjs page-html", timeout: 90 }] }],
  },
}, null, 2).replace(/\n/g, "\r\n") + "\r\n";

check("TF-1755 — fusion : chaque entrée absente du gabarit ajoutée, rien de retiré ni modifié, exclusion respectée, idempotente", () => {
  const P = mkdtempSync(join(tmpdir(), "ouverture-fusion-"));
  const f = join(P, "settings.json");
  writeFileSync(f, SETTINGS_ANCIEN, "utf8");
  const r = fusionnerHooksDuGabarit(f, GABARIT_SETTINGS);
  const apres = readFileSync(f, "utf8");
  const j = JSON.parse(apres);
  const noms = nomsDe(j);
  const attendus = nomsGabarit.filter((n) => n !== "droits-accordes");
  const manquent = attendus.filter((n) => !noms.includes(n));
  if (r.etat !== "corrige" || manquent.length) throw new Error(`état ${r.etat}, manquent : ${manquent.join(", ")}`);
  if (noms.includes("droits-accordes")) throw new Error("l'exclusion déclarée n'est pas respectée");
  // TF-1736 (15/10/2026) : un même hook peut servir deux événements (`reprise` à l'ouverture et en fin de
  // tour) ; le doublon se juge par ÉVÉNEMENT, l'unité où la fusion décide de la présence d'une entrée.
  const parEvenement = Object.entries(j.hooks).flatMap(([ev, gs]) => (gs || []).flatMap((g) => (g.hooks || [])
    .map((h) => (String(h.command || "").match(/factory\.mjs"?\s+([a-z-]+)/) || [])[1]).filter(Boolean).map((n) => `${ev}:${n}`)));
  if (parEvenement.length !== new Set(parEvenement).size) throw new Error(`doublon : ${parEvenement.join(", ")}`);
  if (j.permissions.allow[0] !== "Bash(npm test)" || j.hooks.Stop[0].hooks[0].timeout !== 90) throw new Error("un réglage du produit a été modifié");
  if (!j.hooks.PostToolUse[0].hooks.some((h) => h.command === "node scripts/mon-hook.mjs")) throw new Error("le hook propre au produit a disparu");
  if (!j.hooks.PostToolUse[0].hooks.some((h) => /factory\.mjs"? ecriture/.test(h.command))) throw new Error("l'entrée ajoutée ne rejoint pas le groupe de même matcher"); // TF-1903 : ajoutée sous la forme ancrée du gabarit
  if (!apres.includes("\r\n  \"hooks\"")) throw new Error("fins de ligne ou indentation du produit perdues");
  if (fusionnerHooksDuGabarit(f, GABARIT_SETTINGS).etat !== "deja") throw new Error("une seconde passe n'est pas idempotente");
});

veut(2185);
// ---- TF-2185 (05/11/2026) : UNE ENTRÉE PRÉSENTE DONT LE GABARIT A ÉLARGI LE MATCHER S'ÉLARGIT -----------
// Mesuré le 05/11 : `lecons` restait sur `Bash|PowerShell|Write|Edit|MultiEdit` chez le produit du poste qui
// le portait, après que le gabarit l'a passé à `…|Agent|Task` (TF-1947). Vert : seule, l'entrée prend le
// matcher du gabarit ; dans un groupe mêlé, elle seule en sort et le hook du produit garde son matcher.
// Rouge : un matcher que le produit a rendu différent n'est pas touché ; une seconde passe n'ajoute rien.
check("TF-2185 — fusion : matcher élargi par le gabarit porté à l'entrée présente, jamais rétréci ni dupliqué", () => {
  const mG = JSON.parse(readFileSync(GABARIT_SETTINGS, "utf8")).hooks.PreToolUse
    .find((g) => g.hooks.some((h) => /factory\.mjs"?\s+lecons\b/.test(h.command))).matcher;
  const ANCIEN = "Bash|PowerShell|Write|Edit|MultiEdit";
  if (!mG.split("|").includes("Agent") || mG === ANCIEN) throw new Error(`témoin mal construit : matcher du gabarit ${mG}`);
  const lecons = { type: "command", command: 'node "${CLAUDE_PROJECT_DIR}/forge/hooks/factory.mjs" lecons', timeout: 10 };
  const mien = { type: "command", command: "node scripts/mon-hook.mjs", timeout: 5 };
  const joueCas = (groupes) => {
    const f = join(mkdtempSync(join(tmpdir(), "ouverture-elargir-")), "settings.json");
    writeFileSync(f, JSON.stringify({ hooks: { PreToolUse: groupes } }, null, 2), "utf8");
    const r = fusionnerHooksDuGabarit(f, GABARIT_SETTINGS);
    const gs = JSON.parse(readFileSync(f, "utf8")).hooks.PreToolUse;
    const porteurs = gs.filter((g) => g.hooks.some((h) => /factory\.mjs"?\s+lecons\b/.test(h.command)));
    if (porteurs.length !== 1 || porteurs[0].hooks.filter((h) => /lecons/.test(h.command)).length !== 1) throw new Error("lecons absent ou en double");
    if (fusionnerHooksDuGabarit(f, GABARIT_SETTINGS).etat !== "deja") throw new Error("une seconde passe n'est pas idempotente");
    return { r, gs, porteur: porteurs[0] };
  };
  const seul = joueCas([{ matcher: ANCIEN, hooks: [{ ...lecons }] }]);
  if (seul.porteur.matcher !== mG || !(seul.r.elargis || []).includes("lecons")) throw new Error(`entrée seule : matcher ${seul.porteur.matcher}, élargies ${JSON.stringify(seul.r.elargis)}`);
  const mele = joueCas([{ matcher: ANCIEN, hooks: [{ ...mien }, { ...lecons }] }]);
  const groupeMien = mele.gs.find((g) => g.hooks.some((h) => h.command === mien.command));
  if (mele.porteur.matcher !== mG || groupeMien?.matcher !== ANCIEN || groupeMien.hooks.length !== 1) throw new Error("groupe mêlé : le hook du produit a changé de matcher ou lecons n'en est pas sorti");
  const PROPRE = "Bash|PowerShell|Write|Edit|MultiEdit|Read";
  const propre = joueCas([{ matcher: PROPRE, hooks: [{ ...lecons }] }]);
  if (propre.porteur.matcher !== PROPRE || (propre.r.elargis || []).length) throw new Error("un matcher propre au produit a été réécrit");
});

veut(1755);
check("TF-1755 — par le hook d'ouverture : produit muni du lanceur complété et le geste DIT ; produit sans lanceur intact", () => {
  const avec = mkdtempSync(join(tmpdir(), "ouverture-fusion-hook-"));
  mkdirSync(join(avec, ".claude"), { recursive: true });
  mkdirSync(join(avec, "forge", "hooks"), { recursive: true });
  writeFileSync(join(avec, "forge", "hooks", "factory.mjs"), "// lanceur jouet\n", "utf8");
  writeFileSync(join(avec, ".claude", "settings.json"), SETTINGS_ANCIEN, "utf8");
  const s = joue(avec);
  if (!/## Câblage des hooks de la factory \(TF-1755\)/.test(s) || !/remisage/.test(s)) throw new Error("le geste n'est pas dit dans le relevé");
  if (!nomsDe(JSON.parse(readFileSync(join(avec, ".claude", "settings.json"), "utf8"))).includes("remisage")) throw new Error("entrée remisage non ajoutée");
  const sans = mkdtempSync(join(tmpdir(), "ouverture-fusion-sans-"));
  mkdirSync(join(sans, ".claude"), { recursive: true });
  writeFileSync(join(sans, ".claude", "settings.json"), SETTINGS_ANCIEN, "utf8");
  const s2 = joue(sans);
  if (readFileSync(join(sans, ".claude", "settings.json"), "utf8") !== SETTINGS_ANCIEN || /TF-1755/.test(s2)) throw new Error("un produit sans lanceur a été touché");
});

veut(1903);
// ---- TF-1903 (21/10/2026) : LA COMMANDE RELATIVE DU LANCEUR S'ANCRE EN PLACE À L'OUVERTURE ------------------
// Rejoué le 21/10 dans une session réelle : après `cd sub`, `node forge/hooks/factory.mjs <nom>` ne se trouve plus
// (MODULE_NOT_FOUND) et le hook se tait ; `node "${CLAUDE_PROJECT_DIR}/forge/hooks/factory.mjs" <nom>` se déclenche.
// Vert : un produit à l'ancienne commande la voit réécrite en place — mêmes noms et options, aucune entrée de plus
// (jamais les deux formes), permissions, hook propre et délais intacts, seconde passe sans effet. Rouge : un hook
// étranger, une commande déjà ancrée ou absolue ne sont pas touchés ; un fichier illisible n'est pas réécrit.
const { ancrerCommandesFactory } = await import(new URL("./lib-ouverture-async.mjs", import.meta.url));
const commandesDe = (j) => Object.values(j.hooks || {}).flat().flatMap((g) => g.hooks || []).map((h) => String(h.command || ""));

check("TF-1903 — ancrage : fusion puis ancrage d'un produit à l'ancienne commande relative, sans doublon, réglages intacts, idempotent", () => {
  const P = mkdtempSync(join(tmpdir(), "ouverture-ancrage-"));
  const f = join(P, "settings.json");
  writeFileSync(f, SETTINGS_ANCIEN, "utf8");
  fusionnerHooksDuGabarit(f, GABARIT_SETTINGS);
  const r = ancrerCommandesFactory(f);
  const apres = readFileSync(f, "utf8");
  const j = JSON.parse(apres);
  const cmds = commandesDe(j);
  if (r.etat !== "corrige" || !["ouverture", "restitution", "page-html"].every((n) => r.ancres.includes(n))) throw new Error(`état ${r.etat}, ancrés : ${r.ancres.join(", ")}`);
  const relatives = cmds.filter((c) => /^node forge\/hooks\/factory\.mjs/.test(c));
  if (relatives.length) throw new Error(`commande(s) restée(s) relative(s) : ${relatives.join(" ; ")}`);
  if (!cmds.includes('node "${CLAUDE_PROJECT_DIR}/forge/hooks/factory.mjs" ouverture --sans-readme --contexte-json')) throw new Error("options de l'ouverture perdues à l'ancrage");
  const parEvenement = Object.entries(j.hooks).flatMap(([ev, gs]) => (gs || []).flatMap((g) => (g.hooks || [])
    .map((h) => (String(h.command || "").match(/factory\.mjs"?\s+([a-z-]+)/) || [])[1]).filter(Boolean).map((n) => `${ev}:${n}`)));
  if (parEvenement.length !== new Set(parEvenement).size) throw new Error(`doublon après fusion et ancrage : ${parEvenement.join(", ")}`);
  if (j.permissions.allow[0] !== "Bash(npm test)" || j.hooks.Stop[0].hooks[0].timeout !== 90) throw new Error("un réglage du produit a été modifié");
  if (!cmds.includes("node scripts/mon-hook.mjs")) throw new Error("le hook propre au produit a été touché");
  if (!apres.includes("\r\n  \"hooks\"")) throw new Error("fins de ligne ou indentation du produit perdues");
  if (ancrerCommandesFactory(f).etat !== "deja" || fusionnerHooksDuGabarit(f, GABARIT_SETTINGS).etat !== "deja") throw new Error("une seconde passe n'est pas idempotente");
});

check("TF-1903 — sens rouge et bords : hook étranger, commande ancrée ou absolue intacts ; illisible ou absent jamais réécrit", () => {
  const P = mkdtempSync(join(tmpdir(), "ouverture-ancrage-bords-"));
  const f = join(P, "settings.json");
  if (ancrerCommandesFactory(f).etat !== "absent") throw new Error("fichier absent non reconnu");
  writeFileSync(f, "{ pas du json", "utf8");
  if (ancrerCommandesFactory(f).etat !== "illisible" || readFileSync(f, "utf8") !== "{ pas du json") throw new Error("fichier illisible réécrit");
  const intact = JSON.stringify({ hooks: { Stop: [{ hooks: [{ command: "node scripts/mon-hook.mjs" }, { command: 'node "${CLAUDE_PROJECT_DIR}/forge/hooks/factory.mjs" restitution' }] }],
    UserPromptSubmit: [{ hooks: [{ command: 'node "C:/dev/Produit-X/forge/hooks/factory.mjs" lexique' }] }] } });
  writeFileSync(f, intact, "utf8");
  if (ancrerCommandesFactory(f).etat !== "deja" || readFileSync(f, "utf8") !== intact) throw new Error("une commande étrangère, ancrée ou absolue a été touchée");
  // Témoin rouge : la commande relative est bien celle qui est réécrite.
  writeFileSync(f, JSON.stringify({ hooks: { Stop: [{ hooks: [{ command: "node forge/hooks/factory.mjs restitution" }] }] } }), "utf8");
  const r = ancrerCommandesFactory(f);
  if (r.etat !== "corrige" || commandesDe(JSON.parse(readFileSync(f, "utf8")))[0] !== 'node "${CLAUDE_PROJECT_DIR}/forge/hooks/factory.mjs" restitution') throw new Error(`témoin rouge non ancré : ${JSON.stringify(r)}`);
});

check("TF-1903 — par le hook d'ouverture : l'ancrage est fait et DIT chez un produit muni du lanceur, rien chez un produit sans lanceur", () => {
  const avec = mkdtempSync(join(tmpdir(), "ouverture-ancrage-hook-"));
  mkdirSync(join(avec, ".claude"), { recursive: true });
  mkdirSync(join(avec, "forge", "hooks"), { recursive: true });
  writeFileSync(join(avec, "forge", "hooks", "factory.mjs"), "// lanceur jouet\n", "utf8");
  writeFileSync(join(avec, ".claude", "settings.json"), SETTINGS_ANCIEN, "utf8");
  const s = joue(avec);
  if (!/## Câblage des hooks de la factory \(TF-1903\)/.test(s) || !/ancrée\(s\) sur la racine du projet/.test(s)) throw new Error("l'ancrage n'est pas dit dans le relevé");
  if (commandesDe(JSON.parse(readFileSync(join(avec, ".claude", "settings.json"), "utf8"))).some((c) => /^node forge\/hooks\/factory\.mjs/.test(c))) throw new Error("commande relative restée chez un produit muni du lanceur");
  const sans = mkdtempSync(join(tmpdir(), "ouverture-ancrage-sans-"));
  mkdirSync(join(sans, ".claude"), { recursive: true });
  writeFileSync(join(sans, ".claude", "settings.json"), SETTINGS_ANCIEN, "utf8");
  const s2 = joue(sans);
  if (readFileSync(join(sans, ".claude", "settings.json"), "utf8") !== SETTINGS_ANCIEN || /TF-1903/.test(s2)) throw new Error("un produit sans lanceur a été touché");
});

veut(1942);
// ---- TF-1942 (21/10/2026) : LES PERMISSIONS D'UN PRODUIT SURVIVENT À L'OUVERTURE, ET LE RELEVÉ LE DIT ---------
// Le fait : la phrase « Si l'un d'eux portait une modification locale, elle a été écrasée » ne nommait pas ce
// qu'elle visait ; Produit-73 a cru son `.claude/settings.json` écrasé et renoncé à poser la règle de sécurité
// exigée par son client. Vert : un produit muni du lanceur, aux permissions `allow`, `ask`, `deny`, `defaultMode`
// (forme de l'étude 20261021, option O2), ouvert par le hook complet : permissions identiques octet pour octet
// après fusion, ancrage et recopie ; le relevé ne dit écrasés que les fichiers « remplacé » et dit
// `.claude/settings.json` jamais recopié. Rouge : l'ancienne phrase, qui ne nommait rien, n'est plus émise, et
// `.claude/settings.json` ne figure jamais parmi les fichiers recopiés.
check("TF-1942 — permissions allow, ask, deny et defaultMode d'un produit intactes après l'ouverture ; le relevé ne vise que les fichiers remplacés", () => {
  const P = mkdtempSync(join(tmpdir(), "ouverture-permissions-"));
  mkdirSync(join(P, ".claude"), { recursive: true });
  mkdirSync(join(P, "forge", "hooks"), { recursive: true });
  writeFileSync(join(P, "forge", "hooks", "factory.mjs"), "// lanceur jouet, périmé : la recopie le remplace\n", "utf8");
  const permissions = {
    defaultMode: "default",
    disableBypassPermissionsMode: "disable",
    allow: ["Bash(npm test)", "Read(./src/**)"],
    ask: ["Bash(git commit *)", "Bash(git push *)", "PowerShell(git commit *)", "PowerShell(git push *)"],
    deny: ["Read(./.env)", "Bash(rm -rf *)"],
  };
  writeFileSync(join(P, ".claude", "settings.json"), JSON.stringify({ ...JSON.parse(SETTINGS_ANCIEN), permissions }, null, 2) + "\n", "utf8");
  const s = joue(P);
  const apres = JSON.parse(readFileSync(join(P, ".claude", "settings.json"), "utf8"));
  if (JSON.stringify(apres.permissions) !== JSON.stringify(permissions)) throw new Error(`permissions modifiées : ${JSON.stringify(apres.permissions)}`);
  if (readFileSync(join(P, "forge", "hooks", "factory.mjs"), "utf8") !== readFileSync(join(PILOT, "gabarits", "hooks-factory.mjs"), "utf8")) throw new Error("témoin mal construit : le lanceur périmé n'a pas été remplacé");
  if (!/forge\/hooks\/factory\.mjs — remplacé depuis/.test(s)) throw new Error("le fichier remplacé n'est pas listé");
  if (!/des \d+ fichier\(s\) « remplacé » ci-dessus, et d'eux seuls, a été écrasée/.test(s)) throw new Error("l'écrasement n'est pas borné aux fichiers remplacés");
  if (!/Rien d'autre n'est recopié : `\.claude\/settings\.json` \(permissions `allow`, `ask`, `deny`, `defaultMode`/.test(s)) throw new Error("le relevé ne dit pas que settings.json n'est jamais recopié");
  if (/Si l'un d'eux portait une modification locale, elle a été écrasée/.test(s)) throw new Error("l'ancienne phrase, qui ne nommait rien, est encore émise");
  if (/^\s*- \.claude\/settings\.json — (remplacé|créé) depuis/m.test(s)) throw new Error("settings.json listé parmi les fichiers recopiés");
});

veut(2408);
// ---- TF-2408 (14/11/2026) : LA RECOPIE DU LANCEUR NE RETIRE PAS UN NOM DE HOOK QUE LE GABARIT NE PORTE PAS ---------
// Le fait : le 10/11/2026, la recopie de gabarits/hooks-factory.mjs a retiré chez un produit le nom `fichiers-env` posé par l'autre poste ;
// le hook de sécurité sautait en exit 0. Rouge : un lanceur qui déclare un nom qu'aucune version du gabarit ne déclare n'est PAS écrasé,
// et l'ouverture le dit. Vert : un lanceur périmé qui ne déclare que des noms déjà portés par le gabarit est recopié, comme avant.
check("TF-2408 — un lanceur qui déclare un nom de hook absent du gabarit n'est pas écrasé et l'ouverture le dit ; un lanceur périmé aux noms connus est recopié", () => {
  const gabarit = readFileSync(join(PILOT, "gabarits", "hooks-factory.mjs"), "utf8");
  const NOMS = /const NOMS = new Set\(\[([^\]]*)\]\)/;
  const m = NOMS.exec(gabarit);
  if (!m || !/"fichiers-env"/.test(m[1])) throw new Error("témoin mal construit : le gabarit ne déclare pas fichiers-env");
  const avecNom = gabarit.replace(NOMS, (tout, noms) => `const NOMS = new Set([${noms}, "hook-pose-par-le-produit"])`);
  const sansConnu = gabarit.replace(NOMS, (tout, noms) => `const NOMS = new Set([${noms.replace(/,\s*"fichiers-env"/, "")}])`);
  if (avecNom === gabarit || sansConnu === gabarit) throw new Error("témoin mal construit : le lanceur d'essai ne diffère pas du gabarit");
  const produit = (nom, lanceur) => {
    const P = mkdtempSync(join(tmpdir(), `ouverture-noms-${nom}-`));
    mkdirSync(join(P, ".claude"), { recursive: true });
    mkdirSync(join(P, "forge", "hooks"), { recursive: true });
    writeFileSync(join(P, "forge", "hooks", "factory.mjs"), lanceur, "utf8");
    writeFileSync(join(P, ".claude", "settings.json"), SETTINGS_ANCIEN, "utf8");
    return P;
  };
  const P1 = produit("inconnu", avecNom);
  const s1 = joue(P1);
  if (readFileSync(join(P1, "forge", "hooks", "factory.mjs"), "utf8") !== avecNom) throw new Error("rouge : le lanceur qui déclare un nom absent du gabarit a été écrasé, le nom est perdu");
  if (!/non recopié : forge\/hooks\/factory\.mjs — déclare le\(s\) nom\(s\) de hook « hook-pose-par-le-produit »/.test(s1)) throw new Error(`l'ouverture ne dit pas le nom : ${s1.slice(0, 600)}`);
  if (/forge\/hooks\/factory\.mjs — remplacé depuis/.test(s1)) throw new Error("le lanceur est listé comme remplacé alors qu'il ne l'a pas été");
  const P2 = produit("connus", sansConnu);
  const s2 = joue(P2);
  if (readFileSync(join(P2, "forge", "hooks", "factory.mjs"), "utf8") !== gabarit) throw new Error("vert : un lanceur périmé aux noms connus du gabarit n'a pas été recopié");
  if (!/forge\/hooks\/factory\.mjs — remplacé depuis/.test(s2) || /non recopié : forge\/hooks\/factory\.mjs/.test(s2)) throw new Error("vert : la recopie du lanceur périmé n'est pas dite comme telle");
});
// ---- TF-1758 et TF-1760 (15/10/2026) : LOTS NON REMIS ET SORT DES RETOURS, À L'OUVERTURE DU PRODUIT --
// Vert : un lot `a_remettre` de plus de 24 h, jamais parvenu au pilot, est NOMMÉ ; les TF du registre qui
// désignent le produit (par son pseudonyme, retrouvé par une table jetable) sont comptés, et la seconde
// ouverture dit ce qui a été clos depuis la première. Rouge : un lot « remis le … » et un lot `a_remettre`
// de moins de 24 h ne sont pas nommés ; aucun autre nom que le pseudonyme du produit n'est imprimé.
if (veut(1758, 1760)) {
  const { utimesSync } = await import("node:fs");
  const P = join(mkdtempSync(join(tmpdir(), "ouverture-retours-")), "ProduitJouetZZ");
  const retours = join(P, "forge", "retours");
  mkdirSync(retours, { recursive: true });
  execFileSync("git", ["init", "-q"], { cwd: P });
  const lotVieux = join(retours, "ProduitJouetZZ - RETOURS - 20260901a.md");
  writeFileSync(lotVieux, "# lot\n\n- **Statut** : a_remettre\n", "utf8");
  const ilYa = (Date.now() - 20 * 86400000) / 1000;
  utimesSync(lotVieux, ilYa, ilYa);
  writeFileSync(join(retours, "ProduitJouetZZ - RETOURS - 20260902a.md"), "# lot\n\n- **Statut** : remis le 2026-09-03\n", "utf8");
  utimesSync(join(retours, "ProduitJouetZZ - RETOURS - 20260902a.md"), ilYa, ilYa);
  const auj = new Date(); const jour = `${auj.getFullYear()}${String(auj.getMonth() + 1).padStart(2, "0")}${String(auj.getDate()).padStart(2, "0")}`;
  writeFileSync(join(retours, `ProduitJouetZZ - RETOURS - ${jour}a.md`), "# lot\n\n- **Statut** : a_remettre\n", "utf8");
  const T2 = mkdtempSync(join(tmpdir(), "ouverture-retours-tables-"));
  writeFileSync(join(T2, "noms.json"), JSON.stringify({ noms: [], identifiants: [], sigles: [], pseudonymes: {} }), "utf8");
  writeFileSync(join(T2, "produits.json"), JSON.stringify({ produits: { ProduitJouetZZ: "Produit-64" } }), "utf8");
  const env = { ...process.env, FORGE_NOMS_INTERDITS: join(T2, "noms.json"), FORGE_PRODUITS_PSEUDO: join(T2, "produits.json") };
  const jouer = () => execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", "--pilot", PILOT], { cwd: P, encoding: "utf8", timeout: delaiSousCharge(120000), env });
  const chargeAvant2 = facteurDeCharge();
  const t0 = Date.now();
  const s1 = jouer();
  const duree = Date.now() - t0;
  const s2 = jouer();
  const section = (s, t) => (s.split(t)[1] || "").split("\n## ")[0];
  check("TF-1758 — un lot « a_remettre » de plus de 24 h, jamais parvenu, est nommé ; le lot remis et le lot du jour ne le sont pas", () => {
    const l = section(s1, "## Lots de retours restés « a_remettre »");
    if (!/JAMAIS parvenu/.test(l) || !/20260901a/.test(l)) throw new Error(`lot non nommé : ${l.slice(0, 200) || "(section absente)"}`);
    if (/20260902a/.test(l) || new RegExp(`${jour}a`).test(l)) throw new Error("un lot remis ou du jour est nommé à tort");
  });
  check("TF-1760 — les TF du produit, retrouvés par son pseudonyme, sont comptés ; la seconde ouverture dit ce qui a été clos depuis", () => {
    const v1 = section(s1, "## Vos retours au registre du pilot (TF-1760)");
    if (!/TF désignent ce produit au registre public \(pseudonyme : Produit-64\)/.test(v1)) throw new Error(`section : ${v1.slice(0, 200) || "(absente)"}`);
    if (/depuis votre ouverture précédente/.test(v1)) throw new Error("première ouverture : rien ne devrait être dit « depuis »");
    if (!/depuis votre ouverture précédente/.test(section(s2, "## Vos retours au registre du pilot (TF-1760)"))) throw new Error("la seconde ouverture ne situe pas les clôtures");
  });
  check(`TF-1758/TF-1760 — le relevé du produit reste sous 20 s (mesuré : ${duree} ms, sans bootstrap)`, () => {
    const borne = borneSousCharge(20000, Math.max(chargeAvant2, facteurDeCharge()));   // TF-2511
    if (duree > borne) throw new Error(`${duree} ms, au-delà de ${borne} ms (20 s au repos, à l'échelle de la charge mesurée par le témoin)`);
  });
}

// ---- TF-1988 (29/10/2026, lot Produit-85 20261024a, RP-3) : LES RETOURS DU LEDGER RESTÉS SANS LOT ------------
// Le 24/10, cinq entrées `type: retour` du ledger d'un produit n'avaient jamais été compilées en lot, et aucune ouverture
// ne l'avait dit. Vert : une entrée `retour` de plus de 24 h qu'aucun lot ne cite par son seq est NOMMÉE, et sa classe est
// dite inconnue quand le référentiel du pilot ne la porte pas. Rouge : une entrée citée par un lot (liste ou plage), une
// entrée de moins de 24 h, une entrée qui n'est pas un retour, une entrée portant son lot ne sont pas nommées ; un lot qui
// cite tout fait disparaître la section (le remède se joue).
if (veut(1988)) {
  const P = join(mkdtempSync(join(tmpdir(), "ouverture-ledger-")), "ProduitJouetYY");
  mkdirSync(join(P, "forge", "retours"), { recursive: true });
  execFileSync("git", ["init", "-q"], { cwd: P });
  const il = (jours) => new Date(Date.now() - jours * 86400000).toISOString();
  const entrees = [
    { seq: 1, ts: il(30), type: "run_open" },
    { seq: 2, ts: il(10), type: "retour", classe: "classe-inexistante-zz", resume: "friction A" },
    { seq: 3, ts: il(10), type: "retour", classe: "gate-cout-invite-au-contournement", resume: "friction B" },
    { seq: 4, ts: il(10), type: "retour", resume: "friction C" },
    { seq: 5, ts: il(10), type: "retour", resume: "friction D" },
    { seq: 6, ts: il(0.05), type: "retour", classe: "classe-recente-zz", resume: "friction E, de moins de 24 h" },
    { seq: 7, ts: il(10), type: "retour", lot: "ProduitJouetYY - RETOURS - 20261001a", resume: "friction F, qui porte son lot" },
    { seq: 8, ts: il(10), type: "reponse_humain", resume: "pas un retour" },
  ];
  writeFileSync(join(P, "forge", "ledger.jsonl"), entrees.map((e) => JSON.stringify(e)).join("\n") + "\n", "utf8");
  const lot = join(P, "forge", "retours", "ProduitJouetYY - RETOURS - 20261001a.md");
  writeFileSync(lot, "# lot\n\n- **Références ledger** : `forge\\ledger.jsonl` seq 3 et 4 (entrées `type: retour`)\n- **Statut** : remis le 2026-10-02\n", "utf8");
  const section = (s) => (s.split("## Retours du ledger restés sans lot, plus de")[1] || "").split("\n## ")[0];
  const s1 = joue(P);
  check("TF-1988 — les entrées `retour` du ledger de plus de 24 h qu'aucun lot ne cite sont nommées, et elles seules", () => {
    const l = section(s1);
    if (!/2 entrée\(s\)/.test(l) || !/seq 2, 5 \(la plus ancienne : 10 j\)/.test(l)) throw new Error(`section : ${l.slice(0, 300) || "(absente)"}`);
    if (/seq [^\n]*\b(3|4|6|7|8)\b/.test(l.split("\n")[1] || "")) throw new Error("une entrée citée, récente, déjà compilée ou qui n'est pas un retour est nommée");
  });
  check("TF-1988 — une classe que le référentiel du pilot ne connaît pas est dite, une classe connue ne l'est pas", () => {
    const l = section(s1);
    if (!/1 d'entre elles portent une classe que le référentiel du pilot ne connaît pas \(seq 2 : « classe-inexistante-zz »\)/.test(l)) throw new Error(`classe non dite : ${l.slice(0, 400)}`);
    if (/gate-cout-invite/.test(l)) throw new Error("une classe connue est accusée");
  });
  check("TF-1988 — le remède se joue : un lot qui cite les entrées (plage « seq 2 à 5 ») fait disparaître la section", () => {
    writeFileSync(lot, "# lot\n\n- **Références ledger** : `forge\\ledger.jsonl` seq 2 à 5\n- **Statut** : remis le 2026-10-02\n", "utf8");
    const s2 = joue(P);
    if (/Retours du ledger restés sans lot/.test(s2)) throw new Error("la section persiste alors que le lot cite toutes les entrées");
  });
  check("TF-1988 — rien n'est écrit chez le produit (lecture seule)", () => {
    const apres = readFileSync(join(P, "forge", "ledger.jsonl"), "utf8");
    if (apres !== entrees.map((e) => JSON.stringify(e)).join("\n") + "\n") throw new Error("le ledger a été modifié");
  });
}

// ---- TF-2260 (06/11/2026) : LE JOURNAL HORS RUN COMPTE AUSSI --------------------------------------------------------
// Hors run, `ledger.py` inscrit un retour à `forge/hors-run.jsonl` (TF-2223) ; aucun contrôle de lot ne le lisait, la compilation restait à la session qui ferme un
// run. Vert : un produit SANS ledger de run mais avec un journal hors run voit ses retours de plus de 24 h, non cités par un lot, nommés dans leur section
// (« hors-run seq n ») ; un lot qui cite « forge/hors-run.jsonl seq 1 » les retire. Rouge : un seq cité pour le ledger ne retire pas le même numéro du journal
// hors run (et inversement), une entrée récente, une entrée qui n'est pas un retour, une entrée portant son lot ne sont pas nommées ; rien n'est écrit chez le produit.
{
  const P = join(mkdtempSync(join(tmpdir(), "ouverture-hors-run-")), "ProduitJouetHR");
  mkdirSync(join(P, "forge", "retours"), { recursive: true });
  execFileSync("git", ["init", "-q"], { cwd: P });
  const il = (jours) => new Date(Date.now() - jours * 86400000).toISOString();
  const horsRun = [
    { seq: 1, ts: il(9), type: "retour", hors_run: true, resume: "friction A hors run" },
    { seq: 2, ts: il(9), type: "retour", hors_run: true, resume: "friction B hors run" },
    { seq: 3, ts: il(9), type: "question_humain", hors_run: true, resume: "pas un retour" },
    { seq: 4, ts: il(0.05), type: "retour", hors_run: true, resume: "friction C, de moins de 24 h" },
    { seq: 5, ts: il(9), type: "retour", hors_run: true, lot: "ProduitJouetHR - RETOURS - 20261001a", resume: "friction D, qui porte son lot" },
  ];
  const brutHr = horsRun.map((e) => JSON.stringify(e)).join("\n") + "\n";
  writeFileSync(join(P, "forge", "hors-run.jsonl"), brutHr, "utf8");
  const lot = join(P, "forge", "retours", "ProduitJouetHR - RETOURS - 20261001a.md");
  writeFileSync(lot, "# lot\n\n- **Références ledger** : `forge\\ledger.jsonl` seq 1 et 2 (entrées `type: retour`)\n- **Statut** : remis le 2026-10-02\n", "utf8");
  const sectionHr = (s) => (s.split("## Retours du journal hors run restés sans lot, plus de")[1] || "").split("\n## ")[0];
  const s1 = joue(P);
  check("TF-2260 — sans ledger de run, les retours du journal hors run de plus de 24 h qu'aucun lot ne cite sont nommés (un lot qui cite « ledger seq 1 et 2 » ne les retire pas)", () => {
    const l = sectionHr(s1);
    if (!/2 entrée\(s\)/.test(l) || !/hors-run seq 1, 2 \(la plus ancienne : 9 j\)/.test(l)) throw new Error(`section : ${l.slice(0, 400) || "(absente)"}`);
    if (/hors-run seq [^\n]*\b(3|4|5)\b/.test(l.split("\n")[1] || "")) throw new Error("une entrée récente, déjà compilée ou qui n'est pas un retour est nommée");
  });
  check("TF-2260 — la section du ledger ne dit rien des entrées hors run (deux journaux, deux numérotations)", () => {
    if (/Retours du ledger restés sans lot/.test(s1)) throw new Error("la section du ledger du run est ouverte alors que ce produit n'a pas de ledger");
  });
  check("TF-2260 — le remède se joue : un lot qui cite « forge/hors-run.jsonl seq 1, 2 » fait disparaître la section, et ce segment ne retire rien au ledger", () => {
    writeFileSync(lot, "# lot\n\n- **Références hors run** : `forge/hors-run.jsonl` seq 1, 2 (entrées `type: retour`)\n- **Statut** : remis le 2026-10-02\n", "utf8");
    const s2 = joue(P);
    if (/Retours du journal hors run restés sans lot/.test(s2)) throw new Error("la section persiste alors que le lot cite les deux entrées");
    // Le même numéro côté ledger du run n'est pas cité : un ledger neuf qui porte un retour seq 2 doit rester nommé.
    writeFileSync(join(P, "forge", "ledger.jsonl"), [{ seq: 1, ts: il(30), type: "run_open" }, { seq: 2, ts: il(9), type: "retour", resume: "friction ledger" }].map((e) => JSON.stringify(e)).join("\n") + "\n", "utf8");
    const s3 = joue(P);
    const l = (s3.split("## Retours du ledger restés sans lot, plus de")[1] || "").split("\n## ")[0];
    if (!/1 entrée\(s\)/.test(l) || !/seq 2 \(la plus ancienne : 9 j\)/.test(l)) throw new Error(`le segment hors run a retiré le seq 2 du ledger du run : ${l.slice(0, 300) || "(section absente)"}`);
  });
  check("TF-2260 — rien n'est écrit chez le produit (lecture seule)", () => {
    if (readFileSync(join(P, "forge", "hors-run.jsonl"), "utf8") !== brutHr) throw new Error("le journal hors run a été modifié");
  });
}

// ---- TF-2913 (26/11/2026, ledger seq 566 de Produit-12) : LA RECTIFICATION D'UN RETOUR EST APPLIQUÉE ET DITE À L'OUVERTURE ----------------------
// Vert : un retour dont une `rectification_retour` corrige l'heure est lu à son heure rectifiée (trop récent à l'heure fausse, il n'était pas nommé ; vieux à
// l'heure juste, il l'est) et la section dit la rectification, ancienne et nouvelle valeur. Rouge : sans rectification, aucune ligne de rectification ; une
// rectification qui vise un autre seq, ou un `seq` (identité du retour), ne change rien.
if (veut(2913)) {
  const P = join(mkdtempSync(join(tmpdir(), "ouverture-rectif-")), "ProduitJouetRT");
  mkdirSync(join(P, "forge", "retours"), { recursive: true });
  execFileSync("git", ["init", "-q"], { cwd: P });
  const il = (jours) => new Date(Date.now() - jours * 86400000).toISOString();
  const ecrire = (...e) => writeFileSync(join(P, "forge", "ledger.jsonl"), e.map((x) => JSON.stringify(x)).join("\n") + "\n", "utf8");
  const section = (s) => (s.split("## Retours du ledger restés sans lot, plus de")[1] || "").split("\n## ")[0];
  const base = [{ seq: 1, ts: il(30), type: "run_open" }, { seq: 2, ts: il(0.05), type: "retour", resume: "heure fausse" }];
  ecrire(...base);
  const s0 = joue(P);
  check("TF-2913 rouge — sans rectification, le retour récent (heure fausse) n'est pas nommé et aucune rectification n'est dite", () => {
    if (/Retours du ledger restés sans lot/.test(s0)) throw new Error(`section présente : ${section(s0).slice(0, 200)}`);
  });
  ecrire(...base, { seq: 3, ts: il(0.04), type: "rectification_retour", seq_vise: 2, champ: "ts", valeur: il(9), cause: "heure consignée à la main, fausse" });
  const s1 = joue(P);
  check("TF-2913 vert — la rectification d'heure est appliquée (le retour devient vieux de 9 j, nommé) et DITE avec l'ancienne et la nouvelle valeur", () => {
    const l = section(s1);
    if (!/1 entrée\(s\)/.test(l) || !/seq 2 \(la plus ancienne : 9 j\)/.test(l)) throw new Error(`section : ${l.slice(0, 300) || "(absente)"}`);
    if (!/rectification \(`rectification_retour`, TF-2913\)[^\n]*seq 2 \(ts : « \d{4}-[^»]*» → « \d{4}-[^»]*»\)/.test(l)) throw new Error(`rectification non dite : ${l.slice(0, 500)}`);
  });
  ecrire(...base, { seq: 3, ts: il(0.04), type: "rectification_retour", seq_vise: 99, champ: "ts", valeur: il(9), cause: "vise un retour qui n'existe pas" },
    { seq: 4, ts: il(0.03), type: "rectification_retour", seq_vise: 2, champ: "seq", valeur: 77, cause: "l'identité ne se rectifie pas" });
  const s2 = joue(P);
  check("TF-2913 rouge — une rectification qui vise un seq absent, ou le `seq` du retour lui-même, ne change rien", () => {
    if (/Retours du ledger restés sans lot/.test(s2)) throw new Error(`section présente : ${section(s2).slice(0, 200)}`);
  });
}

// ---- TF-2214 (06/11/2026, RP-34 de Produit-86) : LES DÉCISIONS POSÉES SANS RÉPONSE SE SIGNALENT À L'OUVERTURE -----
// D-48 (réseau vide facturé), posée le 03/11, est restée sans réponse ni rappel pendant deux jours. Vert : une D-N posée au ledger depuis 14 jours au plus, sans `reponse_humain`
// postérieure qui la nomme, est NOMMÉE avec sa date et son seq ; une décision répondue, une décision de plus de 14 jours et un ledger sans décision ne sont pas nommés ; la réponse
// consignée fait disparaître la section (le remède se joue) ; rien n'est écrit chez le produit.
if (veut(2214)) {
  const P = join(mkdtempSync(join(tmpdir(), "ouverture-decisions-")), "ProduitJouetZZ");
  mkdirSync(join(P, "forge", "retours"), { recursive: true });
  execFileSync("git", ["init", "-q"], { cwd: P });
  const il = (jours) => new Date(Date.now() - jours * 86400000).toISOString();
  const entrees = [
    { seq: 1, ts: il(30), type: "run_open" },
    { seq: 2, ts: il(2), type: "question_humain", decisions_posees: { "D-48": "Supprime-t-on le réseau vide créé en Europe du Nord ?" } },
    { seq: 3, ts: il(2), type: "question_humain", decisions_posees: { "D-49": "Quel hébergement pour le poste ?" } },
    { seq: 4, ts: il(1), type: "reponse_humain", decision: "D-49", reponse: "a" },
    { seq: 5, ts: il(20), type: "question_humain", decisions_posees: { "D-12": "Question ancienne restée sans réponse ?" } },
  ];
  writeFileSync(join(P, "forge", "ledger.jsonl"), entrees.map((e) => JSON.stringify(e)).join("\n") + "\n", "utf8");
  const section = (s) => (s.split("## Décisions posées sans réponse nommée (TF-2214)")[1] || "").split("\n## ")[0];
  const s1 = joue(P);
  check("TF-2214 — la décision posée il y a 2 jours sans réponse est nommée (date, seq, question), et elle seule", () => {
    const l = section(s1);
    if (!/1 décision\(s\)/.test(l) || !/D-48 \(posée le \d{4}-\d{2}-\d{2}, seq 2 — Supprime-t-on le réseau vide/.test(l)) throw new Error(`section : ${l.slice(0, 300) || "(absente)"}`);
    if (/D-49|D-12/.test(l)) throw new Error("une décision répondue ou de plus de 14 jours est nommée");
  });
  check("TF-2214 — le remède se joue : la réponse consignée avec son numéro fait disparaître la section", () => {
    writeFileSync(join(P, "forge", "ledger.jsonl"), entrees.concat([{ seq: 6, ts: il(0.5), type: "reponse_humain", decisions: { "D-48": "a" } }]).map((e) => JSON.stringify(e)).join("\n") + "\n", "utf8");
    if (/Décisions posées sans réponse nommée/.test(joue(P))) throw new Error("la section persiste alors que la réponse est consignée");
  });
}

// ---- TF-2214 (16/11/2026), suite : AU PILOT, la décision réservée au registre sans réponse consignée se signale à l'ouverture. Le registre est un fichier d'essai
// (FORGE_REGISTRE_DECISIONS_PILOT) : celui du pilot n'est jamais lu ni écrit. Vert : D-90 réservée il y a un quart d'heure, sans entrée `reponse`, est nommée avec sa date ;
// le remède se joue (l'entrée `reponse` fait disparaître la section) ; une décision réservée avant l'entrée en service de l'écrivain (16/11/2026) n'est pas nommée.
if (veut(2214)) {
  const dossierReg = mkdtempSync(join(tmpdir(), "ouverture-registre-pilot-"));
  const reg = join(dossierReg, "REGISTRE.jsonl");
  const il = (jours) => new Date(Date.now() - jours * 86400000).toISOString();
  const decision = (n, jours) => JSON.stringify({ type: "decision", n, question: "Supprime-t-on le réseau vide créé en Europe du Nord ?", date: il(jours).slice(0, 10), ts: il(jours), origine: "reservation" });
  const { decisionsPiloteSansReponse } = await import(new URL("./lib-decisions.mjs", import.meta.url));
  // TF-2684 : une décision réservée AVANT l'entrée en service de l'écrivain (16/11/2026) est datée en dur ; « il y a 5 jours » est devenu le 17/11 le 22/11.
  const decisionAvantEcrivain = (n) => JSON.stringify({ type: "decision", n, question: "Supprime-t-on le réseau vide créé en Europe du Nord ?", date: "2026-11-15", ts: "2026-11-15T12:00:00.000Z", origine: "reservation" });
  const joueRegistre = (...lignes) => {
    writeFileSync(reg, [JSON.stringify({ type: "registre", version: 1 }), ...lignes].join("\n") + "\n", "utf8");
    return execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme"], { cwd: PILOT, encoding: "utf8", timeout: delaiSousCharge(120000),
      env: { ...process.env, FORGE_SANS_OBSERVATION: "1", FORGE_ROOT: racineParcTest, FORGE_REGISTRE_DECISIONS_PILOT: reg } });
  };
  const sectionPilote = (s) => (s.split("## Décisions posées sans réponse consignée (TF-2214, pilot)")[1] || "").split("\n## ")[0];
  check("TF-2214 (pilot) — la décision réservée au registre sans réponse consignée est nommée à l'ouverture (date, question), et elle seule", () => {
    const l = sectionPilote(joueRegistre(decision(90, 0.01), decisionAvantEcrivain(12)));
    if (!/1 décision\(s\)/.test(l) || !/D-90 \(posée le \d{4}-\d{2}-\d{2} — Supprime-t-on le réseau vide/.test(l)) throw new Error(`section : ${l.slice(0, 300) || "(absente)"}`);
    if (/D-12/.test(l)) throw new Error("une décision réservée avant l'entrée en service de l'écrivain est nommée");
  });
  check("TF-2684 — la borne de l'écrivain se prouve SANS l'horloge : au 20/11/2026, D-12 (15/11) n'est pas nommée, D-90 (19/11) l'est ; la même borne, relevée, nomme D-12", () => {
    const f = join(dossierReg, "REGISTRE-BORNE.jsonl");
    writeFileSync(f, [JSON.stringify({ type: "registre", version: 1 }), decisionAvantEcrivain(12),
      JSON.stringify({ type: "decision", n: 90, question: "Q ?", date: "2026-11-19", ts: "2026-11-19T10:00:00.000Z", origine: "reservation" })].join("\n") + "\n", "utf8");
    const maintenant = Date.parse("2026-11-20T10:00:00Z");
    const noms = (o) => decisionsPiloteSansReponse({ fichier: f, maintenant, ...o }).map((d) => d.n).join(",");
    if (noms({}) !== "D-90") throw new Error("la borne de l'entrée en service de l'écrivain ne retient pas D-12 : " + noms({}));
    if (noms({ depuis: "2026-11-01T00:00:00Z" }) !== "D-12,D-90") throw new Error("la borne relevée ne nomme pas D-12 : le cas ne prouverait rien");
  });
  check("TF-2214 (pilot) — le remède se joue : l'entrée `reponse` au registre fait disparaître la section", () => {
    const sortie = joueRegistre(decision(90, 0.01), JSON.stringify({ type: "reponse", n: 90, lettres: ["a"], date: il(0).slice(0, 10), ts: il(0), origine: "hook-lexique" }));
    if (/Décisions posées sans réponse consignée/.test(sortie)) throw new Error("la section persiste alors que la réponse est consignée");
  });
  // D-312 (a) du 22/12/2026 (ISTO 3.1.0, section 2) : UN ACCORD QUI NE VIENT PAS SE RELANCE À 30 JOURS. Rouge : D-91, posée il y a 33 jours sans réponse,
  // est nommée dans la section des décisions à relancer, et D-90, posée il y a un quart d'heure, n'y est pas. Remède : la réponse consignée la fait disparaître.
  const sectionRelance = (s) => (s.split("## Décisions à relancer : posées depuis plus de 30 jours sans réponse (ISTO 3.1.0, pilot)")[1] || "").split("\n## ")[0];
  check("D-312 (a) rouge — une décision du pilot posée il y a 33 jours sans réponse est nommée à relancer, et elle seule, avec la consigne de mise de côté", () => {
    const l = sectionRelance(joueRegistre(decision(90, 0.01), decision(91, 33)));
    if (!/1 décision\(s\)/.test(l) || !/D-91 \(posée le \d{4}-\d{2}-\d{2} — Supprime-t-on le réseau vide/.test(l)) throw new Error(`section : ${l.slice(0, 300) || "(absente)"}`);
    if (/D-90/.test(l)) throw new Error("une décision de moins de 30 jours est nommée à relancer");
    if (!/mis de côté/.test(l) || !/risque actif/.test(l)) throw new Error("la consigne de relance ne dit ni la mise de côté ni l'exception du risque actif");
  });
  check("D-312 (a) remède — la réponse consignée fait disparaître la décision à relancer", () => {
    const sortie = joueRegistre(decision(91, 33), JSON.stringify({ type: "reponse", n: 91, lettres: ["b"], date: il(0).slice(0, 10), ts: il(0), origine: "hook-lexique" }));
    if (/Décisions à relancer/.test(sortie)) throw new Error("la section des décisions à relancer persiste alors que la réponse est consignée");
  });
}

// ---- D-193 (a) du 10/11/2026, TF-2330 et TF-2333 (RP-07 et RP-10 du produit marketing) : LA SÉANCE DATÉE NOMME SA REVUE À 5 JOURS, ET UN
// ENGAGEMENT NON TENU SE REDIT. La séance du 13/11/2026 n'était dans aucun calendrier et sa revue n'a eu lieu que sur demande humaine ; des
// documents ont promis des pièces que personne n'a produites. Vert : le calendrier et le registre NAISSENT de leur modèle chez un produit qui
// n'en a pas, en-tête daté du jour, et un fichier présent n'est jamais touché ; une séance à J-3 est nommée avec ce que sa revue couvre et une
// commande qui MARCHE depuis le produit ; une revue faite se dit en une ligne. Rouge : une séance à J-10 et une séance passée sont muettes, une
// date hors forme est dite avec sa ligne, un engagement dont le livrable manque est redit ; le remède joué (livrable produit) fait taire la section.
if (veut(2330, 2333)) {
  const P = join(mkdtempSync(join(tmpdir(), "ouverture-seances-")), "ProduitJouetSE");
  mkdirSync(join(P, "forge", "retours"), { recursive: true });
  execFileSync("git", ["init", "-q"], { cwd: P });
  const jourDans = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const AUJ = jourDans(0);
  const calendrier = join(P, "forge", "CALENDRIER.md"), registre = join(P, "forge", "ENGAGEMENTS.md");
  const sectionSeances = (s) => (s.split("## Séances datées dans les 5 jours")[1] || "").split("\n## ")[0];
  const sectionMalFormee = (s) => (s.split("## Calendrier des séances mal formé")[1] || "").split("\n## ")[0];
  const sectionEngagements = (s) => (s.split("## Engagements des documents remis, NON tenus")[1] || "").split("\n## ")[0];
  const chargeAvant3 = facteurDeCharge();
  const t0 = Date.now();
  const s0 = joue(P);
  const duree0 = Date.now() - t0;
  check("TF-2330 vert — le calendrier et le registre NAISSENT de leur modèle chez un produit qui n'en a pas, en-tête daté du jour, et la naissance est dite", () => {
    for (const f of [calendrier, registre]) {
      if (!existsSync(f)) throw new Error(`${f} n'est pas né`);
      if (!new RegExp(`^verifie_le: ${AUJ}\\r?$`, "m").test(readFileSync(f, "utf8"))) throw new Error(`en-tête de ${f} non daté du jour`);
    }
    // D-312 (a) du 22/12/2026 (ISTO 3.1.0) : la capture de l'usage `forge/CAPTURE.md` naît avec eux, de son modèle `gabarits/CAPTURE-PRODUIT.md`.
    if (!existsSync(join(P, "forge", "CAPTURE.md"))) throw new Error("forge/CAPTURE.md n'est pas né");
    if (!/3 fichier\(s\) NÉ\(S\) à l'instant[\s\S]*forge\/CALENDRIER\.md — né de gabarits\/CALENDRIER-PRODUIT\.md[\s\S]*forge\/CAPTURE\.md — né de gabarits\/CAPTURE-PRODUIT\.md[\s\S]*forge\/ENGAGEMENTS\.md — né de gabarits\/ENGAGEMENTS-PRODUIT\.md/.test(s0)) throw new Error("naissance non dite au relevé");
    if (/Séances datées|Calendrier des séances mal formé|Engagements des documents remis, NON tenus/.test(s0)) throw new Error("un calendrier et un registre vides font parler l'ouverture");
  });
  // Sur un hook qui ne les fait pas naître (l'état d'avant D-193), le banc pose lui-même les deux fichiers depuis leur modèle : chaque
  // contrôle ci-dessous rend alors son propre rouge, au lieu d'un arrêt du banc sur un fichier absent.
  for (const [f, m] of [[calendrier, "CALENDRIER-PRODUIT.md"], [registre, "ENGAGEMENTS-PRODUIT.md"]]) {
    if (!existsSync(f)) writeFileSync(f, readFileSync(join(PILOT, "gabarits", m), "utf8").replace(/^---[\s\S]*?\n---/, (fm) => fm.replace(/AAAA-MM-JJ/g, AUJ)), "utf8");
  }
  const lignesSeances = [
    `| ${jourDans(3)} | Formation de prise en main | Client-A | \`output/formation\` | à faire | convention du 2026-10-13 |`,
    `| ${jourDans(10)} | Atelier lointain | Client-B | — | à faire | courriel du 2026-11-01 |`,
    `| ${jourDans(-1)} | Comité d'hier | Client-C | — | à faire | ledger seq 12 |`,
    `| ${jourDans(2)} | Démonstration déjà revue | Client-D | — | faite le ${AUJ} | ledger seq 40 |`,
    "| 13/11/2026 | Séance mal datée | Client-E | — | à faire | courriel |",
  ];
  writeFileSync(calendrier, readFileSync(calendrier, "utf8").replace("| *(aucune)* | — | — | — | — | — |", lignesSeances.join("\n")), "utf8");
  const avantGarde = readFileSync(calendrier, "utf8");
  const s1 = joue(P);
  check("TF-2330 garde — un calendrier présent n'est jamais réécrit par l'ouverture", () => {
    if (readFileSync(calendrier, "utf8") !== avantGarde) throw new Error("le calendrier rempli a été modifié");
    if (/NÉ\(S\) à l'instant/.test(s1)) throw new Error("une naissance est annoncée alors que les fichiers existent");
  });
  check("TF-2330 rouge → nommé — la séance à J-3 nomme sa revue À FAIRE, ce qu'elle couvre (5 points) et la commande de ses documents", () => {
    const l = sectionSeances(s1);
    if (!new RegExp(`Séance du ${jourDans(3)}, dans 3 jours \\(J-3\\) : Formation de prise en main — pour Client-A — revue de préparation À FAIRE`).test(l)) throw new Error(`section : ${l.slice(0, 400) || "(absente)"}`);
    if (!/\(1\) chaque engagement[\s\S]*\(5\) chaque pièce jugée par l'oracle de son domaine/.test(l) || !/agent `verificateur`/.test(l)) throw new Error("couverture de la revue ou agent qui la joue absents");
    if (!/oracle-engagements\.mjs" \. --documents "output\/formation"`/.test(l)) throw new Error("commande des engagements absente ou sans les documents de la séance");
  });
  check("TF-2330 vert — une séance à J-10 et une séance passée sont MUETTES, une revue faite se dit en une ligne sans rappel", () => {
    const l = sectionSeances(s1);
    if (/Atelier lointain|Comité d'hier/.test(l)) throw new Error("une séance lointaine ou passée est nommée");
    if (!new RegExp(`Séance du ${jourDans(2)}, dans 2 jours \\(J-2\\) : Démonstration déjà revue — pour Client-D — revue de préparation faite le ${AUJ}\\.`).test(l)) throw new Error(`revue faite non dite : ${l.slice(0, 300)}`);
    if (/Démonstration déjà revue[^\n]*À FAIRE/.test(l)) throw new Error("une revue faite est encore rappelée à faire");
  });
  check("TF-2330 rouge — un calendrier mal formé est DIT : la ligne de la date hors forme, et la forme attendue", () => {
    const l = sectionMalFormee(s1);
    if (!/ligne 24 : date « 13\/11\/2026 » hors du format AAAA-MM-JJ/.test(l) || !/gabarits\/CALENDRIER-PRODUIT\.md/.test(l)) throw new Error(`section : ${l.slice(0, 300) || "(absente)"}`);
  });
  check("TF-2330 remède joué (TF-1013) — la commande imprimée, jouée depuis le produit, rend le verdict JSON de l'oracle des engagements", () => {
    const m = sectionSeances(s1).match(/`(node "[^`]+oracle-engagements\.mjs" \.[^`]*)`/);
    if (!m) throw new Error("commande introuvable dans la section");
    const r = spawnSync(m[1], { cwd: P, shell: true, encoding: "utf8" });
    let j = null; try { j = JSON.parse(r.stdout); } catch { /* dit ci-dessous */ }
    if (!j || j.oracle !== "oracle-engagements" || ![0, 1].includes(r.status)) throw new Error(`commande en échec (exit ${r.status}) : ${(r.stderr || r.stdout || "").slice(0, 200)}`);
  });
  writeFileSync(registre, readFileSync(registre, "utf8").replace("| *(aucun)* | — | — | — |",
    "| QCM final en formulaire en ligne | pièce | `output/formation/Client-A - Programme - 20261028g.docx` | livrable : `output/formation/Client-A - QCM - 20261109a.md` |"), "utf8");
  check("TF-2333 rouge — un engagement dont le livrable manque est redit à l'ouverture, avec sa ligne et le remède", () => {
    const l = sectionEngagements(joue(P));
    if (!/EN2 \(ligne 21\) : « QCM final en formulaire en ligne »[^\n]*Client-A - QCM - 20261109a\.md` n'existe pas/.test(l) || !/Remède : chaque engagement pointe un livrable présent/.test(l)) throw new Error(`section : ${l.slice(0, 400) || "(absente)"}`);
  });
  check("TF-2333 vert — le remède joué (livrable produit) fait taire la section", () => {
    mkdirSync(join(P, "output", "formation"), { recursive: true });
    writeFileSync(join(P, "output", "formation", "Client-A - QCM - 20261109a.md"), "# QCM final\n", "utf8");
    if (/Engagements des documents remis, NON tenus/.test(joue(P))) throw new Error("la section persiste alors que le livrable existe");
  });
  check(`TF-2330 durée — le relevé d'un produit (sans le tirage réseau) reste sous 45 s, calendrier et registre compris (mesuré : ${duree0} ms)`, () => {
    const borne = borneSousCharge(45000, Math.max(chargeAvant3, facteurDeCharge()));   // TF-2511
    if (duree0 >= borne) throw new Error(`${duree0} ms, au-delà de ${borne} ms (45 s au repos, à l'échelle de la charge mesurée par le témoin)`);
  });
}

// ---- TF-3358 (ISTO 3.2, vague B, lot P, ligne F2 du fil) : UNE CAPTURE SANS FIL SE DIT À L'OUVERTURE D'UN PRODUIT QUI HÉRITE DE LA 3.2. Le fil
// d'un produit vit dans `forge/CAPTURE.md`, section « Le fil » : une ligne F-n par effet visé chez une partie prenante. Rouge (double sens) : une
// capture sans la section, une section sans ligne F-n, une ligne F-n rangée hors de la section, et le modèle `gabarits/CAPTURE-PRODUIT.md` tel
// qu'il naît (placeholder seul) disent chacun UNE ligne, avec le geste. Vert : une capture dont le fil porte une ligne F-n se tait ; un référentiel
// hérité en 3.1.1 se tait ; un produit sans `forge/CAPTURE.md` garde le comportement d'avant ; une capture illisible n'arrête pas l'ouverture.
// Le banc joue contre un pilot factice : le pilot réel recopierait son propre `references/INTENTION.md` par-dessus la version posée au banc.
if (veut(3358)) {
  const racine = mkdtempSync(join(tmpdir(), "ouverture-fil-"));
  try {
    const initDepot = (d) => { mkdirSync(d, { recursive: true }); execFileSync("git", ["-C", d, "init", "-q"]); execFileSync("git", ["-C", d, "-c", "user.email=banc@example.invalid", "-c", "user.name=banc", "commit", "-q", "--allow-empty", "-m", "banc"]); };
    const pilotNu = join(racine, "pilot-nu");
    initDepot(pilotNu);
    const referentiel = (v) => `# ISTO — servir l'usage du demandeur${NL}${NL}Référentiel versionné — **version ${v}, 23/12/2026**. Texte de banc.${NL}`;
    const produit = (nom, { version, capture }) => {
      const P = join(racine, nom);
      mkdirSync(join(P, "forge"), { recursive: true });
      if (version) writeFileSync(join(P, "forge", "INTENTION.md"), referentiel(version), "utf8");
      if (capture !== undefined) writeFileSync(join(P, "forge", "CAPTURE.md"), capture, "utf8");
      return P;
    };
    const jouerFil = (P, pilote = pilotNu) => execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", "--pilot", pilote], { cwd: P, encoding: "utf8", timeout: delaiSousCharge(120000) });
    const lignesFil = (s) => s.split(/\r?\n/).filter((l) => /Capture sans fil/.test(l));
    const ENTETE = "| N° | Partie prenante | Pièce servie | Stratégie : l'effet visé | Tactique : le choix, l'alternative écartée | Opérations : les éléments à produire |";
    const SEP = "|---|---|---|---|---|---|";
    const CAPTURE_SANS_SECTION = `# Capture de l'usage du produit${NL}${NL}## Les pièces de la capture${NL}${NL}| Pièce | Contenu |${NL}|---|---|${NL}| Usage | Le responsable des ventes de Client-A relit la fiche avant sa réunion. |${NL}`;
    const LIGNE_F1 = "| F1 | Responsable des ventes de Client-A | Usage | La fiche se lit en 2 minutes avant la réunion | Une page d'un seul tenant ; écarté : un tableau de bord | Page de la fiche, exigence EX-1, essai ES-1 |";
    const captureAvecFil = (corps) => `${CAPTURE_SANS_SECTION}${NL}## Le fil${NL}${NL}${ENTETE}${NL}${SEP}${NL}${corps}${NL}${NL}Contraintes : aucune. Non-objectifs : aucun.${NL}`;

    // Rouge : la capture n'a pas de section « Le fil » (référentiel 3.2).
    const sansSection = produit("sans-section", { version: "3.2.0", capture: CAPTURE_SANS_SECTION });
    const sSansSection = jouerFil(sansSection);
    check("TF-3358 rouge — une capture sans section « Le fil » sous un référentiel 3.2 dit UNE ligne, avec le geste (avant la première exigence ou la première délégation)", () => {
      const l = lignesFil(sSansSection);
      if (l.length !== 1) throw new Error(`${l.length} ligne(s) au lieu de 1 : ${l.join(" / ").slice(0, 300)}`);
      if (!/forge\/CAPTURE\.md/.test(l[0]) || !/le premier travail qui modifie le produit l'y ajoute, avant sa première exigence ou sa première délégation/.test(l[0])) throw new Error(`geste absent : ${l[0].slice(0, 300)}`);
    });
    // Rouge : la section existe, son tableau n'a que le placeholder.
    const placeholder = "| *(à remplir)* | — | — | — | — | — |";
    const sansLigne = produit("sans-ligne", { version: "3.2.1", capture: captureAvecFil(placeholder) });
    check("TF-3358 rouge — une section « Le fil » sans aucune ligne F-n (placeholder seul) dit la même ligne", () => {
      const l = lignesFil(jouerFil(sansLigne));
      if (l.length !== 1) throw new Error(`${l.length} ligne(s) au lieu de 1`);
    });
    // Rouge : une ligne F-n qui n'est pas dans la section (un identifiant de pièce rangé ailleurs ne vaut pas fil).
    const horsSection = produit("hors-section", { version: "3.2.0", capture: `${CAPTURE_SANS_SECTION}| F1 | rangée ailleurs que dans le fil |${NL}${NL}## Le fil${NL}${NL}${ENTETE}${NL}${SEP}${NL}${placeholder}${NL}` });
    check("TF-3358 rouge — une ligne F1 rangée hors de la section « Le fil » ne vaut pas fil", () => {
      if (lignesFil(jouerFil(horsSection)).length !== 1) throw new Error("la ligne F1 d'un autre tableau a fait taire l'avertissement");
    });
    // Vert : une ligne F-n dans la section.
    const avecFil = produit("avec-fil", { version: "3.2.0", capture: captureAvecFil(LIGNE_F1) });
    const sAvecFil = jouerFil(avecFil);
    check("TF-3358 vert — une capture dont le fil porte une ligne F1 se tait", () => {
      if (lignesFil(sAvecFil).length) throw new Error(lignesFil(sAvecFil)[0].slice(0, 200));
    });
    check("TF-3358 vert — une révision ajoutée en ligne datée (« révisée ») sans effacer F1 garde le silence", () => {
      const revisee = captureAvecFil(`${LIGNE_F1}${NL}| F2 | Responsable des ventes de Client-A | Usage | 2026-12-30, révisée : la fiche se lit en 1 minute | Même page ; écarté : une synthèse vocale | Page de la fiche |`);
      const P = produit("avec-revision", { version: "3.3.0", capture: revisee });
      if (lignesFil(jouerFil(P)).length) throw new Error("un fil révisé fait parler l'ouverture");
    });
    // Double sens, intégration de la vague B (24/12/2026) : l'ouverture lit le fil par `lib-fil-capture.mjs`, à la tolérance de la règle T9 de forge-conception. Un identifiant
    // en gras sous un titre numéroté se tait (la lecture d'avant, `| F1 |` sous `## Le fil` seulement, y disait « capture sans fil » : `lib-fil-capture.test.mjs` la rejoue) ;
    // la même capture, son identifiant remplacé par le texte à remplir, parle encore.
    check("TF-3358 rouge → vert — un identifiant en gras sous un titre numéroté (`## 3. Le fil`, `| **F1** |`) se tait, et la même capture sans identifiant dit la ligne", () => {
      const tolere = (ligne) => `${CAPTURE_SANS_SECTION}${NL}## 3. Le fil${NL}${NL}${ENTETE}${NL}${SEP}${NL}${ligne}${NL}`;
      const gras = produit("fil-en-gras", { version: "3.2.0", capture: tolere(LIGNE_F1.replace("| F1 |", "| **F1** |")) });
      if (lignesFil(jouerFil(gras)).length) throw new Error("un identifiant en gras sous un titre numéroté fait parler l'ouverture");
      const vide = produit("fil-numerote-vide", { version: "3.2.0", capture: tolere(placeholder) });
      if (lignesFil(jouerFil(vide)).length !== 1) throw new Error("un titre numéroté sans ligne F-n ne dit pas la ligne");
    });
    // Vert : référentiel 3.1.1, 3.2 sans capture, capture illisible.
    check("TF-3358 vert — sous un référentiel hérité en 3.1.1, une capture sans fil se tait", () => {
      const P = produit("ancienne-version", { version: "3.1.1", capture: CAPTURE_SANS_SECTION });
      if (lignesFil(jouerFil(P)).length) throw new Error("l'avertissement vaut avant la 3.2");
    });
    check("TF-3358 vert — sans forge/INTENTION.md, une capture sans fil se tait", () => {
      const P = produit("sans-referentiel", { capture: CAPTURE_SANS_SECTION });
      if (lignesFil(jouerFil(P)).length) throw new Error("l'avertissement vaut sans référentiel hérité");
    });
    check("TF-3358 vert — un produit sans forge/CAPTURE.md garde le comportement d'avant : aucune ligne, aucun fichier créé", () => {
      const P = produit("sans-capture", { version: "3.2.0" });
      if (lignesFil(jouerFil(P)).length) throw new Error("une ligne est dite sans fichier de capture");
      if (existsSync(join(P, "forge", "CAPTURE.md"))) throw new Error("l'avertissement a créé forge/CAPTURE.md");
    });
    check("TF-3358 garde — l'avertissement n'écrit rien chez le produit : la capture lue reste identique à l'octet", () => {
      if (readFileSync(join(sansSection, "forge", "CAPTURE.md"), "utf8") !== CAPTURE_SANS_SECTION) throw new Error("forge/CAPTURE.md a été modifié");
    });
    check("TF-3358 garde — une capture illisible (forge/CAPTURE.md est un dossier) ne fait pas échouer l'ouverture : exit 0, la lecture manquée est dite en une ligne", () => {
      const P = produit("illisible", { version: "3.2.0" });
      mkdirSync(join(P, "forge", "CAPTURE.md"), { recursive: true });
      const s = jouerFil(P);   // execFileSync lève sur un exit non nul
      const l = lignesFil(s);
      if (l.length !== 1 || !/NON lue/.test(l[0])) throw new Error(`ligne attendue « NON lue » : ${l.join(" / ").slice(0, 200)}`);
    });

    // Le modèle tel qu'il naît : 6 colonnes dans l'ordre du contrat, et un placeholder qui ne vaut pas fil.
    const pilotModele = join(racine, "pilot-modele");
    initDepot(pilotModele);
    mkdirSync(join(pilotModele, "gabarits"), { recursive: true });
    mkdirSync(join(pilotModele, "references"), { recursive: true });
    writeFileSync(join(pilotModele, "gabarits", "CAPTURE-PRODUIT.md"), readFileSync(join(PILOT, "gabarits", "CAPTURE-PRODUIT.md"), "utf8"));
    writeFileSync(join(pilotModele, "references", "INTENTION.md"), referentiel("3.2.0"), "utf8");
    writeFileSync(join(pilotModele, "gabarits", "HERITAGE.json"), JSON.stringify({ schema: "pilot/heritage@1", version: "0.0.0", artefacts: [
      { source: "references/INTENTION.md", cible: "forge/INTENTION.md", mode: "copie_conforme" },
      { source: "gabarits/CAPTURE-PRODUIT.md", cible: "forge/CAPTURE.md", mode: "presence", naissance: "si_absent", marqueurs_a_instancier: ["date: AAAA-MM-JJ", "verifie_le: AAAA-MM-JJ"] },
    ] }), "utf8");
    const ne = join(racine, "ne-du-modele");
    mkdirSync(join(ne, "forge"), { recursive: true });
    const sNe = jouerFil(ne, pilotModele);
    const capNee = existsSync(join(ne, "forge", "CAPTURE.md")) ? readFileSync(join(ne, "forge", "CAPTURE.md"), "utf8") : "";
    const sectionFil = (t) => (t.split(/^## Le fil\s*$/m)[1] || "").split(/^## /m)[0];
    check("TF-3358 gabarit — le modèle porte la section « Le fil » : un tableau à 6 colonnes dans l'ordre du contrat, et les contraintes et non-objectifs dessous", () => {
      const s = sectionFil(capNee);
      if (!s) throw new Error("section « ## Le fil » absente du modèle né à l'ouverture");
      const entete = s.split(/\r?\n/).find((l) => /^\|\s*N°\s*\|/.test(l));
      if (!entete) throw new Error("ligne d'en-tête du tableau (N°) introuvable");
      const attendu = ["N°", "Partie prenante", "Pièce servie", "Stratégie : l'effet visé", "Tactique : le choix, l'alternative écartée", "Opérations : les éléments à produire"];
      const lu = entete.split("|").slice(1, -1).map((c) => c.trim());
      if (JSON.stringify(lu) !== JSON.stringify(attendu)) throw new Error(`colonnes : ${JSON.stringify(lu)}`);
      if (!/Contraintes/i.test(s) || !/Non-objectifs/i.test(s) || !/aucun/i.test(s)) throw new Error("contraintes, non-objectifs ou « aucun » absents sous le tableau");
      if (!/révisée/.test(s) || !/ajout/.test(s)) throw new Error("la règle de révision (« révisée » ou « ajout », ligne datée) n'est pas dite");
    });
    check("TF-3358 rouge → vert — le modèle tel qu'il naît dit la ligne (placeholder seul), et le remède joué (une ligne F1 écrite à sa place) la fait taire", () => {
      if (lignesFil(sNe).length !== 1) throw new Error(`le modèle né ne dit pas la ligne : ${sNe.slice(0, 200)}`);
      const rempli = capNee.replace(/^\| \*\(à remplir\)\* \| — \| — \| — \| — \| — \|\r?$/m, LIGNE_F1);
      if (rempli === capNee) throw new Error("le placeholder du tableau du fil est introuvable : « | *(à remplir)* | — | — | — | — | — | »");
      writeFileSync(join(ne, "forge", "CAPTURE.md"), rempli, "utf8");
      if (lignesFil(jouerFil(ne, pilotModele)).length) throw new Error("une ligne F1 écrite dans le modèle ne fait pas taire l'avertissement");
    });
  } finally {
    rmSync(racine, { recursive: true, force: true });
  }
}

veut(1635);
// TF-1635 — LE DÉLAI DU CLIENT EST UNE BORNE, PAS UNE CONSIGNE. Tout hook SessionStart resté
// synchrone, au pilot comme dans le gabarit des produits, porte un délai d'au plus 45 s : coupé à
// ce délai, il ne peut plus faire dépasser les 60 s de l'extension VS Code. Sens rouge : le même
// prédicat sur un hook synchrone à 120 s, le délai que portait hook-produits-intacts jusqu'au 13/10.
const BORNE_SYNC_S = 45;
const horsBorne = (settings) => ((settings.hooks || {}).SessionStart || []).flatMap((g) => g.hooks || [])
  .filter((h) => h.async !== true && !(Number(h.timeout) <= BORNE_SYNC_S)).map((h) => `${h.command} (${h.timeout ?? "sans délai"} s)`);
check(`TF-1635 — tout hook SessionStart synchrone du pilot et du gabarit produit est borné à ${BORNE_SYNC_S} s`, () => {
  for (const rel of [".claude/settings.json", "gabarits/settings-produit.json"]) {
    const fautifs = horsBorne(JSON.parse(readFileSync(join(PILOT, rel), "utf8")));
    if (fautifs.length) throw new Error(`${rel} : ${fautifs.join(" ; ")}`);
  }
  const rouge = horsBorne({ hooks: { SessionStart: [{ hooks: [{ command: "node oracles/hook-produits-intacts.mjs --empreinte", timeout: 120 }] }] } });
  if (rouge.length !== 1) throw new Error("sens rouge : un hook synchrone à 120 s n'est pas refusé");
});

veut(1636);
// ---- TF-1636 (14/10/2026) : LES GATES EN TÊTE, ET UN BUDGET DE CONTEXTE MESURÉ ---------------
// Le 13/10, le harnais a coupé le relevé à 2 Ko et les gates, en dernière section, n'ont pas atteint
// l'assistant. Vert : dans le contexte réel du pilot, les gates précèdent toute section de taille
// variable, et le contexte tient dans le budget mesuré. Rouge : un relevé gonflé au-delà du budget est
// borné par le hook lui-même, les gates gardés, les sections retirées NOMMÉES.
const { borner, BUDGET_CONTEXTE_ASYNC, PLAFONDS_MESURES } = await import(new URL("./lib-budget-contexte.mjs", import.meta.url));
check(`TF-1636 vert — le contexte réel du pilot tient dans le budget (${BUDGET_CONTEXTE_ASYNC} car., plafond asynchrone prouvé ${PLAFONDS_MESURES.asynchrone_json.recu_entier_au_moins}) et les gates précèdent les sections variables`, () => {
  const ctx = JSON.parse(sortieJson).hookSpecificOutput.additionalContext;
  if (ctx.length > BUDGET_CONTEXTE_ASYNC) throw new Error(`${ctx.length} caractères, au-delà du budget`);
  const titres = ctx.split(NL).filter((l) => /^## /.test(l));
  const iGates = titres.findIndex((t) => /Gates actifs dans cette session/.test(t));
  if (iGates < 0 || iGates > 2) throw new Error(`gates en position ${iGates} parmi ${titres.length} sections`);
  console.log(`    (mesure : contexte du pilot sans tirage = ${ctx.length} caractères, ${titres.length} sections)`);
});
check("TF-1636 rouge — un relevé gonflé au-delà du budget est borné : gates gardés, sections omises nommées, budget tenu", () => {
  const tete = ["## Relevé d'ouverture", "", "## Gates actifs dans cette session (R-44)", "- règle de session", ""];
  const corps = []; for (let i = 0; i < 30; i++) corps.push("", `## Section variable ${i}`, "x".repeat(3000));
  const r = borner([...tete, ...corps], BUDGET_CONTEXTE_ASYNC, tete.length, "renvoi");
  const t = r.lignes.join(NL);
  if (!r.tronque) throw new Error("un relevé de 90 000 caractères n'est pas borné");
  if (t.length > BUDGET_CONTEXTE_ASYNC) throw new Error(`borné à ${t.length}, au-delà du budget`);
  if (!t.includes("## Gates actifs dans cette session (R-44)")) throw new Error("les gates ont été retirés");
  if (!/Relevé TRONQUÉ par le hook lui-même/.test(t) || !/Section variable 29/.test(t.split("Relevé TRONQUÉ")[1])) throw new Error("les sections omises ne sont pas nommées");
  if (borner(tete, BUDGET_CONTEXTE_ASYNC, 2).tronque) throw new Error("un relevé court est borné à tort");
});

// ---- TF-1635 (c) (14/10/2026) : UN GESTE FAIT AVANT LA FIN DU RELEVÉ SE DÉCLARE ---------------
// Le relevé asynchrone peut arriver après le premier échange. Le hook relit la transcription de la
// session (chemin reçu sur son entrée) et déclare en tête les appels d'outil faits depuis son propre
// démarrage, avec une trace locale dans les métadonnées git du dépôt ouvert. Rouge : un appel ANTÉRIEUR
// au démarrage du relevé (session reprise) n'est pas déclaré ; une session sans geste ne reçoit rien.
if (veut(1635)) {
  const { gestesDansFenetre } = await import(new URL("./lib-gestes-avant-releve.mjs", import.meta.url));
  const P = mkdtempSync(join(tmpdir(), "ouverture-gestes-"));
  execFileSync("git", ["init", "-q"], { cwd: P });
  const tr = join(P, "transcript.jsonl");
  const entree = (ts, nom) => JSON.stringify({ type: "assistant", timestamp: new Date(ts).toISOString(), message: { content: [{ type: "tool_use", name: nom, input: {} }] } });
  // TF-1838 (17/10/2026) — LE GESTE TÉMOIN SE PLACE DANS LA FENÊTRE MESURÉE, PAS À UNE HEURE FIXE. Le témoin
  // était daté de t0 + 1 200 ms : quand le relevé rendait la main en moins de 1 300 ms, le cas était « non
  // probant » et la recette rougissait sans lien avec le code (2 passages sur 3 le 15/10). Le hook écrit dans
  // sa trace locale le début de sa fenêtre ; un essai non probant replace le témoin au milieu de la fenêtre
  // mesurée à l'essai précédent, 4 essais au plus. Le cas reste rouge si aucun essai ne tombe dans la fenêtre.
  const traceGestes = join(P, ".git", "digit-ai-gestes-avant-releve.jsonl");
  // TF-2684 (16/11/2026) — LE TÉMOIN SUIT LA DURÉE MESURÉE DU LANCEMENT. Sous charge, le démarrage de Node dépasse à lui seul 1 200 ms (3,5 s mesurés) : le
  // témoin tombait avant le début du relevé, aucune trace n'était écrite, et le repli « début = t0 » replaçait le témoin au milieu d'une fenêtre qui n'était pas
  // la bonne. Une TRACE ABSENTE est un essai NON PROBANT : le témoin suivant se place aux trois quarts du temps écoulé de ce lancement (le relevé travaille
  // après son démarrage, donc ce point tombe dans sa fenêtre), jamais d'après un début supposé. Quatre essais au plus ; le cas reste rouge si aucun ne tombe dans la fenêtre.
  let decalage = 1200, sortie = "", probant = false, fenetre = "";
  for (let essai = 0; essai < 4 && !probant; essai++) {
    retirer(traceGestes);
    const t0 = Date.now();
    writeFileSync(tr, [entree(t0 - 60000, "Read"), entree(t0 + decalage, "Bash")].join(NL) + NL, "utf8");
    sortie = execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", "--pilot", PILOT, "--contexte-json"],
      { cwd: P, encoding: "utf8", timeout: delaiSousCharge(120000), input: JSON.stringify({ session_id: "s-test", transcript_path: tr }) });
    const fin = Date.now();
    let debut = null;
    try { debut = Date.parse(JSON.parse(readFileSync(traceGestes, "utf8").trim().split(NL).pop()).debut_releve); } catch { /* trace absente : essai non probant (TF-2684) */ }
    probant = debut !== null && !Number.isNaN(debut) && debut <= t0 + decalage && t0 + decalage <= fin - 50;
    fenetre = debut === null ? `trace absente, lancement de ${fin - t0} ms, témoin à ${decalage} ms` : `fenêtre ${debut - t0} → ${fin - t0} ms, témoin à ${decalage} ms`;
    decalage = debut === null || Number.isNaN(debut) ? Math.max(1, Math.round((fin - t0) * 0.75)) : Math.max(1, Math.round((debut - t0) + (fin - debut) / 2));
  }
  const ctx = JSON.parse(sortie).hookSpecificOutput.additionalContext;
  check("TF-1635 (c) rouge → vert — un appel d'outil fait pendant le relevé est déclaré en tête, l'appel antérieur au relevé ne l'est pas", () => {
    if (!probant) throw new Error(`aucun des 4 essais n'a placé le geste témoin dans la fenêtre du relevé (${fenetre}) : cas non probant`);
    if (!/## Gestes faits AVANT la fin de ce relevé \(TF-1635\) : 1\b/.test(ctx)) throw new Error("le geste fait pendant le relevé n'est pas déclaré (ou l'appel antérieur est compté)");
    if (!/\(Bash\)/.test(ctx)) throw new Error("l'outil du geste n'est pas nommé");
    if (ctx.indexOf("Gestes faits AVANT") > ctx.indexOf("## Gates actifs")) throw new Error("la déclaration ne précède pas les gates");
  });
  check("TF-1635 (c) — la trace locale est écrite dans les métadonnées git du dépôt ouvert, rien de suivi", () => {
    const f = join(P, ".git", "digit-ai-gestes-avant-releve.jsonl");
    if (!existsSync(f) || !/"outil":"Bash"/.test(readFileSync(f, "utf8"))) throw new Error("trace locale absente");
  });
  check("TF-1635 (c) sens rouge — fenêtre sans geste : aucune déclaration ; transcription illisible : aucune erreur", () => {
    if (gestesDansFenetre(readFileSync(tr, "utf8"), Date.now() + 5000, Date.now() + 9000).length) throw new Error("un geste hors fenêtre est compté");
    if (gestesDansFenetre("pas du json\n{\"tool_use\":1}", 0, Date.now()).length) throw new Error("une ligne illisible produit un geste");
    if (/Gestes faits AVANT/.test(JSON.parse(sortieJson).hookSpecificOutput.additionalContext)) throw new Error("un relevé sans transcription déclare des gestes");
  });
}

// ---- TF-1829 (17/10/2026) : LE RÉSUMÉ R-47 AFFICHE LE PIRE CONSTAT, PAS LE PREMIER -------------
// L'ordre réel des constats d'oracle-conformite-projet, relevé sur un parc jetable le 17/10 : alias
// périmés (SANS_OBJET), hors histoire (SANS_OBJET), héritage (FAIL), secrets (PASS). Rouge : la lecture
// d'avant (le premier constat) rend « sans objet » ; vert : le FAIL d'héritage est affiché.
if (veut(1829)) {
  const { constatR47 } = await import(new URL("./lib-resume-r47.mjs", import.meta.url));
  const RELEVE = [
    { regle: "R-46", statut: "PASS", message: "autre règle" },
    { regle: "R-47", statut: "SANS_OBJET", message: "1 alias de transition PÉRIMÉ(S)" },
    { regle: "R-47", statut: "SANS_OBJET", message: "aucun artefact hors histoire" },
    { regle: "R-47", statut: "FAIL", message: "héritage du pilot non tenu — 5 absent(s)" },
    { regle: "R-47", statut: "PASS", message: "aucun secret sous forge" },
  ];
  check("TF-1829 rouge → vert — un « sans objet » placé avant ne cache plus le FAIL d'héritage", () => {
    const avant = RELEVE.find((x) => x.regle === "R-47");
    if (avant.statut !== "SANS_OBJET") throw new Error("la fixture ne reproduit plus le défaut d'avant");
    if (constatR47(RELEVE)?.statut !== "FAIL") throw new Error(`constat affiché : ${constatR47(RELEVE)?.statut}`);
  });
  check("TF-1829 — sans FAIL, « sans objet » prime sur « à jour » ; sans constat R-47, rien n'est inventé", () => {
    if (constatR47(RELEVE.filter((x) => x.statut !== "FAIL"))?.statut !== "SANS_OBJET") throw new Error("le sans objet n'est plus rendu");
    if (constatR47([{ regle: "R-47", statut: "PASS", message: "à jour" }])?.statut !== "PASS") throw new Error("un PASS seul n'est pas rendu");
    if (constatR47([{ regle: "R-46", statut: "FAIL" }]) !== null || constatR47(undefined) !== null) throw new Error("un constat est inventé");
  });
}

// ---- TF-1658 (14/10/2026) : LE SOCLE D'UN DÉPÔT TIERS JUGE LE TIERS À CHAQUE OUVERTURE --------
if (veut(1658)) {
  const T3 = mkdtempSync(join(tmpdir(), "ouverture-tiers-"));
  const tiers = join(T3, "tiers"), socle = join(T3, "socle");
  mkdirSync(tiers, { recursive: true }); mkdirSync(join(socle, "forge"), { recursive: true });
  const g = (...a) => execFileSync("git", ["-C", tiers, "-c", "user.email=t@t", "-c", "user.name=t", ...a], { encoding: "utf8" });
  writeFileSync(join(tiers, "a.txt"), "x\n"); g("init", "-q"); g("add", "-A"); g("commit", "-q", "-m", "t");
  writeFileSync(join(socle, "forge", "DEPOT-TIERS.json"), JSON.stringify({ chemin: tiers, git: true, commit: g("rev-parse", "HEAD").trim(), porcelain_initial: [], releve_le: "2026-10-14T00:00:00Z" }), "utf8");
  const intact = joue(socle);
  writeFileSync(join(tiers, "ecrit.md"), "x\n");
  const ecrit = joue(socle);
  check("TF-1658 rouge → vert — à l'ouverture du socle, le dépôt du tiers est dit intact, puis en DÉFAUT dès qu'on y a écrit", () => {
    if (!/## Dépôt du tiers en lecture seule \(TF-1658\)\n- intact/.test(intact)) throw new Error("le tiers intact n'est pas dit");
    if (!/\*\*DÉFAUT — écriture sous le dépôt du tiers.*ecrit\.md/.test(ecrit)) throw new Error("l'écriture sous le tiers n'est pas vue à l'ouverture");
  });
}

// ---- TF-1642 (14/10/2026) : L'OUVERTURE D'UN PRODUIT MESURE SON PROPRE DÉPÔT CONTRE SON DISTANT --
if (veut(1642)) {
  const T4 = mkdtempSync(join(tmpdir(), "ouverture-fraicheur-"));
  const nu = join(T4, "d.git"), lue = join(T4, "produit"), autre = join(T4, "autre");
  const gx = (d, ...a) => execFileSync("git", ["-C", d, "-c", "user.email=t@t", "-c", "user.name=t", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  execFileSync("git", ["init", "-q", "--bare", "--initial-branch=main", nu]);
  execFileSync("git", ["clone", "-q", nu, lue], { stdio: "ignore" });
  writeFileSync(join(lue, "a.txt"), "x\n"); gx(lue, "add", "-A"); gx(lue, "commit", "-q", "-m", "v0"); gx(lue, "push", "-q", "origin", "main");
  execFileSync("git", ["clone", "-q", nu, autre], { stdio: "ignore" });
  writeFileSync(join(autre, "b.txt"), "y\n"); gx(autre, "add", "-A"); gx(autre, "commit", "-q", "-m", "v1"); gx(autre, "push", "-q", "origin", "main");
  const sortie = joue(lue);
  check("TF-1642 rouge — un produit en retard sur son distant le lit à l'ouverture, avec l'écart et le geste", () => {
    if (!/## Fraîcheur du dépôt de ce produit \(TF-1642\)\n- \*\*EN RETARD\*\* — .*1 commit\(s\) de retard/.test(sortie)) throw new Error("le retard du dépôt du produit n'est pas dit");
    if (!/fraicheur-depot\.mjs" <dépôt>/.test(sortie)) throw new Error("la sonde pour tout autre dépôt lu n'est pas nommée");
  });
  gx(lue, "pull", "-q", "--ff-only");
  check("TF-1642 vert — à jour après le tirage : aucune alerte", () => {
    const s = joue(lue);
    if (/\*\*EN RETARD\*\*/.test(s) || !/0 commit\(s\) de retard/.test(s)) throw new Error("alerte ou écart faux sur un dépôt à jour");
  });
  // TF-2966 (01/12/2026) : le réalignement s'offre en un geste, et une racine hors de la branche de travail que le produit déclare se dit, en retard ou non.
  const declare = join(T4, "declare");
  execFileSync("git", ["clone", "-q", nu, declare], { stdio: "ignore" });
  writeFileSync(join(declare, "CLAUDE.md"), "# Produit factice\n\n## Branche de travail\n\nLe travail part d'`env/dev` ; il ne se commite jamais directement sur `main`.\n", "utf8");
  gx(declare, "add", "-A"); gx(declare, "commit", "-q", "-m", "déclaration de la branche de travail"); gx(declare, "push", "-q", "origin", "main");
  gx(autre, "pull", "-q", "--ff-only");
  writeFileSync(join(autre, "c.txt"), "z\n"); gx(autre, "add", "-A"); gx(autre, "commit", "-q", "-m", "v2"); gx(autre, "push", "-q", "origin", "main");
  check("TF-2966 vert — un produit en retard reçoit le réalignement en un geste (`merge --ff-only`) dans le relevé d'ouverture", () => {
    const s = joue(declare);
    if (!/\*\*EN RETARD\*\* — .*réalignement \(avance rapide[^)]*\) : git -C "[^"]+" merge --ff-only origin\/main/.test(s)) throw new Error(`le geste de réalignement n'est pas dit : ${s.slice(s.indexOf("## Fraîcheur"), s.indexOf("## Fraîcheur") + 700)}`);
  });
  gx(declare, "pull", "-q", "--ff-only");
  check("TF-2966 rouge — une racine à jour mais sur `main`, que le produit déclare interdite au travail, est signalée HORS de la branche de travail", () => {
    const s = joue(declare);
    if (!/## Fraîcheur du dépôt de ce produit \(TF-1642\)\n- .*0 commit\(s\) de retard.*RACINE HORS de la branche de travail déclarée : sur « main »/.test(s)) throw new Error(`signal absent : ${s.slice(s.indexOf("## Fraîcheur"), s.indexOf("## Fraîcheur") + 700)}`);
  });
  gx(declare, "switch", "-q", "-c", "env/dev1");
  check("TF-2966 vert — la même racine sur une branche de développeur : aucun signal", () => {
    if (/RACINE HORS de la branche de travail/.test(joue(declare))) throw new Error("signal sur une branche de travail");
  });
}

// ---- TF-1676 (14/10/2026) : LA RÈGLE DES NOMS ATTEINT CHAQUE PRODUIT, SELON LA VISIBILITÉ MESURÉE --
if (veut(1676)) {
  const sansDistant = joue(mkdtempSync(join(tmpdir(), "ouverture-noms-")));
  check("TF-1676 — sans visibilité mesurable, la règle du 01/10 est dite et la mesure demandée avant toute pseudonymisation", () => {
    if (!/## Noms réels dans ce dépôt \(TF-1676\)\n- Visibilité NON mesurée/.test(sansDistant)) throw new Error("la règle des noms n'atteint pas le produit");
    if (!/Les dépôts privés peuvent conserver des données de type nom/.test(sansDistant)) throw new Error("la règle humaine n'est pas citée");
  });
  // TF-1955 (29/10/2026) : le produit « git local dès la naissance » n'a aucun remote ; `gh repo view` y répond « no git
  // remotes found ». Mesuré le 20/10 : « Visibilité NON mesurée » dans 30 des 55 sessions. Vert : un dépôt SANS remote
  // est dit LOCAL, une fois, sans demander une mesure impossible. Rouge : un dépôt AVEC un remote que gh ne sait pas lire
  // (hôte non GitHub) reste « NON mesurée » et nomme la cause rendue par gh.
  const localSeul = mkdtempSync(join(tmpdir(), "ouverture-noms-local-"));
  execFileSync("git", ["init", "-q"], { cwd: localSeul });
  const sLocal = joue(localSeul);
  check("TF-1955 — un dépôt sans remote est dit LOCAL (visibilité sans objet), et n'avertit plus d'une mesure manquée", () => {
    const l = (sLocal.split("## Noms réels dans ce dépôt (TF-1676)")[1] || "").split("\n## ")[0];
    if (!/Dépôt LOCAL, sans dépôt distant/.test(l)) throw new Error(`cas du dépôt local non dit : ${l.slice(0, 200)}`);
    if (/NON mesurée/.test(l)) throw new Error("l'avertissement « NON mesurée » persiste sur un dépôt qui n'a aucun remote");
    if (!/Les dépôts privés peuvent conserver des données de type nom/.test(l)) throw new Error("la règle humaine n'est plus citée");
  });
  const horsGithub = mkdtempSync(join(tmpdir(), "ouverture-noms-devops-"));
  execFileSync("git", ["init", "-q"], { cwd: horsGithub });
  execFileSync("git", ["remote", "add", "origin", "https://dev.azure.com/org/projet/_git/depot"], { cwd: horsGithub });
  const sDevops = joue(horsGithub);
  check("TF-1955 rouge — un remote que gh ne sait pas lire reste « NON mesurée » et nomme la cause", () => {
    const l = (sDevops.split("## Noms réels dans ce dépôt (TF-1676)")[1] || "").split("\n## ")[0];
    if (!/Visibilité NON mesurée \(`gh repo view --json visibility` sans réponse : [^)]{3,}\)/.test(l)) throw new Error(`mesure manquée non nommée : ${l.slice(0, 260)}`);
    if (/Dépôt LOCAL/.test(l)) throw new Error("un dépôt qui a un remote est dit local");
  });
  const ghOk = spawnSync("gh", ["auth", "status"], { encoding: "utf8", timeout: 15000 }).status === 0;
  if (!ghOk) console.log("[NON JOUÉ] 1 cas — TF-1676 visibilité mesurée : gh absent ou non authentifié sur ce poste");
  else {
    const P = mkdtempSync(join(tmpdir(), "ouverture-noms-public-"));
    execFileSync("git", ["init", "-q"], { cwd: P });
    execFileSync("git", ["remote", "add", "origin", "https://github.com/iguane39/digit-ai-factory.git"], { cwd: P });
    const s = joue(P);
    check("TF-1676 rouge — dépôt PUBLIC mesuré par gh : aucun nom réel n'y entre (la règle des dépôts privés ne s'y applique pas)", () => {
      if (!/Dépôt PUBLIC \(mesuré par gh\)/.test(s)) throw new Error(`visibilité non mesurée ou fausse : ${(s.split("Noms réels")[1] || "").slice(0, 200)}`);
    });
  }
}

// ---- TF-2048 (02/11/2026) : un rouge neuf de consommateur, laissé par une propagation, se relit à l'ouverture du pilot ----------------------
if (veut(2048)) {
  const dossier = mkdtempSync(join(tmpdir(), "ouverture-consommateurs-"));
  const trace = join(dossier, "consommateurs-rouges.jsonl");
  const ROUGE = { ts: "2026-10-21T08:00:00.000Z", evenement: "rouge-neuf", depot: "digit-ai-forge-design", regle: "C1", commande: "node oracles/self-test.mjs",
    skills: ["digit-ai-page-html"], extrait: "[FAIL] V23 contenu sous 75 % de la fenetre" };
  // Joué comme la session du pilot (sans --pilot) ou comme celle d'un produit (--pilot), la trace désignée par FORGE_TRACE_CONSOMMATEURS.
  // TF-2179 (05/11/2026) : le parc est JETABLE (FORGE_ROOT), comme dans le banc D-135 plus bas et dans les bancs TF-1521. Sans lui, l'ouverture du pilot
  // relevait l'héritage des produits RÉELS du poste : mesuré le 05/11/2026 sur 31 produits, `relever-heritage.mjs` prenait 92 s, l'ouverture entière
  // 107 à 132 s pour une borne de 120 s, donc ETIMEDOUT dès que d'autres agents jouaient en même temps ; joué seul, le cas passait. Ce banc ne juge
  // que la section des consommateurs : son verdict ne doit pas dépendre du nombre de produits du poste ni de sa charge.
  const parc = mkdtempSync(join(tmpdir(), "ouverture-consommateurs-parc-"));
  mkdirSync(join(parc, "produit-factice", "forge"), { recursive: true });
  writeFileSync(join(parc, "produit-factice", "forge", "ledger.jsonl"), "", "utf8");
  const durees = [];
  const jouerOuverture = (cwd, enProduit) => {
    const t0 = Date.now();
    try {
      return execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", ...(enProduit ? ["--pilot", PILOT] : [])],
        { cwd, encoding: "utf8", timeout: delaiSousCharge(120000), env: { ...process.env, FORGE_TRACE_CONSOMMATEURS: trace, FORGE_ROOT: parc } });
    } finally { if (!enProduit) durees.push(Date.now() - t0); }
  };
  const cwd = mkdtempSync(join(tmpdir(), "ouverture-consommateurs-cwd-"));
  const SECTION = "## Consommateurs des skills";
  check("TF-2048 vert — sans trace, l'ouverture du pilot ne dit rien des consommateurs", () => {
    if (jouerOuverture(cwd, false).includes(SECTION)) throw new Error("une trace absente fait parler l'ouverture");
  });
  writeFileSync(trace, JSON.stringify(ROUGE) + NL, "utf8");
  const pilote = jouerOuverture(cwd, false);
  check("TF-2048 rouge — un rouge neuf non levé est dit à l'ouverture du pilot : dépôt, commande, règle, remède", () => {
    const l = pilote.split(SECTION)[1] || "";
    if (!/1 rouge\(s\) neuf\(s\)/.test(pilote) || !/digit-ai-forge-design/.test(l) || !/node oracles\/self-test\.mjs/.test(l) || !/C1/.test(l) || !/--rejouer-consommateurs/.test(l))
      throw new Error(`section absente ou incomplète : ${l.slice(0, 300)}`);
  });
  check("TF-2048 — chez un produit (--pilot), l'ouverture ne le dit pas : il ne propage rien et ne peut pas réparer un consommateur", () => {
    if (jouerOuverture(cwd, true).includes(SECTION)) throw new Error("la section est imprimée chez un produit");
  });
  writeFileSync(trace, JSON.stringify(ROUGE) + NL + JSON.stringify({ ts: "2026-11-02T08:00:00.000Z", evenement: "leve", depot: "digit-ai-forge-design" }) + NL, "utf8");
  check("TF-2048 remède joué — le rouge levé par un rejeu ne revient plus à l'ouverture", () => {
    if (jouerOuverture(cwd, false).includes(SECTION)) throw new Error("un rouge levé est encore dit");
  });
  // TF-2179 : le sens rouge de l'isolement. Sur le parc réel du poste (31 produits le 05/11/2026) ce passage relevait 31 produits ; sur le parc jetable
  // il n'en relève qu'un. La durée de chaque passage est DITE dans le nom du cas, pas bornée plus bas que le délai de 120 s de l'appel : une borne
  // serrée remettrait le verdict sous la dépendance de la charge. Mesure avant : 107 à 132 s ; après : voir le nom du cas.
  let dit = "", panne = null;
  try { dit = jouerOuverture(cwd, false); } catch (e) { panne = e; }
  check(`TF-2179 — le cas ouvre le pilot sur son parc jetable (1 produit relevé, pas les produits réels du poste) : ${durees.length} passages du pilot, de ${Math.min(...durees)} à ${Math.max(...durees)} ms, délai 120 000 ms`, () => {
    if (panne) throw new Error(`l'ouverture du pilot n'a pas rendu la main : ${String(panne.message).slice(0, 160)}`);
    if (!/- 1 produit\(s\) relevé\(s\)/.test(dit)) throw new Error(`le relevé d'héritage ne porte pas le seul produit factice : ${(dit.split("## Héritage des produits")[1] || "section absente").slice(0, 200)}`);
  });
}

// ---- D-135 (a) du 02/11/2026 : le rejeu hebdomadaire part en arrière-plan, l'ouverture ne l'attend pas -------------------------------------
// Un dépôt FACTICE dont la vérification ATTEND qu'on la libère (fichier `liberer`) : si l'ouverture attendait le rejeu, elle ne rendrait pas la main.
// Table et trace sont jetables ; la vraie table (4 dépôts, 50 minutes au plus) n'est jamais jouée.
if (veut(135)) {
  const dormir = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  const attendreQue = (cond, ms) => { const fin = Date.now() + ms; while (Date.now() < fin) { if (cond()) return true; dormir(250); } return cond(); };
  const dossier = mkdtempSync(join(tmpdir(), "ouverture-rejeu-"));
  const racine = join(dossier, "forges");
  const depot = join(racine, "faux-depot-long");
  mkdirSync(depot, { recursive: true });
  // Un produit factice sous la racine : sans lui, le relevé d'héritage de l'ouverture est vide, et l'ouverture le JOURNALISE dans
  // `todo/HERITAGE-RELEVES.jsonl` (suivi par git) ; avec lui, le référentiel de pseudonymes absent de la recette empêche toute écriture.
  mkdirSync(join(racine, "produit-factice", "forge"), { recursive: true });
  writeFileSync(join(racine, "produit-factice", "forge", "ledger.jsonl"), "", "utf8");
  const liberer = join(dossier, "liberer");
  // TF-2234 (06/11/2026) : le factice doit survivre aux 3 ouvertures jouées avant sa libération. À 120 s, il mourait sous la charge
  // (une ouverture à 96 s le 06/11) : la vérification coupée n'écrivait aucun rouge, et 2 cas tombaient avec le minutage.
  // Sa vie se dérive du délai d'une ouverture : seule une ouverture coupée, qui échoue sous son propre nom, peut encore l'épuiser.
  const DELAI_OUVERTURE = 240000;
  const VIE_FACTICE = 3 * DELAI_OUVERTURE + 60000;
  writeFileSync(join(depot, "attendre.mjs"), [
    'import { existsSync } from "node:fs";',
    `const L = ${JSON.stringify(liberer)};`,
    `const fin = Date.now() + ${VIE_FACTICE};`,
    "while (!existsSync(L) && Date.now() < fin) await new Promise((r) => setTimeout(r, 200));",
    'console.log(existsSync(L) ? "[FAIL] rouge-du-rejeu-factice" : "[FAIL] jamais-libere");',
    "process.exit(1);",
  ].join(NL) + NL, "utf8");
  const tablePath = join(dossier, "table-recette.json");
  writeFileSync(tablePath, JSON.stringify({ mesure_le: "2026-11-02", consommateurs: [{ depot: "faux-depot-long", skills: ["digit-ai-page-html"],
    verification: { commande: ["node", "attendre.mjs"], delai_ms: VIE_FACTICE, extracteur: { nom: "banc", motif: "^\\s*\\[FAIL\\]\\s+(.+?)\\s*$", drapeaux: "gm", groupe: 1 } } }] }), "utf8");
  const trace = join(dossier, "consommateurs-rouges.jsonl");
  const etatPath = join(dossier, "rejeu-hebdomadaire.json");
  const verrouPath = join(dossier, "rejeu-hebdomadaire.verrou");
  const cwd = mkdtempSync(join(tmpdir(), "ouverture-rejeu-cwd-"));
  const SECTION = "## Rejeu hebdomadaire des consommateurs des skills";
  const lire = (p) => { try { return JSON.parse(readFileSync(p, "utf8")); } catch { return null; } };
  // TF-3427 (24/12/2026) : la recette désigne SON dossier de skills installés. Sans lui, le rejeu détaché (`oracle-skills.mjs`) lisait la configuration du
  // poste : là où `~/.claude` n'existe pas (la machine hébergée), il sortait « SKIP » avant de prendre son verrou, et 4 cas tombaient sans que le rejeu soit
  // en cause. Reproduit sur le poste avec un répertoire personnel vide : 4 cas en échec ; avec le dossier désigné : 0.
  const skillsDeLaRecette = join(dossier, "skills-installes");
  mkdirSync(skillsDeLaRecette, { recursive: true });
  const base = { ...process.env, FORGE_SANS_OBSERVATION: "1", FORGE_ROOT: racine, FORGE_TRACE_CONSOMMATEURS: trace, FORGE_TABLE_CONSOMMATEURS: tablePath, FORGE_SKILLS_INSTALLES: skillsDeLaRecette };
  // `undefined` retire la variable du processus lancé : c'est ce qui rétablit le lancement.
  const jouerRejeu = (extra = {}, enProduit = false) => {
    const t0 = Date.now();
    const out = execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", ...(enProduit ? ["--pilot", PILOT] : [])],
      { cwd, encoding: "utf8", timeout: DELAI_OUVERTURE, env: { ...base, ...extra } });
    return { out, ms: Date.now() - t0 };
  };
  const LANCE = { FORGE_SANS_REJEU_HEBDOMADAIRE: undefined };
  try {
    const temoin = jouerRejeu({ FORGE_SANS_REJEU_HEBDOMADAIRE: "1" });
    check("D-135 vert — FORGE_SANS_REJEU_HEBDOMADAIRE=1 : l'ouverture ne lance rien, n'écrit ni état ni verrou", () => {
      if (temoin.out.includes(SECTION) || existsSync(etatPath) || existsSync(verrouPath)) throw new Error("un rejeu est lancé malgré le drapeau");
    });

    const lance = jouerRejeu(LANCE);
    const apresRetour = attendreQue(() => lire(etatPath)?.dernier?.statut === "en-cours", 30000);
    const verrou = lire(verrouPath);
    check("D-135 rouge — l'ouverture lance le rejeu, REND LA MAIN sans l'attendre, et le rejeu lui survit (processus détaché, toujours en cours, verrou posé)", () => {
      if (!lance.out.includes(SECTION) || !/lancé en arrière-plan/.test(lance.out)) throw new Error(`lancement non dit : ${lance.out.slice(lance.out.indexOf("## Rejeu") >= 0 ? lance.out.indexOf("## Rejeu") : 0, 400)}`);
      if (existsSync(liberer)) throw new Error("le dépôt factice a été libéré avant la fin de l'ouverture");
      if (!apresRetour || !verrou) throw new Error(`après le retour du hook : état ${JSON.stringify(lire(etatPath))}, verrou ${JSON.stringify(verrou)}`);
      try { process.kill(verrou.pid, 0); } catch { throw new Error(`le processus du rejeu (pid ${verrou.pid}) n'a pas survécu à l'ouverture`); }
    });
    const msLancement = Number((/lancement en (\d+) ms/.exec(lance.out) || [])[1]);
    console.log(`  (mesure : ouverture sans lancement ${temoin.ms} ms, avec lancement ${lance.ms} ms, appel de lancement ${msLancement} ms ; rejeu factice encore en cours au retour)`);
    // TF-2234 (06/11/2026) : l'écart entre 2 ouvertures complètes mesurait la charge du poste, pas le lancement (96 s contre 47 s un passage,
    // 40 s contre 52 s le suivant). Le coût se juge sur l'appel de lancement, mesuré dans le hook ; l'attente, sur le factice encore bloqué au retour
    // (cas rouge ci-dessus) : une ouverture qui l'attendrait serait coupée à DELAI_OUVERTURE, bien avant VIE_FACTICE. L'écart reste affiché, pour information.
    check("D-135 — 0 seconde de plus à attendre : le lancement lui-même prend moins de 2 s, mesuré dans le hook", () => {
      const borne = borneSousCharge(2000, facteurDeCharge());   // TF-2511
      if (!(msLancement < borne)) throw new Error(`appel de lancement : ${msLancement} ms, au-delà de ${borne} ms (2 s au repos, à l'échelle de la charge mesurée par le témoin)`);
    });

    const debut = lire(etatPath)?.dernier?.debut;
    const seconde = jouerRejeu(LANCE);
    check("D-135 — une seconde ouverture pendant que le rejeu tourne n'en lance pas un autre", () => {
      if (/lancé en arrière-plan/.test(seconde.out)) throw new Error("un second rejeu est lancé");
      if (lire(etatPath)?.dernier?.debut !== debut) throw new Error(`l'état a été réécrit : ${debut} -> ${lire(etatPath)?.dernier?.debut}`);
    });

    const autre = mkdtempSync(join(tmpdir(), "ouverture-rejeu-produit-"));
    const produit = jouerRejeu({ ...LANCE, FORGE_TRACE_CONSOMMATEURS: join(autre, "consommateurs-rouges.jsonl") }, true);
    check("D-135 — chez un produit (--pilot), l'ouverture ne lance aucun rejeu et n'écrit aucun état", () => {
      if (produit.out.includes(SECTION) || existsSync(join(autre, "rejeu-hebdomadaire.json")) || existsSync(join(autre, "rejeu-hebdomadaire.verrou"))) throw new Error("un rejeu part d'un produit");
    });
    rmSync(autre, { recursive: true, force: true });

    writeFileSync(liberer, "1", "utf8");
    console.log(`  (mesure : rejeu factice libéré ${Date.now() - Date.parse(debut)} ms après son début, pour une vie de ${VIE_FACTICE} ms ; 120 000 ms avant TF-2234)`);
    const fini =attendreQue(() => lire(etatPath)?.dernier?.statut === "termine", 60000);
    const etat = lire(etatPath);
    check("D-135 — le rejeu écrit sa date de début et de fin à côté de la trace, retire son verrou, et trace le rouge neuf avec son origine", () => {
      if (!fini) throw new Error(`rejeu non terminé : ${JSON.stringify(etat)}`);
      const c = etat.dernier_complet;
      if (!c || !c.debut || !c.fin || Date.parse(c.fin) < Date.parse(c.debut) || c.debut !== debut) throw new Error(`dates : ${JSON.stringify(c)}`);
      if (existsSync(verrouPath)) throw new Error("verrou non retiré");
      const l = readFileSync(trace, "utf8").trim().split(NL).map((x) => JSON.parse(x));
      if (l.length !== 1 || l[0].evenement !== "rouge-neuf" || l[0].depot !== "faux-depot-long" || l[0].origine !== "rejeu-hebdomadaire") throw new Error(`trace : ${JSON.stringify(l)}`);
    });

    const suivante = jouerRejeu(LANCE);
    check("D-135 — à l'ouverture suivante, le rouge s'affiche (ligne « rejeu hebdomadaire », dépôt, commande, remède) et rien n'est relancé avant 7 jours", () => {
      const l = suivante.out.split("## Consommateurs des skills")[1] || "";
      if (!/rejeu hebdomadaire/.test(l) || !/faux-depot-long/.test(l) || !/node attendre\.mjs/.test(l) || !/--rejouer-consommateurs/.test(l)) throw new Error(`rouge non affiché : ${suivante.out.slice(0, 300)}`);
      if (/lancé en arrière-plan/.test(suivante.out) || lire(etatPath)?.dernier?.debut !== debut) throw new Error("un rejeu a été relancé à moins de 7 jours");
    });
  } finally {
    try { writeFileSync(liberer, "1", "utf8"); } catch { /* le dossier jetable est déjà retiré */ }
    attendreQue(() => !existsSync(verrouPath), 15000);
    rmSync(dossier, { recursive: true, force: true });
    rmSync(cwd, { recursive: true, force: true });
  }
}

// ---- TF-2067 : le journal d'héritage de l'ouverture du pilot s'écrit où FORGE_HERITAGE_RELEVES le désigne ------------------------------------
// Tables de pseudonymes PRÉSENTES et produit connu d'elles : c'est le cas où l'ouverture journalise, donc le seul où une recette écrirait
// `todo/HERITAGE-RELEVES.jsonl` si le déroutement manquait (jusqu'ici seule l'absence des tables l'en empêchait). Tout est jetable.
if (veut(2067)) {
  const dossier = mkdtempSync(join(tmpdir(), "ouverture-heritage-"));
  const racine = join(dossier, "parc");
  mkdirSync(join(racine, "produit-banc-heritage", "forge"), { recursive: true });
  writeFileSync(join(racine, "produit-banc-heritage", "forge", "ledger.jsonl"), "", "utf8");
  writeFileSync(join(dossier, "_noms-interdits.json"), JSON.stringify({ noms: [], identifiants: [], sigles: [], pseudonymes: {} }), "utf8");
  writeFileSync(join(dossier, "_produits-pseudonymes.json"), JSON.stringify({ produits: { "produit-banc-heritage": "Produit-77" } }), "utf8");
  const journal = join(dossier, "HERITAGE-RELEVES.jsonl");
  const cwd = mkdtempSync(join(tmpdir(), "ouverture-heritage-cwd-"));
  const jouer = (extra) => execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme"],
    { cwd, encoding: "utf8", timeout: delaiSousCharge(120000), env: { ...process.env, FORGE_ROOT: racine, FORGE_NOMS_INTERDITS: join(dossier, "_noms-interdits.json"),
      FORGE_PRODUITS_PSEUDO: join(dossier, "_produits-pseudonymes.json"), FORGE_HERITAGE_RELEVES: journal, ...extra } });
  try {
    const sortie = jouer({});
    check("TF-2067 vert — avec des tables présentes, le relevé d'héritage est journalisé dans le fichier désigné, sous pseudonyme", () => {
      if (!existsSync(journal)) throw new Error(`rien écrit dans ${journal} (sortie : ${sortie.slice(0, 200)})`);
      const lignes = readFileSync(journal, "utf8").split(NL).filter(Boolean);
      if (lignes.length !== 1) throw new Error(`${lignes.length} lignes écrites, une attendue`);
      const noms = (JSON.parse(lignes[0]).produits || []).map((p) => p.produit);
      if (!noms.includes("Produit-77")) throw new Error(`pseudonyme absent du journal : ${noms.join(", ")}`);
      if (/produit-banc-heritage/.test(lignes[0])) throw new Error("le nom réel du produit est entré dans le journal");
    });
  } finally {
    rmSync(dossier, { recursive: true, force: true });
    rmSync(cwd, { recursive: true, force: true });
  }
}

veut(2335);
// ---- TF-2335 (10/11/2026, RP-12 de Produit-84) : le remède prescrit à une collision d'indice est une commande qui MARCHE chez le produit.
// Le message disait `node scripts/allouer-indice.mjs`, chemin relatif : chez un produit, ce script n'existe pas (il vit au pilot) et la
// commande prescrite échouait. Le banc joue le hook d'un produit sans `scripts\` contre un pilot factice dont le contrôle d'unicité rend une
// collision, puis EXÉCUTE la commande imprimée (le remède qu'on recommande se joue, TF-1013) : elle doit trouver son script.
if (sectionVoulue) {
  const pilotFactice = mkdtempSync(join(tmpdir(), "ouverture-indice-pilot-"));
  const produitSansScripts = mkdtempSync(join(tmpdir(), "ouverture-indice-produit-"));
  try {
    const git = (...a) => execFileSync("git", ["-C", pilotFactice, "-c", "user.email=banc@example.invalid", "-c", "user.name=banc", ...a], { encoding: "utf8" });
    git("init", "-q"); git("commit", "-q", "--allow-empty", "-m", "banc");
    mkdirSync(join(pilotFactice, "scripts"), { recursive: true });
    writeFileSync(join(pilotFactice, "scripts", "indices-uniques.mjs"), "console.log(JSON.stringify({ collisions: [{ ou: 'output/x.md', message: \"indice 'a' partagé : l'indice existe déjà\" }], passif: 0 }));" + NL);
    writeFileSync(join(pilotFactice, "scripts", "allouer-indice.mjs"), "console.log('allouer-indice-joue');" + NL);
    const sortie = execFileSync(process.execPath, [hook, "--sans-readme", "--pilot", pilotFactice], { cwd: produitSansScripts, encoding: "utf8", timeout: delaiSousCharge(120000) });
    const m = sortie.match(/réindexer le plus récent : `(node [^`]+)`/);
    check("TF-2335 vert — la collision d'indice est dite chez le produit avec une commande de réindexation", () => {
      if (!m) throw new Error(`commande de réindexation absente de la sortie : ${sortie.slice(0, 300)}`);
    });
    check("TF-2335 vert — la commande imprimée porte le chemin RÉSOLU du pilot, pas un chemin relatif", () => {
      const attendu = join(pilotFactice, "scripts", "allouer-indice.mjs").replace(/\\/g, "/");
      if (!m || !m[1].includes(attendu)) throw new Error(`chemin du pilot absent de « ${m && m[1]} » (attendu : ${attendu})`);
    });
    check("TF-2335 vert — la commande imprimée, jouée depuis le produit, trouve son script", () => {
      if (!m) throw new Error("pas de commande à jouer");
      const r = spawnSync(m[1], { cwd: produitSansScripts, shell: true, encoding: "utf8" });
      if (r.status !== 0 || !/allouer-indice-joue/.test(r.stdout || "")) throw new Error(`commande imprimée en échec (exit ${r.status}) : ${(r.stderr || "").slice(0, 200)}`);
    });
    check("TF-2335 rouge — l'ancien message (chemin relatif) échoue chez un produit sans scripts\\", () => {
      const r = spawnSync("node scripts/allouer-indice.mjs", { cwd: produitSansScripts, shell: true, encoding: "utf8" });
      if (r.status === 0) throw new Error("la commande relative réussit chez le produit : le banc ne distingue plus l'ancien message du nouveau");
    });
  } finally {
    rmSync(pilotFactice, { recursive: true, force: true });
    rmSync(produitSansScripts, { recursive: true, force: true });
  }
}

// ---- TF-2442 (12/11/2026, RP-26) : un workflow hébergé en échec 2 fois de suite se dit à l'ouverture du pilot, relevé en arrière-plan -------------------
// Le fait : le workflow de programmation des publications d'un produit a échoué 5 fois de suite du 03 au 12/11, 9 jours sans alerte. Un produit FICTIF (vrai
// dépôt git, remote GitHub fictif jamais interrogé, un workflow local) et un FAUX `gh` qui ATTEND qu'on le libère : si l'ouverture attendait le relevé, elle ne
// rendrait pas la main. Aucun réseau, aucun nom réel ; la trace et le parc sont jetables.
if (veut(2442)) {
  const dormir = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  const attendreQue = (cond, ms) => { const fin = Date.now() + ms; while (Date.now() < fin) { if (cond()) return true; dormir(250); } return cond(); };
  const dossier = mkdtempSync(join(tmpdir(), "ouverture-workflows-"));
  const racine = join(dossier, "parc");
  const produit = join(racine, "produit-fictif-a");
  mkdirSync(join(produit, "forge"), { recursive: true });
  writeFileSync(join(produit, "forge", "ledger.jsonl"), "", "utf8");
  mkdirSync(join(produit, ".github", "workflows"), { recursive: true });
  writeFileSync(join(produit, ".github", "workflows", "programmer.yml"), "name: programmer" + NL, "utf8");
  spawnSync("git", ["init", "-q"], { cwd: produit });
  spawnSync("git", ["remote", "add", "origin", "https://github.com/acme-fictif/depot-fictif.git"], { cwd: produit });
  const liberer = join(dossier, "liberer"), appels = join(dossier, "appels-gh.txt"), trace = join(dossier, "workflows-heberges.json");
  const DELAI_OUVERTURE = 240000;
  const VIE_FACTICE = 3 * DELAI_OUVERTURE + 60000;
  const runsFaux = [1, 2, 3, 4, 5].map((n) => ({ databaseId: n, workflowName: "programmer", status: "completed", conclusion: "failure", createdAt: `2026-11-0${n + 3}T06:00:00Z`, url: `https://exemple.invalid/runs/${n}` }));
  const ghFaux = join(dossier, "gh-faux.mjs");
  writeFileSync(ghFaux, [
    'import { existsSync, appendFileSync } from "node:fs";',
    `appendFileSync(${JSON.stringify(appels)}, process.argv.slice(2).join(" ") + ${JSON.stringify(NL)});`,
    `const L = ${JSON.stringify(liberer)}; const fin = Date.now() + ${VIE_FACTICE};`,
    "while (!existsSync(L) && Date.now() < fin) await new Promise((r) => setTimeout(r, 200));",
    `console.log(${JSON.stringify(JSON.stringify(runsFaux))});`,
  ].join(NL) + NL, "utf8");
  const cwd = mkdtempSync(join(tmpdir(), "ouverture-workflows-cwd-"));
  const SECTION = "## Workflows hébergés des produits";
  const lire = (p) => { try { return JSON.parse(readFileSync(p, "utf8")); } catch { return null; } };
  const base = { ...process.env, FORGE_SANS_OBSERVATION: "1", FORGE_ROOT: racine, FORGE_TRACE_WORKFLOWS: trace, FORGE_GH_SCRIPT: ghFaux, FORGE_DELAI_GH_MS: String(VIE_FACTICE + 60000) };
  const LANCE = { FORGE_SANS_RELEVE_WORKFLOWS: undefined };   // `undefined` retire la variable du processus lancé : c'est ce qui rétablit le lancement
  const jouer = (extra = {}, enProduit = false) => {
    const t0 = Date.now();
    const out = execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", ...(enProduit ? ["--pilot", PILOT] : [])],
      { cwd, encoding: "utf8", timeout: DELAI_OUVERTURE, env: { ...base, ...extra } });
    return { out, ms: Date.now() - t0 };
  };
  try {
    const temoin = jouer({ FORGE_SANS_RELEVE_WORKFLOWS: "1" });
    check("TF-2442 vert — FORGE_SANS_RELEVE_WORKFLOWS=1 : l'ouverture ne lance rien et ne dit rien des workflows", () => {
      if (temoin.out.includes(SECTION) || existsSync(trace) || existsSync(`${trace}.verrou`) || existsSync(appels)) throw new Error("un relevé est lancé malgré le drapeau");
    });

    const premiere = jouer(LANCE);
    const verrouPose = attendreQue(() => lire(`${trace}.verrou`) !== null, 30000);
    const verrou = lire(`${trace}.verrou`);
    check("TF-2442 rouge — l'ouverture lance le relevé, REND LA MAIN sans l'attendre, et le relevé lui survit (processus détaché, verrou posé, gh encore bloqué)", () => {
      if (!premiere.out.includes(SECTION) || !/relevé relancé en arrière-plan/.test(premiere.out) || !/aucun relevé encore/.test(premiere.out)) throw new Error(`lancement non dit : ${premiere.out.slice(Math.max(0, premiere.out.indexOf("## Workflows")), 500)}`);
      if (existsSync(liberer)) throw new Error("le faux gh a été libéré avant la fin de l'ouverture");
      if (!verrouPose || !verrou) throw new Error(`après le retour du hook : verrou ${JSON.stringify(verrou)}`);
      try { process.kill(verrou.pid, 0); } catch { throw new Error(`le processus du relevé (pid ${verrou.pid}) n'a pas survécu à l'ouverture`); }
      if (existsSync(trace)) throw new Error("la trace existe avant que gh ait répondu : l'ouverture a attendu le relevé");
    });
    const msLancement = Number((/lancement en (\d+) ms/.exec(premiere.out) || [])[1]);
    console.log(`  (mesure : ouverture sans lancement ${temoin.ms} ms, avec lancement ${premiere.ms} ms, appel de lancement ${msLancement} ms ; faux gh encore bloqué au retour)`);
    check("TF-2442 — le hook reste synchrone et court : le lancement lui-même prend moins de 2 s, mesuré dans le hook (la coupure est à 60 s, la borne du hook à 45 s)", () => {
      const borne = borneSousCharge(2000, facteurDeCharge());   // TF-2511
      if (!(msLancement < borne)) throw new Error(`appel de lancement : ${msLancement} ms, au-delà de ${borne} ms (2 s au repos, à l'échelle de la charge mesurée par le témoin)`);
    });

    const pendant = jouer(LANCE);
    check("TF-2442 — une seconde ouverture pendant que le relevé tourne n'en lance pas un autre", () => {
      if (/relevé relancé en arrière-plan/.test(pendant.out)) throw new Error("un second relevé est lancé");
      if ((readFileSync(appels, "utf8").match(/\n/g) || []).length !== 1) throw new Error(`gh appelé ${(readFileSync(appels, "utf8").match(/\n/g) || []).length} fois`);
    });

    const autre = mkdtempSync(join(tmpdir(), "ouverture-workflows-produit-"));
    const enProduit = jouer({ ...LANCE, FORGE_TRACE_WORKFLOWS: join(autre, "t.json") }, true);
    check("TF-2442 — chez un produit (--pilot), l'ouverture ne lance aucun relevé et n'écrit rien", () => {
      if (enProduit.out.includes(SECTION) || existsSync(join(autre, "t.json")) || existsSync(join(autre, "t.json.verrou"))) throw new Error("un relevé part d'un produit");
    });
    rmSync(autre, { recursive: true, force: true });

    writeFileSync(liberer, "1", "utf8");
    const fini = attendreQue(() => lire(trace) !== null && !existsSync(`${trace}.verrou`), 60000);
    check("TF-2442 — le relevé écrit sa trace (produit, workflow, 5 échecs de suite), retire son verrou, et n'a lancé que `gh run list`", () => {
      const t = lire(trace);
      if (!fini || !t) throw new Error(`relevé non terminé : trace ${JSON.stringify(t)}`);
      const e = t.produits?.[0]?.en_echec?.[0];
      if (t.produits.length !== 1 || t.produits[0].produit !== "produit-fictif-a" || e?.workflow !== "programmer" || e?.consecutifs !== 5) throw new Error(`trace : ${JSON.stringify(t.produits)}`);
      const l = readFileSync(appels, "utf8").split(NL).filter(Boolean);
      if (l.length !== 1 || !/^run list --repo acme-fictif\/depot-fictif /.test(l[0])) throw new Error(`appels à gh : ${JSON.stringify(l)}`);
    });

    const suivante = jouer(LANCE);
    check("TF-2442 rouge — à l'ouverture suivante, le workflow en échec est NOMMÉ (produit, workflow, 5 fois de suite, depuis le 04/11, adresse) et rien n'est relancé avant 60 min", () => {
      const l = suivante.out.split(SECTION)[1] || "";
      if (!/produit-fictif-a/.test(l) || !/`programmer` en échec 5 fois de suite/.test(l) || !/depuis le 2026-11-04/.test(l) || !/exemple\.invalid\/runs\/5/.test(l) || !/1 en échec/.test(l)) throw new Error(`échec non affiché : ${suivante.out.slice(0, 400)}`);
      if (/relevé relancé en arrière-plan/.test(suivante.out) || (readFileSync(appels, "utf8").match(/\n/g) || []).length !== 1) throw new Error("un relevé a été relancé à moins de 60 min");
    });
  } finally {
    try { writeFileSync(liberer, "1", "utf8"); } catch { /* le dossier jetable est déjà retiré */ }
    attendreQue(() => !existsSync(`${trace}.verrou`), 15000);
    rmSync(dossier, { recursive: true, force: true });
    rmSync(cwd, { recursive: true, force: true });
  }
}

// ---- TF-2511 (14/11/2026) : LES BORNES DE DURÉE SE LISENT CONTRE UNE MESURE TÉMOIN ------------------------------------------------------------------------------------------
// Sens rouge : au repos (témoin à 40 ms, facteur 1), un relevé de 23 s dépasse sa borne de 20 s, et un hook réellement ralenti, à poste calme, reste refusé. Sens vert : sous une charge qui multiplie le
// témoin par 4 (160 ms), la même durée de 23 s tient sous la borne de 80 s — la charge seule ne rougit plus. Le témoin mesuré est un nombre fini et positif, et le facteur ne descend jamais sous 1.
if (veut(2511)) {
  check("TF-2511 rouge — au repos (témoin à 40 ms), un relevé de 23 s reste refusé : la borne de 20 s tient, le facteur ne descend pas sous 1 même pour un témoin plus rapide", () => {
    if (!(23000 > borneSousCharge(20000, facteurDeCharge(40)))) throw new Error("23 s passent sous la borne de 20 s à poste calme");
    if (facteurDeCharge(10) !== 1 || borneSousCharge(20000, facteurDeCharge(10)) !== 20000) throw new Error("un témoin plus rapide que le repos desserre la borne");
  });
  check("TF-2511 vert — sous une charge qui porte le témoin à 160 ms (facteur 4), 23 s tiennent sous la borne de 80 s : la charge seule ne rougit plus", () => {
    const b = borneSousCharge(20000, facteurDeCharge(160));
    if (b !== 80000 || !(23000 <= b)) throw new Error(`borne ${b} ms`);
  });
  check(`TF-2511 — le témoin mesuré ici est un nombre fini et positif (facteur de charge ${facteurDeCharge().toFixed(2)}, repos ${TEMOIN_REPOS_MS} ms)`, () => {
    const t = mesurerTemoinMs(3);
    if (!Number.isFinite(t) || !(t > 0) || !Number.isFinite(facteurDeCharge())) throw new Error(`témoin ${t}`);
  });
}

// ---- TF-2547 (14/11/2026) : L'OUVERTURE DIT QU'UNE RACINE DE SESSION EN MINUSCULE INTERDIT L'ISOLATION DES AGENTS (TF-2443) ----------------------------------------------------
// Le fait : un run dont le brief prévoyait des agents qui écrivent en parallèle s'est ouvert chez un produit dont la racine est `c:\dev\…` : `isolation: "worktree"` y est refusée par le
// harnais, et seul le hook `flotte` le dit, à l'appel. Sens rouge : une racine à lettre de lecteur minuscule (cwd ou CLAUDE_PROJECT_DIR) donne, en tête du relevé, une ligne qui la nomme et
// donne la racine canonique. Sens vert : la même racine en majuscule, un chemin POSIX ou UNC ne donne rien.
if (veut(2547)) {
  const cwd2547 = mkdtempSync(join(tmpdir(), "ouv-2547-"));
  const ouvrir = (racine, ...options) => execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", ...options],
    { cwd: cwd2547, encoding: "utf8", timeout: delaiSousCharge(120000), env: { ...process.env, CLAUDE_PROJECT_DIR: racine } });
  const ligneRacine = (sortie) => sortie.split(/\r?\n/).findIndex((l) => /Racine de session en minuscule/.test(l));
  check("TF-2547 rouge — une racine en minuscule (c:\\dev\\produit) donne une ligne en tête du relevé qui nomme la racine, son isolation refusée et la racine canonique", () => {
    const sortie = ouvrir("c:\\dev\\produit");
    const i = ligneRacine(sortie);
    if (i < 0) throw new Error("aucune ligne « Racine de session en minuscule »");
    if (i > 6) throw new Error(`la ligne est à la ligne ${i} : elle doit ouvrir le relevé, avec les gates`);
    const l = sortie.split(/\r?\n/)[i];
    if (!l.includes("« c:\\dev\\produit »") || !l.includes("« C:\\dev\\produit »") || !/isolation: "worktree"/.test(l) || !/git worktree add/.test(l) || !/TF-2443/.test(l)) throw new Error(`ligne incomplète : ${l.slice(0, 300)}`);
  });
  check("TF-2547 rouge — en mode asynchrone (--contexte-json), la ligne est dans la TÊTE du contexte injecté, qu'aucune borne de budget ne retire", () => {
    const j = JSON.parse(ouvrir("c:\\dev\\produit", "--contexte-json").trim().split(/\r?\n/).at(-1));
    if (!/Racine de session en minuscule/.test(j.hookSpecificOutput.additionalContext)) throw new Error("la ligne n'est pas dans le contexte injecté");
  });
  check("TF-2547 vert — la même racine en majuscule, un chemin POSIX et un chemin UNC ne donnent aucune ligne", () => {
    for (const racine of ["C:\\dev\\produit", "/c/dev/produit", "\\\\serveur\\partage\\produit"]) {
      if (ligneRacine(ouvrir(racine)) >= 0) throw new Error(`avertissement à tort pour ${racine}`);
    }
  });
  rmSync(cwd2547, { recursive: true, force: true });
}

// ---- Mandat « boussole au premier tour et astuces » du 30/11/2026 (D-249 (a)) : recette 5 et recette de transition ------------------------------------------------------------------
// Recette 5 : le relevé d'ouverture garde la boussole pour information, sans consigne de la reprendre ; les 3 textes (relevé, ligne du hook du premier message,
// references/BOUSSOLE.md section 1) disent la même règle en une formule ; la consigne L-05 n'en dit plus rien ; seul le hook UserPromptSubmit injecte la boussole.
// Transition : un produit au réglage incomplet (sans le groupe SessionStart « sessions ») et à l'ancien relais (sans le nom « sessions ») reçoit les deux par la
// recopie de l'héritage, que le produit lance lui-même, puis par la fusion de l'ouverture ; à l'ouverture suivante, son SessionStart pose le marqueur.
if (veut(249)) {
  const { pathToFileURL } = await import("node:url");
  const B249 = await import(pathToFileURL(join(PILOT, "scripts", "boussole.mjs")).href);
  const L249 = await import(pathToFileURL(join(ICI, "hook-lexique.mjs")).href);
  const regle = typeof B249.REGLE_BOUSSOLE === "string" ? B249.REGLE_BOUSSOLE : null;
  const cwd249 = mkdtempSync(join(tmpdir(), "ouv-249-"));
  const releve = (...options) => execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", "--pilot", PILOT, ...options],
    { cwd: cwd249, encoding: "utf8", timeout: delaiSousCharge(120000) });
  const sectionBoussole = (texte) => (texte.split(/\r?\n## /).find((b) => /^Boussole de l'utilisateur/.test(b)) || "");
  const REPRISE = /Reprends ces lignes|reprends[^\n]*Boussole —|recopie[^\n]*Boussole —|en tête de ta première réponse/i;
  check("recette 5 — le relevé d'ouverture porte la boussole pour information, la règle en une formule, et plus aucune consigne de la reprendre", () => {
    const s = sectionBoussole(releve());
    if (!/Boussole — /.test(s)) throw new Error("boussole absente du relevé");
    if (!regle || !s.includes(regle)) throw new Error("la règle en une formule (REGLE_BOUSSOLE de scripts/boussole.mjs) manque au relevé");
    if (REPRISE.test(s)) throw new Error(`consigne de reprise encore présente : ${s.slice(0, 500)}`);
  });
  check("recette 5 — en mode asynchrone (--contexte-json), le contexte injecté porte la boussole sans consigne de la reprendre", () => {
    const c = JSON.parse(releve("--contexte-json").trim().split(/\r?\n/).at(-1)).hookSpecificOutput.additionalContext;
    if (!/Boussole — /.test(c) || REPRISE.test(sectionBoussole(c))) throw new Error(`contexte : ${sectionBoussole(c).slice(0, 500)}`);
  });
  check("recette 5 — les 3 textes disent la même règle en une formule, la consigne L-05 n'en dit plus rien, et seul le hook UserPromptSubmit injecte la boussole", () => {
    const doc = readFileSync(join(PILOT, "references", "BOUSSOLE.md"), "utf8");
    const section1 = doc.split(/\n(?=## )/).find((b) => /^## 1\./.test(b)) || "";
    if (!regle || !section1.includes(regle)) throw new Error("references/BOUSSOLE.md, section 1 : la formule manque");
    if (/La session la reprend telle quelle/.test(section1)) throw new Error("references/BOUSSOLE.md, section 1 : l'ancienne consigne de reprise demeure");
    if (typeof L249.contexteBoussole !== "function" || !L249.contexteBoussole({ lignes: ["Boussole — x"], astuce: null }, { cmd: "node b.mjs", regle }).includes(regle)) throw new Error("la ligne du hook du premier message ne porte pas la formule");
    if (/Boussole/.test(L249.consignePremierTour(true)) || /Boussole/.test(L249.consignePremierTour(false))) throw new Error("la consigne L-05 parle encore de la boussole");
    // Le texte réel du hook, joué sur un marqueur de session neuve.
    const U = mkdtempSync(join(tmpdir(), "ouv-249-u-")), id = "e2490000-0000-4000-8000-000000000001";
    const env = { ...process.env, FORGE_UTILISATEUR_DIR: U }; delete env.CLAUDE_PROJECT_DIR;
    spawnSync(process.execPath, [join(ICI, "hook-sessions.mjs")], { cwd: cwd249, encoding: "utf8", env, input: JSON.stringify({ hook_event_name: "SessionStart", session_id: id, source: "startup", cwd: cwd249 }) });
    const r = spawnSync(process.execPath, [join(ICI, "hook-lexique.mjs")], { cwd: cwd249, encoding: "utf8", env, input: JSON.stringify({ hook_event_name: "UserPromptSubmit", session_id: id, prompt: "Bonjour", cwd: cwd249 }) });
    if (!r.stdout.includes(regle) || !/^« Boussole — /m.test(r.stdout)) throw new Error(`le hook du premier message n'injecte pas la boussole avec sa règle : ${r.stdout.slice(0, 400)}`);
  });

  check("transition — un produit au réglage incomplet et à l'ancien relais reçoit, par la recopie de l'héritage puis l'ouverture, le groupe SessionStart « sessions », le nom « sessions » au relais, et son marqueur à l'ouverture suivante", () => {
    const P = mkdtempSync(join(tmpdir(), "ouv-249-transition-"));
    mkdirSync(join(P, "forge", "hooks"), { recursive: true }); mkdirSync(join(P, ".claude"), { recursive: true });
    const gabaritRelais = readFileSync(join(PILOT, "gabarits", "hooks-factory.mjs"), "utf8");
    const ancienRelais = gabaritRelais.replace('"sessions", ', "");
    if (ancienRelais === gabaritRelais) throw new Error("le nom « sessions » est introuvable au gabarit du relais : le témoin serait vide");
    writeFileSync(join(P, "forge", "hooks", "factory.mjs"), ancienRelais, "utf8");
    const g = JSON.parse(readFileSync(GABARIT_SETTINGS, "utf8"));
    delete g._commentaire;
    g.hooks.SessionStart = g.hooks.SessionStart.filter((grp) => !(grp.hooks || []).some((h) => /factory\.mjs"?\s+sessions\b/.test(String(h.command))));
    writeFileSync(join(P, ".claude", "settings.json"), JSON.stringify(g, null, 2) + "\n", "utf8");
    const U = mkdtempSync(join(tmpdir(), "ouv-249-transition-u-"));
    const env = { ...process.env, FORGE_UTILISATEUR_DIR: U, FORGE_ROOT: dirname(PILOT) }; delete env.CLAUDE_PROJECT_DIR;
    const ouvertureSuivante = (id) => spawnSync(process.execPath, [join(P, "forge", "hooks", "factory.mjs"), "sessions"], { cwd: P, encoding: "utf8", env,
      input: JSON.stringify({ hook_event_name: "SessionStart", session_id: id, source: "startup", cwd: P }) });
    const ID_AVANT = "e2490000-0000-4000-8000-0000000000a1", ID_APRES = "e2490000-0000-4000-8000-0000000000a2";
    const avant = ouvertureSuivante(ID_AVANT);
    if (!/hook inconnu/.test(avant.stderr) || existsSync(join(U, "sessions", `${ID_AVANT}.neuve`))) throw new Error(`rouge attendu avant la recopie : ${avant.stderr} ${existsSync(join(U, "sessions", `${ID_AVANT}.neuve`))}`);
    const recopie = spawnSync(process.execPath, [join(PILOT, "scripts", "recopier-heritage.mjs"), P], { cwd: P, encoding: "utf8", timeout: delaiSousCharge(120000) });
    if (recopie.status !== 0) throw new Error(`recopie de l'héritage : exit ${recopie.status} ${recopie.stderr.slice(0, 300)}`);
    joue(P);
    const s = JSON.parse(readFileSync(join(P, ".claude", "settings.json"), "utf8"));
    const groupe = (s.hooks.SessionStart || []).find((grp) => (grp.hooks || []).some((h) => /factory\.mjs"?\s+sessions\b/.test(String(h.command))));
    if (!groupe || groupe.matcher) throw new Error(`groupe SessionStart « sessions » absent ou restreint par un matcher : ${JSON.stringify(s.hooks.SessionStart)}`);
    if (!/"sessions"/.test(readFileSync(join(P, "forge", "hooks", "factory.mjs"), "utf8"))) throw new Error("le relais n'admet toujours pas le nom « sessions »");
    const apres = ouvertureSuivante(ID_APRES);
    if (apres.status !== 0 || !existsSync(join(U, "sessions", `${ID_APRES}.neuve`))) throw new Error(`marqueur absent à l'ouverture suivante : exit ${apres.status} ${apres.stderr}`);
  });
  rmSync(cwd249, { recursive: true, force: true });
}

// ---- TF-2951 (01/12/2026) : un produit du client SANS le relais du projet commun le dit à l'ouverture. Le fait : 8 clones sur 25 portaient le relais ; sans lui aucun hook du projet commun ne
// s'exécute et la session ne le savait pas. Banc : un parc factice (pilot factice, dossier `_ClientFictif`, projet commun factice qui nomme son relais, deux produits git dont un seul
// porte le relais). ROUGE (code d'avant) : aucune section « Projet commun du client ». VERTS : le produit sans relais reçoit la ligne et les deux gestes (poser, vérifier sans écrire) ;
// depuis un sous-dossier aussi ; le produit relayé, le projet commun lui-même, un dépôt hors du dossier client, un client sans projet commun : rien. Aucun nom réel, aucun réseau.
if (veut(2951)) {
  const parc = mkdtempSync(join(tmpdir(), "ouv-2951-parc-"));
  try {
    const pilot = join(parc, "pilot-factice");
    const depot = (d) => { mkdirSync(d, { recursive: true }); execFileSync("git", ["-C", d, "init", "-q"]); };
    depot(pilot); execFileSync("git", ["-C", pilot, "-c", "user.email=banc@example.invalid", "-c", "user.name=banc", "commit", "-q", "--allow-empty", "-m", "banc"]);
    const client = join(parc, "_ClientFictif"), commun = join(client, "commun-fictif");
    depot(commun);
    mkdirSync(join(commun, "tools", "projet-commun"), { recursive: true });
    writeFileSync(join(commun, "CONVENTIONS-CLIENT.md"), "# Conventions" + NL + NL + "- Une convention factice." + NL);
    writeFileSync(join(commun, "tools", "projet-commun", "installer-produit.mjs"), "console.log('installateur factice');" + NL);
    writeFileSync(join(commun, "tools", "projet-commun", "lib-projet-commun.mjs"), 'export const RELAIS_REL = ".claude/hooks/projet-commun-fictif.mjs";' + NL);
    const sansRelais = join(client, "produit-sans-relais"), avecRelais = join(client, "produit-relaye"), horsClient = join(parc, "dossier-sans-tiret-bas", "produit-hors-client");
    depot(sansRelais); depot(avecRelais); depot(horsClient);
    mkdirSync(join(sansRelais, "src"), { recursive: true });
    mkdirSync(join(avecRelais, ".claude", "hooks"), { recursive: true });
    writeFileSync(join(avecRelais, ".claude", "hooks", "projet-commun-fictif.mjs"), "// relais factice" + NL);
    const jouer = (cwd, piloteDe = pilot) => execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", "--pilot", piloteDe], { cwd, encoding: "utf8", timeout: delaiSousCharge(120000) });
    const SECTION = "## Projet commun du client (TF-2951)";
    const installateur = join(commun, "tools", "projet-commun", "installer-produit.mjs").replace(/\\/g, "/");
    const a = jouer(sansRelais);
    check("TF-2951 rouge/vert — un produit du client sans relais reçoit la ligne « produit non branché au projet commun » et nomme le relais attendu", () => {
      if (!a.includes(SECTION)) throw new Error(`section absente : ${a.slice(0, 300)}`);
      if (!/\*\*Produit non branché au projet commun\*\*/.test(a) || !a.includes(".claude/hooks/projet-commun-fictif.mjs")) throw new Error("la ligne ne nomme pas le constat et le relais");
    });
    check("TF-2951 vert — la ligne donne le geste qui branche et la vérification sans écriture (`--verifier --sans-poste`), avec le chemin RÉSOLU de l'installateur", () => {
      const produit = sansRelais.replace(/\\/g, "/");
      if (!a.includes(`node "${installateur}" --produit "${produit}"\``)) throw new Error("le geste qui branche est absent ou son chemin n'est pas résolu");
      if (!a.includes(`node "${installateur}" --produit "${produit}" --verifier --sans-poste`)) throw new Error("la vérification sans écriture est absente");
    });
    check("TF-2951 vert — la vérification imprimée se joue (le remède qu'on recommande se joue, TF-1013) : l'installateur est trouvé et sort 0", () => {
      const m = /vérification sans écriture : `(node [^`]+)`/.exec(a);
      if (!m) throw new Error("commande de vérification absente");
      const r = spawnSync(m[1], { shell: true, cwd: sansRelais, encoding: "utf8" });
      if (r.status !== 0 || !/installateur factice/.test(r.stdout || "")) throw new Error(`commande imprimée en échec (exit ${r.status}) : ${(r.stderr || "").slice(0, 200)}`);
    });
    const sous = jouer(join(sansRelais, "src"));
    check("TF-2951 vert — depuis un sous-dossier du produit, la ligne désigne la RACINE du produit (celle qui porte .git)", () => {
      if (!sous.includes(SECTION) || !sous.includes(`--produit "${sansRelais.replace(/\\/g, "/")}"`)) throw new Error(`racine du produit non désignée : ${sous.slice(sous.indexOf(SECTION), sous.indexOf(SECTION) + 400)}`);
    });
    check("TF-2951 vert — un produit qui porte le relais n'a aucune ligne", () => {
      const b = jouer(avecRelais);
      if (b.includes(SECTION) || /non branché au projet commun/.test(b)) throw new Error("un produit relayé est signalé non branché");
    });
    check("TF-2951 vert — le projet commun lui-même (il ne s'installe pas chez lui-même) et un dépôt hors du dossier client n'ont aucune ligne", () => {
      const c = jouer(commun), h = jouer(horsClient);
      if (c.includes(SECTION) || h.includes(SECTION)) throw new Error("une ligne est écrite chez le projet commun ou hors du dossier client");
    });
    check("TF-2951 vert — un client sans projet commun (aucun CONVENTIONS-CLIENT.md ni installateur) n'a aucune ligne", () => {
      const autreParc = mkdtempSync(join(tmpdir(), "ouv-2951-autre-"));
      try {
        const p2 = join(autreParc, "pilot-factice"), prod = join(autreParc, "_SansCommun", "produit");
        depot(p2); depot(prod);
        if (jouer(prod, p2).includes(SECTION)) throw new Error("une ligne est écrite sans projet commun");
      } finally { rmSync(autreParc, { recursive: true, force: true }); }
    });
    // TF-3222 (15/12/2026, RT-5 de Produit-90) : sous le canal stable, le pilot lu vit sous `<parc>/_stable/stable-AAAAMMJJx/`. ROUGE (code
    // d'avant) : `dirname(PILOT)` vaut ce dossier de version, aucun produit n'y vit, et les 2 sections disparaissent sans un mot. VERT : la racine
    // du poste se déduit du chemin du pilot (racineDuPoste), sans variable posée par le lanceur.
    check("TF-3222 rouge/vert — pilot lu au canal stable : « Conventions du client » et « Projet commun du client » restent au relevé", () => {
      const pilotStable = join(parc, "_stable", "stable-20261208a", "pilot-factice");
      depot(pilotStable);
      const env = { ...process.env };
      for (const v of ["FORGE_RACINE_POSTE", "FORGE_CANAL_STABLE", "FORGE_PILOT_DEV", "FORGE_ROOT"]) delete env[v];
      const s = execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", "--pilot", pilotStable], { cwd: sansRelais, encoding: "utf8", env, timeout: delaiSousCharge(120000) });
      if (!s.includes(SECTION)) throw new Error("section « Projet commun du client » absente sous le canal stable");
      if (!s.includes("## Conventions du client (T1, TF-1946 —")) throw new Error("section « Conventions du client » absente sous le canal stable");
    });
    // TF-3227 (15/12/2026, RT-6 de Produit-90) : un client tient un projet commun par tenant. ROUGE (code d'avant) : le produit du second
    // tenant reçoit les conventions et l'installateur du PREMIER dossier trouvé (commun-fictif). VERT : sa déclaration forge/PROJET-COMMUN.json
    // prime ; une déclaration qui désigne un dossier absent est dite, et aucun autre projet commun n'est pris à sa place.
    const communB = join(client, "commun-tenant-b");
    depot(communB);
    mkdirSync(join(communB, "tools", "projet-commun"), { recursive: true });
    writeFileSync(join(communB, "CONVENTIONS-CLIENT.md"), "# Conventions" + NL + NL + "- Convention propre au tenant B." + NL);
    writeFileSync(join(communB, "tools", "projet-commun", "installer-produit.mjs"), "console.log('installateur factice B');" + NL);
    writeFileSync(join(communB, "tools", "projet-commun", "lib-projet-commun.mjs"), 'export const RELAIS_REL = ".claude/hooks/projet-commun-fictif.mjs";' + NL);
    const produitB = join(client, "produit-tenant-b");
    depot(produitB);
    mkdirSync(join(produitB, "forge"), { recursive: true });
    writeFileSync(join(produitB, "forge", "PROJET-COMMUN.json"), JSON.stringify({ schema: "forge/projet-commun@1", chemin: "commun-tenant-b" }) + NL);
    check("TF-3227 rouge/vert — un produit qui déclare son projet commun reçoit les conventions et l'installateur de CELUI-LÀ, pas du premier dossier", () => {
      const s = jouer(produitB);
      if (!s.includes("Convention propre au tenant B.")) throw new Error("les conventions du projet commun déclaré ne sont pas injectées");
      if (s.includes("Une convention factice.")) throw new Error("les conventions du premier projet commun trouvé sont injectées malgré la déclaration");
      const installateurB = join(communB, "tools", "projet-commun", "installer-produit.mjs").replace(/\\/g, "/");
      if (!s.includes(installateurB)) throw new Error("la ligne du projet commun ne nomme pas l'installateur du projet commun déclaré");
    });
    check("TF-3227 vert — une déclaration qui désigne un dossier absent est dite, sans conventions d'un autre projet commun", () => {
      const produitC = join(client, "produit-declaration-fausse");
      depot(produitC);
      mkdirSync(join(produitC, "forge"), { recursive: true });
      writeFileSync(join(produitC, "forge", "PROJET-COMMUN.json"), JSON.stringify({ schema: "forge/projet-commun@1", chemin: "commun-absent" }) + NL);
      const s = jouer(produitC);
      if (!s.includes("déclaration du projet commun inutilisable (TF-3227)")) throw new Error("la déclaration inutilisable n'est pas dite");
      if (s.includes("Une convention factice.") || s.includes("Convention propre au tenant B.")) throw new Error("des conventions d'un autre projet commun sont injectées à la place");
    });
  } finally { rmSync(parc, { recursive: true, force: true }); }
}

// ── TF-3331 (23/12/2026) — UNE VERSION DE CLAUDE CODE NON MESURÉE SE DIT À L'OUVERTURE DU PILOT ─────────────────────────────────
// Rouge : l'exécutable de la session porte une version que la trace du poste n'a jamais mesurée → la section paraît, avec la commande.
// Vert : `FORGE_SUGGESTION_SAISIE=0` l'éteint ; chez un produit, elle ne paraît jamais (la mesure est l'affaire du pilot).
if (veut(3331)) {
  const dExe = mkdtempSync(join(tmpdir(), "hook-ouverture-exe-"));
  try {
    const exe = join(dExe, "anthropic.claude-code-9.9.9-test", "resources", "native-binary", "claude.exe");
    mkdirSync(dirname(exe), { recursive: true });
    writeFileSync(exe, "");
    const f = facteurDeCharge();
    const auPilot = (env) => execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme"],
      { cwd: PILOT, encoding: "utf8", timeout: Math.round(120000 * f), env: { ...process.env, FORGE_SANS_OBSERVATION: "1", FORGE_ROOT: racineParcTest, FORGE_DELAI_RELEVE_FLOTTE_S: String(Math.round(60 * f)), CLAUDE_CODE_EXECPATH: exe, ...env } });
    check("TF-3331 rouge — au pilot, une version de Claude Code jamais mesurée sur le poste est dite, avec la commande de mesure", () => {
      const s = auPilot({ FORGE_SUGGESTION_SAISIE: "" });
      if (!s.includes("## Suggestion de saisie (TF-3331)")) throw new Error("la section manque au relevé");
      if (!/Claude Code 9\.9\.9 n'a pas encore été mesurée sur ce poste/.test(s) || !s.includes("node oracles/oracle-suggestion-saisie.mjs --mesurer")) throw new Error("la version ou la commande manque");
    });
    check("TF-3331 vert — `FORGE_SUGGESTION_SAISIE=0` éteint la section", () => {
      if (auPilot({ FORGE_SUGGESTION_SAISIE: "0" }).includes("## Suggestion de saisie (TF-3331)")) throw new Error("la section paraît malgré l'extinction");
    });
    check("TF-3331 vert — chez un produit, la section ne paraît jamais", () => {
      const P = mkdtempSync(join(tmpdir(), "hook-ouverture-3331-"));
      try {
        const s = execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", "--pilot", PILOT],
          { cwd: P, encoding: "utf8", timeout: Math.round(120000 * f), env: { ...process.env, FORGE_SANS_OBSERVATION: "1", FORGE_ROOT: racineParcTest, CLAUDE_CODE_EXECPATH: exe, FORGE_SUGGESTION_SAISIE: "" } });
        if (s.includes("## Suggestion de saisie (TF-3331)")) throw new Error("la section paraît chez un produit");
      } finally { rmSync(P, { recursive: true, force: true }); }
    });
  } finally { rmSync(dExe, { recursive: true, force: true }); }
}

// ---- TF-3333 (ACT-02, 23/12/2026) : l'ouverture du pilot dit le dernier verdict de la recette hébergée, et 3 échecs de suite ouvrent UN candidat ------------------------------
// Le fait : le workflow « Recette pilot (hébergée) » comptait 0 succès sur 400 exécutions du 29/10 au 22/12/2026, et aucun sujet n'en était né. Le banc joue l'ouverture du pilot sur un
// FAUX `gh` (jamais le réseau, jamais le vrai `gh`) et un registre JETABLE (`FORGE_REGISTRE_TODO`, jamais `todo/TODO.jsonl`) ; les exécutions simulées se lisent d'un fichier, la plus
// récente d'abord. Les ids du registre jetable partent de TF-9100, hors de la plage du registre réel (R3 : unicité contre l'archive réelle).
if (veut(3333)) {
  const dormir = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  const attendreQue = (cond, ms) => { const fin = Date.now() + ms; while (Date.now() < fin) { if (cond()) return true; dormir(200); } return cond(); };
  const dossier = mkdtempSync(join(tmpdir(), "ouverture-recette-heberg-"));
  const cwd = mkdtempSync(join(tmpdir(), "ouverture-recette-heberg-cwd-"));
  const appels = join(dossier, "appels-gh.txt"), fichierRuns = join(dossier, "runs.json"), barriere = join(dossier, "liberer"), ghFaux = join(dossier, "gh-faux.mjs");
  writeFileSync(ghFaux, [
    'import { existsSync, appendFileSync, readFileSync } from "node:fs";',
    `appendFileSync(${JSON.stringify(appels)}, process.argv.slice(2).join(" ") + ${JSON.stringify(NL)});`,
    "const B = process.env.GH_FAUX_BARRIERE;",
    "if (B) { const fin = Date.now() + 120000; while (!existsSync(B) && Date.now() < fin) await new Promise((r) => setTimeout(r, 100)); }",
    "if (process.env.GH_FAUX_DORT) await new Promise((r) => setTimeout(r, Number(process.env.GH_FAUX_DORT)));",
    "if (process.env.GH_FAUX_ERREUR) { console.error(process.env.GH_FAUX_ERREUR); process.exit(1); }",
    `console.log(readFileSync(${JSON.stringify(fichierRuns)}, "utf8"));`,
  ].join(NL) + NL, "utf8");
  // Les exécutions simulées, la plus récente d'abord, une par heure à partir du 22/12/2026 12:00 UTC.
  const execs = (...conclusions) => conclusions.map((c, i) => ({ databaseId: 5000 - i, status: c === "en_cours" ? "in_progress" : "completed", conclusion: c === "en_cours" ? "" : c,
    createdAt: new Date(Date.UTC(2026, 11, 22, 12) - i * 3600000).toISOString().replace(".000Z", "Z") }));
  const poserRuns = (liste) => writeFileSync(fichierRuns, JSON.stringify(liste), "utf8");
  const sujet = (sur = {}) => ({ ev: "creation", id: "TF-9100", titre: "banc : sujet de départ", contenu: "Sujet de départ du banc.", demandeur: "humain — recette", source: "recette", date_demande: "2026-12-01",
    statut: "candidat", forges_cibles_initiales: ["digit-ai-factory"], classe: "oracle-faux-positif", score: { gain: 1, preuve: 1, effort: 1, valeur: 1 }, ts: "2026-12-01T10:00:00.000Z", ...sur });
  const MARQUE = { mecanisme: "recette-hebergee-ouverture", classe: "echec-de-workflow-heberge-sans-alerte", demandeur: "hook d'ouverture du pilot, relevé de la recette hébergée (banc)" };
  let nReg = 0;
  /** Un registre jetable (et son archive voisine, optionnelle) : les lignes de `actifs` et de `archive` sont des objets. */
  const registreJetable = (actifs = [sujet()], archive = null) => {
    const d = join(dossier, `registre-${++nReg}`); mkdirSync(d, { recursive: true });
    const reg = join(d, "TODO.jsonl");
    writeFileSync(reg, actifs.map((e) => JSON.stringify(e)).join(NL) + NL, "utf8");
    if (archive) writeFileSync(join(d, "TODO-ARCHIVE.jsonl"), archive.map((e) => JSON.stringify(e)).join(NL) + NL, "utf8");
    return reg;
  };
  const lignesDe = (reg) => readFileSync(reg, "utf8").split(NL).filter(Boolean).map((l) => JSON.parse(l));
  const creationsDe = (reg) => lignesDe(reg).filter((e) => e.ev === "creation");
  const SECTION = "## Recette hébergée du pilot";
  const section = (out) => { const i = out.indexOf(SECTION); return i < 0 ? "" : out.slice(i).split(/\n## /)[0]; };
  // Un parc jetable (`racineParcTest`) et un relevé de la flotte à 3 s : une ouverture du pilot lit sinon tout le parc réel (relevé d'héritage, balayage de secrets) et tous les transcripts
  // du poste, soit 327 s mesurés le 23/12/2026 sous charge, et ce banc en joue une quinzaine. Aucun des deux n'est ce que ce banc juge.
  const base = { ...process.env, FORGE_SANS_OBSERVATION: "1", FORGE_ROOT: racineParcTest, FORGE_DELAI_RELEVE_FLOTTE_S: "3", FORGE_GH_SCRIPT: ghFaux, FORGE_SANS_RECETTE_HEBERGEE: undefined };
  // `ouvrir` joue l'ouverture ENTIÈRE du pilot (plusieurs minutes sous charge : 135 s mesurés le 23/12/2026 sous un parc jetable) ; `jouer` joue `--recette-hebergee-seule`, les seules lignes de la section
  // (même code, même registre jetable, moins de 2 s) : c'est lui qui porte les cas, l'ouverture entière ne prouve que le câblage.
  const ouvrir = (reg, extra = {}) => { retirer(appels); return execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme"],
    { cwd, encoding: "utf8", timeout: delaiSousCharge(600000), env: { ...base, FORGE_REGISTRE_TODO: reg, ...extra } }); };
  const jouer = (reg, extra = {}) => { retirer(appels); return execFileSync(process.execPath, [hook, "--recette-hebergee-seule"],
    { cwd, encoding: "utf8", timeout: delaiSousCharge(120000), env: { ...base, FORGE_REGISTRE_TODO: reg, ...extra } }); };
  const nAppels = () => (existsSync(appels) ? readFileSync(appels, "utf8").split(NL).filter(Boolean).length : 0);
  const verrouDe = (reg) => join(tmpdir(), `digit-ai-recette-hebergee-${reg.replace(/[^A-Za-z0-9]+/g, "_").slice(-100)}.verrou`);
  const archiveVide = join(dossier, "archive-vide.jsonl"); writeFileSync(archiveVide, "", "utf8");
  const verdictRegistre = (reg) => { const r = spawnSync(process.execPath, [join(PILOT, "todo", "oracle-todo.mjs"), reg, archiveVide], { encoding: "utf8", cwd: PILOT }); try { return JSON.parse(r.stdout).verdict; } catch { return `illisible (exit ${r.status})`; } };
  try {
    // ---- CAS 1 : 3 échecs de suite → un candidat naît ; la ligne dit le verdict, la lecture est la seule demandée à gh ----
    poserRuns(execs("en_cours", "failure", "failure", "failure"));      // une exécution en cours est ignorée : 3 échecs terminés
    const reg1 = registreJetable();
    const t0 = Date.now(); const sortie1 = ouvrir(reg1); const ms1 = Date.now() - t0;
    check("TF-3333 rouge — 3 échecs de suite : UN candidat naît au registre jetable, classe, marque, titre « pilot : », score chiffré, demandeur nommant le mécanisme, ts stampé", () => {
      const c = creationsDe(reg1).filter((e) => e.id !== "TF-9100");
      if (c.length !== 1) throw new Error(`${c.length} création(s) neuve(s), 1 attendue ; section : ${section(sortie1).slice(0, 400)}`);
      const e = c[0];
      if (e.id !== "TF-9101") throw new Error(`numéro ${e.id}, TF-9101 attendu (plus grand numéro du registre + 1)`);
      if (e.statut !== "candidat" || e.classe !== "echec-de-workflow-heberge-sans-alerte" || e.mecanisme !== "recette-hebergee-ouverture") throw new Error(`statut ${e.statut}, classe ${e.classe}, marque ${e.mecanisme}`);
      if (!/^pilot : /.test(e.titre) || !/3 fois de suite/.test(e.titre) || !/22\/12\/2026/.test(e.titre)) throw new Error(`titre : ${e.titre}`);
      if (!/hook d'ouverture du pilot/.test(e.demandeur) || /^(run-|produit-|mission-)/.test(e.demandeur)) throw new Error(`demandeur : ${e.demandeur}`);
      if (![e.score?.gain, e.score?.preuve, e.score?.effort, e.score?.valeur].every((v) => typeof v === "number") || e.score.valeur !== (e.score.gain * e.score.preuve) / e.score.effort) throw new Error(`score : ${JSON.stringify(e.score)}`);
      if (!/n° 4999/.test(e.contenu) || !/depuis le 2026-12-22/.test(e.contenu) || !/3 fois de suite/.test(e.contenu)) throw new Error(`contenu : ${e.contenu}`);
      if (!Number.isFinite(Date.parse(e.ts)) || Date.parse(e.ts) > Date.now() + 1000) throw new Error(`ts : ${e.ts}`);
    });
    check("TF-3333 — le registre jetable reste intègre (oracle-todo PASS) et la ligne dit le verdict, le nombre d'échecs de suite et le candidat", () => {
      const v = verdictRegistre(reg1); if (v !== "PASS") throw new Error(`oracle-todo : ${v}`);
      const s = section(sortie1);
      if (!/dernier verdict : \*\*échec\*\* \(failure\) le 2026-12-22 à 11:00 UTC \(exécution n° 4999\), \*\*3 échec\(s\) de suite\*\* depuis le 2026-12-22/.test(s)) throw new Error(`verdict non dit : ${s.slice(0, 500)}`);
      if (!/\*\*candidat TF-9101 ouvert au registre\*\*/.test(s)) throw new Error(`candidat non dit : ${s.slice(0, 500)}`);
    });
    check("TF-3333 — la lecture est UN appel `gh run list` sur le workflow et la branche main, en lecture seule", () => {
      const l = readFileSync(appels, "utf8").split(NL).filter(Boolean);
      if (l.length !== 1 || !/^run list --workflow Recette pilot \(hébergée\) --branch main --limit 100 --json /.test(l[0])) throw new Error(`appels : ${JSON.stringify(l)}`);
    });
    console.log(`  (mesure : ouverture ENTIÈRE du pilot avec lecture de la recette hébergée et écriture du candidat, sur faux gh et parc jetable : ${ms1} ms ; la section seule : ${(/lu en (\d+) ms/.exec(section(sortie1)) || [])[1]} ms)`);
    check("TF-3333 — la section « Recette hébergée du pilot » paraît dans l'ouverture entière, une seule fois, après le tirage et avant les skills installés", () => {
      const n = sortie1.split(SECTION).length - 1;
      if (n !== 1) throw new Error(`${n} section(s)`);
      if (!(sortie1.indexOf(SECTION) < sortie1.indexOf("## Skills installés"))) throw new Error("ordre inattendu des sections");
    });

    // ---- CAS 2 : la même ouverture rejouée → aucun second candidat (le sujet ouvert porte la marque) ----
    const sortie2 = jouer(reg1);
    check("TF-3333 rouge — rejouer l'ouverture avec le sujet ouvert : AUCUN second candidat, la ligne nomme le sujet présent", () => {
      const c = creationsDe(reg1).filter((e) => e.mecanisme === "recette-hebergee-ouverture");
      if (c.length !== 1) throw new Error(`${c.length} sujet(s) marqué(s) après 2 ouvertures`);
      if (!/aucun nouveau candidat : TF-9101 \(candidat\) porte déjà cette série d'échecs \(ouvert\)/.test(section(sortie2))) throw new Error(section(sortie2).slice(0, 500));
    });

    // ---- CAS 3 : 2 échecs puis un succès → aucun candidat ----
    poserRuns(execs("failure", "failure", "success", "failure", "failure", "failure"));
    const reg3 = registreJetable(); const avant3 = readFileSync(reg3, "utf8");
    const sortie3 = jouer(reg3);
    check("TF-3333 vert — 2 échecs puis un succès : AUCUN candidat, le registre est inchangé, la ligne dit 2 échecs de suite et le dernier succès", () => {
      if (readFileSync(reg3, "utf8") !== avant3) throw new Error("le registre a été écrit");
      if (!/\*\*2 échec\(s\) de suite\*\*[^\n]*dernier succès le 2026-12-22/.test(section(sortie3))) throw new Error(section(sortie3).slice(0, 500));
    });

    // ---- CAS 4 : 3 échecs et un sujet OUVERT né du mécanisme → aucun ----
    poserRuns(execs("failure", "failure", "failure", "failure"));
    const reg4 = registreJetable([sujet(), sujet({ id: "TF-9101", titre: "pilot : la recette hébergée échoue 3 fois de suite (banc)", contenu: "Sujet marqué du banc.", ...MARQUE })]);
    const avant4 = readFileSync(reg4, "utf8");
    const sortie4 = jouer(reg4);
    check("TF-3333 vert — 3 échecs et un sujet ouvert né du mécanisme : AUCUN candidat, registre inchangé, la ligne nomme TF-9101", () => {
      if (readFileSync(reg4, "utf8") !== avant4) throw new Error("le registre a été écrit");
      if (!/aucun nouveau candidat : TF-9101 \(candidat\)/.test(section(sortie4))) throw new Error(section(sortie4).slice(0, 500));
    });

    // ---- CAS 5 : gh absent → la ligne le dit avec sa cause, ni défaut ni sain, aucun candidat ----
    const reg5 = registreJetable(); const avant5 = readFileSync(reg5, "utf8");
    const sortie5 = jouer(reg5, { FORGE_GH_SCRIPT: join(dossier, "gh-qui-n-existe-pas.mjs") });
    check("TF-3333 vert — gh absent : la ligne dit « NON relevée (≠ saine) : gh absent du poste », aucun candidat, registre inchangé", () => {
      if (!/NON relevée \(≠ saine\) : gh absent du poste/.test(section(sortie5))) throw new Error(section(sortie5).slice(0, 400) || sortie5.slice(0, 300));
      if (readFileSync(reg5, "utf8") !== avant5) throw new Error("le registre a été écrit");
    });

    // ---- CAS 6 : gh non connecté et délai dépassé → chacun dit sa cause, sans recopier la sortie d'erreur de gh ----
    const reg6 = registreJetable(); const avant6 = readFileSync(reg6, "utf8");
    const sortie6 = jouer(reg6, { GH_FAUX_ERREUR: "To get started with GitHub CLI, please run:  gh auth login" });
    const sortie6b = jouer(reg6, { GH_FAUX_DORT: "30000", FORGE_DELAI_RECETTE_HEBERGEE_MS: "2000" });
    check("TF-3333 vert — gh non connecté : « gh non connecté », sa sortie d'erreur n'est pas recopiée ; délai dépassé : « délai de 2 s dépassé » ; aucun candidat", () => {
      if (!/NON relevée \(≠ saine\) : gh non connecté/.test(section(sortie6)) || /please run|get started/i.test(sortie6.split(SECTION)[1] || "")) throw new Error(section(sortie6).slice(0, 400));
      if (!/NON relevée \(≠ saine\) : délai de 2 s dépassé/.test(section(sortie6b))) throw new Error(section(sortie6b).slice(0, 400));
      if (readFileSync(reg6, "utf8") !== avant6) throw new Error("le registre a été écrit");
    });

    // ---- CAS 7 : la série déjà proposée (sujet marqué CLOS, daté d'après le dernier succès) → aucun ; le même sujet daté d'AVANT le succès → un candidat naît ----
    poserRuns(execs("failure", "failure", "failure", "success", "failure"));          // le dernier succès : 22/12/2026 09:00 UTC
    const reg7a = registreJetable([sujet(), sujet({ id: "TF-9101", titre: "pilot : la recette hébergée échoue (banc, série en cours)", contenu: "Sujet marqué du banc.", ts: "2026-12-22T10:30:00.000Z", ...MARQUE }),
      { ev: "maj", id: "TF-9101", statut: "corrige", ts: "2026-12-22T11:30:00.000Z" }]);
    const avant7a = readFileSync(reg7a, "utf8");
    const sortie7a = jouer(reg7a);
    const reg7b = registreJetable([sujet()], [sujet({ id: "TF-9101", titre: "pilot : la recette hébergée échoue (banc, série d'avant)", contenu: "Sujet marqué du banc, clos.", ts: "2026-11-01T10:00:00.000Z", ...MARQUE })]);
    const sortie7b = jouer(reg7b);
    check("TF-3333 vert — un sujet marqué CLOS daté d'après le dernier succès (même série) : AUCUN candidat, registre inchangé (la fusion des `maj` est lue)", () => {
      if (readFileSync(reg7a, "utf8") !== avant7a) throw new Error("le registre a été écrit");
      if (!/aucun nouveau candidat : TF-9101 \(corrige\) porte déjà cette série d'échecs \(série déjà proposée, sujet clos\)/.test(section(sortie7a))) throw new Error(section(sortie7a).slice(0, 500));
    });
    check("TF-3333 rouge — le même sujet marqué, clos et archivé, daté d'AVANT le dernier succès (série d'avant) : un candidat naît pour la nouvelle série, numéroté après l'archive", () => {
      const c = creationsDe(reg7b).filter((e) => e.mecanisme === "recette-hebergee-ouverture");
      if (c.length !== 1 || c[0].id !== "TF-9102") throw new Error(`sujets marqués : ${JSON.stringify(c.map((e) => e.id))} ; ${section(sortie7b).slice(0, 400)}`);
      if (!/Le dernier succès date du 2026-12-22\./.test(c[0].contenu)) throw new Error(c[0].contenu);
    });

    // ---- CAS 8 : le verrou — tenu par une ouverture vivante : rien n'est lu ni écrit au registre ; verrou d'une ouverture morte : repris ----
    poserRuns(execs("failure", "failure", "failure"));
    const reg8 = registreJetable(); const avant8 = readFileSync(reg8, "utf8");
    writeFileSync(verrouDe(reg8), JSON.stringify({ pid: process.pid, ts: new Date().toISOString() }), "utf8");
    const sortie8a = jouer(reg8);
    check("TF-3333 rouge — le verrou tenu par une ouverture vivante : AUCUN candidat, registre inchangé, la ligne le dit", () => {
      if (readFileSync(reg8, "utf8") !== avant8) throw new Error("le registre a été écrit malgré le verrou");
      if (!/une autre ouverture tient le verrou d'écriture/.test(section(sortie8a))) throw new Error(section(sortie8a).slice(0, 400));
      if (!existsSync(verrouDe(reg8))) throw new Error("le verrou d'une autre ouverture a été retiré");
    });
    writeFileSync(verrouDe(reg8), JSON.stringify({ pid: process.pid, ts: new Date(Date.now() - 600000).toISOString() }), "utf8");
    const sortie8b = jouer(reg8);
    check("TF-3333 vert — un verrou vieux de 10 minutes (ouverture morte) est repris : le candidat naît et le verrou est retiré", () => {
      if (creationsDe(reg8).filter((e) => e.mecanisme === "recette-hebergee-ouverture").length !== 1) throw new Error(section(sortie8b).slice(0, 400));
      if (existsSync(verrouDe(reg8))) throw new Error("le verrou est resté posé");
    });

    // ---- CAS 9 : 2 ouvertures SIMULTANÉES sur le même registre → UN seul sujet, des numéros uniques. Le faux gh attend que les 2 l'aient appelé, puis les libère ensemble. ----
    const reg9 = registreJetable(); retirer(barriere);
    const lanceur = join(dossier, "lanceur-deux-ouvertures.mjs"), sorties9 = join(dossier, "sorties-9.json");
    writeFileSync(lanceur, [
      'import { spawn } from "node:child_process"; import { readFileSync, writeFileSync } from "node:fs";',
      "const [hook, appels, barriere, sortie] = process.argv.slice(2);",
      'const sorties = ["", ""]; const fins = [];',
      'for (const i of [0, 1]) { const c = spawn(process.execPath, [hook, "--recette-hebergee-seule"], { cwd: process.cwd(), env: process.env, stdio: ["ignore", "pipe", "pipe"] });',
      '  c.stdout.on("data", (d) => { sorties[i] += d; }); fins.push(new Promise((r) => c.on("close", r))); }',
      'const t = setInterval(() => { try { if (readFileSync(appels, "utf8").split("\\n").filter(Boolean).length >= 2) { writeFileSync(barriere, "1"); clearInterval(t); } } catch { /* pas encore */ } }, 100);',
      "await Promise.all(fins); clearInterval(t); writeFileSync(sortie, JSON.stringify(sorties));",
    ].join(NL) + NL, "utf8");
    retirer(appels);
    execFileSync(process.execPath, [lanceur, hook, appels, barriere, sorties9], { cwd, encoding: "utf8", timeout: delaiSousCharge(240000),
      env: { ...base, FORGE_REGISTRE_TODO: reg9, GH_FAUX_BARRIERE: barriere } });
    const sorties = JSON.parse(readFileSync(sorties9, "utf8"));
    check("TF-3333 rouge — 2 ouvertures simultanées (les 2 ont lu 3 échecs avant d'écrire) : UN seul sujet marqué, des numéros uniques, une seule ouverture le déclare, registre PASS", () => {
      if (nAppels() !== 2) throw new Error(`${nAppels()} appel(s) à gh, 2 attendus : les ouvertures ne se sont pas recoupées`);
      const c = creationsDe(reg9), ids = c.map((e) => e.id);
      if (new Set(ids).size !== ids.length) throw new Error(`numéros en double : ${ids.join(", ")}`);
      if (c.filter((e) => e.mecanisme === "recette-hebergee-ouverture").length !== 1) throw new Error(`sujets marqués : ${c.filter((e) => e.mecanisme).length} (ids ${ids.join(", ")})`);
      const ouvert = sorties.filter((o) => /\*\*candidat TF-\d{4} ouvert au registre\*\*/.test(section(o))).length;
      if (ouvert !== 1) throw new Error(`${ouvert} ouverture(s) déclarent un candidat : ${JSON.stringify(sorties.map((o) => section(o).slice(-260)))}`);
      const autre = sorties.find((o) => !/\*\*candidat TF-\d{4} ouvert/.test(section(o)));
      if (!/tient le verrou d'écriture|aucun nouveau candidat/.test(section(autre))) throw new Error(`l'autre ouverture ne dit ni verrou ni sujet présent : ${section(autre).slice(-260)}`);
      const v = verdictRegistre(reg9); if (v !== "PASS") throw new Error(`oracle-todo : ${v}`);
    });

    // ---- CAS 10 : un faux gh SANS registre jetable n'écrit JAMAIS au registre réel ----
    poserRuns(execs("failure", "failure", "failure"));
    const reel = join(PILOT, "todo", "TODO.jsonl"), avantReel = readFileSync(reel, "utf8");
    const sortie10 = jouer(undefined, { FORGE_REGISTRE_TODO: undefined });
    check("TF-3333 vert — un gh simulé sans registre jetable désigné : AUCUN candidat, le registre réel du dépôt est inchangé octet pour octet, la ligne le dit", () => {
      if (readFileSync(reel, "utf8") !== avantReel) throw new Error("le registre réel a été écrit par une lecture simulée");
      if (!/le gh est simulé \(FORGE_GH_SCRIPT\) et aucun registre jetable n'est désigné/.test(section(sortie10))) throw new Error(section(sortie10).slice(0, 400));
    });

    // ---- CAS 11 : le dernier verdict est un succès → la ligne le dit, aucun candidat ----
    poserRuns(execs("success", "failure", "failure", "failure"));
    const reg11 = registreJetable(); const avant11 = readFileSync(reg11, "utf8");
    const sortie11 = jouer(reg11);
    check("TF-3333 vert — dernier verdict en succès : « succès », 0 échec de suite, aucun candidat malgré les échecs antérieurs", () => {
      if (!/dernier verdict : \*\*succès\*\* le 2026-12-22 à 12:00 UTC \(exécution n° 5000\), 0 échec de suite/.test(section(sortie11))) throw new Error(section(sortie11).slice(0, 400));
      if (readFileSync(reg11, "utf8") !== avant11) throw new Error("le registre a été écrit");
    });

    // ---- CAS 11 bis : 100 échecs lus sans un succès (la limite de lecture) → la série est dite tronquée : « ou plus », « au plus tard », jamais un début affirmé ----
    poserRuns(execs(...Array(100).fill("failure")));
    const reg11b = registreJetable();
    const sortie11b = jouer(reg11b);
    check("TF-3333 vert — 100 échecs lus sans succès : la ligne et le candidat disent « 100 fois de suite ou plus » et « au plus tard » (le début de la série échappe à la lecture)", () => {
      const e = creationsDe(reg11b).find((x) => x.mecanisme === "recette-hebergee-ouverture");
      if (!e) throw new Error(section(sortie11b).slice(0, 400));
      if (!/échoue 100 fois de suite ou plus sur main depuis le \d{2}\/\d{2}\/\d{4} au plus tard/.test(e.titre)) throw new Error(`titre : ${e.titre}`);
      if (!/100 fois de suite ou plus sur main, depuis le \d{4}-\d{2}-\d{2} au plus tard\./.test(e.contenu) || !/Aucun succès dans les 100 exécutions lues\./.test(e.contenu)) throw new Error(`contenu : ${e.contenu}`);
      if (!/\*\*100 échec\(s\) de suite ou plus\*\* depuis le \d{4}-\d{2}-\d{2} au plus tard, série plus longue que les 100 exécutions lues/.test(section(sortie11b))) throw new Error(section(sortie11b).slice(0, 500));
    });

    // ---- CAS 12 : chez un produit (--pilot), l'ouverture ne lit pas la recette du pilot ----
    const sortie12 = execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", "--pilot", PILOT], { cwd, encoding: "utf8", timeout: delaiSousCharge(120000),
      env: { ...base, FORGE_REGISTRE_TODO: reg11 } });
    check("TF-3333 vert — chez un produit (--pilot), la recette hébergée du pilot n'est ni lue ni dite", () => {
      if (sortie12.includes(SECTION)) throw new Error("la section paraît chez un produit");
    });
  } finally {
    rmSync(dossier, { recursive: true, force: true });
    rmSync(cwd, { recursive: true, force: true });
  }
}

// ---- TF-3334 (ACT-03, décision du porteur du 23/12/2026) : la ligne de rappel de l'œil critique s'adresse à la SESSION, qui lance le skill d'elle-même ------------------------
// Le repère du poste (`todo/oeil-critique-<poste>.json`) est jetable (`FORGE_REPERES_OEIL`) : 8 jours, la ligne paraît ; 6 jours, elle ne paraît pas ; l'ancien libellé, qui demandait
// au porteur de dire « œil critique », n'y est plus.
if (veut(3334)) {
  const dRep = mkdtempSync(join(tmpdir(), "ouverture-oeil-reperes-"));
  const cwd = mkdtempSync(join(tmpdir(), "ouverture-oeil-cwd-"));
  const repere = (jours) => writeFileSync(join(dRep, `oeil-critique-${hostname()}.json`), JSON.stringify({ poste: hostname(), debut: "2026-12-01T00:00:00+01:00", fin: new Date(Date.now() - jours * 86400000).toISOString(), sortie: [] }), "utf8");
  const ouvrir = () => execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme"], { cwd, encoding: "utf8", timeout: delaiSousCharge(120000), env: { ...process.env, FORGE_SANS_OBSERVATION: "1", FORGE_ROOT: racineParcTest, FORGE_DELAI_RELEVE_FLOTTE_S: "3", FORGE_REPERES_OEIL: dRep } });
  try {
    repere(8); const huit = ouvrir();
    repere(6); const six = ouvrir();
    check("TF-3334 rouge — repère de 8 jours : la ligne « à lancer » paraît, s'adresse à la session (elle lance `oeil-critique` d'elle-même, sans le redemander), cite la décision du 23/12/2026 et TF-3334", () => {
      const l = (huit.split("## Œil critique")[1] || "").split("\n").find((x) => x.includes("**à lancer**")) || "";
      if (!l) throw new Error("aucune ligne « à lancer » pour un repère de 8 jours");
      if (!l.includes("la session lance le skill `oeil-critique` d'elle-même, une fois la demande du porteur servie, sans la redemander") || !l.includes("décision du 23/12/2026, TF-3334")) throw new Error(l);
      if (/dire « œil critique »/.test(l)) throw new Error(`l'ancien libellé, adressé au porteur, est encore là : ${l}`);
    });
    check("TF-3334 vert — repère de 6 jours : aucune ligne « à lancer »", () => {
      if ((six.split("## Œil critique")[1] || "").split("\n## ")[0].includes("**à lancer**")) throw new Error("la ligne paraît pour un repère de 6 jours");
    });
  } finally {
    rmSync(dRep, { recursive: true, force: true });
    rmSync(cwd, { recursive: true, force: true });
  }
}

// ---- TF-3337 (ACT-06, 23/12/2026) : l'ouverture du pilot lit l'essai nocturne de la porte de version stable, et n'appelle le porteur que sur porte verte -----------------------------
// Le fait : une publication de version stable garde le porteur 197 minutes devant la porte (mesuré le 23/12/2026). Une tâche planifiée du poste joue l'essai chaque nuit ; l'ouverture lit son journal.
// Le banc ne touche ni au vrai journal du canal stable ni au vrai planificateur : la racine du poste est jetable (`FORGE_RACINE_POSTE`), `schtasks` est un faux script (`FORGE_SCHTASKS_SCRIPT`) qui
// dit « posée » ou « absente » selon `FAUX_TACHE`. Les 4 lignes de la demande se jouent par `--essai-nocturne-seul` (les seules lignes de la section, sans tirage) ; le câblage dans l'ouverture entière,
// et son absence chez un produit, se jouent une fois chacun.
if (veut(3337)) {
  const racine = mkdtempSync(join(tmpdir(), "ouverture-essai-nocturne-"));
  const cwd = mkdtempSync(join(tmpdir(), "ouverture-essai-nocturne-cwd-"));
  const canal = join(racine, "_stable"), journal = join(canal, "journal.jsonl"), verrou = join(canal, "essai-nocturne.verrou"), faux = join(racine, "faux-schtasks.mjs");
  mkdirSync(canal, { recursive: true });
  writeFileSync(faux, [
    'if (process.env.FAUX_TACHE !== "posee") { console.error("Erreur : Le fichier spécifié est introuvable."); process.exit(1); }',
    'const c = new Array(28).fill("N/A"); c[0] = "POSTE"; c[1] = "\\\\DigitAI-EssaiNocturneVersionStable"; c[2] = "24/12/2026 03:00:00"; c[3] = "Prêt"; c[8] = "conhost.exe --headless \\"node.exe\\" \\"lancer-essai-nocturne.mjs\\""; c[14] = "POSTE\\\\session";',
    'console.log(c.map((x) => \'"\' + String(x).replace(/"/g, \'""\') + \'"\').join(","));',
  ].join(NL) + NL, "utf8");
  const SORTIE = join(canal, "essai-nocturne-20261224-0300.log");
  const H = 3600000;
  const essai = (ageH, verdict = "vert", extra = {}) => ({ ts: new Date(Date.now() - ageH * H).toISOString(), geste: "essai_nocturne", nocturne: true, verdict, duree_s: 4800, candidat: "stable-20261224a", echecs: 3, p1: true, p2: verdict === "vert", code_sortie: verdict === "vert" ? 0 : 1, sortie: SORTIE, commande: "publier-version-stable.mjs --essai", ...extra });
  const poserJournal = (...lignes) => writeFileSync(journal, lignes.map((l) => JSON.stringify(l)).join(NL) + (lignes.length ? NL : ""), "utf8");
  const SECTION = "## Essai nocturne de la version stable";
  const section = (out) => { const i = out.indexOf(SECTION); return i < 0 ? "" : out.slice(i).split(/\n## /)[0]; };
  const puces = (out) => section(out).split(NL).filter((l) => l.startsWith("- "));
  const env = { ...process.env, FORGE_RACINE_POSTE: racine, FORGE_SCHTASKS_SCRIPT: faux, FAUX_TACHE: "posee" };
  const seule = (extra = {}) => execFileSync(process.execPath, [hook, "--essai-nocturne-seul"], { cwd, encoding: "utf8", timeout: delaiSousCharge(60000), env: { ...env, ...extra } });
  try {
    // ---- LIGNE 1 : le dernier essai est vert et son candidat n'est pas publié → la version peut se publier ----
    const e5 = essai(5);
    poserJournal(e5);
    const vert = seule();
    check("TF-3337 rouge — dernier essai vert, candidat non publié : UNE ligne, « la version peut se publier », le candidat, ses 3 échecs connus, la date, et le GO du porteur demandé par la session (pas par la porte)", () => {
      const p = puces(vert);
      if (p.length !== 1) throw new Error(`${p.length} ligne(s), 1 attendue : ${section(vert)}`);
      const l = p[0];
      if (!/dernier essai nocturne \*\*vert\*\*/.test(l) || !l.includes("**la version peut se publier**")) throw new Error(l);
      if (!l.includes("`stable-20261224a`") || !l.includes("3 échec(s)") || !l.includes("80 min") || !l.includes(dateLocale(e5.ts))) throw new Error(`candidat, échecs, durée ou date manquent : ${l}`);
      if (!/la session demande le GO au porteur/.test(l) || !l.includes("publier-version-stable.mjs --publier")) throw new Error(`le GO ou la commande manquent : ${l}`);
      if (/rouge|aucune tâche/.test(l)) throw new Error(l);
    });
    mkdirSync(join(canal, "stable-20261224a"), { recursive: true });
    const publieDossier = seule();
    check("TF-3337 vert — le même essai vert dont le candidat est DÉJÀ publié (version tirée sous `_stable`) : la ligne le dit, « rien à publier », jamais « peut se publier »", () => {
      const p = puces(publieDossier);
      if (p.length !== 1 || !/déjà publié, rien à publier/.test(p[0]) || /peut se publier/.test(p[0])) throw new Error(section(publieDossier));
    });
    rmSync(join(canal, "stable-20261224a"), { recursive: true, force: true });
    const pilotJetable = join(racine, "digit-ai-factory");
    mkdirSync(pilotJetable, { recursive: true });
    const git = (...a) => spawnSync("git", ["-c", "user.email=r@e", "-c", "user.name=recette", ...a], { cwd: pilotJetable, encoding: "utf8", windowsHide: true });
    git("init", "-q", "-b", "main"); writeFileSync(join(pilotJetable, "bootstrap.mjs"), "// preuve\n", "utf8"); git("add", "-A"); git("commit", "-q", "-m", "v1"); git("tag", "stable-20261224a");
    const publieTag = seule();
    check("TF-3337 vert — le candidat publié connu par le TAG du pilot (aucune version tirée) : « rien à publier » aussi", () => {
      const p = puces(publieTag);
      if (p.length !== 1 || !/déjà publié, rien à publier/.test(p[0])) throw new Error(`${section(publieTag)} ; tags : ${git("tag", "--list").stdout}`);
    });
    rmSync(pilotJetable, { recursive: true, force: true });

    // ---- LIGNE 2 : le dernier essai est rouge → la ligne s'adresse à la session, le porteur n'est pas appelé ----
    poserJournal(essai(30), essai(5, "rouge", { echecs: 4 }));
    const rouge = seule();
    check("TF-3337 rouge — dernier essai rouge (après un vert de la veille) : la ligne s'adresse à la session, dit les 4 échecs et le fichier de sortie, « le porteur n'est pas appelé », aucun « peut se publier »", () => {
      const p = puces(rouge);
      if (p.length !== 1) throw new Error(`${p.length} ligne(s), 1 attendue : ${section(rouge)}`);
      const l = p[0];
      if (!/dernier essai nocturne \*\*rouge\*\*/.test(l) || !l.includes("4 échec(s)") || !l.includes("`stable-20261224a`")) throw new Error(l);
      if (!l.includes("à la session de lire la sortie entière") || !l.includes(SORTIE.replace(/\\/g, "/")) || !l.includes("le porteur n'est pas appelé")) throw new Error(`la session, le fichier ou le porteur manquent : ${l}`);
      if (/peut se publier/.test(l)) throw new Error(l);
    });
    poserJournal(essai(30, "rouge", { echecs: 6 }), essai(5));
    const apresRouge = seule();
    check("TF-3337 vert — c'est le DERNIER essai qui compte : un rouge d'avant-hier suivi d'un vert d'hier dit « peut se publier »", () => {
      const p = puces(apresRouge);
      if (p.length !== 1 || !p[0].includes("**la version peut se publier**")) throw new Error(section(apresRouge));
    });
    poserJournal(essai(5, "coupe", { echecs: null }));
    const coupe = seule();
    poserJournal(essai(5, "erreur", { echecs: null, candidat: null }));
    const erreur = seule();
    check("TF-3337 rouge — un essai COUPÉ à la durée maximale ou NON JOUÉ (erreur du lanceur) n'est jamais lu comme vert : la ligne le dit, s'adresse à la session, ne dit pas « peut se publier »", () => {
      const a = puces(coupe)[0] || "", b = puces(erreur)[0] || "";
      if (!/\*\*coupé\*\* à la durée maximale/.test(a) || !a.includes("le porteur n'est pas appelé") || /peut se publier/.test(a)) throw new Error(a || section(coupe));
      if (!/\*\*non joué\*\* \(erreur du lanceur\)/.test(b) || !b.includes("nombre d'échecs non lu") || !b.includes("`inconnu`") || /peut se publier/.test(b)) throw new Error(b || section(erreur));
    });

    // ---- LIGNE 3 : la tâche existe et aucun essai depuis 2 nuits ----
    const e60 = essai(60);
    poserJournal(e60);
    const muet = seule();
    poserJournal(essai(40));
    const nonMuet = seule();
    check("TF-3337 rouge — la tâche existe et le dernier essai a 60 heures : « aucun essai nocturne depuis 2 nuits », la date du dernier essai, la commande d'état ; le vieux vert n'est PAS dit publiable", () => {
      const p = puces(muet);
      if (p.length !== 1 || !/aucun essai nocturne depuis 2 nuits ou plus/.test(p[0]) || !p[0].includes("alors que la tâche existe") || !p[0].includes(dateLocale(e60.ts))) throw new Error(section(muet));
      if (!p[0].includes("installer-essai-nocturne.mjs --etat") || /peut se publier/.test(p[0])) throw new Error(p[0]);
    });
    check("TF-3337 vert — à 40 heures (une seule nuit manquée) la ligne ne dit pas « 2 nuits » : l'essai vert se lit normalement", () => {
      const p = puces(nonMuet);
      if (p.length !== 1 || /depuis 2 nuits/.test(p[0]) || !p[0].includes("**la version peut se publier**")) throw new Error(section(nonMuet));
    });
    poserJournal();
    const sansJournal = seule();
    poserJournal({ ts: new Date(Date.now() - 5 * H).toISOString(), geste: "tache_nocturne_posee", heure: "03:00", remplacee: false });
    const poseeAujourdhui = seule();
    poserJournal({ ts: new Date(Date.now() - 60 * H).toISOString(), geste: "tache_nocturne_posee", heure: "03:00", remplacee: false });
    const poseeVieille = seule();
    check("TF-3337 — tâche posée il y a 5 heures et aucun essai : une ligne plate qui l'attend, jamais l'alerte des 2 nuits ; posée il y a 60 heures sans essai, ou jamais posée sans essai : l'alerte", () => {
      const a = puces(poseeAujourdhui);
      if (a.length !== 1 || !/tâche d'essai nocturne posée le/.test(a[0]) || /depuis 2 nuits/.test(a[0])) throw new Error(section(poseeAujourdhui));
      for (const [nom, s] of [["posée il y a 60 h", poseeVieille], ["sans pose ni essai", sansJournal]]) {
        const p = puces(s);
        if (p.length !== 1 || !/aucun essai nocturne depuis 2 nuits ou plus/.test(p[0]) || !/aucun essai au journal|dernier essai le/.test(p[0])) throw new Error(`${nom} : ${section(s)}`);
      }
    });
    poserJournal(essai(60));
    writeFileSync(verrou, JSON.stringify({ pid: process.pid, debut: new Date(Date.now() - 2 * H).toISOString(), duree_max_min: 180 }), "utf8");
    const enCours = seule();
    rmSync(verrou, { force: true });
    check("TF-3337 vert — un essai qui TOURNE (verrou tenu par un PID vivant) n'est pas une nuit manquée : « un essai nocturne tourne », pas l'alerte des 2 nuits", () => {
      const p = puces(enCours);
      if (p.length !== 1 || !/un essai nocturne tourne depuis le/.test(p[0]) || /depuis 2 nuits/.test(p[0])) throw new Error(section(enCours));
    });

    // ---- LIGNE 4 : aucune tâche posée → la commande qui la pose ----
    poserJournal();
    const sansTache = seule({ FAUX_TACHE: "absente" });
    poserJournal(essai(5));
    const sansTacheAvecEssai = seule({ FAUX_TACHE: "absente" });
    check("TF-3337 rouge — aucune tâche posée : UNE ligne qui dit la commande exacte qui la pose (depuis le pilot), ce que la tâche fait, sans alerte des 2 nuits", () => {
      const p = puces(sansTache);
      const commande = `node ${join(PILOT, "scripts", "installer-essai-nocturne.mjs").replace(/\\/g, "/")} --poser`;
      if (p.length !== 1 || !p[0].includes("**aucune tâche d'essai nocturne posée sur ce poste**") || !p[0].includes(`\`${commande}\``) || !p[0].includes("une exécution par nuit")) throw new Error(`${commande} ; ${section(sansTache)}`);
      if (/depuis 2 nuits/.test(p[0])) throw new Error(p[0]);
    });
    check("TF-3337 vert — sans tâche mais avec un essai nocturne vert d'il y a 5 heures : la ligne de la tâche ET celle de l'essai, chacune une fois", () => {
      const p = puces(sansTacheAvecEssai);
      if (p.length !== 2 || !p[0].includes("aucune tâche d'essai nocturne posée") || !p[1].includes("**la version peut se publier**")) throw new Error(section(sansTacheAvecEssai));
    });
    poserJournal({ ...essai(5), nocturne: undefined });
    const joueAMain = seule();
    check("TF-3337 vert — un essai joué à la main (sans `nocturne: true`) ne compte pas comme un essai nocturne : jamais « peut se publier » sur lui, la tâche posée reste dite muette", () => {
      const p = puces(joueAMain);
      if (p.length !== 1 || /peut se publier|dernier essai nocturne/.test(p[0]) || !/aucun essai nocturne depuis 2 nuits ou plus/.test(p[0])) throw new Error(section(joueAMain));
    });
    check("TF-3337 — une tâche dont `schtasks` est absent du poste se dit « NON relevée (≠ absente) », jamais « absente » (la commande de pose n'est pas proposée à tort)", () => {
      const l = lignesEssaiNocturne({ tache: { etat: "illisible", motif: "schtasks absent du poste" }, essais: [], pose: null, publiees: new Set(), enCours: null, commandePose: "POSE", commandeEtat: "ETAT" });
      if (l.length !== 1 || !l[0].includes("NON relevée (≠ absente) : schtasks absent du poste") || l[0].includes("POSE") || !l[0].includes("ETAT")) throw new Error(JSON.stringify(l));
    });

    // ---- CÂBLAGE : l'ouverture ENTIÈRE du pilot porte la section, une fois ; chez un produit (--pilot) elle n'est ni lue ni dite ----
    poserJournal(essai(5));
    const base = { ...env, FORGE_SANS_OBSERVATION: "1", FORGE_ROOT: racineParcTest, FORGE_DELAI_RELEVE_FLOTTE_S: "3", FORGE_SANS_ESSAI_NOCTURNE: undefined };
    const entiere = execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme"], { cwd, encoding: "utf8", timeout: delaiSousCharge(240000), env: base });
    const produit = execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", "--pilot", PILOT], { cwd, encoding: "utf8", timeout: delaiSousCharge(120000), env: base });
    const coupee = execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme"], { cwd, encoding: "utf8", timeout: delaiSousCharge(240000), env: { ...base, FORGE_SANS_ESSAI_NOCTURNE: "1" } });
    check("TF-3337 — l'ouverture ENTIÈRE du pilot porte la section une seule fois, avec la ligne de l'essai vert, avant les skills installés", () => {
      if (entiere.split(SECTION).length !== 2) throw new Error(`${entiere.split(SECTION).length - 1} occurrence(s) de la section`);
      if (!/dernier essai nocturne \*\*vert\*\*/.test(section(entiere)) || !section(entiere).includes("**la version peut se publier**")) throw new Error(section(entiere));
      if (!(entiere.indexOf(SECTION) < entiere.indexOf("## Skills installés"))) throw new Error("la section ne précède pas « Skills installés »");
    });
    check("TF-3337 vert — chez un produit (--pilot) la section n'est ni lue ni dite ; FORGE_SANS_ESSAI_NOCTURNE=1 la coupe aussi chez le pilot", () => {
      if (produit.includes(SECTION) || /essai nocturne/i.test(produit)) throw new Error("la section paraît chez un produit");
      if (coupee.includes(SECTION)) throw new Error("FORGE_SANS_ESSAI_NOCTURNE=1 ne coupe pas la section");
    });
  } finally {
    rmSync(racine, { recursive: true, force: true });
    rmSync(cwd, { recursive: true, force: true });
  }
}

// ---- TF-3346 (ACT-15, D-324 (c) du 24/12/2026) : l'ouverture du pilot dit à la SESSION que la revue de soi est due, son rang d'essai, sa pause ou son arrêt ------------------------------
// Journaux et registre jetables (`FORGE_REVUE_DE_SOI_JOURNAUX`, `FORGE_REGISTRE_TODO`), instant posé (`FORGE_REVUE_DE_SOI_MAINTENANT`) : le lundi 28/12/2026 et le jeudi 31/12/2026, 9 h.
// Les cas de la ligne se jouent par `--revue-de-soi-seule` (les seules lignes de la section, sans tirage) ; le câblage dans l'ouverture entière, et son absence chez un produit, une fois chacun.
if (veut(3346)) {
  const racineCas = mkdtempSync(join(tmpdir(), "ouverture-revue-de-soi-"));
  const cwd = mkdtempSync(join(tmpdir(), "ouverture-revue-de-soi-cwd-"));
  const poste = hostname().replace(/[^A-Za-z0-9_-]/g, "-");
  const LUNDI = "2026-12-28T09:00:00+01:00", JEUDI = "2026-12-31T09:00:00+01:00";
  const JOUR = 86400000;
  const avant = (base, jours) => new Date(Date.parse(base) - jours * JOUR).toISOString();
  let k = 0;
  /** Un banc neuf : un dossier de journaux (poste → instants de revue) et un registre (événements). */
  const poser = (journaux = {}, evenements = []) => {
    const d = join(racineCas, `cas-${++k}`);
    mkdirSync(d, { recursive: true });
    for (const [p, revues] of Object.entries(journaux)) writeFileSync(join(d, `revue-de-soi-${p}.jsonl`), revues.map((r) => JSON.stringify({ schema: "pilot/revue-de-soi-releve@1", type: "revue", revue: r, poste: p })).join(NL) + NL, "utf8");
    writeFileSync(join(d, "TODO.jsonl"), evenements.map((e) => JSON.stringify(e)).join(NL) + (evenements.length ? NL : ""), "utf8");
    return { FORGE_REVUE_DE_SOI_JOURNAUX: d, FORGE_REGISTRE_TODO: join(d, "TODO.jsonl") };
  };
  const SECTION = "## Revue de soi hebdomadaire";
  const puces = (out) => { const i = out.indexOf(SECTION); return (i < 0 ? "" : out.slice(i).split(/\n## /)[0]).split(NL).filter((l) => l.startsWith("- ")); };
  const seule = (maintenant, banc) => execFileSync(process.execPath, [hook, "--revue-de-soi-seule"], { cwd, encoding: "utf8", timeout: delaiSousCharge(60000), env: { ...process.env, ...banc, FORGE_REVUE_DE_SOI_MAINTENANT: maintenant } });
  const candidat = (id, ts, cle) => ({ ev: "creation", id, ts, titre: id, contenu: id, demandeur: "pilot, banc", source: "banc", date_demande: ts.slice(0, 10), forges_cibles_initiales: ["digit-ai-factory"],
    score: { gain: 1, preuve: 1, effort: 1, valeur: 1 }, statut: "candidat", nature: "opportunite", revue_de_soi: { cle, regle: "outil-absent", revue: ts, poste } });
  const maj = (id, ts, statut) => ({ ev: "maj", id, ts, statut });
  const une = (out) => { const p = puces(out); if (p.length !== 1) throw new Error(`${p.length} ligne(s), 1 attendue : ${p.join(" / ") || out.slice(0, 300)}`); return p[0]; };
  try {
    const neuf = seule(JEUDI, poser());
    check("TF-3346 rouge — aucun relevé sur ce poste : UNE ligne « revue de soi due », revue d'essai 1 sur 4, la commande, adressée à la session (le porteur n'est pas appelé)", () => {
      const l = une(neuf);
      if (!l.includes("**revue de soi due** (aucun relevé sur ce poste)") || !l.includes("revue d'essai 1 sur 4") || !l.includes("scripts/revue-de-soi.mjs --sortie")) throw new Error(l);
      if (!l.includes("la session la joue d'elle-même") || !l.includes("sans la lui demander") || /en pause|à l'arrêt/.test(l)) throw new Error(l);
    });
    const jeudi3 = seule(JEUDI, poser({ [poste]: [avant(JEUDI, 3)] }));
    const jeudi8 = seule(JEUDI, poser({ [poste]: [avant(JEUDI, 8)] }));
    check("TF-3346 vert — un jeudi, dernier relevé du poste il y a 3 jours : la ligne dit « non due », sans commande", () => { const l = une(jeudi3); if (!l.includes("revue non due") || l.includes("revue-de-soi.mjs --sortie") || l.includes("**revue de soi due**")) throw new Error(l); });
    check("TF-3346 rouge — dernier relevé du poste il y a 8 jours : due (plus de 7 jours), revue d'essai 2 sur 4", () => { const l = une(jeudi8); if (!l.includes("**revue de soi due** (dernier relevé du poste il y a 8 j)") || !l.includes("revue d'essai 2 sur 4")) throw new Error(l); });
    const lundi = seule(LUNDI, poser({ [poste]: [avant(LUNDI, 2)] }));
    const lundiJoue = seule(LUNDI, poser({ [poste]: [avant(LUNDI, 0.05)] }));
    check("TF-3346 rouge — un lundi, dernier relevé le samedi : due « c'est lundi »", () => { const l = une(lundi); if (!l.includes("**revue de soi due** (c'est lundi)")) throw new Error(l); });
    check("TF-3346 vert — un lundi, revue déjà jouée ce matin sur le poste : non due", () => { const l = une(lundiJoue); if (!l.includes("revue non due")) throw new Error(l); });
    const autre = seule(JEUDI, poser({ "autre-poste": [avant(JEUDI, 1)] }));
    check("TF-3346 vert — le relevé d'un AUTRE poste ne couvre pas celui-ci : due, et il compte au rang d'essai (2 sur 4)", () => { const l = une(autre); if (!l.includes("(aucun relevé sur ce poste)") || !l.includes("revue d'essai 2 sur 4")) throw new Error(l); });
    const horsEssai = seule(LUNDI, poser({ [poste]: [avant(LUNDI, 21), avant(LUNDI, 14)], "autre-poste": [avant(LUNDI, 20), avant(LUNDI, 13)] }));
    check("TF-3346 — 4 revues jouées sur 2 postes : la 5e se dit « hors essai »", () => { const l = une(horsEssai); if (!l.includes("revue n° 5, hors essai (les 4 revues d'essai sont jouées)")) throw new Error(l); });
    const enPause = seule(LUNDI, poser({ [poste]: [avant(LUNDI, 14), avant(LUNDI, 7)] }, [candidat("TF-9501", avant(LUNDI, 13.9), "outil-absent:jq")]));
    const levee = seule(LUNDI, poser({ [poste]: [avant(LUNDI, 14), avant(LUNDI, 7)] }, [candidat("TF-9501", avant(LUNDI, 13.9), "outil-absent:jq"), maj("TF-9501", avant(LUNDI, 1), "decide")]));
    check("TF-3346 rouge — 2 revues de suite sans candidat tranché : la ligne dit « en pause » et que la revue ne rend que le relevé", () => { const l = une(enPause); if (!l.includes("**en pause** : 2 revues de suite sans candidat tranché") || !l.includes("ne rend que le relevé")) throw new Error(l); });
    check("TF-3346 vert — un candidat tranché hier lève la pause : la ligne ne la dit plus", () => { const l = une(levee); if (/en pause/.test(l)) throw new Error(l); });
    const arrete = seule(LUNDI, poser({ [poste]: [avant(LUNDI, 8)] }, [candidat("TF-9601", avant(LUNDI, 40), "outil-absent:a"), maj("TF-9601", avant(LUNDI, 38), "ecarte"),
      candidat("TF-9602", avant(LUNDI, 40), "outil-absent:b"), maj("TF-9602", avant(LUNDI, 37), "ecarte"), candidat("TF-9603", avant(LUNDI, 40), "outil-absent:c"), maj("TF-9603", avant(LUNDI, 36), "decide")]));
    check("TF-3346 rouge — 1 candidat retenu sur 3 tranchés à 30 jours : la ligne dit « à l'arrêt », relevé seul", () => { const l = une(arrete); if (!l.includes("**à l'arrêt** : 1 candidat(s) retenu(s) sur 3 tranché(s) à 30 jours") || !l.includes("ne rend que le relevé")) throw new Error(l); });

    // ---- CÂBLAGE : l'ouverture ENTIÈRE du pilot porte la section une fois ; chez un produit (--pilot), elle n'est ni lue ni dite ----
    const base = { ...process.env, ...poser(), FORGE_REVUE_DE_SOI_MAINTENANT: JEUDI, FORGE_SANS_OBSERVATION: "1", FORGE_ROOT: racineParcTest, FORGE_DELAI_RELEVE_FLOTTE_S: "3" };
    const entiere = execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme"], { cwd, encoding: "utf8", timeout: delaiSousCharge(240000), env: base });
    const produit = execFileSync(process.execPath, [hook, "--sans-bootstrap", "--sans-readme", "--pilot", PILOT], { cwd, encoding: "utf8", timeout: delaiSousCharge(120000), env: base });
    check("TF-3346 — l'ouverture ENTIÈRE du pilot porte la section une seule fois, avec sa ligne, après la revue hebdomadaire des propositions qu'elle alimente", () => {
      if (entiere.split(SECTION).length !== 2) throw new Error(`${entiere.split(SECTION).length - 1} occurrence(s) de la section`);
      if (!une(entiere).includes("**revue de soi due**")) throw new Error(puces(entiere).join(" / "));
      const hebdo = entiere.indexOf("## Revue hebdomadaire des propositions");
      if (!(hebdo >= 0 && hebdo < entiere.indexOf(SECTION))) throw new Error("la section ne suit pas la revue hebdomadaire des propositions");
    });
    check("TF-3346 vert — chez un produit (--pilot), la section n'est ni lue ni dite", () => { if (produit.includes(SECTION) || /revue de soi/i.test(produit)) throw new Error("la section paraît chez un produit"); });
  } finally {
    rmSync(racineCas, { recursive: true, force: true });
    rmSync(cwd, { recursive: true, force: true });
  }
}

if (filtre.actif) { const c = conclureFiltre("hook-ouverture", filtre, fail ? [`${fail} contrôle(s) en échec (lignes [FAIL] ci-dessus)`] : []); (c.code === 0 ? console.log : console.error)(c.ligne); process.exit(c.code); }
console.log(`${NL}Recette hook d'ouverture (.env local, TF-0869 ; consommateurs, TF-2048 ; rejeu hebdomadaire, D-135 ; journal d'héritage, TF-2067 ; workflows hébergés en échec, TF-2442 ; recette hébergée du pilot, TF-3333 ; rappel de l'œil critique, TF-3334 ; essai nocturne de la porte de version stable, TF-3337 ; revue de soi hebdomadaire, TF-3346 ; capture sans fil, double sens, TF-3358) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
