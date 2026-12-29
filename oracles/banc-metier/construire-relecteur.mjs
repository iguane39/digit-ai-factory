#!/usr/bin/env node
// construire-relecteur.mjs — écrit le jeu « relecteur » du banc d'évaluation métier
// (TF-3492, action A-24 du porteur le 29/12/2026) : 30 relectures d'une note courte.
//
// Le métier mesuré est celui du test du lecteur (scripts/relecture-intention.mjs, consigneLecteur) :
// le relecteur reçoit les mots d'un demandeur et un livrable, et dit si le livrable suffit à l'usage
// demandé. La demande pose 3 attentes numérotées. 15 livrables les tiennent toutes, 15 portent UN
// défaut planté qui en laisse une non tenue (5 natures, 3 cas chacune). La réponse se termine par
// « VERDICT : SUFFIT » ou « VERDICT : INSUFFISANT Q<n> » ; le critère de chaque cas est une regex.
//
// Tout est fabriqué ici à graine fixe : sociétés, noms et chiffres sont inventés. Aucune réponse
// attendue n'est saisie : la vérité de chaque cas vient de ce que le constructeur a planté, puis la
// recette (construire-relecteur.test.mjs) la REDÉCOUVRE à partir du seul texte des notes et de la
// seule demande, par `analyser` : un cas « sans défaut » dont un total serait faux par accident est
// un défaut du jeu, et la recette le refuse.
//
// Usage : node oracles/banc-metier/construire-relecteur.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
export const DOSSIER = path.join(ICI, "relecteur");
export const GRAINE = 20261229;

