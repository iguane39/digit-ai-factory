/**
 * lib-fil-capture.mjs — LA SECTION « LE FIL » D'UNE CAPTURE DE PRODUIT, LUE D'UNE SEULE FAÇON (ISTO 3.2, vague B, TF-3358).
 *
 * LE FAIT (24/12/2026, intégration de la vague B). Trois lecteurs du fil d'un produit sont nés le même jour, dans 3 lots : la règle T9
 * d'`oracle-tracabilite.mjs` (forge-conception), l'avertissement de l'ouverture (`hook-ouverture.mjs`) et le relevé mensuel
 * (`scripts/premier-coup-juste.mjs`). T9 lisait un identifiant en gras et un titre numéroté ; les 2 lecteurs du pilot ne lisaient que
 * `| F1 |` sous `## Le fil`. Une capture qui écrit `| **F1** |` aurait passé T9, reçu « capture sans fil » à chaque ouverture, et compté
 * parmi les produits sans fil au relevé : 3 verdicts pour un même fichier. Les 2 lecteurs du pilot lisent désormais ici.
 *
 * LA RÈGLE, celle de `lireLeFil` de T9, recopiée (un dépôt n'importe pas l'autre) :
 *   · LE TITRE de la section est un titre Markdown de niveau 1 à 6 dont le texte vaut « le fil » une fois retirés les accents, la casse,
 *     le balisage (`*`, `_`, accent grave), un numéro de tête (« 3. », « 3) ») et la ponctuation finale. La première section qui répond est lue.
 *   · LA SECTION finit au premier titre de niveau égal ou supérieur ; un sous-titre ne la ferme pas.
 *   · UNE LIGNE DU FIL est une ligne de tableau dont la première cellule, balisage retiré, commence par F suivi d'un nombre :
 *     « F1 », « **F1** », « F2 (révisée) », « F2bis », « f3 ». Un en-tête, un séparateur ou un texte à remplir n'en est pas une.
 *
 * NON JUGÉ (déclaré) : qu'une ligne soit juste ou serve son effet (seul le test du lecteur, puis la mesure, le disent) ; le nombre et
 * l'ordre des colonnes ; la parité avec T9 au-delà des cas de la recette, les 2 dépôts ne partageant aucun code.
 *
 * Usage (module) : import { lignesDuFil, capturePorteUnFil } from "./lib-fil-capture.mjs";
 * Recette : `oracles/lib-fil-capture.test.mjs` (double sens).
 */
const sansAccent = (t) => String(t ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const titreNormalise = (t) => sansAccent(t).replace(/[*_`]/g, "").replace(/^\s*\d+[.)]\s*/, "").replace(/[\s:.]+$/, "").trim();
const TITRE = /^ {0,3}(#{1,6})[ \t]+(.*?)[ \t]*#*[ \t]*$/;

/**
 * Les identifiants des lignes de la section « Le fil », distincts et dans l'ordre (« F1 », « F2 »…) : un tableau, vide quand la section
 * n'a aucune ligne F-n, ou null quand le texte n'a pas de section « Le fil ». Pur.
 */
export function lignesDuFil(texte) {
  const lignes = String(texte ?? "").split(/\r?\n/);
  let debut = -1, niveau = 0;
  for (let i = 0; i < lignes.length; i++) {
    const m = TITRE.exec(lignes[i]);
    if (m && titreNormalise(m[2]) === "le fil") { debut = i; niveau = m[1].length; break; }
  }
  if (debut < 0) return null;
  const ids = [];
  for (let i = debut + 1; i < lignes.length; i++) {
    const m = TITRE.exec(lignes[i]);
    if (m && m[1].length <= niveau) break;
    const l = lignes[i].trim();
    if (!l.startsWith("|")) continue;
    const premiere = l.slice(1).split(/(?<!\\)\|/)[0].replace(/[*_`]/g, "").trim();
    const id = /^F(\d+)(?!\d)/i.exec(premiere);
    if (!id) continue;
    const cle = `F${Number(id[1])}`;
    if (!ids.includes(cle)) ids.push(cle);
  }
  return ids;
}

/** Vrai quand la section « Le fil » existe et porte au moins une ligne F-n. Pur. */
export function capturePorteUnFil(texte) {
  return (lignesDuFil(texte) || []).length > 0;
}
