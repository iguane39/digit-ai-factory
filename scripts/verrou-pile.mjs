#!/usr/bin/env node
/**
 * verrou-pile.mjs — UNE SÉRIE LONGUE SE REVENDIQUE COMME VERROU DE PILE AU REGISTRE DES SESSIONS (TF-2961, 01/12/2026).
 *
 * LE FAIT. Deux sessions vivantes d'un même produit partagent sa pile docker locale : une série `make test` a rendu 6 échecs pendant que l'autre
 * session modifiait un fichier monté ; rejouée sur pile calme, exit 0. Le registre `forge/sessions.jsonl` (D-218 (b)) sait déjà qui tient quel
 * fichier ; cet outil y inscrit le verrou de la pile, et `oracles/hook-sessions.mjs` avertit toute AUTRE session qui écrit un fichier monté
 * pendant que le verrou tient. Rien n'est bloqué : le registre avertit, il ne décide pas (oracles/lib-verrou-pile.mjs, section « CE QU'IL NE FAIT PAS »).
 *
 *   node scripts/verrou-pile.mjs --executer [--pile docker] [--monte <dossier>]... [--compose <fichier>] [--produit <dossier>] -- <commande> [args…]
 *        pose le verrou (série = la commande), joue la commande, libère le verrou — même sur échec — et rend le code de la commande.
 *        Le geste à employer pour une série longue : `node <pilot>/scripts/verrou-pile.mjs --executer --compose docker-compose.yml -- make test`.
 *   node scripts/verrou-pile.mjs --poser --serie "<la série>" [mêmes options]   pose le verrou sans lancer de commande (à libérer ensuite) ;
 *   node scripts/verrou-pile.mjs --liberer [--pile docker] [--produit <dossier>]   libère le verrou de cette session ;
 *   node scripts/verrou-pile.mjs --lire [--pile <nom>] [--produit <dossier>] [--json]   les verrous des sessions vivantes ; lecture seule.
 * `--monte` (répétable) : un dossier monté dans la pile, relatif à la racine du produit ; `--compose` lit les volumes « ./dossier:/conteneur » d'un fichier
 * compose (les deux s'additionnent). Un verrou sans dossier monté se lit, mais n'avertit aucune écriture : l'outil le dit.
 * Le dossier de travail désigne le produit (le premier dossier qui porte forge/, .claude/ ou .git en remontant) ; `--produit` le désigne autrement.
 * Il exige une session identifiée (FORGE_SESSION_ID, posée par le hook SessionStart, ou CLAUDE_CODE_SESSION_ID).
 *
 * Sortie : 0 fait (ou lecture) ; 1 refus (une autre session vivante tient cette pile : sa série, son heure, ses dossiers montés), ou, avec --executer,
 * le code de la commande ; 2 usage erroné, hors d'un produit, ou sans session identifiée.
 */
import { resolve } from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { sessionCourante } from "../oracles/lib-session.mjs";
import { etatDesSessions, lireRegistre, racineDeSession, registreDe } from "../oracles/lib-sessions.mjs";
import { PILE_PAR_DEFAUT, battreVie, libererVerrouPile, monteDeCompose, normaliserMonte, poserVerrouPile, verrousDePile } from "../oracles/lib-verrou-pile.mjs";

