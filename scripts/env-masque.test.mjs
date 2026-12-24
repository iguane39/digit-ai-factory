#!/usr/bin/env node
/**
 * env-masque.test.mjs — recette de `env-masque.mjs`, la voie que propose le refus de
 * `oracles\hook-fichiers-env.mjs` (D-106 (b), 29/10/2026).
 *
 * Sens vert : le script rend les clés et chaque valeur masquée (`********`, `<vide>` pour une valeur vide), et
 * la liste des seules clés avec `--cles`. Sens rouge : AUCUNE valeur (ni celle d'une affectation, ni celle d'une
 * clé commentée, ni le texte d'un commentaire libre, ni la ligne d'une valeur sur plusieurs lignes) n'apparaît
 * sur la sortie standard ni sur la sortie d'erreur ; un fichier absent est refusé sans citer de contenu ; un
 * usage faux est refusé. Les fixtures sont FICTIVES, écrites dans un dossier temporaire du poste : aucun vrai
 * `.env` n'est lu. Joué par `oracles\self-tests.mjs` (I2).
 */
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { masquer, valeurDe, valeurDeSecret, nomDeSecret, lireListeLisible, LISTE_CLES_LISIBLES } from "./env-masque.mjs";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "env-masque.mjs");
let pass = 0, fail = 0;
const check = (nom, fn) => { try { fn(); console.log(`  [PASS] ${nom}`); pass++; } catch (e) { console.error(`  [FAIL] ${nom} — ${e.message}`); fail++; } };

// Des valeurs FICTIVES, reconnaissables : si l'une d'elles sort, le script a fui.
const VALEURS = ["sk-fictif-0123456789", "hunter2-fictif", "motdepasse-fictif", "tok-fictif-abc",
  "ligne-secrete-fictive", "valeur-apres-egal-fictive", "cle-sans-espace-fictive"];
const FIXTURE = [
  "# Configuration fictive du produit d'essai",
  `# note libre : l'ancien mot de passe était ${VALEURS[1]}`,
  `API_KEY=${VALEURS[0]}`,
  `export TOKEN="${VALEURS[3]}"`,
  `# DB_PASS=${VALEURS[2]}`,
  "VIDE=",
  "",
  `CLE_SANS_ESPACE=${VALEURS[6]}`,
  `AVEC_ESPACES = ${VALEURS[5]}`,
  `CERT="-----BEGIN FICTIF-----`,
  VALEURS[4],
  `-----END FICTIF-----"`,
].join("\r\n") + "\r\n";

