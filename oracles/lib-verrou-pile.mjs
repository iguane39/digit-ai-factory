/**
 * lib-verrou-pile.mjs — LE VERROU DE PILE : UNE SÉRIE LONGUE SE REVENDIQUE AU REGISTRE DES SESSIONS (TF-2961, 01/12/2026).
 *
 * LE FAIT. Deux sessions vivantes d'un même produit partagent sa pile docker locale. Une série `make test` a rendu 6 échecs pendant que
 * l'autre session modifiait un fichier monté dans les conteneurs ; rejouée sur pile calme, elle a rendu exit 0. Rien ne disait à la
 * seconde session qu'une série tournait, ni à la première que son fichier montait dans la pile de l'autre.
 *
 * LE MÉCANISME, SANS ARCHITECTURE NEUVE. Il réutilise le registre `forge/sessions.jsonl` (`lib-sessions.mjs`, D-218 (b)) : le verrou de pile
 * est une REVENDICATION de chemin comme les autres, sous le nom virtuel `pile/<nom>` (origine `verrou-pile`), qui porte en plus la série
 * (`serie`) et les dossiers montés dans la pile (`monte`, relatifs à la racine du produit). Il en hérite la vie (une session expirée, 15 minutes
 * sans preuve de vie, ne tient plus rien), la libération à la fin de session (`SessionEnd` libère tout ce que la session tient), l'écriture
 * sous verrou et l'affichage des conflits aux autres sessions.
 *   · poser   : refusé quand UNE AUTRE session vivante tient la même pile (la série n'en croise pas une autre) ; sinon une revendication ;
 *   · lire    : les verrous des sessions vivantes, avec la série, l'heure, les dossiers montés ;
 *   · couvrir : un chemin écrit est « monté » quand il est un des dossiers montés d'un verrou d'une AUTRE session, ou dessous ; `hook-sessions.mjs`
 *               en avertit la session qui l'écrit (PreToolUse), sans rien bloquer.
 * CE QU'IL NE FAIT PAS. Il n'arrête aucune écriture (avertissement seulement, comme tout le registre) ; il ne voit pas un fichier écrit par une
 * commande shell (seuls Write, Edit et MultiEdit passent par le hook) ; il ne voit pas une session d'un autre poste ; un verrou sans dossier
 * monté est lisible mais n'avertit aucune écriture (on ne sait pas quoi surveiller). Les dossiers montés se lisent d'un fichier compose
 * (`monteDeCompose`, volumes `./dossier:/conteneur` et `source: ./dossier`) ou se donnent à la main.
 */
import { readFileSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { cleDeChemin, etatDesSessions, ligneLibere, ligneRevendique, ligneVie, sousVerrouDuRegistre, tientDeja } from "./lib-sessions.mjs";

export const PREFIXE_PILE = "pile/";
export const ORIGINE_PILE = "verrou-pile";
export const PILE_PAR_DEFAUT = "docker";
export const cheminDePile = (pile) => `${PREFIXE_PILE}${pile}`;

const posix = (p) => String(p).split(sep).join("/").replace(/\/+$/, "") || ".";

/** Les dossiers montés, ramenés à des chemins relatifs à `racine` en barres obliques ; ceux qui sortent de la racine sont écartés. */
export function normaliserMonte(monte, racine) {
  const sortie = new Set();
  for (const m of monte || []) {
    const abs = resolve(racine, String(m));
    const rel = relative(resolve(racine), abs);
    if (rel.startsWith("..") || isAbsolute(rel)) continue;
    sortie.add(posix(rel || "."));
  }
  return [...sortie].sort();
}

/** Les dossiers montés d'un fichier compose : volumes « - ./dossier:/conteneur[:mode] » et « source: ./dossier » (chemins relatifs seulement). */
export function monteDeCompose(fichier, racine) {
  const texte = readFileSync(fichier, "utf8");
  const base = dirname(resolve(fichier));
  const sources = [];
  for (const m of texte.matchAll(/^\s*-\s+["']?(\.{1,2}(?:[\\/][^:"'\s]*)?)["']?\s*:/gm)) sources.push(m[1]);
  for (const m of texte.matchAll(/^\s*source:\s*["']?(\.{1,2}(?:[\\/][^"'\s]*)?)["']?\s*$/gm)) sources.push(m[1]);
  return normaliserMonte(sources.map((s) => resolve(base, s)), racine);
}

/** Les verrous de pile des sessions vivantes : [{ pile, session, serie, monte, depuis, vie, objet }]. */
export function verrousDePile(etat) {
  const sortie = [];
  for (const s of etat.vivantes) for (const r of s.tient.values()) {
    if (r.origine === ORIGINE_PILE && r.pile) sortie.push({ pile: r.pile, session: s.session, serie: r.serie ?? null, monte: r.monte ?? [], depuis: r.ts, vie: s.vie, objet: s.objet ?? null });
  }
  return sortie;
}

/** `chemin` est-il un des dossiers montés, ou dessous ? « . » monte toute la racine. */
export const estMonte = (monte, chemin) => {
  const c = cleDeChemin(chemin);
  return (monte || []).some((m) => m === "." || c === cleDeChemin(m) || c.startsWith(`${cleDeChemin(m).replace(/\/$/, "")}/`));
};

/** Les verrous d'AUTRES sessions vivantes dont les dossiers montés portent `chemin`. */
export const verrousQuiCouvrent = (etat, chemin, session) => verrousDePile(etat).filter((v) => v.session !== session && estMonte(v.monte, chemin));

/**
 * Pose le verrou sous le verrou du registre. Rend { pose, deja, refus, ligne }. `refus` : le verrou d'une AUTRE session vivante sur la même pile
 * (rien n'est écrit). `deja` : la session tenait déjà cette pile (la revendication est réécrite : série et dossiers montés à jour).
 */
export function poserVerrouPile(reg, { session, pile = PILE_PAR_DEFAUT, serie = null, monte = [], maintenant = Date.now(), vieDe }) {
  const resultat = { pose: false, deja: false, refus: null };
  sousVerrouDuRegistre(reg, (lu) => {
    const etat = etatDesSessions(lu.lignes, { maintenant, ...(vieDe ? { vieDe } : {}) });
    const autre = verrousDePile(etat).find((v) => v.pile === pile && v.session !== session);
    if (autre) { resultat.refus = autre; return []; }
    resultat.deja = tientDeja(etat, cheminDePile(pile), session);
    resultat.pose = true;
    return [ligneRevendique({ session, chemin: cheminDePile(pile), origine: ORIGINE_PILE, pile, serie, monte }, maintenant)];
  });
  return resultat;
}

/** Libère le verrou de la session. Rend { libere } (faux quand elle ne le tenait pas). */
export function libererVerrouPile(reg, { session, pile = PILE_PAR_DEFAUT, maintenant = Date.now(), vieDe }) {
  const resultat = { libere: false };
  sousVerrouDuRegistre(reg, (lu) => {
    const etat = etatDesSessions(lu.lignes, { maintenant, ...(vieDe ? { vieDe } : {}) });
    if (!tientDeja(etat, cheminDePile(pile), session)) return [];
    resultat.libere = true;
    return [ligneLibere({ session, chemin: cheminDePile(pile) }, maintenant)];
  });
  return resultat;
}

/** Une preuve de vie de la session : une série de plus de 15 minutes sans autre trace ferait expirer la session, donc tomber son verrou. */
export function battreVie(reg, { session, maintenant = Date.now() }) {
  sousVerrouDuRegistre(reg, () => [ligneVie({ session }, maintenant)]);
}

const heure = (t) => { const d = new Date(t); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };

/** L'avertissement d'une écriture sur un fichier monté dans une pile qu'une autre session fait tourner (PreToolUse). Texte vide sinon. */
export function avertissementPile(verrous, chemin, { maintenant = Date.now(), court = (s) => String(s).slice(0, 8), commande = null } = {}) {
  if (!verrous.length) return "";
  const qui = verrous.map((v) => {
    const il = Math.max(0, Math.round((maintenant - v.vie) / 60_000));
    return `la session ${court(v.session)} (pile « ${v.pile} »${v.serie ? `, série « ${v.serie} »` : ""}, depuis ${heure(Date.parse(v.depuis))}, dernière preuve de vie il y a ${il} min)`;
  });
  return `PILE VERROUILLÉE (D-218 (b), TF-2961) — ${chemin} est monté dans la pile que ${qui.join(" et ")} fait tourner : l'écrire pendant la série peut la faire échouer `
    + "(6 échecs le 30/11/2026 sur un fichier monté modifié, exit 0 rejouée sur pile calme). Avertissement, rien n'est bloqué : attendre la fin de la série, ou écrire hors du dossier monté ; "
    + "si le porteur te l'a demandé, fais-le et signale-lui le risque." + (commande ? ` Verrous de pile : ${commande}` : "");
}
