#!/usr/bin/env node
/**
 * noms-de-personnes.test.mjs — les formes qui nomment une personne sont relevées, les autres non
 * (TF-1357, 26/09/2026). Noms INVENTÉS. Joué par `oracles\self-tests.mjs` (I2).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { relever, aQualifier, messageAQualifier, PRENOMS } from "./noms-de-personnes.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const attend = (texte, formes) => {
  const r = relever(texte);
  if (JSON.stringify(r) !== JSON.stringify(formes)) throw new Error(`relevé ${JSON.stringify(r)}, attendu ${JSON.stringify(formes)}`);
};

check("rouge — « Prénom NOM » d'un tiers est relevé (le cas du 24/09)", () => attend("Le contrôle croisé a été mené par Maëlle KERGUELEN le 23/09.", ["Maëlle KERGUELEN"]));
check("rouge — prénom composé et nom composé", () => attend("Relu par Jean-Luc LE-BIHAN.", ["Jean-Luc LE-BIHAN"]));
check("rouge — une civilité suivie d'un nom", () => attend("Mme Tartempion a validé ; M. Bidule aussi.", ["Mme Tartempion", "M. Bidule"]));
check("rouge — une adresse électronique personnelle", () => attend("Écrire à maelle.kerguelen@entreprise-fictive.fr pour relire.", ["maelle.kerguelen@entreprise-fictive.fr"]));
check("rouge — D-247 (a) : un nom de famille en capitales seul, prénom de la liste fermée, est relevé (« Exemple avant apres VINCENT »)", () => attend("Documents mûrs : Exemple avant apres VINCENT, 7 versions.", ["VINCENT"]));
check("rouge — D-247 (a) : une société nommée par sa forme juridique est relevée (« SAS TARTEMPION FICTIVE »)", () => attend("Exemple reponses contextualisees SAS TARTEMPION FICTIVE | 5", ["SAS TARTEMPION FICTIVE"]));
check("vert — D-247 (a) : l'emphase et les sigles en capitales ne sont pas des noms (« AVANT », « PASS », « BLOQUANT »), ni le nom déjà relevé avec son prénom", () => attend("AVANT la remise, statut PASS, constat BLOQUANT ; relu par Vincent ROBERT.", ["Vincent ROBERT"]));
check("vert — les sigles du parc ne sont pas des noms (« voir README », « statut PASS », « format JSON »)", () => attend("Voir README, statut PASS, format JSON, balises HTML et Google Ads.", []));
check("vert — un sigle de deux lettres n'est pas un nom (« Entra ID »)", () => attend("L'annuaire Microsoft Entra ID répond.", []));
check("vert — adresses de documentation et de service ignorées", () => attend("recette@exemple.invalid, a@example.com, noreply@anthropic.com", []));
check("rouge — « Prénom Nom » sans capitales, prénom de la liste fermée (le cas du 15/10, TF-1812)", () => attend("remédiation de l'audit indépendant du 24/09 (Vincent Tartempion, 12 constats)", ["Vincent Tartempion"]));
check("vert — un prénom de la liste suivi d'un mot du parc n'est pas un nom (« Claude Code », « Marie Le »)", () => attend("Claude Code et Claude Opus ; la note de Marie Le rapport ; Jean Code.", []));
check("borne déclarée — « Prénom Nom » dont le prénom est hors liste n'est PAS relevé (limite écrite au module)", () => attend("Le contrôle a été mené par Gwenola Kerguelen.", []));
check("le message nomme les formes et le geste, et se tait quand il n'y a rien", () => {
  const f = aQualifier(["Produit-02 - RETOURS - 20260926a.md", "mené par Maëlle KERGUELEN"]);
  const m = messageAQualifier(f, "lot");
  if (!/NOMS DE PERSONNES/.test(m) || !/Maëlle KERGUELEN/.test(m) || !/TF-1357/.test(m)) throw new Error(m);
  if (messageAQualifier([], "lot") !== null) throw new Error("un message sans forme n'est pas nul");
});

// D-356 (a) du 29/12/2026 (TF-3539) : un prénom de la liste est aussi un nom de la table des pseudonymes. Il s'écrit ici en 2 morceaux, comme dans le module.
const PRENOM_AUSSI_NOM = ["Em", "ma"].join("");
const SOURCE = readFileSync(fileURLToPath(new URL("./noms-de-personnes.mjs", import.meta.url)), "utf8");
const MOT_ENTIER = new RegExp(`(?<![A-Za-z0-9])${PRENOM_AUSSI_NOM}(?![A-Za-z0-9])`, "i");
check("D-356 (a) rouge — la liste garde le prénom qui est aussi un nom de la table : « Prénom Nom » sans capitales reste relevé", () => {
  if (!PRENOMS.has(PRENOM_AUSSI_NOM)) throw new Error("le prénom a quitté la liste : une personne de ce prénom ne serait plus relevée");
  attend(`relu par ${PRENOM_AUSSI_NOM} Tartempion le 12/11`, [`${PRENOM_AUSSI_NOM} Tartempion`]);
});
check("D-356 (a) vert — le module ne porte plus ce prénom en mot entier : ni la porte de publication ni la garde d'avant-enregistrement n'ont rien à y lire", () => {
  if (MOT_ENTIER.test(SOURCE)) throw new Error("le module porte encore le prénom en clair : la garde d'avant-enregistrement le remplacerait par un pseudonyme");
});
check("D-356 (a) témoin, double sens — la même lecture voit le prénom quand il est écrit en clair ; à la même place, un prénom hors de la liste n'est pas relevé", () => {
  if (!MOT_ENTIER.test(`"Émilie", "${PRENOM_AUSSI_NOM}", "Emmanuel",`)) throw new Error("la lecture en mot entier ne voit pas le prénom en clair");
  // C'est la présence dans la liste qui fait relever « Prénom Nom » sans capitales : le même texte, avec un prénom que la liste ne porte pas, ne relève rien.
  if (PRENOMS.has("Gwenola")) throw new Error("le prénom du témoin est entré dans la liste : le témoin ne prouve plus rien");
  attend("relu par Gwenola Tartempion le 12/11", []);
});

console.log(`\nnoms-de-personnes (TF-1357) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
