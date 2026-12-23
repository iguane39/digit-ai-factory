#!/usr/bin/env node
/**
 * installer-essai-nocturne.mjs — POSE, LIT ET RETIRE LA TÂCHE PLANIFIÉE QUI JOUE CHAQUE NUIT L'ESSAI DE LA PORTE DE VERSION STABLE (TF-3337, ACT-06, 23/12/2026).
 *
 * LE FAIT, mesuré le 23/12/2026 : une publication de version stable garde le porteur 197 minutes devant la porte, parce qu'elle se joue en session. La tâche joue
 * `scripts/lancer-essai-nocturne.mjs` une fois par nuit ; l'ouverture du pilot lit son journal et n'appelle le porteur que sur une porte verte.
 *
 * Usage : node scripts\installer-essai-nocturne.mjs --poser [--heure HH:MM]    pose la tâche (03:00 par défaut) ; la reposer la REMPLACE, elle ne se double jamais ;
 *         node scripts\installer-essai-nocturne.mjs --etat                       lit la tâche (prochaine exécution, dernière exécution et son résultat, commande) et les 7 derniers essais nocturnes du journal ;
 *         node scripts\installer-essai-nocturne.mjs --retirer                    retire la tâche (déjà absente : exit 0).
 *         Options communes : --racine <dossier> (le poste ; défaut : la racine du parc) · --pilot <dossier> (le pilot que vise la tâche ; défaut : celui de ce script) · --json.
 * Exit : 0 fait · 1 geste de `schtasks` refusé ou résultat non conforme à la relecture · 2 usage, ou pilot refusé.
 *
 * LA TÂCHE : une exécution par nuit (`/SC DAILY`), à l'heure donnée, sous le COMPTE DE LA SESSION qui la pose (`/IT`, sans `/RU` ni `/RP` : aucun mot de passe n'est enregistré). Elle lance
 * `conhost.exe --headless <node> <pilot>\scripts\lancer-essai-nocturne.mjs --racine <racine>` : la console du lanceur est masquée, aucune fenêtre ne s'ouvre, et le lanceur masque celle de la porte.
 * `/F` remplace une tâche de même nom : poser 2 fois ne crée pas 2 tâches. Après la pose, la tâche est RELUE et sa commande doit nommer le lanceur : sinon exit 1.
 * Le pilot visé est celui du poste (`<racine>\digit-ai-factory`) : un arbre de campagne (`_wt-*`) ou une version tirée (`_stable\…`) disparaît un jour, la tâche viserait un dossier absent.
 *
 * BORNES, déclarées : la tâche ne réveille PAS un poste en veille, et une nuit où le poste est éteint ou en veille à l'heure dite est perdue (pas de rattrapage) ; elle ne tourne QUE session ouverte
 * (`/IT`) ; elle ne démarre pas sur batterie (réglage par défaut de `schtasks`) ; le code de sortie de la tâche vaut toujours 0 (`conhost --headless` ne transmet pas celui de node) : le verdict
 * se lit au journal du canal stable (`--etat`), jamais au « dernier résultat » du planificateur ; la commande de la tâche tient en 261 caractères au plus ; l'AUTRE poste se pose à part, depuis son pilot.
 * NON JUGÉ : la pose sur le vrai planificateur n'est pas jouée par la recette (`FORGE_SCHTASKS_SCRIPT` désigne un faux `schtasks`) ; la relecture qui suit chaque pose le juge sur le poste réel.
 */
import { existsSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { journaliser, racineDuPoste } from "./lib-canal-stable.mjs";
import { dateLocale, essaisNocturnes, GESTE_POSE, GESTE_RETRAIT, HEURE_PAR_DEFAUT, lireTache, NOM_TACHE, schtasks } from "./lib-essai-nocturne.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const json = args.includes("--json");
const dire = (o, texte, code) => { console.log(json ? JSON.stringify(o) : texte); process.exit(code); };
const refuser = (m) => { console.error(`installer-essai-nocturne : ${m}\nusage : node scripts/installer-essai-nocturne.mjs --poser [--heure HH:MM] | --etat | --retirer [--racine <dossier>] [--pilot <dossier>] [--json]`); process.exit(2); };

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
  const essais = essaisNocturnes(racine, 7);
  const lignes = essais.map((e) => `  ${dateLocale(e.ts)} · ${e.verdict} · ${e.candidat ?? "candidat inconnu"} · ${Number.isInteger(e.echecs) ? `${e.echecs} échec(s)` : "échecs non lus"} · ${e.duree_s ?? "?"} s · ${e.sortie ?? "sortie non notée"}`);
  dire({ verdict: "ok", geste: "etat", tache, essais }, [dits(tache), `les ${essais.length} derniers essais nocturnes du journal du canal stable (${join(racine, "_stable", "journal.jsonl")}) :`, ...(lignes.length ? lignes : ["  aucun"])].join("\n"), 0);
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
if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(heure)) refuser(`--heure « ${heure} » : attendu HH:MM sur 24 heures (03:00)`);
if (basename(pilot).toLowerCase() !== "digit-ai-factory") refuser(`le pilot visé « ${pilot} » n'est pas le pilot du poste (\`<racine>\\digit-ai-factory\`) : un arbre de campagne ou une version tirée disparaît un jour, et la tâche viserait un dossier absent ; poser depuis \`<racine>\\digit-ai-factory\``);
const lanceur = join(pilot, "scripts", "lancer-essai-nocturne.mjs");
if (!existsSync(lanceur)) refuser(`le lanceur est absent : ${lanceur}`);
const commande = commandeDeLaTache(process.execPath, lanceur, racine);
if (commande.length > 261) refuser(`la commande de la tâche fait ${commande.length} caractères, 261 au plus (limite de /TR) : ${commande}`);
const avant = lireTache();
if (avant.etat === "illisible") dire({ verdict: "FAIL", geste: "poser", tache: avant }, `${dits(avant)} : rien n'est posé`, 1);
const r = schtasks(["/Create", "/TN", NOM_TACHE, "/SC", "DAILY", "/ST", heure, "/TR", commande, "/RL", "LIMITED", "/IT", "/F"]);
if (r.status !== 0) dire({ verdict: "FAIL", geste: "poser", status: r.status, erreur: r.err.slice(0, 300) }, `pose REFUSÉE par schtasks (exit ${r.status}) : ${r.err.slice(0, 300)}`, 1);
const apres = lireTache();
if (apres.etat !== "posee" || !String(apres.commande).includes("lancer-essai-nocturne.mjs")) {
  dire({ verdict: "FAIL", geste: "poser", tache: apres }, `pose NON conforme à la relecture : ${dits(apres)} ; la commande attendue nomme lancer-essai-nocturne.mjs`, 1);
}
journaliser(racine, { geste: GESTE_POSE, heure, remplacee: avant.etat === "posee" });
dire({ verdict: "ok", geste: "poser", heure, remplacee: avant.etat === "posee", tache: apres }, `tâche ${NOM_TACHE} ${avant.etat === "posee" ? "REMPLACÉE (une seule tâche)" : "posée"} : une exécution par nuit à ${heure}, session ouverte, sans mot de passe enregistré ; relue — ${dits(apres)}`, 0);
