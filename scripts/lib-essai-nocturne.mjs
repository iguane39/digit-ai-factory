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
import { connect } from "node:net";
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
/** Le nombre d'essais qu'une même nuit peut compter avec le rattrapage : un essai coupé (poste refermé pendant l'essai) ou non joué se retente une fois, jamais plus. */
export const TENTATIVES_PAR_NUIT = 2;
/** Au-delà de ce retard sur l'heure dite, en minutes, un essai joué par la tâche est un rattrapage. */
export const RETARD_RATTRAPAGE_MIN = 10;
export const MOTIF_HEURE = /^([01]\d|2[0-3]):[0-5]\d$/;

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

// ---- le rattrapage : un essai par nuit (D-327 (b) du 24/12/2026) ----------------------------------------------------------------------------------------------------------------------
// Le fait : la première nuit, du 23 au 24/12/2026, le poste était fermé à l'heure dite et la tâche n'a rien joué. Le porteur a retenu l'option (b) : « l'essai manqué de la nuit se joue quand vous
// rouvrez le poste, branché ». La tâche se déclenche donc aussi au déverrouillage de la session, plusieurs fois par jour : c'est le lanceur qui ne joue qu'un essai par nuit.
/** Le début de la nuit en cours, en millisecondes : la dernière occurrence de l'heure dite (HH:MM, heure locale du poste) à `maintenant` ou avant. */
export function debutDeNuit(heure = HEURE_PAR_DEFAUT, maintenant = Date.now()) {
  const [h, m] = String(heure).split(":").map(Number);
  const d = new Date(maintenant);
  d.setHours(h, m, 0, 0);
  if (d.getTime() > maintenant) d.setDate(d.getDate() - 1);
  return d.getTime();
}

/**
 * L'essai de la nuit reste-t-il à jouer ? Une nuit va de l'heure dite à la suivante. Un essai lui appartient par son DÉPART (l'instant de sa ligne moins sa durée) : un essai parti avant l'heure dite
 * et fini après elle reste celui de la nuit d'avant. Un essai vert ou rouge clôt la nuit. Un essai coupé ou non joué se retente, `TENTATIVES_PAR_NUIT` essais au plus par nuit.
 * Rend { a_jouer, raison, debut (ms), tentatives, retard_min }.
 */
export function essaiDeLaNuit(racine, { heure = HEURE_PAR_DEFAUT, maintenant = Date.now() } = {}) {
  const debut = debutDeNuit(heure, maintenant);
  const depart = (e) => { const t = Date.parse(e.ts); return Number.isNaN(t) ? NaN : t - (Number.isFinite(e.duree_s) ? e.duree_s * 1000 : 0); };
  const delaNuit = essaisNocturnes(racine).filter((e) => { const t = depart(e); return !Number.isNaN(t) && t >= debut; });
  const retard_min = Math.round((maintenant - debut) / 60000);
  const juge = delaNuit.filter((e) => e.verdict === "vert" || e.verdict === "rouge").pop();
  if (juge) return { a_jouer: false, raison: `l'essai de la nuit est déjà joué (${juge.verdict}, ligne du ${dateLocale(juge.ts)})`, debut, tentatives: delaNuit.length, retard_min };
  if (delaNuit.length >= TENTATIVES_PAR_NUIT) {
    return { a_jouer: false, raison: `${delaNuit.length} essais coupés ou non joués depuis le ${dateLocale(new Date(debut).toISOString())}, ${TENTATIVES_PAR_NUIT} au plus par nuit`, debut, tentatives: delaNuit.length, retard_min };
  }
  return { a_jouer: true, raison: null, debut, tentatives: delaNuit.length, retard_min };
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

// ---- le réseau, attendu avant la porte (TF-3337, action A-18 du 28/12/2026) -----------------------------------------------------------------------------------------------------------
// LE FAIT, mesuré le 25/12/2026 aux journaux du poste : sortie de veille moderne à 03:33:02, lanceur parti à 03:33:08, fetch refusé (« Could not resolve host: github.com ») et verdict « erreur » à 03:33:23,
// après 15 s ; le Wi-Fi ne s'est ré-authentifié qu'à 03:34:24, soit 82 s après la sortie de veille. La tâche donne 2 essais par nuit : celui-là en a perdu un. Le lanceur sonde donc l'hôte du dépôt distant
// avant son premier geste de réseau, et attend qu'il réponde, dans une borne.
/** La borne de l'attente, en minutes : 300 s, soit 3,7 fois les 82 s mesurés (une seule mesure : un Wi-Fi plus lent que cela rend l'erreur d'avant, avec son motif). */
export const ATTENTE_RESEAU_MAX_MIN = 5;
/** L'intervalle entre 2 sondes, en secondes : au plus 10 s perdues après le retour du réseau, soit 0,1 % de la porte de 8 726 s jouée le 28/12/2026. */
export const SONDE_INTERVALLE_S = 10;
/** Le délai d'une sonde, en millisecondes : une sonde sans réponse à 5 s est une sonde ratée. */
export const SONDE_DELAI_MS = 5000;
const PORTS = { "https:": 443, "http:": 80, "ssh:": 22, "git:": 9418 };

/** Le serveur d'une adresse de dépôt distant : { hote, port } pour https, http, ssh, git ou la forme `utilisateur@hote:chemin` ; null pour un chemin local ou une adresse illisible. */
export function hoteDeLUrl(url) {
  const u = String(url ?? "").trim();
  const m = /^([a-z][a-z0-9+.-]*:)\/\/(?:[^@/]*@)?(\[[^\]]+\]|[^:/]+)(?::(\d+))?(?:\/|$)/i.exec(u);
  if (m) {
    const protocole = m[1].toLowerCase();
    if (!(protocole in PORTS)) return null;
    return { hote: m[2].replace(/^\[|\]$/g, ""), port: m[3] ? Number(m[3]) : PORTS[protocole] };
  }
  const scp = /^(?:[^@/\\:]+@)?([^@/\\:]+):(?!\/\/)/.exec(u);
  if (scp && !/^[a-z]:$/i.test(`${scp[1]}:`)) return { hote: scp[1], port: PORTS["ssh:"] };
  return null;
}

