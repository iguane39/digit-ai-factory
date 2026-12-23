#!/usr/bin/env node
/**
 * lib-skills-cites.test.mjs — la détection d'un skill CITÉ, cas par cas, sur les formes et les faux positifs mesurés le
 * 16/12/2026 sur les SKILL.md du parc (TF-3258, TF-3259). Chaque cas « rouge » est un texte que la détection doit
 * REFUSER de lire comme une citation (prose, chemin, valeur, fichier) ; chaque cas vert, une citation qu'elle doit lire.
 * Les consommateurs (K14 d'oracle-skills, oracle-skills-formation) jouent leurs propres recettes sur des parcs fabriqués.
 *
 * Usage : node oracles\lib-skills-cites.test.mjs   → exit 0 si tous les cas tiennent, 1 sinon.
 */
import {
  citationsDeSkills, decoderEntites, indexExternes, jugerCitations, motSimple, nomRetenu, resoudre, texteDeHtml,
} from "./lib-skills-cites.mjs";

const cas = [];
const noms = (texte) => citationsDeSkills(texte).map((c) => c.nom);
const une = (texte) => citationsDeSkills(texte)[0];
const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---- la flèche ----------------------------------------------------------------------------------------------------
cas.push(["vert  — flèche puis nom en accents graves (forme forte) : « Règles de design → `impeccable` »",
  egal(noms("Règles de design → `impeccable`."), ["impeccable"]) && une("Règles de design → `impeccable`.").fort && une("→ `impeccable`").forme === "fleche"]);
cas.push(["vert  — la flèche en fin de ligne, le nom à la ligne suivante (ameliore-un-skill, 16/12/2026)",
  egal(noms("Création de zéro →\n   `write-a-skill`. Audit de prompt →\n   `prompt-analyzer-l99`."), ["write-a-skill", "prompt-analyzer-l99"])]);
cas.push(["vert  — flèche puis nom nu fermé par une parenthèse (forme faible) : « (→ clarifie-une-idee) »",
  egal(noms("Cadrer une idée floue (→ clarifie-une-idee), pour le reste (→ forge-brief)."), ["clarifie-une-idee", "forge-brief"])
  && une("(→ clarifie-une-idee)").fort === false]);
cas.push(["rouge — flèche puis commande ou prose qui continue : « → node oracles/x.mjs », « → handoff direct » ne sont pas lus",
  egal(noms("5. Contrôle → node oracles/oracle-surface.mjs\nenjeu fort (→ handoff direct)."), [])]);
cas.push(["rouge — flèche puis un fichier ou une balise : « → `pptxgenjs.md` », « → `w:tr` », « → `references/x.md` » ne sont pas lus",
  egal(noms("PPTX skill → `pptxgenjs.md` · `w:tblGrid` → `w:tr` · → `references/assets.md`"), [])]);
cas.push(["rouge — une valeur de moins de 3 caractères après une flèche n'est jamais un nom : « → `ok` »",
  egal(noms("Verdict du juge → `ok` (daté)"), []) && !nomRetenu("ok") && nomRetenu("pdf")]);
cas.push(["rouge — un nombre après une flèche n'est pas un nom : « S1 3 → 0, M6 levé »", egal(noms("S1 3 → 0, M6 levé"), [])]);
cas.push(["rouge — un mot accentué coupé n'est pas lu à moitié : « → rééquilibrer » ne rend pas « r »", egal(noms("trop vide → rééquilibrer la composition"), [])]);

// ---- le mot « skill » ---------------------------------------------------------------------------------------------
cas.push(["vert  — « skill » puis nom en accents graves : « le skill `contre-expertise` », majuscule comprise",
  egal(noms("Geste 4 : le faire contester par le skill `contre-expertise`. Skill `la-boucle`."), ["contre-expertise", "la-boucle"])]);
cas.push(["vert  — une liste ouverte par « skills », coupée en fin de ligne : chaque nom est lu (digit-ai-page-html, 16/12/2026)",
  egal(noms("Les skills `digit-ai-fiches-html`\net `digit-ai-schemas` n'ajoutent que leurs gabarits ; skills `a-b`, `c-d` ou `e-f`."), ["digit-ai-fiches-html", "digit-ai-schemas", "a-b", "c-d", "e-f"])]);
cas.push(["vert  — l'ordre anglais : « the `pdf` skill »", egal(noms("Use the `pdf` skill to fill the form."), ["pdf"])]);
cas.push(["rouge — « skill » suivi de prose n'est pas une citation : « ce skill ne porte », « skill dir » (107 cas sur 109 le 16/12/2026)",
  egal(noms("Ce skill ne porte aucune doctrine. Le skill dir et le skill existant."), [])]);
cas.push(["rouge — un nom seul en accents graves n'est pas une citation (consigne du porteur) : « voir `write-a-skill` »",
  egal(noms("toute la conformité aux validators de `write-a-skill` et `karpathy-coding-discipline`"), [])]);
cas.push(["rouge — un nom en majuscules n'est pas un nom de skill : « skill `Impeccable` »", egal(noms("le skill `Impeccable`"), [])]);

// ---- la commande /nom -----------------------------------------------------------------------------------------------
cas.push(["vert  — une commande /nom en accents graves, entre guillemets ou suivie d'arguments",
  egal(noms("tape « /intentions ». `/oeil-critique` puis `/impeccable hooks on`."), ["intentions", "oeil-critique", "impeccable"])]);
