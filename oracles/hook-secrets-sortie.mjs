#!/usr/bin/env node
/**
 * hook-secrets-sortie.mjs — UNE SORTIE D'OUTIL QUI PORTE UN SECRET AVERTIT LA SESSION AVANT QU'ELLE N'ÉCRIVE : « ne pas recopier cette
 * valeur » (décision humaine D-297 (b) du 16/12/2026).
 *
 * D-297 (b), 16/12/2026 — LE FAIT. Du 24/11 au 15/12/2026, environ 12 secrets ont été affichés en clair dans des sessions : la clé d'une
 * fonction de qualification affichée 2 fois, des mots de passe de production rendus par une commande puis répétés dans la réponse, des
 * valeurs de clés dans un courriel à 4 destinataires. Tout ce qu'un outil affiche entre dans la transcription ; le refus de fin de tour
 * (`oracle-secrets-hors-perimetre`, `hook-restitution`) arrive APRÈS l'affichage. Seul un avertissement posé entre la sortie de l'outil
 * et la rédaction suivante empêche la recopie : c'est le rôle de ce hook.
 *
 * LA RÈGLE. Hook `PostToolUse` sur `Bash`, `PowerShell`, `Read` et `Grep`. Il applique `secretsDansTexte` (`lib-secrets-texte.mjs`) à ce que
 * l'outil a rendu. S'il trouve au moins un secret, il ajoute au contexte de la session (`additionalContext`, exit 0) :
 *   « [secrets-sortie] la sortie de cette commande porte une valeur de secret (<forme>, ligne <n>) : ne la recopie dans aucune réponse,
 *     aucun fichier ni aucun message ; renvoie à la fiche locale. »
 * Le message nomme la FORME et la LIGNE de chaque trouvaille (cinq au plus, le reste est compté), JAMAIS la valeur, ni sa longueur, ni un
 * fragment. Il ne bloque jamais : l'outil a déjà tourné. Aucun journal, aucun fichier écrit.
 *
 * LE NUMÉRO DE LIGNE est celui de la sortie rendue : le contenu du fichier pour `Read`, la sortie standard puis la sortie d'erreur pour
 * `Bash` et `PowerShell`, le contenu pour `Grep`.
 *
 * LA VITESSE. Un seul passage de regex par ligne, aucune lecture de fichier, aucune importation lourde : 100 Ko de sortie se jugent en
 * moins de 10 ms dans le processus ; le processus entier (démarrage de Node compris) est mesuré par la recette, qui exige moins de 300 ms
 * hors démarrage et rapporte la mesure complète.
 *
 * ÉCARTS ASSUMÉS À LA CONSIGNE. (1) `Grep` s'ajoute à `Bash`, `PowerShell` et `Read` : une recherche de `password` rend la ligne du secret
 * aussi sûrement qu'une lecture. (2) « la sortie de cette commande » devient « la sortie de cet outil » pour `Read` et `Grep`.
 *
 * NON JUGÉ (dit) :
 *   · tout ce que `lib-secrets-texte.mjs` ne juge pas (secret sans forme reconnaissable, secret réécrit ou coupé, camelCase) ;
 *   · un outil que ce hook ne couvre pas (`WebFetch`, `Agent`, les outils MCP) et un secret que la session lit ailleurs que dans une
 *     sortie d'outil (un message de l'utilisateur, un courriel) ;
 *   · une sortie de plus de 2 000 000 de caractères : lue sur ses 2 000 000 premiers, et le message le dit quand il avertit ;
 *   · le secret déjà recopié : l'avertissement précède la rédaction, il ne retire rien de la transcription.
 *
 * Usage : node oracles\hook-secrets-sortie.mjs      (stdin : JSON du hook PostToolUse)
 * Exit : toujours 0 ; l'avertissement part sur stdout en JSON `hookSpecificOutput`. Une panne du juge se tait : elle ne gêne jamais la session.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { secretsDansTexte } from "./lib-secrets-texte.mjs";

export const OUTILS = new Set(["Bash", "PowerShell", "Read", "Grep"]);
/** Au-delà, la sortie n'est lue que sur ses premiers caractères (et le message le dit). */
export const LIMITE_CARACTERES = 2_000_000;
/** Le nombre de trouvailles nommées dans le message ; le reste est compté. */
const NOMMEES = 5;

/**
 * Le texte que l'outil a rendu, dans l'ordre où la session le lit : contenu du fichier (Read), sortie standard puis d'erreur (Bash,
 * PowerShell), contenu (Grep). Une forme inconnue de réponse retombe sur toutes les chaînes de la réponse, jointes par des sauts de ligne.
 */
export function texteDeSortie(reponse) {
  if (typeof reponse === "string") return reponse;
  if (!reponse || typeof reponse !== "object") return "";
  const morceaux = [reponse.file?.content, reponse.stdout, reponse.content, reponse.output, reponse.stderr].filter((x) => typeof x === "string" && x.length);
  if (morceaux.length) return morceaux.join("\n");
  const toutes = [];
  const parcourir = (x, profondeur) => {
    if (profondeur > 8 || x == null) return;
    if (typeof x === "string") toutes.push(x);
    else if (Array.isArray(x)) x.forEach((y) => parcourir(y, profondeur + 1));
    else if (typeof x === "object") Object.values(x).forEach((y) => parcourir(y, profondeur + 1));
  };
  parcourir(reponse, 0);
  return toutes.join("\n");
}

/**
 * Juge l'entrée d'un hook PostToolUse. Rend { decision: "laisse" } ou { decision: "signale", trouvailles, message } ;
 * le message ne porte JAMAIS une valeur.
 */
export function jugerSortie(entree) {
  const outil = entree?.tool_name;
  if (!OUTILS.has(outil)) return { decision: "laisse" };
  let texte = texteDeSortie(entree?.tool_response);
  if (texte.length < 6) return { decision: "laisse" };
  const coupe = texte.length > LIMITE_CARACTERES;
  if (coupe) texte = texte.slice(0, LIMITE_CARACTERES);
  const trouvailles = secretsDansTexte(texte);
  if (!trouvailles.length) return { decision: "laisse" };
  const cite = trouvailles.slice(0, NOMMEES).map((t) => `${t.forme}, ligne ${t.ligne}`).join(" ; ")
    + (trouvailles.length > NOMMEES ? ` ; et ${trouvailles.length - NOMMEES} autre(s)` : "");
  const de = outil === "Bash" || outil === "PowerShell" ? "cette commande" : "cet outil";
  const porte = trouvailles.length === 1 ? "une valeur de secret" : `${trouvailles.length} valeurs de secret`;
  return {
    decision: "signale", trouvailles,
    message: `[secrets-sortie] la sortie de ${de} porte ${porte} (${cite}) : ne la recopie dans aucune réponse, aucun fichier ni aucun message ; renvoie à la fiche locale.`
      + (coupe ? " Sortie lue sur ses 2 000 000 premiers caractères seulement." : ""),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    let brut = "";
    try { brut = readFileSync(0, "utf8"); } catch { /* pas de stdin */ }
    let entree = {};
    try { entree = JSON.parse(brut || "{}"); } catch { /* entrée illisible : pas un appel d'outil */ }
    const v = jugerSortie(entree);
    if (v.decision === "signale") process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: v.message } }) + "\n");
  } catch { /* une panne du juge ne gêne jamais la session */ }
  process.exit(0);
}
