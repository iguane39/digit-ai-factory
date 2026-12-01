#!/usr/bin/env node
/**
 * fraicheur-depot.mjs — AVANT D'AFFIRMER CE QUE FAIT LE CODE D'UN DÉPÔT, ON MESURE L'ÉCART ENTRE LA
 * COPIE LUE ET LE DISTANT (TF-1642, 14/10/2026).
 *
 * LE FAIT, mesuré le 12/10/2026. Un rapport transmis affirmait qu'une chaîne de déploiement ne
 * désactivait jamais ses anciennes révisions et recommandait d'écrire ce ménage. Le clone lu était en
 * retard de 290 commits sur le distant ; le ménage existait depuis 13 jours, dans un script appelé
 * deux fois par le fichier de chaîne. Trois fautes : aucun `git fetch` (le contrôle de fraîcheur
 * d'ouverture ne juge que les dépôts de la Factory) ; une absence « prouvée » par une recherche dans
 * UN fichier ; une baisse de coût datée relevée sans relire `git log` autour de cette date.
 *
 * CE QUE LA SONDE REND. Pour un dépôt quelconque (hors Factory compris) : la référence lue (sha et
 * date de HEAD), la référence distante (suivie, sinon `<distant>/HEAD`, `main` ou `master`) et
 * l'écart en commits dans les deux sens, après un `git fetch` (sauf `--sans-fetch`). Elle dit le
 * geste qui suit : en retard ou divergé, lire la référence distante (`git show <ref>:<chemin>`,
 * `git grep <motif> <ref>`), jamais l'arbre local ; une absence se prouve par `git grep` sur toute la
 * référence, jamais par une recherche dans un fichier.
 *
 * Usage : node scripts/fraicheur-depot.mjs <dépôt> [--sans-fetch] [--distant origin] [--json]
 * Exit : 0 à jour ou en avance · 1 en retard ou divergé · 2 non jugeable (pas un dépôt, pas de distant).
 * RÉALIGNEMENT (TF-2966, 01/12/2026). Le 30/11, une racine restée 32 jours sur main (86 commits de retard, DIVERGE 86/9) n'avait pour remède que « lire
 * origin/main ». Quand la copie est en retard, la sonde MESURE la fusion (`git merge-tree --write-tree`, lecture seule) et offre le réalignement en un geste :
 * `merge --ff-only` sans commit propre, `merge --no-edit` quand la fusion passe sans conflit, AUCUN geste quand elle en a (les fichiers sont nommés), l'arbre non
 * propre dit. Elle signale aussi une racine HORS de la branche de travail que le produit déclare (section « Branche de travail » de son CLAUDE.md, phrase « ne se commite
 * jamais … sur `main` »), en retard ou non ; sans déclaration lisible, elle le dit (`branche_declaree.motif`) et ne signale rien. Les motifs à joker (`env/*`) ne sont pas jugés.
 * Lecture seule : `git fetch` met à jour les références distantes, rien d'autre ; aucun pull, aucune fusion jouée par la sonde.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Jamais de fenêtre d'identifiants (la sonde tourne aussi dans le hook d'ouverture, sans humain devant) :
// un distant qui en demande une rend un fetch en échec, déclaré, comme dans scripts/installer-projet.mjs.
const ENV = { ...process.env, GIT_TERMINAL_PROMPT: "0", GCM_INTERACTIVE: "never" };
const g = (d, ...a) => {
  const r = spawnSync("git", ["-C", d, ...a], { encoding: "utf8", timeout: 60000, env: ENV });
  return { ok: r.status === 0, sortie: (r.stdout || "").trim(), err: (r.stderr || "").trim() };
};

/**
 * TF-2966 (01/12/2026) : la fusion de HEAD et de la référence passe-t-elle sans conflit ? `git merge-tree --write-tree` ne touche ni l'arbre, ni l'index, ni les références
 * (il écrit seulement des objets, que git élaguera) : c'est la mesure en lecture seule. Rend { mesuree, passe, conflits, ... } ; `mesuree: false` quand git ne sait pas (version
 * sans `--write-tree`, avant 2.38) : la sonde ne devine pas, elle le dit.
 */
