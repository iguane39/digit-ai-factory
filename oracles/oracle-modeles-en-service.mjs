#!/usr/bin/env node
/**
 * oracle-modeles-en-service.mjs — LA GÉNÉRATION DE MODÈLES SE MESURE, ELLE NE SE RECOPIE PAS
 * (décision humaine D-1 (a) du 25/09/2026, posée par la synthèse 20260924b).
 *
 * ============================================================================================
 * LE FAIT
 * ============================================================================================
 *
 * Le §4 de CONTRAT-INTERFACE.md nommait Fable 5 et Opus 5, épinglés le 10/08 et révisables « à
 * chaque changement de famille ». Fable 5.1 a piloté dès le 02/09, Opus 5.5 depuis le 23/09 : deux
 * versions DE LA MÊME FAMILLE, donc aucun déclencheur, et la règle de challenge (re-tester l'a
 * priori à chaque saut de génération) n'est jamais partie. Les agents suivaient les versions par
 * héritage ; la doctrine ne les suivait pas, et rien ne le disait.
 *
 * ============================================================================================
 * CE QUI EST JUGÉ
 * ============================================================================================
 *
 *   MS1 · le référentiel `references/MODELES-EN-SERVICE.json` est lisible et complet : schéma
 *         connu, date, au moins une source, les 4 familles avec un identifiant de leur famille.
 *   MS2 · toute version SERVIE sur le poste se situe par rapport au référentiel. Elle se lit dans
 *         les transcripts de Claude Code, champ `message.model` des réponses, sessions et
 *         sous-agents compris. Une version de la génération courante passe. Une version PLUS
 *         ANCIENNE que la courante de sa famille, déclarée ou non, est signalée (AVERT), jamais en
 *         échec : elle dit qu'une session ou un agent épingle un identifiant complet. Une version
 *         PLUS RÉCENTE, ou d'une famille inconnue, est le déclencheur voulu par la décision :
 *         re-test de la règle de challenge dû, référentiel à dater. FAIL. Le rang se lit sur les
 *         numéros de l'identifiant (`claude-opus-4-8` < `claude-opus-5` < `claude-opus-5-5`).
 *         Premier passage réel, le 25/09/2026 : `claude-opus-4-8` y était lu « nouvelle
 *         version » ; c'était une version plus ancienne, servie à 2 sessions de produits.
 *   MS3 · un re-test dû (`re_test_regle_de_challenge.statut: "du"`) se dit à chaque passage,
 *         jusqu'à ce qu'une mesure le clôture (`clos_par`). AVERT, jamais un échec : un re-test
 *         attend un run qui porte 2 tranches comparables, pas une session.
 *
 *   MS4 · le réglage de modèle du poste se désigne par son NOM DE FAMILLE (`opus[1m]`), jamais par un
 *         identifiant complet (`claude-opus-5-5[1m]`) — règle du 25/09/2026 (CONTRAT-INTERFACE.md §4,
 *         D-1 (a) et D-2 (a)), contredite le 01/10/2026 par un réglage épinglé (TF-1560). Un identifiant
 *         épinglé garde la session sur sa version quand la suivante sort, et MS2 mesure alors une
 *         version qui ne bouge plus. Le champ `model` de `settings.json` et `settings.local.json` de
 *         chaque racine `~/.claude*` se lit ici ; AVERT, jamais un échec (le réglage est un geste du
 *         poste, hors dépôt : ce contrôle ne l'écrit pas). Un épinglage VOULU s'inscrit au référentiel
 *         (`reglages_epingles_voulus`: liste d'identifiants) et passe. Remède du poste, à la main :
 *         remplacer la valeur par le nom de famille dans le `settings.json` signalé.
 *
 *   MS5 · l'effort par classe de tâche (TF-1557, 13/10/2026) : la table `effort_par_classe` du
 *         référentiel, tirée du rejeu du 01/10/2026, est bien formée. Chaque effort est l'un de low,
 *         medium, high, xhigh, max ; le plancher mesuré ne dépasse pas l'effort décidé ; une classe
 *         sans tâche rejouée ne descend pas sous `defaut_classe_non_testee` (option (a) : le maximum
 *         reste là où rien n'est mesuré) ; source et date présentes. Une table mal formée : FAIL.
 *         Puis l'effort du poste (`modelSettings.<identifiant de la famille>.effortLevel` ou
 *         `effortLevel` des mêmes fichiers que MS4, et la variable CLAUDE_CODE_EFFORT_LEVEL) se
 *         compare à `reglage_poste.attendu` : un écart est signalé (AVERT), jamais un échec, le
 *         réglage restant un geste humain hors dépôt.
 *
 *   MS6 · le rejeu d'un rôle de la flotte à chaque version de son modèle (D-353 (a) du 29/12/2026,
 *         TF-3530). Un agent de `flotte.agents` qui porte `rejeu_par_version` (décision, version
 *         mesurée, jeux, passages archivés, repli, règle) est jugé ; un agent sans ce champ ne l'est pas.
 *         Un champ MAL FORMÉ est un échec : version mesurée qui n'est pas un identifiant numéroté de la
 *         famille de l'agent, jeu absent du disque ou sans `jeu.json`, passage archivé absent, repli sans
 *         famille connue ou à l'effort hors de l'échelle. Puis la famille de la définition
 *         (`gabarits/flotte/<id>.yaml`, ligne `modele:`) se compare à celle du référentiel : un écart est
 *         un échec qui nomme les 2 valeurs. Enfin la version mesurée se compare à la version COURANTE de
 *         la famille (`generation_courante`) : égale, la règle passe ; différente, échec « rejeu dû », qui
 *         nomme l'agent, les 2 versions, les jeux à rejouer avec la commande du banc
 *         (`oracles/banc-metier/README.md`, section « Rejouer ») et le repli. Le juge ne rejoue rien et
 *         ne bascule rien : une session rejoue les jeux, puis inscrit la version mesurée ou applique le
 *         repli par la source de la définition et `node scripts/compiler-flotte.mjs` (la ligne du fil
 *         écarte un retour automatique sans rejeu lu). Les jeux et définitions se lisent sous la racine
 *         du dépôt (`--racine`, par défaut celle de l'oracle) ; sans racine passée à `juger`, MS6 se tait.
 *
 * Normalisation d'un identifiant avant comparaison : le suffixe de contexte (`[1m]`), le préfixe
 * de plateforme (`anthropic.`) et l'instantané daté (`-20251001`) sont retirés ; `<synthetic>` et
 * tout nom hors de la forme `claude-…` sont ignorés.
 *
 * ============================================================================================
 * LECTURE BORNÉE, parce qu'elle se joue à chaque ouverture de session
 * ============================================================================================
 *
 * Racines lues par défaut : `CLAUDE_CONFIG_DIR`, puis tout dossier `~/.claude*` qui porte un
 * `projects/`. Fichiers `.jsonl` modifiés depuis 14 jours, 400 au plus, les plus récents
 * d'abord ; chacun se lit par la FIN, 512 Ko au plus, et une ligne n'est retenue que si elle porte
 * `"type":"assistant"`. Un texte cité dans une réponse est échappé dans le JSON (`\"model\"`) :
 * il ne peut pas se faire passer pour le champ lu. La durée de chaque passage est rendue dans la
 * sortie (`lecture.duree_ms`).
 *
 * Non jugé : la qualité ou le coût d'une version ; qu'une version servie soit la dernière publiée
 * par Anthropic. Seules les versions vues sur ce poste sont lues, et une version jamais servie ici
 * ne déclenche rien.
 *
 * Recette à double sens : `--self-test` (cas rouges étiquetés, dont la nouvelle version qui DOIT
 * échouer, et le passage de bout en bout par la ligne de commande).
 *
 * Usage : node oracles/oracle-modeles-en-service.mjs [--referentiel <fichier>]
 *           [--transcripts <dossier>]... [--modele <identifiant>]... [--reglages <settings.json>]... [--jours <N>] [--racine <dépôt>] [--json]
 *         node oracles/oracle-modeles-en-service.mjs --self-test
 * Sortie : exit 0 PASS · 1 FAIL · 2 erreur d'usage.
 */
