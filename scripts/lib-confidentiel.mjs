// lib-confidentiel.mjs — OÙ VIVENT LES TABLES DE PSEUDONYMISATION, et pourquoi il n'y a qu'un endroit.
//
// Jusqu'au 07/09/2026, les deux tables (clients : `_noms-interdits.json` ; produits :
// `_produits-pseudonymes.json`) étaient deux fichiers libres à la racine du parc, hors de tout
// dépôt. Deux postes travaillant le même jour les ont étendues chacun de leur côté, sans aucun
// lien entre les deux (D-28, synthèse 20260907k) : la mesure disait « même numéro pour les mêmes
// produits », rien ne le garantissait pour le suivant.
//
// Depuis D-28 (a), les tables vivent dans le CANAL CONFIDENTIEL : un dépôt git PRIVÉ
// (`digit-ai-confidentiel`), cloné en `<racine du parc>\_confidentiel\`, tiré par le bootstrap à
// chaque ouverture, poussé à chaque extension. Ce module est le SEUL endroit qui sait où les lire :
//   1. les variables `FORGE_NOMS_INTERDITS` / `FORGE_PRODUITS_PSEUDO` priment (recettes, tables jetables) ;
//   2. sinon `<racine>\_confidentiel\tables\noms-interdits.json` et `…\produits-pseudonymes.json` ;
//   3. sinon, et seulement si le canal n'est pas cloné, les deux anciens fichiers libres — en le
//      DISANT (`origine: "ancien"`), pour qu'un poste en retard sache qu'il doit cloner le canal et
//      fusionner (`scripts\fusionner-tables-confidentielles.mjs`).
// La racine du parc = `FORGE_ROOT`, sinon le parent du pilot.
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";

const PILOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const racineParc = () => process.env.FORGE_ROOT || join(PILOT, "..");
export const dossierCanal = (racine = racineParc()) => process.env.FORGE_CONFIDENTIEL || join(racine, "_confidentiel");

/** Les chemins des deux tables, et d'où ils viennent (`env` | `canal` | `ancien`). */
export function cheminsTables(racine = racineParc()) {
  const canal = dossierCanal(racine);
  const auCanal = { clients: join(canal, "tables", "noms-interdits.json"), produits: join(canal, "tables", "produits-pseudonymes.json") };
  const anciens = { clients: join(racine, "_noms-interdits.json"), produits: join(racine, "_produits-pseudonymes.json") };
  const clients = process.env.FORGE_NOMS_INTERDITS || (existsSync(auCanal.clients) ? auCanal.clients : anciens.clients);
  const produits = process.env.FORGE_PRODUITS_PSEUDO || (existsSync(auCanal.produits) ? auCanal.produits : anciens.produits);
  const origine = process.env.FORGE_NOMS_INTERDITS || process.env.FORGE_PRODUITS_PSEUDO ? "env" : existsSync(auCanal.produits) ? "canal" : "ancien";
  return { clients, produits, canal, origine };
}

// TF-2130 (04/11/2026) — UNE ENTRÉE DE LA TABLE DES PRODUITS PEUT ÊTRE UN OBJET. Un produit dont le
// nom est aussi un mot courant s'inscrit `{ pseudo, formes }` : seules ses graphies déclarées sont
// des mentions, à la casse exacte et en mot entier, comme la porte de publication les juge. Le
// 05/11, l'accueil lisait encore la valeur comme une chaîne et aurait renommé trois lots
// « [object Object] - RETOURS - … ». Tout lecteur de la table passe donc par ces deux fonctions.
/** Le pseudonyme d'une entrée : la valeur elle-même, ou son champ `pseudo` ; sinon `null`. */
export const pseudoDe = (v) => (typeof v === "string" ? v
  : (v && typeof v === "object" && typeof v.pseudo === "string" ? v.pseudo : null));
// TF-3117 (07/12/2026, retour de Produit-82, lot 20261206l) — LES NOMS COMMERCIAUX D'UN PRODUIT. La table des produits
// ne porte que le nom de DÉPÔT (la clé de `produits`) ; le nom sous lequel le produit se vend, lui, n'y figurait pas, et
// il est parti 64 fois dans un dossier de lecture destiné à deux tiers sans qu'aucune garde le voie. Le canal confidentiel
// porte donc un bloc racine NOMMÉ `noms_commerciaux`, à côté de `produits` : `{ "<nom commercial>": "Produit-NN" }`, le
// pseudonyme étant celui du produit (une chaîne, ou une entrée objet `{ pseudo }` comme pour `produits`). Un nom
// commercial se traite comme une clé de `produits` (littéral, variantes de graphie, forme collée, casse) : un seul
// jeu de règles, pas un second. Le REMPLISSAGE du bloc est un geste de la session, au canal ; ce module ne l'écrit jamais.
/** Les noms commerciaux d'une table de produits lue : `[[nom, entrée]]`, `[]` quand le bloc est absent ou malformé. */
export const nomsCommerciauxDe = (table) => {
  const b = table && typeof table === "object" ? table.noms_commerciaux : null;
  if (!b || typeof b !== "object" || Array.isArray(b)) return [];
  return Object.entries(b).filter(([nom]) => typeof nom === "string" && nom.trim());
};
/** Les graphies déclarées d'une entrée objet, ou `null` : la clé nue vaut alors seule. */
export const formesDe = (v) => {
  if (!v || typeof v !== "object" || Array.isArray(v) || !Array.isArray(v.formes)) return null;
  const f = v.formes.filter((x) => typeof x === "string" && x.trim());
  return f.length ? f : null;
};

