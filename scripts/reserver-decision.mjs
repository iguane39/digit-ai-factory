#!/usr/bin/env node
/**
 * reserver-decision.mjs — RÉSERVER UN NUMÉRO DE DÉCISION (D-N) AVANT DE L'AFFICHER (TF-1872, D-32 (a) du 18/10/2026).
 *
 * UNE SEULE FAÇON DE RÉSERVER, au pilot comme chez chaque produit : l'outil rend le prochain numéro libre ET l'inscrit, sous un
 * verrou, en une seule opération — c'est ce qui réduit la fenêtre entre deux sessions qui posent chacune une décision.
 *
 *   node scripts/reserver-decision.mjs --question "<la question posée, avec son point d'interrogation>"
 *       au PILOT (le dossier de travail est le dépôt du pilot) : inscrit D-N à `decisions/REGISTRE.jsonl` ;
 *       chez un PRODUIT (un `forge/retours/` en remontant depuis le dossier de travail) : inscrit D-N à SON `forge/ledger.jsonl`,
 *       entrée `question_humain` (champ `decisions_posees`), par SON écrivain — `forge/ledger.py`, sinon `ledger.mjs` de forge-agents.
 *       Depuis un produit : `node <pilot>/scripts/reserver-decision.mjs --question "…"` (le pilot est lu, jamais écrit).
 *       Chez un produit, le prochain numéro se calcule sur l'UNION du ledger et du REGISTRE COMMUN DU POSTE (TF-1911, D-83 (a) du 26/10/2026) :
 *       `<git rev-parse --git-common-dir>/forge-decisions.jsonl`, partagé par tous les arbres de travail du même dépôt, jamais versionné ; la
 *       réservation s'y écrit sous verrou AVANT le ledger, qui reste la trace versionnée.
 *       HORS RUN (TF-2223, 06/11/2026) : sans `forge/ledger.jsonl`, la réservation s'inscrit à `forge/hors-run.jsonl` (même entrée
 *       `question_humain`, champ `hors_run: true`) au lieu d'échouer ; le journal compte pour le numéro suivant, avant comme après l'ouverture
 *       d'un run, et le prochain lot de retours le compile (`python forge/ledger.py --hors-run` le liste).
 *       TF-2704 : la sortie porte aussi `decisions_voisines_tranchees` — les décisions DÉJÀ RÉPONDUES dont le libellé ressemble à la question réservée, avec leur réponse — et `a_relire` : une option qu'une
 *       réponse a retirée ne se repropose pas, sauf motif écrit. Rien n'est refusé : ni le registre ni le ledger ne consignent l'option retirée.
 *   R-68 (D-270 (a) du 06/12/2026, TF-2998) — UNE DÉCISION RÉVERSIBLE SE DÉCLARE À SA RÉSERVATION, ET SA RECOMMANDATION S'APPLIQUE APRÈS SON DÉLAI SANS RÉPONSE :
 *   node scripts/reserver-decision.mjs --question "…" --reversible <délai> --recommandation <lettre> --retour-arriere "<comment la défaire>" --motifs <motifs R-58>
 *       inscrit la déclaration sur l'entrée de réservation (`reversible` au registre du pilot, `reversibles` sur la `question_humain` d'un produit). Refus (exit 2,
 *       rien n'est inscrit) : délai illisible ou de moins de 30 min, recommandation qui n'est pas une lettre, retour arrière absent ou « impossible », motif hors
 *       de R-58, et tout motif `depense`, `publication`, `irreversible` ou `produit` : ces décisions ne s'appliquent jamais d'office.
 *   node scripts/reserver-decision.mjs --appliquer D-N     (pilot) le délai échu sans réponse, inscrit `application_par_delai` au registre avec l'option déclarée.
 *       Refus (exit 1) : décision non déclarée réversible, déjà répondue ou appliquée, délai non échu. Chez un produit, l'application s'écrit au ledger par
 *       `python forge/ledger.py constat --objet application_par_delai --decision D-N --option <lettre>` (`scripts/revue-goulots.mjs` donne la commande).
 *   node scripts/reserver-decision.mjs --retirer D-N --motif "<pourquoi>"   (pilot) retire une décision réservée par erreur et sans réponse (TF-3207).
 *   node scripts/reserver-decision.mjs --prochain          lecture seule : le prochain numéro libre, sans rien inscrire.
 *   node scripts/reserver-decision.mjs --verifier          lecture seule : les numéros pris deux fois pour des questions différentes.
 *   node scripts/reserver-decision.mjs --reformuler D-N --question "<la question réécrite ?>"   (pilot) la MÊME décision, reposée avec un libellé réécrit : elle garde son numéro.
 *       TF-2694 (RP-224 de Produit-79, 20/11/2026) : chez un produit, le prochain numéro compte AUSSI le ledger de l'ORIGINE (branche amont, `git fetch` joué, `git show <amont>:forge/ledger.jsonl`) :
 *       un arbre en retard de 387 commits proposait D-990 quand l'origine portait D-997. La sortie dit l'origine lue (`origine`), le retard, et avertit que le seq de l'entrée vient de l'arbre local ;
 *       `--sans-fetch` lit la branche amont sans l'actualiser (hors ligne) ; sans branche amont, le calcul reste celui d'avant et la sortie le dit.
 *   Options : --produit <dossier> (désigne le produit sans y être), --sans-fetch, --depuis <N> (le prochain numéro dépasse N : plancher quand le produit
 *   a déjà affiché des numéros que son ledger ne nomme pas), --registre-pilot <fichier> (essais).
 *
 * DURÉE ATTENDUE ET ÉTAPES (TF-2947, 01/12/2026). Une réservation chez un produit dure de 1 à 10 secondes : mesurée le 01/12/2026 sur un clone du produit
 * Produit-64 (ledger de 40 entrées, 4,7 s sans fetch, 6,5 s avec) et sur une copie du plus gros ledger du client (1 161 entrées : 0,8 s), machine chargée.
 * Le 30/11/2026 une réservation en a pris environ 120, avec `--sans-fetch` aussi : la lenteur ne s'est pas reproduite, sa cause reste inconnue (candidats
 * restants : le `git fetch` du distant Azure, le verrou d'une autre session — 40 s au plus —, la charge du poste). Chaque étape s'écrit donc sur la
 * SORTIE D'ERREUR avec le temps écoulé (« [reserver-decision +12.3 s] écrivain du ledger… ») : la dernière ligne vue dit où l'outil attend. La sortie
 * standard reste UNE ligne JSON. Au pilot, la réservation est instantanée et ne dit rien.
 *
 * BORNE DE L'ÉTAPE « ORIGINE » (TF-3151, 07/12/2026). Chaque appel git de l'étape (rev-parse, fetch, rev-list, show) est borné à 20 s et l'étape entière à 45 s (`numerosDeLOrigine`, `oracles/lib-decisions.mjs`).
 * Un appel hors borne ou le budget épuisé fait retomber le numéro sur le ledger LOCAL : la sortie dit `origine.raison` (l'appel, sa durée réelle, la borne) et la sortie d'erreur affiche la même ligne.
 * Le 07/12/2026 un `--prochain` a dépassé 120 s et la réservation suivante a rendu +359,7 s ; la cause du blocage n'est pas établie (le `git fetch` du distant, un verrou, la charge, `dossierGitCommun` non borné).
 *
 * Sortie : une ligne JSON { reserve: "D-34", question, registre, ... } ; exit 0 = numéro inscrit, 1 = refus (message), 2 = usage.
 * Le libellé réservé est celui qu'on AFFICHE : « > **D-34 — <cette question>** ». Le contrôle RÉSERVATION du hook de fin de tour
 * (oracles/hook-restitution.mjs) compare le sens, par les mots, et refuse une D-N absente du registre ou prise pour une autre question.
 *
 * CE QUE CET OUTIL NE COUVRE PAS (dit, non tu) :
 *   · une session qui prend un numéro SANS lui : le verrou n'arbitre que ses utilisateurs ; le contrôle de restitution rattrape le numéro au moment d'afficher ;
 *   · deux POSTES qui réservent chacun de leur côté : le registre du pilot voyage par git, la collision n'apparaît qu'à la fusion (`--verifier`) ;
 *     chez un produit, le registre commun vit dans le dossier git de CE poste (D-83 (a)) et ne couvre pas un second poste ; un produit qui
 *     n'est pas un dépôt git réserve comme avant, et la sortie le dit (`registre_commun_indisponible`) ;
 *   · une question réservée puis non posée : le numéro reste pris, un trou n'est pas une erreur.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  REGISTRE_PILOT, lireRegistrePilot, reserverAuPilot, reformulerAuPilot, reserverChezProduit, estAuPilot, numerosDuLedger, doublonsDuRegistre,
  lireRegistreCommun, prochainChezProduit, numerosDeLOrigine, decisionsVoisinesTranchees, controlerReversible, appliquerAuPilot, APPLICATION_PAR_DELAI, retirerAuPilot,
} from "../oracles/lib-decisions.mjs";
import { produitDe } from "../oracles/hook-restitution.mjs";

// TF-3208 : les règles de phrase d'oracle-ecriture, avec sa donnée par défaut. Chargées à la demande : `--prochain` et `--verifier` n'en ont pas besoin.
async function jugerLibelle(texte) {
  const { juger } = await import("../oracles/oracle-ecriture.mjs");
  const donnee = JSON.parse(readFileSync(new URL("../references/tics-redactionnels.json", import.meta.url), "utf8"));
  const j = juger(texte, { donnee });
  return { refus: (j.findings || []).filter((f) => f.statut === "FAIL").map((f) => `${f.regle} : ${f.message}`) };
}

const args = process.argv.slice(2);
const valeur = (nom) => { const i = args.indexOf(nom); return i >= 0 && i + 1 < args.length ? args[i + 1] : null; };
const sortie = (o, code) => { console.log(JSON.stringify(o)); process.exit(code); };

if (!args.length || args.includes("--aide") || args.includes("--help"))
  sortie({ outil: "reserver-decision", usage: "node scripts/reserver-decision.mjs --question \"<la question ?>\" [--produit <dossier>] [--depuis <N>] [--reversible <délai> --recommandation <lettre> --retour-arriere \"<…>\" --motifs <motifs R-58>] | --appliquer D-N | --prochain | --verifier" }, 2);

const cwd = process.cwd();
const registrePilot = valeur("--registre-pilot") || REGISTRE_PILOT;
const produitDemande = valeur("--produit");
const produit = produitDemande ? resolve(produitDemande) : (estAuPilot(cwd) ? null : produitDe(cwd));
if (produitDemande && !existsSync(resolve(produitDemande, "forge")))
  sortie({ outil: "reserver-decision", verdict: "ERREUR", message: `${resolve(produitDemande)} n'est pas un produit (pas de dossier forge/)` }, 2);
if (!produit && !estAuPilot(cwd) && !valeur("--registre-pilot"))
  sortie({ outil: "reserver-decision", verdict: "ERREUR", message: "le dossier de travail n'est ni le pilot ni un produit (aucun forge/retours/ en remontant) : désigne le produit avec --produit <dossier>" }, 2);
const plancher = Number(valeur("--depuis")) || 0;
// TF-2694 : chez un produit, le ledger de l'ORIGINE compte pour le prochain numéro ; `--sans-fetch` lit la branche amont sans l'actualiser.
const sansFetch = args.includes("--sans-fetch");
// TF-2947 : chez un produit, chaque étape s'écrit sur stderr avec le temps écoulé ; la durée attendue ouvre la série.
const DEBUT = Date.now();
const etape = produit
  ? (texte) => process.stderr.write(`[reserver-decision +${((Date.now() - DEBUT) / 1000).toFixed(1)} s] ${texte}\n`)
  : () => {};
if (produit && !args.includes("--verifier")) etape(`durée attendue : 1 à 10 s (jusqu'à 20 s de plus si le distant ne répond pas, 40 s si une autre session tient le verrou) ; la dernière étape affichée dit où l'outil attend`);
const avertissementRetard = (o) => (o && o.retard > 0 ? { avertissement: `l'arbre est en retard de ${o.retard} commit(s) sur ${o.ref} : le numéro tient compte du ledger de l'origine (D-${o.plus_grand} au plus haut), mais le seq de l'entrée vient de l'arbre local et peut se heurter à celui de l'origine à la fusion` } : {});

try {
  if (args.includes("--verifier")) {
    if (produit) {
      const l = numerosDuLedger(produit);
      const c = lireRegistreCommun(produit);
      const doublonsCommun = c.disponible ? doublonsDuRegistre(c) : [];
      sortie({ outil: "reserver-decision --verifier", cible: "produit", ledger: l.fichier, existe: l.existe, numeros: l.numeros.size, plus_grand: l.max,
        registre_commun: c.fichier, registre_commun_disponible: c.disponible,
        ...(c.disponible ? { registre_commun_entrees: c.entrees.length, doublons_registre_commun: doublonsCommun } : { registre_commun_indisponible: c.raison }),
        verdict: doublonsCommun.length ? "FAIL" : "PASS",
        message: doublonsCommun.length ? "des numéros sont pris pour des questions différentes au registre commun du poste : renuméroter la plus récente AVANT la réponse humaine, et le dire"
          : "chez un produit, l'unicité d'un numéro se lit au registre commun du poste (aucun numéro pris deux fois) et au ledger : un numéro nommé par plusieurs entrées question_humain d'un même ledger se vérifie à la main" }, doublonsCommun.length ? 1 : 0);
    }
    const reg = lireRegistrePilot(registrePilot);
    const doublons = doublonsDuRegistre(reg);
    sortie({ outil: "reserver-decision --verifier", cible: "pilot", registre: reg.fichier, existe: reg.existe, entrees: reg.entrees.length, plus_grand: reg.max,
      lignes_illisibles: reg.illisibles, doublons, verdict: doublons.length || reg.illisibles ? "FAIL" : "PASS",
      message: doublons.length ? "des numéros sont pris pour des questions différentes : renuméroter la plus récente AVANT la réponse humaine, et le dire" : "aucun numéro pris deux fois" }, doublons.length || reg.illisibles ? 1 : 0);
  }
  if (args.includes("--prochain")) {
    if (produit) {
      const p = prochainChezProduit({ produit, plancher, origine: numerosDeLOrigine(produit, { ...(sansFetch ? { fetch: false } : {}), etape }) });
      const origine = { ref: p.origine.ref, fetch: p.origine.fetch, retard: p.origine.retard, plus_grand: p.origine.max, ...(p.origine.raison ? { raison: p.origine.raison } : {}) };
      sortie({ outil: "reserver-decision --prochain", cible: "produit", prochain: "D-" + p.n, ledger: p.ledger.fichier, registre_commun: p.commun.fichier, origine, ...avertissementRetard(origine), ecrit: false }, 0);
    }
    const reg = lireRegistrePilot(registrePilot);
    sortie({ outil: "reserver-decision --prochain", cible: "pilot", prochain: "D-" + (Math.max(reg.max, plancher) + 1), registre: reg.fichier, existe: reg.existe, ecrit: false }, 0);
  }
  // R-68 (D-270 (a)) : la recommandation d'une décision réversible s'applique d'elle-même, son délai échu sans réponse.
  if (valeur("--appliquer")) {
    if (produit) sortie({ outil: "reserver-decision --appliquer", verdict: "ERREUR", message: `chez un produit, l'application s'écrit au ledger : python forge/ledger.py constat --objet ${APPLICATION_PAR_DELAI} --decision ${valeur("--appliquer")} --option <lettre déclarée> ; node <pilot>/scripts/revue-goulots.mjs . donne la commande exacte` }, 2);
    const a = appliquerAuPilot({ n: valeur("--appliquer"), fichier: registrePilot });
    if (!a.appliquee) sortie({ outil: "reserver-decision --appliquer", verdict: "FAIL", message: a.motif }, 1);
    sortie({ outil: "reserver-decision --appliquer", verdict: "PASS", applique: a.id, option: a.option, delai_min: a.delai_min, registre: a.registre,
      a_faire: `exécuter l'option (${a.option}) de ${a.id} dans le tour et la rendre au bloc 4 pour information ; si le porteur répond autrement, sa réponse prime : défaire par le retour arrière déclaré (« ${a.retour_arriere} »)` }, 0);
  }
  // TF-3207 (14/12/2026) : une décision réservée par erreur se retire, motif exigé (consigne du porteur du 06/12/2026 : « ferme les direct »).
  if (valeur("--retirer")) {
    if (produit) sortie({ outil: "reserver-decision --retirer", verdict: "ERREUR", message: "chez un produit, le retrait s'écrit au ledger : une entrée decision_retiree qui nomme la décision" }, 2);
    const r = retirerAuPilot({ n: valeur("--retirer"), motif: valeur("--motif"), fichier: registrePilot });
    if (!r.retiree) sortie({ outil: "reserver-decision --retirer", verdict: "FAIL", message: r.motif }, 1);
    sortie({ outil: "reserver-decision --retirer", verdict: "PASS", retiree: r.id, registre: r.registre, a_faire: "la dire en une ligne au bloc 4, jamais la reposer au bloc 3" }, 0);
  }
  let reversible = null;
  if (valeur("--reversible") !== null || args.includes("--reversible")) {
    const c = controlerReversible({ delai: valeur("--reversible"), recommandation: valeur("--recommandation"), retourArriere: valeur("--retour-arriere"), motifs: valeur("--motifs") });
    if (!c.ok) sortie({ outil: "reserver-decision", verdict: "ERREUR", message: `déclaration de réversibilité refusée, rien n'est inscrit : ${c.raison}` }, 2);
    reversible = c.reversible;
  }
  const question = valeur("--question");
  // TF-3208 (14/12/2026, retour de Produit-12) : le libellé réservé s'affiche TEL QUEL, et oracle-ecriture juge la synthèse qui l'affiche.
  // Une question qui échoue à une règle de phrase (EC-9 : « douze jours ») brûlait un numéro chez un produit, où --reformuler ne vaut pas.
  // Elle est donc jugée AVANT l'inscription, par les mêmes règles et la même donnée que l'oracle ; un échec refuse sans rien écrire.
  if (question) {
    const { refus } = await jugerLibelle(question);
    if (refus.length) sortie({ outil: "reserver-decision", verdict: "FAIL", message: `question refusée, rien n'est inscrit : le libellé réservé s'affiche tel quel et oracle-ecriture le refuserait — ${refus.join(" ; ")} — réécrire la question et relancer` }, 1);
  }
  if (valeur("--reformuler")) {
    if (produit) sortie({ outil: "reserver-decision", verdict: "ERREUR", message: "--reformuler ne vaut qu'au pilot : chez un produit le contrôle compare le sens au seul registre commun du poste (TF-1911), et un numéro qu'il juge pris pour une autre question se remplace par un numéro réservé (--question)" }, 2);
    if (!question) sortie({ outil: "reserver-decision", verdict: "ERREUR", message: "--reformuler D-N exige --question \"<la question réécrite ?>\"" }, 2);
    const r = reformulerAuPilot({ n: valeur("--reformuler"), question, fichier: registrePilot });
    sortie({ outil: "reserver-decision", verdict: "PASS", reformule: r.id, n: r.n, cible: "pilot", question: r.question, registre: r.registre, ecrit_par: r.ecrit_par,
      a_faire: `afficher « > **${r.id} — ${r.question}** » : la décision garde son numéro, son libellé réécrit est inscrit` }, 0);
  }
  if (!question) sortie({ outil: "reserver-decision", verdict: "ERREUR", message: "--question \"<la question posée ?>\" est exigée" }, 2);
  const r = produit
    ? reserverChezProduit({ produit, question, plancher, etape, reversible, ...(sansFetch ? { fetch: false } : {}) })
    : reserverAuPilot({ question, fichier: registrePilot, plancher, reversible });
  // TF-2704 : les décisions déjà tranchées du même objet se relisent avant d'écrire les options ; une option qu'une réponse a retirée ne se repropose pas sans motif écrit.
  etape("décisions voisines déjà tranchées (lecture du ledger)");
  const voisines = decisionsVoisinesTranchees({ question: r.question, produit, registre: registrePilot }).filter((v) => v.id !== r.id);
  sortie({ outil: "reserver-decision", verdict: "PASS", reserve: r.id, n: r.n, cible: produit ? "produit" : "pilot", question: r.question, registre: r.registre, ecrit_par: r.ecrit_par,
    ...(produit ? { registre_commun: r.registre_commun, origine: r.origine, ...avertissementRetard(r.origine), ...(r.registre_commun_indisponible ? { registre_commun_indisponible: r.registre_commun_indisponible } : {}) } : {}),
    ...(voisines.length ? { decisions_voisines_tranchees: voisines, a_relire: `relire ${voisines.map((v) => v.id).join(", ")} AVANT d'écrire les options : une option qu'une de ces réponses a retirée ne se repropose pas, sauf motif écrit (TF-2704 : D-227 reproposait une clé d'API que D-73 (a) avait retirée)` } : {}),
    ...(reversible ? { reversible, sans_reponse: `sans réponse ${reversible.delai_min} min après la pose, (${reversible.recommandation}) s'applique d'elle-même (R-68) : la ligne « Sans réponse » de la décision le dit` } : {}),
    a_faire: `afficher « > **${r.id} — ${r.question}** » tel quel (le libellé réservé est celui qu'on affiche)` }, 0);
} catch (e) {
  sortie({ outil: "reserver-decision", verdict: "FAIL", message: e.message }, 1);
}