import { readFileSync, readdirSync, statSync, existsSync, openSync, readSync, closeSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, cpSync } from "node:fs";
import { join, dirname, resolve, isAbsolute } from "node:path";
import { homedir, tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ICI = dirname(fileURLToPath(import.meta.url));
const NOM = "oracle-modeles-en-service";
const VERSION = "1.3.0";
const SCHEMA = "pilot/modeles-en-service@1";
const REF_DEFAUT = join(ICI, "..", "references", "MODELES-EN-SERVICE.json");
const RACINE_DEFAUT = resolve(ICI, "..");
// Commande du banc d'évaluation métier, telle que `oracles/banc-metier/README.md` la donne à la section « Rejouer » (la recette le vérifie).
const COMMANDE_BANC = "node <forge-agents>\\.claude\\skills\\forge-agents\\scripts\\banc-metier.mjs jouer <jeu> --configurations <jeu>\\configurations.json --passage <dossier hors dépôt> --plafond 300 --parallele 5";
const FAMILLES = ["fable", "opus", "sonnet", "haiku"];
const FIN_LUE = 512 * 1024;
const JOURS_DEFAUT = 14;
const MAX_FICHIERS = 400;
const NON_JUGE = [
  "la qualité ou le coût d'une version servie",
  "qu'une version servie soit la dernière publiée par Anthropic : seules les versions vues sur ce poste sont lues",
  "les transcripts au-delà de la fenêtre lue (jours, nombre de fichiers, fin de fichier)",
];

/** Identifiant comparable : sans suffixe de contexte, préfixe de plateforme ni instantané daté. */
export function normaliser(id) {
  if (typeof id !== "string") return null;
  let s = id.trim().toLowerCase().replace(/\[[^\]]*\]$/, "");
  s = s.replace(/^anthropic\./, "").replace(/[-@]20\d{6}$/, "");
  return /^claude-[a-z0-9][a-z0-9.-]*$/.test(s) ? s : null;
}

export function familleDe(id) {
  const m = /^claude-([a-z]+)-/.exec(id || "");
  return m ? m[1] : null;
}

/** Rang de deux versions d'une même famille : -1, 0, 1, ou null si l'un n'est pas numéroté. */
export function comparerVersions(a, b) {
  const numeros = (id) => { const m = /^claude-[a-z]+-(\d+(?:-\d+)*)$/.exec(id || ""); return m ? m[1].split("-").map(Number) : null; };
  const x = numeros(a);
  const y = numeros(b);
  if (!x || !y) return null;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] || 0) - (y[i] || 0);
    if (d) return Math.sign(d);
  }
  return 0;
}

/** Racines de configuration de Claude Code présentes sur le poste. */
export function racinesParDefaut() {
  const racines = new Set();
  if (process.env.CLAUDE_CONFIG_DIR) racines.add(process.env.CLAUDE_CONFIG_DIR);
  const maison = homedir();
  let entrees = [];
  try { entrees = readdirSync(maison, { withFileTypes: true }); } catch { entrees = []; }
  for (const e of entrees) if (e.isDirectory() && /^\.claude/.test(e.name)) racines.add(join(maison, e.name));
  return [...racines].map((r) => join(r, "projects")).filter((p) => existsSync(p));
}

function* fichiersJsonl(dossier, profondeur = 4) {
  let entrees;
  try { entrees = readdirSync(dossier, { withFileTypes: true }); } catch { return; }
  for (const e of entrees) {
    const p = join(dossier, e.name);
    if (e.isDirectory()) { if (profondeur > 0) yield* fichiersJsonl(p, profondeur - 1); }
    else if (e.name.endsWith(".jsonl")) yield p;
  }
}

/** Réglages de modèle des racines de configuration : [{ fichier, modele }] pour chaque `model` lisible. */
export function lireReglagesModele(fichiers) {
  const sortie = [];
  for (const f of fichiers) {
    let j = null;
    try { j = JSON.parse(readFileSync(f, "utf8")); } catch { continue; }
    if (j && typeof j.model === "string" && j.model.trim()) sortie.push({ fichier: f, modele: j.model.trim() });
  }
  return sortie;
}

/** Réglages d'effort : [{ ou, cle, effort }] lus dans `effortLevel` et `modelSettings.<cle>.effortLevel` de chaque fichier. */
export function lireReglagesEffort(fichiers) {
  const sortie = [];
  for (const f of fichiers) {
    let j = null;
    try { j = JSON.parse(readFileSync(f, "utf8")); } catch { continue; }
    if (!j || typeof j !== "object") continue;
    if (typeof j.effortLevel === "string") sortie.push({ ou: f, cle: null, effort: j.effortLevel.trim() });
    const ms = j.modelSettings && typeof j.modelSettings === "object" ? j.modelSettings : {};
    for (const [cle, v] of Object.entries(ms)) if (v && typeof v.effortLevel === "string") sortie.push({ ou: f, cle, effort: v.effortLevel.trim() });
  }
  return sortie;
}

export const EFFORTS = ["low", "medium", "high", "xhigh", "max"];

/** MS5 : la table d'effort par classe, puis l'effort du poste comparé à l'attendu. */
export function jugerEffort(ref, efforts) {
  const t = ref && ref.effort_par_classe;
  if (!t) return [{ regle: "MS5", statut: "SANS_OBJET", message: "aucune table effort_par_classe au référentiel" }];
  const rang = (e) => EFFORTS.indexOf(e);
  const defauts = [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(t.date || ""))) defauts.push("date absente ou hors de la forme AAAA-MM-JJ");
  if (!t.source) defauts.push("source absente");
  if (rang(t.defaut_classe_non_testee) < 0) defauts.push(`defaut_classe_non_testee « ${t.defaut_classe_non_testee} » hors de ${EFFORTS.join(", ")}`);
  const classes = Array.isArray(t.classes) ? t.classes : [];
  if (!classes.length) defauts.push("aucune classe");
  const vues = new Set();
  for (const c of classes) {
    const nom = c && c.classe;
    if (!nom || vues.has(nom)) { defauts.push(`classe sans nom ou en double : « ${nom} »`); continue; }
    vues.add(nom);
    if (rang(c.effort) < 0) { defauts.push(`${nom} : effort « ${c.effort} » hors de ${EFFORTS.join(", ")}`); continue; }
    if (c.plancher_mesure != null && (rang(c.plancher_mesure) < 0 || rang(c.plancher_mesure) > rang(c.effort))) defauts.push(`${nom} : plancher mesuré « ${c.plancher_mesure} » au-dessus de l'effort décidé ou hors de l'échelle`);
    if (!c.tache_rejeu && rang(t.defaut_classe_non_testee) >= 0 && rang(c.effort) < rang(t.defaut_classe_non_testee)) defauts.push(`${nom} : classe sans tâche rejouée réglée à « ${c.effort} », sous le défaut des classes non testées (« ${t.defaut_classe_non_testee} ») : une baisse sans mesure`);
  }
  const findings = [];
  if (defauts.length) findings.push({ regle: "MS5", statut: "FAIL", message: `table effort_par_classe mal formée : ${defauts.join(" ; ")}` });
  else findings.push({ regle: "MS5", statut: "PASS", message: `table effort_par_classe du ${t.date} : ${classes.length} classe(s), ${classes.filter((c) => c.tache_rejeu).length} mesurée(s) au rejeu, défaut des classes non testées « ${t.defaut_classe_non_testee} »` });
  const attendu = t.reglage_poste && t.reglage_poste.attendu;
  if (attendu && Array.isArray(efforts)) {
    const fam = t.famille || "opus";
    const pertinents = efforts.filter((e) => e.cle === null || familleDe(normaliser(e.cle)) === fam || e.cle === fam);
    if (!pertinents.length) findings.push({ regle: "MS5", statut: "AVERT", message: `aucun réglage d'effort lu pour la famille ${fam} : l'effort attendu au poste est « ${attendu} » (geste humain, ${t.reglage_poste.ou || "settings.json"})` });
    const ecarts = pertinents.filter((e) => e.effort !== attendu);
    for (const e of ecarts) findings.push({ regle: "MS5", statut: "AVERT", message: `effort du poste « ${e.effort} »${e.cle ? ` (modelSettings.${e.cle}.effortLevel)` : ""} dans ${e.ou}, attendu « ${attendu} » par la table effort_par_classe (TF-1557) ; geste humain : y poser « ${attendu} »` });
    if (pertinents.length && !ecarts.length) findings.push({ regle: "MS5", statut: "PASS", message: `effort du poste à « ${attendu} » sur ${pertinents.length} réglage(s) lu(s), conforme à la table` });
  }
  return findings;
}

