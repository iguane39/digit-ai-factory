#!/usr/bin/env node
/**
 * oracle-astuces.mjs — LE RÉFÉRENTIEL DES ASTUCES « LE SAVIEZ-VOUS ? » SE JUGE AVANT D'ÊTRE SERVI (mandat « boussole au premier tour et
 * astuces » du 30/11/2026, partie B ; décision D-249 (a) ; doctrine : references/BOUSSOLE.md, section 8). Squelette produit par le skill
 * write-an-oracle (scaffold-oracle.mjs, joué sur une copie jetable du registre de quality-oracles), puis durci ici.
 *
 * LE FAIT. Le hook du premier message sert une astuce de `catalogues/astuces.jsonl` sous la boussole, telle quelle, comme une donnée à
 * recopier. Une ligne mal formée n'est jamais servie (scripts/boussole.mjs la saute), une astuce périmée ou à la preuve disparue non plus :
 * sans juge, le catalogue se vide sans bruit, ou sert une phrase trop longue, sans geste, ou porteuse d'un nom de client dans un dépôt public.
 *
 * LES RÈGLES (une ligne = une astuce) :
 *   AS1 schéma : id unique, texte d'une ligne, domaine (claude, factory ou forge-<nom> des forges de la boussole), niveaux (1 à 5, sans
 *       doublon), signal (`toujours` ou `jalon_absent:J-NN` d'un jalon de JALONS), preuve typée, source, verifie_le, et `apport` (voir AS9) ;
 *       aucun autre champ ;
 *   AS2 texte : 45 mots au plus (30 jusqu'au 01/12/2026 ; plafond relevé par D-261 (a) du 01/12/2026, pour que le texte dise l'apport de la
 *       Factory), et il nomme le geste — une phrase à dire entre « », une commande (/clear, --astuces) ou un skill nommé ;
 *   AS3 au moins une astuce `jalon_absent` par famille de jalons (geste, etape, type, forge), lues dans JALONS de scripts/boussole.mjs ;
 *   AS4 au moins une astuce `toujours` ÉLIGIBLE à chaque niveau de 1 à 5 : niveau couvert, vérifiée depuis 90 jours au plus, preuve résolue ;
 *   AS5 preuve résolue hors ligne : `chemin`, un fichier du parc (racine : FORGE_ROOT, sinon le parent du pilot), sans « .. » ; `skill`, un
 *       skill installé (scripts/lib-config-installee.mjs) ; `documentation`, une adresse https et une version « x.y.z » citée ; une astuce
 *       du domaine `claude` a une preuve `documentation` ;
 *   AS6 date de vérification : verifie_le est une date AAAA-MM-JJ réelle, jamais dans le futur ; au-delà de 90 jours, l'astuce n'est plus
 *       servie (avertissement) ;
 *   AS7 aucun nom des tables de la porte de publication (clients, produits) dans le texte, la source ou la preuve : jugé par `anonymiser`
 *       de todo/anonymiser-entrant.mjs, seul lecteur des tables ; aucun nom n'est jamais affiché, seulement compté ;
 *   AS8 graduation (demande du porteur du 01/12/2026) : une astuce `toujours` qui couvre le niveau 5 commence au niveau 4 au plus tôt.
 *       Au niveau 5, à 97/100, la boussole servait « où en suis-je ? », /clear et /compact : toutes les `toujours` couvraient les cinq
 *       niveaux. Un geste de débutant n'est jamais servi à un expert ; une astuce `jalon_absent` en est exemptée, son signal le justifie.
 *   AS9 apport (D-261 (a) du 01/12/2026, retour RP-226 : aucune astuce ne disait ce que la Factory rend de plus que Claude seul) : une astuce
 *       du domaine `factory` ou `forge-<nom>` porte un champ `apport` « livrable : … », « contrôle : … » ou « trace : … » (trois mots au moins
 *       après les deux-points), et son texte reprend cette expression mot pour mot, APRÈS le geste. Une astuce du domaine `claude` n'en porte
 *       pas : son texte dit son bénéfice, l'apport étant celui de la Factory. Que la preuve établisse l'apport se vérifie à l'écriture.
 * Il ne modifie jamais le catalogue, n'exécute aucune commande qu'il cite et n'appelle aucun réseau.
 *
 * Usage : node oracles/oracle-astuces.mjs <catalogue.jsonl> [--aujourd-hui AAAA-MM-JJ]   |   --self-test
 * Exit : 0 PASS ; 1 FAIL ; 2 SKIP (fichier absent ou illisible).
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { JALONS, FORGES } from "../scripts/boussole.mjs";
import { skillsInstalles } from "../scripts/lib-config-installee.mjs";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const PILOT = path.resolve(ICI, "..");
export const ORACLE = "oracle-astuces";
export const VERSION = "1.2.0";
const DOM = "Astuces « Le saviez-vous ? » : référentiel des astuces servies sous la boussole";
export const NON_JUGE = [
  "la justesse de l'astuce sur le fond : qu'un geste fasse bien ce que le texte promet se vérifie à l'écriture, par son auteur, qui date verifie_le",
  "le contenu d'une page de documentation : l'adresse et la version citées sont jugées dans leur forme, la page n'est jamais lue (aucun réseau)",
  "l'égalité de la version citée avec le `claude --version` du poste : la version est celle relevée à l'écriture",
  "l'ordre des astuces : il décide de ce qui est servi, et il appartient à l'auteur du catalogue",
  "AS9 : que la preuve de l'astuce établisse l'apport annoncé (la source relue à l'écriture, par son auteur) ; que le texte d'une astuce claude dise un bénéfice",
];
export const DELAI_JOURS = 90;
/** Le plafond du texte d'une astuce, en mots (D-261 (a) du 01/12/2026 : 45, contre 30 jusqu'alors). */
export const PLAFOND_MOTS = 45;
export const NATURES_APPORT = ["livrable", "contrôle", "trace"];
const CHAMPS = new Set(["id", "texte", "domaine", "niveaux", "signal", "preuve", "source", "verifie_le", "apport"]);
const FAMILLES = [...new Set(JALONS.map((j) => j.famille))];
const IDS_JALONS = new Set(JALONS.map((j) => j.id));