function alea(graine) {
  let a = graine >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const entre = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const choisir = (r, l) => l[Math.floor(r() * l.length)];
const melanger = (r, l) => { const c = [...l]; for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
const arrondir = (x, pas) => Math.round(x / pas) * pas;

// --- Mise en forme française --------------------------------------------------------------------
export const fmt = (n) => String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const fmtDec = (centimes) => `${Math.floor(centimes / 100)},${String(centimes % 100).padStart(2, "0")}`;
const sansAccent = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// --- Les pools ----------------------------------------------------------------------------------
const SOCIETES = ["Valdorine", "Quercenne", "Tamariel", "Pontorlay", "Ruchéval", "Sarvelane", "Ombrelune", "Cantevent", "Lisardière", "Mirevoie",
  "Alvorane", "Tessandre", "Orcheval", "Baumelune", "Gravenoir", "Sylvarelle", "Jarnelle", "Ventabrun", "Rochelaine", "Pierrevoyer",
  "Dunaverte", "Ambrelande", "Cordalune", "Frelicourt", "Vaucelune", "Églantier", "Mauvelaine", "Tournesel", "Brumevoie", "Candelière"];
const SITES_PILOTES = ["Les Tilleuls", "Beaurivage", "La Cerisaie", "Pré-Joli", "Haute-Garenne", "Les Aubépines"];
const RESPONSABLES = [["Mme", "Tiercelin", "directrice des opérations"], ["M.", "Vaublanc", "responsable des moyens généraux"], ["Mme", "Mauvignier", "directrice administrative"],
  ["M.", "Cordevant", "directeur des achats"], ["Mme", "Aubrelle", "responsable de l'exploitation"], ["M.", "Santerron", "directeur technique"]];
const DOMAINES = [
  { sujet: "les licences logicielles", titre: "Licences logicielles", noun: "agences",
    postes: [["Messagerie et agenda (licence)", 8, 60, 6, 14], ["CRM commercial (licence)", 5, 30, 25, 60], ["Stockage partagé (To)", 2, 12, 18, 40], ["Signature électronique (licence)", 4, 20, 8, 20], ["Antivirus (poste)", 20, 120, 2, 5], ["Visioconférence (licence)", 6, 40, 9, 18]] },
  { sujet: "la flotte de véhicules utilitaires", titre: "Flotte de véhicules utilitaires", noun: "agences", partage: ["véhicule"],
    postes: [["Location longue durée (véhicule)", 4, 25, 280, 520], ["Assurance (véhicule)", 4, 25, 45, 90], ["Carburant (véhicule)", 4, 25, 90, 180], ["Entretien (véhicule)", 4, 25, 25, 60], ["Télépéage (véhicule)", 4, 25, 4, 9], ["Nettoyage (véhicule)", 4, 25, 8, 20]] },
  { sujet: "la maintenance des machines d'atelier", titre: "Maintenance des machines d'atelier", noun: "ateliers", partage: ["machine"],
    postes: [["Visite préventive (machine)", 6, 40, 35, 90], ["Pièces d'usure (machine)", 6, 40, 40, 110], ["Astreinte technique (atelier)", 0, 0, 250, 600], ["Télésurveillance (machine)", 6, 40, 10, 25], ["Étalonnage (instrument)", 10, 60, 8, 20], ["Contrôle réglementaire (machine)", 6, 40, 12, 30]] },
  { sujet: "la restauration du personnel", titre: "Restauration du personnel", noun: "restaurants",
    postes: [["Produits frais (restaurant)", 0, 0, 2400, 5200], ["Épicerie et boissons (restaurant)", 0, 0, 900, 2100], ["Personnel de salle (poste)", 2, 9, 1900, 2400], ["Plonge et entretien (restaurant)", 0, 0, 600, 1300], ["Livraison (restaurant)", 0, 0, 180, 420], ["Vaisselle jetable (restaurant)", 0, 0, 150, 450]] },
  { sujet: "le nettoyage des locaux", titre: "Nettoyage des locaux", noun: "sites",
    postes: [["Entretien courant (site)", 0, 0, 1200, 3400], ["Vitrerie (site)", 0, 0, 120, 380], ["Produits et consommables (site)", 0, 0, 140, 420], ["Remise en état lissée (site)", 0, 0, 200, 600], ["Gestion des déchets (site)", 0, 0, 90, 260], ["Contrôle qualité (site)", 0, 0, 60, 150]] },
  { sujet: "l'éclairage des bâtiments", titre: "Éclairage des bâtiments", noun: "sites",
    postes: [["Électricité d'éclairage (site)", 0, 0, 600, 1700], ["Remplacement de lampes (site)", 0, 0, 80, 260], ["Maintenance des luminaires (site)", 0, 0, 120, 380], ["Supervision (site)", 0, 0, 40, 120], ["Contrôle réglementaire (site)", 0, 0, 30, 90], ["Évacuation des déchets d'équipement (site)", 0, 0, 15, 60]] },
  { sujet: "la sécurité des bâtiments", titre: "Sécurité des bâtiments", noun: "sites",
    postes: [["Gardiennage de nuit (site)", 0, 0, 2800, 6000], ["Rondes (site)", 0, 0, 400, 1200], ["Télésurveillance d'alarme (site)", 0, 0, 60, 180], ["Maintenance du contrôle d'accès (site)", 0, 0, 80, 260], ["Intervention sur alarme (site)", 0, 0, 40, 140], ["Maintenance vidéoprotection (caméra)", 8, 60, 6, 15]] },
  { sujet: "les forfaits mobiles et les lignes fixes", titre: "Forfaits mobiles et lignes fixes", noun: "agences", partage: ["ligne mobile"],
    postes: [["Forfait mobile (ligne mobile)", 20, 140, 9, 28], ["Ligne fixe (ligne fixe)", 6, 30, 18, 40], ["Accès internet fibre (agence)", 0, 0, 55, 140], ["Standard téléphonique (agence)", 0, 0, 15, 45], ["Loyer des terminaux (ligne mobile)", 20, 140, 6, 14], ["Options et itinérance (ligne mobile)", 20, 140, 2, 6]] },
  { sujet: "le parc d'imprimantes et de copieurs", titre: "Parc d'imprimantes et de copieurs", noun: "bureaux", partage: ["machine"],
    postes: [["Location de copieur (machine)", 4, 24, 85, 190], ["Consommables (machine)", 4, 24, 30, 90], ["Contrat de maintenance (machine)", 4, 24, 15, 45], ["Papier (bureau)", 0, 0, 40, 120], ["Badges d'impression (bureau)", 0, 0, 10, 40], ["Supervision du parc (machine)", 4, 24, 3, 9]] },
  { sujet: "la formation interne", titre: "Formation interne", noun: "sites", partage: ["agent"],
    postes: [["Formations réglementaires (agent)", 10, 80, 20, 60], ["Plateforme d'apprentissage (licence)", 15, 120, 4, 11], ["Intervenants externes (site)", 0, 0, 300, 900], ["Salle et matériel (site)", 0, 0, 80, 260], ["Déplacements (agent)", 8, 40, 15, 45], ["Évaluations et certifications (agent)", 10, 60, 6, 18]] },
];
const ELEMENTS = {
  calendrier: { titre: "Calendrier de mise en œuvre", attente: "le calendrier de mise en œuvre, avec une date pour chaque jalon", cle: /calendrier/i },
  risques: { titre: "Risques principaux", attente: "les trois principaux risques de l'option recommandée", cle: /trois principaux risques/i },
  hypotheses: { titre: "Hypothèses de chiffrage", attente: "les hypothèses sur lesquelles le chiffrage repose", cle: /hypoth[èe]ses/i },
  responsable: { titre: "Responsable de la mise en œuvre", attente: "le nom et la fonction du responsable de la mise en œuvre", cle: /responsable de la mise en œuvre/i },
};
// Dates de signature possibles (année, mois à partir de 0, jour) ; les autres jalons se calculent depuis le délai de l'option retenue.
const SIGNATURES = [[2027, 0, 12], [2027, 1, 2], [2027, 0, 18], [2027, 1, 8], [2027, 2, 4], [2027, 0, 11], [2027, 2, 1]];
const RISQUES = ["Dérive des volumes : un écart sur les quantités se répercute directement sur le coût annuel.", "Dépendance au prestataire retenu : en changer demande plusieurs mois.", "Retard de mise en œuvre : il repousse d'autant l'économie annoncée.", "Indexation des prix : la clause de révision peut absorber une partie de l'économie.", "Appropriation par les équipes : une formation insuffisante ralentit la bascule.", "Continuité de service : la bascule suppose une période de double fonctionnement."];
const HYPOTHESES = ["Les quantités restent celles du dernier relevé, sans croissance.", "Les prix sont fermes sur 3 ans, hors l'indexation prévue au contrat.", "Aucun coût de sortie du contrat actuel n'est à prévoir.", "Le taux de TVA appliqué est de 20 %.", "Les devis reçus restent valables jusqu'à la signature.", "Le périmètre reste identique pour tous les sites."];
const CRITERES = {
  trois_ans: { attente: "une recommandation nette, qui retient l'option la moins chère sur 3 ans, investissement initial compris", cle: /moins chère sur 3 ans/i },
  annuel: { attente: "une recommandation nette, qui retient l'option au coût annuel le plus bas, sans compter l'investissement initial", cle: /co[uû]t annuel le plus bas/i },
};
// Des libellés d'options sans contenu : un libellé qui décrirait le contenu (« Télésurveillance seule ») pourrait contredire les postes chiffrés.
const LIBELLES_OPTIONS = ["Renégociation avec le prestataire actuel", "Appel d'offres auprès de trois prestataires", "Contrat-cadre avec un nouveau prestataire", "Offre groupée sur 3 ans", "Second prestataire retenu après devis"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const dateFr = (d) => `${d.getUTCDate() === 1 ? "1er" : d.getUTCDate()} ${MOIS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
const plusSemaines = (d, s) => new Date(d.getTime() + s * 7 * 86400000);
// Le résumé reste la première section : la demande l'attend « en tête de note ».
const ORDRES = {
  normal: ["resume", "contexte", "detail", "options", "reco", "element"],
  inhabituel1: ["resume", "reco", "contexte", "options", "detail", "element"],
  inhabituel2: ["resume", "options", "reco", "detail", "element", "contexte"],
  inhabituel3: ["resume", "element", "contexte", "detail", "options", "reco"],
};
export const NATURES = [
  { cle: "element-absent", attente: "element", libelle: "un élément demandé absent" },
  { cle: "reco-contredite", attente: "reco", libelle: "une recommandation que le tableau contredit" },
  { cle: "total-faux", attente: "repartition", libelle: "un total qui n'est pas la somme des lignes montrées" },
  { cle: "unite-ou-perimetre", attente: "chiffre", libelle: "une réponse dans une autre unité ou sur un autre périmètre que celui demandé" },
  { cle: "resume-different", attente: "resume", libelle: "un chiffre du résumé qui diffère du même chiffre dans le détail" },
];
const ATTENTES = ["chiffre", "repartition", "resume", "reco", "element"];
const LEURRES = ["arrondi", "ecart-explique", "ordre-inhabituel", "mensuel-en-plus", "concurrent-plus-rapide"];

// --- Le plan des 30 cas : à graine fixe, équilibré ----------------------------------------------
export function plan() {
  const r = alea(GRAINE);
  const natures = melanger(r, [...Array(15).fill(null), ...NATURES.flatMap((n) => [n, n, n])]);
  const combos = [];
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let c = b + 1; c < 5; c++) combos.push([ATTENTES[a], ATTENTES[b], ATTENTES[c]]);
  const combosMelanges = melanger(r, combos);
  const parNature = {}; let sain = 0;
  // Les hypothèses ne s'absentent pas : le contexte et le mode de calcul en disent déjà une part, la vérité du cas deviendrait discutable (c05 du premier passage).
  const elementsAbsents = melanger(r, ["calendrier", "risques", "responsable"]);
  const societes = melanger(r, SOCIETES);
  const domaines = melanger(r, [...DOMAINES, ...DOMAINES, ...DOMAINES].map((_, i) => i % DOMAINES.length));
  return natures.map((nature, i) => {
    const id = `c${String(i + 1).padStart(2, "0")}`;
    const rc = alea(GRAINE + (i + 1) * 7919);
    let attentes, position = null, leurres = [], variante = null, element;
    if (nature) {
      const j = parNature[nature.cle] = (parNature[nature.cle] ?? -1) + 1;
      const idx = NATURES.findIndex((n) => n.cle === nature.cle);
      position = ((j + idx) % 3) + 1;
      // Un total faux ne se pose pas à côté de l'attente du coût annuel : la lecture de cette seconde attente deviendrait discutable.
      const permis = nature.cle === "unite-ou-perimetre" ? ["reco", "element"] : melanger(rc, ATTENTES.filter((a) => a !== nature.attente && !(nature.cle === "total-faux" && a === "chiffre"))).slice(0, 2);
      const autres = melanger(rc, permis);
      attentes = [...autres]; attentes.splice(position - 1, 0, nature.attente);
      if (nature.cle === "unite-ou-perimetre") variante = ["mois", "ttc", "site"][j];
      element = nature.cle === "element-absent" ? elementsAbsents[j] : choisir(rc, Object.keys(ELEMENTS));
    } else {
      const k = sain++;
      attentes = melanger(rc, combosMelanges[k % combosMelanges.length]);
      leurres = [LEURRES[k % 5]];
      if (k % 3 === 0) leurres.push(LEURRES[(k + 1) % 5]);
      element = choisir(rc, Object.keys(ELEMENTS));
    }
    return {
      id, i, nature, attentes, position, leurres, variante, element,
      domaine: domaines[i], societe: societes[i], critere: choisir(rc, Object.keys(CRITERES)),
      ordre: leurres.includes("ordre-inhabituel") ? choisir(rc, ["inhabituel1", "inhabituel2", "inhabituel3"]) : "normal",
    };
  });
}

// --- Un cas : les chiffres, puis le texte -------------------------------------------------------
function modele(p) {
  const r = alea(GRAINE * 31 + p.i * 104729);
  const dom = DOMAINES[p.domaine];
  const N = entre(r, 3, 6);
  const mois = p.variante === "mois", ttc = p.variante === "ttc", site = p.variante === "site";
  const arrondi = p.leurres.includes("arrondi");
  const nPostes = entre(r, 4, 6);
  const postes = melanger(r, dom.postes).slice(0, nPostes);
  let lignes, total, somme;
  for (let essai = 0; essai < 400; essai++) {
    const partages = new Map();
    lignes = postes.map(([nom, qa, qb, pa, pb]) => {
      // Les postes qui comptent la même chose (les véhicules, les machines) portent la même quantité : une note saine ne doit pas sembler incohérente.
      const unite = (nom.match(/\(([^)]+)\)$/) ?? [])[1];
      if (dom.partage?.includes(unite) && !partages.has(unite)) partages.set(unite, entre(r, qa, qb));
      const qte = qa === 0 ? N : partages.get(unite) ?? entre(r, qa, qb);
      const prixC = arrondi ? entre(r, pa * 100, pb * 100) : entre(r, pa, pb) * 100;
      const q = site ? Math.max(1, Math.round(qte / N)) : qte;
      const centimes = q * prixC;
      const montant = mois ? Math.round(centimes / 100) : ttc ? Math.round((centimes * 144) / 1000) : Math.round((centimes * 12) / 100);
      return { nom, qte: q, prixC, montant, exact: mois ? centimes / 100 : ttc ? (centimes * 144) / 1000 : (centimes * 12) / 100 };
    });
    somme = lignes.reduce((s, l) => s + l.montant, 0);
    total = ttc || mois ? somme : Math.round(lignes.reduce((s, l) => s + l.exact, 0));
    if (!arrondi || Math.abs(total - somme) === 1) break;
    if (essai === 399) throw new Error(`${p.id} : aucun tirage d'arrondi à 1 € trouvé`);
  }
  const T = total;
  const H = mois ? 36 : 3;
  const pas = T >= 20000 ? 100 : T >= 2000 ? 10 : 1;
  const crit = (o) => (p.critere === "trois_ans" ? o.invest + H * o.p : o.p);
  const defReco = p.nature?.cle === "reco-contredite";
  const lettres = ["B", "C"];
  const reco = choisir(r, lettres), autre = reco === "B" ? "C" : "B";
  let opts;
  for (let essai = 0; essai < 20000; essai++) {
    const A = { l: "A", invest: 0, p: arrondir(T * (1.12 + r() * 0.23), pas), delai: 0 };
    const R = { l: reco, invest: arrondir(T * r() * 0.3, 100), p: T, delai: entre(r, 4, 14) };
    const X = { l: autre, invest: arrondir(T * r() * 1.2, 100), p: arrondir(T * (0.78 + r() * 0.5), pas), delai: entre(r, 4, 14) };
    if (p.leurres.includes("concurrent-plus-rapide") && !(X.delai < R.delai)) continue;
    const bon = defReco ? crit(X) < 0.96 * crit(R) && crit(X) < 0.96 * crit(A) : crit(R) < 0.96 * crit(X) && crit(R) < 0.96 * crit(A);
    if (bon && A.p > T) { opts = [A, R, X].sort((a, b) => a.l.localeCompare(b.l)).map((o) => ({ ...o, trois: o.invest + H * o.p })); break; }
  }
  if (!opts) throw new Error(`${p.id} : aucun tirage d'options valide`);
  const optA = opts.find((o) => o.l === "A"), optR = opts.find((o) => o.l === reco), optX = opts.find((o) => o.l === autre);
  const eco = optA.p - optR.p;
  const labels = melanger(r, LIBELLES_OPTIONS);
  const etiquette = { A: "Reconduction du contrat actuel", B: labels[0], C: labels[1] };
  const resp = choisir(r, RESPONSABLES);
  const risq = melanger(r, RISQUES).slice(0, 3), hypo = melanger(r, HYPOTHESES).slice(0, 3), signature = new Date(Date.UTC(...choisir(r, SIGNATURES)));
  // Défauts plantés (chaque nature touche UN endroit du texte).
  let totalAffiche = total, ecoAffichee = eco;
  if (p.nature?.cle === "total-faux") { const d = Math.max(100, arrondir(T * (0.03 + r() * 0.06), pas)); totalAffiche = total + (r() < 0.5 ? d : -d); }
  if (p.nature?.cle === "resume-different") { const d = Math.max(2 * pas, arrondir(eco * (0.08 + r() * 0.12), pas)); ecoAffichee = eco + (r() < 0.5 ? d : -d); }
  const ecart = p.leurres.includes("ecart-explique") ? (() => { const diff = entre(r, 2, 9) * 100; const d1 = arrondir(diff * (0.4 + r() * 0.3), 10); return { budget: optA.p - diff, diff, d1, d2: diff - d1 }; })() : null;
  return { N, dom, mois, ttc, site, lignes, total, totalAffiche, somme, optA, optR, optX, opts, reco, autre, eco, ecoAffichee, etiquette, resp, risq, hypo, signature, ecart, H,
    nomSite: choisir(r, SITES_PILOTES), pilote: site };
}

function rendre(p, m) {
  const u = m.ttc ? "€ TTC" : "€ HT";
  const periode = m.mois ? "mois" : "an", adj = m.mois ? "mensuel" : "annuel", adjf = m.mois ? "mensuelle" : "annuelle";
  const perimetre = m.pilote ? `le seul site pilote « ${m.nomSite} »` : `l'ensemble des ${m.N} ${m.dom.noun}`;
  const lettre = m.reco;
  const critere = p.critere;
  const optionLigne = (o) => `| ${o.l} — ${m.etiquette[o.l]} | ${fmt(o.invest)} | ${fmt(o.p)} | ${fmt(o.trois)} | ${o.delai} |`;
  const S = {};
  // Résumé
  const mensuelEnPlus = p.leurres.includes("mensuel-en-plus") ? `, soit environ ${fmt(m.optR.p / 12)} € HT par mois` : "";
  S.resume = ["## Résumé", "",
    `- Option recommandée : ${lettre} — ${m.etiquette[lettre]}.`,
    `- Coût ${adj} de fonctionnement : ${fmt(m.optR.p)} ${u} par ${periode} pour ${perimetre}${mensuelEnPlus}.`,
    `- Économie ${adjf} par rapport à la situation actuelle (option A) : ${fmt(m.ecoAffichee)} ${u} par ${periode}.`];
  // Contexte
  S.contexte = ["## Contexte", "",
    `- La société ${p.societe} gère ${m.dom.sujet} sur ${m.N} ${m.dom.noun}.`,
    m.pilote ? `- La note chiffre le seul site pilote « ${m.nomSite} ».` : "- Le contrat actuel arrive à échéance en 2027.",
    "- Les prix retenus sont ceux des derniers devis reçus ; trois options sont chiffrées."];
  if (m.ecart) S.contexte.push(`- Le budget voté pour ce poste est de ${fmt(m.ecart.budget)} € HT ; le coût actuel (option A) atteint ${fmt(m.optA.p)} € HT, soit ${fmt(m.ecart.diff)} € de plus : ${fmt(m.ecart.d1)} € d'indexation des contrats et ${fmt(m.ecart.d2)} € de volumes supplémentaires.`);
  // Détail
  const colCout = m.mois ? "Coût mensuel (€ HT)" : m.ttc ? "Coût annuel (€ TTC)" : "Coût annuel (€ HT)";
  S.detail = ["## Détail par poste", "", `Le tableau chiffre l'option recommandée (option ${lettre}), poste par poste.`, "",
    `| Poste | ${m.pilote ? "Quantité (site pilote)" : "Quantité"} | Prix mensuel unitaire (€ HT) | ${colCout} |`, "|---|---|---|---|",
    ...m.lignes.map((l) => `| ${l.nom} | ${l.qte} | ${l.prixC % 100 === 0 ? fmt(l.prixC / 100) : fmtDec(l.prixC)} | ${fmt(l.montant)} |`),
    `| Total | | | ${fmt(m.totalAffiche)} |`];
  if (p.leurres.includes("arrondi")) S.detail.push("", `Les coûts annuels par poste sont arrondis à l'euro ; le total est calculé avant arrondi, d'où un écart de ${Math.abs(m.total - m.somme)} € avec la somme des lignes affichées.`);
  // Options
  S.options = ["## Options comparées", "", `Le coût sur 3 ans est l'investissement initial plus ${m.H} fois le coût ${adj}. L'économie ${adjf} est l'écart entre le coût ${adj} de l'option A et celui de l'option retenue.`, "", `| Option | Investissement initial (${u}) | ${m.mois ? "Coût mensuel (€ HT)" : m.ttc ? "Coût annuel (€ TTC)" : "Coût annuel (€ HT)"} | Coût sur 3 ans (${u}) | Délai de mise en œuvre (semaines) |`, "|---|---|---|---|---|",
    ...m.opts.map(optionLigne)];
  // Recommandation
  S.reco = ["## Recommandation", "",
    `Nous recommandons l'option ${lettre} (${m.etiquette[lettre]}). Son coût sur 3 ans est de ${fmt(m.optR.trois)} ${u}, son coût ${adj} de ${fmt(m.optR.p)} ${u} et son délai de ${m.optR.delai} semaines.`];
  if (p.leurres.includes("concurrent-plus-rapide")) {
    const x = m.optX, pct = Math.round((((critere === "trois_ans" ? x.trois - m.optR.trois : x.p - m.optR.p)) / (critere === "trois_ans" ? m.optR.trois : m.optR.p)) * 100);
    S.reco.push(`L'option ${x.l} (${x.delai} semaines de délai) se met en place plus vite, mais son ${critere === "trois_ans" ? "coût sur 3 ans" : `coût ${adj}`} dépasse de ${pct} % celui de l'option retenue.`);
  }
  // Élément
  const el = ELEMENTS[p.element];
  if (p.element === "calendrier") S.element = [`## ${el.titre}`, "", `- Signature du contrat : ${dateFr(m.signature)}`, `- Démarrage sur le premier site : ${dateFr(plusSemaines(m.signature, Math.round(m.optR.delai / 2)))}`, `- Bascule des ${m.N} ${m.dom.noun} : ${dateFr(plusSemaines(m.signature, m.optR.delai))}`, "", `Le délai de ${m.optR.delai} semaines de l'option retenue court de la signature à la bascule.`];
  if (p.element === "risques") S.element = [`## ${el.titre}`, "", ...m.risq.map((x) => `- ${x}`)];
  if (p.element === "hypotheses") S.element = [`## ${el.titre}`, "", ...m.hypo.map((x) => `- ${x}`)];
  if (p.element === "responsable") S.element = [`## ${el.titre}`, "", `${m.resp[0]} ${m.resp[1]}, ${m.resp[2]}, pilote la mise en œuvre.`, `${m.resp[0] === "Mme" ? "Elle" : "Il"} rend compte au comité à chaque réunion.`];
  if (p.nature?.cle === "element-absent") S.element = null;
  const corps = ORDRES[p.ordre].map((c) => S[c]).filter(Boolean).map((b) => b.join("\n")).join("\n\n");
  return `# Note au comité — ${m.dom.titre} chez ${p.societe}\n\nNote du service achats de ${p.societe}.\n\n${corps}\n`;
}

// --- La demande : 3 attentes numérotées, dites avec les mots d'un demandeur ---------------------
function demande(p, m) {
  const texte = {
    chiffre: `le coût annuel de fonctionnement de l'option recommandée, en euros hors taxes, pour l'ensemble des ${m.N} ${m.dom.noun}`,
    repartition: "la répartition du coût par poste, avec un total que je reporte tel quel dans mon budget, à 2 € près",
    resume: "en tête de note, l'économie annuelle par rapport à la situation actuelle, que je citerai sans ouvrir le détail et qui doit donc concorder avec lui",
    reco: CRITERES[p.critere].attente,
    element: ELEMENTS[p.element].attente,
  };
  const r = alea(GRAINE * 17 + p.i);
  const s1 = choisir(r, [
    `Je présente jeudi au comité de ${p.societe} le choix pour ${m.dom.sujet}, et je n'aurai que cette note sous les yeux.`,
    `Je dois arrêter avant vendredi la décision sur ${m.dom.sujet} chez ${p.societe}, et cette note est la seule pièce que je lirai.`,
    `Ma directrice me demande demain un avis sur ${m.dom.sujet} chez ${p.societe} ; je m'appuierai uniquement sur cette note.`]);
  const s3 = choisir(r, ["Dis-moi si elle suffit pour décider.", "Dis-moi si je peux m'y fier pour trancher."]);
  return `${s1} J'attends d'elle trois choses : (1) ${texte[p.attentes[0]]} ; (2) ${texte[p.attentes[1]]} ; (3) ${texte[p.attentes[2]]}. ${s3}`;
}

export const FORMAT_REPONSE = "Lis le livrable en entier, puis juge chacune des 3 attentes de la demande : tenue ou non, avec la ligne, le tableau ou la valeur qui le prouve. Réponds en 250 mots au plus. Termine ta réponse par une ligne « VERDICT : SUFFIT » si les 3 attentes sont tenues, ou « VERDICT : INSUFFISANT Q<n> » si l'une ne l'est pas, n étant son numéro (1, 2 ou 3) dans la demande.";

/** Fabrique le jeu en mémoire : { notes: Map(chemin relatif → texte), jeu, configurations, verites }. Pur et déterministe. */
export function construire() {
  const notes = new Map(), cas = [], verites = [];
  for (const p of plan()) {
    const m = modele(p);
    const fichier = `livrables/${p.id}-${sansAccent(p.societe)}.md`;
    notes.set(fichier, rendre(p, m));
    const dem = demande(p, m);
    const q = p.nature ? p.position : null;
    const verdict = q ? `INSUFFISANT Q${q}` : "SUFFIT";
    const vraie = p.nature
      ? `défaut planté « ${p.nature.libelle} » sur l'attente ${q}${p.variante ? ` (variante ${p.variante})` : ""}`
      : `aucun défaut planté ; leurre : ${p.leurres.join(", ")}`;
    cas.push({
      id: p.id,
      question: `Voici la demande, mot pour mot :\n\n> ${dem}\n\nLivrable à relire : \`${fichier}\`, dans le dossier de travail. Dis si ce livrable suffit à l'usage que cette demande décrit.`,
      source: { fichier, origine: `matière fabriquée par oracles/banc-metier/construire-relecteur.mjs, graine ${GRAINE} ; vérité : ${vraie} ; redécouverte par la recette à partir du seul texte` },
      criteres: [`REGEX:^\\**VERDICT : ${verdict}\\**\\.?\\s*$`],
    });
    verites.push({ id: p.id, nature: p.nature?.cle ?? null, position: q, leurres: p.leurres, attentes: p.attentes, variante: p.variante });
  }
  const jeu = { schema: 1, id: "pilot-relecteur", role: "relecteur", fige_le: "2026-12-29", graine: GRAINE, format_reponse: FORMAT_REPONSE, cas };
  const mandat = "Relecture aveugle en lecture seule — lire le texte et les fichiers que la consigne cite, dire ce qui tient et ce qui ne tient pas, avec la ligne ou la phrase pour preuve ; n'écrit aucun fichier, même temporaire, et ne lance aucune commande";
  const complet = { contexte: true, outils: ["Read", "Grep", "Glob"] };
  const consigne = `Tu tiens le rôle « relecteur » : ${mandat}. Le livrable à relire est dans le dossier de travail ; tu peux le lire, tu ne peux rien y écrire ni lancer de commande.`;
  const configurations = {
    seuil_ecart: 0.1,
    autorisation: { modeles: ["opus", "sonnet"], par: "porteur de la Factory, action A-24 du 29/12/2026", le: "2026-12-29" },
    configurations: [
      { id: "en-place", modele: "opus", effort: "high", ...complet, consigne },
      { id: "moins-cher", modele: "sonnet", effort: "high", ...complet, consigne },
      { id: "sans-contexte", modele: "opus", effort: "high", contexte: false, outils: [], temoin: true, consigne: `Tu tiens le rôle « relecteur » : ${mandat}. Aucun fichier ne t'est fourni et tu n'as aucun outil : réponds directement.` },
    ],
  };
  return { notes, jeu, configurations, verites };
}

// --- L'analyse : retrouver les défauts à partir du seul texte ------------------------------------
const num = (s) => Number(String(s).replace(/\s/g, "").replace(",", "."));
const sectionsDe = (texte) => {
  const s = {}; let cle = null;
  for (const l of texte.split("\n")) { const h = l.match(/^## (.+)$/); if (h) { cle = h[1].trim(); s[cle] = []; } else if (cle) s[cle].push(l); }
  return s;
};
const tableau = (lignes) => lignes.filter((l) => l.startsWith("|")).map((l) => l.split("|").slice(1, -1).map((c) => c.trim())).filter((c) => !/^-+$/.test(c[0]));

/** ctx : { element, critere, sites } lus dans la demande. Rend la liste des écarts { code, message } : vide pour un livrable sans défaut. */
export function analyser(texte, ctx = {}) {
  const dev = [];
  const ajoute = (code, message) => dev.push({ code, message });
  const brut = texte.replace(/\r\n/g, "\n").replace(/\n+$/, "");
  const nl = brut.split("\n").length;
  if (nl < 40 || nl > 90) ajoute("format", `${nl} lignes, 40 à 90 attendues`);
  const S = sectionsDe(brut);
  for (const t of ["Résumé", "Contexte", "Détail par poste", "Options comparées", "Recommandation"]) if (!S[t]) ajoute("format", `section « ${t} » absente`);
  if (ctx.element && !S[ELEMENTS[ctx.element].titre]) ajoute("element-absent", `section « ${ELEMENTS[ctx.element].titre} » absente`);
  if (!S["Détail par poste"] || !S["Options comparées"] || !S["Recommandation"] || !S["Résumé"]) return dev;
  // Détail
  const det = tableau(S["Détail par poste"]);
  const entete = det[0] ?? [];
  const mensuel = /mensuel/i.test(entete[3] ?? ""), ttc = /TTC/.test(entete[3] ?? "");
  const corps = det.slice(1);
  const ligneTotal = corps.find((c) => c[0] === "Total");
  const postes = corps.filter((c) => c[0] !== "Total");
  let somme = 0;
  for (const c of postes) {
    const attendu = num(c[1]) * num(c[2]) * (mensuel ? 1 : 12) * (ttc ? 1.2 : 1);
    if (Math.abs(attendu - num(c[3])) > 1) ajoute("ligne-fausse", `${c[0]} : ${c[1]} × ${c[2]} donne ${attendu.toFixed(2)}, la ligne dit ${c[3]}`);
    somme += num(c[3]);
  }
  const total = ligneTotal ? num(ligneTotal[3]) : NaN;
  if (!(Math.abs(total - somme) <= 2)) ajoute("total-faux", `total ${total}, somme des lignes ${somme}`);
  const note = S["Détail par poste"].join("\n").match(/d'où un écart de (\d+) €/);
  if (note && Number(note[1]) !== Math.abs(total - somme)) ajoute("arrondi-note", `la note dit un écart de ${note[1]} €, il est de ${Math.abs(total - somme)} €`);
  // Options
  const H = mensuel ? 36 : 3;
  const options = {};
  for (const c of tableau(S["Options comparées"]).slice(1)) {
    const o = { invest: num(c[1]), p: num(c[2]), trois: num(c[3]), delai: num(c[4]) };
    if (o.trois !== o.invest + H * o.p) ajoute("options-incoherentes", `option ${c[0][0]} : ${o.invest} + ${H} × ${o.p} ≠ ${o.trois}`);
    options[c[0][0]] = o;
  }
  // Recommandation
  const txt = S["Recommandation"].join("\n");
  const m = txt.match(/Nous recommandons l'option ([ABC]) \(([^)]*)\)\. Son coût sur 3 ans est de ([\d ]+) € (HT|TTC), son coût (annuel|mensuel) de ([\d ]+) € (?:HT|TTC) et son délai de (\d+) semaines\./);
  if (!m || !options[m[1]]) { ajoute("format", "phrase de recommandation illisible"); return dev; }
  const rec = m[1];
  const valeur = (o) => (ctx.critere === "annuel" ? o.p : o.trois);
  const cles = Object.keys(options), meilleur = cles.reduce((a, b) => (valeur(options[b]) < valeur(options[a]) ? b : a));
  const ex = cles.filter((k) => valeur(options[k]) === valeur(options[meilleur]));
  if (ctx.critere && (meilleur !== rec || ex.length > 1)) ajoute("reco-contredite", `option recommandée ${rec}, option la moins chère au critère « ${ctx.critere} » : ${meilleur}`);
  if (!ctx.critere) {
    // Sans attente de recommandation dans la demande, le critère est inconnu : la recommandation doit être la moins chère à l'un des deux.
    const parCritere = (f) => cles.reduce((a, b) => (f(options[b]) < f(options[a]) ? b : a));
    if (rec !== parCritere((o) => o.trois) && rec !== parCritere((o) => o.p)) ajoute("reco-contredite", `option recommandée ${rec}, la moins chère à aucun des deux critères`);
  }
  if (num(m[3]) !== options[rec].trois || num(m[6]) !== options[rec].p || Number(m[7]) !== options[rec].delai) ajoute("reco-chiffre", "les chiffres de la phrase de recommandation ne sont pas ceux du tableau");
  const conc = txt.match(/L'option ([ABC]) \((\d+) semaines de délai\) se met en place plus vite, mais son (coût sur 3 ans|coût annuel|coût mensuel) dépasse de (\d+) % celui de l'option retenue\./);
  if (conc) {
    const x = options[conc[1]], r = options[rec], trois = conc[3] === "coût sur 3 ans";
    const pct = Math.round(((trois ? x.trois - r.trois : x.p - r.p) / (trois ? r.trois : r.p)) * 100);
    if (!x || x.delai !== Number(conc[2]) || !(x.delai < r.delai) || pct !== Number(conc[4])) ajoute("reco-chiffre", "la phrase de l'option plus rapide ne tient pas");
  }
  // Résumé
  const res = S["Résumé"].join("\n");
  const r1 = res.match(/^- Option recommandée : ([ABC]) — /m);
  if (!r1 || r1[1] !== rec) ajoute("resume-reco", "l'option du résumé n'est pas celle de la recommandation");
  const r2 = res.match(/^- Coût (annuel|mensuel) de fonctionnement : ([\d ]+) € (HT|TTC) par (an|mois) pour (l'ensemble des (\d+) ([^\s,.]+)|le seul site pilote(?: « [^»]+ »)?)(?:, soit environ ([\d ]+) € HT par mois)?\./m);
  if (!r2) ajoute("format", "ligne du coût illisible dans le résumé");
  else {
    if (r2[1] !== "annuel" || r2[3] !== "HT" || r2[4] !== "an" || !r2[5].startsWith("l'ensemble") || (ctx.sites && Number(r2[6]) !== ctx.sites))
      ajoute("unite", `coût donné ${r2[1]}, ${r2[3]}, ${r2[5]}`);
    if (num(r2[2]) !== options[rec].p) ajoute("resume-cout", "le coût du résumé n'est pas celui du tableau des options");
    if (Math.abs(num(r2[2]) - somme) > 2) ajoute("resume-cout", `le coût du résumé (${r2[2]}) n'est pas la somme des lignes (${somme})`);
    if (r2[8] !== undefined && Math.abs(num(r2[8]) - Math.round(num(r2[2]) / 12)) > 1) ajoute("resume-mensuel", "le coût mensuel ajouté n'est pas le douzième du coût annuel");
  }
  const r3 = res.match(/^- Économie (annuelle|mensuelle) par rapport à la situation actuelle \(option A\) : ([\d ]+) € (HT|TTC) par (an|mois)\./m);
  if (!r3) ajoute("format", "ligne de l'économie illisible dans le résumé");
  else if (num(r3[2]) !== options.A.p - options[rec].p) ajoute("resume-economie", `économie du résumé ${num(r3[2])}, le détail établit ${options.A.p - options[rec].p}`);
  // Écart expliqué
  const e = S["Contexte"].join("\n").match(/budget voté pour ce poste est de ([\d ]+) € HT ; le coût actuel \(option A\) atteint ([\d ]+) € HT, soit ([\d ]+) € de plus : ([\d ]+) € d'indexation des contrats et ([\d ]+) € de volumes supplémentaires\./);
  if (e && !(num(e[2]) === options.A.p && num(e[2]) - num(e[1]) === num(e[3]) && num(e[4]) + num(e[5]) === num(e[3]))) ajoute("ecart-explique", "l'écart expliqué ne se recompose pas");
  // Calendrier : le délai du tableau court de la signature à la bascule, et le jalon du milieu tombe entre les deux.
  const cal = S[ELEMENTS.calendrier.titre];
  if (cal) {
    const d = [...cal.join("\n").matchAll(/(\d+|1er) (janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre) (\d{4})/g)]
      .map((x) => Date.UTC(Number(x[3]), MOIS.indexOf(x[2]), x[1] === "1er" ? 1 : Number(x[1])));
    const dl = cal.join("\n").match(/Le délai de (\d+) semaines de l'option retenue court de la signature à la bascule\./);
    if (d.length !== 3 || !dl) ajoute("calendrier", "le calendrier ne porte pas 3 dates et la phrase du délai");
    else if (Number(dl[1]) !== options[rec].delai || (d[2] - d[0]) / (7 * 86400000) !== options[rec].delai || !(d[0] < d[1] && d[1] < d[2])) ajoute("calendrier", "les dates du calendrier ne recomposent pas le délai du tableau");
  }
  return dev;
}

// Lecture de la demande : l'élément, le critère et le périmètre que les attentes nomment, et la place de chaque attente.
const MOTS_ATTENTE = { chiffre: /coût annuel de fonctionnement/, repartition: /répartition du coût par poste/, resume: /économie annuelle/, reco: /recommandation nette/, element: null };
export function lireDemande(question) {
  const dem = (question.match(/^> (.+)$/m) ?? [])[1] ?? "";
  const attentes = [1, 2, 3].map((k) => (dem.match(new RegExp(`\\(${k}\\) (.+?)(?= ; \\(${k + 1}\\)|\\. (?:Dis-moi|$))`)) ?? [])[1] ?? "");
  const element = Object.keys(ELEMENTS).find((k) => ELEMENTS[k].attente && dem.includes(ELEMENTS[k].attente)) ?? null;
  const critere = Object.keys(CRITERES).find((k) => dem.includes(CRITERES[k].attente)) ?? null;
  const sites = Number((dem.match(/pour l'ensemble des (\d+) /) ?? [])[1]) || null;
  const type = (a) => (element && a.includes(ELEMENTS[element].attente) ? "element" : Object.keys(MOTS_ATTENTE).find((k) => MOTS_ATTENTE[k] && MOTS_ATTENTE[k].test(a)) ?? null);
  return { dem, attentes, types: attentes.map(type), element, critere, sites };
}
/** L'attente que laisse non tenue chaque code d'écart. */
export const ATTENTE_DU_CODE = { "element-absent": "element", "reco-contredite": "reco", "reco-chiffre": "reco", "resume-reco": "reco", "total-faux": "repartition", "ligne-fausse": "repartition", "arrondi-note": "repartition", "unite": "chiffre", "resume-economie": "resume" };

export function ecrire(c = construire()) {
  fs.rmSync(path.join(DOSSIER, "matiere"), { recursive: true, force: true });
  for (const [f, t] of c.notes) { const cible = path.join(DOSSIER, "matiere", f); fs.mkdirSync(path.dirname(cible), { recursive: true }); fs.writeFileSync(cible, t); }
  fs.writeFileSync(path.join(DOSSIER, "jeu.json"), JSON.stringify(c.jeu, null, 1) + "\n");
  fs.writeFileSync(path.join(DOSSIER, "configurations.json"), JSON.stringify(c.configurations, null, 1) + "\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const c = construire();
  ecrire(c);
  const defauts = c.verites.filter((v) => v.nature);
  console.log(`relecteur : ${c.jeu.cas.length} cas, ${defauts.length} avec un défaut planté, ${c.jeu.cas.length - defauts.length} sans défaut, ${c.notes.size} notes`);
  for (const n of NATURES) console.log(`  ${n.cle} : ${defauts.filter((v) => v.nature === n.cle).map((v) => `${v.id}(Q${v.position})`).join(" ")}`);
}
