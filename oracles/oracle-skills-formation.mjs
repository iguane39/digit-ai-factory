#!/usr/bin/env node
/**
 * oracle-skills-formation.mjs — chaque skill cité par un livrable de formation existe dans la version STABLE
 * installée chez les apprenants, pas sur le poste du formateur (TF-3259, 16/12/2026).
 *
 * LE FAIT. Un guide de formation a été « vérifié » sur le poste du formateur, où les skills du compte claude.ai
 * paraissent présents (`~/.claude/plugins/synced`, « My Uploads ») ; chez l'apprenant, clarifie-une-idee manquait et
 * l'exercice G17 a échoué le 16/12/2026. L'essai prévu par la proposition d'exercices du 13/12 (« taper / et chercher
 * les 6 skills ») réussit à tort chez le formateur, et n'a laissé aucune trace.
 *
 * CE QUI FAIT FOI : la version stable que les apprenants installent (`<racine>\_stable\COURANTE.json`, canal stable de
 * D-262 (a)), jamais le poste qui juge. Cet oracle ne lit ni `~/.claude/skills` ni `~/.claude/plugins/synced`, ni aucune
 * racine de configuration : sa recette pose le skill manquant dans un faux profil du poste, et le verdict reste FAIL.
 *
 * RÈGLES (binaires) :
 *   SF1  le livrable se lit : un fichier Markdown (`.md`) ou HTML (`.html`, `.htm`) ; sinon non jugeable (exit 2) ;
 *   SF2  la version stable se trouve et porte des skills : `--stable <dossier>` (le dossier d'une version, ou `_stable`
 *        lui-même, lu par son pointeur), sinon le pointeur du poste ; sinon non jugeable (exit 2), jamais un PASS ;
 *   SF3  chaque skill cité existe dans la stable — skill d'une forge de la version, commande ou skill intégré à Claude
 *        Code (table datée `oracles\skills-externes.json`), forge ou oracle de la version. Sinon FAIL, localisé à la
 *        ligne et à la colonne du livrable. Un skill d'Anthropic ou d'un plugin, déclaré externe dans la table, reste
 *        un FAIL : il n'est pas dans la stable, et un apprenant ne l'a pas d'office.
 * La détection d'une citation est celle de la règle K14 d'`oracle-skills.mjs` (`lib-skills-cites.mjs`) : une forme
 * (flèche, mot « skill », commande /nom), jamais un mot en accents graves. Une page HTML se lit ligne pour ligne,
 * `<code>` rendu en accents graves et les entités décodées (`&rarr;`).
 *
 * Usage : node oracles\oracle-skills-formation.mjs <livrable> [--stable <dossier>] [--table <skills-externes.json>]
 *         node oracles\oracle-skills-formation.mjs --self-test
 * Sortie : JSON au contrat commun (verdict, findings, non_juge). Exit : 0 PASS · 1 FAIL · 2 SKIP (livrable
 * illisible, stable introuvable ou table illisible : rien n'est jugé, et c'est dit).
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { artefactsDuParc, indexExternes, jugerCitations, lireTableExternes, skillsDuParc, tableExternesParDefaut, texteDeHtml } from "./lib-skills-cites.mjs";
import { lireCourante, racineDuPoste, POINTEUR, DOSSIER_CANAL } from "../scripts/lib-canal-stable.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const PILOT_DIR = join(ICI, "..");
const ORACLE = "oracle-skills-formation";
const VERSION = "1.0.0";
const GENRES = { ".md": "markdown", ".markdown": "markdown", ".html": "html", ".htm": "html" };

export const NON_JUGE = [
  "la présence d'un skill sur le poste qui juge : `~/.claude/skills`, `~/.claude/plugins/synced` et toute racine de configuration ne sont jamais lus — c'est la preuve trompeuse du 16/12/2026",
  "que l'apprenant ait bien installé la version stable désignée : l'oracle la tient pour celle des postes de la formation ; une salle restée sur une version plus ancienne se juge en passant son dossier par --stable",
  "la version de Claude Code de l'apprenant : une commande ou un skill intégré récent (table datée) peut manquer à une version plus ancienne",
  "un skill nommé en prose ou seul en accents graves, sans forme de citation (flèche, mot « skill », commande /nom), comme la liste « présence de `a`, `b` » d'un tableau : il n'est pas lu ; un mot simple écrit après une flèche nue ou en commande `/mot` n'est retenu que s'il se résout (prose ou chemin sinon), il est compté au relevé",
  "un skill cité dans une image, une capture ou un fichier joint : seul le texte du livrable est lu",
  "ce que le skill cité FAIT : sa présence est jugée, pas qu'il convienne à l'exercice",
];

/** La version stable à confronter : `{ dossier, version, decidee_par }`, ou `{ motif }` quand elle ne se trouve pas. */
export function trouverStable({ stable = null, env = process.env } = {}) {
  if (stable) {
    const d = resolve(stable);
    if (!existsSync(d)) return { motif: `dossier de stable introuvable : ${d}` };
    const pointeur = join(d, POINTEUR);
    if (existsSync(pointeur)) { // le dossier du canal (`_stable`) : on suit son pointeur
      let c;
      try { c = JSON.parse(readFileSync(pointeur, "utf8")); } catch (e) { return { motif: `pointeur ${pointeur} illisible : ${e.message}` }; }
      if (!c?.dossier || !existsSync(join(d, c.dossier))) return { motif: `le pointeur ${pointeur} désigne une version absente (« ${c?.dossier} »)` };
      return { dossier: join(d, c.dossier), version: c.version || c.dossier, decidee_par: `--stable, pointeur ${pointeur}` };
    }
    return { dossier: d, version: basename(d), decidee_par: "--stable" };
  }
  const racine = racineDuPoste(PILOT_DIR, env);
  const c = lireCourante(racine);
  if (!c) return { motif: `aucune version stable lisible : ${join(racine, DOSSIER_CANAL, POINTEUR)} absent, illisible ou vers une version incomplète — passer --stable <dossier>` };
  return { dossier: c.parc, version: c.version, decidee_par: `pointeur ${join(racine, DOSSIER_CANAL, POINTEUR)}` };
}

