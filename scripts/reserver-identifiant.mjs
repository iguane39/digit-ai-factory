#!/usr/bin/env node
/**
 * reserver-identifiant.mjs — RÉSERVER LES NUMÉROS DE RETOUR (RT-n, RP-n…) D'UN LOT AVANT DE L'ÉCRIRE (TF-2821, 05/12/2026).
 *
 * LE FAIT, deux fois en 20 jours. Le 15/11/2026, deux sessions d'un même produit ont pris le premier indice libre et leurs identifiants RP-41 se sont croisés ; le 27/11/2026, un second
 * lot est arrivé au sas sous le nom d'un lot déjà ingéré, avec RT-64 à RT-66 déjà définis par le premier. `allouer-indice.mjs --reserver` réserve l'INDICE d'un lot ; rien ne réservait ses
 * IDENTIFIANTS. Le juge de lot (`LOT-IDS`) les voit APRÈS l'écriture, quand le lot d'une autre session est déjà écrit quelque part qu'il lit. Ici, comme `reserver-decision.mjs` pour les
 * numéros de décision, l'outil rend les prochains numéros libres ET les inscrit, sous verrou, en une seule opération.
 *
 *   node scripts/reserver-identifiant.mjs --famille RT [--nombre 3] [--produit <dossier>]
 *
 * Le plancher est le plus grand numéro de la famille défini par un lot du produit : ses lots (`forge/retours/` et `old\`), les copies que le pilot a reçues (sous pseudonyme) et les lots
 * remis pas encore accueillis (le sas) — `plusGrandId` de `gabarits/oracle-lot-retours.mjs`. S'y ajoutent les numéros que les AUTRES sessions vivantes du produit ont réservés, et ceux que
 * cette session a réservés avant (un second appel rend des numéros neufs, jamais les mêmes). La réservation est une revendication au registre des sessions du produit
 * (`forge/sessions.jsonl`), de chemin « ids/<famille>-<n> » : elle vaut tant que la session vit (15 minutes après sa dernière preuve de vie), comme celle de `allouer-indice --reserver`.
 *
 * Sortie : un identifiant par ligne sur la sortie standard (« RT-71 »), le détail sur la sortie d'erreur. Exit : 0 réservé · 1 refus · 2 usage erroné, hors d'un produit, session non identifiée.
 *
 * CE QUE L'OUTIL NE COUVRE PAS (dit) : deux POSTES invisibles l'un à l'autre (le registre vit chez le produit, sur le poste) ; une session qui prend un numéro sans lui (`LOT-IDS` le refuse
 * à la remise) ; un numéro réservé puis jamais écrit (le trou reste, un trou n'est pas une erreur) ; un lot d'une famille que ses lots n'ont encore jamais définie (le plancher est 0, le premier
 * numéro est 1 — la famille « RT » de ce produit n'a alors pas d'historique à lire).
 */
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import { sessionCourante } from "../oracles/lib-session.mjs";
import { cleDeChemin, etatDesSessions, ligneRevendique, racineDeSession, registreDe, sousVerrouDuRegistre } from "../oracles/lib-sessions.mjs";
import { plusGrandId } from "../gabarits/oracle-lot-retours.mjs";

export class ErreurUsage extends Error {}

export const USAGE = `Usage :
  node scripts/reserver-identifiant.mjs --famille RT [--nombre 3] [--produit <dossier>]
  node scripts/reserver-identifiant.mjs --help | -h

Rend et réserve les prochains numéros libres de la famille (RT, RP…) pour la session courante, un par ligne.
Le plancher est le plus grand numéro défini par les lots du produit, copies du pilot et sas compris, plus les numéros réservés par les autres sessions vivantes.
Sortie : 0 réservé ; 1 refus ; 2 usage erroné, hors d'un produit, ou session non identifiée (FORGE_SESSION_ID ou CLAUDE_CODE_SESSION_ID).
`;

const MOTIF_RESERVE = /^ids\/([A-Z]{2})-(\d+)$/;