/** Le serveur du dépôt distant du pilot du poste, lu dans sa configuration git (`remote.origin.url`), jamais écrit en dur ; null quand le pilot ou son remote manque. */
export function hoteDuDepot(racine) {
  const rep = join(racine, PILOT);
  if (!existsSync(join(rep, ".git"))) return null;
  const r = spawnSync("git", ["-C", rep, "config", "--get", "remote.origin.url"], { encoding: "utf8", windowsHide: true, timeout: 20000 });
  return r.status === 0 ? hoteDeLUrl(r.stdout) : null;
}

/** Une sonde réelle : une connexion TCP à l'hôte (la résolution du nom comprise), vraie quand elle aboutit avant `delaiMs`. */
export function sonderHote({ hote, port }, delaiMs = SONDE_DELAI_MS) {
  return new Promise((resolu) => {
    let fini = false;
    const socket = connect({ host: hote, port });
    const fin = (ok) => { if (fini) return; fini = true; clearTimeout(minuteur); socket.destroy(); resolu(ok); };
    const minuteur = setTimeout(() => fin(false), delaiMs);
    socket.once("connect", () => fin(true));
    socket.once("error", () => fin(false));
  });
}

/**
 * La sonde du lanceur. `FORGE_ESSAI_SONDE_SCRIPT` désigne un faux sondeur (un script node, appelé avec l'hôte et le port, exit 0 quand le réseau « répond ») : seule la recette l'emploie,
 * comme `FORGE_SCHTASKS_SCRIPT` pour le planificateur. Sans lui, la sonde est réelle.
 */
export function creerSonde(cible, env = process.env) {
  const faux = env.FORGE_ESSAI_SONDE_SCRIPT;
  if (faux) return async () => spawnSync(process.execPath, [faux, cible.hote, String(cible.port)], { encoding: "utf8", windowsHide: true, timeout: 30000 }).status === 0;
  return () => sonderHote(cible);
}

/**
 * Attend que `sonde()` réponde vrai, la rejoue toutes les `intervalleMs`, et rend la main à `borneMs` au plus (plus le délai d'une dernière sonde). Rend { present, attente_ms, sondes_ratees } :
 * `sondes_ratees` compte les sondes sans réponse, 0 quand le réseau répond d'emblée ; l'attente se mesure de la première sonde à la dernière.
 */
