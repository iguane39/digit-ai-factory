#!/usr/bin/env node
/**
 * accueillir-lot.mjs — UN LOT NE DEVIENT SUIVI QU'APRÈS AVOIR ÉTÉ PSEUDONYMISÉ (TF-0981).
 *
 * ============================================================================================
 * LA FENÊTRE QUE CE MODULE SUPPRIME, ET SA MESURE
 * ============================================================================================
 *
 * Mesuré le 08/09/2026 : `input\00-retours\` est SUIVI par git — 394 fichiers. Les lots de
 * retours y étaient déposés tels qu'ils arrivent, nom de fichier compris. Six lots sont arrivés
 * ce jour-là portant un nom réel dans leur NOM DE FICHIER ; chacun a séjourné dans un répertoire
 * versionné avant que la pseudonymisation ne soit jouée À LA MAIN.
 *
 * Un `git add -A` dans cette fenêtre — et c'est le geste normal — embarque le nom. C'est arrivé,
 * et il a fallu amender un commit avant publication. La durée de la fenêtre dépendait de
 * l'attention de qui travaillait, ce qui est exactement ce qu'une affordance câblée doit
 * supprimer (loi n° 1 : toute affordance est câblée ou n'existe pas).
 *
 * ============================================================================================
 * DEUX RÉPERTOIRES, ET POURQUOI ON N'EN IGNORE PAS UN SEUL
 * ============================================================================================
 *
 * La forme naïve — rendre `input\00-retours\` ignoré — aurait dé-suivi 394 fichiers déjà publiés,
 * un geste destructif sans rapport avec le défaut. La forme juste sépare les deux rôles :
 *
 *   · `input\00-retours\_arrivee\` — IGNORÉ par git. Un produit y dépose son lot tel qu'il est,
 *     nom réel compris. Rien n'y est indexable, donc aucun `git add` ne peut l'emporter ;
 *   · `input\00-retours\` — SUIVI. Un lot n'y arrive QUE par ce module, donc déjà propre.
 *
 * La fenêtre ne se réduit pas : elle disparaît. Il n'existe aucun instant où un fichier porteur
 * d'un nom réel est indexable.
 *
 * ============================================================================================
 * CE QU'IL NE FAIT PAS
 * ============================================================================================
 *
 *   · il n'INGÈRE pas — il accueille, et rend la main ; l'ingestion reste `ingerer-lot.mjs`,
 *     appelée ensuite sur le fichier déposé. Deux gestes, deux verdicts, deux journaux ;
 *   · il ne devine aucun chemin : le répertoire d'arrivée est nommé ici et nulle part ailleurs ;
 *   · il ne touche pas aux lots DÉJÀ dans le répertoire suivi — ceux-là sont l'affaire de
 *     `anonymiser-suivis.mjs`, qui balaie ce que git suit.
 *
 * TF-1134 (a), 15/09/2026 — IL NOMME LES ADRESSES IP, SANS LES REFUSER. Une adresse n'est dans aucune
 * table : l'adresse IPv4 d'un poste en service a traversé l'accueil le 15/09. Après pseudonymisation,
 * le nom et le contenu déposés sont relevés par `adresses-ip.mjs` (hors plages de documentation et de
 * bouclage) ; chaque adresse trouvée est NOMMÉE à l'écran pour qualification. Avertissement et non
 * refus, comme TF-0966 : un humain seul sait si l'adresse désigne une machine réelle.
 *
 * TF-1357, 26/09/2026 — IL NOMME AUSSI LES NOMS DE PERSONNES, sur le même modèle : le 24/09, un lot
 * nommait la personne qui avait mené un contrôle croisé, et aucune table ne couvre les personnes.
 * `noms-de-personnes.mjs` relève « Prénom NOM », civilités et adresses électroniques nominatives ;
 * chaque forme est NOMMÉE à l'écran pour qualification, jamais refusée.
 *
 * Usage : node todo/accueillir-lot.mjs [--essai]   ·   exit 0 si rien à faire ou tout accueilli.
 */
