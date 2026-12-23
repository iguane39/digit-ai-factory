#!/usr/bin/env node
/**
 * lib-skills-cites.mjs — reconnaître un skill CITÉ dans un texte, et dire où il existe (TF-3258, TF-3259).
 *
 * LE FAIT, le 16/12/2026. Dix skills cités par des skills de la Factory (clarifie-une-idee, impeccable,
 * write-a-skill, regarde-une-video…) ne vivaient que dans le compte claude.ai du porteur : sur son poste, ils
 * paraissaient présents (`~/.claude/plugins/synced`, « My Uploads »), et un apprenant a vu l'exercice G17
 * échouer faute de clarifie-une-idee. Aucun contrôle ne confrontait un nom cité à un skill versionné. Deux
 * consommateurs partagent ce module : la règle K14 d'`oracle-skills.mjs` (un skill nommé dans un SKILL.md d'une
 * forge existe dans une forge) et `oracle-skills-formation.mjs` (un skill cité par un livrable de formation
 * existe dans la version stable installée chez les apprenants). Une seule détection, pour que les deux ne
 * divergent jamais sur ce qu'est une citation.
 *
 * UNE CITATION SE RECONNAÎT À SA FORME, JAMAIS À UN MOT EN ACCENTS GRAVES. Mesure du 16/12/2026 sur les 53
 * SKILL.md des forges : « skill » suivi d'un nom nu rend 109 occurrences dont 107 de prose (« ce skill ne… »),
 * une flèche suivie d'un mot nu en rend 225 dont 137 hors de tout skill (« → node », « → le », « → handoff »).
 * Les formes retenues, et leur force :
 *   FLECHE    `→ \`nom\`` (forte) — une flèche puis un nom en accents graves (« Règles de design → `impeccable` ») ;
 *   FLECHE    `→ nom` fermé par `)`, `,`, `;`, un point final ou la fin de ligne (faible) — « (→ clarifie-une-idee) » ;
 *   SKILL     `skill \`nom\`` et ses listes (`skills \`a\`, \`b\` et \`c\``), ou `\`nom\` skill` (forte) ;
 *   COMMANDE  `/nom` en tête de mot, hors chemin (`/mnt/…`, `/tokens.css`) (faible).
 * Une forme FAIBLE ne retient un mot simple (sans tiret ni espace de noms) que s'il se résout : un mot nu
 * après une flèche est de la prose (« → refus, », « (→ exigence) »), une commande d'un seul mot peut être un
 * chemin (`/areas`) ou un déclencheur du lexique (« /barre … »). Mesure : 9 mots simples non résolus sur 9
 * étaient de la prose ou un chemin. Un nom retenu compte au moins 3 caractères (son espace de noms, au moins 2) :
 * le seul candidat plus court mesuré était une valeur de verdict (« → `ok` »).
 *
 * OÙ UN NOM SE RÉSOUT, dans cet ordre :
 *   forge             un skill d'une forge (`digit-ai-forge-*`, sous `.claude/skills/` ou `skills/`, mêmes chemins
 *                     qu'`oracle-skills`) — ou de la version stable, quand c'est elle que l'on désigne pour racine ;
 *   integre           une commande ou un skill intégré à Claude Code (table de donnée, page de référence datée) ;
 *   externe           un skill ou un plugin légitimement externe (skills d'Anthropic, superpowers) déclaré dans la
 *                     table de donnée `oracles/skills-externes.json`, datée et sourcée (loi n° 4) ;
 *   artefact          un nom qui désigne autre chose qu'un skill et qui existe : une forge (`forge-audit`), un oracle
 *                     ou un script (`oracle-slop`, `oracle-judge`) sous `oracles/`, `scripts/` ou les `scripts/` d'un skill.
 * Ce module ne lit JAMAIS `~/.claude/skills` ni `~/.claude/plugins/synced` : la présence sur le poste qui juge
 * n'est pas une preuve, c'est exactement le défaut du 16/12/2026.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));

/** Les deux conventions de rangement des skills dans une forge — les mêmes qu'`oracle-skills.mjs` (`SOUS_CHEMINS`),
 *  dont la recette vérifie que les deux énumérations rendent les mêmes noms. */
