// lib-titres-en-gras.mjs — LA LECTURE DES TITRES DE BLOC, EN MARKDOWN OU EN GRAS, PARTAGÉE (A-22, 29/12/2026, TF-3538).
//
// `oracle-synthese.mjs` (le juge de forme) et `hook-restitution.mjs` (le contrôle de fin de tour) lisent les blocs d'une restitution. Le juge convertissait seul un titre
// de bloc en gras (D-325 (b), TF-3421) ; le hook, qui lit les blocs par ses propres lectures (`bloc0De`, `bloc3De`, `bloc8De`, `portesLesBlocsDuGabarit`) et celles des
// sélecteurs (`lib-selecteurs-actions.mjs`), ne convertissait rien : 3 contrôles se taisaient sur une restitution aux titres en gras (la ligne « Livré », l'affichage, les sélecteurs).
// Une seule règle, donc : elle vit ici, et les 3 fichiers qui lisent un bloc l'importent (`oracle-synthese.mjs`, `hook-restitution.mjs`, `lib-selecteurs-actions.mjs`). Le code ci-dessous est celui que `oracle-synthese.mjs` portait jusqu'au 28/12/2026, déplacé à l'octet près ;
// seul le dernier paragraphe de « NON JUGÉ » a changé de mot, parce que le hook convertit désormais.
// Module sans effet de bord ni import : il se charge sans alourdir le démarrage du hook.

// Un bloc = son titre reconnu par un motif. Le libellé exact est libre : c'est la PRÉSENCE du
// bloc qui est opposable, pas sa formulation — imposer un mot à mot rendrait la consigne
// inapplicable aux sorties courtes.
// LE NUMÉRO SE SÉPARE COMME L'AUTEUR VEUT (TF-0566, 24/08). Le motif exigeait « N. » — un point,
// rien d'autre. Un titre « ## 1 - En-tête d'identification » plaçait donc « 1 - » entre le dièse et
// le mot-clé, et AUCUNE branche ne l'absorbait : les HUIT blocs étaient déclarés absents.
//
// MESURE PAR A/B DU 24/08, et c'est elle qui rend le défaut indiscutable : deux fichiers identiques
// au séparateur près, l'un titré « ## N. », l'autre « ## N - ». Le premier rend S1 PASS, le second
// S1 FAIL sur les huit blocs. Le coût n'est pas le refus, c'est le MESSAGE : « bloc(s) absent(s) »
// envoie l'auteur chercher du contenu manquant alors qu'il manque un point — un auteur a réécrit
// huit blocs pour changer une ponctuation. Aggravant : le tiret cadratin est la ponctuation que le
// GABARIT emploie lui-même dans ses titres.
//
// `NUM` absorbe donc toutes les formes qu'un humain écrit : « 1. », « 1 - », « 1 — », « 1) », « 1 : »,
// « 1 · », ou rien. Juger la ponctuation d'un titre n'a jamais été le sujet de S1.
const NUM = String.raw`(?:\d{1,2}\s*(?:[.)\-–—:·]\s*)?)?`;
const BLOCS = [
  [new RegExp(`(^|\n)#{1,4}\\s*${NUM}(en-t[êe]te|identification|contexte du traitement)`, "i"), "1. En-tête d'identification"],
  [new RegExp(`(^|\n)#{1,4}\\s*${NUM}verdict`, "i"), "2. Verdict en une ligne"],
  [new RegExp(`(^|\n)#{1,4}\\s*${NUM}d[ée]cisions?`, "i"), "3. Décisions attendues"],
  [new RegExp(`(^|\n)#{1,4}\\s*${NUM}trait[ée]`, "i"), "4. Traité"],
  [new RegExp(`(^|\n)#{1,4}\\s*${NUM}non\\s+trait[ée]`, "i"), "5. Non traité"],
  [new RegExp(`(^|\n)#{1,4}\\s*${NUM}[ée]carts?\\s+[àa]\\s+la\\s+lettre`, "i"), "6. Écarts à la lettre"],
  [new RegExp(`(^|\n)#{1,4}\\s*${NUM}risques?`, "i"), "7. Risques"],
  [new RegExp(`(^|\n)#{1,4}\\s*${NUM}(prochaines?\\s+actions?|suites?\\s+[àa]\\s+donner)`, "i"), "8. Prochaines actions"],
];
const BLOC_TRACES = new RegExp(`(^|\n)#{1,4}\\s*${NUM}traces?\\b`, "i");
const BLOC_MESURE = new RegExp(`(^|\n)#{1,4}\\s*${NUM}(?:ce\\s+qui\\s+)?(?:reste\\s+)?[àa]\\s+mesurer`, "i");
const RE_TITRE_OUVERTURE =
  /(^|\n)#{1,4}[ \t]*(?:0[ \t]*[.)\-–—:·]?[ \t]*)?(synth[èe]se d.ouverture|ouverture|bloc[ \t]*0)[^\n]*\n/i;

