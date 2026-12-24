#!/usr/bin/env node
/**
 * installer-essai-nocturne.mjs — POSE, LIT ET RETIRE LA TÂCHE PLANIFIÉE QUI JOUE CHAQUE NUIT L'ESSAI DE LA PORTE DE VERSION STABLE (TF-3337, ACT-06, 23/12/2026).
 *
 * LE FAIT, mesuré le 23/12/2026 : une publication de version stable garde le porteur 197 minutes devant la porte, parce qu'elle se joue en session. La tâche joue
 * `scripts/lancer-essai-nocturne.mjs` une fois par nuit ; l'ouverture du pilot lit son journal et n'appelle le porteur que sur une porte verte.
 *
 * Usage : node scripts\installer-essai-nocturne.mjs --poser [--heure HH:MM] [--rattrapage]
 *                                                                                pose la tâche (03:00 par défaut) ; la reposer la REMPLACE, elle ne se double jamais ;
 *         node scripts\installer-essai-nocturne.mjs --etat                       lit la tâche (prochaine exécution, dernière exécution et son résultat, commande, réglage) et les 7 derniers essais nocturnes du journal ;
 *         node scripts\installer-essai-nocturne.mjs --retirer                    retire la tâche (déjà absente : exit 0).
 *         Options communes : --racine <dossier> (le poste ; défaut : la racine du parc) · --pilot <dossier> (le pilot que vise la tâche ; défaut : celui de ce script) · --json.
 * Exit : 0 fait · 1 geste de `schtasks` refusé ou résultat non conforme à la relecture · 2 usage, ou pilot refusé.
 *
 * LA TÂCHE : une exécution par nuit (`/SC DAILY`), à l'heure donnée, sous le COMPTE DE LA SESSION qui la pose (`/IT`, sans `/RU` ni `/RP` : aucun mot de passe n'est enregistré). Elle lance
 * `conhost.exe --headless <node> <pilot>\scripts\lancer-essai-nocturne.mjs --racine <racine>` : la console du lanceur est masquée, aucune fenêtre ne s'ouvre, et le lanceur masque celle de la porte.
 * `/F` remplace une tâche de même nom : poser 2 fois ne crée pas 2 tâches. Après la pose, la tâche est RELUE et sa commande doit nommer le lanceur : sinon exit 1.
 * Le pilot visé est celui du poste (`<racine>\digit-ai-factory`) : un arbre de campagne (`_wt-*`) ou une version tirée (`_stable\…`) disparaît un jour, la tâche viserait un dossier absent.
 *
 * LE RATTRAPAGE (`--poser --rattrapage`, D-327 (b) du 24/12/2026). Le fait : la première nuit, du 23 au 24/12/2026, le poste était fermé à 03:00 et la tâche n'a rien joué ; le porteur a retenu
 * « l'essai manqué de la nuit se joue quand vous rouvrez le poste, branché ». La tâche naît alors d'une définition (`schtasks /Create /XML`, écrite dans le dossier du canal stable puis retirée) :
 * elle se déclenche à l'heure dite ET au déverrouillage de la session, et un départ manqué part dès que le planificateur le peut. Sa commande porte `--rattrapage --heure HH:MM` : le lanceur ne
 * joue qu'un essai par nuit. La pose est relue 2 fois : sa commande, puis son réglage ; un réglage relu sans rattrapage rend exit 1. Sans `--rattrapage`, `--poser` repose le réglage le plus sûr.
 *
 * BORNES, déclarées : la tâche ne réveille PAS un poste en veille ; sans `--rattrapage`, une nuit où le poste est éteint ou en veille à l'heure dite est perdue ; elle ne tourne QUE session ouverte
 * (`/IT`) ; elle ne démarre pas sur batterie (réglage par défaut de `schtasks`) ; le code de sortie de la tâche vaut toujours 0 (`conhost --headless` ne transmet pas celui de node) : le verdict
 * se lit au journal du canal stable (`--etat`), jamais au « dernier résultat » du planificateur ; la commande de la tâche tient en 261 caractères au plus ; l'AUTRE poste se pose à part, depuis son pilot.
 * NON JUGÉ : la pose sur le vrai planificateur n'est pas jouée par la recette (`FORGE_SCHTASKS_SCRIPT` désigne un faux `schtasks`) ; la relecture qui suit chaque pose le juge sur le poste réel.
 */
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { dossierCanal, journaliser, racineDuPoste } from "./lib-canal-stable.mjs";
import { dateLocale, definitionAvecRattrapage, essaisNocturnes, GESTE_POSE, GESTE_RETRAIT, HEURE_PAR_DEFAUT, lireReglage, lireTache, MOTIF_HEURE, NOM_TACHE, reglageDit, schtasks } from "./lib-essai-nocturne.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const json = args.includes("--json");
const dire = (o, texte, code) => { console.log(json ? JSON.stringify(o) : texte); process.exit(code); };
const refuser = (m) => { console.error(`installer-essai-nocturne : ${m}\nusage : node scripts/installer-essai-nocturne.mjs --poser [--heure HH:MM] [--rattrapage] | --etat | --retirer [--racine <dossier>] [--pilot <dossier>] [--json]`); process.exit(2); };

