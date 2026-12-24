/**
 * lib-detail-echecs.mjs — CE QU'UNE RECETTE EN ÉCHEC A DIT, POUR LE JOURNAL DE LA RECETTE ENTIÈRE (TF-3427, 24/12/2026).
 *
 * LE FAIT, mesuré le 24/12/2026 : la recette hébergée du pilot échouait sur ses 100 dernières exécutions, la plus ancienne du 14/12/2026 ; 13 recettes sur 351 y étaient en défaut. Le journal
 * de `oracles/self-tests.mjs` ne porte que la ligne de bilan de chaque recette (« 24 PASS, 2 FAIL »). Deux cas d'une recette, verts sur le poste et rouges sur la machine hébergée, ne se
 * lisaient donc nulle part : rejouée sur le poste dans un environnement de machine hébergée simulé, la même recette rendait 26 PASS.
 *
 * CE QUE CE MODULE REND : pour chaque recette en échec, ses lignes d'échec (la marque d'un cas rouge, d'une assertion ou d'une erreur de Node), prises dans sa sortie standard et sa sortie
 * d'erreur ; à défaut, la fin de sa sortie. 30 lignes au plus par recette, 900 caractères au plus par ligne. Une erreur de Node emporte les 6 lignes qui la suivent : sa pile dit le fichier
 * et la ligne.
 * LES BORNES ONT ÉTÉ RELEVÉES le 24/12/2026 (12 lignes, 400 caractères et 8 lignes de fin à la naissance) : à la première lecture hébergée, 4 recettes sur 13 ne montraient que la fin d'un
 * message coupé, et les 21 cas rouges d'une cinquième tenaient en 8 lignes.
 * QUAND IL S'IMPRIME : sur la machine hébergée (la variable `CI` y vaut « true »), ou à la demande par `FORGE_RECETTE_DETAIL=1`. Sur le poste, une recette en échec se rejoue seule : la recette
 * entière n'y imprime rien de plus.
 * NON JUGÉ : que les lignes rendues suffisent à trouver la cause ; une recette qui échoue sans rien écrire rend « sortie vide ».
 */
export const MARQUE_ECHEC = /\[\s*(?:FAIL|ECHEC|ÉCHEC|KO)\s*\]|^\s*(?:✗|✘|not ok\b)|^\s*(?:ÉCHEC|ECHEC|FAIL)\s+[—:-]|\bAssertionError\b|\bERR_[A-Z_]{3,}\b|^\s*(?:Syntax|Type|Reference|Range)?Error\b/;
/** Une erreur de Node : les lignes de sa pile la suivent, sans marque. */
export const ERREUR_NODE = /\bAssertionError\b|\bERR_[A-Z_]{3,}\b|^\s*(?:Syntax|Type|Reference|Range)?Error\b/;
export const LIGNES_MAX = 30;
export const LARGEUR_MAX = 900;
export const FIN_DE_SORTIE = 30;
export const LIGNES_DE_PILE = 6;

/** Le détail s'imprime-t-il ? Sur la machine hébergée (`CI=true`), ou à la demande (`FORGE_RECETTE_DETAIL=1`). */
export const detailDemande = (env = process.env) => env.CI === "true" || env.FORGE_RECETTE_DETAIL === "1";

/** Les constats en échec d'un verdict JSON d'oracle (`findings` au statut FAIL ou à la sévérité bloquante), une ligne chacun ; vide quand la sortie n'est pas un tel verdict. */
export function constatsEnEchec(sortie) {
  let j;
  try { j = JSON.parse(String(sortie || "")); } catch { return []; }
  if (!j || typeof j !== "object" || !Array.isArray(j.findings)) return [];
  return j.findings
    .filter((f) => f && (f.statut === "FAIL" || f.sev === "bloquant" || f.severite === "bloquant"))
    .map((f) => `${f.regle || f.id || "constat"}${f.where || f.ou ? ` (${f.where || f.ou})` : ""} — ${String(f.message || f.msg || JSON.stringify(f)).replace(/\s+/g, " ").trim()}`);
}

/**
 * Les titres des cas d'une recette : ses lignes de cas joués, non joués ou sautés, ou les noms de son tableau `resultats` quand elle rend du JSON. Le harnais
 * les imprime sur la machine hébergée sous une ligne « CAS PERDUS » : le compte seul ne dit pas quels cas un autre système ne joue pas.
 */