/** Juge un livrable contre une version stable ; rend le rapport au contrat commun. */
export function juger(livrable, { stable = null, table = tableExternesParDefaut(), env = process.env } = {}) {
  const chemin = livrable ? resolve(livrable) : null;
  const rapport = (verdict, extra) => ({ oracle: ORACLE, version: VERSION, livrable: chemin, verdict, ...extra, non_juge: NON_JUGE });
  // SF1 — le livrable se lit.
  if (!chemin || !existsSync(chemin) || !statSync(chemin).isFile()) return rapport("SKIP", { motif: `livrable introuvable : ${chemin} (SF1)`, findings: [] });
  const genre = GENRES[extname(chemin).toLowerCase()];
  if (!genre) return rapport("SKIP", { motif: `livrable « ${extname(chemin) || "sans extension"} » : seuls Markdown (.md) et HTML (.html, .htm) se lisent (SF1)`, findings: [] });
  let brut;
  try { brut = readFileSync(chemin, "utf8"); } catch (e) { return rapport("SKIP", { motif: `livrable illisible : ${e.message} (SF1)`, findings: [] }); }
  const texte = genre === "html" ? texteDeHtml(brut) : brut;
  // SF2 — la version stable se trouve et porte des skills.
  const s = trouverStable({ stable, env });
  if (s.motif) return rapport("SKIP", { motif: `${s.motif} (SF2)`, findings: [] });
  const skills = skillsDuParc(s.dossier);
  const stableDite = { dossier: s.dossier, version: s.version, decidee_par: s.decidee_par, skills: skills.size };
  if (!skills.size) return rapport("SKIP", { stable: stableDite, motif: `la stable ${s.dossier} ne porte aucun skill sous digit-ai-forge-*/.claude/skills ou skills (SF2)`, findings: [] });
  const { table: t, erreurs } = lireTableExternes(table);
  if (erreurs.length) return rapport("SKIP", { stable: stableDite, motif: `table des noms externes ${table} illisible ou mal formée — ${erreurs.join(" ; ")} : sans elle, une commande intégrée (/model) et un skill absent se confondent`, findings: [] });
  // SF3 — chaque skill cité existe dans la stable.
  const r = jugerCitations([{ ou: chemin, texte }], { skills, externes: indexExternes(t), artefacts: artefactsDuParc(s.dossier, skills) });
  const dansLePilot = relative(PILOT_DIR, table);
  const tableDite = dansLePilot && !dansLePilot.startsWith("..") && !/^[A-Za-z]:|^[\\/]/.test(dansLePilot) ? dansLePilot : table;
  const findings = [];
  for (const c of r.citations) {
    if (c.categorie && c.categorie !== "externe") continue;
    findings.push({
      regle: "SF3", statut: "FAIL", ou: `${chemin}:${c.ligne}:${c.colonne}`,
      message: c.categorie === "externe"
        ? `« ${c.nom} » (forme ${c.forme} : « ${c.extrait} ») est un nom externe à la Factory (${c.detail}, table ${tableDite}) : il n'est pas dans la stable ${s.version}, et un apprenant ne l'a pas d'office — le faire installer par une consigne écrite du livrable, ou le retirer`
        : `« ${c.nom} » (forme ${c.forme} : « ${c.extrait} ») est absent de la stable ${s.version} (${s.dossier}) : un apprenant ne l'a pas. Le poste du formateur n'est pas une preuve (skills du compte claude.ai). Remède : intégrer le skill dans une forge et publier une stable, ou retirer la citation`,
    });
  }
  const presents = [...new Set(r.citations.filter((c) => c.categorie && c.categorie !== "externe").map((c) => c.nom))].sort();
  const compte = (o) => Object.entries(o).map(([k, n]) => `${k} ${n}`).join(", ") || "aucune";
  findings.push({
    regle: "SF3", statut: "PASS", ou: chemin,
    message: `${r.citations.length} citation(s) de skill reconnue(s) (formes : ${compte(r.parForme)}) — résolution contre la stable ${s.version} : ${compte(r.parCategorie)} ; `
      + `présents : ${presents.join(", ") || "aucun"} ; ${r.ignorees.length} mot(s) simple(s) d'une forme faible ignoré(s), non résolus (prose ou chemin, jamais jugés) ; ${r.ecartees.length} écarté(s) par la table`,
  });
  return rapport(findings.some((f) => f.statut === "FAIL") ? "FAIL" : "PASS", { stable: stableDite, table, findings });
}