export const SOUS_CHEMINS_SKILLS = [join(".claude", "skills"), "skills"];
/** La table de donnée des noms légitimement hors des forges, à côté de ce module. */
export const TABLE_EXTERNES = join(ICI, "skills-externes.json");
export const FORMAT_TABLE = "pilot/skills-externes@1";
/** La table lue par défaut : `FORGE_TABLE_SKILLS_EXTERNES` désigne une table de recette (même usage que
 *  `FORGE_TABLE_CONSOMMATEURS`), sinon celle du pilot. */
export const tableExternesParDefaut = (env = process.env) => (env.FORGE_TABLE_SKILLS_EXTERNES ? resolve(env.FORGE_TABLE_SKILLS_EXTERNES) : TABLE_EXTERNES);

// Un nom de skill : minuscules, chiffres et tirets, commençant par une lettre ; un espace de noms de plugin facultatif
// (`superpowers:brainstorming`). Les longueurs minimales se jugent après coup (`nomRetenu`).
const SEGMENT = "[a-z][a-z0-9]*(?:-[a-z0-9]+)*";
const NOM = `(?:[a-z][a-z0-9]+(?:-[a-z0-9]+)*:)?${SEGMENT}`;
// Rien de collé après un nom nu : ni lettre (accentuée comprise), ni chiffre, ni tiret, ni barre (chemin), ni
// extension (`.css`), ni deux-points suivi d'une lettre.
const APRES_NOM_NU = "(?![\\p{L}\\p{N}_/-]|[.:][\\p{L}\\p{N}])";

// Le mot « skill » avec ou sans majuscule, au singulier ou au pluriel. Pas de drapeau `i` : il rendrait aussi le NOM
// insensible à la casse, et un nom de skill s'écrit en minuscules.
const MOT_SKILL = "\\b(?:[Ss]kill|SKILL)[sS]?\\b";
// Entre la flèche et le nom : des espaces, et au plus une fin de ligne — un texte coupé à la main la place souvent
// juste après la flèche (« Création de zéro →⏎   `write-a-skill` », ameliore-un-skill, mesuré le 16/12/2026).
const APRES_FLECHE = "[ \\t]*(?:\\r?\\n[ \\t]*)?";
/** Les formes de citation, chacune avec sa force. Le drapeau `d` rend la position exacte du nom capturé. */
export const FORMES = [
  { forme: "fleche", fort: true, re: new RegExp(`→${APRES_FLECHE}\`(${NOM})\``, "gdu") },
  { forme: "fleche", fort: false, re: new RegExp(`→${APRES_FLECHE}(${NOM})${APRES_NOM_NU}(?=[ \\t]*(?:[),;]|\\.(?=\\s|$)|$))`, "gdmu") },
  { forme: "skill", fort: true, re: new RegExp(`${MOT_SKILL}[ \\t]*(?:\\r?\\n[ \\t]*)?\`(${NOM})\``, "gdu"), liste: true },
  { forme: "skill", fort: true, re: new RegExp(`\`(${NOM})\`[ \\t]+${MOT_SKILL}`, "gdu") },
  { forme: "commande", fort: false, re: new RegExp(`(?<=^|[\\s(«"'\`\\[])\\/(${NOM})${APRES_NOM_NU}`, "gdmu") },
];
// La suite d'une liste ouverte par « skills `a` » : `, \`b\``, ` et \`c\``, `, ou \`d\`` (une fin de ligne permise).
const SUITE_DE_LISTE = new RegExp(`(?:[ \\t]*,[ \\t]*(?:\\r?\\n[ \\t]*)?(?:(?:et|ou|and|or)[ \\t]+)?|[ \\t]*(?:\\r?\\n[ \\t]*)?(?:et|ou|and|or)[ \\t]+)\`(${NOM})\``, "dyu");

