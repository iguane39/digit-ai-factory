// Émetteur d'avancement des process longs — contrat gabarits/AVANCEMENT-PROCESS.md
// (TF-0094). Miroir Node de scripts/avancement.py : huit champs, tableau humain sur
// stderr + ligne JSON machine (<run>/avancement.jsonl), émission au démarrage puis
// toutes les intervalle_s secondes (défaut 180), et à la fin. Cadence MESURÉE,
// glissement d'ETA annoncé, sous-découpe via `interne`. Zéro dépendance.
//
//   import { creerAvancement } from ".../scripts/avancement.mjs";
//   const av = creerAvancement({ dossierRun, unite: "image", raf: ids, intervalleS: 180 });
//   av.enCours(id, "palier 2/5");  ...  av.uniteFinie(id);  ...  av.final();
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// ---- TF-3069 (05/12/2026) : L'INSTANT S'ÉCRIT EN ISO 8601 AVEC SON FUSEAU, JAMAIS EN UTC NU -------------------------------------------------------------------------------------
// Le fait : `toISOString().slice(0, 19)` écrivait l'heure UTC sans fuseau ; une heure sans fuseau se lit à l'heure locale, et 7 lignes d'avancement d'un lot (Produit-82) étaient fausses d'une heure,
// rectifiées à la main par 2 lignes. L'instant porte désormais le décalage de la machine (`2026-12-05T18:44:00+01:00`), lu par `Date.parse` sans ambiguïté.
/** Instant ISO 8601 à la seconde, avec le décalage horaire (`+01:00`), jamais UTC nu. Le décalage, en minutes à l'est de UTC, est celui de la machine sauf s'il est donné (le banc le fait varier). */
export function instantAvecFuseau(date = new Date(), decalageMin = -new Date(date).getTimezoneOffset()) {
  const p = (n) => String(n).padStart(2, "0");
  const l = new Date(new Date(date).getTime() + decalageMin * 60000); // les accesseurs UTC de `l` lisent l'heure murale du décalage
  const signe = decalageMin >= 0 ? "+" : "-";
  const a = Math.abs(decalageMin);
  return `${l.getUTCFullYear()}-${p(l.getUTCMonth() + 1)}-${p(l.getUTCDate())}T${p(l.getUTCHours())}:${p(l.getUTCMinutes())}:${p(l.getUTCSeconds())}${signe}${p(Math.trunc(a / 60))}:${p(a % 60)}`;
}