const gestes = ["--poser", "--etat", "--retirer"].filter((g) => args.includes(g));
if (gestes.length !== 1) refuser("un seul geste attendu : --poser, --etat ou --retirer");
const geste = gestes[0];
const pilot = resolve(opt("--pilot") || resolve(ICI, ".."));
const racine = resolve(opt("--racine") || racineDuPoste(pilot));

/** La commande de la tâche : la console du lanceur est masquée par `conhost --headless`. */
const commandeDeLaTache = (nodeExe, lanceur, racinePoste) => `conhost.exe --headless "${nodeExe}" "${lanceur}" --racine "${racinePoste}"`;

const dits = (t) => (t.etat === "posee"
  ? `tâche ${NOM_TACHE} : posée — prochaine exécution ${t.prochaine}, statut ${t.statut}, dernière exécution ${t.derniere}, dernier résultat ${t.dernier_resultat} (le planificateur ne dit pas le verdict : voir les essais), compte ${t.compte}, commande ${t.commande}`
  : t.etat === "absente" ? `tâche ${NOM_TACHE} : absente de ce poste` : `tâche ${NOM_TACHE} : NON relevée (${t.motif})`);

if (geste === "--etat") {
  const tache = lireTache();
  const reglage = tache.etat === "posee" ? lireReglage() : null;
  const essais = essaisNocturnes(racine, 7);
  const lignes = essais.map((e) => `  ${dateLocale(e.ts)} · ${e.verdict} · ${e.candidat ?? "candidat inconnu"} · ${Number.isInteger(e.echecs) ? `${e.echecs} échec(s)` : "échecs non lus"} · ${e.duree_s ?? "?"} s${e.declenche ? ` · ${e.declenche === "rattrapage" ? `rattrapé, ${e.retard_min} min après l'heure dite` : "à l'heure dite"}` : ""} · ${e.sortie ?? "sortie non notée"}`);
  dire({ verdict: "ok", geste: "etat", tache, reglage, essais }, [dits(tache), ...(tache.etat === "posee" ? [`réglage : ${reglageDit(reglage)}`] : []), `les ${essais.length} derniers essais nocturnes du journal du canal stable (${join(racine, "_stable", "journal.jsonl")}) :`, ...(lignes.length ? lignes : ["  aucun"])].join("\n"), 0);
}

if (geste === "--retirer") {
  const avant = lireTache();
  if (avant.etat === "illisible") dire({ verdict: "FAIL", geste: "retirer", tache: avant }, `${dits(avant)} : rien n'est retiré`, 1);
  if (avant.etat === "absente") dire({ verdict: "ok", geste: "retirer", retiree: false }, `${dits(avant)} : rien à retirer`, 0);
  const r = schtasks(["/Delete", "/TN", NOM_TACHE, "/F"]);
  const apres = lireTache();
  if (r.status !== 0 || apres.etat === "posee") dire({ verdict: "FAIL", geste: "retirer", status: r.status, erreur: r.err.slice(0, 200) }, `retrait REFUSÉ (exit ${r.status}) : ${r.err.slice(0, 200)} ; la tâche ${apres.etat === "posee" ? "est toujours posée" : "n'est plus lue"}`, 1);
  journaliser(racine, { geste: GESTE_RETRAIT });
  dire({ verdict: "ok", geste: "retirer", retiree: true }, `tâche ${NOM_TACHE} retirée : relue absente`, 0);
}