/** Un nom retenu : 3 caractères au moins pour le skill, 2 pour l'espace de noms. */
export function nomRetenu(nom) {
  const [a, b] = nom.includes(":") ? nom.split(":") : [null, nom];
  return b.length >= 3 && (a === null || a.length >= 2);
}
/** Un mot simple : ni tiret ni espace de noms — ambigu avec la prose dans une forme faible. */
export const motSimple = (nom) => !nom.includes("-") && !nom.includes(":");

const ENTITES = { rarr: "→", laquo: "«", raquo: "»", nbsp: " ", amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", rsquo: "’", lsquo: "‘", hellip: "…" };
/** Décode les entités HTML usuelles et numériques (une entité ne porte jamais de fin de ligne : les lignes ne bougent pas). */
export function decoderEntites(texte) {
  return texte.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/giu, (m, e) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
    }
    return ENTITES[e.toLowerCase()] ?? m;
  });
}

/** Le texte lisible d'une page HTML, LIGNE POUR LIGNE : commentaires, scripts et styles vidés, `<code>` rendu en accents
 *  graves (la forme `skill \`nom\`` s'y retrouve), les autres balises retirées, les entités décodées. Chaque fin de ligne
 *  de la source est gardée, pour qu'un constat se localise par sa ligne dans le fichier remis. */
/* Œil critique du 23/12/2026 (A2-20261223, constat K4 de sa revue de code) : UNE BALISE SE LIT JUSQU'AU « > » QUI SUIT SES ATTRIBUTS.
   Le motif d'avant coupait au premier « > » : `<a title="x > y" href="z">` laissait fuir ` y" href="z">` dans le texte que K14 juge.
   Une valeur entre guillemets peut donc porter un « > », jamais un « < » : une apostrophe sans sa paire ne court pas au-delà de la
   balise suivante. Ce que ce motif ne reconnaît pas (doctype, balise à guillemet orphelin) garde la lecture d'avant, en dernier. */
const ATTRIBUTS = String.raw`(?:"[^"<]*"|'[^'<]*'|[^'">])*`;
const BLOC_SANS_TEXTE = new RegExp(String.raw`<(script|style)\b${ATTRIBUTS}>[\s\S]*?<\/\1\s*>`, "giu");
const BALISE_DE_CODE = new RegExp(String.raw`<\/?(?:code|kbd|samp|tt)\b${ATTRIBUTS}>`, "giu");
const BALISE = new RegExp(String.raw`<\/?[a-zA-Z][^\s>\/'"]*${ATTRIBUTS}>`, "g");

export function texteDeHtml(html) {
  const garderLignes = (m) => m.replace(/[^\n]/g, "");
  return decoderEntites(String(html)
    .replace(/<!--[\s\S]*?-->/g, garderLignes)
    .replace(BLOC_SANS_TEXTE, garderLignes)
    .replace(BALISE_DE_CODE, "`")
    .replace(BALISE, garderLignes)
    .replace(/<[^>]+>/g, garderLignes));
}

/** Ligne et colonne (à partir de 1) d'une position dans un texte. */
function position(texte, index) {
  let ligne = 1, debut = 0;
  for (let i = texte.indexOf("\n"); i !== -1 && i < index; i = texte.indexOf("\n", i + 1)) { ligne += 1; debut = i + 1; }
  return { ligne, colonne: index - debut + 1 };
}
const extraitAutour = (texte, debut, fin) => texte.slice(Math.max(0, debut - 30), Math.min(texte.length, fin + 20)).replace(/\s+/g, " ").trim();

/**
 * Les citations de skill d'un texte : `[{ nom, forme, fort, ligne, colonne, extrait }]`, dans l'ordre du texte. Un même
 * nom au même endroit n'est rendu qu'une fois. Aucune résolution ici : c'est `jugerCitations` qui dit où le nom existe.
 */