/** Le battement de vie d'une série longue : sous les 5 minutes que le registre attend d'une session (VIE_INTERVALLE_MIN), loin des 15 de l'expiration. */
const BATTEMENT_MS = 4 * 60_000;
const heure = (t) => { const d = new Date(t); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
const decrire = (v) => `pile « ${v.pile} » tenue par la session ${v.session.slice(0, 8)}${v.serie ? `, série « ${v.serie} »` : ""}, depuis ${heure(Date.parse(v.depuis))}, `
  + `${v.monte.length ? `dossiers montés : ${v.monte.join(", ")}` : "aucun dossier monté déclaré (aucune écriture n'avertit)"}`;

export function executerCli(argv, { sortie = (t) => process.stdout.write(t), erreur = (t) => process.stderr.write(t), env = process.env } = {}) {
  const coupe = argv.indexOf("--");
  const options = coupe >= 0 ? argv.slice(0, coupe) : argv;
  const commande = coupe >= 0 ? argv.slice(coupe + 1) : [];
  const AVEC_VALEUR = new Set(["--pile", "--serie", "--monte", "--compose", "--produit"]);
  const MODES = new Set(["--executer", "--poser", "--liberer", "--lire"]);
  let mode = null, json = false;
  const v = { pile: null, serie: null, produit: null, compose: null };
  const monte = [];
  for (let i = 0; i < options.length; i++) {
    const a = options[i];
    if (MODES.has(a)) { if (mode) { erreur(`un seul mode à la fois : ${mode} et ${a}\n`); return 2; } mode = a; continue; }
    if (a === "--json") { json = true; continue; }
    if (!AVEC_VALEUR.has(a) || i + 1 >= options.length) { erreur(`option inconnue ou sans valeur : ${a}\n`); return 2; }
    const valeur = options[++i];
    if (a === "--monte") monte.push(valeur); else v[a.slice(2)] = valeur;
  }
  if (!mode) { erreur("un mode est exigé : --executer, --poser, --liberer ou --lire (voir l'en-tête du script)\n"); return 2; }
  if (mode === "--executer" && !commande.length) { erreur("--executer exige la commande après « -- »\n"); return 2; }
  if (mode === "--poser" && !v.serie) { erreur("--poser exige --serie \"<la série>\"\n"); return 2; }
  const depart = resolve(v.produit ?? process.cwd());
  const racine = racineDeSession({ depart, env: {} });
  const reg = registreDe(racine);
  if (!reg.fichier) { erreur(`${depart} n'est sous aucun produit (aucun dossier forge/ en remontant) : le registre des sessions vit chez un produit\n`); return 2; }
  try {
    if (mode === "--lire") {
      const etat = etatDesSessions(lireRegistre(reg.racines).lignes);
      const verrous = verrousDePile(etat).filter((x) => !v.pile || x.pile === v.pile);
      if (json) sortie(`${JSON.stringify({ produit: racine, verrous })}\n`);
      else if (!verrous.length) sortie("aucun verrou de pile : la pile est libre\n");
      else for (const x of verrous) sortie(`${decrire(x)}\n`);
      return 0;
    }
    const pile = v.pile ?? PILE_PAR_DEFAUT;
    const session = sessionCourante({ env });
    if (!session?.id) { erreur("une session identifiée est exigée : FORGE_SESSION_ID (posée par le hook SessionStart) ou CLAUDE_CODE_SESSION_ID\n"); return 2; }
    if (mode === "--liberer") {
      const r = libererVerrouPile(reg, { session: session.id, pile });
      sortie(r.libere ? `verrou de la pile « ${pile} » libéré\n` : `cette session ne tenait pas la pile « ${pile} »\n`);
      return 0;
    }
    let montes;
    try { montes = normaliserMonte([...monte.map((m) => resolve(racine, m)), ...(v.compose ? monteDeCompose(resolve(racine, v.compose), racine) : []).map((m) => resolve(racine, m))], racine); }
    catch (e) { erreur(`--compose illisible : ${e.message}\n`); return 2; }
    const serie = mode === "--executer" ? commande.join(" ") : v.serie;
    const r = poserVerrouPile(reg, { session: session.id, pile, serie, monte: montes });
    if (r.refus) { erreur(`REFUS : ${decrire(r.refus)} — attendre sa fin (--lire), ou la lui laisser\n`); return 1; }
    erreur(`verrou de la pile « ${pile} » ${r.deja ? "déjà tenu, mis à jour" : "posé"} pour la session ${session.id.slice(0, 8)} : ${serie}${montes.length ? ` — dossiers montés : ${montes.join(", ")}` : " — AUCUN dossier monté déclaré : aucune écriture n'avertira (--monte ou --compose)"}\n`);
    if (mode === "--poser") return 0;
    // --executer : la série se joue, le verrou se libère dans tous les cas. Une série de plus de 15 minutes sans autre trace de la session serait comptée expirée
    // (le verrou tomberait en pleine série) : un battement de vie s'écrit toutes les 4 minutes tant que la série tourne (FORGE_VERROU_PILE_BATTEMENT_MS pour les essais).
    const unique = commande.length === 1 && /\s/.test(commande[0]);
    const battementMs = Number(env.FORGE_VERROU_PILE_BATTEMENT_MS) > 0 ? Number(env.FORGE_VERROU_PILE_BATTEMENT_MS) : BATTEMENT_MS;
    return new Promise((fin) => {
      let fini = false;
      const enfant = spawn(commande[0], unique ? [] : commande.slice(1), { cwd: racine, stdio: "inherit", shell: unique, env });
      const battement = setInterval(() => { try { battreVie(reg, { session: session.id }); } catch { /* un battement manqué : le suivant, ou l'expiration, le dira */ } }, battementMs);
      const terminer = (code, panne) => {
        if (fini) return;
        fini = true;
        clearInterval(battement);
        try { libererVerrouPile(reg, { session: session.id, pile }); } catch (e) { erreur(`libération du verrou en échec : ${e.message}\n`); }
        erreur(`verrou de la pile « ${pile} » libéré (la série a rendu ${panne ? `une erreur : ${panne.message}` : `le code ${code}`})\n`);
        fin(panne ? 1 : (code ?? 1));
      };
      enfant.on("error", (e) => terminer(null, e));
      enfant.on("close", (code) => terminer(code, null));
    });
  } catch (e) { erreur(`${e.message}\n`); return 2; }
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  process.exit(await executerCli(process.argv.slice(2)));
}
