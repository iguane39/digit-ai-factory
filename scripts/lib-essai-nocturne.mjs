#!/usr/bin/env node
/**
 * lib-essai-nocturne.mjs — L'ESSAI NOCTURNE DE LA PORTE DE VERSION STABLE : ce que le lanceur, l'installateur et le hook d'ouverture ont en commun (TF-3337, ACT-06, 23/12/2026).
 *
 * Le fait, mesuré le 23/12/2026 : une publication de version stable garde le porteur 197 minutes devant la porte, parce que la porte se joue en session. `scripts/publier-version-stable.mjs --essai`
 * construit le candidat depuis l'état publié des 14 dépôts et joue la porte sans rien publier. Une tâche planifiée du poste le joue chaque nuit (`lancer-essai-nocturne.mjs`, posée par
 * `installer-essai-nocturne.mjs`) ; l'ouverture du pilot (`oracles/hook-ouverture.mjs`) lit le journal du canal stable et n'appelle le porteur que sur une porte verte.
 *
 * Ce module ne porte que des lectures, des constantes et des analyses de texte : le journal du canal stable (`<racine>\_stable\journal.jsonl`), la lecture de la tâche par `schtasks`, l'analyse de la
 * sortie de la porte, et les lignes que dit l'ouverture. `FORGE_SCHTASKS_SCRIPT` désigne un faux `schtasks` (un script node) : la recette ne touche jamais au vrai planificateur du poste.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { dossierCanal, JOURNAL, MOTIF_VERSION } from "./lib-canal-stable.mjs";
import { PILOT } from "./lib-parc.mjs";

/** Le nom de la tâche planifiée : sans espace ni signe, pour qu'aucun guillemet ne soit à protéger. */
export const NOM_TACHE = "DigitAI-EssaiNocturneVersionStable";
export const HEURE_PAR_DEFAUT = "03:00";
/** La durée maximale d'un essai, en minutes : la recette entière du pilot dure 70 à 100 minutes sous charge, rejeux compris (mesure du 17/12/2026). */
export const DUREE_MAX_MIN = 180;
/** Au-delà de ce nombre d'heures sans essai, la tâche existante est dite muette : deux nuits manquées. */
export const HEURES_SANS_ESSAI = 48;
export const GESTE_ESSAI = "essai_nocturne";
export const GESTE_REFUS = "essai_nocturne_refuse";
export const GESTE_POSE = "tache_nocturne_posee";
export const GESTE_RETRAIT = "tache_nocturne_retiree";
export const FICHIER_VERROU = "essai-nocturne.verrou";

const deuxChiffres = (n) => String(n).padStart(2, "0");
/** « jj/mm/aaaa à hh:mm » en heure locale du poste. */
export function dateLocale(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return `${deuxChiffres(d.getDate())}/${deuxChiffres(d.getMonth() + 1)}/${d.getFullYear()} à ${deuxChiffres(d.getHours())}:${deuxChiffres(d.getMinutes())}`;
}

/** Le journal du canal stable : les lignes lisibles, dans l'ordre du fichier ; une ligne illisible est sautée. */
export function lireJournal(racine) {
  const f = join(dossierCanal(racine), JOURNAL);
  if (!existsSync(f)) return [];
  const sortie = [];
  for (const l of readFileSync(f, "utf8").split(/\r?\n/)) {
    if (!l.trim()) continue;
    try { const j = JSON.parse(l); if (j && typeof j === "object") sortie.push(j); } catch { /* ligne coupée : sautée */ }
  }
  return sortie;
}

/** Les essais nocturnes du journal, du plus ancien au plus récent ; `n` ne garde que les `n` derniers. */
export function essaisNocturnes(racine, n = null) {
  const e = lireJournal(racine).filter((x) => x.geste === GESTE_ESSAI && x.nocturne === true);
  return n ? e.slice(-n) : e;
}

/** La dernière pose de la tâche, si le journal en porte une. */
export function dernierePose(racine) {
  return lireJournal(racine).filter((x) => x.geste === GESTE_POSE).pop() || null;
}

/** Les versions publiées que ce poste connaît sans réseau : les tags `stable-*` du pilot et les versions tirées sous `<racine>\_stable\`. */
export function versionsConnues(racine) {
  const v = new Set();
  const d = dossierCanal(racine);
  if (existsSync(d)) for (const n of readdirSync(d)) { try { if (MOTIF_VERSION.test(n) && statSync(join(d, n)).isDirectory()) v.add(n); } catch { /* entrée disparue */ } }
  const rep = join(racine, PILOT);
  if (existsSync(join(rep, ".git"))) {
    const r = spawnSync("git", ["-C", rep, "tag", "--list", "stable-*"], { encoding: "utf8", windowsHide: true, timeout: 20000 });
    if (r.status === 0) for (const t of (r.stdout || "").split(/\r?\n/)) if (MOTIF_VERSION.test(t.trim())) v.add(t.trim());
  }
  return v;
}

