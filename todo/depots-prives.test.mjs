#!/usr/bin/env node
/**
 * depots-prives.test.mjs — un nom de dépôt privé du poste, cité par un lot, est relevé ; les autres noms non
 * (TF-3430, 24/12/2026). Double sens, sur un parc jetable sous le répertoire temporaire, noms INVENTÉS, aucun appel
 * au réseau : la visibilité d'un dépôt est une fonction injectée. Joué par `oracles\self-tests.mjs` (I2).
 *
 *   ROUGE : le nom du dossier d'un dépôt privé, le nom de son dépôt distant et un dépôt sans distant, cités par un
 *           lot, sont relevés, en toute casse et jusque dans un chemin ;
 *   VERT  : une forge déclarée, un dépôt mesuré public, un produit que les tables connaissent, le dossier d'un arbre
 *           lié et un nom collé dans un mot plus long ne sont pas relevés ;
 *   BORNE : une visibilité non mesurée se relève en le disant ; sans parc lisible, rien n'est relevé et rien ne tombe.
 */
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const T = mkdtempSync(join(tmpdir(), "depots-prives-"));
// Tables jetables, désignées AVANT l'import du module : ce banc ne lit jamais les tables du poste.
writeFileSync(join(T, "noms.json"), JSON.stringify({ noms: ["Zorglub"], identifiants: [], sigles: [], pseudonymes: { Zorglub: "Client-A" } }), "utf8");
writeFileSync(join(T, "produits.json"), JSON.stringify({ produits: { "CalculatriceZorglubZAP": "Produit-01", "PlumeTests": { pseudo: "Produit-07", formes: ["PlumeTests"] } } }), "utf8");
process.env.FORGE_NOMS_INTERDITS = join(T, "noms.json");
process.env.FORGE_PRODUITS_PSEUDO = join(T, "produits.json");
const { depotsDuPoste, candidats, aQualifier, messageAQualifier, visibiliteParDefaut } = await import("./depots-prives.mjs");

let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };
const att = (ok, msg) => { if (!ok) throw new Error(msg); };

/** Un dossier de dépôt du parc jetable : un `.git` et sa configuration, sans jamais lancer git. */
const parc = join(T, "parc");
const depot = (nom, adresse = null) => {
  mkdirSync(join(parc, nom, ".git"), { recursive: true });
  writeFileSync(join(parc, nom, ".git", "config"), "[core]\n\tbare = false\n" + (adresse ? `[remote "origin"]\n\turl = ${adresse}\n\tfetch = +refs/heads/*:refs/remotes/origin/*\n` : ""), "utf8");
};
depot("digit-ai-forge-design", "https://github.com/exemple/digit-ai-forge-design.git");   // forge déclarée : nom public
depot("outil-secret", "git@github.com:exemple/outil-secret-distant.git");                  // privé : 2 noms, dossier et distant
depot("bibliotheque-ouverte", "https://github.com/exemple/bibliotheque-ouverte");          // mesuré public
depot("depot-local");                                                                       // sans dépôt distant
depot("CalculatriceZorglubZAP", "https://github.com/exemple/CalculatriceZorglubZAP.git");  // produit connu des tables
depot("plumetests", "https://github.com/exemple/plumetests.git");                          // produit connu sous une autre casse
depot("abc", "https://github.com/exemple/abc.git");                                        // nom de 3 caractères : casse exacte seulement
depot("design");                                                                            // privé, et contenu dans le nom d'une forge déclarée
depot("digit-ai-exercice-du-banc", "git@github.com:exemple/digit-ai-exercice-du-banc.git"); // préfixe de l'écosystème : nom public
// Un arbre lié : son `.git` est un FICHIER qui pointe vers le dépôt principal ; son nom de dossier n'est pas un nom de dépôt.
mkdirSync(join(parc, "_wt-essai-du-banc"), { recursive: true });
mkdirSync(join(parc, "outil-secret", ".git", "worktrees", "_wt-essai-du-banc"), { recursive: true });
writeFileSync(join(parc, "_wt-essai-du-banc", ".git"), `gitdir: ${join(parc, "outil-secret", ".git", "worktrees", "_wt-essai-du-banc")}\n`, "utf8");
mkdirSync(join(parc, "dossier-sans-depot"), { recursive: true });