import { readdirSync, existsSync, mkdirSync, renameSync, writeFileSync, readFileSync, rmSync, chmodSync } from "node:fs";
import { dirname, join, basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { anonymiser, pseudoProduit, EST_EMETTEUR_FORGE } from "./anonymiser-entrant.mjs";
import { PRODUITS_DE_L_ECOSYSTEME } from "../scripts/lib-parc.mjs";
import { publierTables, messagePublication } from "../scripts/lib-confidentiel.mjs";
import { aQualifier as adressesAQualifier, messageAQualifier } from "./adresses-ip.mjs";
import { aQualifier as personnesAQualifier, messageAQualifier as messagePersonnes } from "./noms-de-personnes.mjs";
import { aQualifier as designationsAQualifier, messageAQualifier as messageDesignations } from "./designation-projet.mjs";
import { aQualifier as depotsAQualifier, messageAQualifier as messageDepots, candidats as candidatsDepots } from "./depots-prives.mjs";
import { verifier as verifierFormeLot } from "../gabarits/oracle-lot-retours.mjs";
import { JOUR_INDICE } from "../oracles/lib-indice-nom.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
export const BOITE = join(ICI, "..", "input", "00-retours");
export const ARRIVEE = join(BOITE, "_arrivee");
/** La racine du PARC (frère du pilot), pour la vérification du premier lot d'un produit (TF-1289). */
const RACINE_PARC_PAR_DEFAUT = process.env.FORGE_ROOT ? resolve(process.env.FORGE_ROOT) : join(ICI, "..", "..");

// ============================================================================================
// TF-1289 (02/10/2026) — LE SAS NE PROTÈGE PAS LE PREMIER LOT D'UN PRODUIT NEUF
// ============================================================================================
//
// LE FAIT, mesuré le 22/09/2026 sur un cas réel. `pseudonymeProduit` (lecture seule) et ce module
// (écriture) partagent la même loi — « aucun des deux n'inscrit, l'inscription appartient à
// l'ingestion » — sauf que l'ingestion vient TOUJOURS après l'accueil. Un produit dont le nom est
// neuf pour la table traverse donc l'accueil SANS être pseudonymisé : `anonymiser()` ne substitue
// que ce que la table connaît déjà. Le sas protège tous les lots SAUF exactement celui où le nom
// est neuf — la seule fois où la protection sert à quelque chose.
//
// CE QUI FERME LE TROU, ET POURQUOI CE N'EST PAS UNE INSCRIPTION AVEUGLE. Inscrire tout nom neuf
// sans vérifier casserait un cas réel : un nom déjà cité ailleurs dans le parc (une étude datée, un
// script, une archive) qui recevrait ICI un pseudonyme concurrent de celui qu'il porte peut-être
// déjà par un autre chemin. La vérification que `lib-pseudonyme-produit.mjs` pose pour son
// appelant — « git grep sur HEAD ne trouve ce nom dans AUCUN fichier suivi du parc » — est donc
// jouée ICI, avant toute inscription, sur les dépôts clonés sous la racine du parc :
//   · le nom n'apparaît NULLE PART → inscription sûre (`pseudoProduit`), le lot est accueilli
//     pseudonymisé comme n'importe quel autre ;
//   · le nom apparaît DÉJÀ quelque part → le lot est REFUSÉ, nommant le nom et où il a été trouvé :
//     un arbitrage humain tranche (inscription manuelle après vérification, ou rapprochement d'un
//     pseudonyme existant), plutôt que de déplacer le nom réel en clair dans la boîte suivie.

/** Les dépôts clonés sous une racine de parc : tout dossier qui porte un `.git`. */
function depotsDuParc(racine) {
  let entrees = [];
  try { entrees = readdirSync(racine, { withFileTypes: true }); } catch { return []; }
  return entrees.filter((e) => e.isDirectory() && existsSync(join(racine, e.name, ".git"))).map((e) => join(racine, e.name));
}

/**
 * Un nom, déjà présent dans un fichier SUIVI d'un dépôt du parc (HEAD, insensible à la casse) ?
 * Rend la liste des dépôts et du premier fichier porteur, jamais plus — c'est à l'arbitrage humain
 * de regarder le reste.
 *
 * TF-1721 (15/10/2026) — LE DÉPÔT DU PRODUIT LUI-MÊME EST EXCLU. Un dépôt produit cite toujours son
 * propre nom (README, .env.example, ledger) : le 15/10, 22 fichiers de 2 produits neufs ont été
 * refusés pour cette seule raison. Le dépôt dont le nom de dossier égale le nom cherché, à la casse
 * près, n'est donc pas interrogé ; toute citation dans un AUTRE dépôt garde le refus.
 */
export function nomCiteDansLeParc(nom, racine = RACINE_PARC_PAR_DEFAUT) {
  const trouves = [];
  for (const depot of depotsDuParc(racine)) {
    if (basename(depot).toLowerCase() === String(nom).toLowerCase()) continue;
    const r = spawnSync("git", ["-C", depot, "grep", "--quiet", "-i", "-F", "-e", nom, "HEAD", "--"], { encoding: "utf8" });
    // exit 0 = trouvé · 1 = rien trouvé · >1 = dépôt sans HEAD, grep illisible… silencieusement passé :
    // un dépôt qu'on ne sait pas interroger n'est pas un dépôt où le nom est absent, mais l'arrêter
    // sur ce cas précis punirait l'accueil d'un défaut d'un dépôt tiers sans rapport avec le lot.
    if (r.status === 0) {
      const detail = spawnSync("git", ["-C", depot, "grep", "-i", "-F", "-l", "-e", nom, "HEAD", "--"], { encoding: "utf8" });
      trouves.push({ depot: basename(depot), fichier: (detail.stdout || "").trim().split(/\r?\n/)[0] || "(fichier non résolu)" });
    }
  }
  return trouves;
}

/** Vocabulaire fermé des noms que la table n'inscrit jamais — mêmes exemptions que `pseudoProduit`. */
// TF-3215 (14/12/2026) — PSEUDONYMISER JUSQU'AU POINT FIXE. Une clé de la table des produits peut porter le
// pseudonyme d'un client (« Client-A_<produit> ») : la première passe remplace le client, la clé du produit n'est
// trouvée qu'à la passe suivante. Une passe de plus ne coûte rien sur un texte propre, qui ne change pas.
// Trois passes au plus : au-delà, les tables se renvoient l'une à l'autre, et le dernier état est rendu tel quel.
function anonymiserStable(texte, opts) {
  let r = anonymiser(texte, opts);
  const remplaces = [...(r.remplaces || [])], refuses = [...(r.refuses || [])];
  for (let i = 0; i < 2; i++) {
    const s = anonymiser(r.texte, opts);
    if (s.texte === r.texte) break;
    remplaces.push(...(s.remplaces || [])); refuses.push(...(s.refuses || []));
    r = s;
  }
  return { ...r, remplaces, refuses };
}

function possiblementInconnuDesTables(nom) {
  if (!nom || nom.length < 5) return false;
  if (/^Produit-\d{2,}$/.test(nom) || EST_EMETTEUR_FORGE.test(nom) || PRODUITS_DE_L_ECOSYSTEME.has(nom)) return false;
  try { return anonymiser(nom).texte === nom; } catch { return false; }
}

// ============================================================================================
// TF-2559 (14/11/2026) — LE JUGE DE FORME SE JOUE À L'ARRIVÉE, PAS DES JOURS PLUS TARD À L'INGESTION
// ============================================================================================
//
// LE FAIT, mesuré le 14/11/2026 chez deux produits : leurs lots 20261102a et 20261028a rendaient FAIL à
// leur propre juge de forme (`gabarits\oracle-lot-retours.mjs`, 4 sections absentes chacun : R-45, R-46, R-57
// et GFP-LOT) et ont été copiés au sas quand même. L'accueil pseudonymisait et déposait sans juger ; seule
// l'ingestion jouait le juge, des jours plus tard, quand le produit n'était plus là pour corriger.
//
// CE QUE FAIT L'ACCUEIL : après avoir déposé (ou, en essai, relevé) ses lots, il joue le juge de forme sur
// chaque LOT (`<projet> - RETOURS - AAAAMMJJx.md`, ni sidecar ni pièce jointe) tel qu'il est désormais déposé,
// pseudonymisé, comme la porte de l'ingestion le jugera. Le verdict entre au compte rendu (`juge_de_forme`)
// et un FAIL est NOMMÉ à l'écran, par le nom pseudonymisé : avertissement, jamais refus, comme les adresses,
// les personnes et les désignations — le lot reste accueilli, et c'est le produit qui le corrige. Le relevé
// d'ouverture le dit aussi, par le sas : `oracles\oracle-boite-entree.mjs` (B9) juge les lots qui y attendent.
// CE QU'IL NE FAIT PAS : refuser un lot, ni le corriger.

const RE_LOT_DE_RETOURS = new RegExp(`^.+ - RETOURS - ${JOUR_INDICE}\\.md$`, "i");   // TF-2685 : indice « za » compris
/** Un lot de retours : ni un sidecar, ni une pièce jointe (`<base du lot> - PJ - <libellé>`). */
export const estUnLot = (nom) => RE_LOT_DE_RETOURS.test(String(nom)) && !/ - PJ - /.test(String(nom));

/** Joue le juge de forme sur un lot ; rend { verdict, constats_fail: [{ regle, message }] } ou un verdict ILLISIBLE. */
export function jugerFormeDuLot(chemin) {
  try {
    const r = verifierFormeLot(chemin);
    return { verdict: r.verdict, constats_fail: (r.constats || []).filter((c) => c.statut === "FAIL").map((c) => ({ regle: c.regle, message: String(c.message).slice(0, 240) })) };
  } catch (e) { return { verdict: "ILLISIBLE", erreur: String(e && e.message || e).slice(0, 160), constats_fail: [] }; }
}

/** Le message à l'écran pour un lot dont le juge de forme rend FAIL (ou n'a pas pu juger) ; null sinon. */
export function messageFormeDuLot(vers, juge) {
  if (!juge || juge.verdict === "PASS") return null;
  if (juge.verdict === "ILLISIBLE") return `[JUGE DE FORME] ${vers} : le juge n'a pas pu lire le lot (${juge.erreur}) — sa forme n'est pas jugée à l'accueil`;
  if (juge.verdict !== "FAIL") return null;
  const regles = [...new Set(juge.constats_fail.map((c) => c.regle))];
  return `[JUGE DE FORME] ${vers} : FAIL sur ${regles.join(", ")} — ce lot serait REFUSÉ à l'ingestion (\`node todo\\ingerer-lot.mjs\`). Il est accueilli quand même : `
    + "la correction est celle du produit (`node forge/retours/oracle-lot.mjs \"<lot>.md\"`, lot de travaux au produit), et une dérogation est une décision humaine. "
    + `Détail : \`node gabarits\\oracle-lot-retours.mjs "input\\00-retours\\${vers}"\``;
}

/**
 * Accueille tout ce qui attend dans l'arrivée : pseudonymise le NOM et le CONTENU, puis dépose
 * dans la boîte suivie. Rend la liste de ce qui a été fait, sans jamais écrire si `essai`.
 */
export function accueillir({ arrivee = ARRIVEE, boite = BOITE, essai = false, racineParc = RACINE_PARC_PAR_DEFAUT } = {}) {
  const faits = [], refuses = [];
  if (!existsSync(arrivee)) return { arrivee, boite, en_attente: 0, faits, refuses };

  const entrants = readdirSync(arrivee).filter((n) => !n.startsWith(".") && n !== "README.md");
  // TF-3430 : les noms de dépôts du poste à chercher dans les lots. Le parc ne se lit qu'une fois par accueil, au premier
  // lot lu, et se relit après l'inscription d'un produit neuf, dont le dépôt devient alors connu des tables.
  let depotsDuParcACiter = null;
  for (const nom of entrants) {
    const source = join(arrivee, nom);
    let brut;
    try { brut = readFileSync(source, "utf8"); }
    catch (e) { refuses.push({ fichier: nom, motif: `illisible en texte (${e.code || e.message})` }); continue; }

    // TF-1289 — LE PREMIER LOT D'UN PRODUIT NEUF : la table ne le connaît pas, et l'inscrire sans
    // vérifier casserait un nom déjà cité ailleurs dans le parc par un autre chemin.
    const prefixeProduit = (/^(.+) - RETOURS - /.exec(nom) || [])[1] || null;
    let produitInscrit = false;
    if (prefixeProduit && possiblementInconnuDesTables(prefixeProduit)) {
      const cites = nomCiteDansLeParc(prefixeProduit, racineParc);
      if (cites.length) {
        refuses.push({ fichier: nom, motif: `nom de produit « ${prefixeProduit} » inconnu de la table des pseudonymes ET déjà cité dans un `
          + `fichier suivi du parc (${cites.map((c) => `${c.depot} : ${c.fichier}`).join(" ; ")}) — l'inscription n'est pas sûre : un arbitrage `
          + "humain tranche (rapprochement d'un pseudonyme existant, ou inscription manuelle après vérification) avant de rejouer l'accueil" });
        continue;
      }
      // Le nom n'apparaît nulle part : l'inscription est sûre. `--essai` ne l'écrit pas — rien
      // n'écrit en essai —, et le reste du passage le traite alors comme toujours inconnu.
      if (!essai) { pseudoProduit(prefixeProduit); produitInscrit = true; depotsDuParcACiter = null; }
    }

    // Le NOM d'abord : c'est lui qui a fait entrer un nom réel dans un commit le 08/09. Si le
    // produit vient d'être inscrit ci-dessus, cette passe le trouve désormais dans la table.
    const nomPropre = anonymiserStable(nom);
    const contenu = anonymiserStable(brut, { code: /\.(m?js|py|json|ya?ml)$/i.test(nom) });
    const cible = join(boite, nomPropre.texte);
    // TF-1134 (a) : ce qui sera DÉPOSÉ, nom et contenu, après pseudonymisation.
    const adresses = adressesAQualifier([nomPropre.texte, contenu.texte]);
    // TF-1357 (26/09/2026) : les noms de personnes, même modèle — nommés, jamais refusés.
    const personnes = personnesAQualifier([nomPropre.texte, contenu.texte]);
    // TF-1540 (12/10/2026) : la forme par laquelle le lot désigne son projet et qu'aucune table ne connaît.
    const designations = designationsAQualifier([nomPropre.texte, contenu.texte]);
    // TF-3430 (24/12/2026) : le nom d'un dépôt privé du poste, cité par le lot et inconnu des tables — nommé, jamais refusé.
    const depots = depotsAQualifier([nomPropre.texte, contenu.texte], { racine: racineParc, liste: (depotsDuParcACiter ??= candidatsDepots(racineParc)) });

    if (existsSync(cible)) {
      // TF-3180 (08/12/2026) — LA REMISE EN DOUBLE D'UN LOT DÉJÀ ACCUEILLI. Le soir du 08/12, un produit a remis au sas
      // ses 7 lots des 06 et 07/12, déjà accueillis sous pseudonyme et ingérés : l'accueil les refusait, le sas restait
      // plein et la boîte d'entrée en FAIL (B9) sans issue. Un fichier dont le contenu pseudonymisé est celui du lot
      // déjà déposé, aux fins de ligne près, n'apporte rien : il quitte le sas, et le dire suffit. Un contenu qui
      // diffère reste refusé, comme avant : un lot déposé ne s'écrase jamais.
      const memeContenu = (() => { try { return readFileSync(cible, "utf8").replace(/\r\n/g, "\n") === contenu.texte.replace(/\r\n/g, "\n"); } catch { return false; } })();
      if (memeContenu) {
        if (!essai) { try { chmodSync(source, 0o666); } catch { /* lecture seule levée si possible */ } rmSync(source); }
        faits.push({ de: nom, vers: nomPropre.texte, nom_reecrit: nomPropre.texte !== nom, contenu_reecrit: contenu.texte !== brut,
          ecrit: false, deja_accueilli: true, retire_du_sas: !essai, adresses_ip_a_qualifier: [], noms_de_personnes_a_qualifier: [], designations_a_qualifier: [], depots_a_qualifier: [] });
        continue;
      }
      refuses.push({ fichier: nom, motif: "un lot du même nom existe déjà dans la boîte suivie — "
        + "un lot déposé ne s'écrase jamais, le suivant est un fichier daté distinct" });
      continue;
    }
    if (essai) {
      faits.push({ de: nom, vers: nomPropre.texte, nom_reecrit: nomPropre.texte !== nom,
        contenu_reecrit: contenu.texte !== brut, ecrit: false, adresses_ip_a_qualifier: adresses, noms_de_personnes_a_qualifier: personnes, designations_a_qualifier: designations,
        depots_a_qualifier: depots,
        // TF-1289 : en essai, rien n'est inscrit — ce drapeau dit seulement qu'un geste réel le ferait.
        produit_neuf_a_inscrire: Boolean(prefixeProduit && possiblementInconnuDesTables(prefixeProduit)) });
      continue;
    }
    mkdirSync(boite, { recursive: true });
    writeFileSync(cible, contenu.texte, "utf8");
    rmSync(source);
    faits.push({ de: nom, vers: nomPropre.texte, nom_reecrit: nomPropre.texte !== nom,
      contenu_reecrit: contenu.texte !== brut, ecrit: true, adresses_ip_a_qualifier: adresses, noms_de_personnes_a_qualifier: personnes, designations_a_qualifier: designations,
      depots_a_qualifier: depots, produit_neuf_inscrit: produitInscrit });
  }
  // TF-2559 : le juge de forme, une fois tous les lots (et leurs sidecars) déposés, sur le fichier tel qu'il est déposé — en essai, sur celui de l'arrivée.
  for (const f of faits) if (estUnLot(f.vers)) f.juge_de_forme = jugerFormeDuLot(f.ecrit || f.deja_accueilli ? join(boite, f.vers) : join(arrivee, f.de));
  // TF-3429 (24/12/2026) : un produit neuf inscrit ci-dessus étend la table du canal — elle s'enregistre et s'envoie ici,
  // sans geste de plus. Un essai ne publie rien ; un accueil sans lot ne touche pas le canal.
  const canal = !essai && entrants.length ? publierTables({ motif: "l'accueil d'un lot" }) : undefined;
  return { arrivee, boite, en_attente: entrants.length, faits, refuses, ...(canal ? { canal } : {}) };
}

// ---- self-test : les DEUX sens, sur une arborescence jetable --------------------------------
async function selfTest() {
  const { mkdtempSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const casse = [];
  const T = mkdtempSync(join(tmpdir(), "accueil-"));
  const arr = join(T, "_arrivee"), bo = join(T, "boite");
  mkdirSync(arr, { recursive: true }); mkdirSync(bo, { recursive: true });
  // Un parc VIDE, désigné aux premiers cas (24/12/2026) : depuis TF-3430 tout accueil lit les dépôts de sa racine de parc, et
  // ce banc ne lit jamais ceux du poste par voisinage. Le parc jetable peuplé (`parc`) naît au cas 7.
  const parcVide = join(T, "parc-vide");
  mkdirSync(parcVide, { recursive: true });

  // Tables jetables : ce banc n'étend JAMAIS le référentiel réel (TF-0957).
  writeFileSync(join(T, "_noms.json"), JSON.stringify({
    noms: ["Zorglub"], identifiants: [], sigles: [], pseudonymes: { Zorglub: "Client-A" },
  }), "utf8");
  // « Client-A_Truc » : une clé de produit inscrite sous une forme où le nom du client est DÉJÀ remplacé (TF-3215).
  writeFileSync(join(T, "_prod.json"), JSON.stringify({ produits: { "CalculatriceZorglubZAP": "Produit-01", "Client-A_Truc": "Produit-02" } }), "utf8");
  process.env.FORGE_NOMS_INTERDITS = join(T, "_noms.json");
  process.env.FORGE_PRODUITS_PSEUDO = join(T, "_prod.json");

  // 1) ROUGE → VERT : un lot porteur dans son NOM et son CONTENU ressort propre des deux côtés.
  writeFileSync(join(arr, "CalculatriceZorglubZAP - RETOURS - 20260908a.md"), "lot de CalculatriceZorglubZAP\n", "utf8");
  const r = accueillir({ arrivee: arr, boite: bo, racineParc: parcVide });
  const depose = readdirSync(bo);
  if (depose.length !== 1) casse.push(`le lot n'est pas déposé dans la boîte : ${JSON.stringify(depose)}`);
  else {
    if (/Zorglub/i.test(depose[0])) casse.push("le NOM déposé porte encore le nom réel : " + depose[0]);
    const corps = readFileSync(join(bo, depose[0]), "utf8");
    if (/Zorglub/i.test(corps)) casse.push("le CONTENU déposé porte encore le nom réel : " + corps.trim());
  }
  if (readdirSync(arr).length !== 0) casse.push("le lot reste dans l'arrivée après accueil — il serait accueilli deux fois");

  // 1 bis) TF-3180 — LA REMISE EN DOUBLE. Le même lot, remis une seconde fois sous son nom réel et en lecture seule,
  // quitte le sas sans écraser le lot déposé ; une remise du même nom au contenu DIFFÉRENT reste refusée et reste au sas.
  {
    const { chmodSync: ch } = await import("node:fs");
    const reNom = join(arr, "CalculatriceZorglubZAP - RETOURS - 20260908a.md");
    writeFileSync(reNom, "lot de CalculatriceZorglubZAP\r\n", "utf8");
    try { ch(reNom, 0o444); } catch { /* poste sans droits de fichier */ }
    const rd = accueillir({ arrivee: arr, boite: bo, racineParc: parcVide });
    if (rd.refuses.length || !rd.faits.some((f) => f.deja_accueilli && f.retire_du_sas))
      casse.push(`TF-3180 : une remise identique d'un lot déjà accueilli n'est pas retirée du sas : ${JSON.stringify({ faits: rd.faits, refuses: rd.refuses })}`);
    if (readdirSync(arr).length !== 0) casse.push("TF-3180 : la remise identique reste dans l'arrivée");
    if (readdirSync(bo).length !== 1) casse.push(`TF-3180 : la boîte a changé de contenu : ${JSON.stringify(readdirSync(bo))}`);
    writeFileSync(reNom, "lot de CalculatriceZorglubZAP, autre contenu\n", "utf8");
    const rx = accueillir({ arrivee: arr, boite: bo, racineParc: parcVide });
    if (rx.refuses.length !== 1 || !/existe déjà/.test(rx.refuses[0]?.motif || ""))
      casse.push(`TF-3180 : une remise du même nom au contenu différent n'est plus refusée : ${JSON.stringify(rx)}`);
    if (readdirSync(arr).length !== 1) casse.push("TF-3180 : la remise au contenu différent a quitté l'arrivée — elle serait perdue");
    rmSync(reNom);
  }

  // 1 ter) TF-3215 — UNE PASSE NE SUFFIT PAS QUAND LA CLÉ DU PRODUIT PORTE UN PSEUDONYME DE CLIENT. Le 14/12/2026, un lot
  // « <client>_<produit> - RETOURS - … » est sorti du sas sous « Client-A_<produit> » : la première passe remplace le client,
  // et la clé de la table, « Client-A_<produit> », n'est trouvée qu'à la passe suivante. Le juge de forme LOT-SAS l'a vu à
  // l'ingestion. Le nom et le contenu se pseudonymisent donc jusqu'à ce qu'une passe ne change plus rien.
  {
    writeFileSync(join(arr, "Zorglub_Truc - RETOURS - 20261214a.md"), "lot de Zorglub_Truc\n", "utf8");
    const rt = accueillir({ arrivee: arr, boite: bo, racineParc: parcVide });
    const ft = rt.faits.find((x) => x.de.startsWith("Zorglub_Truc"));
    if (!ft) casse.push(`TF-3215 : le lot n'est pas accueilli : ${JSON.stringify(rt.refuses)}`);
    else {
      if (ft.vers !== "Produit-02 - RETOURS - 20261214a.md") casse.push("TF-3215 : le NOM sort à moitié pseudonymisé : " + ft.vers);
      const corps = existsSync(join(bo, ft.vers)) ? readFileSync(join(bo, ft.vers), "utf8") : "";
      if (corps.trim() !== "lot de Produit-02") casse.push("TF-3215 : le CONTENU sort à moitié pseudonymisé : " + corps.trim());
      rmSync(join(bo, ft.vers), { force: true });
    }
  }

  // 2) SECOND SENS : un lot PROPRE traverse sans être réécrit, et son nom ne bouge pas.
  writeFileSync(join(arr, "Produit-09 - RETOURS - 20260908b.md"), "rien a voir ici\n", "utf8");
  const r2 = accueillir({ arrivee: arr, boite: bo, racineParc: parcVide });
  const f2 = r2.faits.find((x) => x.de.startsWith("Produit-09"));
  if (!f2) casse.push("un lot propre n'est pas accueilli");
  else if (f2.nom_reecrit || f2.contenu_reecrit) casse.push("un lot PROPRE est réécrit pour rien");

  // 3) UN LOT DÉPOSÉ NE S'ÉCRASE JAMAIS : le même nom une seconde fois est refusé, pas écrasé.
  writeFileSync(join(arr, "Produit-09 - RETOURS - 20260908b.md"), "contenu DIFFERENT\n", "utf8");
  const r3 = accueillir({ arrivee: arr, boite: bo, racineParc: parcVide });
  if (!r3.refuses.length) casse.push("un lot du même nom écrase celui qui est déjà déposé");
  else if (readFileSync(join(bo, "Produit-09 - RETOURS - 20260908b.md"), "utf8").includes("DIFFERENT"))
    casse.push("le lot déjà déposé a été écrasé malgré le refus");

  // 4) ESSAI : rien n'est écrit, et l'arrivée n'est pas vidée.
  const avant = readdirSync(arr).length;
  const r4 = accueillir({ arrivee: arr, boite: bo, essai: true, racineParc: parcVide });
  if (readdirSync(arr).length !== avant) casse.push("le mode essai a vidé l'arrivée");
  if (r4.faits.some((x) => x.ecrit)) casse.push("le mode essai déclare avoir écrit");

  // 7) et 8) TF-1289 (02/10/2026) — LE PREMIER LOT D'UN PRODUIT NEUF, DANS LES DEUX SENS. Un parc
  // jetable d'un seul dépôt cloné, avec un fichier suivi qui cite un nom par avance.
  const parc = join(T, "parc");
  const depotA = join(parc, "digit-ai-exemple");
  mkdirSync(depotA, { recursive: true });
  const gitParc = (...a) => spawnSync("git", ["-C", depotA, "-c", "user.email=t@t", "-c", "user.name=t", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8" });
  gitParc("init", "-q", "-b", "main");
  writeFileSync(join(depotA, "note.md"), "une étude qui cite ProduitDejaCiteAilleurs en passant\n", "utf8");
  gitParc("add", "-A"); gitParc("commit", "-q", "-m", "init");

  // 7) INCONNU des tables ET déjà cité ailleurs dans le parc : REFUSÉ, nommé, rien déplacé.
  writeFileSync(join(arr, "ProduitDejaCiteAilleurs - RETOURS - 20260922a.md"), "lot\n", "utf8");
  const r7 = accueillir({ arrivee: arr, boite: bo, racineParc: parc });
  const ref7 = r7.refuses.find((x) => x.fichier.startsWith("ProduitDejaCiteAilleurs"));
  if (!ref7) casse.push("un nom inconnu mais déjà cité ailleurs dans le parc n'est pas refusé — c'est exactement le trou du 22/09 (TF-1289)");
  else if (!/digit-ai-exemple/.test(ref7.motif) || !/note\.md/.test(ref7.motif)) casse.push("le refus ne nomme pas le dépôt et le fichier porteurs : " + ref7.motif);
  if (!readdirSync(arr).some((n) => n.startsWith("ProduitDejaCiteAilleurs"))) casse.push("le lot refusé a disparu de l'arrivée — il doit y rester pour l'arbitrage humain");
  if (readdirSync(bo).some((n) => n.startsWith("ProduitDejaCiteAilleurs"))) casse.push("le lot refusé a quand même été déposé dans la boîte suivie, nom réel compris");

  // 8) INCONNU des tables ET absent de tout le parc : INSCRIT, puis accueilli PSEUDONYMISÉ.
  writeFileSync(join(arr, "ProduitNeufIntrouvable - RETOURS - 20260922b.md"), "lot de ProduitNeufIntrouvable\n", "utf8");
  const r8 = accueillir({ arrivee: arr, boite: bo, racineParc: parc });
  const fait8 = r8.faits.find((x) => x.de.startsWith("ProduitNeufIntrouvable"));
  if (!fait8) casse.push("un nom inconnu et absent du parc n'est pas accueilli — le sas refuse le seul lot qu'il devrait inscrire");
  else {
    if (!fait8.produit_neuf_inscrit) casse.push("l'inscription du produit neuf n'est pas déclarée au compte rendu");
    if (/ProduitNeufIntrouvable/i.test(fait8.vers)) casse.push("le nom déposé porte encore le nom réel : " + fait8.vers);
    if (!/^Produit-\d+/.test(fait8.vers)) casse.push("le nom déposé n'est pas devenu un pseudonyme : " + fait8.vers);
  }

  // 10) TF-1721 (15/10/2026) — LE DÉPÔT DU PRODUIT LUI-MÊME NE COMPTE PAS COMME CITATION. Le
  // 15/10, 22 fichiers de 2 produits neufs ont été refusés parce que leur README, leur .env.example
  // et leur ledger citaient leur propre nom. Rouge sur l'ancien code : le lot est refusé. Second
  // sens : le même produit, cité AUSSI par un dépôt voisin, reste refusé, et le motif nomme le
  // voisin, jamais son propre dépôt.
  const depotPropre = join(parc, "ProduitAvecSonDepot");
  mkdirSync(depotPropre, { recursive: true });
  const gitPropre = (...a) => spawnSync("git", ["-C", depotPropre, "-c", "user.email=t@t", "-c", "user.name=t", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8" });
  gitPropre("init", "-q", "-b", "main");
  writeFileSync(join(depotPropre, "README.md"), "# produitavecsondepot\nCe dépôt porte ProduitAvecSonDepot et ProduitCiteChezLeVoisin.\n", "utf8");
  gitPropre("add", "-A"); gitPropre("commit", "-q", "-m", "init");
  writeFileSync(join(arr, "ProduitAvecSonDepot - RETOURS - 20261015a.md"), "lot de ProduitAvecSonDepot\n", "utf8");
  const r10 = accueillir({ arrivee: arr, boite: bo, racineParc: parc });
  const fait10 = r10.faits.find((x) => x.de.startsWith("ProduitAvecSonDepot"));
  const ref10 = r10.refuses.find((x) => x.fichier.startsWith("ProduitAvecSonDepot"));
  if (!fait10) casse.push("TF-1721 : le premier lot d'un produit neuf est refusé parce que SON PROPRE dépôt cite son nom : " + (ref10 ? ref10.motif : "(ni accueilli ni refusé)"));
  else if (!fait10.produit_neuf_inscrit || /ProduitAvecSonDepot/i.test(fait10.vers)) casse.push("TF-1721 : le produit neuf n'est pas inscrit puis pseudonymisé : " + fait10.vers);
  // Second sens : ProduitCiteChezLeVoisin a son propre dépôt ET une citation dans digit-ai-exemple.
  const depotVoisinCite = join(parc, "produitcitechezlevoisin");
  mkdirSync(depotVoisinCite, { recursive: true });
  spawnSync("git", ["-C", depotVoisinCite, "init", "-q", "-b", "main"], { encoding: "utf8" });
  writeFileSync(join(depotVoisinCite, "README.md"), "ProduitCiteChezLeVoisin\n", "utf8");
  spawnSync("git", ["-C", depotVoisinCite, "-c", "user.email=t@t", "-c", "user.name=t", "-c", "commit.gpgsign=false", "add", "-A"], { encoding: "utf8" });
  spawnSync("git", ["-C", depotVoisinCite, "-c", "user.email=t@t", "-c", "user.name=t", "-c", "commit.gpgsign=false", "commit", "-q", "-m", "init"], { encoding: "utf8" });
  writeFileSync(join(arr, "ProduitCiteChezLeVoisin - RETOURS - 20261015a.md"), "lot\n", "utf8");
  const r10b = accueillir({ arrivee: arr, boite: bo, racineParc: parc });
  const ref10b = r10b.refuses.find((x) => x.fichier.startsWith("ProduitCiteChezLeVoisin"));
  if (!ref10b) casse.push("TF-1721 : un nom cité par un dépôt VOISIN n'est plus refusé — l'exemption a avalé le contrôle");
  else if (!/ProduitAvecSonDepot : (HEAD:)?README\.md/.test(ref10b.motif) || /produitcitechezlevoisin :/.test(ref10b.motif))
    casse.push("TF-1721 : le refus ne nomme pas le seul dépôt voisin porteur : " + ref10b.motif);

  // 9) TF-1540 (12/10/2026) — LA FORME PAR LAQUELLE UN LOT DÉSIGNE SON PROJET ET QU'AUCUNE TABLE NE
  // CONNAÎT est relevée à l'accueil, dans les deux sens. Rouge : une forme inconnue (inventée) qui
  // « tient une séquence » ressort à `designations_a_qualifier`, et le lot est quand même accueilli
  // (avertissement, jamais un refus). Vert : un pseudonyme qui tient une séquence ne déclenche rien.
  writeFileSync(join(arr, "Produit-12 - RETOURS - 20261012a.md"), "**Numérotation** : ZQX7 tient une séquence RT-nn.\n", "utf8");
  writeFileSync(join(arr, "Produit-13 - RETOURS - 20261012a.md"), "**Numérotation** : Produit-13 tient une séquence RT-nn.\n", "utf8");
  // Le parc jetable est DÉSIGNÉ dans cet appel et les deux suivants (24/12/2026) : 2 lots refusés plus haut restent à l'arrivée,
  // et sans désignation chacun de ces appels cherchait leur nom dans tous les dépôts réels du poste (5 min 30 mesurées).
  const r9 = accueillir({ arrivee: arr, boite: bo, racineParc: parc });
  const f9a = r9.faits.find((x) => x.de.startsWith("Produit-12")), f9b = r9.faits.find((x) => x.de.startsWith("Produit-13"));
  if (!f9a || !f9b) casse.push("TF-1540 : un lot porteur d'une désignation n'est pas accueilli — le relevé ne doit jamais refuser");
  else {
    if (JSON.stringify(f9a.designations_a_qualifier) !== '["ZQX7"]') casse.push("TF-1540 : la désignation inconnue n'est pas relevée : " + JSON.stringify(f9a.designations_a_qualifier));
    if ((f9b.designations_a_qualifier || []).length) casse.push("TF-1540 : un pseudonyme qui tient une séquence est relevé à tort");
  }

  // 11) TF-2559 (14/11/2026) — LE JUGE DE FORME SE JOUE À L'ARRIVÉE, dans les deux sens. Rouge sur l'ancien accueil : un lot
  // sans les sections R-45 et R-46 (le cas des deux produits du 14/11, 4 sections absentes chacun) était déposé sans un mot
  // et ne rendait FAIL qu'à l'ingestion. Vert : un lot qui les porte rend PASS et ne dit rien ; un sidecar et une pièce jointe
  // ne sont pas des lots et ne sont pas jugés ; en essai, le lot de l'arrivée est jugé sans rien écrire.
  const SECTIONS_OK = "## Remarques restées au produit\n\nAucune remarque n'est restée au produit.\n\n## Retours sur les documents produits\n\nAucun document produit depuis un gabarit sur ce lot.\n";
  writeFileSync(join(arr, "Produit-14 - RETOURS - 20260824a.md"), "# lot\n\nrien\n", "utf8");
  writeFileSync(join(arr, "Produit-15 - RETOURS - 20260824a.md"), `# lot\n\n${SECTIONS_OK}`, "utf8");
  writeFileSync(join(arr, "Produit-15 - RETOURS - 20260824a - PJ - note.md"), "# pièce jointe\n", "utf8");
  writeFileSync(join(arr, "Produit-15 - RETOURS - 20260824a.tf.jsonl"), "{}\n", "utf8");
  const r11 = accueillir({ arrivee: arr, boite: bo, racineParc: parc });
  const f11a = r11.faits.find((x) => x.de.startsWith("Produit-14")), f11b = r11.faits.find((x) => x.de === "Produit-15 - RETOURS - 20260824a.md");
  if (!f11a || !f11a.juge_de_forme || f11a.juge_de_forme.verdict !== "FAIL") casse.push("TF-2559 : un lot sans sections R-45 et R-46 n'est pas jugé FAIL à l'accueil : " + JSON.stringify(f11a && f11a.juge_de_forme));
  else {
    const regles11 = f11a.juge_de_forme.constats_fail.map((c) => c.regle);
    if (!regles11.includes("R-45") || !regles11.includes("R-46")) casse.push("TF-2559 : le FAIL ne nomme pas R-45 et R-46 : " + regles11.join(","));
    const m11 = messageFormeDuLot(f11a.vers, f11a.juge_de_forme);
    if (!m11 || !/REFUSÉ à l'ingestion/.test(m11) || !/R-45/.test(m11) || !m11.includes(f11a.vers)) casse.push("TF-2559 : le message à l'écran ne nomme pas le lot, ses règles et le refus à venir : " + m11);
    if (!existsSync(join(bo, f11a.vers))) casse.push("TF-2559 : le lot FAIL n'est pas accueilli — c'est un avertissement, jamais un refus");
  }
  if (!f11b || !f11b.juge_de_forme || f11b.juge_de_forme.verdict !== "PASS") casse.push("TF-2559 : un lot conforme ne rend pas PASS à l'accueil : " + JSON.stringify(f11b && f11b.juge_de_forme));
  else if (messageFormeDuLot(f11b.vers, f11b.juge_de_forme) !== null) casse.push("TF-2559 : un lot conforme est signalé à l'écran");
  if (r11.faits.filter((x) => / - PJ - |\.tf\.jsonl$/.test(x.de)).some((x) => x.juge_de_forme)) casse.push("TF-2559 : un sidecar ou une pièce jointe est jugé comme un lot");
  writeFileSync(join(arr, "Produit-16 - RETOURS - 20260824a.md"), "# lot\n\nrien\n", "utf8");
  const r11e = accueillir({ arrivee: arr, boite: bo, essai: true, racineParc: parc });
  const f11e = r11e.faits.find((x) => x.de.startsWith("Produit-16"));
  if (!f11e || f11e.ecrit || !f11e.juge_de_forme || f11e.juge_de_forme.verdict !== "FAIL") casse.push("TF-2559 : en essai, le lot de l'arrivée n'est pas jugé sans rien écrire : " + JSON.stringify(f11e));
  if (existsSync(join(bo, "Produit-16 - RETOURS - 20260824a.md"))) casse.push("TF-2559 : l'essai a déposé le lot");
  rmSync(join(arr, "Produit-16 - RETOURS - 20260824a.md"));

  // 12) TF-3429 (24/12/2026) — UN PRODUIT NEUF INSCRIT PAR L'ACCUEIL PART AU CANAL, double sens. Le fait : 14 entrées de la
  // table des produits, inscrites sur un poste depuis le 26/11, n'étaient ni enregistrées ni envoyées le 24/12. Un canal
  // jetable (dépôt git et distant nu), désigné par FORGE_CONFIDENTIEL. Rouge sur l'ancien accueil : la table étendue reste
  // modifiée et le distant ne la voit pas. Verts : un lot d'un produit connu n'enregistre rien, un essai ne publie rien.
  {
    const parcC = join(T, "parc-canal");
    const canal = join(parcC, "_confidentiel"), nu = join(parcC, "distant.git"), arrC = join(parcC, "_arrivee"), boC = join(parcC, "boite");
    for (const d of [join(canal, "tables"), arrC, boC]) mkdirSync(d, { recursive: true });
    writeFileSync(join(canal, "tables", "noms-interdits.json"), JSON.stringify({ noms: ["Zorglub"], identifiants: [], sigles: [], pseudonymes: { Zorglub: "Client-A" } }, null, 1), "utf8");
    writeFileSync(join(canal, "tables", "produits-pseudonymes.json"), JSON.stringify({ produits: { "CalculatriceZorglubZAP": "Produit-01" } }, null, 1), "utf8");
    const g = (...a) => spawnSync("git", ["-C", canal, ...a], { encoding: "utf8" });
    g("init", "-q", "-b", "main");
    for (const [k, v] of [["user.email", "banc@exemple.invalid"], ["user.name", "banc"], ["commit.gpgsign", "false"], ["core.autocrlf", "false"]]) g("config", k, v);
    g("add", "-A"); g("commit", "-q", "-m", "tables de départ");
    spawnSync("git", ["init", "-q", "--bare", "-b", "main", nu], { encoding: "utf8" });
    g("remote", "add", "origin", nu);
    if (g("push", "-q", "-u", "origin", "main").status !== 0) casse.push("TF-3429 : le canal jetable du cas n'a pas pu être monté");
    const enregistrements = () => Number(g("rev-list", "--count", "HEAD").stdout.trim());
    const distant = () => spawnSync("git", ["--git-dir", nu, "rev-parse", "refs/heads/main"], { encoding: "utf8" }).stdout.trim();
    const avantEnv = { n: process.env.FORGE_NOMS_INTERDITS, p: process.env.FORGE_PRODUITS_PSEUDO, c: process.env.FORGE_CONFIDENTIEL };
    delete process.env.FORGE_NOMS_INTERDITS; delete process.env.FORGE_PRODUITS_PSEUDO;
    process.env.FORGE_CONFIDENTIEL = canal;
    try {
      writeFileSync(join(arrC, "ProduitNeufDuCanal - RETOURS - 20261224a.md"), "lot de ProduitNeufDuCanal\n", "utf8");
      const rc = accueillir({ arrivee: arrC, boite: boC, racineParc: parc });
      if (!rc.faits.some((f) => f.produit_neuf_inscrit)) casse.push("TF-3429 : le produit neuf du cas n'est pas inscrit — le cas ne prouve rien : " + JSON.stringify(rc.refuses));
      if (!rc.canal || rc.canal.etat !== "envoye" || rc.canal.entrees !== 1) casse.push("TF-3429 : l'accueil qui inscrit un produit neuf ne rend pas la table envoyée au canal : " + JSON.stringify(rc.canal));
      if (g("status", "--porcelain", "--", "tables/produits-pseudonymes.json").stdout.trim()) casse.push("TF-3429 : la table étendue par l'accueil reste modifiée, non enregistrée");
      if (enregistrements() !== 2 || distant() !== g("rev-parse", "HEAD").stdout.trim()) casse.push("TF-3429 : la table étendue par l'accueil n'est pas envoyée au distant du canal");
      writeFileSync(join(arrC, "ProduitNeufDuCanal - RETOURS - 20261224b.md"), "second lot de ProduitNeufDuCanal\n", "utf8");
      const rc2 = accueillir({ arrivee: arrC, boite: boC, racineParc: parc });
      if (!rc2.canal || rc2.canal.etat !== "a_jour" || enregistrements() !== 2) casse.push("TF-3429 : le lot d'un produit déjà inscrit enregistre quand même le canal : " + JSON.stringify(rc2.canal));
      writeFileSync(join(arrC, "AutreProduitNeufDuCanal - RETOURS - 20261224a.md"), "lot\n", "utf8");
      const rc3 = accueillir({ arrivee: arrC, boite: boC, racineParc: parc, essai: true });
      if (rc3.canal !== undefined || enregistrements() !== 2) casse.push("TF-3429 : un essai d'accueil publie le canal : " + JSON.stringify(rc3.canal));
    } finally {
      for (const [k, v] of [["FORGE_NOMS_INTERDITS", avantEnv.n], ["FORGE_PRODUITS_PSEUDO", avantEnv.p], ["FORGE_CONFIDENTIEL", avantEnv.c]]) {
        if (v === undefined) delete process.env[k]; else process.env[k] = v;
      }
    }
  }

  // 13) TF-3430 (24/12/2026) — UN NOM DE DÉPÔT PRIVÉ DU POSTE, CITÉ PAR UN LOT, EST RELEVÉ À L'ACCUEIL, double sens. Le fait :
  // le 23/12, le nom d'un dépôt privé du porteur, cité par un lot et inconnu des tables, est entré dans 7 fichiers suivis du
  // pilot. Rouge sur l'ancien accueil : rien n'est relevé. Vert : une forge déclarée n'est pas relevée ; le lot est accueilli
  // dans les 2 cas (avertissement, jamais refus) ; en essai, le relevé se fait sans rien écrire. Le dépôt du cas n'a pas de
  // dépôt distant : aucune visibilité n'est mesurée, donc aucun appel au réseau.
  {
    mkdirSync(join(parc, "outil-prive-du-banc", ".git"), { recursive: true });
    writeFileSync(join(parc, "outil-prive-du-banc", ".git", "config"), "[core]\n\tbare = false\n", "utf8");
    writeFileSync(join(arr, "Produit-17 - RETOURS - 20261224a.md"), "Le script vit dans C:\\dev\\outil-prive-du-banc\\src.\n", "utf8");
    writeFileSync(join(arr, "Produit-18 - RETOURS - 20261224a.md"), "Rien que digit-ai-forge-design ici.\n", "utf8");
    const r13 = accueillir({ arrivee: arr, boite: bo, racineParc: parc });
    const f13a = r13.faits.find((x) => x.de.startsWith("Produit-17")), f13b = r13.faits.find((x) => x.de.startsWith("Produit-18"));
    if (!f13a || !f13b) casse.push("TF-3430 : un lot du cas n'est pas accueilli — le relevé ne doit jamais refuser : " + JSON.stringify(r13.refuses.map((x) => x.fichier)));
    else {
      if (JSON.stringify(f13a.depots_a_qualifier) !== '[{"forme":"outil-prive-du-banc","visibilite":"sans_distant"}]')
        casse.push("TF-3430 : le nom d'un dépôt privé du poste, cité par un lot, n'est pas relevé : " + JSON.stringify(f13a.depots_a_qualifier));
      if (!f13a.ecrit || !existsSync(join(bo, f13a.vers))) casse.push("TF-3430 : le lot qui cite un dépôt privé n'est pas accueilli — c'est un avertissement, jamais un refus");
      const m13 = messageDepots(f13a.depots_a_qualifier || [], f13a.vers);
      if (!m13 || !m13.includes(f13a.vers) || !/outil-prive-du-banc/.test(m13)) casse.push("TF-3430 : le message à l'écran ne nomme pas le lot et le dépôt : " + m13);
      if ((f13b.depots_a_qualifier || []).length) casse.push("TF-3430 : une forge déclarée est relevée comme un dépôt privé : " + JSON.stringify(f13b.depots_a_qualifier));
    }
    writeFileSync(join(arr, "Produit-19 - RETOURS - 20261224a.md"), "voir Outil-Prive-Du-Banc\n", "utf8");
    const f13e = accueillir({ arrivee: arr, boite: bo, racineParc: parc, essai: true }).faits.find((x) => x.de.startsWith("Produit-19"));
    if (!f13e || f13e.ecrit || (f13e.depots_a_qualifier || []).length !== 1) casse.push("TF-3430 : en essai, le dépôt cité sous une autre casse n'est pas relevé sans rien écrire : " + JSON.stringify(f13e));
    rmSync(join(arr, "Produit-19 - RETOURS - 20261224a.md"));
  }

  // 5) et 6) L'ANALYSE DES ARGUMENTS, DANS SES DEUX SENS (17/09/2026). Le défaut s'est produit
  // DANS LA COUCHE CLI, pas dans `accueillir()` : le banc doit donc lancer le module comme un
  // outil. Les deux cas ne diffèrent que par l'argument — `--zzz` refuse, `--aide` explique — et
  // aucun des deux n'a le droit d'écrire quoi que ce soit. La preuve que rien n'a été accueilli est
  // l'ABSENCE du rapport JSON de l'accueil, que le cas nominal imprime toujours.
  const moi = fileURLToPath(import.meta.url);
  const jouer = (...a) => spawnSync(process.execPath, [moi, ...a], { encoding: "utf8" });
  const rInconnu = jouer("--zzz");
  if (rInconnu.status !== 2) casse.push(`une option INCONNUE ne fait pas refuser (exit ${rInconnu.status}) — le 16/09 et le 17/09, elle a lancé l'accueil RÉEL`);
  if (/"en_attente"/.test(rInconnu.stdout || "")) casse.push("une option inconnue a déclenché l'accueil réel : le rapport d'accueil est imprimé");
  if (!/Usage/.test((rInconnu.stderr || "") + (rInconnu.stdout || ""))) casse.push("le refus ne dit pas l'usage — il faut rouvrir le fichier pour savoir quoi taper");
  for (const drapeau of ["--aide", "--help"]) {
    const rAide = jouer(drapeau);
    if (rAide.status !== 0) casse.push(`${drapeau} ne rend pas la main proprement (exit ${rAide.status})`);
    if (!/Usage/.test(rAide.stdout || "")) casse.push(`${drapeau} n'affiche pas l'usage`);
    if (/"en_attente"/.test(rAide.stdout || "")) casse.push(`${drapeau} a déclenché l'accueil RÉEL — c'est le défaut mesuré les 16 et 17/09`);
  }

  rmSync(T, { recursive: true, force: true });
  for (const m of casse) console.log("  [FAIL] " + m);
  console.log(`\nSelf-test accueillir-lot (TF-0981, TF-1289, TF-1540, TF-1721, TF-2559, TF-3215, TF-3429, TF-3430) : ${14 - casse.length}/14 cas, ${casse.length} FAIL`
    + (casse.length ? "" : " — cas rouges : un lot du même nom REFUSÉ sans écraser le déposé, un nom inconnu déjà cité dans le parc REFUSÉ et gardé au sas, un nom cité par un dépôt voisin REFUSÉ même quand le produit a son propre dépôt, une option inconnue REFUSÉE sans lancer l'accueil réel"));
  return casse.length ? 1 : 0;
}

/**
 * L'usage, à un seul endroit : il sert l'écran d'aide ET le message de refus. Deux textes
 * séparés divergent, et c'est le texte de refus qu'on lit quand on s'est trompé.
 */
export const USAGE = [
  "Usage : node todo\\accueillir-lot.mjs [--essai | --self-test | --aide]",
  "",
  "  Pseudonymise le NOM et le CONTENU de chaque lot déposé dans input\\00-retours\\_arrivee\\",
  "  (ignoré par git), puis le redépose dans input\\00-retours\\ (suivi). Il n'INGÈRE pas :",
  "  `node todo\\ingerer-lot.mjs <lot>` reste le geste suivant.",
  "  Joue aussi le juge de forme des lots (R-45, R-46…) et nomme un FAIL à l'écran, sans refuser le lot (TF-2559).",
  "",
  "  --essai        relève ce qui serait fait : n'écrit rien, ne vide pas l'arrivée",
  "  --self-test    joue le banc du module",
  "  --aide, --help affiche cet écran",
].join("\n");

if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase().replaceAll("\\", "/")
    === process.argv[1].toLowerCase().replaceAll("\\", "/")) {
  // ---- UNE OPTION INCONNUE NE LANCE PAS L'ACCUEIL RÉEL (17/09/2026) -------------------------
  //
  // LE FAIT, DEUX FOIS. Le 16/09 avec `--aide`, le 17/09 avec `--help` : l'argument n'étant reconnu
  // par aucun `includes`, il tombait dans le cas nominal et le module ACCUEILLAIT pour de bon —
  // pseudonymisant et déplaçant les lots du sas vers le répertoire suivi. Qui demande l'aide d'un
  // outil ne connaît pas encore son effet : c'est précisément le moment où il ne faut rien écrire.
  //
  // La reconnaissance par `includes` est muette par construction : elle répond à la question « cet
  // argument-là est-il présent ? » et jamais « ai-je compris tout ce qu'on m'a donné ? ». Le
  // vocabulaire est donc FERMÉ, et tout ce qui n'y est pas — option comme argument nu — fait
  // REFUSER avant la moindre écriture, en rendant l'usage plutôt qu'un code sec.
  const CONNUS = new Set(["--self-test", "--essai", "--aide", "--help"]);
  const args = process.argv.slice(2);
  if (args.includes("--aide") || args.includes("--help")) { console.log(USAGE); process.exit(0); }
  const inconnus = args.filter((a) => !CONNUS.has(a));
  if (inconnus.length) {
    console.error(`[REFUS] argument(s) non reconnu(s) : ${inconnus.join(", ")} — RIEN n'a été accueilli, `
      + `l'arrivée est intacte.\n\n${USAGE}`);
    process.exit(2);
  }
  if (args.includes("--self-test")) process.exit(await selfTest());
  const r = accueillir({ essai: process.argv.includes("--essai") });
  // TF-1134 (a) : les adresses sont NOMMÉES à l'écran, lot par lot — jamais écrites ailleurs.
  for (const f of r.faits) { const m = messageAQualifier(f.adresses_ip_a_qualifier || [], f.vers); if (m) console.error(m); }
  // TF-1357 : les noms de personnes, de même — nommés à l'écran, lot par lot, jamais écrits ailleurs.
  for (const f of r.faits) { const m = messagePersonnes(f.noms_de_personnes_a_qualifier || [], f.vers); if (m) console.error(m); }
  // TF-1540 : la désignation du projet par le lot, de même — nommée à l'écran, jamais écrite ailleurs.
  for (const f of r.faits) { const m = messageDesignations(f.designations_a_qualifier || [], f.vers); if (m) console.error(m); }
  // TF-3430 : le nom d'un dépôt privé du poste cité par le lot, de même — nommé à l'écran, jamais écrit ailleurs.
  for (const f of r.faits) { const m = messageDepots(f.depots_a_qualifier || [], f.vers); if (m) console.error(m); }
  // TF-2559 : le verdict du juge de forme de chaque lot, nommé à l'écran — avertissement, jamais refus.
  for (const f of r.faits) { const m = messageFormeDuLot(f.vers, f.juge_de_forme); if (m) console.error(m); }
  // TF-3429 : la table du canal enregistrée et envoyée, ou l'envoi manqué avec son motif — jamais un refus de l'accueil.
  { const m = messagePublication(r.canal); if (m) console.error(m); }
  const enForme = r.faits.filter((f) => f.juge_de_forme && f.juge_de_forme.verdict === "FAIL").length;
  console.log(JSON.stringify({ ...r, message: r.en_attente
    ? `${r.faits.filter((f) => !f.deja_accueilli).length} lot(s) accueilli(s), ${r.faits.filter((f) => f.deja_accueilli).length} remise(s) en double retirée(s) du sas, ${r.refuses.length} refusé(s)${enForme ? `, ${enForme} au juge de forme FAIL (refusé(s) à l'ingestion tels quels)` : ""}`
    : "rien n'attend dans l'arrivée" }, null, 1));
  process.exit(r.refuses.length ? 1 : 0);
}