cas.push(["vert  — une commande d'un plugin : « `/cs:write-a-skill` »", egal(noms("and `/cs:write-a-skill` slash command"), ["cs:write-a-skill"])]);
cas.push(["rouge — un chemin n'est pas une commande : « `/mnt/user-data/` », « `/tokens.css` », « `/home/claude/` », « and/or », « /100 »",
  egal(noms("livrer dans `/mnt/user-data/outputs/` ; absolu (`/tokens.css`) ; dans `/home/claude/` ; and/or ; score /100 ; `/tree/{branche}`"), [])]);
cas.push(["rouge — une balise fermante n'est pas une commande : « </details> »", egal(noms("</details>\n</summary>"), [])]);

// ---- la position et le texte HTML -----------------------------------------------------------------------------------
{
  const c = une("ligne un\nligne deux → `impeccable`");
  cas.push(["vert  — la citation porte sa ligne et sa colonne", c.ligne === 2 && c.colonne === 15 && /impeccable/.test(c.extrait)]);
}
{
  const html = "<!doctype html>\n<p>Critiquer &rarr; <code>critique-le-design</code></p>\n<!-- le skill `cache-commentaire`\n sur deux lignes -->\n<p>Le skill <code>clarifie-une-idee</code></p>\n<style>.x{content:\"→ `cache-style`\"}</style>";
  const t = texteDeHtml(html);
  cas.push(["vert  — une page HTML se lit ligne pour ligne : autant de lignes, <code> en accents graves, &rarr; décodé",
    t.split("\n").length === html.split("\n").length && egal(citationsDeSkills(t).map((c) => [c.nom, c.ligne]), [["critique-le-design", 2], ["clarifie-une-idee", 5]])]);
  cas.push(["rouge — un commentaire HTML et une feuille de style ne sont pas lus", !noms(t).includes("cache-commentaire") && !noms(t).includes("cache-style")]);
  cas.push(["vert  — les entités numériques se décodent aussi", decoderEntites("&#8594; &#x2192; &laquo;x&raquo;") === "→ → «x»"]);
}
{
  // A2-20261223 (œil critique du 23/12/2026, constat K4) : un « > » dans un attribut entre guillemets ne coupe plus la balise.
  const t = texteDeHtml("<p><a title=\"x > y\" href=\"z\">lien</a> puis <code class='a>b'>critique-le-design</code></p>");
  cas.push(["rouge — un « > » dans un attribut ne laisse plus fuir le reste de l'attribut dans le texte", t === "lien puis `critique-le-design`"]);
  const orphelin = texteDeHtml("<a title='x>lien</a> l'heure <b>gras</b>\n<script type=\"a>b\">`cache-script`</script>fin");
  cas.push(["vert  — un guillemet orphelin n'avale pas le texte qui suit, et un bloc de script à attribut piégé reste non lu",
    /lien/.test(orphelin) && /l'heure/.test(orphelin) && /gras/.test(orphelin) && /fin$/.test(orphelin) && !/cache-script/.test(orphelin)]);
}

// ---- la résolution ----------------------------------------------------------------------------------------------------
{
  const table = {
    skills_externes: [{ nom: "pdf", nature: "skill publié par Anthropic" }],
    plugins_externes: [{ nom: "superpowers", nature: "plugin" }],
    pas_des_skills: [{ nom: "refuse", motif: "valeur de verdict" }],
    integres_claude_code: { skills: ["code-review"], commandes: ["model", "ship:review"], alias: ["checkup"] },
  };
  const ctx = {
    skills: new Map([["la-boucle", ["/forges/a/la-boucle"]]]),
    externes: indexExternes(table),
    artefacts: { depots: new Set(["digit-ai-forge-audit"]), fichiers: new Set(["oracle-slop"]) },
  };
  const cat = (n) => resoudre(n, ctx).categorie;
  cas.push(["vert  — résolution : forge, intégré à Claude Code (skill, commande, alias, commande à deux-points), externe, plugin, artefact",
    cat("la-boucle") === "forge" && cat("code-review") === "integre" && cat("model") === "integre" && cat("checkup") === "integre"
    && cat("ship:review") === "integre" && cat("pdf") === "externe" && cat("superpowers:brainstorming") === "externe"
    && cat("forge-audit") === "artefact" && cat("oracle-slop") === "artefact" && cat("la-boucle:la-boucle") === "forge"]);
  cas.push(["rouge — un nom que rien ne porte ne se résout pas, à espace de noms compris : « clarifie-une-idee », « cs:write-a-skill »",
    cat("clarifie-une-idee") === null && cat("cs:write-a-skill") === null && cat("outil:la-boucle") === null]);
  const r = jugerCitations([{ ou: "a/SKILL.md", texte: "Absent (→ clarifie-une-idee). Prose → refus, exit 2. Valeur →\n `refuse` gardée. Voisin (→ la-boucle)." }], ctx);
  cas.push(["vert  — jugement : l'absent est non résolu, le mot simple d'une forme faible ignoré, la valeur écartée par la table",
    egal(r.nonResolues.map((c) => c.nom), ["clarifie-une-idee"]) && egal(r.ignorees.map((c) => c.nom), ["refus"])
    && egal(r.ecartees.map((c) => c.nom), ["refuse"]) && r.parCategorie.forge === 1 && motSimple("refus") && !motSimple("la-boucle")]);
}

let bons = 0;
for (const [nom, tenu] of cas) { console.log(`  [${tenu ? "PASS" : "FAIL"}] ${nom}`); if (tenu) bons += 1; }
console.log(`lib-skills-cites : ${bons}/${cas.length} PASS (cas rouges et verts : recette à double sens)`);
process.exit(bons === cas.length ? 0 : 1);
