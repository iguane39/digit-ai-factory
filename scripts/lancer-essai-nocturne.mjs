#!/usr/bin/env node
/**
 * lancer-essai-nocturne.mjs — JOUE L'ESSAI DE LA PORTE DE VERSION STABLE, SANS PORTEUR ET SANS FENÊTRE (TF-3337, ACT-06, 23/12/2026).
 *
 * LE FAIT, mesuré le 23/12/2026 : une publication de version stable garde le porteur 197 minutes devant la porte, parce qu'elle se joue en session. Ce lanceur joue
 * `scripts/publier-version-stable.mjs --essai` (le candidat construit depuis l'état publié des 14 dépôts, la porte jouée, rien de publié) ; une tâche planifiée du poste
 * le lance chaque nuit (`installer-essai-nocturne.mjs`), et l'ouverture du pilot n'appelle le porteur que sur une porte verte.
 *
 * Usage : node scripts\lancer-essai-nocturne.mjs [--racine <dossier>] [--duree-max-min <n>] [--reseau-attente-max-min <n>] [--reseau-intervalle-s <n>] [--rattrapage [--heure HH:MM]] [-- <commande factice> [arguments…]]
 *   · LE RÉSEAU S'ATTEND AVANT LA PORTE (TF-3337, A-18 du 28/12/2026) : le lanceur sonde l'hôte du dépôt distant du pilot (lu dans sa configuration git, jamais en dur) toutes les 10 s (`--reseau-intervalle-s`),
 *     5 minutes au plus (`--reseau-attente-max-min`), puis lance la porte ; réseau absent à la borne, il rend « erreur » sans lancer la porte, le motif dit l'attente ; la durée de l'attente et le nombre de sondes
 *     sans réponse (0 quand le réseau répond d'emblée) entrent au journal (`attente_reseau_s`, `sondes_reseau`), et la borne de `--duree-max-min` ne commence qu'après l'attente ;
 *   · la commande jouée est l'essai de la porte ; après `--`, une commande factice la remplace (recette seulement) ;
 *   · `--rattrapage` (D-327 (b) du 24/12/2026) : la tâche se déclenche à l'heure dite ET à chaque déverrouillage de la session ; le lanceur ne joue alors qu'UN essai par nuit. Une nuit va de
 *     l'heure dite (`--heure`, 03:00 par défaut) à la suivante. Un essai vert ou rouge de la nuit, ou 2 essais coupés ou non joués, ou un essai qui tourne : exit 0, rien n'est joué, rien n'est
 *     écrit au journal (un déverrouillage ne le remplit pas). La ligne d'un essai joué porte alors `declenche` (heure_dite ou rattrapage) et `retard_min`, son retard sur l'heure dite ;
 *   · la sortie ENTIÈRE de la commande va dans `<racine>\_stable\essai-nocturne-AAAAMMJJ-HHMM.log` (heure locale du poste) ;
 *   · une ligne est ajoutée au journal du canal stable (`<racine>\_stable\journal.jsonl`) : `geste: essai_nocturne`, `nocturne: true`, le verdict (vert, rouge, coupe, erreur),
 *     la durée, le candidat, le nombre d'échecs (échecs de la recette du pilot et contrôles d'installabilité rouges), le fichier de sortie ;
 *   · un essai qui tourne déjà (verrou `essai-nocturne.verrou`, tenu par un PID vivant) refuse le lancement : exit 3, une ligne `essai_nocturne_refuse` au journal ;
 *   · la commande est coupée, avec ses descendants, passé `--duree-max-min` (180 par défaut) : verdict « coupe » ;
 *   · aucune fenêtre : la commande passe par `processus-par-pid.mjs lancer` (console masquée, PID noté, durée bornée, plafond de tâches du poste).
 * Exit : 0 essai vert · 1 essai rouge, coupé ou non joué · 2 usage · 3 lancement refusé (essai déjà en cours, ou plafond de tâches du poste).
 *
 * NON JUGÉ : un essai que quelqu'un joue à la main (`publier-version-stable.mjs --essai`) en même temps ne tient pas le verrou ; les deux candidats sont des dossiers jetables distincts.
 * BORNE du rattrapage, déclarée : un essai rattrapé se joue pendant les sessions du porteur, sous leur charge ; le poste refermé pendant l'essai le suspend, et il finit coupé si la durée maximale
 * est passée à la réouverture. Un essai coupé se retente une fois dans la même nuit.
 */
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync, writeSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { dossierCanal, journaliser, racineDuPoste } from "./lib-canal-stable.mjs";
import { analyserSortie, ATTENTE_RESEAU_MAX_MIN, attendreReseau, creerSonde, DUREE_MAX_MIN, essaiDeLaNuit, essaiEnCours, FICHIER_VERROU, GESTE_ESSAI, GESTE_REFUS, HEURE_PAR_DEFAUT, hoteDuDepot, MOTIF_HEURE, pidVivant, RETARD_RATTRAPAGE_MIN, SONDE_INTERVALLE_S } from "./lib-essai-nocturne.mjs";
import { arreter } from "./processus-par-pid.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const sep = argv.indexOf("--");
const options = sep < 0 ? argv : argv.slice(0, sep);
const factice = sep < 0 ? null : argv.slice(sep + 1);
const opt = (n) => { const i = options.indexOf(n); return i >= 0 ? options[i + 1] : undefined; };
const usage = (m) => { console.error(`lancer-essai-nocturne : ${m}\nusage : node scripts/lancer-essai-nocturne.mjs [--racine <dossier>] [--duree-max-min <n>] [--reseau-attente-max-min <n>] [--reseau-intervalle-s <n>] [--rattrapage [--heure HH:MM]] [-- <commande factice> [arguments…]]`); process.exit(2); };
if (factice && !factice.length) usage("« -- » sans commande");
const dm = opt("--duree-max-min");
if (dm !== undefined && !(/^\d+(\.\d+)?$/.test(dm) && Number(dm) > 0)) usage("--duree-max-min attend un nombre de minutes positif (0.5 = 30 s)");
const dureeMaxMin = dm !== undefined ? Number(dm) : DUREE_MAX_MIN;
const nombrePositif = (v) => /^\d+(\.\d+)?$/.test(v) && Number(v) > 0;
const ra = opt("--reseau-attente-max-min"), ri = opt("--reseau-intervalle-s");
if (ra !== undefined && !nombrePositif(ra)) usage("--reseau-attente-max-min attend un nombre de minutes positif (0.05 = 3 s)");
if (ri !== undefined && !nombrePositif(ri)) usage("--reseau-intervalle-s attend un nombre de secondes positif");
const attenteMaxMin = ra !== undefined ? Number(ra) : ATTENTE_RESEAU_MAX_MIN;
const intervalleS = ri !== undefined ? Number(ri) : SONDE_INTERVALLE_S;
const rattrapage = options.includes("--rattrapage");
const heure = opt("--heure") ?? HEURE_PAR_DEFAUT;
if (!MOTIF_HEURE.test(heure)) usage(`--heure « ${heure} » : attendu HH:MM sur 24 heures (03:00)`);
if (options.includes("--heure") && !rattrapage) usage("--heure ne vaut qu'avec --rattrapage : elle dit où commence la nuit");
const racine = resolve(opt("--racine") || racineDuPoste(resolve(ICI, "..")));
const canal = dossierCanal(racine);
mkdirSync(canal, { recursive: true });