export function creerAvancement({ dossierRun, unite, raf, intervalleS = 180, libelle = "" }) {
  const etat = {
    unite, libelle: libelle || `process ${unite}s`, raf: [...raf], total: raf.length,
    faits: [], courant: null, interne: null, debut: Date.now(), derniere: 0, etaPrec: null,
  };
  mkdirSync(dossierRun, { recursive: true });
  const jsonl = join(dossierRun, "avancement.jsonl");
  const heure = (t = Date.now()) => new Date(t).toTimeString().slice(0, 5);

  function emettre(force = false, final = false) {
    const maintenant = Date.now();
    const ecouleMin = (maintenant - etat.debut) / 60000;
    const cadence = etat.faits.length && ecouleMin > 0 ? etat.faits.length / ecouleMin : null;
    const restantMin = cadence ? (etat.raf.length + (etat.courant ? 1 : 0)) / cadence : null;
    const fin = restantMin !== null ? heure(maintenant + restantMin * 60000) : "non estimable (cadence à venir)";

    let enCours = "—";
    if (etat.courant) {
      enCours = `${etat.courant} — ${etat.faits.length + 1}e sur ${etat.total}`;
      if (etat.interne) enCours += ` · interne : ${etat.interne}`;
    }
    const rafTxt = `${etat.raf.length} ${unite}(s)` +
      (etat.raf.length ? ` : ${etat.raf.slice(0, 10).join(", ")}${etat.raf.length > 10 ? " …" : ""}` : "");
    const glisse = etat.etaPrec && etat.etaPrec !== fin && !final
      ? ` (glisse : ${etat.etaPrec} à l'émission précédente)` : "";

    process.stderr.write([
      `## Avancement — ${etat.libelle}${final ? " — TERMINÉ" : ""}`,
      "| Champ | Valeur |", "|---|---|",
      `| Heure de démarrage | ${heure(etat.debut)} |`,
      `| Heure du reporting | ${heure()} — émis toutes les ${Math.max(1, Math.round(intervalleS / 60))} min |`,
      `| Réalisé | ${etat.faits.length} ${unite}(s) |`,
      `| En cours | ${enCours} |`,
      `| RAF | ${rafTxt} |`,
      `| Temps restant estimé | ${restantMin !== null ? `~${Math.round(restantMin)} min (cadence mesurée : ${cadence.toFixed(1)} ${unite}/min)` : "non estimable (aucune unité finie)"} |`,
      `| Temps total prévu | ${restantMin !== null ? `~${Math.round(ecouleMin + restantMin)} min` : "—"} |`,
      `| Heure de fin prévue | ${final ? "terminé " + heure() : "~" + fin + glisse} |`,
      "",
    ].join("\n"));
    appendFileSync(jsonl, JSON.stringify({
      ts: instantAvecFuseau(),
      heure_demarrage: heure(etat.debut), heure_reporting: heure(),
      realise: etat.faits.length, en_cours: etat.courant, interne: etat.interne,
      raf: [...etat.raf], cadence_par_min: cadence ? +cadence.toFixed(2) : null,
      temps_restant_min: restantMin !== null ? Math.round(restantMin) : null,
      heure_fin_prevue: final ? heure() : fin, final,
    }) + "\n");
    etat.derniere = maintenant;
    if (!final) etat.etaPrec = fin;
  }

  const tick = () => { if (Date.now() - etat.derniere >= intervalleS * 1000) emettre(); };
  emettre(true);
  return {
    enCours(nom, interne = null) { etat.courant = nom; etat.interne = interne; tick(); },
    sousEtape(interne) { etat.interne = interne; tick(); },
    uniteFinie(nom) {
      const i = etat.raf.indexOf(nom);
      if (i >= 0) etat.raf.splice(i, 1);
      etat.faits.push(nom);
      if (etat.courant === nom) { etat.courant = null; etat.interne = null; }
      tick();
    },
    final() { emettre(true, true); },
  };
}

// ---- TF-2827 (15/11/2026) : LA LIGNE D'AVANCEMENT D'UN AGENT SE DONNE PAR UN FICHIER OU PAR L'ENTRÉE STANDARD, JAMAIS EN ARGUMENT --------------------------------------------
// Le fait : l'agent du lot L5 a passé son JSON en argument à `node` ; Git Bash a réduit les antislashs doublés, et l'émission a été refusée puis rejouée avec des barres obliques
// (même famille que les leçons L-001 et L-003). Un agent n'a pas d'outil de message : sa ligne s'ajoute au fichier d'avancement que sa consigne nomme (AGENT-CAMPAGNE.md).
//   node scripts/avancement.mjs --vers <…/avancement.jsonl> --ligne <ligne.json>     (la ligne dans un fichier, écrit par l'outil d'écriture du harnais)
//   <ligne JSON> | node scripts/avancement.mjs --vers <…/avancement.jsonl> --ligne -   (la ligne par l'entrée standard)
// La ligne porte `faits` et `restants` (listes), que le suivi des agents lit ; `ts` s'ajoute quand elle ne le porte pas ; une ligne de commande longue porte `commande` ET `fin_attendue`
// (heure ISO 8601). Refus (exit 1, rien n'est écrit) : JSON illisible, `faits` ou `restants` qui n'est pas une liste, `commande` sans `fin_attendue` lisible, un fichier d'avancement dont le
// nom ne contient pas « avancement » ou ne finit pas par `.jsonl` (le suivi cherche ce nom).
export const CLES_LISTES = ["faits", "restants"];