export function citationsDeSkills(texte) {
  const t = String(texte);
  const vues = new Map();
  const retenir = (nom, index, finMatch, forme, fort) => {
    const n = nom.toLowerCase();
    if (!nomRetenu(n)) return;
    const cle = `${index}:${n}`;
    if (vues.has(cle)) { if (fort) vues.get(cle).fort = true; return; }
    vues.set(cle, { nom: n, forme, fort, index, ...position(t, index), extrait: extraitAutour(t, index, finMatch) });
  };
  for (const { forme, fort, re, liste } of FORMES) {
    re.lastIndex = 0;
    for (const m of t.matchAll(re)) {
      retenir(m[1], m.indices[1][0], m.index + m[0].length, forme, fort);
      if (!liste) continue;
      let fin = m.index + m[0].length;
      for (;;) {
        SUITE_DE_LISTE.lastIndex = fin;
        const s = SUITE_DE_LISTE.exec(t);
        if (!s) break;
        retenir(s[1], s.indices[1][0], s.index + s[0].length, forme, fort);
        fin = s.index + s[0].length;
      }
    }
  }
  return [...vues.values()].sort((a, b) => a.index - b.index).map(({ index, ...c }) => c);
}

/** Les skills d'un parc (le parc vivant ou une version stable) : nom → [dossiers], lus sous `digit-ai-forge-*`. */
export function skillsDuParc(racine) {
  const parNom = new Map();
  if (!racine || !existsSync(racine)) return parNom;
  for (const depot of readdirSync(racine, { withFileTypes: true })) {
    if (!depot.isDirectory() || !depot.name.startsWith("digit-ai-forge-")) continue;
    for (const sous of SOUS_CHEMINS_SKILLS) {
      const base = join(racine, depot.name, sous);
      if (!existsSync(base)) continue;
      for (const d of readdirSync(base, { withFileTypes: true })) {
        if (!d.isDirectory() || !existsSync(join(base, d.name, "SKILL.md"))) continue;
        if (!parNom.has(d.name)) parNom.set(d.name, []);
        parNom.get(d.name).push(join(base, d.name));
      }
    }
  }
  return parNom;
}

const EXTENSIONS_ARTEFACT = /\.(?:mjs|cjs|js|py|sh|ps1)$/i;
/** Les noms d'artefacts d'un parc qu'une citation peut désigner sans être un skill : forges et dépôts du parc
 *  (`digit-ai-*`), fichiers d'oracle et de script (`oracles/`, `scripts/` du pilot et des forges, `scripts/` des skills). */
export function artefactsDuParc(racine, skills = skillsDuParc(racine)) {
  const depots = new Set(), fichiers = new Set();
  if (!racine || !existsSync(racine)) return { depots, fichiers };
  const lireDossier = (d) => {
    if (!existsSync(d)) return;
    for (const f of readdirSync(d, { withFileTypes: true })) if (f.isFile() && EXTENSIONS_ARTEFACT.test(f.name)) fichiers.add(f.name.replace(EXTENSIONS_ARTEFACT, "").toLowerCase());
  };
  for (const e of readdirSync(racine, { withFileTypes: true })) {
    if (!e.isDirectory() || !e.name.startsWith("digit-ai-")) continue;
    depots.add(e.name.toLowerCase());
    for (const sous of ["oracles", "scripts"]) lireDossier(join(racine, e.name, sous));
  }
  for (const chemins of skills.values()) for (const c of chemins) lireDossier(join(c, "scripts"));
  return { depots, fichiers };
}

