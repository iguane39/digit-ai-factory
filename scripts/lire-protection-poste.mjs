#!/usr/bin/env node
/**
 * lire-protection-poste.mjs — LIRE L'ÉTAT DE LA PROTECTION ET L'IDENTIFIANT DE POLITIQUE AVANT D'ATTRIBUER UN BLOCAGE DU POSTE (TF-3025, loi n° 5,
 * constat du 01/12/2026, retour Produit-86 RP-84 ; règle : REGLES-PROJET.md, R-29, point 5).
 *
 * LE FAIT. Le 01/12/2026, une session a attribué un blocage « Application Control » à une stratégie d'entreprise et rédigé un message au support,
 * sans lire l'état de la protection. C'était Smart App Control, que le porteur, administrateur de son poste, règle d'un écran de Sécurité Windows :
 * une fausse piste rendue au porteur, et une question de sa part. Les deux lectures qui répondaient existent sans droit d'administrateur : la valeur
 * `VerifiedAndReputablePolicyState` du registre (0 éteint, 1 appliqué, 2 évaluation) et les événements 3076 (audit) et 3077 (blocage) du journal
 * `Microsoft-Windows-CodeIntegrity/Operational`, qui portent l'identifiant de la politique (`Policy ID:{…}`).
 *
 * CE QUE FAIT LE SCRIPT (lecture seule : rien ne s'écrit, aucune protection ne se règle). Il lit l'état de Smart App Control et les derniers blocages,
 * reconnaît la politique de Smart App Control par son identifiant et par l'événement 3118 qui la nomme au même instant, et NOMME l'ACTEUR qui gouverne
 * chaque blocage :
 *   · politique de Smart App Control → l'utilisateur du poste (Sécurité Windows, Contrôle des applications et du navigateur) : jamais un support ;
 *   · toute autre politique → À ÉTABLIR : la politique n'est pas celle de Smart App Control, et rien dans ces lectures ne dit qui l'a posée ;
 *     `CiTool.exe --list-policies` (droits d'administrateur) ou le MDM de l'organisation la nomme. Le script n'invente jamais un acteur.
 * Éteindre Smart App Control est un geste que l'éditeur documente comme irréversible sans réinitialisation de Windows (non rejoué ici) : il relève du
 * porteur (R-58, geste irréversible), la session ne le fait pas.
 *
 * NON JUGÉ : Windows seulement (ailleurs, exit 3) ; les blocages d'un antivirus, de SmartScreen ou d'un droit de fichier, qui ne passent pas par
 * l'intégrité du code ; la liste complète des politiques actives (droits d'administrateur).
 *
 * Usage : node scripts/lire-protection-poste.mjs [--max <n>] [--json]
 * Exit : 0 lecture rendue ; 2 option invalide ; 3 sans objet (hors Windows).
 */
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** L'identifiant de la politique de Smart App Control (« VerifiedAndReputable »), tel que les événements 3076 et 3077 le portent sur ce poste. */
export const POLITIQUE_SMART_APP_CONTROL = "0283ac0f-fff1-49ae-ada1-8a933130cad6";
export const ETATS_SAC = { 0: "éteint", 1: "appliqué", 2: "évaluation" };

/** `reg query` de la valeur d'état : « REG_DWORD 0x1 » → "appliqué". */
export function etatSmartAppControl(sortieReg) {
  const m = /VerifiedAndReputablePolicyState\s+REG_DWORD\s+0x([0-9a-f]+)/i.exec(String(sortieReg || ""));
  if (!m) return { valeur: null, etat: "illisible" };
  const v = parseInt(m[1], 16);
  return { valeur: v, etat: ETATS_SAC[v] || `inconnu (${v})` };
}

