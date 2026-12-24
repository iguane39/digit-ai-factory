#!/usr/bin/env node
/**
 * generer-vues.test.mjs — LES VUES DE docs\projet QUE LE PILOT GÉNÈRE PASSENT LES CONTRÔLES DU SOCLE
 * QU'IL IMPOSE AUX PRODUITS (TF-2665 et TF-2626, 16/11/2026).
 *
 * ============================================================================================
 * LE FAIT
 * ============================================================================================
 *
 * Deux retours de produits, à trois jours d'écart. Le 12/11/2026, `ARCHITECTURE.html`, régénérée par
 * `generer-architecture.mjs`, rendait FAIL à `render_page.py` dans les deux thèmes : à 390 px le bouton de
 * bascule portait la page à 418 px (V1), 19 flèches du schéma traversaient une boîte (V4) et 18 éléments
 * étaient exemptés en bloc. Le 13/11/2026, `ARCHITECTURE.html` et `MODELE-DONNEES.html` rendaient FAIL à
 * `check_html.py` : L25 (page de plus de trois chapitres sans sommaire) et L3 (valeurs codées sans légende).
 * Le produit ne peut corriger aucune des deux pages : ses règles interdisent d'éditer une vue générée. Le
 * pilot imposait donc à ses produits des contrôles que ses propres pages échouaient, et son recueil de
 * tests ne jouait ni l'un ni l'autre sur ces deux générateurs (classe
 * `fixture-jugee-par-son-seul-oracle` : le banc de coquille juge la vue SANS `--rendu`, sans `check_html.py`).
 *
 * ============================================================================================
 * CE QUE CE BANC TIENT, DANS LES DEUX SENS
 * ============================================================================================
 *
 * SENS VERT : une source de vue qui porte ses chapeaux (L7 — ils s'écrivent, jamais ne se génèrent) rend,
 * par les deux générateurs réels, une page que `check_html.py` accepte, et la vue d'architecture passe
 * `render_page.py` aux deux thèmes et à trois largeurs.
 * SENS ROUGE : la MÊME page privée de son sommaire échoue L25 ; la même page dont on retire la légende
 * d'un jeton codé échoue L3 ; la même vue à qui l'on ajoute une flèche droite qui traverse une boîte
 * échoue V4. Un banc qui n'a jamais vu son contrôle échouer ne prouve rien.
 *
 * SKIP DÉCLARÉ, JAMAIS UN VERT DE COMPLAISANCE : sans python, sans `check_html.py`, sans `render_page.py` ou
 * sans moteur de rendu (playwright), la part concernée se déclare NON JOUÉE, motivée, et ne compte ni pour
 * ni contre ; les autres cas jugent normalement. Durée : une minute et demie à deux minutes, trois
 * rendus par navigateur.
 *
 * Joué par `oracles\self-tests.mjs` (I2 : tout `*.test.mjs` du dépôt est joué).
 */
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { svgBoites, lireSource, mdVersHtml } from "./lib-vue-html.mjs";
import { rendreVue } from "./lib-socle-page.mjs";
import { cheminSkillsInstalles } from "./lib-config-installee.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const casse = [];
const nonJoue = [];
let nbCas = 0;
let nbRouges = 0;   // les cas rouges JOUÉS et passés : le contrôle a refusé sa fixture fautive
const cas = (nom, fn) => {
  nbCas += 1;
  try { fn(); if (/\bROUGE\b/.test(nom)) nbRouges += 1; } catch (e) { casse.push(`${nom} — ${e.message}`); }
};
const ok = (cond, msg) => { if (!cond) throw new Error(msg); };

// ── les contrôles du socle : installés d'abord, puis la source du dépôt frère ─────────────────────
const sousSocle = (script) => [
  join(cheminSkillsInstalles(), "digit-ai-page-html", "scripts", script),
  join(ICI, "..", "..", "digit-ai-forge-agents", ".claude", "skills", "digit-ai-page-html", "scripts", script),
].find(existsSync) || null;
const CHECK_HTML = sousSocle("check_html.py");
const RENDER_PAGE = sousSocle("render_page.py");
const PYTHON = ["python", "python3", "py"].find((bin) => {
  const r = spawnSync(bin, ["--version"], { encoding: "utf8" });
  return !r.error && r.status === 0;
});
const moteurDeRenduAbsent = (stderr) => /playwright non install|Executable doesn't exist|playwright install/i.test(String(stderr || ""));
// Le contrôle des filtres de tableau (skill quality-oracles) : même résolution que `generer-page-etude.mjs`.
const ORACLE_FILTRES = [
  join(cheminSkillsInstalles(), "quality-oracles", "scripts", "oracle-filtres-tableau.mjs"),
  join(ICI, "..", "..", "digit-ai-forge-agents", ".claude", "skills", "quality-oracles", "scripts", "oracle-filtres-tableau.mjs"),
  process.env.FORGE_ROOT ? join(process.env.FORGE_ROOT, "digit-ai-forge-agents", ".claude", "skills", "quality-oracles", "scripts", "oracle-filtres-tableau.mjs") : "",
].find((c) => c && existsSync(c)) || null;