const dateDuJour = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
const dateValide = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s)) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;
const joursEntre = (de, a) => Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`)) / 86400000);
/** Les mots d'un texte : les jetons qui portent une lettre ou un chiffre (« , », :, — ne comptent pas). */
export const mots = (t) => String(t).split(/\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;
/** Le texte nomme-t-il un geste ? Une phrase à dire entre « », une commande (/x ou --x), ou un skill nommé. */
export function gesteNomme(texte, preuve = {}) {
  const t = String(texte);
  if (/«[^»]*[\p{L}\p{N}][^»]*»/u.test(t)) return true;
  if (/(^|[\s(])\/[a-z][a-z-]*\b/.test(t) || /(^|\s)--[a-z][a-z-]*/.test(t)) return true;
  if (/\bskill\s+[a-z0-9][a-z0-9-]*/i.test(t)) return true;
  return preuve?.type === "skill" && typeof preuve.valeur === "string" && t.includes(preuve.valeur);
}
const normaliser = (t) => String(t).toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
/** Où finit le geste nommé, dans l'ordre de `gesteNomme` ; 0 si aucune de ces formes ne le porte. Le texte passé est déjà normalisé. */
export function finGeste(texte, preuve = {}) {
  const t = String(texte);
  const fin = (m) => m.index + m[0].length;
  let m = /«[^»]*[\p{L}\p{N}][^»]*»/u.exec(t);
  if (m) return fin(m);
  m = /(^|[\s(])\/[a-z][a-z-]*\b/.exec(t) || /(^|\s)--[a-z][a-z-]*/.exec(t);
  if (m) return fin(m);
  m = /\bskill\s+[a-z0-9][a-z0-9-]*/i.exec(t);
  if (m) return fin(m);
  if (preuve?.type === "skill" && typeof preuve.valeur === "string") { const i = t.indexOf(normaliser(preuve.valeur)); if (i >= 0) return i + preuve.valeur.length; }
  return 0;
}

/** AS9 : l'apport d'une astuce factory ou forge est-il écrit, de forme valide, et dit par le texte après le geste ? Rend null, ou le motif. */
export function motifApport(a) {
  const dom = a?.domaine;
  const factoryOuForge = dom === "factory" || (typeof dom === "string" && /^forge-/.test(dom));
  const ap = a?.apport;
  if (dom === "claude") return ap === undefined ? null : "apport sur une astuce du domaine claude : l'apport est celui de la Factory, une astuce claude dit son bénéfice dans son texte";
  if (!factoryOuForge) return null;
  if (typeof ap !== "string" || !ap.trim()) return "apport absent : une astuce factory ou forge dit, après le geste, le livrable, le contrôle ou la trace que la Factory ajoute (champ `apport`)";
  const m = /^(livrable|contrôle|trace) : (.+)$/u.exec(ap.trim());
  if (!m) return `apport mal formé « ${ap} » : attendu « livrable : … », « contrôle : … » ou « trace : … »`;
  const expression = normaliser(m[2]);
  if (mots(expression) < 3) return "apport trop court : trois mots au moins après les deux-points, qui disent ce que la Factory ajoute";
  if (typeof a.texte !== "string") return null;
  const t = normaliser(a.texte);
  const i = t.indexOf(expression);
  if (i < 0) return `le texte ne dit pas l'apport « ${m[2].trim()} » mot pour mot`;
  if (i < finGeste(t, a.preuve)) return "l'apport se dit après le geste, pas avant lui";
  return null;
}
const racineParc = (env) => env.FORGE_ROOT || path.dirname(PILOT);

