#!/usr/bin/env node
/**
 * lancer-essai-nocturne.mjs — JOUE L'ESSAI DE LA PORTE DE VERSION STABLE, SANS PORTEUR ET SANS FENÊTRE (TF-3337, ACT-06, 23/12/2026).
 *
 * LE FAIT, mesuré le 23/12/2026 : une publication de version stable garde le porteur 197 minutes devant la porte, parce qu'elle se joue en session. Ce lanceur joue
 * `scripts/publier-version-stable.mjs --essai` (le candidat construit depuis l'état publié des 14 dépôts, la porte jouée, rien de publié) ; une tâche planifiée du poste
 * le lance chaque nuit (`installer-essai-nocturne.mjs`), et l'ouverture du pilot n'appelle le porteur que sur une porte verte.
 *
 * Usage : node scripts\lancer-essai-nocturne.mjs [--racine <dossier>] [--duree-max-min <n>] [-- <commande factice> [arguments…]]
 *   · la commande jouée est l'essai de la porte ; après `--`, une commande factice la remplace (recette seulement) ;
 *   · la sortie ENTIÈRE de la commande va dans `<racine>\_stable\essai-nocturne-AAAAMMJJ-HHMM.log` (heure locale du poste) ;
 *   · une ligne est ajoutée au journal du canal stable (`<racine>\_stable\journal.jsonl`) : `geste: essai_nocturne`, `nocturne: true`, le verdict (vert, rouge, coupe, erreur),
 *     la durée, le candidat, le nombre d'échecs (échecs de la recette du pilot et contrôles d'installabilité rouges), le fichier de sortie ;
 *   · un essai qui tourne déjà (verrou `essai-nocturne.verrou`, tenu par un PID vivant) refuse le lancement : exit 3, une ligne `essai_nocturne_refuse` au journal ;
 *   · la commande est coupée, avec ses descendants, passé `--duree-max-min` (180 par défaut) : verdict « coupe » ;
 *   · aucune fenêtre : la commande passe par `processus-par-pid.mjs lancer` (console masquée, PID noté, durée bornée, plafond de tâches du poste).
 * Exit : 0 essai vert · 1 essai rouge, coupé ou non joué · 2 usage · 3 lancement refusé (essai déjà en cours, ou plafond de tâches du poste).
 *
 * NON JUGÉ : un essai que quelqu'un joue à la main (`publier-version-stable.mjs --essai`) en même temps ne tient pas le verrou ; les deux candidats sont des dossiers jetables distincts.
 */
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, writeSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { dossierCanal, journaliser, racineDuPoste } from "./lib-canal-stable.mjs";
import { analyserSortie, DUREE_MAX_MIN, essaiEnCours, FICHIER_VERROU, GESTE_ESSAI, GESTE_REFUS, pidVivant } from "./lib-essai-nocturne.mjs";
import { arreter } from "./processus-par-pid.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const sep = argv.indexOf("--");
const options = sep < 0 ? argv : argv.slice(0, sep);
const factice = sep < 0 ? null : argv.slice(sep + 1);
const opt = (n) => { const i = options.indexOf(n); return i >= 0 ? options[i + 1] : undefined; };
const usage = (m) => { console.error(`lancer-essai-nocturne : ${m}\nusage : node scripts/lancer-essai-nocturne.mjs [--racine <dossier>] [--duree-max-min <n>] [-- <commande factice> [arguments…]]`); process.exit(2); };
if (factice && !factice.length) usage("« -- » sans commande");
const dm = opt("--duree-max-min");
if (dm !== undefined && !(/^\d+(\.\d+)?$/.test(dm) && Number(dm) > 0)) usage("--duree-max-min attend un nombre de minutes positif (0.5 = 30 s)");
const dureeMaxMin = dm !== undefined ? Number(dm) : DUREE_MAX_MIN;
const racine = resolve(opt("--racine") || racineDuPoste(resolve(ICI, "..")));
const canal = dossierCanal(racine);
mkdirSync(canal, { recursive: true });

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
      writeSync(fd, JSON.stringify({ pid: process.pid, debut: new Date().toISOString(), duree_max_min: dureeMaxMin }));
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

let verdict = "erreur", detail = {};
try {
  const l = spawnSync(process.execPath, [join(ICI, "processus-par-pid.mjs"), "lancer", "--fichier-pid", fichierPid, "--sortie", sortie, "--duree-max-min", String(dureeMaxMin), "--cwd", resolve(ICI, ".."), "--", ...commande], { encoding: "utf8", windowsHide: true, timeout: 120000 });
  if (l.status === 3) { rmSync(verrou, { force: true }); refuser(`le plafond de tâches du poste est atteint (${(l.stderr || "").split(/\r?\n/)[0].slice(0, 160)})`); }
  if (l.status !== 0) detail = { code_sortie: null, motif: `lancement impossible (exit ${l.status}) : ${(l.stderr || l.stdout || "").trim().slice(0, 200)}` };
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
  code_sortie: detail.code_sortie, ...(detail.arret ? { arret: detail.arret, duree_max_min: dureeMaxMin } : {}), ...(detail.motif ? { motif: String(detail.motif).slice(0, 200) } : {}),
  commande: nomCommande, sortie,
});
console.log(`lancer-essai-nocturne : essai ${verdict} en ${duree_s} s — candidat ${a.candidat ?? "inconnu"}, ${a.echecs ?? "?"} échec(s) — sortie : ${sortie}`);
process.exit(verdict === "vert" ? 0 : 1);
