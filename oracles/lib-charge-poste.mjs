/**
 * lib-charge-poste.mjs — LE POSTE PEUT-IL JUGER UN BUDGET DE TEMPS ? (30/11/2026, action A-2 de la synthèse du 28/11 au 30/11)
 *
 * Le fait. Les budgets de 300 ms des hooks (`hook-fiches.test.mjs`, `hook-sessions.test.mjs`) se mesurent par le lanceur d'un
 * produit, donc démarrages de Node compris. Le 30/11/2026, avec 17 processus Node vivants (plusieurs sessions et leurs agents),
 * un `node -e 0` à vide a mis de 217 à 1 953 ms sur ce poste ; les deux recettes rendaient FAIL sur la version de départ
 * comme sur la version publiée (440 à 834 ms), sans rien dire du code jugé. Le 27/11, la même cause donnait 370 ms.
 *
 * Ce que fait ce module, et rien d'autre. Il mesure la médiane de 5 démarrages de `node -e 0`. Au-dessus de SEUIL_NODE_A_VIDE_MS,
 * le poste est déclaré trop chargé pour juger un budget qui inclut ce démarrage : la recette DÉCLARE alors le cas
 * « [NON JOUÉ] 1 cas — … » (forme fermée de TF-1434, comptée au cliquet de `oracles/self-tests.mjs`) avec la mesure, au lieu
 * d'un rouge que personne ne peut lever. Le budget lui-même ne change pas : 300 ms, joué dès que le poste est au repos.
 *
 * Seuil : 150 ms, le double d'un démarrage de Node au repos sous Windows constaté dans les mesures [MESURE] des recettes
 * (non relevé de nouveau ici, à confirmer au repos). `FORGE_BUDGET_FORCE=1` joue le budget quelle que soit la charge.
 */
import { spawnSync } from "node:child_process";

export const SEUIL_NODE_A_VIDE_MS = 150;

/** Médiane et maximum de `n` démarrages de `node -e 0`, en ms. */
export function nodeAVide(n = 5) {
  const d = [];
  for (let k = 0; k < n; k++) {
    const t = process.hrtime.bigint();
    spawnSync(process.execPath, ["-e", "0"], { stdio: "ignore" });
    d.push(Number(process.hrtime.bigint() - t) / 1e6);
  }
  d.sort((a, b) => a - b);
  return { mediane: Math.round(d[Math.floor(n / 2)]), max: Math.round(d[n - 1]) };
}

/**
 * Le poste peut-il juger un budget ? Rend { jouable, mesure, ligne } ; `ligne` est la déclaration à imprimer quand le cas
 * n'est pas jouable, au format « [NON JOUÉ] 1 cas — <motif> ».
 */
export function budgetJouable(quoi, { env = process.env, mesurer = nodeAVide } = {}) {
  if (env.FORGE_BUDGET_FORCE === "1") return { jouable: true, mesure: null, ligne: null };
  const mesure = mesurer();
  if (mesure.mediane <= SEUIL_NODE_A_VIDE_MS) return { jouable: true, mesure, ligne: null };
  return {
    jouable: false, mesure,
    ligne: `  [NON JOUÉ] 1 cas — ${quoi} : poste chargé, node -e 0 en ${mesure.mediane} ms (médiane de 5, max ${mesure.max}) pour ${SEUIL_NODE_A_VIDE_MS} admis ; `
      + "le budget se juge au repos, ou avec FORGE_BUDGET_FORCE=1",
  };
}