/** La preuve se résout-elle hors ligne ? Rend null, ou le motif de l'échec. */
export function motifPreuve(a, env = process.env) {
  const p = a?.preuve;
  if (!p || typeof p !== "object" || Array.isArray(p)) return "preuve absente ou non objet";
  const v = typeof p.valeur === "string" ? p.valeur.trim() : "";
  if (!v) return "preuve sans valeur";
  if (p.type === "chemin") {
    if (/(^|[\\/])\.\.([\\/]|$)/.test(v) || path.isAbsolute(v)) return `chemin hors du parc : ${v}`;
    return fs.existsSync(path.join(racineParc(env), v)) ? null : `chemin introuvable sous la racine du parc : ${v}`;
  }
  if (p.type === "skill") {
    const d = skillsInstalles(env).chemin;
    if (!/^[a-z0-9][a-z0-9-]*$/i.test(v)) return `nom de skill invalide : ${v}`;
    return d && fs.existsSync(path.join(d, v, "SKILL.md")) ? null : `skill non installé sur ce poste : ${v}`;
  }
  if (p.type === "documentation") {
    let u = null; try { u = new URL(v); } catch { /* jugé ci-dessous */ }
    if (!u || u.protocol !== "https:" || !u.hostname.includes(".")) return `adresse de documentation mal formée : ${v}`;
    if (!/^\d+\.\d+\.\d+$/.test(String(p.version || ""))) return "documentation sans version « x.y.z » relevée par `claude --version`";
    return null;
  }
  return `type de preuve inconnu : ${p.type} (attendu chemin, skill ou documentation)`;
}

/**
 * La preuve se juge-t-elle sur CE poste ? Rend null, ou ce qui manque au poste, pas à l'astuce : la forge que le chemin nomme n'est pas dans le parc, ou
 * aucun dossier de skills n'y est installé. Le fait (TF-3427) : sur la machine hébergée, qui ne clone que le pilot et 2 forges et n'installe aucun skill,
 * 18 preuves sur 40 rendaient AS5 en échec du 14/12 au 24/12/2026, pour un catalogue vert sur les postes. Seule une forge CONNUE de la boussole compte :
 * un premier dossier inconnu reste « chemin introuvable ». Un skill absent d'un dossier de skills présent reste « non installé ».
 */
export function preuveHorsDuPoste(a, env = process.env) {
  const p = a?.preuve;
  const v = p && typeof p === "object" && typeof p.valeur === "string" ? p.valeur.trim() : "";
  if (!v) return null;
  if (p.type === "chemin") {
    const segments = v.split(/[\\/]/);
    const forge = /^digit-ai-forge-(.+)$/.exec(segments[0])?.[1];
    if (segments.length < 2 || !forge || !FORGES.includes(forge)) return null;
    return fs.existsSync(path.join(racineParc(env), segments[0])) ? null : `forge ${segments[0]} absente du parc`;
  }
  if (p.type === "skill") {
    const d = skillsInstalles(env).chemin;
    return d && fs.existsSync(d) ? null : "aucun dossier de skills installés sur ce poste";
  }
  return null;
}

/** Les noms des tables trouvés dans un texte, comptés et jamais rendus ; null si les tables sont introuvables. */
async function nomsDesTables(textes) {
  let anonymiser;
  try { ({ anonymiser } = await import("../todo/anonymiser-entrant.mjs")); } catch { return null; }
  try {
    let n = 0;
    for (const t of textes) { if (!t) continue; const r = anonymiser(String(t)); n += (r.remplaces || []).length + (r.refuses || []).length; }
    return n;
  } catch { return null; }
}