// --poser
const heure = opt("--heure") ?? HEURE_PAR_DEFAUT;
if (!MOTIF_HEURE.test(heure)) refuser(`--heure « ${heure} » : attendu HH:MM sur 24 heures (03:00)`);
const rattrapage = args.includes("--rattrapage");
if (basename(pilot).toLowerCase() !== "digit-ai-factory") refuser(`le pilot visé « ${pilot} » n'est pas le pilot du poste (\`<racine>\\digit-ai-factory\`) : un arbre de campagne ou une version tirée disparaît un jour, et la tâche viserait un dossier absent ; poser depuis \`<racine>\\digit-ai-factory\``);
const lanceur = join(pilot, "scripts", "lancer-essai-nocturne.mjs");
if (!existsSync(lanceur)) refuser(`le lanceur est absent : ${lanceur}`);
const commande = commandeDeLaTache(process.execPath, lanceur, racine);
if (!rattrapage && commande.length > 261) refuser(`la commande de la tâche fait ${commande.length} caractères, 261 au plus (limite de /TR) : ${commande}`);
// La tâche avec rattrapage nomme le compte de la session dans sa définition (le déclencheur de déverrouillage et le principal) : sans lui, rien ne se pose.
const compte = process.env.USERDOMAIN && process.env.USERNAME ? `${process.env.USERDOMAIN}\\${process.env.USERNAME}` : null;
if (rattrapage && !compte) refuser("le compte de la session ne se lit pas (variables USERDOMAIN et USERNAME) : la tâche avec rattrapage le nomme dans sa définition");
const avant = lireTache();
if (avant.etat === "illisible") dire({ verdict: "FAIL", geste: "poser", tache: avant }, `${dits(avant)} : rien n'est posé`, 1);

let r;
if (rattrapage) {
  // Les drapeaux de `schtasks` ne posent ni 2 déclencheurs ni le départ manqué rattrapé : la tâche naît d'une définition, écrite dans le dossier du canal puis retirée, pose réussie ou non.
  const j = new Date();
  const jour = `${j.getFullYear()}-${String(j.getMonth() + 1).padStart(2, "0")}-${String(j.getDate()).padStart(2, "0")}`;
  const definition = definitionAvecRattrapage({ compte, heure, jour, programme: "conhost.exe", argumentsLigne: `--headless "${process.execPath}" "${lanceur}" --racine "${racine}" --rattrapage --heure ${heure}` });
  const canal = dossierCanal(racine);
  mkdirSync(canal, { recursive: true });
  const fichier = join(canal, "tache-essai-nocturne.xml");
  writeFileSync(fichier, `\ufeff${definition}`, "utf16le");
  try { r = schtasks(["/Create", "/TN", NOM_TACHE, "/XML", fichier, "/F"]); } finally { rmSync(fichier, { force: true }); }
} else {
  r = schtasks(["/Create", "/TN", NOM_TACHE, "/SC", "DAILY", "/ST", heure, "/TR", commande, "/RL", "LIMITED", "/IT", "/F"]);
}
if (r.status !== 0) dire({ verdict: "FAIL", geste: "poser", status: r.status, erreur: r.err.slice(0, 300) }, `pose REFUSÉE par schtasks (exit ${r.status}) : ${r.err.slice(0, 300)}`, 1);
const apres = lireTache();
if (apres.etat !== "posee" || !String(apres.commande).includes("lancer-essai-nocturne.mjs")) {
  dire({ verdict: "FAIL", geste: "poser", tache: apres }, `pose NON conforme à la relecture : ${dits(apres)} ; la commande attendue nomme lancer-essai-nocturne.mjs`, 1);
}
const reglage = lireReglage();
if (rattrapage && !(reglage && reglage.rattrapage && String(apres.commande).includes("--rattrapage") && !reglage.reveil && !reglage.sur_batterie)) {
  dire({ verdict: "FAIL", geste: "poser", tache: apres, reglage }, `pose NON conforme à la relecture : réglage relu « ${reglageDit(reglage)} », commande ${apres.commande} ; attendu le rattrapage à l'ouverture du poste, sans réveil ni départ sur batterie, et une commande qui porte --rattrapage`, 1);
}
journaliser(racine, { geste: GESTE_POSE, heure, remplacee: avant.etat === "posee", rattrapage });
const cadence = rattrapage ? `une exécution par nuit à ${heure}, rattrapée à l'ouverture du poste (déverrouillage de la session, départ manqué rattrapé), un seul essai par nuit` : `une exécution par nuit à ${heure}, sans rattrapage`;
dire({ verdict: "ok", geste: "poser", heure, rattrapage, remplacee: avant.etat === "posee", tache: apres, reglage }, `tâche ${NOM_TACHE} ${avant.etat === "posee" ? "REMPLACÉE (une seule tâche)" : "posée"} : ${cadence}, session ouverte, sans mot de passe enregistré ; relue — ${dits(apres)} ; réglage : ${reglageDit(reglage)}`, 0);
