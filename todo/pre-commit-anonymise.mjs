#!/usr/bin/env node
/**
 * pre-commit-anonymise.mjs — LE NOM EST RETIRÉ AVANT QUE LE COMMIT N'EXISTE (TF-0980).
 *
 * ============================================================================================
 * POURQUOI UNE BARRIÈRE DE PLUS, ET POURQUOI À CET ENDROIT
 * ============================================================================================
 *
 * Mesuré le 08/09/2026 : le dépôt du pilot ne portait QU'UN hook, `pre-push`. Conséquence
 * mécanique, et elle explique une part des vingt mentions de réécriture d'histoire du dépôt :
 * quand la porte parle, le nom est DÉJÀ dans un objet git. Le corriger demande alors de modifier
 * un commit existant — que ce soit un `--amend` local ou une réécriture complète, c'est la même
 * opération, seule l'ampleur diffère.
 *
 * La porte de publication ne peut pas empêcher ce qu'elle constate : elle arrive après.
 *
 * ============================================================================================
 * IL CORRIGE, IL NE REFUSE PAS — ET C'EST UN CHOIX, PAS UNE FACILITÉ
 * ============================================================================================
 *
 * Un contrôle bloquant qu'on rencontre dix fois par jour finit contourné : l'option existe, elle
 * est documentée dans le hameçon de publication lui-même, et un humain pressé l'apprend vite.
 * Un contrôle qui CORRIGE ne se contourne pas, parce qu'il n'y a rien à contourner. Le fichier
 * indexé est pseudonymisé et ré-indexé ; le commit part, propre, sans que personne ait décidé
 * quoi que ce soit.
 *
 * TROIS BORNES, chacune contre une façon dont ce geste pourrait mal tourner :
 *
 *   1. IL NE JUGE QUE L'INDEX, jamais l'histoire. C'est ce qui rend son coût nul — quelques
 *      fichiers au lieu de 909 révisions, quelques millisecondes au lieu de trois minutes ;
 *      et, depuis TF-2457, il ne LIT que l'index (`git cat-file`) et ne RÉÉCRIT que l'index
 *      (`hash-object -w` + `update-index`) : la copie de travail n'est jamais touchée, et ce que
 *      d'autres sessions y ont posé sans l'enregistrer n'entre pas dans le commit (le 12/11/2026,
 *      56 lignes neuves au lieu de 51 dans `todo/TODO.jsonl`) ;
 *   2. IL JOURNALISE CHAQUE SUBSTITUTION. Une correction silencieuse et non tracée est
 *      indiscernable d'une corruption : qui relit son diff doit pouvoir savoir POURQUOI son
 *      fichier a changé, et le journal le dit, fichier par fichier ;
 *   3. IL REFUSE, BRUYAMMENT, DANS DEUX CAS SEULEMENT — quand les tables sont illisibles (un
 *      anonymiseur qui ne peut pas anonymiser arrête le convoi, même doctrine que la chaîne
 *      qu'il appelle), et quand c'est le NOM D'UN FICHIER indexé qui porte le nom réel.
 *
 * POURQUOI LE NOM DE FICHIER EST REFUSÉ ET NON CORRIGÉ, et c'est un écart assumé à la décision
 * qui demandait de « corriger au lieu de refuser » : renommer un fichier sous les pieds de
 * quelqu'un pendant son commit casserait son index et son éditeur ouvert. Le refus donne la
 * commande exacte, elle tient sur une ligne, et le cas est rare — le geste normal d'un lot
 * entrant passe désormais par l'accueil (TF-0981), qui renomme AVANT que le fichier soit
 * indexable.
 *
 * Usage : appelé par `.git/hooks/pre-commit`. Manuellement : node todo/pre-commit-anonymise.mjs
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, appendFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { anonymiser } from "./anonymiser-entrant.mjs";
import { reempreinter } from "./anonymiser-suivis.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..");
const JOURNAL = join(RACINE, ".claude", "anonymisation-au-commit.jsonl");

/** Les extensions où couper un identifiant casse quelque chose (même liste que l'outil des suivis). */
const EST_CODE = /\.(m?[jt]sx?|cjs|py|rb|php|java|go|rs|cs|c|h|cc|cpp|sh|bash|ps1|sql|css|scss|html?|ya?ml|json|toml|ini|cfg)$/i;

