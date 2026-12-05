#!/usr/bin/env node
/**
 * verdict-essai-ab.mjs — LE VERDICT D'UN ESSAI A/B QUI REJOUE SA CONDITION DE RÉFÉRENCE (TF-2945, constat du 01/12/2026 ;
 * règle : CONTRAT-INTERFACE.md, § 4 bis, point 4).
 *
 * LE FAIT. La note 20261130m attribuait au conseil de Fable 5.2 un gain de 5 tâches sur 36 contre Sonnet 5.5 seul (test du signe à 3 %), avec UNE
 * passe par condition. Rejoué seul sur 17 tâches, avec la même consigne, Sonnet passe de 8 à 12 tâches parfaites et réussit 4 des 5 tâches dites
 * rattrapées (39, 40, 42, 43) : l'écart d'une passe est celui que le hasard d'une passe à l'autre produit seul (note 20261201a). La conclusion
 * recommandait de router un conseiller payant ; environ 41 dollars de crédits étaient engagés sur l'essai.
 *
 * LA RÈGLE. Tout essai A/B du pilot (modèle, effort, consigne) rejoue la condition de RÉFÉRENCE au moins une fois sur les tâches où l'écart
 * apparaît, avant de conclure, et ne compte comme GAIN qu'une tâche ratée à TOUTES les passes de référence et parfaite sous le traitement. Une
 * tâche ratée à une passe de référence et réussie à l'autre est du bruit : elle ne compte ni pour ni contre.
 *
 * CE QUE JOUE LE SCRIPT. Entrée : un fichier JSONL, une ligne par passe : { tache, condition, passe, parfaite }. Pour chaque tâche où le traitement
 * est parfait et où une passe de référence ne l'est pas (un gain CANDIDAT) :
 *   E1  la référence a-t-elle au moins 2 passes sur cette tâche ? Sinon l'essai est NON CONCLUANT (exit 1), les tâches sont nommées ;
 *   E2  le gain compté est celui des tâches ratées à toutes les passes de référence ; une PERTE est une tâche parfaite à toutes les passes de
 *       référence et ratée sous le traitement ;
 *   E3  test du signe exact, unilatéral, sur gains contre pertes (seuil 5 % par défaut, `--seuil`) : GAIN (exit 0) ou PAS DE GAIN (exit 0) —
 *       un écart sous le bruit se rend « pas de gain », jamais « gain faible ».
 * Il rend aussi, à titre de comparaison, ce que la lecture à UNE passe aurait conclu (première passe de référence seule).
 *
 * NON JUGÉ : que le banc mesure ce qu'on veut (juges, tâches) ; la dépendance entre tâches d'une même catégorie (le test du signe les tient pour
 * indépendantes) ; un écart de coût, de durée ou de qualité fine : seule la tâche parfaite ou non est comptée.
 *
 * Usage : node scripts/verdict-essai-ab.mjs <passes.jsonl> --reference <condition> --traitement <condition> [--seuil 0.05] [--json]
 * Exit : 0 verdict rendu (gain ou pas de gain) ; 1 non concluant ; 2 usage ou entrée invalide.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** P(X >= k) pour X ~ Binomiale(n, 1/2) : le test du signe exact unilatéral. */
export function probaSigne(k, n) {
  if (n <= 0) return 1;
  let somme = 0, c = 1;
  for (let i = 0; i <= n; i++) {
    if (i >= k) somme += c;
    c = (c * (n - i)) / (i + 1);
  }
  return somme / 2 ** n;
}

/** Les passes d'une condition, par tâche : Map(tache -> [parfaite, …] dans l'ordre des passes). */
function parTache(lignes, condition) {
  const m = new Map();
  for (const l of lignes.filter((x) => x.condition === condition).sort((a, b) => a.passe - b.passe)) {
    if (!m.has(l.tache)) m.set(l.tache, []);
    m.get(l.tache).push(Boolean(l.parfaite));
  }
  return m;
}