/** Modèle (nom de famille) que la source `gabarits/flotte/<id>.yaml` déclare, ou null si elle est absente ou sans ligne `modele:`. */
export function familleDeLaDefinition(racine, id) {
  let texte;
  try { texte = readFileSync(join(racine, "gabarits", "flotte", `${id}.yaml`), "utf8"); } catch { return null; }
  const m = /^modele:\s*["']?([A-Za-z0-9._-]+)["']?\s*(?:#.*)?$/m.exec(texte);
  return m ? m[1].toLowerCase() : null;
}

/** Un chemin du référentiel se lit sous la racine du dépôt : relatif, sans remontée. */
const cheminSousRacine = (p) => typeof p === "string" && p.trim() !== "" && !isAbsolute(p) && !p.split(/[\\/]/).includes("..");

/** MS6 : le rejeu par version des rôles de la flotte qui le déclarent (D-353 (a), TF-3530). Rend un constat par agent et par écart. */
export function jugerRejeu(ref, racine) {
  const agents = ((ref && ref.flotte && Array.isArray(ref.flotte.agents)) ? ref.flotte.agents : [])
    .filter((a) => a && typeof a === "object" && Object.prototype.hasOwnProperty.call(a, "rejeu_par_version"));
  if (!agents.length) return [{ regle: "MS6", statut: "SANS_OBJET", message: "aucun agent de la flotte ne porte rejeu_par_version : rien à rejouer par version" }];
  const findings = [];
  for (const a of agents) {
    const id = a.id;
    const r = a.rejeu_par_version;
    const fam = a.famille;
    const defauts = [];
    if (typeof id !== "string" || !id) defauts.push("agent sans identifiant");
    if (!FAMILLES.includes(fam)) defauts.push(`famille « ${fam} » hors de ${FAMILLES.join(", ")}`);
    if (!r || typeof r !== "object" || Array.isArray(r)) {
      findings.push({ regle: "MS6", statut: "FAIL", message: `agent ${id} : rejeu_par_version mal formé : ${[...defauts, "le champ n'est pas un objet"].join(" ; ")}` });
      continue;
    }
    if (typeof r.decision !== "string" || !r.decision.trim()) defauts.push("décision absente");
    if (typeof r.regle !== "string" || !r.regle.trim()) defauts.push("règle absente");
    const mesuree = normaliser(r.version_mesuree);
    if (!mesuree || comparerVersions(mesuree, mesuree) === null || familleDe(mesuree) !== fam) defauts.push(`version mesurée « ${r.version_mesuree} » qui n'est pas un identifiant numéroté de la famille ${fam}`);
    const jeux = Array.isArray(r.jeux) ? r.jeux : [];
    if (!jeux.length) defauts.push("aucun jeu");
    for (const j of jeux) {
      if (!cheminSousRacine(j)) defauts.push(`jeu « ${j} » qui n'est pas un chemin relatif au dépôt`);
      else if (!existsSync(join(racine, j, "jeu.json"))) defauts.push(`jeu « ${j} » absent du disque ou sans jeu.json`);
    }
    const passages = Array.isArray(r.passages_archives) ? r.passages_archives : [];
    if (!passages.length) defauts.push("aucun passage archivé");
    for (const p of passages) {
      if (!cheminSousRacine(p)) defauts.push(`passage archivé « ${p} » qui n'est pas un chemin relatif au dépôt`);
      else if (!existsSync(join(racine, p))) defauts.push(`passage archivé « ${p} » absent du disque`);
    }
    const repli = r.repli;
    if (!repli || typeof repli !== "object" || !FAMILLES.includes(repli.famille)) defauts.push(`repli sans famille connue (« ${repli && repli.famille} »)`);
    else if (!EFFORTS.includes(repli.effort)) defauts.push(`repli à l'effort « ${repli.effort} », hors de ${EFFORTS.join(", ")}`);
    const courante = ref.generation_courante && ref.generation_courante[fam] ? normaliser(ref.generation_courante[fam].identifiant) : null;
    if (FAMILLES.includes(fam) && !courante) defauts.push(`famille ${fam} sans version courante au référentiel`);
    if (defauts.length) { findings.push({ regle: "MS6", statut: "FAIL", message: `agent ${id} : rejeu_par_version mal formé : ${defauts.join(" ; ")}` }); }
    const definie = typeof id === "string" && id ? familleDeLaDefinition(racine, id) : null;
    if (definie === null) findings.push({ regle: "MS6", statut: "FAIL", message: `agent ${id} : définition gabarits/flotte/${id}.yaml absente ou sans ligne modele : sa famille ne se compare pas à « ${fam} » du référentiel` });
    else if (definie !== fam) findings.push({ regle: "MS6", statut: "FAIL", message: `agent ${id} : la définition gabarits/flotte/${id}.yaml porte la famille « ${definie} » et le référentiel « ${fam} »` });
    if (defauts.length) continue;
    if (mesuree === courante) findings.push({ regle: "MS6", statut: "PASS", message: `agent ${id} : version mesurée ${mesuree} égale à la version courante de la famille ${fam} (courante depuis ${ref.generation_courante[fam].courante_depuis || "?"}) ; ${jeux.length} jeu(x) rejoué(s) à cette version, rien à rejouer` });
    else findings.push({ regle: "MS6", statut: "FAIL", message: `rejeu dû : agent ${id}, version mesurée ${mesuree}, version courante ${courante} ; un échec au rejeu ramène le rôle à ${repli.famille} à ${repli.effort} ; les ${jeux.length} jeux à rejouer : ${jeux.join(", ")} (famille ${fam}), par la commande du banc (oracles/banc-metier/README.md, section « Rejouer ») : ${COMMANDE_BANC} ; le repli s'applique par la source gabarits/flotte/${id}.yaml puis node scripts/compiler-flotte.mjs ; un rejeu réussi inscrit ${courante} comme version mesurée au référentiel` });
  }
  return findings;
}

/** Fichiers de réglages candidats : `settings.json` et `settings.local.json` de chaque racine `~/.claude*`. */
export function reglagesParDefaut() {
  const racines = new Set();
  if (process.env.CLAUDE_CONFIG_DIR) racines.add(process.env.CLAUDE_CONFIG_DIR);
  let entrees = [];
  try { entrees = readdirSync(homedir(), { withFileTypes: true }); } catch { entrees = []; }
  for (const e of entrees) if (e.isDirectory() && /^\.claude/.test(e.name)) racines.add(join(homedir(), e.name));
  const fichiers = [];
  for (const r of racines) for (const n of ["settings.json", "settings.local.json"]) if (existsSync(join(r, n))) fichiers.push(join(r, n));
  return fichiers;
}

/** Versions servies, lues par la fin des transcripts récents. Rend une Map id -> {reponses, derniere}. */
export function lireVersionsServies(dossiers, { jours = JOURS_DEFAUT, maxFichiers = MAX_FICHIERS, maintenant = Date.now() } = {}) {
  const debut = Date.now();
  const limite = maintenant - jours * 86400000;
  const candidats = [];
  for (const d of dossiers) for (const f of fichiersJsonl(d)) {
    let st; try { st = statSync(f); } catch { continue; }
    if (st.mtimeMs >= limite) candidats.push({ f, mtime: st.mtimeMs, taille: st.size });
  }
  candidats.sort((a, b) => b.mtime - a.mtime);
  const retenus = candidats.slice(0, maxFichiers);
  const vues = new Map();
  for (const { f, mtime, taille } of retenus) {
    const n = Math.min(FIN_LUE, taille);
    if (!n) continue;
    const tampon = Buffer.alloc(n);
    let fd;
    try { fd = openSync(f, "r"); readSync(fd, tampon, 0, n, taille - n); } catch { continue; } finally { if (fd !== undefined) closeSync(fd); }
    const lignes = tampon.toString("utf8").split("\n");
    if (n < taille) lignes.shift();
    for (const l of lignes) {
      if (!l.includes('"type":"assistant"')) continue;
      const m = /"model":"([^"]+)"/.exec(l);
      const id = m ? normaliser(m[1]) : null;
      if (!id) continue;
      const e = vues.get(id) || { reponses: 0, derniere: 0 };
      e.reponses += 1;
      e.derniere = Math.max(e.derniere, mtime);
      vues.set(id, e);
    }
  }
  return { vues, fichiers_lus: retenus.length, candidats: candidats.length, duree_ms: Date.now() - debut };
}

