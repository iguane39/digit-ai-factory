// TF-3227 (15/12/2026, RT-6 de Produit-90) — LE PROJET COMMUN QU'UN PRODUIT DÉCLARE.
//
// LE FAIT. Le 15/12/2026, le porteur a décidé qu'un client tient deux projets communs, un par tenant Azure, et qu'un produit
// suit l'un ou l'autre, jamais les deux. La Factory prenait le PREMIER dossier sous `_<client>` qui porte CONVENTIONS-CLIENT.md
// (hook-ouverture : conventions et relais) ou STANDARD-AUDIT.json (lib-mobilisation : standard d'audit, et par lui S176
// d'oracle-synthese) : un produit du nouveau tenant aurait reçu les conventions de l'ancien.
//
// LA RÈGLE. Un produit déclare son projet commun dans `forge/PROJET-COMMUN.json` :
//   { "schema": "forge/projet-commun@1", "chemin": "<dossier du projet commun, relatif au dossier _<client> ou absolu>" }
// La déclaration prime ; la recherche du premier dossier ne vaut qu'à défaut. Une déclaration inutilisable (illisible, sans
// chemin, hors du dossier client, absente du disque) est dite, jamais remplacée en silence par la recherche.
// NON JUGÉ : que le projet commun déclaré soit le bon pour le tenant du produit (le projet commun le juge, pas le pilot).
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";

export const FICHIER_PROJET_COMMUN = join("forge", "PROJET-COMMUN.json");

const dedans = (parent, enfant) => {
  const rel = relative(resolve(parent), resolve(enfant));
  return Boolean(rel) && !rel.startsWith("..") && !isAbsolute(rel);
};

/**
 * Lit la déclaration du produit qui contient `chemin`, sous le dossier client `client`. Rend toujours un objet :
 * { declaration (chemin du fichier | null), projet_commun (chemin absolu | null), refus (texte | null) }.
 * Sans déclaration : les trois à null, l'appelant cherche comme avant.
 */
export function projetCommunDeclare(chemin, client) {
  const vide = { declaration: null, projet_commun: null, refus: null };
  if (!chemin || !client || !dedans(client, chemin)) return vide;
  let declaration = null;
  for (let d = resolve(chemin); dedans(client, d); d = dirname(d)) {
    if (existsSync(join(d, FICHIER_PROJET_COMMUN))) { declaration = join(d, FICHIER_PROJET_COMMUN); break; }
    if (dirname(d) === d) break;
  }
  if (!declaration) return vide;
  let j = null;
  try { j = JSON.parse(readFileSync(declaration, "utf8").replace(/^﻿/, "")); } catch (e) {
    return { declaration, projet_commun: null, refus: `${declaration} illisible : ${e.message}` };
  }
  const brut = j && typeof j.chemin === "string" ? j.chemin.trim() : "";
  if (!brut) return { declaration, projet_commun: null, refus: `${declaration} ne porte pas de champ « chemin »` };
  const abs = isAbsolute(brut) ? resolve(brut) : resolve(client, brut);
  if (!dedans(client, abs)) return { declaration, projet_commun: null, refus: `${declaration} : « ${brut} » sort du dossier du client` };
  if (!existsSync(abs)) return { declaration, projet_commun: null, refus: `${declaration} : « ${brut} » est absent du disque` };
  return { declaration, projet_commun: abs, refus: null };
}