export async function attendreReseau({ sonde, borneMs, intervalleMs, maintenant = () => Date.now(), dormir = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  const t0 = maintenant();
  let ratees = 0;
  for (;;) {
    if (await sonde()) return { present: true, attente_ms: maintenant() - t0, sondes_ratees: ratees };
    ratees++;
    const reste = borneMs - (maintenant() - t0);
    if (reste <= 0) return { present: false, attente_ms: maintenant() - t0, sondes_ratees: ratees };
    await dormir(Math.min(intervalleMs, reste));
  }
}

// ---- schtasks-------------------------------------------------------------------------------------------------------------------------------------------------------------------------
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

const texteXml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * La définition de la tâche AVEC RATTRAPAGE (D-327 (b)), au format que `schtasks /Create /XML` lit : les drapeaux de `schtasks` ne savent poser ni 2 déclencheurs ni le départ manqué rattrapé.
 *   · 2 déclencheurs : l'heure dite, chaque jour ; le déverrouillage de la session du compte (le poste rouvert) ;
 *   · `StartWhenAvailable` : un départ manqué (poste éteint à l'heure dite) part dès que le planificateur le peut ;
 *   · pas de réveil du poste (`WakeToRun` à false), pas de départ sur batterie, arrêt au passage sur batterie, une seule instance à la fois ;
 *   · session ouverte (`InteractiveToken`), droits ordinaires, aucun mot de passe : comme la pose par drapeaux (`/IT`, `/RL LIMITED`).
 * Mesuré le 24/12/2026 sur le planificateur de Windows 11, sans élévation : une tâche jetable de cette forme se crée, se relit et se retire (exit 0 aux 3 gestes).
 * `jour` est la date locale AAAA-MM-JJ du premier départ. Le texte rendu s'écrit en UTF-16 avec sa marque d'ordre, l'encodage que son en-tête déclare.
 */
export function definitionAvecRattrapage({ compte, heure, jour, programme, argumentsLigne }) {
  return [
    '<?xml version="1.0" encoding="UTF-16"?>',
    '<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">',
    "  <RegistrationInfo><Description>Essai nocturne de la porte de version stable de la Factory, rattrapé au déverrouillage de la session (installer-essai-nocturne.mjs --poser --rattrapage)</Description></RegistrationInfo>",
    "  <Triggers>",
    `    <CalendarTrigger><StartBoundary>${jour}T${heure}:00</StartBoundary><Enabled>true</Enabled><ScheduleByDay><DaysInterval>1</DaysInterval></ScheduleByDay></CalendarTrigger>`,
    `    <SessionStateChangeTrigger><Enabled>true</Enabled><StateChange>SessionUnlock</StateChange><UserId>${texteXml(compte)}</UserId></SessionStateChangeTrigger>`,
    "  </Triggers>",
    `  <Principals><Principal id="Author"><UserId>${texteXml(compte)}</UserId><LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal></Principals>`,
    "  <Settings>",
    "    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>",
    "    <DisallowStartIfOnBatteries>true</DisallowStartIfOnBatteries>",
    "    <StopIfGoingOnBatteries>true</StopIfGoingOnBatteries>",
    "    <StartWhenAvailable>true</StartWhenAvailable>",
    "    <WakeToRun>false</WakeToRun>",
    "    <Enabled>true</Enabled>",
    "    <ExecutionTimeLimit>PT72H</ExecutionTimeLimit>",
    "  </Settings>",
    `  <Actions Context="Author"><Exec><Command>${texteXml(programme)}</Command><Arguments>${texteXml(argumentsLigne)}</Arguments></Exec></Actions>`,
    "</Task>",
    "",
  ].join("\r\n");
}

/**
 * Le réglage de la tâche, lu dans sa définition (`schtasks /Query /TN <nom> /XML`) : le départ manqué rattrapé, le déclencheur de déverrouillage, le réveil du poste, le départ sur batterie.
 * `rattrapage` vaut les 2 premiers ensemble. Rend null quand la définition ne se lit pas (tâche absente, `schtasks` absent).
 */
export function lireReglage(env = process.env) {
  const r = schtasks(["/Query", "/TN", NOM_TACHE, "/XML"], env);
  if (r.introuvable || r.status !== 0 || !/<Task[\s>]/.test(r.out)) return null;
  const vrai = (balise) => new RegExp(`<${balise}>\\s*true\\s*</${balise}>`, "i").test(r.out);
  const depart_manque = vrai("StartWhenAvailable");
  const deverrouillage = /<SessionStateChangeTrigger>[\s\S]*?<StateChange>\s*SessionUnlock\s*<\/StateChange>[\s\S]*?<\/SessionStateChangeTrigger>/i.test(r.out);
  return { rattrapage: depart_manque && deverrouillage, depart_manque, deverrouillage, reveil: vrai("WakeToRun"), sur_batterie: !vrai("DisallowStartIfOnBatteries") };
}

/** Le réglage en une phrase, pour l'état de l'installateur. */
export function reglageDit(g) {
  if (!g) return "réglage non lu";
  const rattrapage = g.rattrapage ? "rattrapage à l'ouverture du poste (déverrouillage de la session, départ manqué rattrapé)"
    : g.depart_manque || g.deverrouillage ? `rattrapage PARTIEL (${g.depart_manque ? "départ manqué rattrapé, sans déclencheur de déverrouillage" : "déclencheur de déverrouillage, sans départ manqué rattrapé"})`
      : "sans rattrapage (réglage le plus sûr)";
  return `${rattrapage}, ${g.reveil ? "RÉVEIL du poste" : "sans réveil du poste"}, ${g.sur_batterie ? "départ sur batterie PERMIS" : "pas de départ sur batterie"}`;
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