/** Un événement du journal : { id, ts, message } → { mode, politique, cible, acteur }. Pure. */
export function lireEvenement(e, { sacNomme = false } = {}) {
  const politique = (/Policy ID:\s*\{([0-9a-f-]{36})\}/i.exec(String(e.message || "")) || [])[1]?.toLowerCase() || null;
  const cible = (/attempted to load\s+(\S[^\r\n]*?)\s+that did not meet/i.exec(String(e.message || "")) || [])[1] || null;
  const mode = e.id === 3077 ? "bloqué" : e.id === 3076 ? "audit (non bloqué)" : "autre";
  const estSac = politique === POLITIQUE_SMART_APP_CONTROL;
  return {
    id: e.id, ts: e.ts, mode, politique, cible: cible ? cible.replace(/^\\Device\\HarddiskVolume\d+/i, "") : null,
    acteur: estSac && sacNomme ? "l'utilisateur du poste : Sécurité Windows, Contrôle des applications et du navigateur, Smart App Control (jamais un support)"
      : estSac ? "l'utilisateur du poste, par l'identifiant de la politique de Smart App Control (l'événement 3118 qui la nomme n'est pas dans la lecture)"
      : "À ÉTABLIR : cette politique n'est pas celle de Smart App Control ; `CiTool.exe --list-policies` (droits d'administrateur) ou le MDM de l'organisation la nomme",
  };
}

/** Les lectures du poste, déjà faites : { reg, evenements }. Pure : le verdict d'acteur par blocage et le résumé. */
export function analyser({ reg, evenements }) {
  const sac = etatSmartAppControl(reg);
  const sacNomme = (evenements || []).some((e) => e.id === 3118 && /Smart App Control/i.test(e.message || ""));
  const blocages = (evenements || []).filter((e) => e.id === 3076 || e.id === 3077).map((e) => lireEvenement(e, { sacNomme }));
  const politiques = [...new Set(blocages.map((b) => b.politique).filter(Boolean))];
  return { smart_app_control: sac, blocages, politiques, a_etablir: blocages.filter((b) => /^À ÉTABLIR/.test(b.acteur)).length };
}

function lirePoste(max) {
  const reg = spawnSync("reg.exe", ["query", "HKLM\\SYSTEM\\CurrentControlSet\\Control\\CI\\Policy", "/v", "VerifiedAndReputablePolicyState"], { encoding: "utf8", windowsHide: true });
  const script = `Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-CodeIntegrity/Operational'; Id=3076,3077,3118} -MaxEvents ${Number(max) * 3} -ErrorAction SilentlyContinue | ForEach-Object { [pscustomobject]@{ id = $_.Id; ts = $_.TimeCreated.ToString('o'); message = $_.Message } } | ConvertTo-Json -Compress`;
  const ps = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], { encoding: "utf8", windowsHide: true, timeout: 60000 });
  let evenements = [];
  try { const j = JSON.parse(ps.stdout || "[]"); evenements = Array.isArray(j) ? j : [j]; } catch { /* journal absent ou illisible : dit plus bas */ }
  return { reg: reg.stdout || "", evenements, journal_lu: ps.status === 0 };
}

export function executer(argv, { plateforme = process.platform, lire = lirePoste } = {}) {
  let max = 5, json = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--json") json = true;
    else if (argv[i] === "--max") { max = Number(argv[++i]); if (!Number.isInteger(max) || max < 1 || max > 50) return { code: 2, sortie: "lire-protection-poste : --max attend un entier de 1 à 50" }; }
    else return { code: 2, sortie: `lire-protection-poste : option inconnue : ${argv[i]}` };
  }
  if (plateforme !== "win32") return { code: 3, sortie: "lire-protection-poste : sans objet hors Windows (Smart App Control et l'intégrité du code sont des protections de Windows)" };
  const lu = lire(max);
  const r = { ...analyser(lu), journal_lu: lu.journal_lu !== false };
  r.blocages = r.blocages.slice(0, max);
  if (json) return { code: 0, sortie: JSON.stringify(r, null, 2) };
  return { code: 0, sortie: [
    `Smart App Control : ${r.smart_app_control.etat}${r.smart_app_control.valeur === null ? "" : ` (valeur ${r.smart_app_control.valeur})`}.`,
    r.journal_lu ? `Blocages d'intégrité du code lus (${r.blocages.length}, les plus récents d'abord) :` : "Journal d'intégrité du code illisible : aucun blocage lu, rien n'est attribué.",
    ...r.blocages.map((b) => `- ${b.ts} · ${b.mode} · ${b.cible || "cible inconnue"} · politique {${b.politique || "?"}}\n    acteur : ${b.acteur}`),
    r.a_etablir ? `${r.a_etablir} blocage(s) d'une politique qui n'est pas celle de Smart App Control : l'acteur est à établir avant tout message à un tiers.` : "",
  ].filter(Boolean).join("\n") };
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  const r = executer(process.argv.slice(2));
  (r.code === 0 ? console.log : console.error)(r.sortie);
  process.exit(r.code);
}
