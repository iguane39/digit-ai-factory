#!/usr/bin/env node
/**
 * lib-parc.test.mjs — les dépôts déclarés du parc, et la lecture commune des balayages (TF-1327,
 * 27/09/2026). Rouge d'origine : le produit de marque `digit-ai-marketing` jugé comme une forge par
 * `oracle-empreintes`, parce que le périmètre se lisait au seul préfixe du nom.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { FORGES, PILOT, PRODUITS_DE_L_ECOSYSTEME, estDepotEcosysteme, estNomPublicDeLEcosysteme } from "./lib-parc.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };

check("rouge d'origine — un PRODUIT déclaré de l'écosystème n'est pas balayé comme une forge", () => {
  if (!PRODUITS_DE_L_ECOSYSTEME.has("digit-ai-marketing")) throw new Error("le produit de marque n'est plus déclaré");
  if (estDepotEcosysteme("digit-ai-marketing")) throw new Error("digit-ai-marketing est pris pour une forge");
});
check("D-36 (a) du 01/10/2026 — le dépôt de prospection est un produit déclaré de l'écosystème, pas une forge", () => {
  if (!PRODUITS_DE_L_ECOSYSTEME.has("digit-ai-prospection")) throw new Error("digit-ai-prospection n'est pas déclaré");
  if (estDepotEcosysteme("digit-ai-prospection")) throw new Error("digit-ai-prospection est pris pour une forge");
  if (!PRODUITS_DE_L_ECOSYSTEME.has("digit-ai-cockpit") || estDepotEcosysteme("digit-ai-cockpit")) throw new Error("digit-ai-cockpit n'est pas déclaré produit de l'écosystème");
});
check("vert — le pilot et chaque forge déclarée restent balayés", () => {
  for (const nom of [PILOT, ...FORGES.map((f) => f.nom)]) if (!estDepotEcosysteme(nom)) throw new Error(`${nom} sort du balayage`);
});
check("vert — un dossier hors de l'écosystème n'est pas balayé", () => {
  for (const nom of ["_confidentiel", "un-produit-client", "Digit-ai.fr"]) if (estDepotEcosysteme(nom)) throw new Error(`${nom} est balayé`);
});
check("borne — une forge FICTIVE de banc reste balayée (les bancs jouent des parcs jetables)", () => {
  if (!estDepotEcosysteme("digit-ai-forge-jouet")) throw new Error("un banc de forge fictive deviendrait aveugle");
});

// TF-2682 (05/12/2026) : une autre graphie d'un produit déclaré est le même produit (rouge d'origine : « factory.digit-ai.fr », le 16/11/2026).
check("TF-2682 vert — points, tirets, soulignés, espaces et casse ne changent pas le produit déclaré", () => {
  for (const nom of ["Factory.Digit-AI.FR", "FACTORY_DIGIT_AI_FR", "factory digit ai fr", "Digit-AI-Marketing", "digit.ai.prospection", "forge-digit-ai-fr"]) {
    if (!estNomPublicDeLEcosysteme(nom)) throw new Error(`« ${nom} » n'est pas reconnu comme produit déclaré`);
  }
});
check("TF-2682 rouge — un nom voisin que la liste ne couvre sous aucune graphie n'est PAS reconnu (la normalisation n'ouvre pas la liste)", () => {
  for (const nom of ["Factory.Digit-AI.Com", "digit-ai-produit-non-declare", "digit-ai", "", "-", "Produit-12"]) {
    if (estNomPublicDeLEcosysteme(nom)) throw new Error(`« ${nom} » est pris pour un produit déclaré`);
  }
});

// D-356 (a) du 29/12/2026 (TF-3539) : le nom de domaine de la société est un produit déclaré de l'écosystème. Rouge d'origine : inscrit à la table des
// pseudonymes le 29/12/2026 à 09:54, il a fait refuser l'envoi du pilot sur 33 lignes déjà publiées.
check("D-356 (a) vert — le nom de domaine de la société est déclaré, sous ses graphies, et son dossier n'est pas balayé comme une forge", () => {
  if (!PRODUITS_DE_L_ECOSYSTEME.has("digit-ai.fr")) throw new Error("digit-ai.fr n'est pas déclaré");
  for (const nom of ["digit-ai.fr", "Digit-AI.fr", "digit-ai-fr"]) if (!estNomPublicDeLEcosysteme(nom)) throw new Error(`« ${nom} » n'est pas reconnu comme produit déclaré`);
  if (estDepotEcosysteme("digit-ai.fr")) throw new Error("digit-ai.fr est pris pour une forge");
});
check("D-356 (a) rouge — un autre domaine, ou le seul préfixe, n'est pas déclaré pour autant", () => {
  for (const nom of ["digit-ai.com", "digit-ai", "autre.digit-ai.fr"]) if (estNomPublicDeLEcosysteme(nom)) throw new Error(`« ${nom} » est pris pour un produit déclaré`);
});

console.log(`\nlib-parc (TF-1327) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