/** Juge un catalogue (texte JSONL). Rend { verdict, findings, non_juge }. */
export async function juger(texte, { fichier = "catalogue", aujourdhui = dateDuJour(), env = process.env } = {}) {
  const findings = [];
  const ko = (regle, msg, ligne, sev = "bloquant") => findings.push({ sev, regle, msg, where: ligne ? `${path.basename(fichier)}:${ligne}` : path.basename(fichier) });
  const astuces = [];
  const ids = new Set();
  const horsDuPoste = [];
  String(texte).split(/\r?\n/).forEach((brut, i) => {
    const n = i + 1;
    if (!brut.trim()) return;
    let a;
    try { a = JSON.parse(brut); } catch { ko("AS1", "ligne illisible (JSON invalide)", n); return; }
    if (!a || typeof a !== "object" || Array.isArray(a)) { ko("AS1", "ligne qui n'est pas un objet", n); return; }
    const etiquette = typeof a.id === "string" ? a.id : `ligne ${n}`;
    for (const k of Object.keys(a)) if (!CHAMPS.has(k)) ko("AS1", `${etiquette} : champ inconnu « ${k} »`, n);
    if (typeof a.id !== "string" || !/^[A-Z][A-Z0-9]*-[A-Z0-9-]+$/.test(a.id)) ko("AS1", `${etiquette} : id absent ou mal formé (attendu par exemple AST-J17)`, n);
    else if (ids.has(a.id)) ko("AS1", `${a.id} : id en double`, n); else ids.add(a.id);
    if (typeof a.texte !== "string" || !a.texte.trim() || /[\r\n]/.test(a.texte)) ko("AS1", `${etiquette} : texte absent ou sur plusieurs lignes`, n);
    const domaineOk = a.domaine === "claude" || a.domaine === "factory" || (typeof a.domaine === "string" && /^forge-/.test(a.domaine) && FORGES.includes(a.domaine.slice(6)));
    if (!domaineOk) ko("AS1", `${etiquette} : domaine « ${a.domaine} » hors liste (claude, factory, forge-<nom> d'une des 13 forges)`, n);
    const niveauxOk = Array.isArray(a.niveaux) && a.niveaux.length > 0 && a.niveaux.every((x) => Number.isInteger(x) && x >= 1 && x <= 5) && new Set(a.niveaux).size === a.niveaux.length;
    if (!niveauxOk) ko("AS1", `${etiquette} : niveaux absents ou hors de 1 à 5 (${JSON.stringify(a.niveaux)})`, n);
    const m = /^jalon_absent:(J-\d{2})$/.exec(String(a.signal || ""));
    if (!(a.signal === "toujours" || (m && IDS_JALONS.has(m[1])))) ko("AS1", `${etiquette} : signal « ${a.signal} » hors liste (toujours, jalon_absent:J-NN d'un jalon de la boussole)`, n);
    if (typeof a.source !== "string" || !a.source.trim()) ko("AS1", `${etiquette} : source absente`, n);
    if (typeof a.texte === "string") {
      if (mots(a.texte) > PLAFOND_MOTS) ko("AS2", `${etiquette} : ${mots(a.texte)} mots, ${PLAFOND_MOTS} au plus`, n);
      if (!gesteNomme(a.texte, a.preuve)) ko("AS2", `${etiquette} : le texte ne nomme aucun geste (phrase entre « », commande ou skill)`, n);
    }
    const motifAp = motifApport(a);
    if (motifAp) ko("AS9", `${etiquette} : ${motifAp}`, n);
    const horsPoste = preuveHorsDuPoste(a, env);
    const motif = horsPoste ? null : motifPreuve(a, env);
    if (horsPoste) horsDuPoste.push(`${etiquette} (${horsPoste})`);
    if (motif) ko("AS5", `${etiquette} : ${motif}`, n);
    if (a.domaine === "claude" && a.preuve?.type !== "documentation") ko("AS5", `${etiquette} : une astuce du domaine claude cite sa page de documentation et la version de Claude Code`, n);
    let frais = false;
    if (!dateValide(a.verifie_le)) ko("AS6", `${etiquette} : verifie_le « ${a.verifie_le} » n'est pas une date AAAA-MM-JJ réelle`, n);
    else if (joursEntre(a.verifie_le, aujourdhui) < 0) ko("AS6", `${etiquette} : verifie_le ${a.verifie_le} est dans le futur`, n);
    else if (joursEntre(a.verifie_le, aujourdhui) > DELAI_JOURS) ko("AS6", `${etiquette} : vérifiée il y a ${joursEntre(a.verifie_le, aujourdhui)} jours, plus servie au-delà de ${DELAI_JOURS} : la revérifier, puis dater verifie_le`, n, "avertissement");
    else frais = true;
    if (niveauxOk && a.signal === "toujours" && a.niveaux.includes(5) && Math.min(...a.niveaux) < 4)
      ko("AS8", `${etiquette} : astuce « toujours » servie au niveau 5 dès le niveau ${Math.min(...a.niveaux)} : un geste de débutant n'est jamais servi à un expert ; la borner aux niveaux 1 à 4, ou écrire une astuce d'expert (niveaux 4 et 5)`, n);
    astuces.push({ a, n, eligible: niveauxOk && frais && !motif && a.signal === "toujours" });
  });
  if (!astuces.length) ko("AS1", "catalogue vide : aucune astuce");
  // AS3 : une astuce jalon_absent par famille de jalons.
  const familleDe = new Map(JALONS.map((j) => [j.id, j.famille]));
  const couvertes = new Set(astuces.map(({ a }) => /^jalon_absent:(J-\d{2})$/.exec(String(a.signal || ""))?.[1]).filter(Boolean).map((id) => familleDe.get(id)));
  for (const f of FAMILLES) if (!couvertes.has(f)) ko("AS3", `aucune astuce jalon_absent pour la famille de jalons « ${f} »`);
  // AS4 : une astuce toujours éligible à chaque niveau.
  for (let niveau = 1; niveau <= 5; niveau++) if (!astuces.some(({ a, eligible }) => eligible && a.niveaux.includes(niveau))) ko("AS4", `aucune astuce « toujours » éligible au niveau ${niveau} (niveau couvert, vérifiée depuis ${DELAI_JOURS} jours au plus, preuve résolue)`);
  // AS7 : aucun nom des tables de la porte de publication.
  const nonJuge = [...NON_JUGE];
  if (horsDuPoste.length) nonJuge.push(`AS5 non jouée pour ${horsDuPoste.length} preuve(s) que ce poste ne peut pas résoudre, tenue(s) pour résolue(s) dans AS4 : ${horsDuPoste.slice(0, 6).join(" ; ")}${horsDuPoste.length > 6 ? ` ; et ${horsDuPoste.length - 6} autre(s)` : ""}`);
  const n7 = await nomsDesTables(astuces.flatMap(({ a }) => [a.texte, a.source, a.preuve?.valeur]));
  if (n7 === null) nonJuge.push("AS7 non jouée : tables de pseudonymisation introuvables (canal confidentiel absent) — aucun nom n'a pu être cherché");
  else if (n7 > 0) ko("AS7", `${n7} occurrence(s) d'un nom des tables de la porte de publication (clients ou produits) : le nom n'est pas affiché ; le retrouver par todo/anonymiser-entrant.mjs et l'écarter`);
  const verdict = findings.some((f) => f.sev === "bloquant") ? "FAIL" : "PASS";
  return { verdict, astuces: astuces.length, findings, non_juge: nonJuge };
}