// ── deux sources de vue CONFORMES : chapeaux écrits, tables de moins de huit lignes ───────────────
const SOURCE_ARCHITECTURE = `---
role: architecture technique de la fixture du banc
destinataire: humain
sources_de_verite: ["fixture du banc des vues"]
verifie_le: 2026-11-16
---

# Architecture — Fixture

## Vue d'ensemble

> Ce chapitre dit qui parle à qui dans la fixture et où vivent ses données.

Trois composants s'appellent dans un seul sens, de l'écran vers le stockage.

## Composant : front

> Ce chapitre décrit le composant front, ce qu'il montre et ce qu'il appelle.

- role: afficher les pages au lecteur
- techno: React 18
- expose: pages du site
- etat: sans état

## Composant : api

> Ce chapitre décrit le composant api, le seul qui parle au stockage.

- role: servir les données au front
- techno: FastAPI
- expose: routes de lecture
- etat: sans état

## Composant : bdd

> Ce chapitre décrit le composant bdd, où vivent les données de la fixture.

- role: conserver les données
- techno: PostgreSQL 16
- expose: requêtes depuis l'api seulement
- etat: porte toutes les données

## Flux

> Ce chapitre liste les flux entre les trois composants, un par ligne de la table.

| De | Vers | Protocole | Donnée portée |
|---|---|---|---|
| front | api | HTTP | requêtes de lecture |
| api | bdd | SQL | lecture des objets |
| front | bdd | SQL | export direct, voulu pour la fixture |
| api | front | HTTP | réponses de lecture |
`;

const SOURCE_MODELE = `---
role: modèle de données de la fixture du banc
destinataire: humain
sources_de_verite: ["fixture du banc des vues"]
verifie_le: 2026-11-16
---

# Modèle de données — Fixture

## Persistance

> Ce chapitre dit où les données de la fixture sont stockées et qui les écrit.

Le stockage est une base relationnelle écrite par l'api seulement.

## Table : commande

> Ce chapitre décrit la table commande, ses colonnes et ses liens sortants.

| Colonne | Type | Rôle |
|---|---|---|
| id | entier | identifiant de la commande |
| statut | texte | état courant de la commande |
| client_id | entier | client qui a passé la commande |

Liens sortants :

| Colonne | Cible | Cardinalité |
|---|---|---|
| client_id | client.id | plusieurs vers un |

## Table : client

> Ce chapitre décrit la table client et les commandes qui s'y rattachent.

| Colonne | Type | Rôle |
|---|---|---|
| id | entier | identifiant du client |
| nom | texte | nom affiché du client |

## États d'une commande

> Ce chapitre donne les valeurs que prend la colonne statut, dans l'ordre du cycle.

| Valeur | Moment |
|---|---|
| mise_en_service | ouverte |
| desactivee_par_operateur | fermée |
`;