const git = (...a) => execFileSync("git", a, { cwd: RACINE, encoding: "utf8", maxBuffer: 64e6 });
const gitDans = (racine, ...a) => execFileSync("git", a, { cwd: racine, encoding: "utf8", maxBuffer: 64e6 });

/** Les fichiers de l'INDEX, ajoutés ou modifiés — jamais les supprimés, ni l'histoire. */
export function fichiersIndexes(racine = RACINE) {
  // TF-2471 : `-z` rend les noms BRUTS, séparés par NUL. Sans lui, git met entre guillemets et écrit
  // en octaux tout nom non ASCII (core.quotepath, à true par défaut) : `"\303\251t\303\251.md"` n'est
  // le chemin d'aucune entrée d'index, la passe sautait le fichier et le nom réel partait au commit.
  return gitDans(racine, "diff", "--cached", "--name-only", "-z", "--diff-filter=ACM")
    .split("\0").filter(Boolean);
}

/**
 * Le geste : pour chaque fichier indexé, pseudonymise son CONTENU et le ré-indexe si besoin ;
 * relève à part les fichiers dont le NOM est porteur, qui se renomment à la main.
 */
export function passer({ fichiers, ecrire = true, racine = RACINE, reempreindre = reempreinter } = {}) {
  // La RACINE est un parametre, et c'est ce qui rend ce geste eprouvable : le banc lui donne un
  // depot jetable au lieu de celui-ci. Un module qui ne sait travailler que sur son propre depot
  // ne se teste que sur son propre depot, donc jamais dans les deux sens.
  const liste = fichiers ?? fichiersIndexes(racine);
  // TF-0993 : `refuses` — les occurrences que la chaîne a LAISSÉES EN PLACE à dessein (collées à
  // un identifiant, TF-0927). Le hook annonçait « pseudonymisé » sans jamais dire ce qui avait
  // résisté ; le 09/09, un nom est ainsi resté dans un commentaire du pilot, vu par la seule relecture.
  const corriges = [], nomsPorteurs = [], refuses = [], tautologies = [], realignements = [];
  // TF-1213 (14/09/2026) — les sidecars `*.tf.jsonl` RÉÉCRITS ici gardent leur contenu d'AVANT,
  // pour la même raison qu'`anonymiser-suivis.mjs` les garde déjà (fonction `reempreinter`) :
  // cette porte réécrit l'index (writeFileSync + git add) SANS jamais passer par
  // `reempreinter-lot.mjs`, et un sidecar déjà ingéré ressort donc en B2 (« édité après
  // ingestion ») au premier poste qui le lit, pour zéro édition réelle — cinq occurrences le
  // 11/09, réparées à la main par `--par-rapprochement`.
  const sidecarsReecrits = [];
  for (const f of liste) {
    // TF-2457 (12/11/2026) — LE CONTENU SE PREND À L'INDEX, jamais à la copie de travail. La passe
    // lisait le disque, y réécrivait le fichier puis faisait `git add` : tout ce que la copie de
    // travail portait en plus de l'index (les lignes qu'une autre session n'avait pas enregistrées)
    // entrait dans le commit — 56 lignes neuves au lieu de 51, le 12/11 — et la copie de travail
    // changeait sous les pieds de l'autre session. Même classe que TF-2321 (hameçon de
    // quality-oracles), corrigée là le 10/11. Un fichier absent de l'index n'est pas le sujet d'un
    // commit : seul le mode `--essai` (ecrire: false) le lit encore sur le disque.
    const entree = entreeIndex(racine, f);
    let octets;
    if (entree) octets = contenuIndexe(racine, entree.sha);
    else if (!ecrire && existsSync(join(racine, f))) { try { octets = readFileSync(join(racine, f)); } catch { continue; } }
    if (!octets) continue;

    const nom = anonymiser(f);
    if (nom.texte !== f) nomsPorteurs.push({ fichier: f, propose: nom.texte });

    if (octets.includes(0)) continue;                       // binaire : jamais réécrit
    const brut = octets.toString("utf8");
    const { texte, remplaces, refuses: resistes } = anonymiser(brut, { code: EST_CODE.test(f) });
    for (const x of resistes || []) refuses.push({ fichier: f, ligne: x.ligne ?? null, motif: x.motif, autour: x.autour });
    if (texte === brut) continue;
    for (const t of tautologiesCreees(brut, texte)) tautologies.push({ fichier: f, ...t });

    if (ecrire && entree) {
      // Le résultat retourne à l'INDEX par un objet neuf ; la copie de travail n'est pas touchée.
      const apres = reindexer(racine, entree, f, texte);
      realignements.push({ fichier: f, avant: entree.sha, apres });
      if (f.endsWith(".tf.jsonl")) sidecarsReecrits.push({ fichier: f, avant: brut, apres: texte });
    }
    // TF-2894 : `formes` — les formes (entrées des tables) que la chaîne a remplacées dans CE fichier ; le hook les dit en clair, et en cherche le reste chez les fichiers suivis.
    corriges.push({ fichier: f, termes: remplaces.length, formes: remplaces });
  }
  const { residus, ms: msResidus } = formesRestantes(racine, corriges);
  // La ré-empreinte n'a de sens QUE si l'index a réellement été réécrit : en mode `--essai`
  // (ecrire: false), le contenu courant est encore celui d'avant, et reempreinter-lot dirait
  // « rien à faire » sans jamais rien prouver. Elle juge le contenu NOUVEAU de l'index, posé dans un
  // dépôt jetable au même chemin relatif (la copie de travail, elle, garde le nom réel) ; le registre
  // consigné reste celui du dépôt.
  let reempreintes = [];
  if (ecrire && sidecarsReecrits.length) {
    const miroir = mkdtempSync(join(tmpdir(), "reemp-miroir-"));
    try {
      for (const s of sidecarsReecrits) {
        mkdirSync(dirname(join(miroir, s.fichier)), { recursive: true });
        writeFileSync(join(miroir, s.fichier), s.apres, "utf8");
      }
      reempreintes = reempreindre(miroir, { contenus: sidecarsReecrits, renommages: [] }, join(racine, "todo", "TODO.jsonl"));
    } finally { rmSync(miroir, { recursive: true, force: true }); }
  }
  return { corriges, nomsPorteurs, refuses, tautologies, reempreintes, residus, msResidus, realignements };
}