/** Juge une ligne d'avancement ; rend { ligne } (avec `ts` posé) ou { refus: [...] }. */
export function jugerLigne(brut, maintenant = new Date()) {
  let ligne;
  try { ligne = JSON.parse(String(brut).replace(/^\uFEFF/, "")); } catch (e) { return { refus: [`JSON illisible : ${e.message}`] }; }
  if (!ligne || typeof ligne !== "object" || Array.isArray(ligne)) return { refus: ["la ligne doit être un objet JSON"] };
  const refus = [];
  for (const c of CLES_LISTES) if (!Array.isArray(ligne[c])) refus.push(`\`${c}\` doit être une liste (le suivi des agents la lit à la dernière ligne ; sans elle : « non déclaré par l'agent »)`);
  if (ligne.commande !== undefined || ligne.fin_attendue !== undefined) {
    if (typeof ligne.commande !== "string" || !ligne.commande.trim()) refus.push("`commande` doit nommer la commande longue");
    if (typeof ligne.fin_attendue !== "string" || !Number.isFinite(Date.parse(ligne.fin_attendue))) refus.push("`fin_attendue` doit être une heure ISO 8601 lisible, avec `commande`");
  }
  if (ligne.ts !== undefined && !Number.isFinite(Date.parse(String(ligne.ts)))) refus.push("`ts` n'est pas une heure ISO 8601 lisible");
  if (refus.length) return { refus };
  return { ligne: { ts: instantAvecFuseau(maintenant), ...ligne } };
}

/** Ajoute une ligne (jamais réécrite) au fichier d'avancement ; lève quand le nom du fichier n'est pas celui que le suivi cherche. */
export function ajouterLigne(fichier, ligne) {
  const nom = String(fichier).split(/[\\/]/).pop();
  if (!/avancement/i.test(String(fichier)) || !/\.jsonl$/i.test(nom)) throw new Error(`le fichier d'avancement doit contenir « avancement » et finir par .jsonl (reçu : ${fichier})`);
  mkdirSync(dirname(resolve(fichier)), { recursive: true });
  appendFileSync(fichier, JSON.stringify(ligne) + "\n", "utf8");
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === resolve(fileURLToPath(import.meta.url)).toLowerCase()) {
  const a = process.argv.slice(2);
  const valeur = (cle) => { const i = a.indexOf(cle); return i >= 0 ? a[i + 1] : undefined; };
  const vers = valeur("--vers"), source = valeur("--ligne");
  if (!vers || source === undefined) {
    console.error("usage : node scripts/avancement.mjs --vers <…/avancement.jsonl> --ligne <ligne.json | ->   (la ligne par un fichier ou par l'entrée standard, jamais en argument : Git Bash abîme les antislashs, TF-2827)");
    process.exit(1);
  }
  let brut = "";
  try { brut = source === "-" ? readFileSync(0, "utf8") : readFileSync(resolve(source), "utf8"); } catch (e) { console.error(`avancement : ligne illisible (${source}) : ${e.message}`); process.exit(1); }
  const j = jugerLigne(brut);
  if (j.refus) { console.error(`avancement : ligne refusée, rien n'est écrit — ${j.refus.join(" ; ")}`); process.exit(1); }
  try { ajouterLigne(vers, j.ligne); } catch (e) { console.error(`avancement : ${e.message}`); process.exit(1); }
  console.log(`AVANCEMENT : ligne ajoutée à ${vers} (${j.ligne.faits.length} fait(s), ${j.ligne.restants.length} restant(s)${j.ligne.commande ? `, commande longue « ${j.ligne.commande} » jusqu'à ${j.ligne.fin_attendue}` : ""})`);
}