const dossier = mkdtempSync(join(tmpdir(), "vues-"));
try {
  const generer = (script, source, nomSource, nomVue) => {
    writeFileSync(join(dossier, nomSource), source, "utf8");
    const r = spawnSync(process.execPath, [join(ICI, script), join(dossier, nomSource)], { encoding: "utf8" });
    if (r.status === 2 && /SOCLE ABSENT|introuvable/.test(r.stderr || "")) return { absent: (r.stderr || "").trim().slice(0, 200) };
    if (r.status !== 0) throw new Error(`${script} sort en ${r.status} : ${(r.stderr || "").slice(0, 200)}`);
    return { chemin: join(dossier, nomVue), html: readFileSync(join(dossier, nomVue), "utf8") };
  };
  const arch = generer("generer-architecture.mjs", SOURCE_ARCHITECTURE, "ARCHITECTURE.md", "ARCHITECTURE.html");
  const modele = generer("generer-modele-donnees.mjs", SOURCE_MODELE, "MODELE-DONNEES.md", "MODELE-DONNEES.html");
  // TF-3084 (RT-144 de Produit-82, 05/12/2026) : un nom de table de 28 caractères, légitime, était coupé en « commande_ligne_rembours… » dans la boîte du schéma ;
  // check_html.py refusait L1 « texte tronqué » et le message demandait de corriger une source qui n'avait aucun défaut.
  const NOM_LONG = "commande_ligne_remboursement";
  const SOURCE_NOM_LONG = SOURCE_MODELE.replace("## Table : client", `## Table : ${NOM_LONG}`).replace("client.id", `${NOM_LONG}.id`);
  const longue = generer("generer-modele-donnees.mjs", SOURCE_NOM_LONG, "MODELE-DONNEES.md", "MODELE-DONNEES.html");

  if (arch.absent || modele.absent || longue.absent) {
    nonJoue.push(`les vues ne se génèrent pas sur ce poste : ${arch.absent || modele.absent || longue.absent} — aucun cas n'a tourné`);
  } else {
    /** Joue check_html.py : { verdict, bloquants: [lignes « x … »] } ou null si le contrôle n'existe pas ici. */
    const checkHtml = (html, nom) => {
      if (!CHECK_HTML || !PYTHON) return null;
      const f = join(dossier, nom);
      writeFileSync(f, html, "utf8");
      const r = spawnSync(PYTHON, ["-X", "utf8", CHECK_HTML, f], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
      const sortie = (r.stdout || "") + (r.stderr || "");
      return { verdict: (/^Verdict\s*:\s*(\w+)/m.exec(sortie) || [])[1] || "?", bloquants: sortie.split("\n").filter((l) => /^\s+x\s/.test(l)) };
    };
    if (!CHECK_HTML || !PYTHON) {
      nonJoue.push(`check_html.py : ${!PYTHON ? "aucun interpréteur python" : "introuvable (installé ou dépôt frère digit-ai-forge-agents)"} — les cas L25 et L3 n'ont PAS tourné`);
    } else {
      // Sens vert : les deux vues réelles, depuis des sources conformes.
      for (const [nom, vue] of [["vue d'architecture", arch], ["vue du modèle de données", modele]]) {
        cas(`VERT — la ${nom} passe check_html.py`, () => {
          const r = checkHtml(vue.html, `vert-${nom.length}.html`);
          ok(r.verdict === "PASS", `verdict ${r.verdict} — ${r.bloquants.slice(0, 3).map((x) => x.trim().slice(0, 140)).join(" | ")}`);
        });
      }
      // Sens rouge L25 : la même page sans son sommaire.
      cas("ROUGE — la vue d'architecture privée de son sommaire échoue L25 (au-delà de trois chapitres)", () => {
        const sans = arch.html.replace(/<nav class="toc colle"[\s\S]*?<\/nav>\s*/, "").replace(/<nav class="barre"[\s\S]*?<\/nav>\s*/, "");
        ok(sans !== arch.html, "la fixture ne mute rien : le sommaire est introuvable dans la vue");
        const r = checkHtml(sans, "rouge-sans-sommaire.html");
        ok(r.verdict === "FAIL" && r.bloquants.some((x) => /L25 page à \d+ chapitres sans sommaire/.test(x)), `verdict ${r.verdict} — ${r.bloquants.slice(0, 2).join(" | ").slice(0, 200)}`);
      });
      // Sens rouge L3 : la même page, une légende de jeton retirée.
      cas("ROUGE — la vue du modèle de données dont un jeton codé perd sa légende échoue L3", () => {
        ok(/title="valeur codée de « Valeur » : mise en service"/.test(modele.html), "la légende du jeton n'est pas posée par le générateur");
        const sans = modele.html.replace(/ title="valeur codée de « Valeur » : mise en service"/, "");
        const r = checkHtml(sans, "rouge-sans-legende.html");
        ok(r.verdict === "FAIL" && r.bloquants.some((x) => /L3 jeton codé sans légende : « mise_en_service »/.test(x)), `verdict ${r.verdict} — ${r.bloquants.slice(0, 2).join(" | ").slice(0, 200)}`);
      });
      // Sens rouge puis vert L10 (TF-2692, lot pv de la campagne du 16/11/2026) : un chapitre de données (tableau de huit lignes ou plus) exige un
      // exemple de lecture ÉCRIT ; la convention « Exemple de lecture : … » le donne à la vue, et son absence se voit.
      {
        const STATUTS = ["ouverte", "confirmée", "payée", "préparée", "expédiée", "livrée", "annulée", "remboursée"];
        const chapitreHuit = (avecExemple) => `\n## Statuts de commande\n\n> Ce chapitre liste les huit statuts qu'une commande traverse, dans l'ordre de son cycle.\n\n| Valeur | Moment |\n|---|---|\n`
          + STATUTS.map((s) => `| ${s} | étape ${STATUTS.indexOf(s) + 1} du cycle |`).join("\n") + "\n"
          + (avecExemple ? "\nExemple de lecture : la ligne « confirmée » dit qu'une commande est acceptée et pas encore payée.\n" : "");
        const huit = (avecExemple, nom) => generer("generer-modele-donnees.mjs", SOURCE_MODELE + chapitreHuit(avecExemple), "MODELE-DONNEES.md", "MODELE-DONNEES.html");
        cas("ROUGE — un tableau de huit lignes sans exemple de lecture échoue L10 (le chapitre est nommé)", () => {
          const v = huit(false);
          const r = checkHtml(v.html, "rouge-sans-exemple.html");
          ok(r.verdict === "FAIL" && r.bloquants.some((x) => /L10 chapitre de données #statuts-de-commande sans exemple de lecture/.test(x)), `verdict ${r.verdict} — ${r.bloquants.slice(0, 3).map((x) => x.trim().slice(0, 140)).join(" | ")}`);
        });
        cas("VERT — le remède : « Exemple de lecture : … » sous le tableau devient `.exemple-lecture`, L10 ne refuse plus", () => {
          const v = huit(true);
          ok(/<p class="exemple-lecture">Exemple de lecture :/.test(v.html), "la vue ne donne pas la classe exemple-lecture au paragraphe écrit");
          const r = checkHtml(v.html, "vert-avec-exemple.html");
          ok(!r.bloquants.some((x) => /L10 /.test(x)), `L10 refuse encore : ${r.bloquants.filter((x) => /L10 /.test(x)).join(" | ").slice(0, 200)}`);
          ok(r.verdict === "PASS", `verdict ${r.verdict} — ${r.bloquants.slice(0, 3).map((x) => x.trim().slice(0, 140)).join(" | ")}`);
        });
        // TF-3065 (05/12/2026) : le générateur du modèle de données joue check_html.py sur la vue qu'il écrit et nomme, pour chaque échec, le remède À LA SOURCE.
        // Le fait (Produit-82, RT-130) : une vue en échec L7, L10 et L18 « avant comme après régénération », tenue pour un défaut permanent que le produit ne pouvait pas corriger.
        // Le chapeau et l'exemple de lecture sont ÉCRITS, jamais générés (L7, TF-0423) : la source seule les lève, et le générateur le disait nulle part.
        const lancerGenerateur = (source, ...options) => {
          writeFileSync(join(dossier, "MODELE-DONNEES.md"), source, "utf8");
          const r = spawnSync(process.execPath, [join(ICI, "generer-modele-donnees.mjs"), join(dossier, "MODELE-DONNEES.md"), ...options], { encoding: "utf8" });
          return { code: r.status, sortie: r.stdout || "", erreur: r.stderr || "" };
        };
        const sansChapeau = `\n## Statuts sans chapeau\n\n| Valeur | Moment |\n|---|---|\n` + STATUTS.map((s) => `| ${s} | étape ${STATUTS.indexOf(s) + 1} du cycle |`).join("\n") + "\n";
        cas("ROUGE — une source dont un chapitre n'a ni chapeau ni exemple de lecture : le générateur dit [VUE EN DÉFAUT], nomme L7 et L10 et leur remède à la SOURCE, sort 0 ; `--exiger-marquage` sort 1", () => {
          const r = lancerGenerateur(SOURCE_MODELE + sansChapeau);
          ok(r.code === 0 && /\[VUE EN DÉFAUT\]/.test(r.erreur) && !/marquage PASS/.test(r.sortie), `sortie ${r.code} : ${r.erreur.slice(0, 200)}`);
          ok(/L7 chapitre #statuts-sans-chapeau/.test(r.erreur) && /L10 chapitre de données #statuts-sans-chapeau/.test(r.erreur), `L7 ou L10 non nommé : ${r.erreur.slice(0, 300)}`);
          ok(/remède à la source : écrire, juste sous le titre `## …` du chapitre, une citation `> …`/.test(r.erreur) && /remède à la source : écrire, sous le tableau du chapitre, un paragraphe `Exemple de lecture : …`/.test(r.erreur), "le remède à la source n'est pas nommé pour L7 et L10");
          const strict = lancerGenerateur(SOURCE_MODELE + sansChapeau, "--exiger-marquage");
          ok(strict.code === 1, `--exiger-marquage sort ${strict.code} au lieu de 1`);
        });
        cas("VERT — le remède joué : la même source avec son chapeau et son exemple de lecture ÉCRITS passe le contrôle du générateur, sans [VUE EN DÉFAUT]", () => {
          const remede = sansChapeau.replace("| Valeur | Moment |", "> Ce chapitre liste les huit statuts qu'une commande traverse, dans l'ordre de son cycle.\n\n| Valeur | Moment |")
            + "\nExemple de lecture : la ligne « confirmée » dit qu'une commande est acceptée et pas encore payée.\n";
          const r = lancerGenerateur(SOURCE_MODELE + remede, "--exiger-marquage");
          ok(r.code === 0 && /marquage PASS/.test(r.sortie) && !/VUE EN DÉFAUT/.test(r.erreur), `sortie ${r.code} : ${r.sortie.slice(-120)} ${r.erreur.slice(0, 200)}`);
        });
        cas("VERT — la source conforme du banc : « marquage PASS » à la génération, aucun défaut dit", () => {
          const r = lancerGenerateur(SOURCE_MODELE);
          ok(r.code === 0 && /marquage PASS/.test(r.sortie) && !/VUE EN DÉFAUT|MARQUAGE NON JOUÉ/.test(r.erreur), `sortie ${r.code} : ${r.sortie.slice(-120)} ${r.erreur.slice(0, 200)}`);
        });
        cas("ROUGE puis VERT (TF-3084) — une table de 28 caractères : la boîte porte le nom EN ENTIER, check_html.py passe, aucun « [VUE EN DÉFAUT] » ne demande de corriger la source", () => {
          const r = lancerGenerateur(SOURCE_NOM_LONG, "--exiger-marquage");
          ok(r.code === 0 && /marquage PASS/.test(r.sortie) && !/VUE EN DÉFAUT|L1 texte tronqué/.test(r.erreur), `sortie ${r.code} : ${r.sortie.slice(-120)} ${r.erreur.slice(0, 260)}`);
          const etiquettes = [...readFileSync(join(dossier, "MODELE-DONNEES.html"), "utf8").matchAll(/data-etiquette-de="boite-\d+"[^>]*>([^<]*)</g)].map((m) => m[1]);
          ok(etiquettes.includes(NOM_LONG), `le nom « ${NOM_LONG} » n'est pas en entier dans les boîtes : ${JSON.stringify(etiquettes)}`);
        });
      }
    }

    // ── la recherche d'un tableau de la vue masque ses lignes (TF-3415, 24/12/2026) ───────────────
    // Le fait : mesurées le 24/12/2026 sur un chapitre de douze lignes, les deux vues rendaient FAIL à `oracle-filtres-tableau`
    // (G14 : la saisie dans le champ de la page laissait 12 lignes vues sur 12). Le geste du générateur des pages d'étude
    // (`recherche` de lib-socle-page.mjs) n'avait pas été ouvert aux vues ; `pageDeVue` le prend depuis ce jour.
    // Trois colonnes, chacune pour un cas : « Valeur » et « Moment » portent une valeur distincte par ligne (G13) ;
    // « Lieu » porte une cellule composée (code puis texte) à 2 valeurs, qui garde sa facette et doit déclarer sa valeur (G12).
    {
      const DOUZE = ["ouverte", "confirmée", "payée", "préparée", "expédiée", "livrée", "annulée", "remboursée", "archivée", "contestée", "rouverte", "close"];
      const chapitreDouze = `\n## Statuts de commande\n\n> Ce chapitre liste les douze statuts qu'une commande traverse, dans l'ordre de son cycle.\n\n| Valeur | Moment | Lieu |\n|---|---|---|\n`
        + DOUZE.map((s, i) => `| ${s} | étape ${i + 1} du cycle | \`${i % 2 ? "api" : "front"}\` côté ${i % 2 ? "serveur" : "client"} |`).join("\n")
        + "\n\nExemple de lecture : la ligne « confirmée » dit qu'une commande est acceptée et pas encore payée.\n";
      const vuesDouze = [
        ["vue d'architecture", "generer-architecture.mjs", SOURCE_ARCHITECTURE, "ARCHITECTURE.md", "ARCHITECTURE.html"],
        ["vue du modèle de données", "generer-modele-donnees.mjs", SOURCE_MODELE, "MODELE-DONNEES.md", "MODELE-DONNEES.html"],
      ].map(([nom, script, source, md, html]) => ({ nom, ...generer(script, source + chapitreDouze, md, html) }));
      // Le témoin : la MÊME construction que les générateurs (`rendreVue`), avec et sans le geste.
      const construire = async (texte, recherche) => {
        const { front, corps } = lireSource(texte);
        const r = await rendreVue({ titre: "Modèle de données de la fixture", description: "Vue de la fixture du banc des vues.", front, svg: null,
          corpsHtml: mdVersHtml(corps.replace(/^# .+$\r?\n/m, "")), source: texte, surtitre: "Digit-AI · Modèle de données", recherche });
        return r.html || "";
      };
      const avant = await construire(SOURCE_MODELE + chapitreDouze, false);
      // Le marquage se lit dans le CORPS de la page : le code embarqué des composants cite lui-même ces attributs.
      const corpsDe = (h) => h.slice(h.indexOf("<main"), h.indexOf("</main>"));
      const tableDouze = (html) => (/<table id="tab-\d+" data-filterable[^>]*>(?:(?!<\/table>)[\s\S])*étape 12 du cycle[\s\S]*?<\/table>/.exec(corpsDe(html)) || [])[0] || "";
      for (const v of vuesDouze) {
        cas(`la ${v.nom} à tableau de douze lignes pose un champ de recherche nommé sur ce tableau, embarque table-search.js et déclare ses colonnes`, () => {
          const table = tableDouze(v.html);
          ok(table, "le tableau de douze lignes n'est pas armé (aucun id, aucun data-filterable)");
          const id = /<table id="(tab-\d+)"/.exec(table)[1];
          const champs = (corpsDe(v.html).match(/<input\b[^>]*\bdata-table-search="[^"]*"[^>]*>/g) || []).filter((c) => c.includes(`data-table-search="${id}"`) && /type="search"/.test(c));
          ok(champs.length === 1 && new RegExp(`<label for="rech-${id}">Rechercher dans le tableau[^<]*du chapitre « Statuts de commande »</label>`).test(v.html), `${champs.length} champ(s) de recherche sur ${id}, ou libellé sans le nom du chapitre`);
          ok(/data-composant="table-search\.js" data-empreinte="sha256:[0-9a-f]{64}"/.test(v.html) && /DigitAITableSearch\.initAll\(document\)/.test(v.html), "table-search.js n'est pas embarqué sous sceau ou n'est pas initialisé");
          const tete = (nom) => (table.match(new RegExp(`<th\\b[^>]*>${nom}</th>`)) || [""])[0];
          ok(["Valeur", "Moment"].every((n) => /data-filter-col="off" data-filter-reason="12 valeurs distinctes pour 12 lignes[^"]*"/.test(tete(n))), `une colonne à valeur distincte par ligne n'est pas sortie de la facette avec son motif : ${tete("Valeur").slice(0, 120)} | ${tete("Moment").slice(0, 120)}`);
          ok(tete("Lieu") && !/data-filter-col/.test(tete("Lieu")), "la colonne « Lieu », 2 valeurs pour 12 lignes, est sortie de la facette : le geste devient une exemption de routine");
          const lieux = table.match(/<td[^>]*data-tf-valeur="(?:api côté serveur|front côté client)"[^>]*>/g) || [];
          ok(lieux.length === 12, `${lieux.length} cellule(s) composée(s) à valeur déclarée sur 12 (colonne « Lieu »)`);
        });
      }
      cas("le témoin d'avant le geste (recherche: false) ne porte ni champ de recherche de tableau, ni table-search.js, ni déclaration de colonne", () => {
        ok(avant && /étape 12 du cycle/.test(avant), "le témoin ne s'est pas rendu");
        ok(!/data-composant="table-search\.js"/.test(avant) && !/data-table-search=|data-filter-col=|data-tf-valeur=|class="tab-rech"/.test(corpsDe(avant)), "le témoin porte déjà le geste : il ne prouve plus rien");
      });
      const sansGrandTableau = [await construire(SOURCE_MODELE, true), await construire(SOURCE_MODELE, false)];
      cas("une vue sans tableau de huit lignes ou plus ne change pas d'un octet avec le geste", () => {
        ok(sansGrandTableau[0] && sansGrandTableau[0] === sansGrandTableau[1], "la sortie diffère alors qu'aucun tableau n'atteint le seuil");
      });
      if (CHECK_HTML && PYTHON) {
        for (const v of vuesDouze) cas(`VERT — la ${v.nom} à tableau de douze lignes passe encore check_html.py`, () => {
          const r = checkHtml(v.html, `douze-${v.nom.length}.html`);
          ok(r.verdict === "PASS", `verdict ${r.verdict} — ${r.bloquants.slice(0, 3).map((x) => x.trim().slice(0, 140)).join(" | ")}`);
        });
      }
      if (!ORACLE_FILTRES) {
        nonJoue.push("oracle-filtres-tableau sur les vues à douze lignes (double sens, G12 à G14) : le contrôle est introuvable sur ce poste — ces cas n'ont PAS tourné");
      } else {
        const juger = (html, nom) => {
          const f = join(dossier, nom);
          writeFileSync(f, html, "utf8");
          const r = spawnSync(process.execPath, [ORACLE_FILTRES, f], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024, timeout: 240000 });
          try { return JSON.parse(r.stdout); } catch { return null; }
        };
        const regles = (v) => ((v && v.findings) || []).filter((x) => x.severite === "bloquant").map((x) => x.regle);
        cas("ROUGE — le témoin d'avant le geste est refusé par oracle-filtres-tableau (G12 au moins : cellule composée sans valeur déclarée)", () => {
          const v = juger(avant, "douze-avant.html");
          ok(v, "oracle-filtres-tableau n'a rendu aucun JSON lisible sur le témoin");
          ok(v.verdict === "FAIL" && regles(v).includes("G12"), `verdict ${v.verdict}, règles ${JSON.stringify(regles(v))} — le cas rouge ne prouve plus rien`);
        });
        for (const v of vuesDouze) {
          const verdict = juger(v.html, `douze-${v.nom.length}-filtres.html`);
          if (verdict && verdict.verdict === "SKIP" && !regles(verdict).length) {
            nonJoue.push(`oracle-filtres-tableau sur la ${v.nom} : la saisie de G14 n'a pas pu être jouée (${String(verdict.motif || "navigateur absent").slice(0, 140)}) ; G12 et G13 sont jugés, G14 NON`);
            continue;
          }
          cas(`VERT — la ${v.nom} à tableau de douze lignes passe oracle-filtres-tableau (G12, G13, G14 : la saisie masque les lignes)`, () => {
            ok(verdict, "oracle-filtres-tableau n'a rendu aucun JSON lisible");
            ok(verdict.verdict === "PASS" && !regles(verdict).length, `verdict ${verdict.verdict}, règles ${JSON.stringify(regles(verdict))} — ${String(((verdict.findings || [])[0] || {}).message || "").slice(0, 160)}`);
          });
        }
      }
    }

    // ── le schéma : aucune exemption en bloc, aucune flèche à travers une boîte ───────────────────
    cas("le schéma n'exempte rien en bloc : plus de data-overlap-ok, chaque libellé se déclare étiquette de sa boîte", () => {
      ok(!/data-overlap-ok/.test(arch.html), "data-overlap-ok est encore posé");
      const rects = [...arch.html.matchAll(/<rect id="(boite-\d+)"/g)].map((m) => m[1]);
      const etiquettes = [...arch.html.matchAll(/data-etiquette-de="(boite-\d+)"/g)].map((m) => m[1]);
      ok(rects.length === 3 && etiquettes.length === 6 && etiquettes.every((e) => rects.includes(e)), `${rects.length} boîtes, ${etiquettes.length} étiquettes`);
    });
    // TF-2692 : le chapeau du chapitre (citation sous le titre) s'intercale avant la liste d'attributs d'un composant ; la techno du composant doit
    // toujours sortir sous sa boîte (avant : « React 18 », « FastAPI » devenaient des étiquettes vides dès qu'un chapeau s'écrivait).
    cas("un composant dont le chapitre porte son chapeau garde sa techno sous sa boîte", () => {
      const etiquettes = [...arch.html.matchAll(/data-etiquette-de="[^"]+"[^>]*>([^<]*)</g)].map((m) => m[1]);
      ok(etiquettes.includes("React 18") && etiquettes.includes("FastAPI") && etiquettes.includes("PostgreSQL 16"), `étiquettes : ${JSON.stringify(etiquettes)}`);
    });
    cas("la flèche front → bdd, qui traversait la boîte api en ligne droite, est routée par un couloir", () => {
      const noeuds = [{ id: "front" }, { id: "api" }, { id: "bdd" }];
      const corps = svgBoites(noeuds, [{ de: "front", vers: "bdd" }]);
      ok(/<path d="M/.test(corps) && !/<line /.test(corps), "la flèche est restée droite");
      // le jugement géométrique, indépendant du générateur : aucun point du tracé dans une boîte étrangère
      const rects = [...corps.matchAll(/<rect id="boite-(\d)" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)]
        .map((m) => ({ i: +m[1], x: +m[2], y: +m[3], w: +m[4], h: +m[5] }));
      const traverse = (pts, etrangeres) => {
        for (let k = 0; k + 1 < pts.length; k++) for (let t = 0; t <= 1; t += 0.01) {
          const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t, y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t;
          if (etrangeres.some((r) => x > r.x + 3 && x < r.x + r.w - 3 && y > r.y + 3 && y < r.y + r.h - 3)) return true;
        }
        return false;
      };
      const trace = [...(/<path d="([^"]+)"/.exec(corps)[1]).matchAll(/[ML]([\d.]+),([\d.]+)/g)].map((m) => [+m[1], +m[2]]);
      ok(rects.length === 3, "trois boîtes attendues");
      ok(!traverse(trace, [rects[1]]), "le tracé routé traverse la boîte api");
      // le même jugement sur la flèche droite d'AVANT le remède : il la refuse (le contrôle sait échouer)
      const centre = (r) => [r.x + r.w / 2, r.y + r.h / 2];
      ok(traverse([centre(rects[0]), centre(rects[2])], [rects[1]]), "le jugement géométrique ne refuse pas la flèche droite d'avant");
    });
    cas("un aller et un retour entre les mêmes boîtes courent en parallèle, jamais confondus", () => {
      const corps = svgBoites([{ id: "a" }, { id: "b" }], [{ de: "a", vers: "b" }, { de: "b", vers: "a" }]);
      const lignes = [...corps.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
      ok(lignes.length === 2, `${lignes.length} lignes`);
      ok(Math.abs(lignes[0][1] - lignes[1][1]) >= 10, `écart vertical ${Math.abs(lignes[0][1] - lignes[1][1])} px : les deux flèches se confondent`);
    });
    cas("deux flèches routées qui empruntent le même couloir prennent des voies distinctes", () => {
      const noeuds = ["a", "b", "c", "d", "e", "f"].map((id) => ({ id }));
      const corps = svgBoites(noeuds, [{ de: "a", vers: "c" }, { de: "d", vers: "f" }, { de: "a", vers: "f" }]);
      const chemins = [...corps.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
      ok(chemins.length >= 2 && new Set(chemins).size === chemins.length, `${chemins.length} chemin(s), ${new Set(chemins).size} distinct(s)`);
    });

    // TF-3084 : un nom long s'écrit en entier, sans « … », dans une boîte élargie à sa mesure ; un nom de 24 caractères ou moins ne change rien (boîte de 220 px).
    cas("TF-3084 — svgBoites écrit un nom de 28 caractères en entier, sans « … », dans une boîte plus large que 220 px ; un nom de 24 caractères garde la boîte de 220 px", () => {
      const long = svgBoites([{ id: NOM_LONG }, { id: "client" }], []);
      ok(long.includes(`>${NOM_LONG}</text>`) && !long.includes("…"), `nom coupé : ${(/data-etiquette-de="boite-1"[^>]*>([^<]*)</.exec(long) || [])[1]}`);
      const largeurs = [...long.matchAll(/<rect id="boite-\d" [^>]*width="(\d+)"/g)].map((m) => +m[1]);
      ok(largeurs.length === 2 && largeurs.every((x) => x > 220 && x === largeurs[0]), `largeurs de boîte ${JSON.stringify(largeurs)}`);
      const court = svgBoites([{ id: "a".repeat(24) }, { id: "client" }], []);
      ok(court.includes(`>${"a".repeat(24)}</text>`) && [...court.matchAll(/<rect id="boite-\d" [^>]*width="(\d+)"/g)].every((m) => +m[1] === 220), "un nom de 24 caractères a changé la boîte ou le libellé");
    });

    // ── render_page.py : le critère de TF-2626, aux deux thèmes ───────────────────────────────────
    if (!RENDER_PAGE || !PYTHON) {
      nonJoue.push(`render_page.py : ${!PYTHON ? "aucun interpréteur python" : "introuvable"} — les cas de rendu n'ont PAS tourné`);
    } else {
      const rendre = (html, nom, theme) => {
        const f = join(dossier, nom);
        writeFileSync(f, html, "utf8");
        const r = spawnSync(PYTHON, ["-X", "utf8", RENDER_PAGE, f, "--widths", "390,768,1440", "--theme", theme, "--output", "json"],
          { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 170000 });
        let rapport = null;
        try { rapport = JSON.parse((r.stdout || "").trim()); } catch { /* traité par l'appelant */ }
        return { rapport, stderr: r.stderr || "" };
      };
      const bloquants = (rapport, regle) => Object.entries(rapport.breakpoints || {})
        .flatMap(([largeur, b]) => ((b.issues || {})[regle] || []).map((x) => `${largeur} px — ${x.what || ""} ${x.detail || ""}`.slice(0, 160)));
      let moteurAbsent = false;
      for (const theme of ["clair", "sombre"]) {
        const r = rendre(arch.html, `vue-${theme}.html`, theme);
        if (!r.rapport && moteurDeRenduAbsent(r.stderr)) { moteurAbsent = true; break; }
        cas(`VERT — la vue d'architecture passe render_page.py en thème ${theme} (V1 débordement, V4 chevauchement) à 390, 768 et 1440 px`, () => {
          ok(r.rapport, `aucun JSON lisible : ${r.stderr.split("\n")[0].slice(0, 160)}`);
          const defauts = [...bloquants(r.rapport, "v1_overflow"), ...bloquants(r.rapport, "v4_overlap")];
          ok(r.rapport.verdict === "PASS" && !defauts.length, `verdict ${r.rapport.verdict} — ${defauts.slice(0, 3).join(" | ")}`);
        });
      }
      if (moteurAbsent) nonJoue.push("render_page.py : le moteur de rendu (playwright et son navigateur) est absent de ce poste — les cas de rendu n'ont PAS tourné");
      else {
        // TF-3084 : le nom long ne déborde pas de sa boîte (V4 juge l'étiquette, RT-124) ; sens rouge : la même vue dont la boîte garde 220 px.
        cas("VERT puis ROUGE (TF-3084) — le nom de 28 caractères tient dans sa boîte élargie (V4 vert à 1440 px) ; la même vue à boîtes de 220 px échoue V4", () => {
          const rendre1440 = (html, nom) => {
            const f = join(dossier, nom);
            writeFileSync(f, html, "utf8");
            const r = spawnSync(PYTHON, ["-X", "utf8", RENDER_PAGE, f, "--widths", "1440", "--theme", "clair", "--output", "json"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 170000 });
            try { return JSON.parse((r.stdout || "").trim()); } catch { return null; }
          };
          const vert = rendre1440(longue.html, "vue-nom-long.html");
          ok(vert, "aucun JSON lisible sur la vue au nom long");
          ok(!bloquants(vert, "v4_overlap").length, `V4 refuse le nom long dans sa boîte : ${JSON.stringify(bloquants(vert, "v4_overlap")).slice(0, 200)}`);
          const etroite = longue.html.replaceAll(/(<rect id="boite-\d+" x=")(\d+)(" y="\d+" )width="\d+"/g, (_, a, x, b) => `${a}${x}${b}width="220"`);
          ok(etroite !== longue.html, "la fixture ne mute rien : aucune boîte élargie trouvée");
          const rouge = rendre1440(etroite, "vue-nom-long-etroite.html");
          ok(rouge && bloquants(rouge, "v4_overlap").length > 0, "V4 ne refuse pas le nom long dans une boîte de 220 px : le contrôle ne sait pas échouer");
        });
        // Sens rouge V4 : la même vue, avec la flèche droite d'AVANT le remède (front → bdd à travers api).
        cas("ROUGE — la vue à qui l'on rend la flèche droite qui traverse la boîte api échoue V4", () => {
          const m = [...arch.html.matchAll(/<rect id="boite-(\d)" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)]
            .map((x) => ({ x: +x[2], y: +x[3], w: +x[4], h: +x[5] }));
          const centre = (r) => [r.x + r.w / 2, r.y + r.h / 2];
          const [x1, y1] = centre(m[0]), [x2, y2] = centre(m[2]);
          const fautive = arch.html.replace("<g>", `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#64748B" stroke-width="1.5" marker-end="url(#fl)"><title>front → bdd | droite</title></line>\n      <g>`);
          ok(fautive !== arch.html, "la fixture ne mute rien : aucun groupe de boîte trouvé");
          const r = rendre(fautive, "vue-fautive.html", "clair");
          ok(r.rapport, "aucun JSON lisible sur la vue fautive");
          ok(bloquants(r.rapport, "v4_overlap").some((x) => /TRAVERSE/.test(x)), `V4 ne refuse pas la flèche droite : ${JSON.stringify(bloquants(r.rapport, "v4_overlap")).slice(0, 200)}`);
        });
      }
    }
  }
} finally {
  rmSync(dossier, { recursive: true, force: true, maxRetries: 5 });
}

if (casse.length) {
  console.error("generer-vues (TF-2665, TF-2626) : FAIL\n  - " + casse.join("\n  - "));
  process.exit(1);
}
// Un poste sans python, sans socle ou sans moteur de rendu ne signe PAS un compte : le cliquet du harnais
// (TF-0681) lit « N PASS » et verrait une baisse. Le résumé nomme alors l'absence et ne porte aucun compte,
// comme le banc de coquille sans forge-design — la recette est rendue NON JUGÉE, jamais un échec ni un vert.
const preuve = "vues d'architecture et de modèle de données générées depuis des sources conformes, jugées par check_html.py "
  + "(L25 sommaire, L3 légende des jetons, L10 exemple de lecture sous un tableau de huit lignes — TF-2692), par oracle-filtres-tableau sur un tableau de douze lignes "
  + "(la recherche masque les lignes, témoin d'avant le geste refusé — TF-3415) et la vue d'architecture par render_page.py aux deux thèmes (V1, V4) ; chaque règle prouvée dans ses deux sens";
// TF-3427 (24/12/2026) : le résumé sans compte dit aussi combien de cas rouges ont été joués. Sur la machine hébergée, 16 cas tournaient, dont les témoins
// L25, L3 et L10, et le résumé n'en disait rien : le harnais rangeait la recette parmi celles qui n'ont jamais vu leur contrôle refuser (I6).
console.log(nonJoue.length
  ? `generer-vues (TF-2665, TF-2626) : ${nbCas} cas jugés verts sur ce poste, 0 échec${nbRouges ? `, dont ${nbRouges} cas rouge(s) joué(s), chacun refusé par son contrôle` : ""} — NON JOUÉ : ${nonJoue.join(" ; ")}`
  : `generer-vues (TF-2665, TF-2626) : ${nbCas} PASS, 0 FAIL — ${preuve}`);