// ---- TF-2894 (26/11/2026, agent de forge-design) : UN BANC PSEUDONYMISÉ SANS SES FIXTURES DEVIENT ROUGE ----------------------------------------------------
// Le fait : à l'indexation de `oracles/self-test.mjs` de forge-design, le hameçon a remplacé un nom de produit par son pseudonyme sur 8 lignes, alors que les fixtures et le
// serveur de recette portaient le nom en clair (non indexés ou non modifiés) : 2 assertions du banc sont devenues rouges dans l'arbre commité, et rien ne l'avait dit. Le
// hameçon corrigeait en silence (« [pseudonymisé et ré-indexé] f — 8 terme(s) ») sans nommer la forme ni dire que d'autres fichiers SUIVIS la portent encore.
// Désormais il DIT, pour chaque fichier pseudonymisé, les formes remplacées, et cherche chaque forme dans les autres fichiers suivis de l'index (`git grep --cached`, une
// recherche par forme remplacée et par forme seulement, mot entier, sans casse) : un fichier qui la porte encore en clair est une incohérence probable de recette, nommée avec
// le remède. Il ne refuse pas : la décision (indexer ces fichiers à leur tour, ou garder le nom en clair dans une fixture) reste à celui qui commite, et le commit part.
const MAX_FICHIERS_DITS = 8;