const jour = (ms) => (ms ? new Date(ms).toISOString().slice(0, 10) : "?");

/** Le jugement, pur : un référentiel (objet) et les versions servies (Map ou null). */
export function juger(ref, vues, reglages, efforts, { racine } = {}) {
  const findings = [];
  const manques = [];
  if (!ref || typeof ref !== "object") manques.push("référentiel illisible");
  else {
    if (ref.schema !== SCHEMA) manques.push(`schéma « ${ref.schema} » au lieu de « ${SCHEMA} »`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(ref.date || ""))) manques.push("date absente ou hors de la forme AAAA-MM-JJ");
    if (!Array.isArray(ref.sources) || !ref.sources.length) manques.push("aucune source");
    for (const f of FAMILLES) {
      const e = ref.generation_courante && ref.generation_courante[f];
      if (!e || familleDe(normaliser(e.identifiant)) !== f) manques.push(`famille ${f} sans identifiant de sa famille`);
    }
  }
  if (manques.length) findings.push({ regle: "MS1", statut: "FAIL", message: `référentiel incomplet : ${manques.join(" ; ")}` });
  else findings.push({ regle: "MS1", statut: "PASS", message: `référentiel daté du ${ref.date}, ${ref.sources.length} source(s), 4 familles nommées` });

  if (manques.length) findings.push({ regle: "MS2", statut: "SANS_OBJET", message: "référentiel incomplet : les versions servies ne se jugent pas contre lui" });
  else if (!vues || !vues.size) findings.push({ regle: "MS2", statut: "SANS_OBJET", message: "aucune version servie lue dans la fenêtre : rien à confronter au référentiel" });
  else {
    const courante = (f) => (FAMILLES.includes(f) ? normaliser(ref.generation_courante[f].identifiant) : null);
    const declarees = new Set((ref.versions_anterieures || []).map((v) => normaliser(v && v.identifiant)).filter(Boolean));
    const nouvelles = [];
    const anciennes = [];
    for (const [id, e] of vues) {
      const cur = courante(familleDe(id));
      if (id === cur) continue;
      const rang = cur ? comparerVersions(id, cur) : null;
      if (rang !== null && rang < 0) anciennes.push([id, e, declarees.has(id)]);
      else nouvelles.push([id, e, cur ? (rang === null ? "non comparable à la courante" : "plus récente que la courante") : "famille inconnue du référentiel"]);
    }
    for (const [id, e, pourquoi] of nouvelles) findings.push({ regle: "MS2", statut: "FAIL", message: `version servie ${pourquoi} : ${id} (${e.reponses} réponse(s) lues, fichier le plus récent du ${jour(e.derniere)}) ; nouvelle version : re-test de la règle de challenge dû (CONTRAT-INTERFACE.md §4) et référentiel à dater` });
    if (!nouvelles.length) findings.push({ regle: "MS2", statut: "PASS", message: `${vues.size} version(s) servie(s), aucune plus récente que la génération courante : ${[...vues.keys()].sort().join(", ")}` });
    for (const [id, e, declaree] of anciennes) findings.push({ regle: "MS2", statut: "AVERT", message: `version antérieure encore servie${declaree ? "" : ", non déclarée au référentiel"} : ${id} (${e.reponses} réponse(s), fichier le plus récent du ${jour(e.derniere)}) ; une session ou un agent l'épingle par identifiant complet, là où le nom de famille suivrait la version courante` });
  }

  if (Array.isArray(reglages)) {
    if (!reglages.length) findings.push({ regle: "MS4", statut: "SANS_OBJET", message: "aucun réglage de modèle lu dans les racines de configuration" });
    else {
      const voulus = new Set(((ref && ref.reglages_epingles_voulus) || []).map((v) => normaliser(v)).filter(Boolean));
      const epingles = reglages.filter((r) => { const id = normaliser(r.modele); return id && !voulus.has(id); });
      if (!epingles.length) findings.push({ regle: "MS4", statut: "PASS", message: `${reglages.length} réglage(s) de modèle, tous au nom de famille ou épinglage déclaré au référentiel` });
      for (const r of epingles) findings.push({ regle: "MS4", statut: "AVERT", message: `réglage de modèle épinglé par identifiant : « ${r.modele} » dans ${r.fichier} ; la règle du 25/09/2026 (CONTRAT-INTERFACE.md §4) désigne le nom de famille. Remède : mettre « "model": "${familleDe(normaliser(r.modele)) || "opus"}[1m] » dans ce fichier, ou déclarer l'épinglage voulu dans reglages_epingles_voulus du référentiel` });
    }
  }

  if (ref && typeof ref === "object") findings.push(...jugerEffort(ref, efforts));
  if (ref && typeof ref === "object" && racine) findings.push(...jugerRejeu(ref, racine));

  const rt = ref && ref.re_test_regle_de_challenge;
  if (rt && rt.statut === "du") findings.push({ regle: "MS3", statut: "AVERT", message: `re-test de la règle de challenge dû depuis le ${rt.depuis} : ${rt.declencheur} ; protocole : ${rt.protocole}` });
  else findings.push({ regle: "MS3", statut: "PASS", message: rt && rt.clos_par ? `dernier re-test clos par ${rt.clos_par}` : "aucun re-test en attente" });

  return { verdict: findings.some((f) => f.statut === "FAIL") ? "FAIL" : "PASS", findings };
}

