/**
 * lib-referentiel-isto.mjs — LE RÉFÉRENTIEL ISTO D'UN DOSSIER, LU PAR UNE BIBLIOTHÈQUE SANS DÉPENDANCE (ISTO 3.2, vague B, TF-3358).
 *
 * LE FAIT (24/12/2026, recette entière de la vague B). La garde « rien ne change pour qui n'est pas concerné » vivait dans
 * `hook-lexique.mjs`, le hook de réception. Le hook de lancement (`hook-flotte.mjs`) l'a importée de là pour borner son avertissement
 * de l'usage et du fil : il chargeait alors tout le hook de réception et ses bibliothèques, 50 ms d'import au lieu de 30 (médiane de 9
 * lancements alternés). `hook-flotte.mjs` est lui-même importé par la bibliothèque des fiches d'agents, dont le hook a un budget de
 * 300 ms par le lanceur d'un produit, mesuré à 285 ms avant la campagne : la recette entière l'a rendu rouge (358 à 447 ms sur 5
 * passages). La garde vit donc ici, dans un fichier qui n'importe que `node:fs` et `node:path` ; `hook-lexique.mjs` la réexporte, et
 * ses lecteurs d'avant (`hook-ouverture.mjs`, `oracle-synthese.mjs`, les recettes) ne changent pas.
 *
 * LA RÈGLE, inchangée. Le référentiel ISTO qui met les contrôles de la 3.2 en service dans un dossier est celui du pilot
 * (`references/INTENTION.md`, toute version), ou celui qu'un produit a hérité (`forge/INTENTION.md`) quand son en-tête dit la version
 * 3.2 ou plus. Sinon, aucun : sous un référentiel hérité en 3.1.1, ou sans référentiel, rien ne se dit.
 *
 * NON JUGÉ (déclaré) : que le texte du référentiel soit le bon ; seule la version dite dans ses 2 000 premiers caractères est lue.
 *
 * Usage (module) : import { referentielIsto, versionDuReferentielIsto } from "./lib-referentiel-isto.mjs";
 * Recette : `oracles/lib-referentiel-isto.test.mjs` (double sens).
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** La version que dit l'en-tête d'un référentiel ISTO (« version 3.1.1 », dans ses 2 000 premiers caractères) : [majeure, mineure], ou null. */
export function versionDuReferentielIsto(fichier) {
  try {
    const m = /version\s+(\d+)\.(\d+)/i.exec(readFileSync(fichier, "utf8").slice(0, 2000));
    return m ? [Number(m[1]), Number(m[2])] : null;
  } catch { return null; }
}

/**
 * Le référentiel ISTO qui met la garde en service dans ce dossier : celui du pilot (`references/INTENTION.md`, toute version), celui
 * qu'un produit a hérité (`forge/INTENTION.md`) à partir de la 3.2, ou null.
 */
export function referentielIsto(dossier) {
  try {
    if (!dossier) return null;
    if (existsSync(join(dossier, "references", "INTENTION.md"))) return "references\\INTENTION.md";
    const herite = join(dossier, "forge", "INTENTION.md");
    if (existsSync(herite)) {
      const v = versionDuReferentielIsto(herite);
      if (v && (v[0] > 3 || (v[0] === 3 && v[1] >= 2))) return "forge\\INTENTION.md";
    }
  } catch { /* illisible : aucun référentiel */ }
  return null;
}
