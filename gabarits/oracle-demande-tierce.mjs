#!/usr/bin/env node
/**
 * oracle-demande-tierce.mjs — juge la FORME d'une demande remise à une équipe tierce
 * (TF-1517, TF-1544, TF-1603, TF-1604, TF-1513 ; lots Produit-03 RA-59, RA-65, RA-71, RA-72, RA-58).
 *
 * POURQUOI CE FICHIER EXISTE. Le 01/10/2026, une demande de droit remise à l'équipe identité a coûté
 * trois allers-retours au commanditaire, qui a fixé la forme lui-même : pourquoi, rien d'un autre
 * projet, aucun nom de personne, aucune ligne sans valeur, aucun droit d'administration. Aucune règle
 * de la consigne de restitution ne la fixait (S49 demande de dire comment faire un geste, S52 et S53
 * encadrent l'écran d'une plateforme tierce). Le produit a écrit un contrôle
 * (`scripts/controler-demande.mjs`) ; ce module en reprend la forme à 4 parties, généralisée, pour
 * que toute demande de tout projet soit jugée par le même code.
 *
 * RÈGLES.
 *   T1 · les 4 parties sont présentes, chacune seule sur sa ligne, dans l'ordre (gabarit
 *        `gabarits\DEMANDE-TIERCE.md`).
 *   T2 · le statut dit la situation d'aujourd'hui et l'effet de l'action (heuristique lexicale).
 *   T3 · le statut tient en 3 phrases et 80 mots au plus (TF-1604).
 *   T4 · la vérification finale porte une adresse complète et un résultat observable.
 *   T5 · aucun motif exclu (liste EXCLUS), dont le renvoi à un message précédent (TF-1603) et le
 *        compte personnel imposé (TF-1513). Les noms de personnes se passent par `noms`.
 *   T6 · chaque question posée porte ses quatre rubriques : constat sourcé, réponse attendue,
 *        proposition avec repli, mise en œuvre (TF-3247, RT-68 de Produit-84 du 15/12/2026).
 *
 * LES QUESTIONS (TF-3247). Le 15/12/2026, une page de 12 questions à une équipe plateforme en portait
 * 6 sans objet (un standard y répondait, une seule voie existait, une version se proposait d'office),
 * et des propositions qu'une autre session ne pouvait pas exécuter. Le gabarit fixe un filtre de bon
 * sens en 4 tests avant d'écrire une question, et quatre rubriques par question. Le contrôle ne lit que
 * les rubriques : une question est un bloc qui s'ouvre sur une ligne « Question n » ou « Qn » (titre h1 à
 * h6, puce, numéro ou gras admis) et court jusqu'à la question, la partie ou la section « Faits et
 * préparations du projet » suivante ; une rubrique est une ligne qui s'ouvre sur son libellé, suivi de
 * deux-points ou d'un tiret, et son texte court jusqu'à la rubrique suivante ; une rubrique vaut si elle
 * compte trois mots au moins ; la proposition vaut si elle dit son « repli » (le mot dans son texte, ou une
 * ligne qui s'ouvre sur « Repli » dans la question : cette ligne n'ouvre pas de rubrique). Les libellés
 * « Constat » seul et « Proposition A » (une lettre ou un chiffre) sont admis, comme les titres h1 à h6 que
 * porte une page HTML pour chaque rubrique. La section « Faits et préparations du projet » (les faits et préparations
 * écartés par le filtre, dits pour information) n'est pas une cinquième partie : elle borne la partie
 * qui la précède, et T5 la juge comme le reste.
 *
 * CE QUE CE CONTRÔLE NE JUGE PAS (NON_JUGE) : la justesse du statut (un statut conforme peut être
 * faux), la cause donnée à un geste qui échappe à la chaîne, la pertinence de la demande, un nom de
 * personne absent de la liste `noms`. L'heuristique de T2 est lexicale : elle accepte un statut qui
 * emploie un des mots attendus sans garantir qu'il dise la bonne chose. Le bon sens du filtre lui-même
 * (qu'une question aurait dû être un fait) ne se lit pas dans le texte : T6 ne juge que les rubriques.
 *
 * UNE DEMANDE ÉCRITE EN PAGE HTML (TF-3225, RT-65 de Produit-84 du 15/12/2026). Le 15/12/2026, une page
 * dont les `<h2>` portaient les quatre titres du gabarit a rendu T1 FAIL « parties absentes », alors que
 * son texte extrait par script rendait PASS : le juge ne lisait que les titres seuls sur une ligne du
 * Markdown. Une page HTML (racine `<html>` ou `<!doctype html>`, extension .html ou .htm, ou à défaut
 * des `<h1>` à `<h3>` sans bloc ```text) est maintenant convertie en lignes de texte, sans dépendance :
 * les titres `h1` à `h3` deviennent des lignes « ## titre » (seules elles tiennent lieu de titre de
 * partie : un lien de sommaire ou un paragraphe qui reprend un titre n'en est pas un), chaque élément de
 * bloc ouvre une ligne, les entités courantes sont décodées. Sont écartés `head`, `script`, `style`,
 * `template`, `noscript`, `svg`, `nav` et `footer`. Les règles T1 à T5 jugent ensuite ce texte comme celui
 * d'un fichier Markdown ; le contrat JSON de sortie ne change pas. Ce que le HTML ne permet pas de
 * juger est dit dans NON_JUGE_HTML, repris au `non_juge` d'une page.
 *
 * Usage : node oracle-demande-tierce.mjs <fichier> [--noms Prénom,Nom,...] [--noms-fichier <liste>] [--json] [--html | --texte]
 *         --html / --texte : force la lecture en page HTML ou en texte ; sans l'un ni l'autre, le format se reconnaît.
 *         --noms-fichier : un tableau JSON de noms (ou un objet portant `noms`), ou un texte à un nom par ligne
 *         (virgules et points-virgules admis) ; la variable FORGE_NOMS_PERSONNES (noms séparés par des virgules)
 *         s'ajoute aux deux. Les trois sources se cumulent.
 *         --json : le contrat JSON commun des oracles (oracle, domaine, artefact, verdict, findings, non_juge).
 *         Juge le premier bloc ```text du fichier, ou le fichier entier s'il n'en a pas.
 * Exit  : 0 = forme tenue · 1 = au moins un écart · 2 = fichier absent ou illisible.
 */
