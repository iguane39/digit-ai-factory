/**
 * lib-usage-transcription.mjs — L'USAGE D'UNE TRANSCRIPTION SE COMPTE UNE FOIS PAR RÉPONSE (TF-3128, décision R-58 du 07/12/2026).
 *
 * LE FAIT. Une transcription Claude Code écrit une réponse du modèle sur PLUSIEURS lignes, une par bloc de contenu (texte, appel d'outil…), et chaque
 * ligne répète le même `message.id` ET le même objet `usage`. Additionner ligne à ligne gonfle les jetons : 99 903 annoncés pour 45 361 réels sur une
 * même transcription (mesuré le 07/12/2026 par un script maison). Dans une réponse, les jetons relus et créés en cache sont identiques d'une ligne à
 * l'autre, et la sortie ne devient complète qu'à la DERNIÈRE ligne (mesuré le 18/10/2026 : 8, 8 puis 557 jetons de sortie pour une même réponse) :
 * la bonne mesure est celle de la dernière ligne de chaque `message.id`.
 *
 * LA RÈGLE. Un lecteur de transcription du pilot qui lit `message.usage` passe par ce module, jamais par une boucle à lui qui additionne. Quatre
 * lecteurs portaient chacun sa copie de la déduplication (`scripts/relever-flotte.mjs`, `scripts/relever-couts.mjs`, `scripts/relever-contexte-sessions.mjs`,
 * `oracles/lib-fiches-agents.mjs`) ; ils l'importent désormais d'ici, et la recette de ce module refuse tout lecteur qui lit `message.usage` sans l'importer.
 *
 * Pur : aucune lecture de fichier ici, le lecteur donne ses lignes déjà décodées.
 */

/**
 * Les éléments dédoublonnés par identifiant de réponse : la DERNIÈRE ligne de chaque `message.id`, dans l'ordre de première apparition. Un élément sans
 * identifiant reste seul (sa clé est son rang).
 * @param {Array} elements   des lignes de transcription, ou toute structure qui en dérive (`idDe` dit où est l'identifiant)
 * @param {(e: any) => string|undefined} idDe   par défaut `e.message.id`
 */
export function dedupliquerParReponse(elements, idDe = (e) => e?.message?.id) {
  const parId = new Map();
  (elements || []).forEach((e, i) => parId.set(idDe(e) || `#${i}`, e));
  return [...parId.values()];
}

/** Les jetons d'un objet `usage` : { entree (entrée + cache créé + cache relu), sortie, relus, crees, total }. Un champ absent vaut 0. */
export function jetonsDe(usage) {
  const n = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
  const u = usage || {};
  const relus = n(u.cache_read_input_tokens), crees = n(u.cache_creation_input_tokens);
  const entree = n(u.input_tokens) + crees + relus;
  return { entree, sortie: n(u.output_tokens), relus, crees, total: entree + n(u.output_tokens) };
}

/** Une ligne de transcription est-elle une réponse du modèle qui porte un usage ? */
export const porteUnUsage = (e) => e?.type === "assistant" && !!e.message?.usage;

/**
 * Les totaux d'usage d'une transcription (lignes décodées) : { reponses, entree, sortie, relus, crees, total, lignes_lues }.
 * `reponses` compte les `message.id` distincts ; `lignes_lues` les lignes d'usage vues, pour que l'écart de gonflement se lise (lignes_lues - reponses).
 */
export function totauxUsage(entrees) {
  const lignes = (entrees || []).filter(porteUnUsage);
  const reponses = dedupliquerParReponse(lignes);
  const t = { reponses: reponses.length, lignes_lues: lignes.length, entree: 0, sortie: 0, relus: 0, crees: 0, total: 0 };
  for (const r of reponses) {
    const j = jetonsDe(r.message.usage);
    t.entree += j.entree; t.sortie += j.sortie; t.relus += j.relus; t.crees += j.crees; t.total += j.total;
  }
  return t;
}