// ---- le rattrapage : un essai par nuit (D-327 (b)) ; rien ne s'écrit quand il n'y a rien à jouer, la tâche se déclenche à chaque déverrouillage -----------------------------------
let nuit = null;
if (rattrapage) {
  nuit = essaiDeLaNuit(racine, { heure });
  const tourne = essaiEnCours(racine);
  const rien = !nuit.a_jouer ? nuit.raison : tourne ? `un essai nocturne tourne déjà (lanceur PID ${tourne.pid}, démarré le ${tourne.debut})` : null;
  if (rien) { console.log(`lancer-essai-nocturne : rien à jouer — ${rien}`); process.exit(0); }
}

const attendre = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const deux = (n) => String(n).padStart(2, "0");
const lecture = (f) => { try { return JSON.parse(readFileSync(f, "utf8")); } catch { return null; } };

// ---- le verrou : un seul essai à la fois ----------------------------------------------------------------------------------------------------------------------------------------
const verrou = join(canal, FICHIER_VERROU);
const refuser = (raison, code = 3) => {
  journaliser(racine, { geste: GESTE_REFUS, nocturne: true, raison });
  console.error(`lancer-essai-nocturne : lancement REFUSÉ — ${raison}`);
  process.exit(code);
};
const prendreVerrou = () => {
  for (let tentative = 0; tentative < 2; tentative++) {
    try {
      const fd = openSync(verrou, "wx");
      writeSync(fd, JSON.stringify({ pid: process.pid, debut: new Date().toISOString(), duree_max_min: dureeMaxMin + attenteMaxMin }));   // le verrou couvre l'attente du réseau ET la porte
      closeSync(fd);
      return true;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      if (essaiEnCours(racine)) return false;
      try { rmSync(verrou, { force: true }); } catch { /* repris à la tentative suivante */ }   // verrou d'un lanceur mort ou trop vieux : repris
    }
  }
  return false;
};
const en = essaiEnCours(racine);
if (en) refuser(`un essai nocturne tourne déjà (lanceur PID ${en.pid}, démarré le ${en.debut})`);
if (!prendreVerrou()) refuser("le verrou de l'essai nocturne est tenu par un autre lanceur");

// ---- l'essai ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const debut = new Date();
const base = `essai-nocturne-${debut.getFullYear()}${deux(debut.getMonth() + 1)}${deux(debut.getDate())}-${deux(debut.getHours())}${deux(debut.getMinutes())}`;
let sortie = join(canal, `${base}.log`);
for (let n = 2; existsSync(sortie); n++) sortie = join(canal, `${base}-${n}.log`);
const fichierPid = join(canal, `${base}.pid.json`);
const commande = factice || [process.execPath, join(ICI, "publier-version-stable.mjs"), "--essai", "--racine", racine];
const nomCommande = factice ? "commande factice" : "publier-version-stable.mjs --essai";