const dossier = mkdtempSync(join(tmpdir(), "env-masque-"));
const fichier = join(dossier, ".env");
writeFileSync(fichier, FIXTURE, "utf8");
const jouer = (...args) => { const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" }); return { code: r.status, out: r.stdout || "", err: r.stderr || "" }; };

try {
  check("vert — masque : les clés sont rendues, chaque valeur devient ********", () => {
    const r = jouer(fichier);
    if (r.code !== 0) throw new Error(`exit ${r.code} : ${r.err}`);
    for (const attendu of ["API_KEY=********", "TOKEN=********", "CLE_SANS_ESPACE=********", "AVEC_ESPACES=********", "CERT=********"]) {
      if (!r.out.split("\n").includes(attendu)) throw new Error(`ligne absente « ${attendu} » :\n${r.out}`);
    }
  });
  check("vert — une valeur vide se dit <vide> (savoir qu'une clé n'est pas renseignée n'est pas un secret)", () => {
    if (!jouer(fichier).out.split("\n").includes("VIDE=<vide>")) throw new Error(jouer(fichier).out);
  });
  check("vert — une clé commentée est masquée comme une clé active ; un commentaire libre devient « # … »", () => {
    const l = jouer(fichier).out.split("\n");
    if (!l.includes("# DB_PASS=********")) throw new Error(`clé commentée non masquée proprement :\n${l.join("\n")}`);
    if (l.filter((x) => x === "# …").length !== 2) throw new Error(`commentaires libres attendus à « # … » :\n${l.join("\n")}`);
  });
  check("vert — --cles : la liste des seules clés actives, sans la clé commentée, dans l'ordre du fichier", () => {
    const r = jouer(fichier, "--cles");
    const attendu = "API_KEY\nTOKEN\nVIDE\nCLE_SANS_ESPACE\nAVEC_ESPACES\nCERT\n";
    if (r.code !== 0 || r.out !== attendu) throw new Error(`exit ${r.code}, sortie :\n${r.out}`);
  });
  check("vert — l'option --cles se place avant ou après le fichier", () => {
    if (jouer("--cles", fichier).out !== jouer(fichier, "--cles").out) throw new Error("sorties différentes");
  });
  check("vert — masquer() est pur : même contenu, même sortie, fins de ligne Windows et BOM admis", () => {
    const a = masquer("﻿A=1\r\nB=2\r\n"), b = masquer("A=1\nB=2\n");
    if (a !== b || a !== "A=********\nB=********\n") throw new Error(JSON.stringify([a, b]));
  });

  // Rouge : aucune valeur ne sort, par aucune voie.
  for (const valeur of VALEURS) {
    check(`rouge — la valeur fictive « ${valeur} » ne sort ni en masque, ni avec --cles, ni sur la sortie d'erreur`, () => {
      for (const args of [[fichier], [fichier, "--cles"]]) {
        const r = jouer(...args);
        if (r.out.includes(valeur) || r.err.includes(valeur)) throw new Error(`fuite avec ${args.slice(1).join(" ") || "le masque"} : ${r.out}${r.err}`);
      }
    });
  }
  check("rouge — la longueur d'une valeur ne se devine pas : deux valeurs de longueurs différentes, même rendu", () => {
    if (masquer("A=x\n") !== masquer("A=une-valeur-tres-longue-et-fictive\n")) throw new Error("rendus différents");
  });
  check("rouge — une ligne qui n'est pas une affectation n'est pas citée : « <ligne non reconnue> »", () => {
    const r = masquer("texte-fictif-brut sans egal\n");
    if (r !== "<ligne non reconnue>\n") throw new Error(r);
  });
  check("rouge — fichier absent : refusé (exit 1), le message cite le chemin donné et rien d'autre", () => {
    const r = jouer(join(dossier, "absent.env"));
    if (r.code !== 1 || !/fichier illisible/.test(r.err) || r.out !== "") throw new Error(`exit ${r.code} ${r.err} ${r.out}`);
  });
  check("rouge — sans fichier, ou une option inconnue : refusé (exit 1) avec l'usage (plusieurs fichiers sont admis depuis TF-3122)", () => {
    for (const args of [[], [fichier, "--tout"]]) {
      const r = jouer(...args);
      if (r.code !== 1 || !/usage/.test(r.err) || r.out !== "") throw new Error(`${args.join(" ")} : exit ${r.code} ${r.err}`);
    }
  });
  // TF-2971 (R-58 du 01/12/2026) : local.settings*.json, appsettings*.json, web.config, *.publishsettings
  const SECRETS_CONFIG = ["cle-chiffrement-fictive-9876", "iv-fictif-5432", "client-secret-fictif-xyz", "mdp-publication-fictif", "texte-noeud-fictif"];
  const fJson = join(dossier, "local.settings.json");
  writeFileSync(fJson, JSON.stringify({ IsEncrypted: false, Values: { CleChiffrement: SECRETS_CONFIG[0], VecteurInit: SECRETS_CONFIG[1], Vide: "", Port: 7071 }, Liste: [SECRETS_CONFIG[2]] }, null, 2));
  const fXml = join(dossier, "Web.config");
  writeFileSync(fXml, `<?xml version="1.0" encoding="utf-8"?>\n<configuration>\n  <!-- ancien secret : ${SECRETS_CONFIG[3]} -->\n  <appSettings>\n    <add key="ClientSecret" value="${SECRETS_CONFIG[2]}" />\n    <add key="Vide" value="" />\n  </appSettings>\n  <motDePasse>${SECRETS_CONFIG[4]}</motDePasse>\n</configuration>\n`);
  const fPub = join(dossier, "Profil.publishsettings");
  writeFileSync(fPub, `<publishData><publishProfile userName="compte" userPWD="${SECRETS_CONFIG[3]}" /></publishData>\n`);
  const fCasse = join(dossier, "appsettings.Development.json");
  writeFileSync(fCasse, "{ // commentaire\n \"Cle\": \"" + SECRETS_CONFIG[0] + "\", }\n");
  check("vert — TF-2971 JSON : la structure se lit, chaque feuille devient \"********\", une chaîne vide \"<vide>\"", () => {
    const r = jouer(fJson);
    const j = JSON.parse(r.out);
    if (r.code !== 0 || j.Values.CleChiffrement !== "********" || j.Values.Vide !== "<vide>" || j.Liste[0] !== "********") throw new Error(r.out.slice(0, 200));
  });
  check("vert — TF-2971 JSON --cles : les chemins pointés des feuilles", () => {
    const r = jouer(fJson, "--cles");
    if (!/^Values\.CleChiffrement$/m.test(r.out) || !/^Liste\[0\]$/m.test(r.out)) throw new Error(r.out);
  });
  check("vert — TF-2971 XML : les attributs et les textes masqués, le commentaire rendu « <!-- … --> »", () => {
    const r = jouer(fXml);
    if (r.code !== 0 || !/key="\*{8}" value="\*{8}"/.test(r.out) || !/value="\(vide\)"/.test(r.out) || !/<motDePasse>\*{8}<\/motDePasse>/.test(r.out) || !/<!-- … -->/.test(r.out)) throw new Error(r.out);
  });
  check("vert — TF-2971 XML --cles : element@attribut et éléments à texte", () => {
    const r = jouer(fXml, "--cles");
    if (!/^add@value$/m.test(r.out) || !/^motDePasse$/m.test(r.out)) throw new Error(r.out);
  });
  check("rouge — TF-2971 JSON illisible (commentaire, virgule finale) : rien n'est rendu", () => {
    const r = jouer(fCasse);
    if (!/JSON illisible/.test(r.out) || r.out.includes(SECRETS_CONFIG[0])) throw new Error(r.out);
  });
  for (const valeur of SECRETS_CONFIG) {
    check(`rouge — TF-2971 la valeur fictive « ${valeur} » ne sort d'aucun fichier de configuration, avec ou sans --cles`, () => {
      for (const f of [fJson, fXml, fPub, fCasse]) for (const args of [[f], [f, "--cles"]]) {
        const r = jouer(...args);
        if ((r.out + r.err).includes(valeur)) throw new Error(`fuite par ${args.join(" ")}`);
      }
    });
  }
  // TF-2990 (05/12/2026) : la fiche d'accès locale — les comptes et les rôles se lisent, les mots de passe ne sortent pas
  const FAUX_MDP = ["FAUX-mdp-demo-0101", "FAUX-mdp-admin-0102", "FAUX-cle-api-0103", "FAUX-jeton-0104"];
  const fFiche = join(dossier, "ACCES-TEST.local.md");
  writeFileSync(fFiche, [
    "> **FICHE LOCALE — elle porte des VALEURS : ignorée par git**", "", "## Comptes de démonstration", "",
    "| Compte | Identifiant | Rôle | Mot de passe | Adresse |", "|---|---|---|---|---|",
    `| démo | \`demo\` | lecteur | \`${FAUX_MDP[0]}\` | https://exemple.invalide/connexion |`,
    `| admin | \`admin\` | administrateur | \`${FAUX_MDP[1]}\` | https://exemple.invalide/admin |`,
    "| vide | `vide` | lecteur |  | https://exemple.invalide/vide |", "| autre | `autre` | lecteur | (non renseignée : AUTRE_PASSWORD) | https://exemple.invalide/autre |",
    "", "## Services", "", "| Service | Clé API | Jeton | Mécanisme |", "|---|---|---|---|", `| api | \`${FAUX_MDP[2]}\` | \`${FAUX_MDP[3]}\` | clé |`, "",
  ].join("\r\n"), "utf8");
  check("vert — TF-2990 fiche d'accès locale : identifiants, rôles et adresses se lisent, les colonnes de secret sont masquées", () => {
    const r = jouer(fFiche);
    const l = r.out.split("\n");
    if (r.code !== 0) throw new Error(`exit ${r.code} : ${r.err}`);
    for (const attendu of ["| démo | `demo` | lecteur | ******** | https://exemple.invalide/connexion |", "| admin | `admin` | administrateur | ******** | https://exemple.invalide/admin |",
      "| vide | `vide` | lecteur | <vide> | https://exemple.invalide/vide |", "| autre | `autre` | lecteur | (non renseignée : AUTRE_PASSWORD) | https://exemple.invalide/autre |",
      "| api | ******** | ******** | ******** |", "## Comptes de démonstration"]) {
      if (!l.includes(attendu)) throw new Error(`ligne absente « ${attendu} » :\n${r.out}`);
    }
  });
  check("vert — TF-2990 fiche d'accès locale --cles : la liste des seuls identifiants (une colonne « Compte » ne prime pas sur « Identifiant »)", () => {
    const r = jouer(fFiche, "--cles");
    if (r.code !== 0 || r.out !== "demo\nadmin\nvide\nautre\n") throw new Error(`exit ${r.code} : ${JSON.stringify(r.out)}`);
  });
  for (const valeur of FAUX_MDP) {
    check(`rouge — TF-2990 la valeur fictive « ${valeur} » ne sort de la fiche d'accès locale ni en masque ni avec --cles, ni sur la sortie d'erreur`, () => {
      for (const args of [[fFiche], [fFiche, "--cles"]]) {
        const r = jouer(...args);
        if ((r.out + r.err).includes(valeur)) throw new Error(`fuite par ${args.join(" ")}`);
      }
    });
  }
  check("rouge — TF-2990 un nom d'en-tête qui contient « cle » sans être une clé (Oracle, Cycle) n'est pas masqué : le masque ne coupe pas ce qu'il n'a pas à couper", () => {
    const f = join(dossier, "ACCES-AUTRE.local.md");
    writeFileSync(f, "| Identifiant | Cycle | Oracle | Clé |\n|---|---|---|---|\n| `u` | mensuel | principal | `FAUX-cle-0105` |\n", "utf8");
    const r = jouer(f);
    if (!r.out.includes("| `u` | mensuel | principal | ******** |") || r.out.includes("FAUX-cle-0105")) throw new Error(r.out);
  });

  // TF-3122 (07/12/2026) : plusieurs fichiers en un appel, et --cle <NOM> : les seuls fichiers qui portent la clé, jamais une valeur
  const VALEUR_AUTRE = "valeur-autre-fictive-77";
  const fAutre = join(dossier, "autre.env");
  writeFileSync(fAutre, `AUTRE_CLE=${VALEUR_AUTRE}\nAPI_KEYS=${VALEUR_AUTRE}\n`, "utf8");
  check("vert — TF-3122 plusieurs fichiers en un appel : un en-tête « ## <chemin> » puis le rendu masqué de chacun", () => {
    const r = jouer(fichier, fAutre);
    if (r.code !== 0 || !r.out.includes(`## ${fichier}\n`) || !r.out.includes(`## ${fAutre}\n`) || !r.out.includes("API_KEY=********") || !r.out.includes("AUTRE_CLE=********")) throw new Error(`exit ${r.code} : ${r.out} ${r.err}`);
  });
  check("vert — TF-3122 un seul fichier : sortie inchangée, sans en-tête", () => {
    if (jouer(fichier).out.includes("## ")) throw new Error("en-tête sur un fichier seul");
  });
  check("vert — TF-3122 --cle API_KEY : les seuls fichiers qui portent la clé (clé exacte : « API_KEYS » d'un autre fichier ne compte pas)", () => {
    const r = jouer(fichier, fAutre, fJson, "--cle", "API_KEY");
    if (r.code !== 0 || r.out !== `${fichier}\n`) throw new Error(`exit ${r.code} : ${JSON.stringify(r.out)}`);
  });
  check("vert — TF-3122 --cle trouve la clé d'un JSON par son dernier segment et celle d'un XML par son attribut ; l'option se place avant les fichiers", () => {
    const r = jouer("--cle", "CleChiffrement", fichier, fJson);
    if (r.code !== 0 || r.out !== `${fJson}\n`) throw new Error(`JSON : exit ${r.code} : ${JSON.stringify(r.out)}`);
    const x = jouer(fXml, fichier, "--cle", "value");
    if (x.code !== 0 || x.out !== `${fXml}\n`) throw new Error(`XML : exit ${x.code} : ${JSON.stringify(x.out)}`);
  });
  check("rouge — TF-3122 une clé seulement commentée (DB_PASS) ne compte pas comme portée", () => {
    const r = jouer(fichier, fAutre, "--cle", "DB_PASS");
    if (r.code !== 0 || r.out !== "") throw new Error(`exit ${r.code} : ${JSON.stringify(r.out)}`);
    if (!/aucun des 2 fichier\(s\) ne porte la clé DB_PASS/.test(r.err)) throw new Error(r.err);
  });
  check("rouge — TF-3122 aucune valeur ne sort de --cle ni de l'appel multiple, ni sur la sortie d'erreur", () => {
    for (const args of [[fichier, fAutre, fJson, "--cle", "API_KEY"], [fichier, fAutre, fJson, "--cle", "AUTRE_CLE"], [fichier, fAutre, fJson], [fichier, fAutre, fJson, "--cles"], [fichier, "--cle", "ABSENTE"]]) {
      const r = jouer(...args);
      for (const v of [...VALEURS, VALEUR_AUTRE, ...SECRETS_CONFIG]) if ((r.out + r.err).includes(v)) throw new Error(`fuite de « ${v} » avec ${args.slice(-2).join(" ")}`);
    }
  });
  check("rouge — TF-3122 un fichier illisible parmi d'autres : exit 1, les autres sont rendus, le message ne cite que le chemin", () => {
    const r = jouer(fichier, join(dossier, "absent.env"), fAutre);
    if (r.code !== 1 || !/fichier illisible/.test(r.err) || !r.out.includes("AUTRE_CLE=********") || !r.out.includes("API_KEY=********")) throw new Error(`exit ${r.code} ${r.err} ${r.out}`);
  });
  check("rouge — TF-3122 --cle sans nom, --cle avec --cles, ou --cle sans fichier : refusé (exit 1) avec l'usage", () => {
    for (const args of [[fichier, "--cle"], [fichier, "--cle", "--cles"], [fichier, "--cle", "A", "--cles"], ["--cle", "A"]]) {
      const r = jouer(...args);
      if (r.code !== 1 || !/usage/.test(r.err) || r.out !== "") throw new Error(`${args.join(" ")} : exit ${r.code} ${r.err}`);
    }
  });

  // TF-3266 (18/12/2026) : un document Markdown de secrets (valeurs avant et après rotation) — cellules de tableau, lignes de blocs de code,
  // couples clé-valeur, codes en ligne. Les fausses valeurs sont ASSEMBLÉES à l'exécution (aucun jeton en clair dans le fichier) et ne portent
  // aucun préfixe de clé connu.
  const Produit-94 = (...p) => p.join("");
  const MD = {
    avant: Produit-94("Av", "-", "7Kq", "!x", "Zp2"), apres: Produit-94("Ap", "#", "9Lm", "$w", "Rt4"), sql: Produit-94("Sq1", "_", "Lp", "%", "8vN3"),
    cle: Produit-94("kJ3h", "G7fD", "s9Qw", "E2rT", "y6U1", "iO8p"), env: Produit-94("Val", "Env", "-", "4412", "x"), cmd: Produit-94("Cm", "d@", "5Rt", "q9"),
    json: Produit-94("Js", "on", "-", "7788", "zz"), prose: Produit-94("Pr", "os", "e&", "3Kd", "9"), code: Produit-94("Cod", "e1", "!", "Q7", "wx"),
    conn: Produit-94("Cn", "9", "$", "xy", "Z12"), pas: Produit-94("pas", "-", "de", "-", "secret"),
  };
  const fMd = join(dossier, "SECRETS-ROTATION.md");
  writeFileSync(fMd, [
    "# Procédure de rotation (fictive)", "", "La rotation remplace les valeurs de la colonne « avant » par celles de la colonne « après ».", "",
    "| Compte | Avant rotation | Après rotation | Rôle |", "|---|---|---|---|",
    `| powerbi | \`${MD.avant}\` | \`${MD.apres}\` | lecteur |`, `| sql-qualification | ${MD.sql} | (non renseignée : SQL_QUAL) | écriture |`, "| vide |  |  | lecteur |", "",
    "| Nom | Valeur | Commentaire |", "|---|---|---|", `| clé de stockage | ${MD.cle} | à retirer |`, `| url | https://exemple.invalide/api | publique |`,
    `| branche | main | sans secret |`, "",
    "Étapes :", "", "```bash", "# poser les valeurs avant la rotation", `export DB_PASSWORD=${MD.env}`, `API_TOKEN: ${MD.json}`,
    `az keyvault secret set --name sql --value ${MD.cmd}`, "node scripts/rotation.mjs --verbose", `PORT=8080`, "```", "",
    "```json", "{", `  "motDePasse": "${MD.json}",`, `  "mode": "test"`, "}", "```", "",
    `- mot de passe : ${MD.prose}`, `- Référence : \`$\{DB_PASSWORD\}\` et \`${MD.code}\`, commande \`node scripts/env-masque.mjs <fichier>\`.`,
    `- Jeton = ${MD.pas}`, `Connexion : Server=sql01;Database=app;Password=${MD.conn};`, "", "Fin du document.", "",
  ].join("\r\n"), "utf8");
  const rMd = jouer(fMd);
  check("rouge — TF-3266 aucune valeur d'un document Markdown de secrets ne sort (tableaux, blocs de code, couples clé-valeur, code en ligne, prose clé : valeur), ni sur la sortie d'erreur", () => {
    if (rMd.code !== 0) throw new Error(`exit ${rMd.code} : ${rMd.err}`);
    for (const [n, v] of Object.entries(MD)) if (n !== "pas" && (rMd.out + rMd.err).includes(v)) throw new Error(`fuite de la valeur « ${n} » :\n${rMd.out}`);
    if ((rMd.out + rMd.err).includes(MD.pas)) throw new Error(`fuite de la valeur d'un couple « Jeton = » en prose :\n${rMd.out}`);
  });
  check("rouge — TF-3266 aucune valeur ne sort non plus avec --cles", () => {
    const r = jouer(fMd, "--cles");
    for (const v of Object.values(MD)) if ((r.out + r.err).includes(v)) throw new Error(`fuite avec --cles :\n${r.out}`);
  });
  check("vert — TF-3266 la structure du document se lit : titres, prose, en-têtes, comptes, rôles, adresses, clés, références et commandes sans secret", () => {
    const l = rMd.out.split("\n");
    for (const attendu of ["# Procédure de rotation (fictive)", "| Compte | Avant rotation | Après rotation | Rôle |", "| powerbi | ******** | ******** | lecteur |",
      "| sql-qualification | ******** | (non renseignée : SQL_QUAL) | écriture |", "| vide |  |  | lecteur |", "| url | https://exemple.invalide/api | publique |",
      "| branche | main | sans secret |", "| clé de stockage | ******** | à retirer |", "```bash", "export DB_PASSWORD=********", "API_TOKEN: ********",
      "node scripts/rotation.mjs --verbose", "PORT=********", `  "motDePasse": "********",`, "- mot de passe : ********", "- Jeton = ********", "Connexion : Server=sql01;Database=app;Password=********;", "Fin du document."]) {
      if (!l.includes(attendu)) throw new Error(`ligne absente « ${attendu} » :\n${rMd.out}`);
    }
    if (!rMd.out.includes("`${DB_PASSWORD}`") || !rMd.out.includes("`node scripts/env-masque.mjs <fichier>`")) throw new Error(`référence ou commande sans secret masquée :\n${rMd.out}`);
  });
  check("vert — TF-3266 --cles d'un document Markdown : les seules clés des couples clé-valeur", () => {
    const r = jouer(fMd, "--cles");
    if (r.code !== 0 || r.out !== "DB_PASSWORD\nAPI_TOKEN\nPORT\nmotDePasse\nmode\nmot de passe\nJeton\n") throw new Error(`exit ${r.code} : ${JSON.stringify(r.out)}`);
  });
  check("vert — TF-3266 un Markdown ordinaire passé au script reste lisible : prose, tableau, bloc de code sans secret", () => {
    const f = join(dossier, "NOTES.md");
    const brut = ["# Notes", "", "Un paragraphe ordinaire sur la recette.", "", "| Fichier | Rôle |", "|---|---|", "| scripts/env-masque.mjs | masque |", "",
      "```bash", "node oracles/self-tests.mjs --seulement env-masque", "git status --short", "```", ""].join("\n");
    writeFileSync(f, brut, "utf8");
    const r = jouer(f);
    if (r.code !== 0 || r.out !== brut) throw new Error(`exit ${r.code} : ${r.out}`);
  });
  check("rouge — TF-3266 le remède passe : la valeur d'une cellule de tableau dont l'en-tête dit « mot de passe » ou « clé » est masquée même quand elle n'a pas la forme d'un secret", () => {
    const f = join(dossier, "SECRETS-COURT.md");
    writeFileSync(f, "| Compte | Mot de passe | Clé |\n|---|---|---|\n| u | simple | autre |\n", "utf8");
    const r = jouer(f);
    if (r.out.includes("simple") || r.out.includes("autre") || !r.out.includes("| u | ******** | ******** |")) throw new Error(r.out);
  });

  // ---- D-303 (a) du 24/12/2026 — `--valeur <CLE>` : LA SEULE VOIE DE LECTURE EN CLAIR -----------------------------
  // Le porteur ouvre la lecture en clair d'une LISTE FERMÉE de clés sans secret par nature (NODE_PATH, PATH, PORT,
  // NODE_ENV, LOG_LEVEL), écrite et datée au pilot. Sens vert : une clé de la liste rend sa valeur. Sens rouge : toute
  // autre clé est refusée sans qu'aucune valeur sorte ; une clé au nom de secret n'entre pas dans la liste, même
  // ajoutée à la main ; une valeur à forme de secret reste masquée, même sous une clé de la liste.
  const VALEUR_INTERDITE = "tok-fictif-jamais-rendu-303";
  const envLisible = join(dossier, "lisible.env");
  writeFileSync(envLisible, [
    "# chemins du produit d'essai",
    "NODE_PATH=C:\\outils\\node_modules",
    'export PORT="8080"',
    "NODE_ENV=production # mode du service",
    "LOG_LEVEL='debug'",
    "LOG_LEVEL=info",
    "# PATH=C:\\ancien",
    `API_KEY=${VALEUR_INTERDITE}`,
    `SECRET_PORT=${VALEUR_INTERDITE}`,
  ].join("\n") + "\n", "utf8");
  const CLES_DECIDEES = ["NODE_PATH", "PATH", "PORT", "NODE_ENV", "LOG_LEVEL"];
  check("vert — --valeur NODE_PATH rend en clair la valeur d'une clé de la liste fermée (D-303 (a))", () => {
    const r = jouer(envLisible, "--valeur", "NODE_PATH");
    if (r.code !== 0 || r.out !== "C:\\outils\\node_modules\n") throw new Error(`exit ${r.code}, sortie « ${r.out} », erreur « ${r.err} »`);
  });
  check("vert — --valeur : guillemets ôtés, « export » admis, commentaire de fin de ligne ôté, dernière affectation retenue", () => {
    const lu = Object.fromEntries(["PORT", "NODE_ENV", "LOG_LEVEL"].map((k) => [k, jouer(envLisible, "--valeur", k)]));
    for (const [k, attendu] of [["PORT", "8080\n"], ["NODE_ENV", "production\n"], ["LOG_LEVEL", "info\n"]]) {
      if (lu[k].code !== 0 || lu[k].out !== attendu) throw new Error(`${k} : exit ${lu[k].code}, sortie « ${lu[k].out} », attendu « ${attendu} »`);
    }
  });
  check("vert — --valeur : une clé de la liste absente du fichier, ou seulement rangée en commentaire, ne rend rien et le dit (exit 0)", () => {
    const r = jouer(envLisible, "--valeur", "PATH");
    if (r.code !== 0 || r.out !== "" || !/aucune affectation active/.test(r.err)) throw new Error(`exit ${r.code}, sortie « ${r.out} », erreur « ${r.err} »`);
    if (r.err.includes("ancien")) throw new Error("la valeur de la clé commentée est citée sur la sortie d'erreur");
  });
  check("vert — --valeur se place avant ou après le fichier, et plusieurs fichiers reçoivent chacun leur en-tête", () => {
    if (jouer("--valeur", "PORT", envLisible).out !== "8080\n") throw new Error("option placée avant le fichier : valeur non rendue");
    const autre = join(dossier, "autre.env");
    writeFileSync(autre, "PORT=9090\n", "utf8");
    const r = jouer(envLisible, autre, "--valeur", "PORT");
    if (r.code !== 0 || r.out !== `## ${envLisible}\n8080\n\n## ${autre}\n9090\n`) throw new Error(`exit ${r.code}, sortie :\n${r.out}`);
  });
  for (const cle of ["API_KEY", "SECRET_PORT", "TOKEN", "DATABASE_URL", "INCONNUE"]) {
    check(`rouge — --valeur ${cle} est refusée : exit 1, sortie standard vide, aucune valeur sur aucune sortie`, () => {
      const r = jouer(envLisible, "--valeur", cle);
      if (r.code !== 1 || r.out !== "") throw new Error(`exit ${r.code}, sortie « ${r.out} »`);
      if ((r.out + r.err).includes(VALEUR_INTERDITE)) throw new Error("la valeur d'une clé refusée est sortie");
      if (!/liste ferm[ée]e/.test(r.err)) throw new Error(`le refus ne nomme pas la liste fermée : ${r.err}`);
    });
  }
  check("rouge — le refus nomme le fichier de la liste et ses 5 clés, pour que la session sache quoi demander", () => {
    const r = jouer(envLisible, "--valeur", "API_KEY");
    const manquantes = ["CLES-ENV-LISIBLES.json", ...CLES_DECIDEES].filter((x) => !r.err.includes(x));
    if (manquantes.length) throw new Error(`absents du message : ${manquantes.join(", ")}`);
  });
  check("rouge — --valeur exige un nom de clé, et ne se combine ni avec --cles ni avec --cle", () => {
    for (const args of [[envLisible, "--valeur"], [envLisible, "--valeur", "PORT", "--cles"], [envLisible, "--valeur", "PORT", "--cle", "PORT"], ["--valeur", "PORT"]]) {
      const r = jouer(...args);
      if (r.code !== 1 || r.out !== "" || !/^usage/.test(r.err)) throw new Error(`${args.slice(1).join(" ")} : exit ${r.code}, sortie « ${r.out} »`);
    }
  });
  check("rouge — --valeur ne lit qu'un fichier d'environnement : un .json est refusé sans rien rendre", () => {
    const f = join(dossier, "local.settings.json");
    writeFileSync(f, JSON.stringify({ Values: { NODE_PATH: "valeur-json-fictive" } }), "utf8");
    const r = jouer(f, "--valeur", "NODE_PATH");
    if (r.code !== 1 || r.out !== "" || (r.out + r.err).includes("valeur-json-fictive")) throw new Error(`exit ${r.code}, sortie « ${r.out} », erreur « ${r.err} »`);
  });
  check("rouge — une valeur à forme de secret est masquée même sous une clé de la liste (adresse à identifiants, longue suite opaque)", () => {
    // Valeurs ASSEMBLÉES à l'exécution : un faux jeton écrit en clair dans une source se fait refuser à l'envoi par l'hébergeur.
    const opaque = "a1B2".repeat(12), adresse = ["https://", "compte", ":", "motdepasse", "@hote.exemple/chemin"].join("");
    const f = join(dossier, "piege.env");
    writeFileSync(f, `NODE_PATH=${opaque}\nPATH=${adresse}\nPORT=3000\n`, "utf8");
    for (const [k, v] of [["NODE_PATH", opaque], ["PATH", adresse]]) {
      const r = jouer(f, "--valeur", k);
      if (r.code !== 0 || r.out !== "********\n" || (r.out + r.err).includes(v)) throw new Error(`${k} : exit ${r.code}, sortie « ${r.out.replace(v, "<valeur>")} »`);
      if (!/forme de secret/.test(r.err)) throw new Error(`${k} : le masquage n'est pas dit sur la sortie d'erreur`);
    }
    if (jouer(f, "--valeur", "PORT").out !== "3000\n") throw new Error("une valeur ordinaire du même fichier n'est plus rendue");
    if (valeurDeSecret("C:\\outils\\node_modules;C:\\Users\\poste\\AppData\\Roaming\\npm\\node_modules") || valeurDeSecret("/usr/local/lib/node_modules:/opt/outils/lib/node_modules/commun")) {
      throw new Error("un chemin ordinaire est pris pour un secret : NODE_PATH ne se lirait plus");
    }
  });
  check("rouge — une clé au nom de secret n'entre jamais dans la liste : la liste qui en porte une est refusée EN ENTIER", () => {
    for (const k of ["API_KEY", "TOKEN", "CLIENT_SECRET", "DB_PASSWORD", "DATABASE_URL", "SMTP_USER", "APIKEY", "PRIVATE_PEM"]) {
      if (!nomDeSecret(k)) throw new Error(`« ${k} » n'est pas reconnue comme un nom de secret`);
    }
    for (const k of CLES_DECIDEES) if (nomDeSecret(k)) throw new Error(`la clé décidée « ${k} » est prise pour un nom de secret`);
    const piegee = lireListeLisible("liste-jetable.json", () => JSON.stringify({ cles: ["PORT", "API_KEY"] }));
    if (piegee.cles.length !== 0 || !piegee.motif) throw new Error(`liste piégée acceptée : ${JSON.stringify(piegee)}`);
    for (const contenu of ["{", JSON.stringify({ cles: "PORT" }), JSON.stringify({ cles: ["PORT", 12] }), JSON.stringify({ cles: ["port manquant"] })]) {
      const l = lireListeLisible("liste-jetable.json", () => contenu);
      if (l.cles.length !== 0 || !l.motif) throw new Error(`liste malformée acceptée : ${contenu}`);
    }
    const saine = lireListeLisible("liste-jetable.json", () => JSON.stringify({ cles: ["PORT", "NODE_ENV"] }));
    if (saine.cles.join(",") !== "PORT,NODE_ENV" || saine.motif) throw new Error(`liste saine refusée : ${JSON.stringify(saine)}`);
  });
  check("vert — la liste du pilot est celle de la décision, et elle seule : une clé de plus se décide (D-303)", () => {
    const liste = lireListeLisible();
    if (liste.motif) throw new Error(`liste du pilot refusée : ${liste.motif}`);
    if ([...liste.cles].sort().join(",") !== [...CLES_DECIDEES].sort().join(",")) throw new Error(`liste lue : ${liste.cles.join(", ")}`);
    const brut = JSON.parse(readFileSync(LISTE_CLES_LISIBLES, "utf8"));
    if (!/^D-303/.test(String(brut.decision || "")) || !/^\d{4}-\d{2}-\d{2}$/.test(String(brut.date || ""))) throw new Error("la liste ne dit ni sa décision ni sa date");
  });
  check("vert — valeurDe : pure, la dernière affectation active l'emporte, une valeur sur plusieurs lignes n'est pas rendue", () => {
    if (valeurDe("A=1\nA=2\n# A=3\n", "A") !== "2") throw new Error("dernière affectation active non retenue");
    if (valeurDe("B=1\n", "A") !== undefined) throw new Error("clé absente : attendu undefined");
    if (valeurDe('A="début\nsuite"\n', "A") !== null) throw new Error("valeur sur plusieurs lignes : attendu null");
    if (valeurDe("A=\n", "A") !== "") throw new Error("valeur vide : attendu chaîne vide");
    if (valeurDe(String.fromCharCode(0xfeff) + "A=1\r\nB=2\r\n", "A") !== "1") throw new Error("BOM ou fins de ligne Windows : la première clé du fichier n'est plus lue");
  });
} finally { rmSync(dossier, { recursive: true, force: true }); }

console.log(`\nenv-masque : ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