// ---- recette à double sens -------------------------------------------------------------------------------------
function selfTest() {
  const base = mkdtempSync(join(tmpdir(), "skills-formation-"));
  const poser = (f, contenu) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, contenu); };
  // Une stable fabriquée : le canal `_stable`, son pointeur, une version avec deux forges et leurs skills, le pilot de
  // la version (`lireCourante` exige son bootstrap.mjs), une forge d'audit et un oracle de forge-design.
  const racine = join(base, "poste");
  const canal = join(racine, "_stable");
  const version = join(canal, "stable-20991231a");
  poser(join(canal, "COURANTE.json"), JSON.stringify({ version: "stable-20991231a", dossier: "stable-20991231a" }));
  poser(join(version, "digit-ai-factory", "bootstrap.mjs"), "// pilot de la version\n");
  poser(join(version, "digit-ai-forge-agents", ".claude", "skills", "contre-expertise", "SKILL.md"), "---\nname: contre-expertise\n---\n");
  poser(join(version, "digit-ai-forge-design", "skills", "critique-le-design", "SKILL.md"), "---\nname: critique-le-design\n---\n");
  poser(join(version, "digit-ai-forge-design", "oracles", "oracle-slop.mjs"), "// oracle\n");
  mkdirSync(join(version, "digit-ai-forge-audit"), { recursive: true });
  const table = join(base, "table.json");
  poser(table, JSON.stringify({
    format: "pilot/skills-externes@1", revise_le: "2026-12-16", regime_k14: { valeur: "avertissement" },
    skills_externes: [{ nom: "pdf", nature: "skill de documents publié par Anthropic", source: "https://github.com/anthropics/skills/tree/main/skills", lu_le: "2026-12-16" }],
    plugins_externes: [], pas_des_skills: [],
    integres_claude_code: { source: "https://code.claude.com/docs/en/commands", lu_le: "2026-12-16", skills: ["code-review"], commandes: ["model", "usage", "tasks"], alias: [] },
  }));
  const guide = (nom, contenu) => { const f = join(base, nom); poser(f, contenu); return f; };
  const j = (f, opts = {}) => juger(f, { stable: version, table, ...opts });
  const sf3 = (r, statut) => r.findings.filter((x) => x.regle === "SF3" && x.statut === statut);
  const cas = [];

  const vert = guide("guide-vert.md", "# G10\n\n- Découverte : le skill `critique-le-design`, qui note une page.\n- Contester → `contre-expertise`.\n");
  let r = j(vert);
  cas.push(["SF3 vert — deux skills cités, tous deux dans la stable : PASS, le relevé les nomme", r.verdict === "PASS" && !sf3(r, "FAIL").length
    && sf3(r, "PASS").some((x) => /présents : contre-expertise, critique-le-design/.test(x.message))]);

  const rouge = guide("guide-rouge.md", "# G17\n\nLigne deux.\n- Découverte : le skill `clarifie-une-idee`, qui questionne avant de supposer.\n");
  r = j(rouge);
  const f17 = sf3(r, "FAIL")[0];
  cas.push(["SF3 rouge — un skill cité absent de la stable : FAIL (le cas du 16/12/2026)", r.verdict === "FAIL" && Boolean(f17) && /clarifie-une-idee/.test(f17.message)]);
  cas.push(["SF3 rouge — le constat se localise à la ligne et à la colonne du livrable, et nomme la version jugée",
    Boolean(f17) && f17.ou.endsWith("guide-rouge.md:4:26") && /stable-20991231a/.test(f17.message)]);

  // Le poste du formateur : le skill manquant est posé dans un faux profil (skills installés ET synchronisés depuis
  // claude.ai), désigné par toutes les variables qu'un outil pourrait lire. L'oracle, lancé en processus, doit rester rouge.
  const profil = join(base, "profil-formateur");
  poser(join(profil, ".claude", "skills", "clarifie-une-idee", "SKILL.md"), "---\nname: clarifie-une-idee\n---\n");
  poser(join(profil, ".claude", "plugins", "synced", "my-uploads", "skills", "clarifie-une-idee", "SKILL.md"), "---\nname: clarifie-une-idee\n---\n");
  const env = { ...process.env, HOME: profil, USERPROFILE: profil, CLAUDE_CONFIG_DIR: join(profil, ".claude"), FORGE_TABLE_SKILLS_EXTERNES: table };
  const p = spawnSync(process.execPath, [fileURLToPath(import.meta.url), rouge, "--stable", version], { encoding: "utf8", env });
  let pj = {};
  try { pj = JSON.parse(p.stdout); } catch { /* jugé ci-dessous */ }
  cas.push(["SF3 rouge — le skill présent sur le poste du formateur (skills installés, plugins synchronisés) ne compte pas : exit 1, FAIL",
    p.status === 1 && pj.verdict === "FAIL"]);

  const cc = guide("guide-claude-code.md", "Suivre l'avancement par `/tasks`, changer de modèle par `/model`, lire `/usage`.\nRelire par le skill `code-review`.\n");
  r = j(cc);
  cas.push(["SF3   — commandes et skill intégrés à Claude Code (table datée) : présents chez tout apprenant, aucun constat",
    r.verdict === "PASS" && !sf3(r, "FAIL").length]);

  const ext = guide("guide-externe.md", "Remplir le formulaire avec le skill `pdf`.\n");
  r = j(ext);
  cas.push(["SF3 rouge — un skill d'Anthropic déclaré externe n'est pas dans la stable : FAIL, motif « externe » dit",
    r.verdict === "FAIL" && sf3(r, "FAIL").some((x) => /nom externe à la Factory/.test(x.message))]);

  const html = guide("guide.html", "<!doctype html>\n<p>Critiquer &rarr; <code>critique-le-design</code></p>\n<p>Le skill <code>clarifie-une-idee</code> questionne.</p>\n<script>const x = \"le skill `absent-du-script`\";</script>\n");
  r = j(html);
  cas.push(["SF3 rouge — une page HTML se lit ligne pour ligne : <code> et &rarr; reconnus, l'absent localisé à sa ligne, le script ignoré",
    r.verdict === "FAIL" && sf3(r, "FAIL").length === 1 && sf3(r, "FAIL")[0].ou.includes("guide.html:3:")
    && sf3(r, "PASS").some((x) => /présents : critique-le-design/.test(x.message))]);

  const artefacts = guide("guide-artefacts.md", "Mener l'audit (→ forge-audit), puis la détection → `oracle-slop`.\n");
  r = j(artefacts);
  cas.push(["SF3   — une forge ou un oracle de la stable cité après une flèche n'est pas un skill absent", r.verdict === "PASS"]);

  const prose = guide("guide-prose.md", "Le skill `contre-expertise` répond ; un jeton absent → refus, exit 2 ; voir `clarifie-une-idee` plus tard.\n");
  r = j(prose);
  cas.push(["SF3   — la FORME fait la citation : prose et nom seul en accents graves ne sont pas lus, le mot simple est compté",
    r.verdict === "PASS" && sf3(r, "PASS").some((x) => /1 mot\(s\) simple\(s\)/.test(x.message))]);

  const docx = guide("guide.docx", "pas un texte\n");
  r = j(docx);
  cas.push(["SF1 rouge — un livrable ni Markdown ni HTML : SKIP motivé, jamais un PASS", r.verdict === "SKIP" && /SF1/.test(r.motif)]);
  r = j(join(base, "absent.md"));
  cas.push(["SF1 rouge — un livrable introuvable : SKIP motivé", r.verdict === "SKIP" && /introuvable/.test(r.motif)]);

  r = j(vert, { stable: join(base, "stable-absente") });
  cas.push(["SF2 rouge — une stable introuvable : SKIP (exit 2), jamais un PASS", r.verdict === "SKIP" && /SF2/.test(r.motif)]);
  const vide = join(base, "stable-vide");
  mkdirSync(join(vide, "digit-ai-forge-agents"), { recursive: true });
  r = j(vert, { stable: vide });
  cas.push(["SF2 rouge — une stable sans aucun skill : SKIP, rien n'est jugé", r.verdict === "SKIP" && /aucun skill/.test(r.motif)]);

  r = j(vert, { stable: canal });
  cas.push(["SF2   — `--stable` sur le dossier du canal suit son pointeur COURANTE.json", r.verdict === "PASS" && r.stable?.version === "stable-20991231a"]);
  r = juger(vert, { table, env: { FORGE_RACINE_POSTE: racine } });
  cas.push(["SF2   — sans --stable, la version vient du pointeur du poste (lireCourante du canal stable)",
    r.verdict === "PASS" && r.stable?.dossier === version && /pointeur/.test(r.stable?.decidee_par || "")]);

  const cassee = join(base, "table-cassee.json");
  poser(cassee, "{ pas du json");
  r = j(vert, { table: cassee });
  cas.push(["SF3 rouge — table des noms externes illisible : SKIP motivé, rien n'est jugé à l'aveugle", r.verdict === "SKIP" && /illisible/.test(r.motif)]);

  // Le remède que le constat recommande, joué (TF-1013) : le skill intégré dans une forge de la version, le guide passe.
  poser(join(version, "digit-ai-forge-agents", ".claude", "skills", "clarifie-une-idee", "SKILL.md"), "---\nname: clarifie-une-idee\n---\n");
  r = j(rouge);
  cas.push(["SF3   — le remède joué : le skill présent dans la stable, le même guide passe", r.verdict === "PASS"]);

  let bons = 0;
  for (const [nom, tenu] of cas) { console.log(`  [${tenu ? "OK    " : "ECHEC "}] ${nom}`); if (tenu) bons += 1; }
  console.log(`Self-test oracle-skills-formation : ${bons}/${cas.length} PASS (recette à double sens)`);
  return bons === cas.length ? 0 : 1;
}

// ---- entrée -------------------------------------------------------------------------------------------------------
if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === resolve(fileURLToPath(import.meta.url)).toLowerCase()) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) process.exit(selfTest());
  const valeur = (cle) => { const i = args.indexOf(cle); return i >= 0 ? args[i + 1] : undefined; };
  const options = new Set(["--stable", "--table"]);
  const livrable = args.find((a, i) => !a.startsWith("--") && !options.has(args[i - 1]));
  if (!livrable) {
    console.error("usage : node oracles/oracle-skills-formation.mjs <livrable.md|.html> [--stable <dossier>] [--table <skills-externes.json>] | --self-test");
    process.exit(2);
  }
  const r = juger(livrable, { stable: valeur("--stable") || null, table: valeur("--table") ? resolve(valeur("--table")) : tableExternesParDefaut() });
  process.stdout.write(JSON.stringify(r, null, 1) + "\n");
  process.exit(r.verdict === "FAIL" ? 1 : r.verdict === "SKIP" ? 2 : 0);
}