/** Un essai tourne-t-il ? Le verrou du lanceur porte le PID du lanceur ; il compte tant que ce PID vit et que le verrou a moins de `dureeMaxMin` + 30 minutes. */
export function lireVerrou(racine) {
  try { return JSON.parse(readFileSync(join(dossierCanal(racine), FICHIER_VERROU), "utf8")); } catch { return null; }
}
export function pidVivant(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; }
}
export function essaiEnCours(racine, maintenant = Date.now()) {
  const v = lireVerrou(racine);
  if (!v || !pidVivant(v.pid)) return null;
  const debut = Date.parse(v.debut);
  const borneMs = ((Number(v.duree_max_min) > 0 ? Number(v.duree_max_min) : DUREE_MAX_MIN) + 30) * 60000;
  if (!Number.isNaN(debut) && maintenant - debut > borneMs) return null;
  return v;
}

// ---- schtasks -------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Appelle `schtasks` (ou le faux désigné par FORGE_SCHTASKS_SCRIPT). Rend { status, out, err, introuvable }. */
export function schtasks(argv, env = process.env) {
  const faux = env.FORGE_SCHTASKS_SCRIPT;
  const r = faux
    ? spawnSync(process.execPath, [faux, ...argv], { encoding: "utf8", windowsHide: true, timeout: 60000 })
    : spawnSync("schtasks", argv, { encoding: "utf8", windowsHide: true, timeout: 60000 });
  return { status: r.error ? 127 : r.status ?? 1, out: (r.stdout || "").trim(), err: (r.stderr || "").trim(), introuvable: Boolean(r.error && r.error.code === "ENOENT") };
}

/** Découpe une ligne CSV de `schtasks /FO CSV` : champs entre guillemets, guillemet doublé pour un guillemet. */
export function champsCsv(ligne) {
  const c = [];
  let cur = "", dans = false;
  for (let i = 0; i < ligne.length; i++) {
    const x = ligne[i];
    if (dans) { if (x === '"') { if (ligne[i + 1] === '"') { cur += '"'; i++; } else dans = false; } else cur += x; }
    else if (x === '"') dans = true;
    else if (x === ",") { c.push(cur); cur = ""; }
    else cur += x;
  }
  c.push(cur);
  return c;
}

/**
 * La tâche lue : `schtasks /Query /TN <nom> /FO CSV /V /NH`. Les colonnes de cette sortie ont le même ordre dans toutes les langues de Windows (les en-têtes, eux, sont traduits : l'option
 * /NH les retire) : 1 nom de la tâche, 2 prochaine exécution, 3 statut, 5 dernière exécution, 6 dernier résultat, 8 tâche à exécuter, 14 compte. Une tâche absente rend un code non nul (le texte,
 * traduit, n'est pas lu) ; l'absence de `schtasks` lui-même se dit « illisible », jamais « absente ».
 * Rend { etat: "posee" | "absente" | "illisible", ... }.
 */
export function lireTache(env = process.env) {
  const r = schtasks(["/Query", "/TN", NOM_TACHE, "/FO", "CSV", "/V", "/NH"], env);
  if (r.introuvable) return { etat: "illisible", motif: "schtasks absent du poste" };
  if (r.status !== 0) return { etat: "absente" };
  const l = r.out.split(/\r?\n/).map(champsCsv).find((c) => c.length >= 15);
  if (!l) return { etat: "illisible", motif: `sortie de schtasks non reconnue (${r.out.slice(0, 80) || "vide"})` };
  return { etat: "posee", prochaine: l[2], statut: l[3], derniere: l[5], dernier_resultat: l[6], commande: l[8], compte: l[14] };
}

// ---- la sortie de la porte ---------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * Ce que la sortie entière de `publier-version-stable.mjs --essai` dit : le candidat, le verdict de P1 (installabilité) et de P2 (recette du pilot), le nombre d'échecs. `echecs` compte les
 * échecs de la recette du pilot (ligne « P2 recette du pilot : N échec(s) ») et les contrôles d'installabilité rouges listés (« - P1 … »). Ce qui n'est pas dit vaut null.
 */
export function analyserSortie(texte) {
  const t = String(texte ?? "");
  const candidat = (/candidat (stable-\d{8}[a-z]+)\b/.exec(t) || /porte (?:ROUGE |verte )?pour (stable-\d{8}[a-z]+)\b/.exec(t) || [])[1] ?? null;
  const p1 = /P1 installabilité : (verte|ROUGE)/.exec(t);
  const p2 = /P2 recette du pilot : (\d+) échec\(s\)[^\n]*→ (verte|ROUGE)/.exec(t);
  const echecsP1 = (t.match(/^\s*- P1 /gm) || []).length;
  const echecsP2 = p2 ? Number(p2[1]) : null;
  const connu = p2 !== null || echecsP1 > 0;
  return { candidat, p1: p1 ? p1[1] === "verte" : null, p2: p2 ? p2[2] === "verte" : null, echecs: connu ? (echecsP2 ?? 0) + echecsP1 : null, porte_rouge: /porte ROUGE pour /.test(t) };
}