function mesurerFusion(d, ref) {
  const r = spawnSync("git", ["-C", d, "merge-tree", "--write-tree", "--name-only", "--no-messages", "HEAD", ref], { encoding: "utf8", timeout: 60000, env: ENV });
  if (r.status === 0) return { mesuree: true, passe: true, conflits: [], mode: "git merge-tree --write-tree" };
  if (r.status === 1) return { mesuree: true, passe: false, conflits: (r.stdout || "").split(/\r?\n/).slice(1).map((l) => l.trim()).filter(Boolean), mode: "git merge-tree --write-tree" };
  return { mesuree: false, passe: null, conflits: [], motif: `git merge-tree --write-tree a rendu ${r.status ?? r.error?.code} : ${String(r.stderr || r.error?.message || "").trim().split("\n")[0].slice(0, 120)}` };
}

/**
 * TF-2966 : la branche de travail que le produit DÉCLARE, lue à sa source — la section « Branche de travail » de son CLAUDE.md, la phrase qui dit qu'on ne commite JAMAIS sur
 * telles branches. Seuls les noms exacts (`main`) sont jugés ; un motif à joker (`env/*`) est nommé « non jugé » : la prose ne dit pas où le joker s'arrête (`env/dev1` est une
 * branche de développeur du même produit). Sans déclaration lisible, la sonde le dit et ne signale rien de plus.
 */