function lireArgs(argv) {
  const a = { referentiel: REF_DEFAUT, racine: RACINE_DEFAUT, transcripts: [], reglages: [], modeles: [], jours: JOURS_DEFAUT, json: false, selfTest: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x === "--referentiel") a.referentiel = argv[++i];
    else if (x === "--racine") a.racine = argv[++i];
    else if (x === "--transcripts") a.transcripts.push(argv[++i]);
    else if (x === "--modele") a.modeles.push(argv[++i]);
    else if (x === "--jours") a.jours = Number(argv[++i]);
    else if (x === "--reglages") a.reglages.push(argv[++i]);
    else if (x === "--json") a.json = true;
    else if (x === "--self-test") a.selfTest = true;
    else return { erreur: `option inconnue : ${x}` };
  }
  if (!Number.isFinite(a.jours) || a.jours <= 0) return { erreur: "--jours attend un nombre positif" };
  if (a.transcripts.some((t) => !t) || a.reglages.some((t) => !t) || a.modeles.some((m) => !m) || !a.referentiel || !a.racine) return { erreur: "option sans valeur" };
  return a;
}

export function executer(argv) {
  const a = lireArgs(argv);
  if (a.erreur) return { code: 2, sortie: `${NOM} : ${a.erreur}` };
  let ref = null;
  try { ref = JSON.parse(readFileSync(a.referentiel, "utf8")); } catch { ref = null; }
  let lecture;
  if (a.modeles.length) {
    const vues = new Map();
    for (const m of a.modeles) { const id = normaliser(m); if (id) vues.set(id, { reponses: (vues.get(id)?.reponses || 0) + 1, derniere: Date.now() }); }
    lecture = { vues, source: "--modele", fichiers_lus: 0, candidats: 0, duree_ms: 0, dossiers: [] };
  } else {
    const dossiers = a.transcripts.length ? a.transcripts : racinesParDefaut();
    lecture = { ...lireVersionsServies(dossiers, { jours: a.jours }), source: "transcripts", dossiers };
  }
  const fichiersReglages = a.reglages.length ? a.reglages : reglagesParDefaut();
  const reglages = lireReglagesModele(fichiersReglages);
  const efforts = lireReglagesEffort(fichiersReglages);
  if (!a.reglages.length && process.env.CLAUDE_CODE_EFFORT_LEVEL) efforts.push({ ou: "variable CLAUDE_CODE_EFFORT_LEVEL", cle: null, effort: process.env.CLAUDE_CODE_EFFORT_LEVEL.trim() });
  const { verdict, findings } = juger(ref, lecture.vues, reglages, efforts, { racine: a.racine });
  const versions = [...lecture.vues.entries()].sort((x, y) => y[1].derniere - x[1].derniere)
    .map(([id, e]) => ({ identifiant: id, famille: familleDe(id), reponses: e.reponses, derniere: jour(e.derniere) }));
  const resume = `${NOM} — verdict ${verdict} : ${versions.length} version(s) servie(s) lue(s) sur ${lecture.fichiers_lus} fichier(s) en ${lecture.duree_ms} ms`;
  const rapport = {
    oracle: NOM, version: VERSION, cible: a.referentiel, verdict, resume,
    lecture: { source: lecture.source, dossiers: lecture.dossiers, jours: a.jours, fichiers_lus: lecture.fichiers_lus, candidats: lecture.candidats, duree_ms: lecture.duree_ms },
    versions_servies: versions, findings, non_juge: NON_JUGE,
  };
  const texte = a.json ? JSON.stringify(rapport, null, 1)
    : [resume, `verdict : ${verdict}`, ...findings.map((f) => `  [${f.statut}] ${f.regle} — ${f.message}`)].join("\n");
  return { code: verdict === "FAIL" ? 1 : 0, sortie: texte, rapport };
}