/** Lit la table des noms légitimement externes. Rend `{ table, erreurs }` ; une table illisible rend ses erreurs, jamais une exception. */
export function lireTableExternes(chemin = tableExternesParDefaut()) {
  let table;
  try { table = JSON.parse(readFileSync(chemin, "utf8").replace(/^\uFEFF/, "")); } catch (e) { return { table: null, erreurs: [`table ${chemin} illisible : ${e.message}`] }; }
  return { table, erreurs: validerTableExternes(table) };
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;
/** Les défauts de forme d'une table : format, régime, chaque entrée datée et sourcée (loi n° 4). */
export function validerTableExternes(table) {
  const erreurs = [];
  if (!table || typeof table !== "object") return ["la table n'est pas un objet JSON"];
  if (table.format !== FORMAT_TABLE) erreurs.push(`format attendu « ${FORMAT_TABLE} », lu « ${table.format} »`);
  if (!["avertissement", "bloquant"].includes(table.regime_k14?.valeur)) erreurs.push("`regime_k14.valeur` doit valoir « avertissement » ou « bloquant »");
  for (const cle of ["skills_externes", "plugins_externes"]) {
    if (!Array.isArray(table[cle])) { erreurs.push(`\`${cle}\` doit être une liste`); continue; }
    for (const [i, e] of table[cle].entries()) {
      if (!e || typeof e.nom !== "string" || !e.nom) erreurs.push(`${cle}[${i}] : nom absent`);
      if (!e?.source) erreurs.push(`${cle}[${i}] (${e?.nom}) : source absente`);
      if (!ISO.test(e?.lu_le || "")) erreurs.push(`${cle}[${i}] (${e?.nom}) : date de lecture \`lu_le\` absente ou hors AAAA-MM-JJ`);
    }
  }
  const cc = table.integres_claude_code;
  if (!cc || !cc.source || !ISO.test(cc.lu_le || "")) erreurs.push("`integres_claude_code` doit porter sa source et sa date de lecture `lu_le`");
  for (const cle of ["skills", "commandes", "alias"]) if (cc && !Array.isArray(cc[cle])) erreurs.push(`\`integres_claude_code.${cle}\` doit être une liste`);
  // Un nom écarté porte son motif et l'endroit où il a été vu : un écart sans preuve ferait de la liste une sourdine.
  if (!Array.isArray(table.pas_des_skills)) erreurs.push("`pas_des_skills` doit être une liste (vide s'il n'y a rien à écarter)");
  else for (const [i, e] of table.pas_des_skills.entries()) {
    if (!e || typeof e.nom !== "string" || !e.nom) erreurs.push(`pas_des_skills[${i}] : nom absent`);
    if (!e?.motif || !e?.vu_dans) erreurs.push(`pas_des_skills[${i}] (${e?.nom}) : motif et endroit \`vu_dans\` exigés`);
    if (!ISO.test(e?.lu_le || "")) erreurs.push(`pas_des_skills[${i}] (${e?.nom}) : date \`lu_le\` absente ou hors AAAA-MM-JJ`);
  }
  return erreurs;
}

/** Index de résolution d'une table : nom → entrée, par catégorie. Une table absente rend des index vides. */
export function indexExternes(table) {
  const index = { externes: new Map(), plugins: new Map(), integres: new Map(), ecartes: new Map(), lu_le: null };
  if (!table) return index;
  for (const e of table.skills_externes || []) if (e?.nom) index.externes.set(e.nom, e);
  for (const e of table.plugins_externes || []) if (e?.nom) index.plugins.set(e.nom, e);
  for (const e of table.pas_des_skills || []) if (e?.nom) index.ecartes.set(e.nom, e);
  const cc = table.integres_claude_code || {};
  for (const n of cc.skills || []) index.integres.set(n, { nature: "skill intégré à Claude Code", source: cc.source, lu_le: cc.lu_le });
  for (const n of cc.commandes || []) index.integres.set(n, { nature: "commande intégrée à Claude Code", source: cc.source, lu_le: cc.lu_le });
  for (const n of cc.alias || []) index.integres.set(n, { nature: "alias d'une commande intégrée à Claude Code", source: cc.source, lu_le: cc.lu_le });
  index.lu_le = cc.lu_le || null;
  return index;
}

/**
 * Où un nom cité existe : `{ categorie, detail }`, `categorie` ∈ forge | integre | externe | artefact | null.
 * `skills` : nom → dossiers (le parc ou la stable) ; `externes` : `indexExternes(table)` ; `artefacts` : `artefactsDuParc`.
 * Un nom à espace de noms (`plugin:skill`) se résout par son plugin déclaré, par une commande intégrée qui porte ce nom
 * (`ship:review`), ou par la forme des skills synchronisés (`x:x`, où `x` est un skill du parc).
 */
export function resoudre(nom, { skills = new Map(), externes = indexExternes(null), artefacts = { depots: new Set(), fichiers: new Set() } } = {}) {
  if (skills.has(nom)) return { categorie: "forge", detail: skills.get(nom)[0] };
  if (externes.integres.has(nom)) return { categorie: "integre", detail: externes.integres.get(nom).nature };
  if (externes.externes.has(nom)) return { categorie: "externe", detail: externes.externes.get(nom).nature || "skill externe déclaré" };
  if (nom.includes(":")) {
    const [plugin, skill] = nom.split(":");
    if (externes.plugins.has(plugin)) return { categorie: "externe", detail: `skill du plugin ${plugin} (${externes.plugins.get(plugin).nature || "plugin externe déclaré"})` };
    if (plugin === skill && skills.has(skill)) return { categorie: "forge", detail: skills.get(skill)[0] };
    return { categorie: null, detail: null };
  }
  if (artefacts.depots.has(nom) || artefacts.depots.has(`digit-ai-${nom}`)) return { categorie: "artefact", detail: `dépôt du parc ${artefacts.depots.has(nom) ? nom : `digit-ai-${nom}`}` };
  if (artefacts.fichiers.has(nom)) return { categorie: "artefact", detail: "oracle ou script du parc" };
  return { categorie: null, detail: null };
}

/**
 * Juge les citations d'un ensemble de textes. `textes` : `[{ ou, texte }]` (`ou` : le chemin à citer). Rend
 * `{ citations, nonResolues, ignorees, ecartees, parCategorie, parForme }` : `citations` porte chaque citation retenue
 * avec sa résolution ; `nonResolues`, celles qu'aucune catégorie ne couvre ; `ignorees`, les mots simples des formes
 * faibles qui ne se résolvent pas (prose ou chemin) ; `ecartees`, les noms que la table déclare n'être pas des skills
 * (une valeur de verdict après une flèche). Les deux dernières listes sont comptées et rendues, jamais jugées.
 */
export function jugerCitations(textes, contexte) {
  const citations = [], nonResolues = [], ignorees = [], ecartees = [];
  const parCategorie = {}, parForme = {};
  const ecartes = contexte?.externes?.ecartes || new Map();
  for (const { ou, texte } of textes) {
    for (const c of citationsDeSkills(texte)) {
      const r = resoudre(c.nom, contexte);
      if (!r.categorie && ecartes.has(c.nom)) { ecartees.push({ ou, ...c, motif: ecartes.get(c.nom).motif }); continue; }
      if (!r.categorie && !c.fort && motSimple(c.nom)) { ignorees.push({ ou, ...c }); continue; }
      const juge = { ou, ...c, categorie: r.categorie, detail: r.detail };
      citations.push(juge);
      parForme[c.forme] = (parForme[c.forme] || 0) + 1;
      parCategorie[r.categorie || "non_resolue"] = (parCategorie[r.categorie || "non_resolue"] || 0) + 1;
      if (!r.categorie) nonResolues.push(juge);
    }
  }
  return { citations, nonResolues, ignorees, ecartees, parCategorie, parForme };
}

/** Regroupe des citations par nom : `[[nom, [citations…]]]`, triés par nom. */
export function parNom(citations) {
  const m = new Map();
  for (const c of citations) { if (!m.has(c.nom)) m.set(c.nom, []); m.get(c.nom).push(c); }
  return [...m].sort((a, b) => a[0].localeCompare(b[0]));
}

/** Les SKILL.md d'un parc, prêts pour `jugerCitations` : `[{ ou, texte }]`, `ou` relatif à la racine. */
export function textesDesSkills(racine, skills = skillsDuParc(racine)) {
  const textes = [];
  for (const chemins of skills.values()) for (const c of chemins) {
    const f = join(c, "SKILL.md");
    try { textes.push({ ou: resolve(f).slice(resolve(racine).length + 1).split("\\").join("/"), texte: readFileSync(f, "utf8") }); } catch { /* illisible : il n'est pas jugé */ }
  }
  return textes.sort((a, b) => a.ou.localeCompare(b.ou));
}
