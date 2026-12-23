/**
 * lib-lecture-flux.mjs — LIRE UNE TRANSCRIPTION LIGNE À LIGNE, JAMAIS EN UNE CHAÎNE (TF-3332, ACT-01 du diagnostic du 23/12/2026).
 *
 * LE FAIT. Une transcription de 1 551 Mo existe sous `~\.claude*\projects\` sur ce poste (mesurée le 23/12/2026). Lue par
 * `readFileSync(fichier, "utf8")`, elle dépasse la longueur maximale d'une chaîne de V8 (2^29 - 24 caractères, soit 536 870 888) et lève
 * `ERR_STRING_TOO_LONG` : `relever-flotte.mjs` et `relever-contexte-sessions.mjs` tombaient, `mesurer-refus-fin-de-tour.mjs` sautait le
 * fichier sans le dire. Les trois lisent désormais par ce module : un bloc d'octets à la fois, une ligne décodée à la fois.
 *
 * CE QU'IL FAIT, de façon synchrone (les capteurs et leurs recettes sont synchrones). `lireLignes` ouvre le fichier, lit des blocs de
 * `BLOC_OCTETS`, coupe sur l'octet 0x0A (sûr en UTF-8 : un caractère multi-octets ne contient jamais cet octet) et rend chaque ligne
 * non vide au rappel `surLigne`, sans la ligne terminale. Une ligne reste en mémoire le temps de son rappel : c'est au rappel de ne
 * garder que la réduction dont il a besoin. Une ligne de plus de `LIGNE_MAX_OCTETS` n'est pas décodée : elle est sautée et comptée.
 * Une lecture qui échoue (fichier absent, verrouillé, erreur d'entrée-sortie) rend `erreur` dans le bilan, jamais une exception :
 * l'appelant sait alors que le fichier est SAUTÉ ou PARTIEL, et le dit par `noterSaut` et `lignesDesSauts`.
 *
 * NON JUGÉ : un fichier modifié pendant sa lecture (une session vivante y écrit) ; la validité UTF-8 d'une ligne (un octet invalide
 * devient U+FFFD, comme à la lecture d'avant) ; le contenu des lignes (c'est le rappel qui le lit).
 */
import { closeSync, openSync, readSync, statSync } from "node:fs";
import { basename, dirname } from "node:path";

export const BLOC_OCTETS = 8 * 1024 * 1024;
export const LIGNE_MAX_OCTETS = 256 * 1024 * 1024;
const OCTET_LIGNE = 0x0a;

/**
 * Lit `fichier` ligne à ligne et appelle `surLigne(texte)` pour chaque ligne non vide.
 * Options : `bloc` (octets lus à la fois), `ligneMax` (au-delà, la ligne est sautée et comptée), `contient` (liste de chaînes : seules les
 * lignes qui les portent toutes sont décodées et rendues ; le test se fait sur les octets, avant tout décodage, et reste compté dans `lignes`).
 * Rend { fichier, octets, lignes, lignes_trop_longues, erreur } : `erreur` est null ou le code de l'échec, la lecture s'arrêtant alors là.
 */
export function lireLignes(fichier, surLigne, { bloc = BLOC_OCTETS, ligneMax = LIGNE_MAX_OCTETS, contient = [] } = {}) {
  const bilan = { fichier, octets: 0, lignes: 0, lignes_trop_longues: 0, erreur: null };
  const motifs = contient.map((s) => Buffer.from(s, "utf8"));
  const retenue = (octets) => motifs.every((m) => octets.includes(m));
  let fd;
  try { fd = openSync(fichier, "r"); } catch (e) { bilan.erreur = e.code || e.message; return bilan; }
  try {
    const tampon = Buffer.allocUnsafe(bloc);
    let reste = [], tailleReste = 0, ignorer = false;
    // Une ligne complète : `fin` est son dernier fragment (la part du bloc courant), `reste` les fragments des blocs précédents.
    const terminer = (fin) => {
      if (ignorer) { bilan.lignes_trop_longues++; ignorer = false; return; }
      const octets = reste.length ? Buffer.concat([...reste, fin]) : fin;
      reste = []; tailleReste = 0;
      if (!octets.length) return;
      bilan.lignes++;
      if (retenue(octets)) surLigne(octets.toString("utf8"));
    };
    for (;;) {
      const n = readSync(fd, tampon, 0, bloc, null);
      if (n === 0) break;
      bilan.octets += n;
      const vue = tampon.subarray(0, n);
      let debut = 0;
      while (debut < n) {
        const nl = vue.indexOf(OCTET_LIGNE, debut);
        const fin = nl === -1 ? n : nl;
        const morceau = vue.subarray(debut, fin);
        if (!ignorer && tailleReste + morceau.length > ligneMax) { ignorer = true; reste = []; tailleReste = 0; }
        if (nl !== -1) terminer(morceau);
        else if (!ignorer) { reste.push(Buffer.from(morceau)); tailleReste += morceau.length; }   // copie : le tampon sert au bloc suivant
        debut = nl === -1 ? n : nl + 1;
      }
    }
    if (ignorer) bilan.lignes_trop_longues++; else if (tailleReste) terminer(Buffer.alloc(0));
  } catch (e) { bilan.erreur = e.code || e.message; }
  finally { try { closeSync(fd); } catch { /* déjà fermé */ } }
  return bilan;
}

/**
 * L'identifiant sous lequel un fichier de transcription se dit : l'identifiant de la session, ou `<session>/<agent>` pour un sous-agent.
 * Jamais le dossier du projet, dont le nom porte celui du projet.
 */
export function identifiantDeTranscription(fichier) {
  const nom = basename(fichier, ".jsonl");
  const parent = dirname(fichier);
  return basename(parent) === "subagents" ? `${basename(dirname(parent))}/${nom}` : nom;
}

/** La taille d'un fichier en octets, ou null s'il ne se mesure pas. */
const tailleDe = (fichier) => { try { return statSync(fichier).size; } catch { return null; } };

/** Inscrit un fichier non lu (ou lu en partie) dans la liste `sautes` : { session, taille_octets, motif }. */
export function noterSaut(sautes, fichier, motif, taille = tailleDe(fichier)) {
  sautes.push({ session: identifiantDeTranscription(fichier), taille_octets: taille, motif });
}

/** Le bilan d'une lecture, ramené à ce que le rapport d'un capteur en dit : ses fichiers sautés et ses lignes sautées. */
export function resumeLectures({ sautes, lignes_trop_longues }) {
  return { fichiers_sautes: sautes.length, lignes_trop_longues, sautes };
}

const mo = (octets) => (octets === null ? "taille inconnue" : octets < 1048576 ? `${octets} octets` : `${Math.round(octets / 1048576).toLocaleString("fr-FR").replace(/\s/g, " ")} Mo`);

/** Les lignes d'un relevé texte qui disent les fichiers sautés, un par ligne, sans borne d'affichage ; aucune ligne s'il n'y en a pas. */
export function lignesDesSauts({ sautes, lignes_trop_longues }) {
  const L = [];
  if (sautes.length) {
    L.push(`  ATTENTION — ${sautes.length} transcription(s) non lue(s) en entier, absente(s) du relevé :`);
    for (const s of sautes) L.push(`    session ${s.session} · ${mo(s.taille_octets)} · ${s.motif}`);
  }
  if (lignes_trop_longues) L.push(`  ATTENTION — ${lignes_trop_longues} ligne(s) de plus de ${mo(LIGNE_MAX_OCTETS)} sautée(s) sans être décodée(s)`);
  return L;
}