function brancheDeclaree(racine, branche) {
  const vide = (motif) => ({ source: null, branche, interdites: [], non_jugees: [], hors: false, motif });
  const f = join(racine, "CLAUDE.md");
  if (!existsSync(f)) return vide("aucune déclaration : pas de CLAUDE.md à la racine du dépôt");
  const t = readFileSync(f, "utf8").replace(/\r\n/g, "\n");
  const titre = /^##\s+Branche de travail[^\n]*$/m.exec(t);
  if (!titre) return vide("aucune déclaration : CLAUDE.md n'a pas de section « Branche de travail »");
  const reste = t.slice(titre.index + titre[0].length);
  const section = reste.slice(0, (/^##\s/m.exec(reste)?.index ?? reste.length));
  const phrase = section.split(/[.;]\s+|\n\s*\n/).find((p) => /\bjamais\b/i.test(p) && /commit/i.test(p));
  if (!phrase) return vide("aucune déclaration lisible : la section « Branche de travail » ne dit pas sur quelles branches on ne commite jamais");
  const noms = [...phrase.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  const interdites = noms.filter((n) => !n.includes("*") && /^[\w./-]+$/.test(n)), nonJugees = noms.filter((n) => n.includes("*"));
  return { source: "CLAUDE.md § Branche de travail", branche, interdites, non_jugees: nonJugees, hors: branche !== null && interdites.includes(branche), phrase: phrase.replace(/\s+/g, " ").trim() };
}

/** Mesure la fraîcheur d'un dépôt. Rend un objet verdict (voir l'en-tête). */
export function mesurerFraicheur(depot, { fetch = true, distant = "origin" } = {}) {
  const d = resolve(depot);
  if (!g(d, "rev-parse", "--git-dir").ok) return { depot: d, etat: "non_jugeable", motif: "pas un dépôt git" };
  const head = g(d, "rev-parse", "HEAD").sortie;
  const dateHead = g(d, "log", "-1", "--format=%cI", "HEAD").sortie;
  let fetchEtat = "non joué (--sans-fetch)";
  if (fetch) {
    const f = g(d, "fetch", "--quiet", distant);
    fetchEtat = f.ok ? "joué" : `en échec (${f.err.split("\n")[0].slice(0, 120)}) : écart mesuré sur la dernière référence distante connue`;
  }
  const candidats = ["@{u}", `${distant}/HEAD`, `${distant}/main`, `${distant}/master`];
  const ref = candidats.find((c) => g(d, "rev-parse", "--verify", "--quiet", c).ok);
  if (!ref) return { depot: d, etat: "non_jugeable", head, date_head: dateHead, fetch: fetchEtat, motif: `aucune référence distante (${candidats.join(", ")})` };
  const nomRef = ref === "@{u}" ? g(d, "rev-parse", "--abbrev-ref", "@{u}").sortie : ref;
  const shaRef = g(d, "rev-parse", ref).sortie;
  const retard = Number(g(d, "rev-list", "--count", `HEAD..${ref}`).sortie);
  const avance = Number(g(d, "rev-list", "--count", `${ref}..HEAD`).sortie);
  const etat = retard && avance ? "diverge" : retard ? "en_retard" : avance ? "en_avance" : "a_jour";
  const geste = retard
    ? `lire ${nomRef}, jamais l'arbre local : git -C "${d}" show ${nomRef}:<chemin> ; une absence se prouve par git -C "${d}" grep <motif> ${nomRef} (toute la référence) ; une variation datée se relit par git -C "${d}" log ${nomRef} --since <date> --until <date>`
    : "l'arbre local est à jour du distant : il peut être lu ; une absence se prouve toujours par git grep sur tout le dépôt, jamais dans un fichier";
  // TF-2966 : la fusion se mesure (lecture seule) et le réalignement s'offre en un geste ; une racine hors de la branche de travail déclarée se signale, retard ou non.
  const branche = g(d, "symbolic-ref", "--short", "-q", "HEAD").sortie || null;
  const arbrePropre = g(d, "status", "--porcelain").sortie === "";
  const declaree = brancheDeclaree(g(d, "rev-parse", "--show-toplevel").sortie || d, branche);
  const fusion = !retard ? null : avance ? mesurerFusion(d, ref) : { mesuree: true, passe: true, conflits: [], mode: "avance rapide : aucun commit propre" };
  const reserve = arbrePropre ? "" : " — arbre NON propre : enregistrer ou remiser avant, la fusion le refuse sinon";
  const realignement = !retard ? null
    : !avance ? `réalignement (avance rapide, sans conflit par construction) : git -C "${d}" merge --ff-only ${nomRef}${reserve}`
      : fusion.passe === true ? `réalignement (${avance} commit(s) propres, fusion sans conflit mesurée par git merge-tree, lecture seule) : git -C "${d}" merge --no-edit ${nomRef}${reserve}`
        : fusion.passe === false ? `AUCUN réalignement automatique : la fusion a ${fusion.conflits.length} conflit(s) (${fusion.conflits.slice(0, 5).join(", ")}${fusion.conflits.length > 5 ? `, … ${fusion.conflits.length - 5} de plus` : ""}) — les résoudre à la main, ou lire ${nomRef}`
          : `fusion non mesurée (${fusion.motif}) : lire ${nomRef}`;
  const signalBranche = declaree.hors
    ? `RACINE HORS de la branche de travail déclarée : sur « ${branche} », que ${declaree.source} interdit au travail (« ${declaree.phrase} ») ; travailler sur une branche de travail, et quitter « ${branche} » avant de réaligner`
    : null;
  return { depot: d, etat, head, date_head: dateHead, reference: nomRef, sha_reference: shaRef,
    date_reference: g(d, "log", "-1", "--format=%cI", ref).sortie, retard, avance, fetch: fetchEtat,
    geste: [retard ? geste : null, retard ? signalBranche : null, realignement].filter(Boolean).join(" ; ") || geste,
    fusion, arbre_propre: arbrePropre, branche, branche_declaree: declaree, realignement, signal_branche: signalBranche,
    citation: `lu à ${head.slice(0, 8)} (${dateHead}), ${nomRef} à ${shaRef.slice(0, 8)} : ${retard} commit(s) de retard, ${avance} d'avance` };
}

const lanceEnDirect = process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();
if (lanceEnDirect) {
  const args = process.argv.slice(2);
  const iD = args.indexOf("--distant");
  const iValeur = iD >= 0 ? iD + 1 : -1;   // sans --distant, iD + 1 vaudrait 0 et écarterait le dépôt lui-même
  const depot = args.find((a, i) => !a.startsWith("--") && i !== iValeur);
  if (!depot) { console.error("usage : node scripts/fraicheur-depot.mjs <dépôt> [--sans-fetch] [--distant origin] [--json]"); process.exit(2); }
  const v = mesurerFraicheur(depot, { fetch: !args.includes("--sans-fetch"), distant: iD >= 0 ? args[iD + 1] : "origin" });
  if (args.includes("--json")) console.log(JSON.stringify(v, null, 1));
  else if (v.etat === "non_jugeable") console.log(`[NON JUGEABLE] ${v.depot} — ${v.motif}`);
  else {
    const libelle = { a_jour: "À JOUR", en_avance: "EN AVANCE", en_retard: "EN RETARD", diverge: "DIVERGÉ" }[v.etat];
    console.log(`[${libelle}] ${v.depot} — ${v.citation} (fetch ${v.fetch})`);
    console.log(`  geste : ${v.geste}`);
    if (v.signal_branche && !v.retard) console.log(`  ${v.signal_branche}`);
  }
  process.exit(v.etat === "non_jugeable" ? 2 : v.retard ? 1 : 0);
}