import { readFileSync, existsSync } from "node:fs";

export const ORACLE = "oracle-demande-tierce";
export const DOMAINE = "Forme d'une demande remise à une équipe tierce";

export const VERSION = "1.2.0";

export const PARTIES = ["Prochaines étapes", "Statut et impacts des actions", "Étapes suivantes", "Vérification finale"];
export const BORNE_PHRASES = 3;
export const BORNE_MOTS = 80;

//: TF-3247 : les quatre rubriques d'une question. `re` se joue sur la ligne nettoyée (sans accent, sans gras, sans puce), en minuscules.
export const RUBRIQUES = [
  { cle: "constat", libelle: "Constat sourcé", re: /^constat source(?:e|es|s)?\b|^constat\s*(?:[:\-–—]|$)/ },
  { cle: "reponse", libelle: "Réponse attendue", re: /^reponse attendue\b/ },
  { cle: "proposition", libelle: "Proposition avec repli", re: /^proposition(?:\s+avec\s+repli)?(?:\s+[a-z0-9])?\s*(?:[:\-–—]|$)/ },
  { cle: "mise", libelle: "Mise en œuvre", re: /^mise en (?:oeuvre|ouvre)\b/ },
];
export const BORNE_MOTS_RUBRIQUE = 3;
const RE_REPLI = /^repli\b/;
//: « Question 2 », « Question n° 2 » ou « Q2 » (numéro collé au titre admis : « Q2Registre » quand une page HTML met le numéro dans un <span>).
const RE_QUESTION = /^(?:question\s*(?:n°\s*|no\s*)?\d+\b|q\d+)/;
const RE_FAITS = /^faits et preparations\b/;