// ---- D-325 (b), 24/12/2026 (TF-3421) — UN TITRE DE BLOC EN GRAS, SEUL SUR SA LIGNE, SE LIT COMME LE MÊME TITRE EN MARKDOWN -----------------
//
// LE FAIT (œil critique du 23/12/2026) : une restitution dont les 9 titres de bloc étaient écrits en gras, chacun seul sur sa ligne (« **4. Traité, avec sa
// preuve** »), a été refusée sur S1, « bloc(s) toujours présent(s) absent(s) », alors qu'elle portait ses blocs : S1, comme toutes les règles qui lisent un
// bloc (`bloc`, `lireOuverture`), ne voit un titre qu'en tête de ligne, après « # ».
// LA RÈGLE (réponse « 325b » du porteur, 24/12/2026) : avant le jugement, une ligne qui ne porte QUE un titre de bloc en gras devient ce titre en Markdown,
// `**N. <titre>**` → `## N. <titre>`, un point ou deux-points final admis dans le gras ou après lui. Le titre est numéroté comme au gabarit, un chiffre de 0 à 9
// suivi d'un séparateur (`.`, `)`, `-`, `–`, `—`, `:` ou `·`), et c'est un titre de bloc pour cet oracle : l'un des 8 de `BLOCS`, le titre d'ouverture
// (`RE_TITRE_OUVERTURE`), les traces (`BLOC_TRACES`) ou le bloc 2 d'un point d'étape (`BLOC_MESURE`). Toutes les règles le lisent alors comme le même titre écrit
// en Markdown ; « **0. Synthèse** » reste lu comme « ## 0. Synthèse », qu'aucune des deux formes ne reconnaît pour le titre d'ouverture. Sans séparateur, une
// ligne en gras qui commence par un nombre est une phrase (« **6 décisions exécutées** »), jamais un titre.
// Ne change pas : une phrase en gras dans un paragraphe ; une puce, une citation ou une cellule en gras ; une ligne en gras qui n'est pas un titre de bloc
// (« **Contexte** », « **2. Deuxième étape** ») ; une ligne d'un bloc de code délimité par des clôtures fermées (même lecture que le plafond de mots du hook
// de fin de tour, `sansBlocsDeCode`).
// NON JUGÉ : un titre en gras par soulignés (`__4. Traité__`), un titre non numéroté (« **Traité** »).
//
// A-11, 28/12/2026 (TF-3421, D-325 (b), gabarit 2.86.0) — LE TITRE EN GRAS SUIVI DU CONTENU DU BLOC, SUR LA MÊME LIGNE, SE LIT AUSSI.
// LE FAIT : la décision 325 (b) dit « un titre de bloc en gras est accepté », sans réserve ; le lot du 24/12 l'avait resserré au titre seul sur sa ligne, et
// le rejeu des 53 refus du 16 au 22/12/2026 en laissait 30. 5 de ces refus portaient des titres de bloc en gras avec leur contenu sur la même ligne :
// « **3. Décisions attendues.** Aucune. » (le point dans le gras, une espace, le contenu) ou « **1. En-tête** : … » (le gras, une espace, un deux-points,
// une espace, le contenu).
// LA RÈGLE : une ligne qui COMMENCE par un titre de bloc en gras, numéroté comme au gabarit (un chiffre, un séparateur), suivi sur la même ligne d'un
// séparateur puis du contenu du bloc, se lit comme ce titre en Markdown suivi de son contenu sur la ligne d'après. Le séparateur est un point ou un
// deux-points DANS le gras (« **3. Décisions attendues.** Aucune. »), ou un point ou un deux-points APRÈS le gras, puis une espace (« **3. Décisions
// attendues** : aucune. »). Le titre est jugé comme celui qui est seul sur sa ligne (`estTitreDeBloc`) ; seul le contenu en plus est nouveau.
// Ne change pas : le gras suivi du texte sans aucun séparateur (« **3. Décisions attendues** aucune. », une phrase qui s'ouvre sur du gras) ; une phrase en gras
// au milieu d'un paragraphe (« Le point **4. Traité** est couvert dans la suite. ») ; une ligne en gras numérotée qui n'est pas un titre de bloc
// (« **4. Deuxième étape** : faire ceci ») ; un titre sans numéro ; un nombre en gras sans séparateur (« **3 décisions attendues** : … ») ; une puce, une
// citation ou une cellule de tableau ; un bloc de code. Les numéros de ligne que S4 et S54 citent restent ceux du message : la ligne ajoutée par la lecture
// se retranche (`ajouts`).
// NON JUGÉ : un séparateur autre que le point et le deux-points après le gras (« **4. Traité** — … ») ; le contenu lui-même, jugé par les règles du bloc ;
// dans le hook de fin de tour (A-22, 29/12/2026, gabarit 2.88.0), la ligne « Livré » de la lecture de `controlerLivre`, l'affichage (`comparerAffiche`, `portesLesBlocsDuGabarit`) et les sélecteurs (`blocHuit`) convertissent, comme le nommage et la concision des livrables liés (`jugerNommageDesLivrables`, `jugerConcisionDesLivrables`).
const TITRE_EN_GRAS = /^ {0,3}\*\*[ \t]*(\d[ \t]*[.)\-–—:·][ \t]*[^*\n]*?)[ \t]*\*\*[ \t]*[.:]?[ \t]*$/;
const TITRE_EN_GRAS_ET_CONTENU = /^ {0,3}\*\*[ \t]*(\d[ \t]*[.)\-–—:·][ \t]*[^*\n]*?)[ \t]*\*\*(?:([ \t]*[.:])?[ \t]+)(\S.*)$/;
const CODE_CLOS = /^ {0,3}(`{3,})[^`\n]*\n(?:[\s\S]*?\n)? {0,3}\1`*[ \t\r]*$|^ {0,3}(~{3,})[^\n]*\n(?:[\s\S]*?\n)? {0,3}\2~*[ \t\r]*$/gm;
const estTitreDeBloc = (t) => BLOCS.some(([re]) => re.test(t)) || BLOC_TRACES.test(t) || RE_TITRE_OUVERTURE.test(`${t}\n`) || BLOC_MESURE.test(t);
// Rend `{ texte, ajouts }` : le texte lu, et le rang (à partir de 1, dans le texte lu) de chaque ligne de contenu que la lecture a séparée de son titre.
function titresDeBlocEnGras(texte) {
  const t = String(texte || "");
  const ajouts = [];
  if (!t.includes("**")) return { texte: t, ajouts };
  const code = [...t.matchAll(CODE_CLOS)].map((m) => [m.index, m.index + m[0].length]);
  let pos = 0;
  const sortie = [];
  for (const ligne of t.split("\n")) {
    const debut = pos; pos += ligne.length + 1;
    if (code.some(([a, b]) => debut >= a && debut < b)) { sortie.push(ligne); continue; }
    const cr = ligne.endsWith("\r") ? "\r" : "";
    const brut = cr ? ligne.slice(0, -1) : ligne;
    const m = TITRE_EN_GRAS.exec(brut);
    if (m) {
      const titre = `## ${m[1].replace(/[ \t]*[.:]$/, "")}`;
      sortie.push(estTitreDeBloc(titre) ? titre + cr : ligne);
      continue;
    }
    // Le titre suivi de son contenu : un séparateur dans le gras ou après lui, sinon c'est une phrase qui s'ouvre sur du gras.
    const c = TITRE_EN_GRAS_ET_CONTENU.exec(brut);
    const titre = c ? `## ${c[1].replace(/[ \t]*[.:]$/, "")}` : "";
    if (c && (c[2] || /[.:]$/.test(c[1])) && estTitreDeBloc(titre)) {
      sortie.push(titre + cr, c[3] + cr);
      ajouts.push(sortie.length);
      continue;
    }
    sortie.push(ligne);
  }
  return { texte: sortie.join("\n"), ajouts };
}

export { NUM, BLOCS, BLOC_TRACES, BLOC_MESURE, RE_TITRE_OUVERTURE, titresDeBlocEnGras };