const appels = [];
const visibilite = (d) => { appels.push(d.github); return d.github === "exemple/bibliotheque-ouverte" ? "public" : d.github === "exemple/abc" ? null : "prive"; };
const formes = (r) => r.map((x) => `${x.forme}:${x.visibilite}`).sort().join(" | ");

try {
  check("le parc est lu sans lancer git : dossiers à `.git`, dépôt distant lu dans la configuration, arbre lié rattaché à son dépôt", () => {
    const d = depotsDuPoste(parc);
    att(d.length === 10, `10 dépôts attendus (9 dossiers et 1 arbre lié), ${d.length}`);
    const lie = d.find((x) => x.dossier === "_wt-essai-du-banc");
    att(lie && lie.arbre_lie === true && lie.github === "exemple/outil-secret-distant", "l'arbre lié n'est pas rattaché au dépôt distant de son dépôt principal : " + JSON.stringify(lie));
    att(!d.some((x) => x.dossier === "dossier-sans-depot"), "un dossier sans `.git` est pris pour un dépôt");
    att(depotsDuPoste(join(T, "absent")).length === 0, "une racine absente ne rend pas une liste vide");
  });

  check("les candidats : ni nom public déclaré, ni nom au préfixe de l'écosystème, ni nom connu des tables (toute casse), ni dossier d'arbre lié", () => {
    const noms = candidats(parc).map((c) => c.nom).sort();
    att(JSON.stringify(noms) === JSON.stringify(["abc", "bibliotheque-ouverte", "depot-local", "design", "outil-secret", "outil-secret-distant"]), "candidats reçus : " + JSON.stringify(noms));
  });

  check("ROUGE — le dossier d'un dépôt privé et son dépôt distant, cités en toute casse et dans un chemin, sont relevés", () => {
    appels.length = 0;
    const r = aQualifier(["Produit-02 - RETOURS - 20261224a.md", "Voir C:\\dev\\outil-secret\\src, puis le dépôt OUTIL-SECRET-DISTANT."], { racine: parc, visibilite });
    att(formes(r) === "outil-secret-distant:prive | outil-secret:prive", "relevé : " + formes(r));
    att(appels.length === 1, `la visibilité d'un même dépôt est mesurée ${appels.length} fois au lieu d'une`);
    const seul = aQualifier(["le dépôt outil-secret-distant, lui seul"], { racine: parc, visibilite });
    att(formes(seul) === "outil-secret-distant:prive", "un nom contenu dans le nom cité est relevé à sa place : " + formes(seul));
  });

  check("ROUGE — un dépôt sans dépôt distant, cité, est relevé sans aucune mesure de visibilité", () => {
    appels.length = 0;
    const r = aQualifier(["le script vit dans depot-local/outils"], { racine: parc, visibilite });
    att(formes(r) === "depot-local:sans_distant", "relevé : " + formes(r));
    att(appels.length === 0, "une visibilité a été mesurée pour un dépôt sans distant");
  });

  check("VERT — forge déclarée, dépôt mesuré public, produit connu des tables, arbre lié, nom collé : rien n'est relevé", () => {
    appels.length = 0;
    const r = aQualifier(["digit-ai-forge-design et bibliotheque-ouverte ; Produit-01 ; des plumetests ; _wt-essai-du-banc ; "
      + "outil-secretement, xoutil-secret, depot-local2 ne sont pas ces dépôts."], { racine: parc, visibilite });
    att(r.length === 0, "relevé à tort : " + formes(r));
    att(JSON.stringify(appels) === JSON.stringify(["exemple/bibliotheque-ouverte"]), "la visibilité est mesurée pour autre chose que le seul nom cité : " + JSON.stringify(appels));
  });

  // Le bruit mesuré le 24/12/2026 sur 615 lots réels : 3 lots relevés, tous pour un nom au préfixe de l'écosystème, dont un
  // nom de domaine lu À L'INTÉRIEUR du nom d'un produit déclaré (« factory.digit-ai.fr »). Aucun n'était un nom à protéger.
  check("VERT — un nom au préfixe de l'écosystème, et un nom privé contenu dans un nom public déclaré, ne sont pas relevés", () => {
    const r = aQualifier(["Voir digit-ai-exercice-du-banc, c:\\dev\\factory.digit-ai.fr et la forge digit-ai-forge-design."], { racine: parc, visibilite });
    att(r.length === 0, "relevé à tort : " + formes(r));
    const seul = aQualifier(["le dépôt design, cité seul"], { racine: parc, visibilite });
    att(formes(seul) === "design:sans_distant", "le même nom privé, cité seul, n'est plus relevé : " + formes(seul));
  });

  check("VERT — un texte qui ne cite aucun dépôt ne déclenche aucune mesure", () => {
    appels.length = 0;
    att(aQualifier(["rien à voir ici", ""], { racine: parc, visibilite }).length === 0 && appels.length === 0, "un texte sans nom de dépôt a déclenché un relevé ou une mesure");
  });

  check("BORNE — un nom de moins de 4 caractères ne se relève qu'à sa casse exacte, et une visibilité non mesurée se dit", () => {
    const r = aQualifier(["le dépôt abc est cité ; ABC et Abc sont des sigles"], { racine: parc, visibilite });
    att(formes(r) === "abc:non_mesuree", "relevé : " + formes(r));
    att(aQualifier(["ABC seul"], { racine: parc, visibilite }).length === 0, "un nom court est relevé sous une autre casse");
  });

  check("BORNE — sans parc lisible, rien n'est relevé et rien ne tombe ; dans un banc, la mesure par défaut n'appelle pas le réseau", () => {
    att(aQualifier(["outil-secret"], { racine: join(T, "absent"), visibilite }).length === 0, "un parc absent relève quelque chose");
    att(visibiliteParDefaut().name === "sansMesure", "dans un banc, la visibilité par défaut n'est pas la mesure sans réseau : " + visibiliteParDefaut().name);
    att(formes(aQualifier(["outil-secret"], { racine: parc })) === "outil-secret:non_mesuree", "sans mesure injectée, un banc ne rend pas « non mesurée »");
  });

  check("le message nomme le lot, les formes et le geste, et se tait quand il n'y a rien", () => {
    const m = messageAQualifier([{ forme: "outil-secret", visibilite: "prive" }, { forme: "depot-local", visibilite: "sans_distant" }], "Produit-02 - RETOURS - 20261224a.md");
    att(m && m.startsWith("[DÉPÔT PRIVÉ À QUALIFIER]") && /outil-secret/.test(m) && /depot-local/.test(m) && /Produit-02 - RETOURS/.test(m) && /TF-3430/.test(m), "message : " + m);
    att(/rôle/.test(m) && /table/.test(m), "le message ne dit pas les 2 issues (un rôle, ou la table) : " + m);
    att(messageAQualifier([], "lot") === null, "un message sans forme n'est pas nul");
  });
} finally { rmSync(T, { recursive: true, force: true }); }

console.log(`\ndepots-prives (TF-3430, double sens) : ${pass} PASS, ${fail} FAIL`
  + (fail ? "" : " — cas rouges : dossier d'un dépôt privé RELEVÉ, dépôt distant RELEVÉ sous une autre casse, dépôt sans distant RELEVÉ"));
process.exit(fail ? 1 : 0);
