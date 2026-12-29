// ---- TF-2936 (01/12/2026) — UNE ACTION GARDE SON NUMÉRO ENTRE DEUX MESSAGES HUMAINS -------------------------------------------------------
//
// LE FAIT. Le 30/11/2026, la restitution de 19:52 portait A-1 (lire le rendu des instances de gabarit) et A-2 (corriger les 2 gabarits rouges). Le tour
// suivant, ouvert à 19:53 par la fin d'une tâche d'arrière-plan et non par le porteur, a fait A-1, puis a renuméroté : l'ancienne A-2, élargie au guide de
// référence, est devenue A-1. Entre deux messages du porteur, « A1 » a donc désigné deux actions, et la zone de saisie proposait encore « A1, A2 ». Le porteur,
// à 21:06, mot pour mot : « Pourquoi proposer A2 en plus de A1, alors qu'il n'y a pas de A2 ? Remonte Factory et fais A1. »
//
// LA RÈGLE (gabarit RESTITUTION.md 2.73.0, décision du porteur « A1 » du 01/12/2026). Entre deux messages humains, un sélecteur A-N désigne toujours la même
// action : une action faite sort du tableau sans que les suivantes changent de numéro, et une action neuve prend le numéro libre suivant. Le contrôle compare
// le bloc 8 du message jugé au dernier bloc 8 que la session a affiché depuis le dernier message humain RÉEL : une notification de tâche, un message d'une
// autre session ou un refus du hook ne rouvrent pas la numérotation, puisque le porteur n'a rien répondu entre-temps.
//
// MÊME ACTION. Deux lignes qui portent le même numéro désignent la même action quand leurs phrases d'action se ressemblent (`ressemblance` de
// lib-decisions, part des mots du libellé le plus court retrouvés dans l'autre) au seuil `SEUIL_MEME_ACTION`. Une action reformulée garde ses mots ; une
// action remplacée n'en garde presque aucun. Les identifiants de registre n'y entrent pas : une même action change d'identifiant quand son lot avance.
//
// MESURE D'ENTRÉE (01/12/2026, transcriptions des deux profils du poste, 523 puis 531 fichiers aux deux relevés) : 1 096 restitutions portent des actions sélectionnables ; 283 suivent
// une autre restitution sans message humain entre elles. Avec la première version, qui tenait aussi pour distinctes 2 lignes aux identifiants disjoints,
// 131 de ces 283 restitutions changeaient le sens d'au moins un numéro, dont 2 à tort : une même action dont l'identifiant avait changé (ressemblance 0,88
// et 0,67). Sans cette clause, il en reste 129. Ressemblance des 222 changements restants : 213 sous 0,30, dont 136 à 0 ; 9 entre 0,30 et 0,40, dont
// environ la moitié sont la même action qui avance d'une étape (« Vérifier le travail livré » devenu « Finir la vérification »). Le défaut n'est donc pas
// rare : presque une fois sur deux, une restitution qui suit une notification réattribue un numéro.
//
// AVERTISSANT à son entrée, comme RÉAFFICHAGE : le hook de fin de tour le dit sous la réponse, `--prejuger` le rend et `affichable` reste faux tant qu'il n'est
// ni corrigé ni motivé (`--motif SÉLECTEURS="<raison>"`). NON JUGÉ, dit plutôt que promis : une action renumérotée dont la phrase garde les mots d'une autre ;
// un bloc 8 écrit hors tableau et hors puce ; le numéro d'une action d'une autre session ; que le message humain qui sépare deux restitutions réponde aux actions.
import { ressemblance } from "./lib-decisions.mjs";
import { estMessageHumainReel } from "./lib-frictions.mjs";
import { titresDeBlocEnGras } from "./lib-titres-en-gras.mjs";

/** Seuil de ressemblance au-dessus duquel deux phrases d'action portant le même numéro sont la même action (mesure d'entrée en tête du banc). */
export const SEUIL_MEME_ACTION = 0.4;