// ============================================================================================
// TF-3429 (24/12/2026) — L'EXTENSION DE LA TABLE DES PRODUITS S'ENREGISTRE ET S'ENVOIE TOUTE SEULE
// ============================================================================================
//
// LE FAIT : le 24/12/2026, la table des produits du canal portait 14 entrées, 7 rattachements et 7 pseudonymes inscrits
// sur un poste depuis le 26/11, ni enregistrés ni envoyés. Pendant 4 semaines, l'autre poste a pu donner les mêmes
// numéros à d'autres produits : le défaut même que le canal devait supprimer (D-28 (a)). La règle « toute extension se
// commet et se pousse dans la foulée » n'était écrite qu'en prose, et le relevé d'ouverture n'y voyait qu'un
// avertissement parmi d'autres. Loi n° 1 : une affordance est câblée ou n'existe pas.
//
// CE QUE FAIT `publierTables` : si la table des produits du canal diffère de son dernier enregistrement, elle
// l'enregistre, seule (`git commit --only`), sous un message qui compte les entrées sans en citer aucune ; puis, si le
// canal est en avance sur son distant, elle l'envoie. Le hameçon d'envoi du canal joue son contrôle
// (`oracle-confidentiel.mjs`) : une table qu'il refuse reste enregistrée ici et n'est pas envoyée, et c'est DIT.
// Appelée à la fin de l'ingestion (`todo\ingerer-lot.mjs`) et de l'accueil (`todo\accueillir-lot.mjs`), elle emporte
// aussi une extension laissée en attente par un autre écrivain de la table.
//
// CE QU'ELLE NE FAIT PAS : tirer ni fusionner. Un envoi refusé parce que l'autre poste a étendu sa table se résout par
// `node bootstrap.mjs --pull`, à la main s'il y a conflit ; l'appel suivant envoie ce qui attend. Elle ne touche ni la
// table des clients, alimentée à la main, ni aucun autre fichier du canal.
//
// CE QU'ELLE NE PUBLIE JAMAIS : des tables désignées par l'environnement (recettes), un ancien fichier libre, et, depuis
// un banc ou un essai sur registre jetable, un canal qui n'est pas sous le répertoire temporaire du système.

/** Le chemin de la table des produits dans le canal, tel que git le nomme. */
export const TABLE_PRODUITS_DU_CANAL = "tables/produits-pseudonymes.json";

const sousRepertoireTemporaire = (chemin) => {
  const norme = (x) => String(x).replaceAll("\\", "/").toLowerCase();
  return norme(chemin).startsWith(norme(tmpdir()));
};
// TF-3427 (24/12/2026) : le drapeau se nomme par une constante. Écrit en clair dans l'appel qui le cherche, il faisait jouer ce fichier par le harnais comme s'il
// portait sa propre recette (I2 ter de `oracles\self-tests.mjs` lit le code) : lancé ainsi il ne rend rien, et comptait pour une recette verte sans cas rouge.
// Sa recette est `lib-confidentiel.test.mjs`.
const DRAPEAU_DE_BANC = "--self-test";
/** Le processus est-il un banc, ou l'enfant d'un banc ou d'un essai sur registre jetable ? Marqueurs de `todo\anonymiser-entrant.mjs`. */
const contexteJetable = () => /\.test\.mjs$/i.test(process.argv[1] || "") || process.argv.includes(DRAPEAU_DE_BANC)
  || process.env.FORGE_CONTEXTE_BANC === "1" || Boolean(process.env.FORGE_REGISTRE_JETABLE);
/** La garde, pure et éprouvable sans rien écrire : un banc ou un essai ne publie qu'un canal du répertoire temporaire. */
export const publicationInterdite = (canal) => contexteJetable() && !sousRepertoireTemporaire(canal);