export function titresDesCas(sortie, { max = 160, largeur = 120 } = {}) {
  const texte = String(sortie || "");
  let lignes = null;
  if (texte.trim().startsWith("{")) {
    try { const o = JSON.parse(texte); const t = [o.resultats, o.cas].find((x) => Array.isArray(x)); if (t) lignes = t.map((c) => `[${c && c.ok === false ? "FAIL" : "PASS"}] ${c && (c.nom || c.id) ? c.nom || c.id : JSON.stringify(c)}`); } catch { /* pas un verdict JSON : lecture par lignes */ }
  }
  // La marque se clôt par un crochet ou une espace, jamais par `\b` : la frontière de mot d'ASCII ne voit pas la fin de « JOUÉ ».
  if (!lignes) lignes = texte.split(/\r?\n/).filter((l) => /^\s*(?:\[\s*(?:PASS|OK|FAIL|ECHEC|ÉCHEC|KO|NON JOU[ÉE]S?|SKIP)(?=[\]\s])|✓|✗|ok\b|not ok\b)/i.test(l));
  const montrees = lignes.slice(0, max).map((l) => l.trim().slice(0, largeur));
  return lignes.length > montrees.length ? [...montrees, `… et ${lignes.length - montrees.length} autre(s) cas`] : montrees;
}

/** Les dernières lignes non vides d'une sortie, coupées en largeur. */
export const finDeSortie = (sortie, n = 8, largeur = 300) => String(sortie || "").split(/\r?\n/).filter((l) => l.trim()).slice(-n).map((l) => l.trim().slice(0, largeur));

/** Les lignes à imprimer pour les recettes en échec de `resultats` ({ nom, statut, sortie, erreur }) ; vide quand aucune n'est en échec. */
export function detailDesEchecs(resultats) {
  const sortie = [];
  for (const r of (resultats || []).filter((x) => x && x.statut === "ECHEC")) {
    // Un oracle d'état rend un verdict JSON, sans ligne de cas : ses constats en échec sont ses lignes d'échec (le contrôle des astuces, muet au journal hébergé le 24/12/2026).
    const constats = constatsEnEchec(r.sortie);
    if (constats.length) {
      const montres = constats.slice(0, LIGNES_MAX).map((l) => l.slice(0, LARGEUR_MAX));
      sortie.push(`  [DÉTAIL] ${r.nom} — ${constats.length} constat(s) en échec :`);
      for (const l of montres) sortie.push(`           · ${l}`);
      if (constats.length > montres.length) sortie.push(`           · … et ${constats.length - montres.length} autre(s) constat(s)`);
      continue;
    }
    const lignes = `${r.sortie || ""}\n${r.erreur || ""}`.split(/\r?\n/).filter((l) => l.trim());
    // Une ligne de cas vert qui CITE une marque d'échec (« [PASS] rouge — la ligne [FAIL] est rendue ») n'est pas un échec.
    const estRouge = (l) => MARQUE_ECHEC.test(l) && !/^\s*\[\s*(?:PASS|OK)\b/.test(l);
    const rouges = [];
    let nRouges = 0, pile = 0;
    for (const l of lignes) {
      if (estRouge(l)) { rouges.push(l); nRouges++; pile = ERREUR_NODE.test(l) ? LIGNES_DE_PILE : 0; }
      else if (pile > 0 && /^\s+at\s|^\s+\S/.test(l)) { rouges.push(l); pile--; }
      else pile = 0;
    }
    const retenues = nRouges ? rouges : lignes.slice(-FIN_DE_SORTIE);
    const montrees = retenues.slice(0, LIGNES_MAX).map((l) => l.trim().slice(0, LARGEUR_MAX));
    const quoi = !lignes.length ? "sortie vide" : nRouges ? `${nRouges} ligne(s) d'échec` : `aucune ligne d'échec reconnue, les ${montrees.length} dernière(s) ligne(s) de la sortie`;
    sortie.push(`  [DÉTAIL] ${r.nom} — ${quoi}${montrees.length ? " :" : ""}`);
    for (const l of montrees) sortie.push(`           · ${l}`);
    if (retenues.length > montrees.length) sortie.push(`           · … et ${retenues.length - montrees.length} autre(s) ligne(s)`);
  }
  return sortie;
}