let verdict = "erreur", detail = {}, reseau = { etat: "non_sonde", hote: null, attente_s: 0, sondes: 0 };
try {
  // le réseau d'abord : la porte n'est lancée qu'une fois l'hôte du dépôt distant joint, ou la borne de l'attente passée ; la borne de la porte (`dureeMaxMin`) ne court qu'à son lancement
  const cible = hoteDuDepot(racine);
  if (cible) {
    const w = await attendreReseau({ sonde: creerSonde(cible), borneMs: attenteMaxMin * 60000, intervalleMs: intervalleS * 1000 });
    reseau = { etat: !w.present ? "absent" : w.sondes_ratees ? "present_apres_attente" : "present", hote: cible.hote, attente_s: w.sondes_ratees ? Math.round(w.attente_ms / 1000) : 0, sondes: w.sondes_ratees };
  }
  const reseauAbsent = reseau.etat === "absent";
  if (reseauAbsent) {
    const motif = `réseau absent : ${reseau.hote} ne répond pas après ${reseau.attente_s} s d'attente (${reseau.sondes} sondes sans réponse, borne ${attenteMaxMin} min), la porte n'est pas lancée`;
    writeFileSync(sortie, `${motif}\n`, "utf8");
    detail = { code_sortie: null, motif };
  }
  const l = reseauAbsent ? { status: -1 } : spawnSync(process.execPath, [join(ICI, "processus-par-pid.mjs"), "lancer", "--fichier-pid", fichierPid, "--sortie", sortie, "--duree-max-min", String(dureeMaxMin), "--cwd", resolve(ICI, ".."), "--", ...commande], { encoding: "utf8", windowsHide: true, timeout: 120000 });
  if (l.status === 3) { rmSync(verrou, { force: true }); refuser(`le plafond de tâches du poste est atteint (${(l.stderr || "").split(/\r?\n/)[0].slice(0, 160)})`); }
  if (reseauAbsent) { /* le motif de l'attente est déjà dit plus haut */ }
  else if (l.status !== 0) detail = { code_sortie: null, motif: `lancement impossible (exit ${l.status}) : ${(l.stderr || l.stdout || "").trim().slice(0, 200)}` };
  else {
    const pidRelais = Number((l.stdout || "").trim());
    const limite = Date.now() + (dureeMaxMin + 5) * 60000;
    let sansRelais = 0, fin = null;
    for (;;) {
      const j = lecture(fichierPid);
      if (j && j.fin) { fin = j; break; }
      if (!pidVivant(pidRelais)) { if (++sansRelais >= 5) break; } else sansRelais = 0;   // 5 relevés d'une seconde sans relais ni fin : le relais a disparu
      if (Date.now() > limite) { arreter(pidRelais, { arbre: true, debut: j && j.debut_systeme || null }); break; }
      attendre(1000);
    }
    if (!fin) detail = { code_sortie: null, motif: "le relais a disparu sans noter sa fin" };
    else detail = { code_sortie: fin.code_sortie ?? null, arret: fin.arret, motif: fin.erreur };
  }
} finally {
  try { rmSync(verrou, { force: true }); } catch { /* le verrou d'un lanceur mort se reprend */ }
  try { rmSync(fichierPid, { force: true }); } catch { /* note du relais : jetable */ }
}

const texte = existsSync(sortie) ? readFileSync(sortie, "utf8") : "";
const a = analyserSortie(texte);
if (detail.arret === "duree_max") verdict = "coupe";
else if (detail.code_sortie === 0) verdict = "vert";
else if (detail.code_sortie === 1 && a.porte_rouge) verdict = "rouge";
else verdict = "erreur";
const duree_s = Math.round((Date.now() - debut.getTime()) / 1000);
journaliser(racine, {
  geste: GESTE_ESSAI, nocturne: true, verdict, duree_s, candidat: a.candidat, echecs: a.echecs, p1: a.p1, p2: a.p2,
  reseau: reseau.etat, hote_reseau: reseau.hote, attente_reseau_s: reseau.attente_s, sondes_reseau: reseau.sondes,
  code_sortie: detail.code_sortie, ...(detail.arret ? { arret: detail.arret, duree_max_min: dureeMaxMin } : {}), ...(detail.motif ? { motif: String(detail.motif).slice(0, 200) } : {}),
  ...(nuit ? { declenche: nuit.retard_min > RETARD_RATTRAPAGE_MIN ? "rattrapage" : "heure_dite", retard_min: nuit.retard_min } : {}),
  commande: nomCommande, sortie,
});
console.log(`lancer-essai-nocturne : essai ${verdict} en ${duree_s} s — candidat ${a.candidat ?? "inconnu"}, ${a.echecs ?? "?"} échec(s) — sortie : ${sortie}`);
process.exit(verdict === "vert" ? 0 : 1);