const gitCanal = (canal, ...args) => spawnSync("git", ["-C", canal, ...args], { encoding: "utf8", windowsHide: true, timeout: 180000, maxBuffer: 64 * 1024 * 1024 });
/** La ligne qui dit pourquoi git a refusé, sans adresse : celle qui porte le refus, sinon la dernière. */
const motifDe = (r) => {
  const lignes = String((r.stderr || "") + "\n" + (r.stdout || "")).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const parlante = lignes.find((l) => /rejected|refus|error|fatal|denied|introuvable/i.test(l)) || lignes[lignes.length - 1]
    || (r.error ? String(r.error.message) : `git a rendu le code ${r.status}`);
  return parlante.replace(/https?:\/\/\S+/g, "<adresse>").slice(0, 220);
};

/**
 * Enregistre et envoie la table des produits du canal quand elle a changé. Rend `{ etat, … }` :
 * `hors_canal` (tables désignées ou ancien fichier libre), `sans_depot`, `banc`, `a_jour`,
 * `envoye` (`enregistre`, `entrees`, `modifiees`, `sha`), `non_envoye` (`enregistre`, `motif`). Ne lève jamais.
 */
export function publierTables({ motif = "une ingestion", racine = racineParc() } = {}) {
  const { produits, canal, origine } = cheminsTables(racine);
  if (origine !== "canal") return { etat: "hors_canal", origine };
  if (!existsSync(join(canal, ".git"))) return { etat: "sans_depot" };
  if (publicationInterdite(canal)) return { etat: "banc" };
  let enregistre = false, entrees = 0, modifiees = 0;
  const etat = gitCanal(canal, "status", "--porcelain", "--", TABLE_PRODUITS_DU_CANAL);
  if (etat.status !== 0) return { etat: "non_envoye", enregistre, motif: motifDe(etat) };
  if (etat.stdout.trim()) {
    try {
      const apres = JSON.parse(readFileSync(produits, "utf8")).produits || {};
      const lu = gitCanal(canal, "show", `HEAD:${TABLE_PRODUITS_DU_CANAL}`);
      const avant = lu.status === 0 ? JSON.parse(lu.stdout).produits || {} : {};
      for (const [cle, valeur] of Object.entries(apres)) {
        if (!(cle in avant)) entrees += 1;
        else if (JSON.stringify(avant[cle]) !== JSON.stringify(valeur)) modifiees += 1;
      }
    } catch (e) {
      return { etat: "non_envoye", enregistre, motif: `table des produits illisible, rien n'est enregistré : ${String(e && e.message || e).slice(0, 160)}` };
    }
    const message = `Table des produits : ${entrees} entrée(s) de plus${modifiees ? `, ${modifiees} modifiée(s)` : ""}, enregistrée(s) par ${motif} du pilot (TF-3429)`;
    const c = gitCanal(canal, "commit", "--only", "-m", message, "--", TABLE_PRODUITS_DU_CANAL);
    if (c.status !== 0) return { etat: "non_envoye", enregistre, motif: motifDe(c) };
    enregistre = true;
  }
  const avance = gitCanal(canal, "rev-list", "--count", "@{u}..HEAD");
  if (avance.status !== 0) return { etat: "non_envoye", enregistre, entrees, modifiees, motif: `aucune branche distante suivie : ${motifDe(avance)}` };
  if (Number(avance.stdout.trim()) === 0) return { etat: "a_jour" };
  const envoi = gitCanal(canal, "push");
  const reste = gitCanal(canal, "rev-list", "--count", "@{u}..HEAD");
  if (envoi.status !== 0 || reste.status !== 0 || Number(reste.stdout.trim()) !== 0) return { etat: "non_envoye", enregistre, entrees, modifiees, motif: motifDe(envoi) };
  return { etat: "envoye", enregistre, entrees, modifiees, sha: gitCanal(canal, "rev-parse", "--short", "HEAD").stdout.trim() };
}

/** Ce que l'écran dit d'une publication : une ligne, jamais une clé de la table ; `null` quand il n'y a rien à dire. */
export function messagePublication(r) {
  if (!r || typeof r !== "object") return null;
  if (r.etat === "envoye") {
    return `[CANAL] table des produits ${r.enregistre ? `enregistrée (${r.entrees} entrée(s) de plus${r.modifiees ? `, ${r.modifiees} modifiée(s)` : ""}) et envoyée` : "déjà enregistrée, envoyée"}`
      + ` au canal confidentiel (${r.sha}) — TF-3429`;
  }
  if (r.etat === "sans_depot") return "[CANAL NON ENVOYÉ] le dossier du canal confidentiel n'est pas un dépôt git : la table étendue ne quitte pas ce poste (node bootstrap.mjs --pull le reclone) — TF-3429";
  if (r.etat === "non_envoye") {
    return `[CANAL NON ENVOYÉ] la table des produits ${r.enregistre ? "est enregistrée sur ce poste mais n'est pas partie" : "n'a pas pu être enregistrée"} : ${r.motif}. `
      + "L'autre poste ne la voit pas : lever la cause (un distant en avance se tire par node bootstrap.mjs --pull), la prochaine ingestion ou le prochain accueil la renverra — TF-3429";
  }
  return null;
}
