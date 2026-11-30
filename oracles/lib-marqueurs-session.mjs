/**
 * lib-marqueurs-session.mjs — LE MARQUEUR DE SESSION NEUVE DE LA BOUSSOLE (mandat « boussole au premier tour et astuces » du
 * 30/11/2026, partie A ; décision D-249 (a) du 30/11/2026 pour l'astuce qui la suit ; doctrine : references/BOUSSOLE.md).
 *
 * LE FAIT. Le 30/11/2026, sur 128 sessions des deux profils du poste modifiées depuis le 22/11, la boussole est sortie dans 47, et
 * dans 10 hors du seul premier tour : 7 fois apparue après lui, 5 fois répétée (`node scripts/mesurer-boussole.mjs --depuis
 * 2026-11-22`). La consigne demandait de la reprendre « en tête de ta première réponse de la session » sans dire ce qu'est une
 * session neuve ; et l'entrée du hook UserPromptSubmit ne le dit pas non plus (aucun champ `source`, documentation des hooks de
 * Claude Code). Seul le hook SessionStart le reçoit : `source` vaut `startup`, `clear`, `resume`, `compact` ou `fork`.
 *
 * LE CONTRAT. Le hook `sessions` (SessionStart, synchrone, au pilot comme chez les produits) pose `<session_id>.neuve` sur `startup`
 * et `clear`, `<session_id>.servie` sur les autres sources ; poser `.servie` efface le `.neuve` du même identifiant. Le hook
 * UserPromptSubmit (`hook-lexique`) consomme `.neuve` au premier message humain : seul l'appel qui crée en exclusif le jeton `.prise`
 * sert la boussole, puis `.neuve` devient `.servie` (`consommerMarqueur`). Chez un produit, SessionEnd efface les marqueurs de la session ; au pilot, dont le SessionEnd
 * n'appelle pas ce hook, la purge les efface : chaque SessionStart retire les marqueurs de plus de 7 jours.
 *
 * Les marqueurs vivent sous le dossier de l'utilisateur (`~/.digit-ai`, `FORGE_UTILISATEUR_DIR` sous recette), dans `sessions/` :
 * ni nom de projet, ni chemin, ni contenu, un identifiant de session et une date. Rien ici ne lève : un marqueur qui ne se pose pas
 * prive la session de sa boussole, il ne bloque jamais un hook.
 */
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, renameSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/** Le dossier de l'utilisateur (progression, préférences, marqueurs) : `FORGE_UTILISATEUR_DIR` sous recette, sinon `~/.digit-ai`. */
export const dossierUtilisateur = (env = process.env) => env.FORGE_UTILISATEUR_DIR || join(homedir(), ".digit-ai");
export const dossierMarqueurs = (dir) => join(dir, "sessions");
/** Les sources de SessionStart qui ouvrent une session neuve ; toute autre (resume, compact, fork, inconnue) pose `.servie`. */
export const SOURCES_NEUVES = new Set(["startup", "clear"]);
export const DUREE_MARQUEUR_MS = 7 * 24 * 3600_000;
const MOTIF_MARQUEUR = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}\.(?:neuve|servie|prise)$/;

/** Un identifiant de session sûr pour un nom de fichier, ou null (le marqueur ne se pose alors pas). */
export const nomSur = (session) => (typeof session === "string" && /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(session) ? session : null);
export const cheminMarqueur = (dir, session, etat) => join(dossierMarqueurs(dir), `${session}.${etat}`);

/** Efface les marqueurs de plus de `ageMaxMs` (par date de modification). Rend le nombre effacé. */
export function purgerMarqueurs(dir, { maintenant = Date.now(), ageMaxMs = DUREE_MARQUEUR_MS } = {}) {
  let n = 0;
  let noms = [];
  try { noms = readdirSync(dossierMarqueurs(dir)); } catch { return 0; }
  for (const nom of noms) {
    if (!MOTIF_MARQUEUR.test(nom)) continue;
    const f = join(dossierMarqueurs(dir), nom);
    try { if (maintenant - statSync(f).mtimeMs > ageMaxMs) { unlinkSync(f); n++; } } catch { /* disparu ou tenu : la purge suivante le reprendra */ }
  }
  return n;
}

/**
 * SessionStart : pose le marqueur de la session selon sa source, puis purge les marqueurs de plus de 7 jours.
 * Rend { marqueur: "neuve" | "servie" | null, purges, erreur? }.
 */
export function marquerSession(dir, session, source, { maintenant = Date.now() } = {}) {
  const id = nomSur(session);
  const r = { marqueur: null, purges: 0 };
  if (!id) return r;
  try {
    mkdirSync(dossierMarqueurs(dir), { recursive: true });
    const date = new Date(maintenant).toISOString() + "\n";
    if (SOURCES_NEUVES.has(String(source || ""))) {
      writeFileSync(cheminMarqueur(dir, id, "neuve"), date, "utf8");
      try { unlinkSync(cheminMarqueur(dir, id, "prise")); } catch { /* aucune prise antérieure pour cet identifiant */ }
      r.marqueur = "neuve";
    } else {
      writeFileSync(cheminMarqueur(dir, id, "servie"), date, "utf8");
      try { unlinkSync(cheminMarqueur(dir, id, "neuve")); } catch { /* aucun .neuve à effacer */ }
      r.marqueur = "servie";
    }
  } catch (e) { r.erreur = String(e?.code || e?.message || e); }
  r.purges = purgerMarqueurs(dir, { maintenant });
  return r;
}

/** SessionEnd (chez un produit) : efface les marqueurs de la session. Rend le nombre effacé. */
export function effacerMarqueurs(dir, session) {
  const id = nomSur(session);
  if (!id) return 0;
  let n = 0;
  for (const etat of ["neuve", "servie", "prise"]) { try { unlinkSync(cheminMarqueur(dir, id, etat)); n++; } catch { /* absent */ } }
  return n;
}

/**
 * Le premier message humain d'une session neuve CONSOMME son marqueur. Marqueur absent (reprise, compactage, hook en panne, produit sans
 * le groupe SessionStart) : faux, rien n'est servi.
 *
 * UNE SEULE PRISE, PAR CRÉATION EXCLUSIVE. Le renommage seul ne la garantit pas sous Windows : Node y renomme par un descripteur ouvert,
 * et deux appels qui ont ouvert le fichier avant le premier renommage réussissent tous les deux (mesuré le 30/11/2026 : 2 boussoles servies
 * sur 2 appels simultanés, recette 14 de oracles/hook-lexique.test.mjs). La prise est donc la création exclusive du jeton `<id>.prise`
 * (ouverture « wx », atomique sur tous les systèmes) : un seul appel la réussit ; il renomme ensuite `.neuve` en `.servie`. Le jeton reste
 * jusqu'au SessionEnd ou à la purge, et un nouveau `.neuve` (démarrage, /clear) le retire.
 */
export function consommerMarqueur(dir, session) {
  const id = nomSur(session);
  if (!id) return false;
  const neuve = cheminMarqueur(dir, id, "neuve");
  if (!existsSync(neuve)) return false;
  try { closeSync(openSync(cheminMarqueur(dir, id, "prise"), "wx")); } catch { return false; }
  try { renameSync(neuve, cheminMarqueur(dir, id, "servie")); } catch { /* le jeton fait foi : la boussole n'est servie qu'une fois */ }
  return true;
}