// ---- ce que dit l'ouverture du pilot -------------------------------------------------------------------------------------------------------------------------------------------------
const duree = (s) => (Number.isFinite(s) ? (s >= 120 ? `${Math.round(s / 60)} min` : `${s} s`) : "durée inconnue");
const echecsDits = (n) => (Number.isInteger(n) ? `${n} échec(s)` : "nombre d'échecs non lu");

/**
 * Les lignes de la section. Entrées : `tache` (rendue par `lireTache`), `essais` (essais nocturnes du journal, ordre du fichier), `pose` (dernière pose journalisée), `publiees` (Set des versions déjà
 * publiées), `enCours` (un essai tourne), `maintenant` (ms), `commandePose` et `commandeEtat` (les commandes à dire). Quatre états, un par ligne :
 *   tâche absente → la commande qui la pose ; tâche posée sans essai depuis 48 h → l'essai est muet ; dernier essai vert dont le candidat n'est pas publié → la version peut se publier ;
 *   dernier essai rouge (ou coupé, ou non joué) → la ligne s'adresse à la session, le porteur n'est pas appelé. Un dernier essai vert déjà publié se dit en une ligne plate.
 */
export function lignesEssaiNocturne({ tache, essais, pose, publiees, enCours, maintenant = Date.now(), commandePose, commandeEtat }) {
  const sortie = [];
  const dernier = essais.length ? essais[essais.length - 1] : null;
  const age = dernier ? maintenant - Date.parse(dernier.ts) : Infinity;
  const frais = age <= HEURES_SANS_ESSAI * 3600000;
  if (tache.etat === "absente") {
    sortie.push(`- **aucune tâche d'essai nocturne posée sur ce poste** : la porte de la version stable ne se joue qu'en session, devant le porteur (197 minutes mesurées le 23/12/2026) ; \`${commandePose}\` la pose, une exécution par nuit, session ouverte.`);
  } else if (tache.etat === "illisible") {
    sortie.push(`- tâche d'essai nocturne NON relevée (≠ absente) : ${tache.motif} ; \`${commandeEtat}\` la relit.`);
  } else if (!frais) {
    if (enCours) return [`- un essai nocturne tourne depuis le ${dateLocale(enCours.debut)} : son verdict s'écrit au journal du canal stable à sa fin.`];
    const poseTs = pose ? Date.parse(pose.ts) : NaN;
    if (!Number.isNaN(poseTs) && maintenant - poseTs <= HEURES_SANS_ESSAI * 3600000 && (!dernier || poseTs > Date.parse(dernier.ts))) {
      return [`- tâche d'essai nocturne posée le ${dateLocale(pose.ts)} : aucun essai joué depuis, le premier se joue à l'heure dite.`];
    }
    return [`- **aucun essai nocturne depuis 2 nuits ou plus** alors que la tâche existe (${dernier ? `dernier essai le ${dateLocale(dernier.ts)}` : "aucun essai au journal"}) : l'essai ne se joue pas (poste éteint, en veille ou sans session à l'heure dite) ; \`${commandeEtat}\` lit la tâche et les 7 derniers essais.`];
  }
  if (!dernier || !frais) return sortie;
  const quand = dateLocale(dernier.ts);
  const decrit = `candidat \`${dernier.candidat ?? "inconnu"}\`, ${echecsDits(dernier.echecs)}, ${duree(dernier.duree_s)}`;
  if (dernier.verdict === "vert") {
    if (dernier.candidat && publiees.has(dernier.candidat)) sortie.push(`- dernier essai nocturne **vert** le ${quand} (${decrit}) : ce candidat est déjà publié, rien à publier.`);
    else sortie.push(`- dernier essai nocturne **vert** le ${quand} (${decrit}) : **la version peut se publier** ; la session demande le GO au porteur (une publication est sa décision, R-38), puis joue \`node scripts/publier-version-stable.mjs --publier\`.`);
  } else {
    const nom = dernier.verdict === "coupe" ? "**coupé** à la durée maximale" : dernier.verdict === "erreur" ? "**non joué** (erreur du lanceur)" : "**rouge**";
    sortie.push(`- dernier essai nocturne ${nom} le ${quand} (${decrit}) : à la session de lire la sortie entière, \`${String(dernier.sortie ?? "sortie non notée").replace(/\\/g, "/")}\` ; le porteur n'est pas appelé.`);
  }
  return sortie;
}