/** TF-2894 — la commande du remède : `anonymiser-suivis.mjs` sur ces fichiers seulement (`--fichiers`), dans CE dépôt. Rendue en tableau, pour que le banc la JOUE telle quelle. */
export function remede(fichiers, racine = RACINE) {
  const base = ["node", join(ICI, "anonymiser-suivis.mjs"), "--depot", racine];
  return fichiers.length > 20 ? base : [...base, "--fichiers", ...fichiers];   // au-delà de 20 fichiers, tous les fichiers suivis (une ligne de commande tient moins bien)
}

/**
 * Pour chaque forme remplacée par la passe, les fichiers SUIVIS (index) qui la portent encore en clair, hors fichiers de cette passe. Rend `{ residus, ms }` :
 * `residus` = `[{ forme, fichiers (les MAX_FICHIERS_DITS premiers), total, depuis (les fichiers pseudonymisés où elle a été remplacée) }]`, `ms` = temps de la recherche.
 */
export function formesRestantes(racine, corriges) {
  const t0 = Date.now();
  const depuis = new Map();
  for (const c of corriges) for (const forme of c.formes || []) depuis.set(forme, [...(depuis.get(forme) || []), c.fichier]);
  const corriges_ = new Set(corriges.map((c) => c.fichier));
  const residus = [];
  for (const [forme, sources] of depuis) {
    if (!String(forme).trim()) continue;
    let sortie = "";
    try { sortie = gitDans(racine, "--literal-pathspecs", "grep", "--cached", "-I", "-l", "-z", "-i", "-w", "-F", "-e", forme); }
    catch { continue; }                                    // code 1 : aucune occurrence ; une recherche impossible ne bloque jamais un commit
    const fichiers = sortie.split("\0").filter(Boolean).filter((f) => !corriges_.has(f));
    if (fichiers.length) residus.push({ forme, fichiers: fichiers.slice(0, MAX_FICHIERS_DITS), tous: fichiers, total: fichiers.length, depuis: sources });
  }
  return { residus, ms: Date.now() - t0 };
}

/** L'entrée d'INDEX d'un chemin (`{ mode, sha }`), ou null : absent de l'index, en conflit, lien ou sous-module. */
function entreeIndex(racine, f) {
  const sortie = gitDans(racine, "--literal-pathspecs", "ls-files", "--stage", "-z", "--", f);
  const lignes = sortie.split("\0").filter(Boolean);
  if (lignes.length !== 1) return null;                     // absent, ou conflit (plusieurs étages)
  const m = /^(\d{6}) ([0-9a-f]{40,64}) 0\t/.exec(lignes[0]);
  return m && (m[1] === "100644" || m[1] === "100755") ? { mode: m[1], sha: m[2] } : null;
}

/** Les octets de l'objet indexé, tels que git les tient (jamais convertis par la copie de travail). */
function contenuIndexe(racine, sha) {
  return execFileSync("git", ["cat-file", "blob", sha], { cwd: racine, maxBuffer: 64e6 });
}

/** Le fichier d'état lu par le post-commit : `<répertoire git>/anonymise-a-realigner.json`, réécrit à chaque passe (vide : retiré). */
export function cheminEtatRealignement(racine) {
  const p = gitDans(racine, "rev-parse", "--git-path", "anonymise-a-realigner.json").trim();
  return /^([A-Za-z]:)?[\\/]/.test(p) ? p : join(racine, p);
}
export function ecrireEtatRealignement(racine, realignements) {
  try {
    const p = cheminEtatRealignement(racine);
    if (realignements.length) writeFileSync(p, JSON.stringify({ ts: new Date().toISOString(), realignements }, null, 1) + "\n", "utf8");
    else if (existsSync(p)) rmSync(p);
  } catch { /* l'état ne doit jamais bloquer un commit */ }
}

/** Pose `texte` à l'index sous le même mode : un objet neuf, une entrée mise à jour, rien d'autre. */
function reindexer(racine, entree, f, texte) {
  const sha = execFileSync("git", ["hash-object", "-w", "--stdin"],
    { cwd: racine, input: Buffer.from(texte, "utf8"), encoding: "utf8", maxBuffer: 64e6 }).trim();
  gitDans(racine, "--literal-pathspecs", "update-index", "--cacheinfo", entree.mode, sha, f);
  return sha;
}