export const NON_JUGE = [
  "la justesse du statut : un statut conforme peut être faux (RA-72 portait une conséquence fausse)",
  "la cause donnée à un geste qui échappe à la chaîne, et sa source (TF-1513, partie 2)",
  "la pertinence de la demande et l'ordre de ses gestes",
  "un nom de personne absent de la liste passée par `noms`",
  "le bon sens des questions (TF-3247) : qu'une question passe le filtre en 4 tests de gabarits\\DEMANDE-TIERCE.md (un standard ou une règle y répond, une seule voie existe, une valeur par défaut sûre existe, l'objet existe peut-être chez le tiers ou la décision lui revient) ne se lit pas dans le texte ; T6 ne juge que la présence des rubriques, et la section « Faits et préparations du projet » n'est pas exigée",
  "les questions que T6 ne voit pas : un bloc de rubriques dont le titre ne s'ouvre pas sur « Question n » ou « Qn » n'est pas une question pour le contrôle, et une demande qui n'en compte aucune rend T6 « sans objet » (constaté le 15/12/2026 sur une page dont les blocs n'avaient pas de titre numéroté)",
  "ce que T6 ne lit pas dans une rubrique : la vérité et la source du constat sourcé, la forme et les éléments de la réponse attendue, la valeur et le repli de la proposition, la mise en œuvre exécutable par une autre session, l'ordre des rubriques",
];

//: Ajouté au `non_juge` quand la demande est une page HTML (TF-3225).
export const NON_JUGE_HTML = [
  "page HTML : le rendu n'est pas jugé, le texte est extrait du code ; un passage masqué par la feuille de style ou l'attribut `hidden` compte comme visible",
  "page HTML : seules les balises h1 à h3 tiennent lieu de titre de partie ; head, script, style, template, noscript, svg, nav et footer sont écartés, et le texte d'un autre bandeau (aside, en-tête) à la suite de la dernière partie est lu comme le sien",
  "page HTML : l'adresse d'un lien (attribut href) n'est pas lue, T4 ne compte que l'adresse écrite dans le texte ; une entité hors de la table courante (lettres accentuées, guillemets, tirets, espace insécable) reste telle quelle",
  "page HTML : une question et ses rubriques se lisent comme des lignes de texte (titre, dt et dd, paragraphe, puce) ; un libellé de rubrique coupé en deux éléments de bloc, ou porté par une image ou un lien seul, n'est pas reconnu",
];