// ---- Recette à double sens : vert, rouge par règle, et le même défaut rangé sous une autre catégorie (R11) -----------------------------
const FIXTURES = path.join(ICI, "fixtures");
async function selfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "oracle-astuces-"));
  const skills = path.join(tmp, "skills");
  fs.mkdirSync(path.join(skills, "ou-en-suis-je"), { recursive: true });
  fs.writeFileSync(path.join(skills, "ou-en-suis-je", "SKILL.md"), "---\nname: ou-en-suis-je\n---\n", "utf8");
  const tables = path.join(tmp, "tables");
  fs.mkdirSync(tables, { recursive: true });
  fs.writeFileSync(path.join(tables, "clients.json"), JSON.stringify({ noms: ["Zorglubia"], pseudonymes: { Zorglubia: "Client-Z" } }), "utf8");
  fs.writeFileSync(path.join(tables, "produits.json"), JSON.stringify({ produits: { Plumeria: "Produit-99" } }), "utf8");
  const env = { ...process.env, FORGE_SKILLS_INSTALLES: skills, FORGE_NOMS_INTERDITS: path.join(tables, "clients.json"), FORGE_PRODUITS_PSEUDO: path.join(tables, "produits.json") };
  delete env.FORGE_ROOT;
  // La recette pose les variables pour elle-même (l'anonymiseur lit l'environnement du processus), puis les rend.
  const avant = Object.fromEntries(["FORGE_SKILLS_INSTALLES", "FORGE_NOMS_INTERDITS", "FORGE_PRODUITS_PSEUDO"].map((k) => [k, process.env[k]]));
  Object.assign(process.env, { FORGE_SKILLS_INSTALLES: env.FORGE_SKILLS_INSTALLES, FORGE_NOMS_INTERDITS: env.FORGE_NOMS_INTERDITS, FORGE_PRODUITS_PSEUDO: env.FORGE_PRODUITS_PSEUDO });
  const AUJ = "2026-11-30";
  const lire = (nom) => fs.readFileSync(path.join(FIXTURES, nom), "utf8");
  const regles = (r) => [...new Set(r.findings.filter((f) => f.sev === "bloquant").map((f) => f.regle))].sort().join(",");
  const cas = [];
  const verte = await juger(lire("astuces-verte.jsonl"), { aujourdhui: AUJ, env });
  cas.push([verte.verdict === "PASS" && !verte.findings.length, `verte (fixtures/astuces-verte.jsonl) → PASS sans constat (${verte.verdict} ${JSON.stringify(verte.findings.slice(0, 2))})`]);
  const rouge = await juger(lire("astuces-rouge.jsonl"), { aujourdhui: AUJ, env });
  cas.push([rouge.verdict === "FAIL" && regles(rouge) === "AS1,AS2,AS3,AS4,AS5,AS6,AS7,AS8,AS9", `rouge (fixtures/astuces-rouge.jsonl) → FAIL sur les 9 règles (${regles(rouge)})`]);
  const autre = await juger(lire("astuces-autre-categorie.jsonl"), { aujourdhui: AUJ, env });
  cas.push([autre.verdict === "FAIL" && regles(autre) === regles(rouge), `autre catégorie (mêmes défauts, autres domaines) → le verdict de la rouge (${regles(autre)})`]);
  // Une règle à la fois : la verte, défaite d'un seul défaut, rend FAIL sur cette règle et elle seule.
  const lignesVertes = lire("astuces-verte.jsonl").trim().split("\n").map((l) => JSON.parse(l));
  const sans = (filtre) => lignesVertes.filter(filtre).map((x) => JSON.stringify(x)).join("\n");
  const avec = (id, change) => lignesVertes.map((x) => JSON.stringify(x.id === id ? { ...x, ...change } : x)).join("\n");
  const un = async (nom, t, attendu) => { const r = await juger(t, { aujourdhui: AUJ, env }); cas.push([r.verdict === "FAIL" && regles(r) === attendu, `rouge ${nom} → FAIL ${attendu} seul (${regles(r)})`]); };
  // Le plafond de D-261 (a) du 01/12/2026 : 45 mots passent, 46 échouent (l'apport reste dit, après le geste : seule AS2 est en défaut).
  const texteT1 = lignesVertes.find((x) => x.id === "V-T1").texte;
  const rempli = (total) => `${texteT1} ${"mot ".repeat(total - mots(texteT1)).trim()}`;
  await un("46 mots", avec("V-T1", { texte: rempli(46) }), "AS2");
  const a45 = await juger(avec("V-T1", { texte: rempli(45) }), { aujourdhui: AUJ, env });
  cas.push([mots(rempli(45)) === 45 && a45.verdict === "PASS" && !a45.findings.length, `45 mots (le plafond) → PASS sans constat (${mots(rempli(45))} mots, ${a45.verdict} ${JSON.stringify(a45.findings.slice(0, 2))})`]);
  await un("texte sans geste nommé", avec("V-T1", { texte: "Une réponse courte se demande en tête de message, avec une ligne de source." }), "AS2");
  await un("famille « forge » sans astuce jalon_absent", sans((x) => x.id !== "V-J23"), "AS3");
  await un("aucune astuce « toujours » au niveau 4", avec("V-T1", { niveaux: [1, 2, 3] }), "AS4");
  await un("astuce de débutant servie au niveau 5 (« vite : » des niveaux 1 à 5)", avec("V-T1", { niveaux: [1, 2, 3, 4, 5] }), "AS8");
  await un("astuce « toujours » des niveaux 3 à 5", avec("V-E1", { niveaux: [3, 4, 5] }), "AS8");
  await un("niveau 4 couvert par une astuce périmée seulement", avec("V-T1", { verifie_le: "2026-08-01" }), "AS4");
  await un("chemin introuvable", avec("V-J14", { preuve: { type: "chemin", valeur: "digit-ai-factory/references/DISPARU.md" } }), "AS5");
  await un("skill non installé", avec("V-J07", { preuve: { type: "skill", valeur: "skill-inexistant" } }), "AS5");
  // TF-3427 : ce qui manque au POSTE n'est pas un défaut de l'astuce. Parc jetable où le pilot est là et la forge nommée absente, puis poste sans dossier de skills.
  const parcNu = path.join(tmp, "parc-nu");
  fs.mkdirSync(path.join(parcNu, "digit-ai-factory", "references"), { recursive: true });
  for (const f of ["ETAPES-RUN.md", "ACCUEIL.md", "CARTE-FORGES.json", "NIVEAUX.md"]) fs.writeFileSync(path.join(parcNu, "digit-ai-factory", "references", f), "", "utf8");
  const envNu = { ...env, FORGE_ROOT: parcNu };
  const preuveForge = avec("V-J23", { preuve: { type: "chemin", valeur: "digit-ai-forge-data/README.md" } });
  const forgeAbsente = await juger(preuveForge, { aujourdhui: AUJ, env: envNu });
  cas.push([forgeAbsente.verdict === "PASS" && !forgeAbsente.findings.length && forgeAbsente.non_juge.some((x) => /AS5 non jouée pour 1 preuve/.test(x) && /forge digit-ai-forge-data absente du parc/.test(x)),
    `vert forge absente du parc → PASS, AS5 dite non jouée au non_juge (${forgeAbsente.verdict} ${JSON.stringify(forgeAbsente.findings.slice(0, 1))})`]);
  fs.mkdirSync(path.join(parcNu, "digit-ai-forge-data"), { recursive: true });
  const forgePresente = await juger(preuveForge, { aujourdhui: AUJ, env: envNu });
  cas.push([forgePresente.verdict === "FAIL" && regles(forgePresente) === "AS5", `rouge forge présente, fichier absent → FAIL AS5 seul (${regles(forgePresente)})`]);
  const depotInconnu = await juger(avec("V-J23", { preuve: { type: "chemin", valeur: "depot-inconnu/README.md" } }), { aujourdhui: AUJ, env: envNu });
  cas.push([depotInconnu.verdict === "FAIL" && regles(depotInconnu) === "AS5", `rouge premier dossier qui n'est pas une forge de la boussole → FAIL AS5 seul (${regles(depotInconnu)})`]);
  const sansSkills = await juger(lire("astuces-verte.jsonl"), { aujourdhui: AUJ, env: { ...env, FORGE_SKILLS_INSTALLES: path.join(tmp, "skills-absents") } });
  cas.push([sansSkills.verdict === "PASS" && !sansSkills.findings.length && sansSkills.non_juge.some((x) => /AS5 non jouée pour 1 preuve/.test(x) && /aucun dossier de skills/.test(x)),
    `vert poste sans dossier de skills → PASS, AS5 dite non jouée au non_juge (${sansSkills.verdict} ${JSON.stringify(sansSkills.findings.slice(0, 1))})`]);
  await un("documentation sans version", avec("V-C1", { preuve: { type: "documentation", valeur: "https://code.claude.com/docs/en/commands" } }), "AS5");
  await un("date dans le futur", avec("V-J07", { verifie_le: "2027-01-01" }), "AS6");
  await un("nom de client des tables dans le texte", avec("V-J07", { texte: "Dites « Où en suis-je ? » comme chez Zorglubia : le skill ou-en-suis-je rend un niveau sur cinq et vos jalons prouvés sur tous vos projets." }), "AS7");
  await un("champ inconnu", avec("V-J07", { url: "https://exemple.fr" }), "AS1");
  // AS9 (D-261 (a)) : l'apport d'une astuce factory ou forge, un défaut à la fois.
  await un("astuce factory sans apport", avec("V-T1", { apport: undefined }), "AS9");
  await un("astuce forge avec un apport vide", avec("V-J23", { apport: "" }), "AS9");
  await un("apport d'une nature inconnue (« bénéfice : … »)", avec("V-T1", { apport: "bénéfice : une ligne de source" }), "AS9");
  await un("apport de moins de trois mots", avec("V-T1", { apport: "trace : une source" }), "AS9");
  await un("apport que le texte ne dit pas", avec("V-T1", { apport: "trace : un journal chiffré de toutes vos sessions" }), "AS9");
  await un("apport dit avant le geste", avec("V-J14", { texte: "Un journal du run dès l'ouverture s'obtient en disant « Je veux créer un produit : … » pour ouvrir un run complet.", apport: "trace : un journal du run dès l'ouverture" }), "AS9");
  await un("apport posé sur une astuce du domaine claude", avec("V-C1", { apport: "trace : une ligne de plus" }), "AS9");
  // Vert à 90 jours, avertissement sans échec à 91 (l'astuce cesse d'être servie, le catalogue reste valide).
  const a90 = await juger(avec("V-C1", { verifie_le: "2026-09-01" }), { aujourdhui: AUJ, env });
  const a91 = await juger(avec("V-J07", { verifie_le: "2026-08-31" }), { aujourdhui: AUJ, env });
  cas.push([a90.verdict === "PASS" && !a90.findings.length && a91.verdict === "PASS" && a91.findings.some((f) => f.regle === "AS6" && f.sev === "avertissement"),
    "à 90 jours : PASS sans constat ; à 91 jours : PASS avec l'avertissement AS6 (l'astuce n'est plus servie)"]);
  // Le nom des tables n'est jamais affiché, et des tables introuvables se déclarent au non_juge.
  cas.push([!JSON.stringify(rouge).includes("Zorglubia") && !JSON.stringify(rouge).includes("Plumeria"), "AS7 : aucun nom des tables n'apparaît dans la sortie"]);
  process.env.FORGE_NOMS_INTERDITS = path.join(tables, "absente.json");
  const sansTables = await juger(lire("astuces-verte.jsonl"), { aujourdhui: AUJ, env: { ...env, FORGE_NOMS_INTERDITS: path.join(tables, "absente.json") } });
  cas.push([sansTables.verdict === "PASS" && sansTables.non_juge.some((x) => /AS7 non jouée/.test(x)), "tables introuvables : AS7 déclarée non jouée au non_juge, jamais un PASS muet sur elle"]);
  // Le point d'entrée réel : exit 0, 1, 2.
  const cli = (f) => spawnSync(process.execPath, [fileURLToPath(import.meta.url), f, "--aujourd-hui", AUJ], { encoding: "utf8", env: { ...env, FORGE_NOMS_INTERDITS: path.join(tables, "clients.json") } });
  const c0 = cli(path.join(FIXTURES, "astuces-verte.jsonl")), c1 = cli(path.join(FIXTURES, "astuces-rouge.jsonl")), c2 = cli(path.join(tmp, "absent.jsonl"));
  cas.push([c0.status === 0 && c1.status === 1 && c2.status === 2 && /"verdict":"SKIP"/.test(c2.stdout) && /"motif"/.test(c2.stdout), `point d'entrée : verte exit ${c0.status}, rouge exit ${c1.status}, fichier absent exit ${c2.status} (SKIP motivé)`]);
  for (const [k, v] of Object.entries(avant)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  fs.rmSync(tmp, { recursive: true, force: true });
  let pass = 0, fail = 0;
  for (const [ok, glose] of cas) { console.log(`  [${ok ? "PASS" : "FAIL"}] ${glose}`); ok ? pass++ : fail++; }
  console.log(`\noracle-astuces : ${pass} PASS, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
}

const EST_CLI = Boolean(process.argv[1]) && path.resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();
if (EST_CLI) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) await selfTest();
  const file = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--aujourd-hui");
  const iA = args.indexOf("--aujourd-hui");
  const aujourdhui = iA >= 0 ? args[iA + 1] : dateDuJour();
  // Contrat commun (TF-1447) : tout SKIP porte `motif`, la raison pour laquelle rien n'est jugé.
  const out = (verdict, findings, nj, code, motif, plus = {}) => {
    process.stdout.write(JSON.stringify({ oracle: ORACLE, version: VERSION, domaine: DOM, artefact: file || null, verdict, ...(verdict === "SKIP" ? { motif } : {}), ...plus, findings, non_juge: nj }) + "\n");
    process.exit(code);
  };
  if (!file || !fs.existsSync(file)) out("SKIP", [], NON_JUGE, 2, "fichier absent : " + (file || "(aucun argument)"));
  let texte = "";
  try { texte = fs.readFileSync(file, "utf8"); } catch (e) { out("SKIP", [], NON_JUGE, 2, `fichier illisible : ${e.message}`); }
  const r = await juger(texte, { fichier: file, aujourdhui });
  out(r.verdict, r.findings, r.non_juge, r.verdict === "PASS" ? 0 : 1, null, { astuces: r.astuces });
}
