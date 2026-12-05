#!/usr/bin/env node
/**
 * lire-protection-poste.test.mjs — la lecture de la protection du poste, dans les deux sens (TF-3025, constat du 01/12/2026).
 *
 *   VERT   un blocage de la politique de Smart App Control, son événement 3118 présent : l'acteur est l'utilisateur du poste, jamais un support ;
 *   ROUGE  un blocage d'une AUTRE politique ne se rend jamais « utilisateur » ni « entreprise » : « À ÉTABLIR », avec la commande qui la nomme ; une
 *          valeur illisible ou un journal sans événement n'attribue rien ;
 *   LIVE   sur Windows, une lecture réelle de ce poste rend une forme valide (aucune assertion sur l'état : il est celui du poste) ;
 *   BORNES hors Windows : exit 3 ; options invalides : exit 2.
 * Les événements de fixture sont recopiés de la forme du journal (texte anglais des événements 3077 et 3118), cibles et chemins fictifs.
 * Joué par `oracles\self-tests.mjs` (I2).
 */
import { analyser, etatSmartAppControl, lireEvenement, executer, POLITIQUE_SMART_APP_CONTROL } from "./lire-protection-poste.mjs";

let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const egal = (lu, attendu, quoi) => { if (JSON.stringify(lu) !== JSON.stringify(attendu)) throw new Error(`${quoi} : attendu ${JSON.stringify(attendu)}, lu ${JSON.stringify(lu)}`); };

const REG = (v) => `\r\nHKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Control\\CI\\Policy\r\n    VerifiedAndReputablePolicyState    REG_DWORD    0x${v}\r\n\r\n`;
const blocage = (politique, id = 3077, ts = "2026-12-05T10:00:00.0000000+01:00") => ({ id, ts,
  message: `Code Integrity determined that a process (\\Device\\HarddiskVolume3\\Program Files\\outil\\hote.exe) attempted to load \\Device\\HarddiskVolume3\\Users\\x\\bin\\cible.exe that did not meet the Enterprise signing level requirements or violated code integrity policy (Policy ID:{${politique}}).` });
const SAC_NOMME = { id: 3118, ts: "2026-12-05T10:00:00.0000000+01:00", message: "Smart App Control Block Deteails" };
const AUTRE = "11111111-2222-3333-4444-555555555555";

check("vert — un blocage de la politique de Smart App Control, état « appliqué », événement 3118 présent : l'acteur est l'utilisateur du poste", () => {
  const r = analyser({ reg: REG(1), evenements: [blocage(POLITIQUE_SMART_APP_CONTROL), SAC_NOMME] });
  egal(r.smart_app_control, { valeur: 1, etat: "appliqué" }, "état");
  egal([r.blocages.length, r.blocages[0].mode, r.blocages[0].cible, r.blocages[0].politique], [1, "bloqué", "\\Users\\x\\bin\\cible.exe", POLITIQUE_SMART_APP_CONTROL], "blocage");
  if (!/l'utilisateur du poste/.test(r.blocages[0].acteur) || /À ÉTABLIR/.test(r.blocages[0].acteur) || !/jamais un support/.test(r.blocages[0].acteur)) throw new Error(r.blocages[0].acteur);
  egal(r.a_etablir, 0, "rien à établir");
});

check("rouge — un blocage d'une AUTRE politique n'est attribué à personne : « À ÉTABLIR » avec la commande qui la nomme", () => {
  const r = analyser({ reg: REG(0), evenements: [blocage(AUTRE), SAC_NOMME] });
  egal(r.blocages[0].politique, AUTRE, "politique lue");
  if (!/^À ÉTABLIR/.test(r.blocages[0].acteur) || !/CiTool\.exe --list-policies/.test(r.blocages[0].acteur)) throw new Error(r.blocages[0].acteur);
  if (/utilisateur du poste|entreprise/.test(r.blocages[0].acteur.replace(/l'organisation/g, ""))) throw new Error("une politique inconnue est attribuée : " + r.blocages[0].acteur);
  egal(r.a_etablir, 1, "un blocage à établir");
});

check("rouge — l'identifiant de Smart App Control sans l'événement 3118 est reconnu à son identifiant seul, et le dit", () => {
  const e = lireEvenement(blocage(POLITIQUE_SMART_APP_CONTROL), { sacNomme: false });
  if (!/par l'identifiant de la politique de Smart App Control/.test(e.acteur)) throw new Error(e.acteur);
});

check("bornes — l'audit (3076) n'est pas un blocage ; valeur illisible : rien n'est inventé ; journal sans événement : aucun blocage", () => {
  const r = analyser({ reg: REG(2), evenements: [blocage(POLITIQUE_SMART_APP_CONTROL, 3076)] });
  egal([r.smart_app_control.etat, r.blocages[0].mode], ["évaluation", "audit (non bloqué)"], "audit");
  egal(etatSmartAppControl("rien de lisible"), { valeur: null, etat: "illisible" }, "valeur illisible");
  egal(etatSmartAppControl(REG(9)).etat, "inconnu (9)", "valeur inconnue");
  egal(analyser({ reg: REG(0), evenements: [] }).blocages, [], "journal vide");
});

check("live — sur Windows, la lecture réelle de ce poste rend une forme valide (état nommé, blocages avec acteur) ; ailleurs, exit 3", () => {
  const r = executer(["--json", "--max", "3"]);
  if (process.platform !== "win32") { egal(r.code, 3, "hors Windows"); return; }
  egal(r.code, 0, "exit");
  const j = JSON.parse(r.sortie);
  if (typeof j.smart_app_control.etat !== "string" || !Array.isArray(j.blocages) || j.blocages.length > 3) throw new Error(r.sortie.slice(0, 300));
  for (const b of j.blocages) if (typeof b.acteur !== "string" || !b.acteur) throw new Error("un blocage sans acteur : " + JSON.stringify(b));
});

check("bornes — hors Windows : exit 3 ; option inconnue et --max hors borne : exit 2 ; la sortie lisible nomme l'acteur", () => {
  egal(executer([], { plateforme: "linux" }).code, 3, "linux");
  egal(executer(["--inconnue"]).code, 2, "option inconnue");
  egal(executer(["--max", "0"]).code, 2, "max à 0");
  const texte = executer([], { plateforme: "win32", lire: () => ({ reg: REG(1), evenements: [blocage(AUTRE), blocage(POLITIQUE_SMART_APP_CONTROL), SAC_NOMME], journal_lu: true }) });
  egal(texte.code, 0, "exit");
  if (!/Smart App Control : appliqué/.test(texte.sortie) || !/acteur : À ÉTABLIR/.test(texte.sortie) || !/acteur : l'utilisateur du poste/.test(texte.sortie) || !/1 blocage\(s\) d'une politique/.test(texte.sortie)) throw new Error(texte.sortie);
});

console.log(`\nlire-protection-poste (TF-3025) : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