//: Les motifs exclus. `zone` dit où le motif est cherché : le texte entier, ou le texte hors vérification finale
//: (une commande citée en vérification est un constat, pas un geste imposé).
export const EXCLUS = [
  { cle: "renvoi-personne", libelle: "renvoi vers une personne",
    re: /\b[Dd]emande(?:r|z|s)? à (?!l['’]|la |le |les |votre |vos )[A-ZÉ]|si tu ne sais pas|si tu n['’]as pas les droits|\b[Cc]ontacte(?:r|z|s)? (?!l['’]|la |le |les )[A-ZÉ]/ },
  { cle: "droits-admin", libelle: "droits d'administration ou temporaires",
    re: /droits? d['’]administrat|rôle d['’]administrat|\btemporaire(ment)?\b|élévation de privilèges|\bPIM\b|Global Administrator/i },
  { cle: "autre-projet", libelle: "situation d'un autre projet",
    re: /autre (projet|produit)|produit voisin|application voisine|comme (au|chez|pour) (le )?(compte|produit|projet)/i },
  { cle: "ligne-sans-valeur", libelle: "ligne sans valeur",
    re: /rien d['’ ]autre|merci d['’]avance|n['’]hésitez pas|cordialement|^\s*merci\s*!?\s*$/im, brut: true },
  { cle: "compte-impose", libelle: "compte imposé ou commande à jouer avec un compte personnel", horsVerification: true,
    re: /avec votre compte|votre compte (administrateur|personnel)|compte personnel|connectez-vous|\baz (ad|rest|login|role)\b|\baws sso\b|\bgcloud auth\b|\bConnect-\w+/i },
  { cle: "tournure-ce-que", libelle: "tournure « Ce que… »", re: /\bce qu(?:e|['’])/i },
  { cle: "liste-du-non-fait", libelle: "liste de ce qui ne sera pas fait",
    re: /\bni\b[^.]{0,80}\bni\b|rien de plus|\bsans (secret|certificat|consentement|approbation)\b|\baucun(e)? (secret|certificat|consentement|approbation|commande)\b/i },
  { cle: "commanditaire", libelle: "« commanditaire » comme sujet (écrire l'étape à l'infinitif)", re: /commanditaire/i },
  { cle: "adresse-abregee", libelle: "adresse abrégée (écrire l'adresse complète)", re: /(?<![\w./-])-(prd|hpr|dev)\b/i },
  { cle: "etage", libelle: "« étage » (écrire « étape »)", re: /(?<![\p{L}])étages?(?![\p{L}])/iu },
  { cle: "renvoi-message", libelle: "renvoi à un message précédent (redonner les gestes exacts)",
    re: /\b(?:relance|demande|message)\s+(?:de|du)\s+\d{1,2}h\d{2}\b|\b(?:demandée?s?|envoyée?s?|publiée?s?|prévue?s?)\s+(?:à|le)\s+\d{1,2}h\d{2}\b|\bcomme (?:demandé|indiqué|prévu|convenu)(?![\p{L}\p{N}])|\b(?:message|mail|courriel) précédent\b/iu },
];

const norm = (t) => t.replace(/\s+/g, " ");

/** Phrases et mots d'un statut : un retour à la ligne ne coupe pas une phrase. */
export function mesurerStatut(texte) {
  const t = norm(texte).trim();
  const phrases = t ? t.split(/(?<=[.!?…])\s+/).filter((s) => s.trim()).length : 0;
  const mots = t ? t.split(/\s+/).length : 0;
  return { phrases, mots };
}

// ---- LA DEMANDE EN PAGE HTML (TF-3225) -----------------------------------------------------------

//: Entités courantes ; une autre reste telle quelle (dit au NON_JUGE_HTML).
const ENTITES = {
  amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", laquo: "«", raquo: "»",
  hellip: "…", mdash: "—", ndash: "–", eacute: "é", Eacute: "É", egrave: "è", Egrave: "È", ecirc: "ê", Ecirc: "Ê",
  euml: "ë", agrave: "à", Agrave: "À", acirc: "â", ccedil: "ç", Ccedil: "Ç", ocirc: "ô", ucirc: "û", ugrave: "ù",
  icirc: "î", iuml: "ï",
};
const decoderEntites = (t) => t.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z][a-z0-9]*));/gi, (tout, dec, hex, nom) => {
  if (dec || hex) { const n = dec ? Number(dec) : parseInt(hex, 16); try { return String.fromCodePoint(n); } catch { return tout; } }
  return Object.prototype.hasOwnProperty.call(ENTITES, nom) ? ENTITES[nom] : tout;
});

/** Vrai pour une page HTML : racine `<html>` ou `<!doctype html>`, ou `<h1>` à `<h3>` sans bloc ```text. */
export function estHtml(source) {
  const t = String(source).replace(/^\uFEFF/, "").replace(/^\s*(?:<!--[\s\S]*?-->\s*)*/, "");
  if (/^<!doctype\s+html|^<html[\s>]/i.test(t)) return true;
  return !/```text\n/.test(t) && /<h[1-3][\s>][\s\S]*?<\/h[1-3]>/i.test(t);
}

/**
 * Le texte d'une page HTML, une ligne par élément de bloc ; les titres h1 à h3 sont écrits « ## titre »
 * et sont les seuls que `decouper` reconnaît comme titres de partie en HTML. Un numéro en tête de titre
 * (« 1 », « 2. ») est retiré, comme celui d'un titre Markdown.
 */
export function htmlEnTexte(source) {
  let h = String(source).replace(/\r\n/g, "\n").replace(/^\uFEFF/, "");
  h = h.replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|head|template|noscript|svg|nav|footer)\b[\s\S]*?<\/\1\s*>/gi, "\n")
    .replace(/<title\b[\s\S]*?<\/title\s*>/gi, "\n");
  const enLigne = (t) => decoderEntites(t.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
  h = h.replace(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1\s*>/gi, (_, __, interieur) => `\n## ${enLigne(interieur).replace(/^\d+[.)]?\s*/, "")}\n`)
    .replace(/<\/?(?:td|th)\b[^>]*>/gi, " ")
    .replace(/<\/?(?:p|div|section|article|main|aside|header|ul|ol|li|tr|table|thead|tbody|br|hr|pre|blockquote|dl|dt|dd|figure|figcaption|details|summary|form|fieldset|caption|h[1-6])\b[^>]*>/gi, "\n");
  return h.split("\n").map((l) => (l.startsWith("## ") ? l : enLigne(l))).filter((l) => l !== "").join("\n");
}

const sansAccents = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/œ/g, "oe").replace(/Œ/g, "OE");
//: Une ligne sans « ## », puce, numéro ni gras : la forme sur laquelle se lisent un titre de question et un libellé de rubrique (TF-3247).
const nettoyer = (l) => l.trim().replace(/^#+\s*/, "").replace(/^(?:[-*•]\s+|\d+[.)]\s+)/, "").replace(/\*\*|__/g, "").trim();

/** La partie `i` : lignes entre son titre et le titre suivant. Un titre peut porter un « ## », du gras, un numéro. */
function decouper(bloc, marques = false) {
  const lignes = bloc.split("\n");
  const titre = (l) => l.trim().replace(/^#+\s*/, "").replace(/^\d+[.)]\s*/, "").replace(/\*\*/g, "").replace(/\s*:\s*$/, "").trim();
  //: En HTML (`marques`), une ligne ne vaut titre que si elle vient d'un h1 à h3 (« ## ») : un lien de sommaire ou un paragraphe qui reprend le titre n'en est pas un.
  const estTitre = (l, p) => (!marques || l.startsWith("## ")) && titre(l).toLowerCase() === p.toLowerCase();
  const positions = PARTIES.map((p) => lignes.findIndex((l) => estTitre(l, p)));
  //: TF-3247 : « Faits et préparations du projet » n'est pas une partie exigée ; c'est une frontière, qui clôt la partie qui la précède.
  const faits = lignes.map((l, i) => ((!marques || l.startsWith("## ")) && titre(l).length <= 90 && RE_FAITS.test(sansAccents(titre(l)).toLowerCase()) ? i : -1)).filter((i) => i >= 0);
  const partie = (i) => {
    if (positions[i] < 0) return "";
    const fin = Math.min(positions.slice(i + 1).find((x) => x > positions[i]) ?? lignes.length, faits.find((x) => x > positions[i]) ?? lignes.length);
    return lignes.slice(positions[i] + 1, fin).join("\n");
  };
  return { lignes, positions, faits, partie };
}

/**
 * Les questions d'une demande et leurs rubriques (TF-3247). Un bloc s'ouvre sur une ligne « Question n » ou « Qn » et
 * court jusqu'à la question, la partie ou la section « Faits et préparations » suivante. Rend, par question,
 * son titre et les libellés des rubriques absentes ou trop courtes.
 */
export function jugerQuestions(lignes, coupures = []) {
  const ouvertures = lignes.map((l, i) => (RE_QUESTION.test(sansAccents(nettoyer(l)).toLowerCase()) ? i : -1)).filter((i) => i >= 0);
  const bornes = [...new Set([...ouvertures, ...coupures.filter((x) => x >= 0)])].sort((a, b) => a - b);
  const mots = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);
  return ouvertures.map((debut) => {
    const fin = bornes.find((x) => x > debut) ?? lignes.length;
    const titre = nettoyer(lignes[debut]);
    const rub = {};
    let courante = null;
    let repliDit = false; //: une ligne qui s'ouvre sur « Repli » (une virgule ou deux-points après) dit le repli, où qu'elle soit dans la question ; elle n'ouvre pas de rubrique
    for (const l of lignes.slice(debut + 1, fin)) {
      const propre = nettoyer(l);
      const c = sansAccents(propre).toLowerCase();
      if (RE_REPLI.test(c)) repliDit = true;
      const trouvee = RUBRIQUES.map((r) => ({ cle: r.cle, m: c.match(r.re) })).find((x) => x.m);
      if (trouvee) {
        const n = trouvee.m[0].replace(/[:\-–—]\s*$/, "").trim().split(/\s+/).length;
        courante = trouvee.cle;
        const reste = propre.split(/\s+/).slice(n).join(" ").replace(/^[:\-–—]\s*/, "");
        rub[courante] = `${rub[courante] ? `${rub[courante]} ` : ""}${reste}`;
      } else if (courante) rub[courante] = `${rub[courante]} ${propre}`;
    }
    const manques = [];
    for (const r of RUBRIQUES) {
      if (mots(rub[r.cle] ?? "") < BORNE_MOTS_RUBRIQUE) manques.push(r.libelle);
      else if (r.cle === "proposition" && !(/\brepli\b/i.test(rub.proposition) || repliDit)) manques.push("le repli de la proposition (mot « repli » ou ligne « Repli : »)");
    }
    return { titre: titre.length > 80 ? `${titre.slice(0, 80)}…` : titre, manques };
  });
}

export function verifier(source, { noms = [], html = undefined } = {}) {
  const texte = String(source).replace(/\r\n/g, "\n");
  const enHtml = html === undefined ? estHtml(texte) : Boolean(html);
  const bloc = enHtml ? htmlEnTexte(texte) : (texte.match(/```text\n([\s\S]*?)```/) || [null, texte])[1];
  const constats = [];
  const ko = (regle, message, remede) => constats.push({ regle, statut: "FAIL", message, remede });
  const ok = (regle, message) => constats.push({ regle, statut: "PASS", message });

  const { lignes, positions, faits, partie } = decouper(bloc, enHtml);

  // ---- T1 : les 4 parties, dans l'ordre -------------------------------------------------
  const absentes = PARTIES.filter((_, i) => positions[i] < 0);
  if (absentes.length) {
    ko("T1", `partie(s) absente(s) : ${absentes.map((p) => `« ${p} »`).join(" · ")}`,
      "ajouter les parties du gabarit gabarits\\DEMANDE-TIERCE.md, chacune seule sur sa ligne");
  } else if (!positions.every((x, i) => i === 0 || x > positions[i - 1])) {
    ko("T1", "les 4 parties ne sont pas dans l'ordre : Prochaines étapes, Statut et impacts des actions, Étapes suivantes, Vérification finale",
      "remettre les parties dans l'ordre du gabarit");
  } else ok("T1", `les 4 parties sont présentes et dans l'ordre${enHtml ? " (page HTML : titres h1 à h3)" : ""}`);

  // ---- T2 / T3 : le statut ------------------------------------------------------------------
  // Sans les 4 parties dans l'ordre, les bornes d'une partie ne sont pas fiables : T2 à T4 ne sont pas jugées.
  const structureTenue = constats.every((c) => c.statut === "PASS");
  const statut = norm(partie(1));
  if (!structureTenue) {
    for (const r of ["T2", "T3", "T4"]) constats.push({ regle: r, statut: "SANS_OBJET", message: "structure en défaut (T1) : les bornes des parties ne sont pas fiables" });
  } else if (positions[1] >= 0) {
    const situation = /aujourd['’]hui|actuellement|\bencore\b|\bdepuis\b|pour l['’]instant|AADSTS\d+|erreur \w+/i.test(statut);
    const effet = /\b(crée|créera|branche|brancheront|affiche|affichera|ouvre|ouvrira|permet|permettra|débloque|débloquera|rétablit|rétablira|publie|publiera|enregistre|enregistrera)\b/i.test(statut);
    if (!situation) ko("T2", "le statut ne dit pas la situation d'aujourd'hui (mot attendu : aujourd'hui, actuellement, encore, depuis, pour l'instant)", "ouvrir le statut par l'état présent et sa cause");
    else if (!effet) ko("T2", "le statut ne dit pas l'effet de l'action (verbe attendu : crée, affiche, ouvre, permet, débloque, rétablit…)", "terminer le statut par ce que les gestes changent");
    else ok("T2", "le statut dit la situation d'aujourd'hui et l'effet de l'action");
    const m = mesurerStatut(statut);
    if (m.phrases > BORNE_PHRASES || m.mots > BORNE_MOTS) {
      ko("T3", `le statut est trop long : ${m.phrases} phrase(s) et ${m.mots} mot(s), au plus ${BORNE_PHRASES} et ${BORNE_MOTS}`,
        "ne garder que la situation et sa cause, puis l'effet des gestes ; le récit de l'équipe produit sort du statut");
    } else ok("T3", `le statut tient en ${m.phrases} phrase(s) et ${m.mots} mot(s) (au plus ${BORNE_PHRASES} et ${BORNE_MOTS})`);
  }

  // ---- T4 : la vérification finale --------------------------------------------------------
  if (structureTenue && positions[3] >= 0) {
    const v = norm(partie(3));
    const adresse = /https?:\/\/\S+/.test(v);
    const resultat = /\b(s['’]affiche|affiche|apparaît|rend|répond|retourne|liste|ouvre|montre)\b/i.test(v);
    if (!adresse) ko("T4", "la vérification finale ne porte aucune adresse complète (https://…)", "écrire l'adresse entière à ouvrir");
    else if (!resultat) ko("T4", "la vérification finale ne dit pas le résultat observable attendu (s'affiche, répond, liste…)", "dire ce que le lecteur doit constater à cette adresse");
    else ok("T4", "la vérification finale porte une adresse complète et un résultat observable");
  }

  // ---- T5 : les motifs exclus -----------------------------------------------------------------
  const horsVerification = norm(positions[3] >= 0 ? lignes.slice(0, positions[3]).join("\n") : bloc);
  const entier = norm(bloc);
  const trouves = [];
  for (const e of EXCLUS) {
    const cible = e.brut ? bloc : e.horsVerification ? horsVerification : entier;
    const m = cible.match(e.re);
    if (m) trouves.push({ cle: e.cle, libelle: e.libelle, extrait: m[0].trim() });
  }
  for (const nom of noms) {
    const echappe = nom.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(?<![\\p{L}])${echappe}(?![\\p{L}])`, "iu").test(entier)) trouves.push({ cle: "nom-personne", libelle: "nom de personne", extrait: nom });
  }
  if (trouves.length) {
    for (const t of trouves) ko("T5", `motif exclu « ${t.libelle} » : « ${t.extrait} »`, "retirer ou réécrire ce passage (gabarits\\DEMANDE-TIERCE.md, « Exclu de toute demande »)");
  } else ok("T5", `aucun des ${EXCLUS.length} motifs exclus${noms.length ? `, aucun des ${noms.length} noms déclarés` : " (noms de personnes non jugés : aucune liste fournie)"}`);

  // ---- T6 : chaque question porte ses quatre rubriques (TF-3247) ----------------------------------
  const questions = jugerQuestions(lignes, [...positions, ...faits]);
  if (!questions.length) {
    constats.push({ regle: "T6", statut: "SANS_OBJET", message: "aucune question posée : les rubriques d'une question ne sont pas jugées" });
  } else {
    const incompletes = questions.filter((q) => q.manques.length);
    for (const q of incompletes) {
      ko("T6", `question « ${q.titre} » : rubrique(s) absente(s) ou trop courte(s) : ${q.manques.map((m) => `« ${m} »`).join(" · ")}`,
        `ajouter la rubrique, une ligne qui s'ouvre sur son nom suivi de deux-points, d'au moins ${BORNE_MOTS_RUBRIQUE} mots (${RUBRIQUES.map((r) => `« ${r.libelle} : »`).join(", ")}) ; gabarits\\DEMANDE-TIERCE.md, « Une question porte quatre rubriques »`);
    }
    if (!incompletes.length) ok("T6", `${questions.length} question(s), chacune avec ses quatre rubriques (${RUBRIQUES.map((r) => r.libelle.toLowerCase()).join(", ")})`);
  }

  return { version: VERSION, constats, verdict: constats.some((c) => c.statut === "FAIL") ? "FAIL" : "PASS", non_juge: enHtml ? [...NON_JUGE, ...NON_JUGE_HTML] : NON_JUGE };
}

// ---- LES NOMS DE PERSONNES ET LE CONTRAT COMMUN (TF-1520, décision du 02/10/2026 : combler les deux écarts du contrôle repris du produit) ----

/**
 * Les noms de personnes à refuser dans une demande, de trois sources cumulées : la ligne de commande,
 * un fichier de liste, la variable FORGE_NOMS_PERSONNES. Le contrôle du produit ne connaissait que la
 * première : sans liste passée à la main, T5 ne jugeait aucun nom, et personne ne tenait la liste.
 * Une liste illisible LÈVE : un nom qu'on croit refusé et qui ne l'est pas est pire qu'une liste absente.
 */
export function lireNoms({ noms = [], fichier = null, env = process.env } = {}) {
  const decoupe = (t) => String(t).split(/[\n,;]/).map((n) => n.trim()).filter(Boolean);
  let deFichier = [];
  if (fichier) {
    if (!existsSync(fichier)) throw new Error(`liste de noms introuvable : ${fichier}`);
    const brut = readFileSync(fichier, "utf8").replace(/^\uFEFF/, "");
    if (/^\s*[\[{]/.test(brut)) {
      const j = JSON.parse(brut);
      const liste = Array.isArray(j) ? j : j && Array.isArray(j.noms) ? j.noms : null;
      if (!liste) throw new Error(`liste de noms illisible : ${fichier} (attendu : un tableau, ou un objet portant « noms »)`);
      deFichier = liste.map(String).map((n) => n.trim()).filter(Boolean);
    } else deFichier = decoupe(brut);
  }
  const deEnv = env && env.FORGE_NOMS_PERSONNES ? decoupe(env.FORGE_NOMS_PERSONNES) : [];
  return [...new Set([...noms, ...deFichier, ...deEnv])];
}

/** Le verdict de `verifier` au contrat JSON commun des oracles (verdict, findings localisants, non_juge). */
export function enContrat(fichier, r, nbNoms = 0) {
  const findings = r.constats.map((c) => ({
    sev: c.statut === "FAIL" ? "bloquant" : "info",
    regle: c.regle,
    msg: c.statut === "SANS_OBJET" ? `non jugé — ${c.message}` : c.remede ? `${c.message} — remède : ${c.remede}` : c.message,
    where: fichier,
  }));
  const nonJuge = nbNoms
    ? r.non_juge
    : [...r.non_juge, "les noms de personnes : aucune liste fournie (--noms, --noms-fichier ou FORGE_NOMS_PERSONNES), T5 n'en refuse aucun"];
  return { oracle: ORACLE, domaine: DOMAINE, artefact: fichier, verdict: r.verdict, findings, non_juge: nonJuge };
}

// ---- CLI --------------------------------------------------------------------------------
const lanceEnDirect = process.argv[1] && process.argv[1].replaceAll("\\", "/").endsWith("oracle-demande-tierce.mjs");
if (lanceEnDirect) {
  const args = process.argv.slice(2);
  const valeurDe = (opt) => { const i = args.indexOf(opt); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : null; };
  const fichier = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--noms" && args[i - 1] !== "--noms-fichier");
  const usage = "usage : node oracle-demande-tierce.mjs <fichier> [--noms Prénom,Nom,...] [--noms-fichier <liste>] [--json] [--html | --texte]";
  if (!fichier || !existsSync(fichier)) {
    console.error(usage);
    process.exit(2);
  }
  let noms;
  try {
    noms = lireNoms({ noms: (valeurDe("--noms") || "").split(",").map((n) => n.trim()).filter(Boolean), fichier: valeurDe("--noms-fichier") });
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
  //: --html ou --texte force le format ; sinon une extension .html ou .htm vaut page HTML, et à défaut le contenu décide.
  const html = args.includes("--html") ? true : args.includes("--texte") ? false : /\.html?$/i.test(fichier) ? true : undefined;
  const r = verifier(readFileSync(fichier, "utf8"), { noms, html });
  if (args.includes("--json")) console.log(JSON.stringify(enContrat(fichier, r, noms.length), null, 1));
  else {
    console.log(`oracle-demande-tierce ${VERSION} — ${fichier}`);
    for (const c of r.constats) {
      console.log(`  [${c.statut}] ${c.regle} — ${c.message}`);
      if (c.statut === "FAIL" && c.remede) console.log(`      → ${c.remede}`);
    }
    console.log(`verdict : ${r.verdict}`);
  }
  process.exit(r.verdict === "FAIL" ? 1 : 0);
}