/** Les numéros de la famille réservés par les sessions VIVANTES du registre (la session courante comprise). */
export function numerosReserves(etat, famille) {
  let max = 0;
  for (const s of etat.vivantes) for (const r of s.tient.values()) {
    const m = MOTIF_RESERVE.exec(String(r.chemin));
    if (m && m[1] === famille) max = Math.max(max, Number(m[2]));
  }
  return max;
}

/**
 * Réserve `nombre` numéros de `famille` pour `session`, sous verrou. Rend { famille, ids, plancher, voisins, pilot, registre, session }.
 * Lève `ErreurUsage` hors d'un produit ou sans session identifiée.
 */
export function reserverIdentifiants({ famille, nombre = 1, produit = process.cwd(), session = sessionCourante(), maintenant = Date.now() }) {
  const fam = String(famille || "").toUpperCase();
  if (!/^R[A-Z]$/.test(fam)) throw new ErreurUsage(`--famille attend deux lettres commençant par R (RT, RP…), reçu « ${famille ?? ""} »`);
  const n = Number(nombre);
  if (!Number.isInteger(n) || n < 1 || n > 200) throw new ErreurUsage(`--nombre attend un entier de 1 à 200, reçu « ${nombre} »`);
  if (!session?.id) throw new ErreurUsage("la réservation exige une session identifiée : FORGE_SESSION_ID (posée par le hook SessionStart) ou CLAUDE_CODE_SESSION_ID");
  const racine = racineDeSession({ depart: resolve(produit), env: {} });
  const reg = registreDe(racine);
  const retours = join(racine, "forge", "retours");
  if (!reg.fichier || !existsSync(retours)) throw new ErreurUsage(`${resolve(produit)} n'est pas un produit (aucun forge/retours/ ni forge/sessions.jsonl en remontant) : désigner le produit avec --produit <dossier>`);
  const lots = plusGrandId(retours, fam);
  let r;
  sousVerrouDuRegistre(reg, (lu) => {
    const etat = etatDesSessions(lu.lignes, { maintenant });
    const plancher = Math.max(lots.max, numerosReserves(etat, fam));
    const ids = Array.from({ length: n }, (_, i) => `${fam}-${plancher + 1 + i}`);
    r = { famille: fam, ids, plancher, voisins: lots.voisins, pilot: lots.pilot };
    return ids.map((id) => ligneRevendique({ session: session.id, chemin: `ids/${id}`, origine: "reserver-identifiant" }, maintenant));
  });
  return { ...r, registre: reg.fichier, session: session.id, source: session.source, cle: cleDeChemin(`ids/${r.ids[0]}`) };
}

export function executerCli(argv, { sortie = (t) => process.stdout.write(t), erreur = (t) => process.stderr.write(t) } = {}) {
  if (argv.includes("--help") || argv.includes("-h")) { sortie(USAGE); return 0; }
  const valeurs = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!["--famille", "--nombre", "--produit"].includes(a) || i + 1 >= argv.length) { erreur(`option inconnue ou sans valeur : ${a}\n${USAGE}`); return 2; }
    valeurs[a.slice(2)] = argv[++i];
  }
  if (valeurs.famille === undefined) { erreur(`--famille est obligatoire\n${USAGE}`); return 2; }
  try {
    const r = reserverIdentifiants({ famille: valeurs.famille, nombre: valeurs.nombre ?? 1, produit: valeurs.produit ?? process.cwd() });
    sortie(`${r.ids.join("\n")}\n`);
    erreur(`${r.ids.length} identifiant(s) ${r.famille} réservé(s) pour la session ${r.session.slice(0, 8)} (${r.source}) : ${r.ids[0]}${r.ids.length > 1 ? ` à ${r.ids[r.ids.length - 1]}` : ""} ; `
      + `plancher ${r.plancher} (${r.voisins} lot(s) lu(s), ${r.pilot ? "pilot et sas compris" : "pilot introuvable : copies du pilot et sas NON lus"}), registre ${r.registre}\n`);
    return 0;
  } catch (e) { erreur(`${e.message}\n`); return e instanceof ErreurUsage ? 2 : 1; }
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  process.exit(executerCli(process.argv.slice(2)));
}
