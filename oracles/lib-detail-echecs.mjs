/**
 * lib-detail-echecs.mjs — CE QU'UNE RECETTE EN ÉCHEC A DIT, POUR LE JOURNAL DE LA RECETTE ENTIÈRE (TF-3427, 24/12/2026).
 *
 * LE FAIT, mesuré le 24/12/2026 : la recette hébergée du pilot échouait sur ses 100 dernières exécutions, la plus ancienne du 14/12/2026 ; 13 recettes sur 351 y étaient en défaut. Le journal
 * de `oracles/self-tests.mjs` ne porte que la ligne de bilan de chaque recette (« 24 PASS, 2 FAIL »). Deux cas d'une recette, verts sur le poste et rouges sur la machine hébergée, ne se
 * lisaient donc nulle part : rejouée sur le poste dans un environnement de machine hébergée simulé, la même recette rendait 26 PASS.
 *
 * CE QUE CE MODULE REND : pour chaque recette en échec, ses lignes d'échec (la marque d'un cas rouge, d'une assertion ou d'une erreur de Node), prises dans sa sortie standard et sa sortie
 * d'erreur ; à défaut, la fin de sa sortie. 12 lignes au plus par recette, 400 caractères au plus par ligne.
 * QUAND IL S'IMPRIME : sur la machine hébergée (la variable `CI` y vaut « true »), ou à la demande par `FORGE_RECETTE_DETAIL=1`. Sur le poste, une recette en échec se rejoue seule : la recette
 * entière n'y imprime rien de plus.
 * NON JUGÉ : que les lignes rendues suffisent à trouver la cause ; une recette qui échoue sans rien écrire rend « sortie vide ».
 */
export const MARQUE_ECHEC = /\[\s*(?:FAIL|ECHEC|ÉCHEC|KO)\s*\]|^\s*(?:✗|✘|not ok\b)|\bAssertionError\b|\bERR_[A-Z_]{3,}\b|^\s*(?:Syntax|Type|Reference|Range)?Error\b/;
export const LIGNES_MAX = 12;
export const LARGEUR_MAX = 400;
export const FIN_DE_SORTIE = 8;

/** Le détail s'imprime-t-il ? Sur la machine hébergée (`CI=true`), ou à la demande (`FORGE_RECETTE_DETAIL=1`). */
export const detailDemande = (env = process.env) => env.CI === "true" || env.FORGE_RECETTE_DETAIL === "1";

/** Les lignes à imprimer pour les recettes en échec de `resultats` ({ nom, statut, sortie, erreur }) ; vide quand aucune n'est en échec. */
export function detailDesEchecs(resultats) {
  const sortie = [];
  for (const r of (resultats || []).filter((x) => x && x.statut === "ECHEC")) {
    const lignes = `${r.sortie || ""}\n${r.erreur || ""}`.split(/\r?\n/).filter((l) => l.trim());
    // Une ligne de cas vert qui CITE une marque d'échec (« [PASS] rouge — la ligne [FAIL] est rendue ») n'est pas un échec.
    const rouges = lignes.filter((l) => MARQUE_ECHEC.test(l) && !/^\s*\[\s*(?:PASS|OK)\b/.test(l));
    const retenues = rouges.length ? rouges : lignes.slice(-FIN_DE_SORTIE);
    const montrees = retenues.slice(0, LIGNES_MAX).map((l) => l.trim().slice(0, LARGEUR_MAX));
    const quoi = !lignes.length ? "sortie vide" : rouges.length ? `${rouges.length} ligne(s) d'échec` : `aucune ligne d'échec reconnue, les ${montrees.length} dernière(s) ligne(s) de la sortie`;
    sortie.push(`  [DÉTAIL] ${r.nom} — ${quoi}${montrees.length ? " :" : ""}`);
    for (const l of montrees) sortie.push(`           · ${l}`);
    if (retenues.length > montrees.length) sortie.push(`           · … et ${retenues.length - montrees.length} autre(s) ligne(s)`);
  }
  return sortie;
}