const RE_SELECTEUR = /^(?:\*\*|`|\s)*(?:action\s*(?:n[°ºo]\s*)?|A\s*-?\s*)(\d{1,3})(?![\p{L}\p{N}])(?:\*\*|`)?/iu;
const COLONNE_ACTION = /^(?:action|ce que fait l'action|quoi)$/i;
const COLONNE_SELECTEUR = /^(?:s[ée]l\.?|s[ée]lecteur|n[°ºo]?|#)$/i;

const cellules = (ligne) => ligne.trim().replace(/^\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim());
const nettoyer = (s) => String(s || "").replace(/[*`_]/g, "").replace(/\s+/g, " ").trim();

/** Le bloc 8 d'une restitution : du titre « 8. Prochaines actions » (ou « Prochaines actions ») au titre suivant. Vide s'il n'y en a pas. */
export function blocHuit(texte) {
  // A-22 (29/12/2026, TF-3538) : un titre de bloc en gras (« **8. Prochaines actions** ») se lit comme en Markdown, avec la lecture d'`oracle-synthese` (`lib-titres-en-gras.mjs`).
  const lignes = titresDeBlocEnGras(texte).texte.split(/\r?\n/);
  const debut = lignes.findIndex((l) => /^#{1,4}\s*(?:8\s*[.)\-–—:·]\s*|prochaines\s+actions)/i.test(l));
  if (debut < 0) return "";
  let fin = lignes.length;
  for (let i = debut + 1; i < lignes.length; i++) if (/^#{1,4}\s+\S/.test(lignes[i])) { fin = i; break; }
  return lignes.slice(debut + 1, fin).join("\n");
}

/** Les actions sélectionnables du bloc 8 : [{ n, action }] ; `action` est la colonne « Action » d'un tableau, ou le texte d'une puce après son sélecteur. */
export function actionsDuBloc8(texte) {
  const b8 = blocHuit(texte);
  const actions = [];
  let entete = null;
  for (const ligne of b8.split("\n")) {
    if (/^\s*\|/.test(ligne)) {
      const c = cellules(ligne);
      if (c.every((x) => /^:?-{2,}:?$/.test(x) || !x)) continue;
      const iSel = c.findIndex((x) => RE_SELECTEUR.test(x) && nettoyer(x).length <= 12);
      if (iSel < 0) { if (!entete || c.some((x) => COLONNE_SELECTEUR.test(nettoyer(x)))) entete = c.map(nettoyer); continue; }
      const iAction = entete ? entete.findIndex((x) => COLONNE_ACTION.test(x)) : -1;
      const reste = c.filter((_, i) => i !== iSel);
      const action = iAction >= 0 && iAction !== iSel && c[iAction] ? c[iAction] : reste.reduce((a, b) => (b.length > a.length ? b : a), "");
      actions.push({ n: RE_SELECTEUR.exec(c[iSel])[1], action: nettoyer(action) });
    } else {
      const m = /^\s*[-*+]\s+(.*)$/.exec(ligne);
      if (!m || !RE_SELECTEUR.test(m[1])) continue;
      const corps = m[1].replace(RE_SELECTEUR, "").replace(/^\s*[—–:.-]+\s*/, "");
      actions.push({ n: RE_SELECTEUR.exec(m[1])[1], action: nettoyer(corps) });
    }
  }
  return actions;
}

/** Deux lignes du même numéro désignent-elles la même action ? Leurs phrases se ressemblent ; les identifiants n'y entrent pas (voir la mesure d'entrée). */
export function memeAction(a, b) {
  return ressemblance(a.action, b.action) >= SEUIL_MEME_ACTION;
}

const contenu = (e) => { const c = e?.message?.content; return typeof c === "string" ? [{ type: "text", text: c }] : Array.isArray(c) ? c : []; };
const texteDe = (e) => contenu(e).filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();

/**
 * Le dernier bloc 8 affiché depuis le dernier message humain réel, avant le message jugé : { actions, ts } ou null.
 * `dernierEstJuge` : au hook de fin de tour, le dernier texte de l'assistant est le message jugé ; au préjugement, le brouillon n'est pas encore au transcript.
 */
export function actionsAnterieuresDuTour(entrees, { dernierEstJuge = true } = {}) {
  const liste = (entrees || []).filter((e) => e && !e.isSidechain);
  let fin = liste.length;
  if (dernierEstJuge) for (let i = liste.length - 1; i >= 0; i--) if (liste[i].type === "assistant" && texteDe(liste[i])) { fin = i; break; }
  for (let i = fin - 1; i >= 0; i--) {
    const e = liste[i];
    if (estMessageHumainReel(e)) return null;
    if (e.type !== "assistant") continue;
    const actions = actionsDuBloc8(texteDe(e));
    if (actions.length) return { actions, ts: e.timestamp || null };
  }
  return null;
}

/** Le contrôle SÉLECTEURS : { applicable, verdict, ecarts, changes }. */
export function controlerSelecteurs({ anterieures = null, dernierTexte = "" }) {
  const actuelles = actionsDuBloc8(dernierTexte);
  if (!anterieures || !anterieures.actions?.length || !actuelles.length) return { applicable: false, verdict: "SANS_OBJET", ecarts: [], changes: [] };
  const avant = new Map(anterieures.actions.map((a) => [a.n, a]));
  const changes = actuelles.filter((a) => avant.has(a.n) && !memeAction(a, avant.get(a.n)))
    .map((a) => ({ n: a.n, avant: avant.get(a.n).action, apres: a.action }));
  if (!changes.length) return { applicable: true, verdict: "PASS", ecarts: [], changes };
  const court = (s) => (s.length > 90 ? s.slice(0, 87) + "…" : s);
  const heure = anterieures.ts ? ` (${new Date(anterieures.ts).toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" })})` : "";
  const libres = Math.max(...anterieures.actions.map((a) => Number(a.n)), ...actuelles.map((a) => Number(a.n)));
  const ecarts = changes.map((c) => `A-${c.n} désignait « ${court(c.avant)} » dans ta restitution précédente${heure}, sans message humain entre les deux ; `
    + `elle désigne ici « ${court(c.apres)} ». Rends-lui son numéro d'avant, ou donne à l'action neuve le numéro libre suivant (A-${libres + 1})`);
  return { applicable: true, verdict: "FAIL", ecarts, changes };
}

export const RAPPEL_SELECTEURS = "Entre deux messages humains, un sélecteur A-N désigne toujours la même action : une action faite sort du tableau sans que les suivantes "
  + "changent de numéro, et une action neuve prend le numéro libre suivant. Le porteur répond à ce qu'il a lu, et la réponse proposée dans la zone de saisie "
  + "peut dater d'une restitution antérieure (TF-2936, gabarit RESTITUTION.md 2.73.0).";