/**
 * TF-1007 — L'EXEMPLE RENDU TAUTOLOGIQUE. Une ligne où un même pseudonyme remplace au moins deux
 * graphies DIFFÉRENTES d'origine : si elle opposait ces graphies, elle dit désormais « X, la clé
 * étant X ». On retrouve les graphies d'origine en alignant la ligne réécrite sur l'originale (les
 * morceaux entre deux pseudonymes sont restés identiques). Rend `{ ligne, pseudo, graphies }` —
 * le NOMBRE de graphies, jamais les graphies elles-mêmes, qui sont des noms réels.
 */
const PSEUDO = /Produit-\d{2,}|Client-[A-Z]{1,3}/g;
export function tautologiesCreees(avant, apres) {
  const la = avant.split("\n"), lp = apres.split("\n"), out = [];
  if (la.length !== lp.length) return out;
  for (let i = 0; i < lp.length; i++) {
    if (la[i] === lp[i]) continue;
    for (const pseudo of new Set(lp[i].match(PSEUDO) || [])) {
      const morceaux = lp[i].split(pseudo);
      if (morceaux.length < 3) continue;
      const re = new RegExp("^" + morceaux.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)") + "$");
      const m = re.exec(la[i]);
      if (!m) continue;
      const graphies = new Set(m.slice(1).filter((g) => g !== pseudo));
      if (graphies.size >= 2) out.push({ ligne: i + 1, pseudo, graphies: graphies.size });
    }
  }
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase().replaceAll("\\", "/")
    === process.argv[1].toLowerCase().replaceAll("\\", "/")) {
  let r;
  try { r = passer({ ecrire: !process.argv.includes("--essai") }); }
  catch (e) {
    // Tables illisibles : on arrête le convoi, on ne laisse pas passer.
    console.error("\nCOMMIT REFUSÉ — la chaîne d'anonymisation ne peut pas travailler.");
    console.error("  " + e.message);
    console.error("  Un anonymiseur qui ne peut pas anonymiser ne doit pas laisser passer.\n");
    process.exit(1);
  }

  // A-1 du 14/12/2026 : ce que la passe a réécrit à l'index se note pour `todo/post-commit-realigner.mjs`, qui, le commit fait,
  // réaligne l'index et la copie de travail sur la version commitée (voir l'en-tête de ce script-là).
  if (!process.argv.includes("--essai")) ecrireEtatRealignement(RACINE, r.realignements);
  for (const c of r.corriges) {
    console.error(`  [pseudonymisé et ré-indexé, copie de travail intacte] ${c.fichier} — ${c.termes} terme(s)`);
    // TF-2894 : la forme remplacée se DIT (à l'écran seulement : le journal, lui, ne garde jamais un nom réel, il ne compte que les termes).
    if (c.formes?.length) console.error(`    formes remplacées : ${c.formes.map((x) => `« ${x} »`).join(", ")}`);
    try {
      const { formes, ...sansFormes } = c;
      appendFileSync(JOURNAL, JSON.stringify({ ts: new Date().toISOString(), ...sansFormes }) + "\n", "utf8");
    } catch { /* le journal ne doit jamais bloquer un commit */ }
  }

  // TF-2894 — CE QUE LA SUBSTITUTION LAISSE DERRIÈRE SE DIT. Une forme remplacée ici et encore en clair dans un autre fichier SUIVI, c'est une recette qui cherche le nom
  // d'un côté et le pseudonyme de l'autre : le 26/11/2026, un banc de forge-design est devenu rouge ainsi (2 assertions), sans un mot du hameçon. Il avertit et le commit part.
  if (r.residus.length) {
    console.error(`\n  AVERTISSEMENT — ${r.residus.length} forme(s) remplacée(s) par ce commit restent EN CLAIR dans d'autres fichiers suivis (incohérence probable de recette, TF-2894) :`);
    for (const x of r.residus) {
      console.error(`  [forme restante] « ${x.forme} » (remplacée dans ${x.depuis.join(", ")}) reste dans ${x.total} autre(s) fichier(s) : ${x.fichiers.join(", ")}${x.total > x.fichiers.length ? `, … (${x.total - x.fichiers.length} de plus)` : ""}`);
    }
    const aReprendre = [...new Set(r.residus.flatMap((x) => x.tous))];
    console.error(`  Remède : pseudonymiser ces fichiers à leur tour, puis les indexer dans le MÊME commit — ${remede(aReprendre).map((a) => (/\s/.test(a) ? JSON.stringify(a) : a)).join(" ")}`);
    console.error("  puis `git add -- <ces fichiers>` et rejouer la recette du fichier corrigé AVANT de commiter ; une assertion qui cherche le nom réel doit chercher le pseudonyme.");
    console.error(`  (recherche des formes restantes : ${r.msResidus} ms.) Le commit part tel quel si vous ne faites rien.\n`);
  }

  // TF-1213 — un sidecar déjà ingéré qui vient d'être réécrit se ré-empreinte ici même, pour ne
  // jamais ressortir en B2 (« édité après ingestion ») chez le poste suivant. Un sidecar jamais
  // ingéré n'a rien à ré-empreindre : `reempreinter-lot` le dit (REFUS), et ce n'est qu'informatif
  // — ce n'est pas la porte qui ingère un lot neuf (`ingerer-lot.mjs`).
  for (const rp of r.reempreintes || []) {
    console.error(`  [ré-empreinte ${rp.verdict}] ${rp.fichier} — ${rp.message}`);
  }

  // TF-0993 — CE QUI A RÉSISTÉ SE DIT, EN AVERTISSANT : la non-substitution est voulue (couper un
  // identifiant casserait le code), donc le commit part — mais le nom part avec lui, et la porte le
  // trouvera dans l'histoire, au moment le plus cher. Le journal l'enregistre aussi : une trace qui
  // ne consigne que ce qu'elle a corrigé ment par omission sur ce qui reste.
  if (r.refuses.length) {
    console.error(`\n  AVERTISSEMENT — ${r.refuses.length} occurrence(s) d'un nom réel LAISSÉE(S) EN PLACE à dessein (collée(s) à un identifiant, TF-0927) :`);
    for (const x of r.refuses) {
      console.error(`  [résisté] ${x.fichier}${x.ligne ? `:${x.ligne}` : ""} — ${x.autour}\n    motif : ${x.motif}`);
      try {
        appendFileSync(JOURNAL, JSON.stringify({ ts: new Date().toISOString(), resiste: true, ...x }) + "\n", "utf8");
      } catch { /* le journal ne doit jamais bloquer un commit */ }
    }
    console.error("  Le commit part. Renommer l'identifiant à la main avant de publier, sans quoi la porte le trouvera dans l'histoire.\n");
  }

  if (r.tautologies.length) {
    console.error(`\n  AVERTISSEMENT — ${r.tautologies.length} ligne(s) où un même pseudonyme remplace des graphies DIFFÉRENTES (TF-1007) :`);
    for (const t of r.tautologies) console.error(`  [tautologie ?] ${t.fichier}:${t.ligne} — ${t.pseudo} remplace ${t.graphies} graphies distinctes`);
    console.error("  Si la phrase opposait ces graphies, elle ne dit plus rien : décrire l'exemple ou le prendre à un nom inventé (references\\ECRITURE.md, E-13).\n");
  }

  if (r.nomsPorteurs.length) {
    console.error("\nCOMMIT REFUSÉ — le NOM de ces fichiers porte un nom réel :");
    for (const n of r.nomsPorteurs) console.error(`  ${n.fichier}\n    → git mv -- "${n.fichier}" "${n.propose}"`);
    console.error("\n  Le contenu, lui, a été corrigé et ré-indexé. Renommer un fichier pendant votre");
    console.error("  commit casserait votre index : ce geste-là vous revient, et il tient sur une ligne.\n");
    process.exit(1);
  }
  process.exit(0);
}