/** Le verdict d'un essai. Pure. `lignes` : [{ tache, condition, passe, parfaite }]. */
export function juger(lignes, { reference, traitement, seuil = 0.05 } = {}) {
  const ref = parTache(lignes, reference), tra = parTache(lignes, traitement);
  const taches = [...tra.keys()].filter((t) => ref.has(t));
  const candidats = taches.filter((t) => tra.get(t).every(Boolean) && ref.get(t).some((p) => !p));
  const nonRejouees = candidats.filter((t) => ref.get(t).length < 2);
  const gains = candidats.filter((t) => ref.get(t).length >= 2 && ref.get(t).every((p) => !p));
  const bruit = candidats.filter((t) => ref.get(t).length >= 2 && ref.get(t).some((p) => p));
  const pertes = taches.filter((t) => ref.get(t).every(Boolean) && !tra.get(t).every(Boolean));
  // ce que la lecture à une passe aurait compté : la première passe de référence seule
  const gains1 = taches.filter((t) => tra.get(t).every(Boolean) && !ref.get(t)[0]);
  const pertes1 = taches.filter((t) => ref.get(t)[0] && !tra.get(t).every(Boolean));
  const p = probaSigne(gains.length, gains.length + pertes.length);
  const p1 = probaSigne(gains1.length, gains1.length + pertes1.length);
  const base = { reference, traitement, taches: taches.length, seuil, gains, pertes, ecart_de_bruit: bruit, p_signe: Number(p.toFixed(4)),
    a_une_passe: { gains: gains1.length, pertes: pertes1.length, p_signe: Number(p1.toFixed(4)), conclurait: gains1.length > 0 && p1 <= seuil ? "GAIN" : "PAS DE GAIN" } };
  if (nonRejouees.length) return { ...base, verdict: "NON CONCLUANT", raison: `la référence n'est pas rejouée sur ${nonRejouees.length} tâche(s) où l'écart apparaît (une seule passe) : ${nonRejouees.join(", ")}`, non_rejouees: nonRejouees };
  return { ...base, verdict: gains.length > 0 && p <= seuil ? "GAIN" : "PAS DE GAIN" };
}

export function lireLignes(fichier) {
  const brut = readFileSync(fichier, "utf8").split(/\r?\n/).filter((l) => l.trim());
  return brut.map((l, i) => {
    let o; try { o = JSON.parse(l); } catch { throw new Error(`ligne ${i + 1} illisible`); }
    if (o.tache === undefined || typeof o.condition !== "string" || !Number.isInteger(o.passe) || typeof o.parfaite !== "boolean") throw new Error(`ligne ${i + 1} : tache, condition, passe (entier) et parfaite (booléen) sont requis`);
    return o;
  });
}

export function executer(argv) {
  const a = { fichier: null, reference: null, traitement: null, seuil: 0.05, json: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    const val = () => { const v = argv[++i]; if (v === undefined || v.startsWith("--")) throw new Error(`${x} attend une valeur`); return v; };
    try {
      if (x === "--reference") a.reference = val();
      else if (x === "--traitement") a.traitement = val();
      else if (x === "--seuil") a.seuil = Number(val());
      else if (x === "--json") a.json = true;
      else if (x.startsWith("--")) return { code: 2, sortie: `verdict-essai-ab : option inconnue : ${x}` };
      else a.fichier = x;
    } catch (e) { return { code: 2, sortie: `verdict-essai-ab : ${e.message}` }; }
  }
  if (!a.fichier || !a.reference || !a.traitement) return { code: 2, sortie: "verdict-essai-ab : <passes.jsonl>, --reference et --traitement sont requis" };
  if (!(a.seuil > 0 && a.seuil < 1)) return { code: 2, sortie: "verdict-essai-ab : --seuil attend un nombre entre 0 et 1" };
  let lignes;
  try { lignes = lireLignes(resolve(a.fichier)); } catch (e) { return { code: 2, sortie: `verdict-essai-ab : ${e.message}` }; }
  const v = juger(lignes, a);
  if (!v.taches) return { code: 2, sortie: `verdict-essai-ab : aucune tâche commune aux conditions « ${a.reference} » et « ${a.traitement} »` };
  const code = v.verdict === "NON CONCLUANT" ? 1 : 0;
  if (a.json) return { code, sortie: JSON.stringify(v, null, 2) };
  return { code, sortie: [
    `${v.verdict} — « ${v.traitement} » contre la référence « ${v.reference} » sur ${v.taches} tâche(s).`,
    v.raison ? `Raison : ${v.raison}.` : `Gains comptés (ratées à toutes les passes de référence, parfaites au traitement) : ${v.gains.length}${v.gains.length ? ` (${v.gains.join(", ")})` : ""} ; pertes : ${v.pertes.length} ; écart de bruit (ratée à une passe de référence seulement) : ${v.ecart_de_bruit.length}. Test du signe unilatéral : ${(v.p_signe * 100).toFixed(1)} % (seuil ${(v.seuil * 100).toFixed(0)} %).`,
    `Lue à UNE passe de référence, la même mesure donnait ${v.a_une_passe.gains} gain(s) et ${v.a_une_passe.pertes} perte(s), ${(v.a_une_passe.p_signe * 100).toFixed(1)} % : ${v.a_une_passe.conclurait}.`,
  ].join("\n") };
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  const r = executer(process.argv.slice(2));
  (r.code === 2 ? console.error : console.log)(r.sortie);
  process.exit(r.code);
}