// ---- recette à double sens ---------------------------------------------------------------------
function selfTest() {
  const tmp = mkdtempSync(join(tmpdir(), "modeles-en-service-"));
  const refOk = {
    schema: SCHEMA, date: "2026-09-25",
    sources: [{ quoi: "fixture", ou: "recette", lu_le: "2026-09-25" }],
    generation_courante: {
      fable: { identifiant: "claude-fable-5-1" }, opus: { identifiant: "claude-opus-5-5" },
      sonnet: { identifiant: "claude-sonnet-5" }, haiku: { identifiant: "claude-haiku-4-5" },
    },
    versions_anterieures: [{ identifiant: "claude-opus-5", suivie_par: "claude-opus-5-5" }],
    re_test_regle_de_challenge: { statut: "du", depuis: "2026-09-25", declencheur: "fixture", protocole: "fixture", clos_par: null },
  };
  const ligne = (modele, texte = "ok") => JSON.stringify({ parentUuid: "p", isSidechain: false, message: { model: modele, id: "m", type: "message", role: "assistant", content: [{ type: "text", text: texte }] }, type: "assistant" });
  const dossier = (nom, lignes) => { const d = join(tmp, nom); mkdirSync(join(d, "session", "subagents"), { recursive: true }); writeFileSync(join(d, "session.jsonl"), lignes.join("\n") + "\n"); return d; };
  const vuesDe = (d) => lireVersionsServies([d]).vues;
  const statut = (r, regle) => r.findings.filter((f) => f.regle === regle).map((f) => f.statut);
  const cas = [];
  const verifier = (nom, ok) => cas.push({ nom, ok: !!ok });
  try {
    verifier("vert MS1 : référentiel complet, 4 familles", statut(juger(refOk, new Map()), "MS1")[0] === "PASS");
    verifier("rouge MS1 : référentiel sans source, doit échouer", statut(juger({ ...refOk, sources: [] }, new Map()), "MS1")[0] === "FAIL");
    verifier("rouge MS1 : famille opus portant un identifiant sonnet, doit échouer", statut(juger({ ...refOk, generation_courante: { ...refOk.generation_courante, opus: { identifiant: "claude-sonnet-5" } } }, new Map()), "MS1")[0] === "FAIL");
    const dVert = dossier("vert", [ligne("claude-opus-5-5[1m]"), ligne("claude-haiku-4-5-20251001"), ligne("<synthetic>"), JSON.stringify({ type: "user", message: { role: "user", content: "x" } })]);
    writeFileSync(join(dVert, "session", "subagents", "agent-a.jsonl"), ligne("claude-sonnet-5") + "\n");
    const vVert = vuesDe(dVert);
    verifier("vert MS2 : [1m], instantané daté, <synthetic> et sous-agent normalisés", juger(refOk, vVert).verdict === "PASS" && vVert.has("claude-opus-5-5") && vVert.has("claude-haiku-4-5") && vVert.has("claude-sonnet-5") && vVert.size === 3);
    const dRouge = dossier("rouge", [ligne("claude-opus-5-5"), ligne("claude-opus-6")]);
    const rRouge = juger(refOk, vuesDe(dRouge));
    verifier("rouge MS2 : une version inconnue (claude-opus-6) doit échouer, c'est le déclencheur", rRouge.verdict === "FAIL" && rRouge.findings.some((f) => f.regle === "MS2" && f.statut === "FAIL" && /claude-opus-6/.test(f.message)));
    const rAncienne = juger(refOk, vuesDe(dossier("ancienne", [ligne("claude-opus-5")])));
    verifier("vert MS2 : une version antérieure déclarée est signalée, jamais en échec", rAncienne.verdict === "PASS" && statut(rAncienne, "MS2").includes("AVERT"));
    const rNonDeclaree = juger(refOk, vuesDe(dossier("non-declaree", [ligne("claude-opus-4-8")])));
    verifier("vert MS2 : une version plus ancienne non déclarée (claude-opus-4-8) est signalée, jamais lue comme nouvelle", rNonDeclaree.verdict === "PASS" && rNonDeclaree.findings.some((f) => f.statut === "AVERT" && /non déclarée/.test(f.message)));
    const rFamille = juger(refOk, vuesDe(dossier("famille", [ligne("claude-mythos-5-1")])));
    verifier("rouge MS2 : une famille inconnue du référentiel doit échouer", rFamille.verdict === "FAIL" && rFamille.findings.some((f) => /famille inconnue/.test(f.message)));
    verifier("vert rang : claude-opus-4-8 < claude-opus-5 < claude-opus-5-5, et claude-fable-5-1 > claude-fable-5", comparerVersions("claude-opus-4-8", "claude-opus-5") === -1 && comparerVersions("claude-opus-5", "claude-opus-5-5") === -1 && comparerVersions("claude-fable-5-1", "claude-fable-5") === 1);
    const dCite = dossier("cite", [ligne("claude-opus-5-5", 'je cite "model":"claude-opus-9" dans ma réponse')]);
    const vCite = vuesDe(dCite);
    verifier("vert MS2 : un identifiant cité dans le texte d'une réponse n'est pas lu comme servi", vCite.size === 1 && vCite.has("claude-opus-5-5"));
    verifier("vert MS2 : aucune version lue rend MS2 sans objet, jamais un échec", juger(refOk, new Map()).verdict === "PASS" && statut(juger(refOk, new Map()), "MS2")[0] === "SANS_OBJET");
    verifier("vert MS3 : un re-test dû est dit (AVERT)", statut(juger(refOk, new Map()), "MS3")[0] === "AVERT");
    verifier("vert MS3 : un re-test clos ne se dit plus", statut(juger({ ...refOk, re_test_regle_de_challenge: { statut: "clos", clos_par: "fixture" } }, new Map()), "MS3")[0] === "PASS");
    const fRef = join(tmp, "ref.json");
    writeFileSync(fRef, JSON.stringify(refOk));
    const cli = (args) => spawnSync(process.execPath, [fileURLToPath(import.meta.url), ...args], { encoding: "utf8" });
    const cRouge = cli(["--referentiel", fRef, "--transcripts", dRouge, "--jours", "30", "--json"]);
    let jRouge = null; try { jRouge = JSON.parse(cRouge.stdout); } catch { jRouge = null; }
    verifier("rouge de bout en bout : --referentiel --transcripts --jours --json sur une version inconnue, exit 1", cRouge.status === 1 && jRouge && jRouge.verdict === "FAIL");
    const cVert = cli(["--referentiel", fRef, "--modele", "claude-opus-5-5[1m]", "--json"]);
    let jVert = null; try { jVert = JSON.parse(cVert.stdout); } catch { jVert = null; }
    verifier("vert de bout en bout : --modele sur la génération courante, exit 0", cVert.status === 0 && jVert && jVert.verdict === "PASS");
    verifier("rouge d'usage : une option inconnue rend exit 2", cli(["--inconnue"]).status === 2);
    // MS4 (TF-1560) — le réglage de modèle du poste : nom de famille attendu, identifiant épinglé signalé.
    const reglage = (nom, modele) => { const f = join(tmp, nom + ".json"); writeFileSync(f, JSON.stringify({ model: modele })); return f; };
    const rEp = juger(refOk, new Map(), lireReglagesModele([reglage("epingle", "claude-opus-5-5[1m]")]));
    verifier("rouge MS4 : « claude-opus-5-5[1m] » au réglage du poste est signalé (AVERT), jamais un échec", rEp.verdict === "PASS" && statut(rEp, "MS4")[0] === "AVERT" && rEp.findings.some((f) => f.regle === "MS4" && /opus\[1m\]/.test(f.message)));
    const rFam = juger(refOk, new Map(), lireReglagesModele([reglage("famille", "opus[1m]"), reglage("famille-nue", "sonnet")]));
    verifier("vert MS4 : le nom de famille (opus[1m], sonnet) ne dit rien", statut(rFam, "MS4")[0] === "PASS" && statut(rFam, "MS4").length === 1);
    const rVoulu = juger({ ...refOk, reglages_epingles_voulus: ["claude-opus-5-5"] }, new Map(), lireReglagesModele([reglage("voulu", "claude-opus-5-5[1m]")]));
    verifier("vert MS4 : un épinglage déclaré au référentiel (remède de l'option b) passe", statut(rVoulu, "MS4")[0] === "PASS");
    verifier("vert MS4 : aucun réglage lu rend MS4 sans objet", statut(juger(refOk, new Map(), []), "MS4")[0] === "SANS_OBJET");
    verifier("vert MS4 : sans réglages passés au jugement (appel historique), MS4 ne produit rien", statut(juger(refOk, new Map()), "MS4").length === 0);
    const cEp = cli(["--referentiel", fRef, "--modele", "claude-opus-5-5", "--reglages", reglage("cli", "claude-opus-5-5[1m]"), "--json"]);
    let jEp = null; try { jEp = JSON.parse(cEp.stdout); } catch { jEp = null; }
    verifier("rouge MS4 de bout en bout : --reglages sur un identifiant épinglé, AVERT nommant le fichier, exit 0", cEp.status === 0 && jEp && jEp.findings.some((f) => f.regle === "MS4" && f.statut === "AVERT" && /cli\.json/.test(f.message)));
    // MS5 (TF-1557) — table d'effort par classe, puis effort du poste comparé à l'attendu.
    const table = { date: "2026-10-13", source: "rejeu fixture", famille: "opus", defaut_classe_non_testee: "max",
      classes: [{ classe: "restitution", tache_rejeu: "T1", effort: "high", plancher_mesure: "medium" }, { classe: "pilotage", tache_rejeu: null, effort: "max", plancher_mesure: null }],
      reglage_poste: { attendu: "high", ou: "fixture" } };
    const ms5 = (t, efforts) => juger({ ...refOk, effort_par_classe: t }, new Map(), undefined, efforts).findings.filter((f) => f.regle === "MS5");
    verifier("vert MS5 : table bien formée, poste à l'attendu", ms5(table, [{ ou: "s.json", cle: "claude-opus-5-5", effort: "high" }]).every((f) => f.statut === "PASS"));
    verifier("rouge MS5 : une classe non testée descendue à high sans mesure doit échouer", ms5({ ...table, classes: [...table.classes.slice(0, 1), { classe: "pilotage", tache_rejeu: null, effort: "high" }] }).some((f) => f.statut === "FAIL" && /baisse sans mesure/.test(f.message)));
    verifier("rouge MS5 : un plancher au-dessus de l'effort décidé doit échouer", ms5({ ...table, classes: [{ classe: "restitution", tache_rejeu: "T1", effort: "medium", plancher_mesure: "high" }] }).some((f) => f.statut === "FAIL" && /plancher/.test(f.message)));
    verifier("rouge MS5 : un effort hors de l'échelle (« maximal ») doit échouer", ms5({ ...table, classes: [{ classe: "restitution", tache_rejeu: "T1", effort: "maximal" }] }).some((f) => f.statut === "FAIL"));
    verifier("rouge MS5 : une table sans source doit échouer", ms5({ ...table, source: "" }).some((f) => f.statut === "FAIL" && /source/.test(f.message)));
    const ecart = ms5(table, [{ ou: "s.json", cle: "claude-opus-5-5", effort: "medium" }, { ou: "s.json", cle: "claude-sonnet-5", effort: "low" }]);
    verifier("rouge MS5 : le poste à medium au lieu de high est signalé (AVERT), jamais un échec ; la clé d'une autre famille est ignorée", ecart.some((f) => f.statut === "AVERT" && /« medium »/.test(f.message)) && !ecart.some((f) => /low/.test(f.message)) && !ecart.some((f) => f.statut === "FAIL"));
    verifier("vert MS5 : sans table au référentiel, sans objet", statut(juger(refOk, new Map()), "MS5")[0] === "SANS_OBJET");
    const fEffort = join(tmp, "effort.json");
    writeFileSync(fEffort, JSON.stringify({ model: "opus[1m]", modelSettings: { "claude-opus-5-5": { effortLevel: "medium" } } }));
    verifier("vert MS5 : lireReglagesEffort lit modelSettings.<clé>.effortLevel", JSON.stringify(lireReglagesEffort([fEffort])) === JSON.stringify([{ ou: fEffort, cle: "claude-opus-5-5", effort: "medium" }]));
    const fRef5 = join(tmp, "ref5.json");
    writeFileSync(fRef5, JSON.stringify({ ...refOk, effort_par_classe: table }));
    const c5 = cli(["--referentiel", fRef5, "--modele", "claude-opus-5-5", "--reglages", fEffort, "--json"]);
    let j5 = null; try { j5 = JSON.parse(c5.stdout); } catch { j5 = null; }
    verifier("rouge MS5 de bout en bout : --reglages à medium, AVERT nommant l'attendu, exit 0", c5.status === 0 && j5 && j5.findings.some((f) => f.regle === "MS5" && f.statut === "AVERT" && /attendu « high »/.test(f.message)));
    // MS6 (D-353 (a), TF-3530) — le rejeu par version : un dépôt jetable (jeux, passages, définitions), puis le référentiel avancé d'un cran.
    const racine6 = join(tmp, "racine6");
    const JEUX = ["oracles/banc-metier/verificateur", "oracles/banc-metier/verificateur-recette"];
    const PASSAGES = JEUX.map((j) => `${j}/passage-20261228`);
    for (const j of JEUX) { mkdirSync(join(racine6, j, "passage-20261228"), { recursive: true }); writeFileSync(join(racine6, j, "jeu.json"), "{}"); }
    mkdirSync(join(racine6, "gabarits", "flotte"), { recursive: true });
    writeFileSync(join(racine6, "gabarits", "flotte", "verificateur.yaml"), "id: verificateur\r\nmodele: haiku\r\n");
    const rejeu = { decision: "D-353 (a) fixture", version_mesuree: "claude-haiku-5-5", jeux: JEUX, passages_archives: PASSAGES, repli: { famille: "sonnet", effort: "medium" }, regle: "fixture" };
    const ref6 = (courante, surcharge = {}, agent = {}) => ({ ...refOk, generation_courante: { ...refOk.generation_courante, haiku: { identifiant: courante, courante_depuis: "2026-10-29" } },
      flotte: { agents: [{ id: "verificateur", famille: "haiku", effort: null, rejeu_par_version: { ...rejeu, ...surcharge }, ...agent }, { id: "relecteur", famille: "opus", effort: "high" }] } });
    const ms6 = (ref, r = racine6) => juger(ref, new Map(), undefined, undefined, { racine: r }).findings.filter((f) => f.regle === "MS6");
    const echec6 = (ref, motif, r = racine6) => ms6(ref, r).some((f) => f.statut === "FAIL" && motif.test(f.message));
    const v6 = ms6(ref6("claude-haiku-5-5"));
    verifier("vert MS6 : la version mesurée égale la version courante, la règle passe et nomme l'agent et la version ; l'agent sans rejeu_par_version n'est pas jugé", v6.length === 1 && v6[0].statut === "PASS" && /verificateur/.test(v6[0].message) && /claude-haiku-5-5/.test(v6[0].message));
    const r6 = ms6(ref6("claude-haiku-5-6"));
    verifier("rouge MS6 : la version courante de Haiku avance d'un cran, rejeu dû : l'agent, les 2 versions, les 2 jeux, la commande du banc et le repli sont nommés",
      r6.length === 1 && r6[0].statut === "FAIL" && /^rejeu dû/.test(r6[0].message) && /verificateur/.test(r6[0].message) && /claude-haiku-5-5/.test(r6[0].message) && /claude-haiku-5-6/.test(r6[0].message)
      && JEUX.every((j) => r6[0].message.includes(j)) && r6[0].message.includes(COMMANDE_BANC) && /ramène le rôle à sonnet à medium/.test(r6[0].message) && /compiler-flotte/.test(r6[0].message));
    // L'ouverture de session n'affiche que les 320 premiers caractères d'un échec (`oracles/hook-ouverture.mjs`) : ils portent l'agent, les 2 versions, le repli et les 2 jeux.
    verifier("rouge MS6 : les 320 premiers caractères du message, seuls affichés à l'ouverture, portent l'agent, les 2 versions, le repli et les 2 jeux",
      r6.length === 1 && ((t) => /^rejeu dû : agent verificateur/.test(t) && /claude-haiku-5-5/.test(t) && /claude-haiku-5-6/.test(t) && /ramène le rôle à sonnet à medium/.test(t) && JEUX.every((j) => t.includes(j)))(String(r6[0].message).slice(0, 320)));
    verifier("rouge MS6 : le verdict du jugement entier est FAIL quand le rejeu est dû", juger(ref6("claude-haiku-5-6"), new Map(), undefined, undefined, { racine: racine6 }).verdict === "FAIL");
    const ancien = juger(ref6("claude-haiku-5-6"), new Map());
    verifier("vert MS6 de double sens : le même référentiel avancé, jugé sans racine (appel du code d'avant), ne dit rien de MS6 et passe", ancien.verdict === "PASS" && !ancien.findings.some((f) => f.regle === "MS6"));
    verifier("vert MS6 : aucun agent ne porte rejeu_par_version, MS6 est sans objet", statut(juger({ ...refOk, flotte: { agents: [{ id: "relecteur", famille: "opus" }] } }, new Map(), undefined, undefined, { racine: racine6 }), "MS6")[0] === "SANS_OBJET");
    // Témoins : un champ mal formé est refusé, quel que soit le champ.
    verifier("témoin MS6 : une version mesurée d'une autre famille (claude-sonnet-5-5) est refusée", echec6(ref6("claude-haiku-5-5", { version_mesuree: "claude-sonnet-5-5" }), /version mesurée « claude-sonnet-5-5 »/));
    verifier("témoin MS6 : une version mesurée qui n'est pas un identifiant (« haiku ») est refusée", echec6(ref6("claude-haiku-5-5", { version_mesuree: "haiku" }), /version mesurée « haiku »/));
    verifier("témoin MS6 : un jeu absent du disque est refusé", echec6(ref6("claude-haiku-5-5", { jeux: [JEUX[0], "oracles/banc-metier/inexistant"] }), /inexistant.*absent du disque ou sans jeu\.json/));
    mkdirSync(join(racine6, "oracles", "banc-metier", "sans-jeu"), { recursive: true });
    verifier("témoin MS6 : un dossier de jeu sans jeu.json est refusé", echec6(ref6("claude-haiku-5-5", { jeux: [JEUX[0], "oracles/banc-metier/sans-jeu"] }), /sans-jeu.*sans jeu\.json/));
    verifier("témoin MS6 : un jeu qui remonte hors du dépôt (« .. ») est refusé", echec6(ref6("claude-haiku-5-5", { jeux: ["../" + JEUX[0]] }), /chemin relatif au dépôt/));
    verifier("témoin MS6 : un passage archivé absent est refusé", echec6(ref6("claude-haiku-5-5", { passages_archives: [PASSAGES[0], "oracles/banc-metier/verificateur/passage-19990101"] }), /passage-19990101.*absent du disque/));
    verifier("témoin MS6 : une liste de jeux vide est refusée", echec6(ref6("claude-haiku-5-5", { jeux: [] }), /aucun jeu/));
    verifier("témoin MS6 : un repli sans famille connue (« gpt ») est refusé", echec6(ref6("claude-haiku-5-5", { repli: { famille: "gpt", effort: "medium" } }), /repli sans famille connue/));
    verifier("témoin MS6 : un repli à l'effort hors de l'échelle (« maximal ») est refusé", echec6(ref6("claude-haiku-5-5", { repli: { famille: "sonnet", effort: "maximal" } }), /repli à l'effort « maximal »/));
    verifier("témoin MS6 : une décision absente est refusée", echec6(ref6("claude-haiku-5-5", { decision: "" }), /décision absente/));
    // 2 refus sans témoin, relevés par le test du lecteur du lot (29/12/2026) : la règle absente, et une famille sans version courante au référentiel.
    verifier("témoin MS6 : une règle absente est refusée", echec6(ref6("claude-haiku-5-5", { regle: " " }), /règle absente/));
    verifier("témoin MS6 : une famille sans version courante au référentiel est refusée", (() => { const r = ref6("claude-haiku-5-5"); delete r.generation_courante.haiku; return echec6(r, /famille haiku sans version courante au référentiel/); })());
    verifier("témoin MS6 : rejeu_par_version qui n'est pas un objet est refusé", echec6(ref6("claude-haiku-5-5", {}, { rejeu_par_version: "oui" }), /n'est pas un objet/));
    verifier("témoin MS6 : un champ mal formé n'est jamais lu comme à jour (version mesurée absente, pas de PASS)", !ms6(ref6("claude-haiku-5-5", { version_mesuree: undefined })).some((f) => f.statut === "PASS"));
    // La famille de la définition se compare à celle du référentiel.
    const racineSonnet = join(tmp, "racine6-sonnet");
    cpSync(racine6, racineSonnet, { recursive: true });
    writeFileSync(join(racineSonnet, "gabarits", "flotte", "verificateur.yaml"), "id: verificateur\nmodele: sonnet\neffort: medium\n");
    verifier("rouge MS6 : la définition porte sonnet quand le référentiel dit haiku, l'écart nomme les 2 valeurs", echec6(ref6("claude-haiku-5-5"), /« sonnet ».*« haiku »/, racineSonnet));
    verifier("vert MS6 : la définition à haiku (fins de ligne CRLF) égale le référentiel : aucun échec", !ms6(ref6("claude-haiku-5-5")).some((f) => f.statut === "FAIL"));
    const racineSans = join(tmp, "racine6-sans");
    cpSync(racine6, racineSans, { recursive: true });
    rmSync(join(racineSans, "gabarits", "flotte", "verificateur.yaml"));
    verifier("rouge MS6 : une définition absente est refusée", echec6(ref6("claude-haiku-5-5"), /absente ou sans ligne modele/, racineSans));
    // Le dépôt réel : son référentiel et ses jeux. La version courante est neutralisée, car le rejeu dû se dit par le juge lui-même sans rougir la recette le jour où Haiku avance.
    const refReel = JSON.parse(readFileSync(REF_DEFAUT, "utf8"));
    const agentReel = refReel.flotte.agents.find((x) => x.id === "verificateur");
    const refReelAJour = { ...refReel, generation_courante: { ...refReel.generation_courante, haiku: { ...refReel.generation_courante.haiku, identifiant: agentReel.rejeu_par_version.version_mesuree } } };
    const reel = ms6(refReelAJour, RACINE_DEFAUT);
    verifier("vert MS6 sur le dépôt réel : le rejeu_par_version du verificateur est bien formé (jeux, passages, repli) et sa définition porte la même famille", reel.length === 1 && reel[0].statut === "PASS");
    const readme = readFileSync(join(RACINE_DEFAUT, "oracles", "banc-metier", "README.md"), "utf8");
    verifier("vert MS6 : la commande du banc nommée au message figure à la section « Rejouer » du README du banc", /## Rejouer/.test(readme) && readme.includes("scripts\\banc-metier.mjs jouer oracles\\banc-metier\\explorateur --configurations oracles\\banc-metier\\explorateur\\configurations.json --passage <dossier hors dépôt> --plafond 300 --parallele 5")
      && COMMANDE_BANC.replaceAll("<jeu>", "oracles\\banc-metier\\explorateur") === readme.match(/node <forge-agents>[^\r\n]*banc-metier\.mjs jouer oracles\\banc-metier\\explorateur[^\r\n]*/)[0]);
    // De bout en bout : le référentiel jetable, une racine jetable, une version servie hors fenêtre de transcripts.
    const fRef6 = join(tmp, "ref6-avance.json");
    writeFileSync(fRef6, JSON.stringify(ref6("claude-haiku-5-6")));
    const fRef6Ok = join(tmp, "ref6-a-jour.json");
    writeFileSync(fRef6Ok, JSON.stringify(ref6("claude-haiku-5-5")));
    const fReglage6 = reglage("cli6", "opus[1m]");
    const c6 = cli(["--referentiel", fRef6, "--racine", racine6, "--modele", "claude-opus-5-5", "--reglages", fReglage6, "--json"]);
    let j6 = null; try { j6 = JSON.parse(c6.stdout); } catch { j6 = null; }
    verifier("rouge MS6 de bout en bout : --referentiel avancé et --racine, « rejeu dû » nommant l'agent, exit 1", c6.status === 1 && j6 && j6.verdict === "FAIL" && j6.findings.some((f) => f.regle === "MS6" && f.statut === "FAIL" && /^rejeu dû : agent verificateur/.test(f.message)));
    const c6ok = cli(["--referentiel", fRef6Ok, "--racine", racine6, "--modele", "claude-opus-5-5", "--reglages", fReglage6, "--json"]);
    let j6ok = null; try { j6ok = JSON.parse(c6ok.stdout); } catch { j6ok = null; }
    verifier("vert MS6 de bout en bout : le référentiel à jour passe, exit 0", c6ok.status === 0 && j6ok && j6ok.findings.some((f) => f.regle === "MS6" && f.statut === "PASS"));
    verifier("rouge d'usage : --racine sans valeur rend exit 2", cli(["--racine"]).status === 2);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  for (const c of cas) console.log(`  [${c.ok ? "PASS" : "FAIL"}] ${c.nom}`);
  const ok = cas.filter((c) => c.ok).length;
  console.log(`${NOM} — recette à double sens : ${ok}/${cas.length} PASS`);
  return ok === cas.length ? 0 : 1;
}

const memeFichier = (a, b) => resolve(a).toLowerCase() === resolve(b).toLowerCase();
if (process.argv[1] && memeFichier(fileURLToPath(import.meta.url), process.argv[1])) {
  if (process.argv.includes("--self-test")) process.exit(selfTest());
  const r = executer(process.argv.slice(2));
  console.log(r.sortie);
  process.exit(r.code);
}
