#!/usr/bin/env node
/**
 * oracle-lot-retours.test.mjs — le juge de la forme d'un lot, dans les DEUX sens (TF-0597).
 *
 * Ce module est la SOURCE des règles jouées à deux endroits : chez le produit avant la remise,
 * et à la porte du pilot à l'ingestion. Un défaut ici se paie donc deux fois, et une règle qui
 * accuse à tort se fait désactiver des deux côtés — d'où le soin mis aux cas VERTS, qui sont la
 * moitié du contrôle et non sa décoration.
 *
 * Le premier jet de ce module est lui-même une raison d'écrire ces cas : il destructurait huit
 * positions dans le mauvais ordre, et affichait « section « un verdict de généralisation »
 * absente » — un message qui nommait la SUBSTANCE attendue comme si c'était le titre de la
 * section, donc un remède qui envoyait le lecteur créer une section au mauvais nom.
 */
import { verifier, dateDuLot, SEUILS } from "./oracle-lot-retours.mjs";
import { allouerIndice } from "../scripts/allouer-indice.mjs";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

let pass = 0, echec = 0;
const check = (nom, fn) => {
  try { fn(); console.log(`  [PASS] ${nom}`); pass++; }
  catch (e) { console.log(`  [FAIL] ${nom} — ${e.message}`); echec++; }
};
const lot = (n) => `PROD - RETOURS - ${n}.md`;
const R45 = "## Remarques restées au produit\n\n| x | y |\n|---|---|\n| une remarque | généralisable : oui |\n";
const R46 = "## Retours sur les documents produits\n\n| doc | gd-fiche-securite 1.0.0 | section absente |\n";
const constat = (r, regle) => r.constats.find((c) => c.regle === regle);

console.log("oracle-lot-retours — la forme d'un lot, jugée avant la remise (TF-0597)\n");

// ---- Les deux sens de chaque règle -----------------------------------------------------------
check("verte — les deux sections présentes et substantielles : PASS", () => {
  const r = verifier(lot("20260824a"), `# lot\n\n${R45}\n${R46}`);
  if (r.verdict !== "PASS") throw new Error(`verdict ${r.verdict} — ${JSON.stringify(r.constats)}`);
});

check("verte — les deux DÉCLARATIONS d'absence valent réponse (loi n° 3)", () => {
  const r = verifier(lot("20260824a"),
    "# lot\n\n## Remarques restées au produit\n\nAucune remarque n'est restée au produit.\n\n" +
    "## Retours sur les documents produits\n\nAucun document produit depuis un gabarit sur ce lot.\n");
  if (r.verdict !== "PASS") throw new Error(`une section qui déclare « rien à dire » doit PASSER — ${JSON.stringify(r.constats)}`);
});

// TF-1358 (26/09/2026) — LOT-DATE : le lot du 24/09 nommé « 20260925a », à la date d'un jour à venir.
check("rouge LOT-DATE — un lot nommé d'un jour À VENIR est refusé, et le remède nomme le jour qui juge", () => {
  const r = verifier(lot("20260925a"), `# lot\n\n${R45}\n${R46}`, { aujourdhui: "20260924" });
  const c = r.constats.find((x) => x.regle === "LOT-DATE");
  if (r.verdict !== "FAIL" || !c || c.statut !== "FAIL") throw new Error(`verdict ${r.verdict}, LOT-DATE ${c && c.statut}`);
  if (!/20260924/.test(c.remede)) throw new Error("le remède ne nomme pas le jour d'écriture");
});
check("verte LOT-DATE — le même lot, nommé du jour qui le juge, passe", () => {
  const r = verifier(lot("20260924a"), `# lot\n\n${R45}\n${R46}`, { aujourdhui: "20260924" });
  const c = r.constats.find((x) => x.regle === "LOT-DATE");
  if (r.verdict !== "PASS" || !c || c.statut !== "PASS") throw new Error(`verdict ${r.verdict}, LOT-DATE ${c && c.statut}`);
});
// TF-2681 (16/11/2026) — le 28e lot d'un jour : après « z », l'allocateur propose « za », « zb »… ; le juge lisait
// « 20261115zb » comme sans date (SANS_OBJET : la forme n'était pas jugée). Il le juge comme une lettre simple.
check("rouge TF-2681 — un lot à double suffixe est JUGÉ (date lue, règles jouées), pas SANS_OBJET", () => {
  const r = verifier(lot("20261115zb"), `# lot\n\n${R45}\n${R46}`, { aujourdhui: "20261115" });
  if (r.verdict === "SANS_OBJET") throw new Error(`verdict SANS_OBJET : ${JSON.stringify(r.constats.map((c) => c.message))}`);
  if (r.date !== "20261115") throw new Error(`date lue « ${r.date} » au lieu de 20261115`);
  const c = r.constats.find((x) => x.regle === "LOT-DATE");
  if (!c || c.statut !== "PASS") throw new Error(`LOT-DATE ${c && c.statut}`);
});
check("verte TF-2681 — un lot à double suffixe qui manque une section est REFUSÉ comme un lot à lettre simple (la forme est jugée)", () => {
  const r = verifier(lot("20261115zb"), `# lot\n\n${R46}`, { aujourdhui: "20261115" });
  const c = constat(r, "R-45");
  if (r.verdict !== "FAIL" || !c || c.statut !== "FAIL") throw new Error(`verdict ${r.verdict}, R-45 ${c && c.statut}`);
});
check("TF-2681 — dateDuLot lit le double suffixe du .md et du sidecar, et ne lit toujours pas « z » + 2 lettres", () => {
  if (dateDuLot("PROD - RETOURS - 20261115za.md") !== "20261115") throw new Error("date du .md à double suffixe non lue");
  if (dateDuLot("PROD - RETOURS - 20261115zb.tf.jsonl") !== "20261115") throw new Error("date du sidecar à double suffixe non lue");
  if (dateDuLot("PROD - RETOURS - 20261115zb.normalise.tf.jsonl") !== "20261115") throw new Error("date du sidecar normalisé non lue");
  if (dateDuLot("PROD - RETOURS - 20261115abc.md") !== null) throw new Error("un triple suffixe est lu comme un lot");
});
check("TF-2681 — le nom proposé par l'allocateur pour le 28e lot est jugé par l'oracle de lot (les deux outils s'accordent)", () => {
  const d = mkdtempSync(join(tmpdir(), "lot-28e-"));
  try {
    for (const l of "abcdefghijklmnopqrstuvwxyz") writeFileSync(join(d, `PROD - RETOURS - 20261115${l}.md`), "x", "utf8");
    const indice = allouerIndice({ dossier: d, prefixe: "PROD - RETOURS - ", jour: "20261115", extension: ".md" });
    const r = verifier(lot(`20261115${indice}`), `# lot\n\n${R45}\n${R46}`, { aujourdhui: "20261115" });
    if (indice !== "za") throw new Error(`l'allocateur propose « ${indice} » au lieu de « za »`);
    if (r.verdict === "SANS_OBJET") throw new Error("le juge ne lit pas le nom que l'allocateur propose");
  } finally { rmSync(d, { recursive: true, force: true }); }
});
check("rouge — section R-45 absente : FAIL, et le remède nomme LE TITRE de la section", () => {
  const r = verifier(lot("20260824a"), `# lot\n\n${R46}`);
  const c = constat(r, "R-45");
  if (c.statut !== "FAIL") throw new Error(`statut ${c.statut}`);
  if (!/« Remarques restées au produit »/.test(c.message)) throw new Error("le message ne nomme pas la section attendue");
  if (!/## Remarques restées au produit/.test(c.remede || "")) throw new Error("le remède ne donne pas le titre EXACT à écrire — c'est le défaut du premier jet");
  if (!/aucune remarque n'est restée au produit/i.test(c.remede)) throw new Error("le remède ne dit pas quoi faire quand il n'y a rien à dire");
});

check("rouge — section R-46 absente : FAIL, et le remède nomme LE TITRE de la section", () => {
  const r = verifier(lot("20260824a"), `# lot\n\n${R45}`);
  const c = constat(r, "R-46");
  if (c.statut !== "FAIL") throw new Error(`statut ${c.statut}`);
  if (!/## Retours sur les documents produits/.test(c.remede || "")) throw new Error("le remède ne donne pas le titre EXACT à écrire");
});

// TF-1430 (28/09/2026) — LE REMÈDE NOMME LE GABARIT CANONIQUE, JAMAIS L'ALIAS DE TRANSITION. Il
// nommait `forge\retours\RETOURS-FORGES.md`, alias périmé chez tout produit qui porte aussi la cible
// canonique (TF-0881) : le lot du 28/09 rédigé d'après lui est parti sans classe et hors du sas. Le
// nom attendu se LIT au contrat d'héritage, jamais recopié ici : un renommage futur y fera rougir.
{
  const { readFileSync, existsSync } = await import("node:fs");
  const { join, dirname } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const PILOT = join(dirname(fileURLToPath(import.meta.url)), "..");
  const contrat = JSON.parse(readFileSync(join(PILOT, "gabarits", "HERITAGE.json"), "utf8"));
  // TF-1821 : le gabarit voyage en RELAIS (`gabarits/GABARIT-LOT-RELAIS.md`) ; l'artefact se trouve
  // par son alias de transition, et le gabarit vivant par le chemin que le relais nomme.
  const gabarit = contrat.artefacts.find((a) => a.alias_accepte === "forge/retours/RETOURS-FORGES.md");
  const gabaritVivant = (src) => {
    const texte = readFileSync(join(PILOT, src), "utf8");
    const vers = (/`(gabarits\/[^`]+\.md)`/.exec(texte) || [])[1];
    return vers && vers !== src ? vers : src;
  };
  const cheminDuRemede = (remede) => ((/Gabarit : (\S+)/.exec(remede || "") || [])[1] || "").split("\\").join("/");

  check("rouge TF-1430 — le remède de R-45 nomme la cible CANONIQUE du contrat d'héritage, jamais son alias de transition", () => {
    const c = constat(verifier(lot("20260928a"), `# lot\n\n${R46}`), "R-45");
    if (!gabarit || !gabarit.alias_accepte) throw new Error("le contrat ne déclare plus le gabarit et son alias : la recette ne sait plus quoi comparer");
    const nomme = cheminDuRemede(c.remede);
    if (nomme === gabarit.alias_accepte) throw new Error(`le remède envoie encore vers l'alias périmé ${nomme}`);
    if (nomme !== gabarit.cible) throw new Error(`le remède nomme « ${nomme} », le contrat déclare « ${gabarit.cible} »`);
  });

  check("remède joué TF-1430 — le gabarit nommé porte la section demandée, et le lot qui l'ajoute comme le remède le dit PASSE", () => {
    const c = constat(verifier(lot("20260928a"), `# lot\n\n${R46}`), "R-45");
    const source = contrat.artefacts.find((a) => a.cible === cheminDuRemede(c.remede));
    if (!source) throw new Error("le chemin nommé par le remède n'est la cible d'aucun artefact du contrat");
    const vivant = gabaritVivant(source.source);
    const texteGabarit = readFileSync(join(PILOT, vivant), "utf8");
    const titre = (/« (## [^»]+?) »/.exec(c.remede) || [])[1];
    const rien = (/L'écrire : « ([^»]+?) »/.exec(c.remede) || [])[1];
    if (!titre || !existsSync(join(PILOT, vivant)) || !texteGabarit.split(/\r?\n/).includes(titre)) throw new Error(`le gabarit ${vivant} (atteint depuis ${source.source}) ne porte pas le titre « ${titre} » que le remède fait écrire`);
    const r = verifier(lot("20260928a"), `# lot\n\n${titre}\n\n${rien}.\n\n${R46}`);
    if (constat(r, "R-45").statut !== "PASS") throw new Error(`le lot corrigé selon le remède reste en défaut : ${JSON.stringify(constat(r, "R-45"))}`);
  });
}

check("rouge — section R-45 PRÉSENTE mais vide : une section vide se lit comme un oubli", () => {
  const r = verifier(lot("20260824a"), `# lot\n\n## Remarques restées au produit\n\n(rien)\n\n${R46}`);
  const c = constat(r, "R-45");
  if (c.statut !== "FAIL") throw new Error(`statut ${c.statut} — l'omission ne vaut pas décision`);
  if (!/verdict de généralisation/.test(c.message)) throw new Error("le message ne dit pas ce qui manque SOUS la section");
});

check("rouge — section R-46 PRÉSENTE mais ne rattache rien à un gabarit", () => {
  const r = verifier(lot("20260824a"), `# lot\n\n${R45}\n## Retours sur les documents produits\n\n(rien)\n`);
  const c = constat(r, "R-46");
  if (c.statut !== "FAIL") throw new Error(`statut ${c.statut}`);
});

// ---- L'antériorité : une règle qui bouge n'accuse pas le passé --------------------------------
check("borne — un lot ANTÉRIEUR à R-45 n'est jugé par aucune des deux : antériorité DÉCLARÉE", () => {
  const r = verifier(lot("20260820a"), "# lot\n\nrien du tout\n");
  if (r.verdict !== "PASS") throw new Error(`verdict ${r.verdict} — c'est la RÈGLE qui a bougé, pas le lot`);
  for (const regle of ["R-45", "R-46"]) {
    const c = constat(r, regle);
    if (c.statut !== "SANS_OBJET") throw new Error(`${regle} juge un lot antérieur à son entrée en vigueur`);
    if (!/antériorité déclarée/.test(c.message)) throw new Error(`${regle} se tait sans dire pourquoi — un contrôle silencieux est un contrôle absent`);
  }
});

check("borne — la FENÊTRE entre les deux seuils : R-45 juge, R-46 pas encore", () => {
  const r = verifier(lot("20260821a"), "# lot\n\nrien du tout\n");
  if (constat(r, "R-45").statut !== "FAIL") throw new Error("R-45 devrait juger un lot du 21/08");
  if (constat(r, "R-46").statut !== "SANS_OBJET") throw new Error("R-46 ne naît que le 22/08 — un jour d'écart, et il compte");
});

check("borne — un nom SANS DATE : la forme n'est pas jugée, et le contrôle le DIT", () => {
  const r = verifier("notes-en-vrac.md", "# lot\n\nrien\n");
  if (r.verdict !== "SANS_OBJET") throw new Error(`verdict ${r.verdict} — juger au hasard serait pire que ne pas juger`);
  if (!/ne porte pas de date/.test(r.constats[0].message)) throw new Error("le motif du silence n'est pas dit");
});

// ---- La date vient du NOM, jamais du disque ---------------------------------------------------
check("la date se lit dans le NOM du lot — une copie change la date de fichier, pas celle du lot", () => {
  if (dateDuLot("x/PROD - RETOURS - 20260824c.md") !== "20260824") throw new Error("date du .md non lue");
  if (dateDuLot("PROD - RETOURS - 20260824c.tf.jsonl") !== "20260824") throw new Error("date du sidecar non lue");
  if (dateDuLot("PROD - RETOURS - 20260824c.normalise.tf.jsonl") !== "20260824") throw new Error("date du sidecar normalisé non lue");
  if (dateDuLot("sans-date.md") !== null) throw new Error("une date est inventée là où il n'y en a pas");
});

check("les seuils sont ceux des règles publiées, et ils sont EXPORTÉS pour être lisibles", () => {
  if (SEUILS["R-45"] !== "20260821") throw new Error("seuil R-45 dérivé");
  if (SEUILS["R-46"] !== "20260822") throw new Error("seuil R-46 dérivé");
});

// ---- Le lot introuvable ne se devine pas -------------------------------------------------------
check("un lot INTROUVABLE rend SKIP — jamais un PASS de complaisance", () => {
  const r = verifier("chemin/qui/n/existe/pas - RETOURS - 20260824a.md");
  if (r.verdict !== "SKIP") throw new Error(`verdict ${r.verdict} — un fichier absent n'est pas un fichier conforme`);
});

// ---- Le pilot et le produit jugent la MÊME chose ------------------------------------------------
check("la casse et les accents du titre de section ne changent pas le verdict", () => {
  const r = verifier(lot("20260824a"),
    "# lot\n\n## REMARQUES RESTEES AU PRODUIT\n\ngénéralisable : non\n\n## retours sur les documents produits\n\ngd-dat 1.0.0\n");
  if (r.verdict !== "PASS") throw new Error(`verdict ${r.verdict} — un titre en capitales sans accent reste le même titre`);
});

// ---- R-49 (TF-0884) : UN LOT REMIS ET INGÉRÉ NE SE RÉÉCRIT JAMAIS ----------------------------
//
// Le 06/09, un compte rendu a pris l'indice « a » déjà porté par un lot du même produit remis et
// ingéré le matin même ; une écriture ordinaire l'a remplacé, et aucun contrôle ne s'y est opposé.
// Les DEUX SENS se jouent sur le MÊME lot et le MÊME registre jetable : seule l'empreinte change.
// Le registre est détourné par `FORGE_REGISTRE` — jamais le registre réel, qu'aucune recette
// n'a le droit de toucher.
{
  const { mkdtempSync, writeFileSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { createHash } = await import("node:crypto");

  const T = mkdtempSync(join(tmpdir(), "lot-r49-"));
  const CORPS = "# lot\n\n" + R45 + "\n" + R46;
  const cheminLot = join(T, "PROD - RETOURS - 20260906a.md");
  const cheminSidecar = join(T, "PROD - RETOURS - 20260906a.tf.jsonl");
  const SIDECAR_ORIGINE = '{"schema":1,"titre":"le constat d origine"}\n';
  writeFileSync(cheminLot, CORPS, "utf8");
  writeFileSync(cheminSidecar, SIDECAR_ORIGINE, "utf8");
  const empreinteOrigine = createHash("sha256").update(SIDECAR_ORIGINE).digest("hex");

  const registre = join(T, "REGISTRE.jsonl");
  writeFileSync(registre, JSON.stringify({
    ev: "ingestion", ts: "2026-09-06T07:12:00.000Z", lot_sha: empreinteOrigine,
    fichier: "input/00-retours/PROD - RETOURS - 20260906a.tf.jsonl", creations: 2,
  }) + "\n", "utf8");
  process.env.FORGE_REGISTRE = registre;

  check("R-49 vert — le lot ingéré porte encore l'empreinte consignée : rien n'a été réécrit", () => {
    const c = constat(verifier(cheminLot), "R-49");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — un lot intact est accusé de réécriture`);
  });

  check("R-49 rouge — le MÊME chemin, une AUTRE empreinte : l'écrasement est refusé et l'indice suivant prescrit", () => {
    writeFileSync(cheminSidecar, '{"schema":1,"titre":"un compte rendu qui a pris la place"}\n', "utf8");
    const r = verifier(cheminLot);
    const c = constat(r, "R-49");
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"} — l'écrasement d'un lot ingéré passe encore`);
    if (r.verdict !== "FAIL") throw new Error("le verdict global ne bascule pas alors qu'une règle échoue");
    if (!/INDICE SUIVANT/.test(c.remede || "")) throw new Error("le remède ne prescrit pas l'indice suivant — un message qui prescrit la moitié du geste conduit à la seconde violation (TF-0552)");
    if (!/allouer-indice/.test(c.remede || "")) throw new Error("le remède ne nomme pas l'outil qui donne l'indice");
  });

  check("R-49 borne — un lot JAMAIS ingéré sous ce nom est une première remise, pas une réécriture", () => {
    const neuf = join(T, "PROD - RETOURS - 20260906b.md");
    writeFileSync(neuf, CORPS, "utf8");
    writeFileSync(join(T, "PROD - RETOURS - 20260906b.tf.jsonl"), '{"schema":1}\n', "utf8");
    const c = constat(verifier(neuf), "R-49");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — une première remise est prise pour un écrasement`);
    if (!/première/.test(c.message)) throw new Error("le constat ne dit pas que la remise est une première");
  });

  check("R-49 borne — hors du pilot (registre injoignable), la règle est SANS_OBJET et le DIT", () => {
    process.env.FORGE_REGISTRE = join(T, "registre-qui-n-existe-pas.jsonl");
    const c = constat(verifier(cheminLot), "R-49");
    if (!c || c.statut !== "SANS_OBJET") throw new Error(`statut ${c ? c.statut : "absent"} — la copie du module chez un produit crierait sur une donnée qu'elle n'a pas`);
  });

  delete process.env.FORGE_REGISTRE;
  try { rmSync(T, { recursive: true, force: true }); } catch { /* verrou toléré */ }
}

// ---- LOT-SAS (TF-1054) : UN LOT ARRIVE PAR LE SAS, JAMAIS À LA RACINE SOUS UN NOM RÉEL -------
//
// Tables JETABLES, noms INVENTÉS, variables posées dans CE processus seulement — jamais les tables
// du canal confidentiel (incident du 08/09). Le quatrième cas JOUE le remède que le message
// prescrit (TF-1013) : un gardien qui refuserait son propre remède se ferait désactiver.
{
  const { mkdtempSync, mkdirSync, writeFileSync, readdirSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const T = mkdtempSync(join(tmpdir(), "lot-sas-"));
  const avant = { c: process.env.FORGE_NOMS_INTERDITS, p: process.env.FORGE_PRODUITS_PSEUDO };
  writeFileSync(join(T, "_noms.json"), JSON.stringify({ noms: ["Zorglub"], identifiants: [], sigles: [], pseudonymes: { Zorglub: "Client-A" } }), "utf8");
  writeFileSync(join(T, "_prod.json"), JSON.stringify({ produits: { "CalculatriceZorglubZAP": "Produit-01" } }), "utf8");
  process.env.FORGE_NOMS_INTERDITS = join(T, "_noms.json");
  process.env.FORGE_PRODUITS_PSEUDO = join(T, "_prod.json");
  const boite = join(T, "input", "00-retours"), arrivee = join(boite, "_arrivee");
  mkdirSync(arrivee, { recursive: true });
  const CORPS = "# lot\n\n" + R45 + "\n" + R46;

  check("LOT-SAS rouge — un lot au NOM RÉEL posé à la racine de la boîte : FAIL, et le remède nomme le sas", () => {
    const c = constat(verifier(join(boite, "CalculatriceZorglubZAP - RETOURS - 20260914a.md"), CORPS), "LOT-SAS");
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"} — un lot au nom réel dans le répertoire suivi passe encore`);
    if (!/_arrivee/.test(c.remede || "") || !/accueillir-lot/.test(c.remede || "")) throw new Error("le remède ne nomme ni le sas ni le geste qui le vide");
  });

  check("LOT-SAS vert — un lot au nom PSEUDONYMISÉ à la racine : sortie normale du sas, PASS", () => {
    const c = constat(verifier(join(boite, "Produit-01 - RETOURS - 20260914a.md"), CORPS), "LOT-SAS");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — un lot accueilli est accusé`);
  });

  check("LOT-SAS vert — le même lot au nom réel DANS le sas : PASS, c'est sa place", () => {
    const c = constat(verifier(join(arrivee, "CalculatriceZorglubZAP - RETOURS - 20260914a.md"), CORPS), "LOT-SAS");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"}`);
  });

  {
    const { accueillir } = await import("../todo/accueillir-lot.mjs");
    writeFileSync(join(arrivee, "CalculatriceZorglubZAP - RETOURS - 20260914b.md"), CORPS, "utf8");
    const r = accueillir({ arrivee, boite });
    const depose = readdirSync(boite).find((n) => /RETOURS - 20260914b\.md$/.test(n));
    check("LOT-SAS remède joué — après `accueillir-lot`, le lot redéposé à la racine rend PASS", () => {
      if (!depose) throw new Error(`le remède n'a rien déposé à la racine — ${JSON.stringify(r).slice(0, 200)}`);
      const c = constat(verifier(join(boite, depose)), "LOT-SAS");
      if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — le gardien refuse le geste qu'il prescrit (classe TF-1013)`);
    });
  }

  check("LOT-SAS borne — tables introuvables : SANS_OBJET, et le motif est DIT", () => {
    process.env.FORGE_NOMS_INTERDITS = join(T, "absente.json");
    const c = constat(verifier(join(boite, "CalculatriceZorglubZAP - RETOURS - 20260914a.md"), CORPS), "LOT-SAS");
    if (!c || c.statut !== "SANS_OBJET" || !/introuvables/.test(c.message)) throw new Error(`statut ${c ? c.statut : "absent"} — un juge sans table ne doit ni accuser ni absoudre en silence`);
  });

  check("LOT-SAS borne — un lot hors de la boîte du pilot (chez le produit) : SANS_OBJET", () => {
    const c = constat(verifier(join(T, "forge", "retours", "PROD - RETOURS - 20260914a.md"), CORPS), "LOT-SAS");
    if (!c || c.statut !== "SANS_OBJET") throw new Error(`statut ${c ? c.statut : "absent"}`);
  });

  for (const [k, v] of [["FORGE_NOMS_INTERDITS", avant.c], ["FORGE_PRODUITS_PSEUDO", avant.p]]) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  try { rmSync(T, { recursive: true, force: true }); } catch { /* verrou toléré */ }
}

// ---- LOT-IDS (TF-1039) : UN IDENTIFIANT DE RETOUR N'EST JAMAIS REPRIS ----------------------
//
// Le cas du 11/09 rejoué en miniature : un lot antérieur définit RT-50, le suivant le reprend.
// Le cas vert est le REMÈDE que le message prescrit, lu dans le message lui-même (TF-1013).
{
  const { mkdtempSync, writeFileSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const T = mkdtempSync(join(tmpdir(), "lot-ids-"));
  const CORPS = (lignes) => "# lot\n\n| Réf | gravité | retour |\n|---|---|---|\n" + lignes + "\n" + R45 + "\n" + R46;
  writeFileSync(join(T, "PROD - RETOURS - 20260914a.md"), CORPS("| RT-49 | majeur | un |\n| RT-50 | mineur | deux |"), "utf8");
  const suivant = join(T, "PROD - RETOURS - 20260914b.md");
  let remede = "";

  check("LOT-IDS rouge — un lot reprend RT-50, défini par un lot antérieur du même produit : FAIL, premier libre donné", () => {
    const c = constat(verifier(suivant, CORPS("| RT-50 | majeur | autre chose |")), "LOT-IDS");
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"} — la reprise d'un identifiant passe encore`);
    if (!/RT-50 \(PROD - RETOURS - 20260914a\.md\)/.test(c.message)) throw new Error("le message ne nomme pas le lot qui porte déjà l'identifiant");
    if (!/RT-51/.test(c.remede || "")) throw new Error(`le remède ne donne pas le premier libre : ${c.remede}`);
    remede = /RT-\d+/.exec(c.remede)[0];
  });

  check("LOT-IDS remède joué — le lot renuméroté au premier libre qu'on lui a donné : PASS", () => {
    const c = constat(verifier(suivant, CORPS(`| ${remede || "RT-51"} | majeur | autre chose |`)), "LOT-IDS");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — le gardien refuse le numéro qu'il prescrit`);
  });

  check("LOT-IDS vert — un identifiant CITÉ dans la prose n'est pas repris : PASS", () => {
    const c = constat(verifier(suivant, CORPS("| RT-51 | majeur | suite de RT-50, déjà remonté |") + "\nComme dit en RT-50.\n"), "LOT-IDS");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — une citation est prise pour une définition`);
  });

  check("LOT-IDS vert — un tableau de RAPPEL (RT-50 en tête de ligne, sans gravité) ne redéfinit rien : PASS", () => {
    const c = constat(verifier(suivant, CORPS("| RT-51 | majeur | neuf |") + "\n| Retour antérieur | Ce que ce lot ajoute |\n|---|---|\n| **RT-50** | le complète |\n"), "LOT-IDS");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — un rappel est pris pour une reprise (faux positif mesuré sur un lot réel du 26/08)`);
  });

  check("LOT-IDS rouge — la graphie à zéros (RT-050) désigne le même retour", () => {
    const c = constat(verifier(suivant, CORPS("| RT-050 | majeur | x |")), "LOT-IDS");
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"}`);
  });

  check("LOT-IDS borne — le lot ANTÉRIEUR n'est pas accusé par son successeur", () => {
    writeFileSync(suivant, CORPS("| RT-50 | majeur | autre chose |"), "utf8");
    const c = constat(verifier(join(T, "PROD - RETOURS - 20260914a.md")), "LOT-IDS");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — c'est le suivant qui reprend, pas le premier`);
  });

  check("LOT-IDS borne — un AUTRE produit peut porter RT-50 : PASS", () => {
    const c = constat(verifier(join(T, "AUTRE - RETOURS - 20260914c.md"), CORPS("| RT-50 | majeur | x |")), "LOT-IDS");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — l'unicité est par produit`);
  });

  check("LOT-IDS borne — un lot antérieur au 14/09 : SANS_OBJET, antériorité dite", () => {
    writeFileSync(join(T, "PROD - RETOURS - 20260910a.md"), CORPS("| RT-50 | x | y |"), "utf8");
    const c = constat(verifier(join(T, "PROD - RETOURS - 20260911a.md"), CORPS("| RT-50 | x | y |")), "LOT-IDS");
    if (!c || c.statut !== "SANS_OBJET" || !/antériorité/.test(c.message)) throw new Error(`statut ${c ? c.statut : "absent"}`);
  });

  try { rmSync(T, { recursive: true, force: true }); } catch { /* verrou toléré */ }
}

// ---- TF-1458 (28/09/2026) : LOT-IDS AU SAS, OÙ LE LOT PORTE ENCORE SON NOM RÉEL -----------------
//
// Au sas d'arrivée, le lot porte le nom RÉEL de son produit ; la boîte d'entrée (`00-retours\` et
// son `old\`) ne porte que des pseudonymes. Comparer les préfixes TELS QUELS ne trouvait donc
// JAMAIS de voisin, pour aucun produit — `idsEnDouble` pseudonymise désormais le préfixe du lot
// jugé avant de le comparer.
{
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const T = mkdtempSync(join(tmpdir(), "lot-ids-sas-"));
  const avant = { c: process.env.FORGE_NOMS_INTERDITS, p: process.env.FORGE_PRODUITS_PSEUDO };
  writeFileSync(join(T, "_noms.json"), JSON.stringify({ noms: ["Zorglub"], identifiants: [], sigles: [], pseudonymes: { Zorglub: "Client-A" } }), "utf8");
  writeFileSync(join(T, "_prod.json"), JSON.stringify({ produits: { "CalculatriceZorglubZAP": "Produit-01" } }), "utf8");
  process.env.FORGE_NOMS_INTERDITS = join(T, "_noms.json");
  process.env.FORGE_PRODUITS_PSEUDO = join(T, "_prod.json");
  const boite = join(T, "input", "00-retours"), arrivee = join(boite, "_arrivee");
  mkdirSync(arrivee, { recursive: true });
  const CORPS = (lignes) => "# lot\n\n| Réf | gravité | retour |\n|---|---|---|\n" + lignes + "\n" + R45 + "\n" + R46;
  // Le voisin PSEUDONYMISÉ, déjà ingéré, vit à la racine de la boîte — jamais au sas.
  writeFileSync(join(boite, "Produit-01 - RETOURS - 20260913a.md"), CORPS("| RT-50 | mineur | deux |"), "utf8");

  check("TF-1458 rouge — au sas, le lot au nom RÉEL qui reprend RT-50 d'un voisin PSEUDONYMISÉ est attrapé : FAIL", () => {
    const chemin = join(arrivee, "CalculatriceZorglubZAP - RETOURS - 20260914a.md");
    const c = constat(verifier(chemin, CORPS("| RT-50 | majeur | reprise |")), "LOT-IDS");
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"} — au sas, aucun voisin n'était jamais retrouvé`);
    if (!/Produit-01 - RETOURS - 20260913a\.md/.test(c.message)) throw new Error(`le voisin pseudonymisé n'est pas nommé : ${c && c.message}`);
  });

  check("TF-1458 vert — au sas, un identifiant NEUF ne reprend rien : PASS", () => {
    const chemin = join(arrivee, "CalculatriceZorglubZAP - RETOURS - 20260914a.md");
    const c = constat(verifier(chemin, CORPS("| RT-51 | majeur | neuf |")), "LOT-IDS");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"}`);
  });

  for (const [k, v] of [["FORGE_NOMS_INTERDITS", avant.c], ["FORGE_PRODUITS_PSEUDO", avant.p]]) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  try { rmSync(T, { recursive: true, force: true }); } catch { /* verrou toléré */ }
}

// ---- TF-1813 (15/10/2026) : LOT-IDS CHEZ LE PRODUIT LIT AUSSI LES COPIES REÇUES PAR LE PILOT ------
//
// Le pilot renumérote parfois un identifiant à la réception (R-49, « Note de réception du pilot » en
// tête de SA copie). Mesuré chez Produit-64 : son lot 20261012b porte RT-32 chez lui, RT-58 au pilot ;
// le lot 20261015a reprenait RT-58 et a été refusé. Rouge : le lot du produit qui reprend RT-58, défini
// par la seule copie du pilot (sous pseudonyme), est attrapé. Vert : un numéro neuf passe ; le voisin
// du produit au nom RÉEL est toujours lu quand le préfixe se pseudonymise (cas du relais, TF-1759).
// Bord : pilot introuvable → AVERTISSEMENT « vérification partielle », jamais d'échec.
{
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const T = mkdtempSync(join(tmpdir(), "lot-ids-pilot-"));
  const avant = { c: process.env.FORGE_NOMS_INTERDITS, p: process.env.FORGE_PRODUITS_PSEUDO, r: process.env.FORGE_ROOT };
  writeFileSync(join(T, "_noms.json"), JSON.stringify({ noms: ["Zorglub"], identifiants: [], sigles: [], pseudonymes: { Zorglub: "Client-A" } }), "utf8");
  writeFileSync(join(T, "_prod.json"), JSON.stringify({ produits: { "CalculatriceZorglubZAP": "Produit-01" } }), "utf8");
  process.env.FORGE_NOMS_INTERDITS = join(T, "_noms.json");
  process.env.FORGE_PRODUITS_PSEUDO = join(T, "_prod.json");
  const CORPS = (lignes) => "# lot\n\n| Réf | gravité | retour |\n|---|---|---|\n" + lignes + "\n" + R45 + "\n" + R46;
  const boite = join(T, "parc", "digit-ai-factory", "input", "00-retours");
  mkdirSync(join(boite, "old"), { recursive: true });
  mkdirSync(join(T, "parc", "digit-ai-factory", "todo"), { recursive: true });
  const retours = join(T, "parc", "CalculatriceZorglubZAP", "forge", "retours");
  mkdirSync(retours, { recursive: true });
  writeFileSync(join(retours, "CalculatriceZorglubZAP - RETOURS - 20261012b.md"), CORPS("| RT-32 | majeur | un |"), "utf8");
  writeFileSync(join(boite, "old", "Produit-01 - RETOURS - 20261012b.md"),
    "> Note de réception du pilot : RT-32 renuméroté RT-58 (R-49).\n\n" + CORPS("| RT-58 | majeur | un |"), "utf8");
  const lotNeuf = join(retours, "CalculatriceZorglubZAP - RETOURS - 20261015a.md");
  process.env.FORGE_ROOT = join(T, "parc");

  check("TF-1813 rouge — le lot du produit reprend RT-58, défini par la seule copie du PILOT (renumérotée) : FAIL", () => {
    const c = constat(verifier(lotNeuf, CORPS("| RT-58 | majeur | reprise |")), "LOT-IDS");
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`);
    if (!/Produit-01 - RETOURS - 20261012b\.md/.test(c.message)) throw new Error(`la copie du pilot n'est pas nommée : ${c.message}`);
    if (!/RT-59/.test(c.remede || "")) throw new Error(`premier libre attendu RT-59 : ${c.remede}`);
  });
  check("TF-1813 rouge — RT-32 du voisin au nom RÉEL reste lu, le préfixe pseudonymisé ne le fait pas perdre", () => {
    const c = constat(verifier(lotNeuf, CORPS("| RT-32 | majeur | reprise |")), "LOT-IDS");
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`);
  });
  check("TF-1813 vert — un numéro neuf (RT-59) ne reprend rien, chez le produit ni au pilot : PASS", () => {
    const c = constat(verifier(lotNeuf, CORPS("| RT-59 | majeur | neuf |")), "LOT-IDS");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`);
  });
  check("TF-1813 bord — pilot introuvable : AVERTISSEMENT « vérification partielle », le verdict n'échoue pas pour cela", () => {
    process.env.FORGE_ROOT = join(T, "nulle-part");
    const r = verifier(join(T, "seul", "forge", "retours", "SEUL - RETOURS - 20261015a.md"), CORPS("| RT-1 | majeur | x |"));
    const c = constat(r, "LOT-IDS");
    if (!c || c.statut !== "AVERTISSEMENT" || !/partielle/i.test(c.message)) throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`);
  });

  for (const [k, v] of [["FORGE_NOMS_INTERDITS", avant.c], ["FORGE_PRODUITS_PSEUDO", avant.p], ["FORGE_ROOT", avant.r]]) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  try { rmSync(T, { recursive: true, force: true }); } catch { /* verrou toléré */ }
}

// ---- R-57 et LOT-MURS (24/09/2026, au main le 28/09) : UN DOCUMENT MÛR REMONTE, OU SON MAINTIEN S'ÉCRIT
//
// La section se juge comme R-45 et R-46, dans les deux sens. La MESURE se rejoue sur un produit
// jetable : un `output\` où un objet compte cinq versions datées (dont une en `old\`) et un autre
// deux. Le lot est daté après l'entrée en vigueur : le verdict d'ensemble y porte aussi LOT-DATE
// tant que l'horloge n'a pas rejoint la date du nom — les cas lisent donc LEUR constat, jamais le
// verdict d'ensemble.
{
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { SEUIL_MUR, documentsMurs } = await import("./oracle-lot-retours.mjs");
  const P = mkdtempSync(join(tmpdir(), "lot-murs-"));
  const retours = join(P, "forge", "retours");
  mkdirSync(retours, { recursive: true });
  mkdirSync(join(P, "output", "05-Kits"), { recursive: true });
  mkdirSync(join(P, "output", "old"), { recursive: true });
  for (const i of ["a", "b", "c", "d"]) writeFileSync(join(P, "output", "old", `Marque - Guide développeur - 2026090${i === "a" ? 1 : i === "b" ? 2 : i === "c" ? 3 : 4}${i}.html`), "<p>v</p>");
  writeFileSync(join(P, "output", "05-Kits", "Marque - Guide développeur - 20260910a.html"), "<p>v</p>");
  for (const d of ["20260901a", "20260902a"]) writeFileSync(join(P, "output", "05-Kits", `Marque - Note brève - ${d}.html`), "<p>v</p>");
  const R57 = (corps) => `## Documents mûrs\n\n${corps}\n`;
  const CORPS = (r57) => "# lot\n\n" + R45 + "\n" + R46 + "\n" + r57;
  const apres = join(retours, "PROD - RETOURS - 20260930a.md");

  check("R-57 rouge — section absente d'un lot postérieur au seuil : FAIL, le remède donne le TITRE exact", () => {
    const c = constat(verifier(apres, CORPS("")), "R-57");
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"}`);
    if (!/## Documents mûrs/.test(c.remede || "")) throw new Error("le remède ne donne pas le titre à écrire");
    if (!/aucun document mûr/i.test(c.remede)) throw new Error("le remède ne dit pas quoi écrire quand il n'y a rien");
  });

  check("R-57 rouge — section présente mais VIDE : l'omission ne vaut pas décision", () => {
    const c = constat(verifier(apres, CORPS(R57("(à voir)"))), "R-57");
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"}`);
  });

  check("R-57 vert — la déclaration d'absence vaut réponse (loi n° 3)", () => {
    const c = constat(verifier(join(tmpdir(), "PROD - RETOURS - 20260930b.md"), CORPS(R57("Aucun document mûr sur ce lot."))), "R-57");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"}`);
  });

  check("mesure — 5 versions datées (dont une en old\\) font un document mûr, 2 n'en font pas", () => {
    const m = documentsMurs(P);
    if (SEUIL_MUR !== 5) throw new Error(`seuil dérivé : ${SEUIL_MUR}`);
    if (!m || m.length !== 1 || m[0].versions !== 5 || !/Guide développeur/.test(m[0].objet)) throw new Error(JSON.stringify(m));
  });

  check("LOT-MURS rouge — chez le produit, un document mûr que le lot TAIT : FAIL, et il est nommé", () => {
    const c = constat(verifier(apres, CORPS(R57("Aucun document mûr."))), "LOT-MURS");
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"} — la déclaration d'absence ne couvre pas un document mesuré`);
    if (!/Guide développeur/.test(c.message) || /Note brève/.test(c.message)) throw new Error(`nomme mal : ${c.message}`);
  });

  check("LOT-MURS vert — le même document NOMMÉ avec son verdict, graphie sans accents : PASS", () => {
    const r = verifier(apres, CORPS(R57("| guide developpeur | 5 versions | remonté : famille gd-guide-de-reference |")));
    const c = constat(r, "LOT-MURS"), s = constat(r, "R-57");
    if (!c || c.statut !== "PASS") throw new Error(`LOT-MURS ${c ? c.statut : "absent"} — ${c && c.message}`);
    if (!s || s.statut !== "PASS") throw new Error(`R-57 ${s ? s.statut : "absent"}`);
  });

  check("LOT-MURS vert — déclaré par un lot ANTÉRIEUR du même produit : la déclaration se fait une fois", () => {
    writeFileSync(join(retours, "PROD - RETOURS - 20260929a.md"), CORPS(R57("Guide développeur — reste au produit, parce que sa forme est celle de gd-guide-de-reference.")), "utf8");
    const c = constat(verifier(apres, CORPS(R57("Aucun document mûr nouveau."))), "LOT-MURS");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`);
  });

  check("LOT-MURS borne — à la porte du pilot (lot hors d'un produit) : SANS_OBJET, et dit", () => {
    const c = constat(verifier(join(tmpdir(), "00-retours", "PROD - RETOURS - 20260930a.md"), CORPS(R57("Aucun document mûr."))), "LOT-MURS");
    if (!c || c.statut !== "SANS_OBJET" || !/chez le produit/.test(c.message)) throw new Error(`statut ${c ? c.statut : "absent"}`);
  });

  check("R-57 borne — un lot du 28/09, jour où la règle entre au main, n'est pas accusé : antériorité déclarée", () => {
    const r = verifier(join(retours, "PROD - RETOURS - 20260928a.md"), "# lot\n\n" + R45 + "\n" + R46);
    for (const regle of ["R-57", "LOT-MURS"]) {
      const c = constat(r, regle);
      if (!c || c.statut !== "SANS_OBJET" || !/antériorité/.test(c.message)) throw new Error(`${regle} ${c ? c.statut : "absent"}`);
    }
    if (SEUILS["R-57"] !== "20260929") throw new Error("seuil R-57 dérivé");
  });

  try { rmSync(P, { recursive: true, force: true }); } catch { /* verrou toléré */ }
}

// ---- GFP-LOT (TF-1526) : LE GARDE-FOU DE PLATEFORME RELEVÉ, MÊME FORME QUE R-45/R-46/R-57 -------
{
  const GFP = (corps) => `## Garde-fou de plateforme relevé\n\n${corps}\n`;
  const CORPS_GFP = (gfp) => "# lot\n\n" + R45 + "\n" + R46 + "\n" + GFP(gfp);
  const AUJOURDHUI = "20261002";

  check("GFP-LOT rouge — section absente d'un lot du jour d'entrée en vigueur : FAIL, le remède donne le TITRE exact", () => {
    const c = constat(verifier(lot("20261002a"), "# lot\n\n" + R45 + "\n" + R46, { aujourdhui: AUJOURDHUI }), "GFP-LOT");
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"}`);
    if (!/## Garde-fou de plateforme relevé/.test(c.remede || "")) throw new Error("le remède ne donne pas le titre à écrire");
    if (!/aucun garde-fou de plateforme relevé/i.test(c.remede)) throw new Error("le remède ne dit pas quoi écrire quand il n'y a rien");
  });

  check("GFP-LOT rouge — section présente mais VIDE : l'omission ne vaut pas décision", () => {
    const c = constat(verifier(lot("20261002a"), CORPS_GFP("(à voir)"), { aujourdhui: AUJOURDHUI }), "GFP-LOT");
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"}`);
  });

  check("GFP-LOT vert — la déclaration d'absence vaut réponse (loi n° 3)", () => {
    const c = constat(verifier(lot("20261002a"), CORPS_GFP("Aucun garde-fou de plateforme relevé sur ce lot."), { aujourdhui: AUJOURDHUI }), "GFP-LOT");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"}`);
  });

  check("GFP-LOT vert — un identifiant GFP-nnn CONFIRMÉ du registre : PASS", () => {
    const c = constat(verifier(lot("20261002a"), CORPS_GFP("GFP-001 confirmé par ce relevé, le 2026-10-02."), { aujourdhui: AUJOURDHUI }), "GFP-LOT");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`);
  });

  check("GFP-LOT vert — un garde-fou NOUVEAU décrit par ses champs : PASS", () => {
    const c = constat(verifier(lot("20261002a"),
      CORPS_GFP("nouveau garde-fou — plateforme azure, mécanisme Azure Policy, effet Deny, portée souscription, "
        + "vise Microsoft.Web/sites/config, refuse l'écriture sans authentification active, relevé le 2026-10-01."),
      { aujourdhui: AUJOURDHUI }), "GFP-LOT");
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`);
  });

  check("GFP-LOT borne — un lot du 01/10, jour d'AVANT l'entrée en vigueur, n'est pas accusé : antériorité déclarée", () => {
    const c = constat(verifier(lot("20261001a"), "# lot\n\n" + R45 + "\n" + R46, { aujourdhui: AUJOURDHUI }), "GFP-LOT");
    if (!c || c.statut !== "SANS_OBJET" || !/antériorité/.test(c.message)) throw new Error(`statut ${c ? c.statut : "absent"}`);
    if (SEUILS["GFP-LOT"] !== "20261002") throw new Error("seuil GFP-LOT dérivé");
  });
}

// ---- TF-1570 : LE DÉLAI DE GRÂCE D'UNE RÈGLE NEUVE ---------------------------------------------
// Le fait : R-57 est entrée le 28/09, la porte l'a appliquée dès le 29/09, et deux produits dont l'héritage
// n'était pas encore rafraîchi ont vu refuser le 01/10 des lots conformes à leur outillage. Une règle de
// section dont le seuil est postérieur à DATE_GRACE avertit pendant GRACE_JOURS jours, puis bloque. Aucune
// règle réelle n'est encore dans ce cas : le banc simule l'entrée d'une règle neuve en déplaçant le seuil
// de GFP-LOT (objet exporté), puis le restaure.
{
  const { GRACE_JOURS, DATE_GRACE, jourPlus } = await import("./oracle-lot-retours.mjs");
  const SANS_GFP = "# lot\n\n" + R45 + "\n" + R46 + "\n## Documents mûrs\n\nAucun document mûr.\n";
  const SEUIL_AVANT = SEUILS["GFP-LOT"];
  const NEUF = "20261020";
  const jouer = (jour) => {
    SEUILS["GFP-LOT"] = NEUF;
    try { const r = verifier(lot(`${jour}a`), SANS_GFP, { aujourdhui: "20261101" }); return { c: constat(r, "GFP-LOT"), verdict: r.verdict }; }
    finally { SEUILS["GFP-LOT"] = SEUIL_AVANT; }
  };
  check("TF-1570 — jourPlus : 20261020 + 7 = 20261027, et la fin de mois passe", () => {
    if (jourPlus("20261020", 7) !== "20261027" || jourPlus("20261030", 3) !== "20261102" || jourPlus("20261027", -1) !== "20261026") throw new Error("calcul de date faux");
    if (GRACE_JOURS !== 7 || DATE_GRACE !== "20261013") throw new Error("paramètres de grâce dérivés");
  });
  check("TF-1570 rouge→avertissement — règle neuve, section absente, lot du jour du seuil : AVERTISSEMENT, verdict inchangé, la fin de grâce est dite", () => {
    const { c, verdict } = jouer(NEUF);
    if (!c || c.statut !== "AVERTISSEMENT") throw new Error(`statut ${c ? c.statut : "absent"}`);
    if (!/délai de grâce/.test(c.message) || !/20261026/.test(c.message)) throw new Error(`la grâce ne dit pas jusqu'où : ${c.message}`);
    if (verdict !== "PASS") throw new Error(`un lot en grâce ne doit pas être bloqué : verdict ${verdict}`);
  });
  check("TF-1570 — dernier jour de grâce (seuil + 6 jours) : encore AVERTISSEMENT", () => {
    const { c } = jouer("20261026");
    if (!c || c.statut !== "AVERTISSEMENT") throw new Error(`statut ${c ? c.statut : "absent"}`);
  });
  check("TF-1570 vert→FAIL — la grâce FINIT : un lot daté du seuil + 7 jours est refusé comme avant", () => {
    const { c, verdict } = jouer("20261027");
    if (!c || c.statut !== "FAIL" || /grâce/.test(c.message)) throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`);
    if (verdict !== "FAIL") throw new Error(`verdict ${verdict}`);
  });
  check("TF-1570 borne — une règle d'AVANT DATE_GRACE (GFP-LOT, seuil réel du 02/10) n'a PAS de grâce : le jour du seuil est refusé", () => {
    const r = verifier(lot("20261002a"), SANS_GFP, { aujourdhui: "20261002" });
    const c = constat(r, "GFP-LOT");
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"} — une grâce rétroactive affaiblirait ce qui est tenu`);
    if (SEUILS["GFP-LOT"] !== "20261002") throw new Error("le seuil de GFP-LOT n'a pas été restauré");
  });
}

// ---- LOT-SIDECAR (TF-1591, TF-1602) : le sidecar jugé comme la porte le jugera -----------------
// Le fait : les lots Produit-02 du 03/10 ont été refusés pour « classe-a-creer sans classe_proposee »,
// que ce juge ne regardait pas — le produit avait rendu PASS. Chaque règle rejouée a son cas rouge ET
// son cas vert ; la règle est entrée en AVERTISSEMENT (D-70 (b)), puis en ÉCHEC le 22/11/2026 (TF-2761).
{
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, readdirSync, chmodSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join, dirname } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const ICI_S = dirname(fileURLToPath(import.meta.url));
  const { spawnSync: spawnSyncS } = await import("node:child_process");
  const REF = JSON.parse(readFileSync(join(ICI_S, "..", "todo", "CLASSES.json"), "utf8"));
  const EXISTANTE = REF.classes[0], FAMILLE = REF.classes[0].famille;
  const D = mkdtempSync(join(tmpdir(), "lot-sidecar-"));
  const AUJ = "20261013";
  const R57S = "## Documents mûrs\n\nAucun document mûr.\n", GFPS = "## Garde-fou de plateforme relevé\n\nAucun garde-fou de plateforme relevé.\n";
  const lotMd = (extra = "") => `# lot\n\n${R45}\n${R46}\n${R57S}\n${GFPS}\n${extra}`;
  const ligne = (o = {}) => JSON.stringify({ schema: 1, demandeur: "Produit-02-essai", date_demande: "2026-10-13", source: "lot d'essai",
    titre: "factory : un retour d'essai", contenu: "un contenu d'essai", forges_cibles_initiales: ["digit-ai-factory"], classe: EXISTANTE.cle, ...o });
  let n = 0;
  /** Écrit un lot et son sidecar sous un nom frais ; rend le constat LOT-SIDECAR et le verdict. */
  const jouer = (lignes, { md = lotMd(), date = AUJ, sansSidecar = false } = {}) => {
    n++;
    const base = join(D, `PROD - RETOURS - ${date}${String.fromCharCode(96 + n)}`);
    writeFileSync(`${base}.md`, md, "utf8");
    if (!sansSidecar) writeFileSync(`${base}.tf.jsonl`, lignes.join("\n") + "\n", "utf8");
    const r = verifier(`${base}.md`, md, { aujourdhui: AUJ });
    return { c: constat(r, "LOT-SIDECAR"), verdict: r.verdict };
  };
  const refuse = (res, motif) => {
    if (!res.c || res.c.statut !== "FAIL") throw new Error(`statut ${res.c ? res.c.statut : "absent"} — ${res.c && res.c.message}`);
    if (motif && !motif.test(res.c.message)) throw new Error(`le motif attendu ${motif} n'est pas dit : ${res.c.message}`);
    if (res.verdict !== "FAIL") throw new Error(`un motif que la porte refuse doit rendre FAIL (TF-2761) : verdict ${res.verdict}`);
  };
  const passe = (res) => { if (!res.c || res.c.statut !== "PASS") throw new Error(`statut ${res.c ? res.c.statut : "absent"} — ${res.c && res.c.message}`); };

  check("LOT-SIDECAR rouge — le cas du 03/10 : « classe-a-creer » SANS classe_proposee est refusé (FAIL, TF-2761)", () => {
    refuse(jouer([ligne({ classe: "classe-a-creer" })]), /classe_proposee complète — manque cle, famille, libelle/);
  });
  check("LOT-SIDECAR rouge — une classe_proposee INCOMPLÈTE nomme ce qui manque", () => {
    refuse(jouer([ligne({ classe: "classe-a-creer", classe_proposee: { cle: "ma-cle-neuve", famille: FAMILLE } })]), /manque libelle/);
  });
  check("LOT-SIDECAR vert — le remède joué : classe_proposee complète, clé neuve, famille connue, clé nommée dans le .md → PASS", () => {
    const cle = "regle-neuve-essai";
    passe(jouer([ligne({ classe: "classe-a-creer", classe_proposee: { cle, famille: FAMILLE, libelle: "Un défaut neuf d'essai" } })],
      { md: lotMd(`## La règle qui aurait évité le retour\n\n${cle} (${FAMILLE}) : un défaut neuf d'essai\n`) }));
  });
  check("LOT-SIDECAR rouge — la clé proposée n'est pas nommée dans le .md du lot", () => {
    refuse(jouer([ligne({ classe: "classe-a-creer", classe_proposee: { cle: "cle-absente-du-md", famille: FAMILLE, libelle: "x" } })]), /n'est pas nommée dans le \.md/);
  });
  check("LOT-SIDECAR rouge — la famille de la classe proposée est inconnue", () => {
    refuse(jouer([ligne({ classe: "classe-a-creer", classe_proposee: { cle: "cle-neuve-2", famille: "famille-inventee", libelle: "x" } })],
      { md: lotMd("cle-neuve-2") }), /famille « famille-inventee » .* inconnue/);
  });
  check("LOT-SIDECAR rouge — la clé proposée EXISTE déjà au référentiel", () => {
    refuse(jouer([ligne({ classe: "classe-a-creer", classe_proposee: { cle: EXISTANTE.cle, famille: FAMILLE, libelle: "x" } })],
      { md: lotMd(EXISTANTE.cle) }), /EXISTE déjà/);
  });
  check("LOT-SIDECAR vert — une classe existante du référentiel : PASS", () => passe(jouer([ligne()])));
  check("LOT-SIDECAR rouge — une classe INCONNUE, avec la sortie conforme proposée", () => {
    refuse(jouer([ligne({ classe: "classe-qui-n-existe-pas" })]), /inconnue du référentiel .*classe-a-creer/);
  });
  check("LOT-SIDECAR rouge — classe MANQUANTE d'un lot daté du 03/09 ou après", () => {
    const sans = JSON.parse(ligne()); delete sans.classe;
    refuse(jouer([JSON.stringify(sans)]), /classe manquante/);
  });
  check("LOT-SIDECAR rouge — champ obligatoire manquant, JSON invalide, id présent, caractère de contrôle : chacun nommé", () => {
    const sansDem = JSON.parse(ligne()); delete sansDem.demandeur;
    refuse(jouer([JSON.stringify(sansDem), "{ pas du json", ligne({ id: "RT-1" }), ligne({ titre: "avec un octet nul \u0000 dedans" })]),
      /champ demandeur manquant.*JSON invalide.*JAMAIS d'id.*caractère de contrôle U\+0000/);
  });
  check("LOT-SIDECAR vert — une ligne de rectification n'a pas de classe à porter", () => {
    passe(jouer([ligne({ rectifie: "TF-0001", nature_de_la_rectification: "annule", classe: undefined })]));
  });
  check("LOT-SIDECAR borne — un sidecar au format R10 BRUT (sans schema) est normalisé par le pilot : non jugé, et dit", () => {
    const res = jouer([JSON.stringify({ id: "RT-1", gravite: "mineur", titre: "x", preuve: "y", proposition: "z" })]);
    passe(res);
    if (!/non jugées/.test(res.c.message)) throw new Error(`le PASS ne dit pas qu'il n'a rien jugé : ${res.c.message}`);
  });
  check("LOT-SIDECAR borne — sidecar absent : SANS_OBJET, et dit", () => {
    const res = jouer([], { sansSidecar: true });
    if (!res.c || res.c.statut !== "SANS_OBJET" || !/absent/.test(res.c.message)) throw new Error(`statut ${res.c ? res.c.statut : "absent"}`);
  });
  // TF-1814 (2) (15/10/2026) — LA PRÉDICTION N'EST EXEMPTÉE QUE LÀ OÙ LA PORTE L'EST. Le juge rendait
  // SANS_OBJET sur tout lot daté d'avant le 13/10 ; la porte, elle, juge ces lots : un lot daté du 25/09,
  // remis le 15/10 sans classe, a été refusé (classe exigée dès le 03/09). Rouge : ce lot est signalé.
  // Vert : un lot daté d'avant le 03/09 sans classe passe, comme à la porte.
  check("LOT-SIDECAR rouge — TF-1814 : un lot daté du 25/09 SANS classe est signalé, la porte le refusant", () => {
    const sans = JSON.parse(ligne()); delete sans.classe;
    refuse(jouer([JSON.stringify(sans)], { date: "20260925" }), /classe manquante/);
  });
  check("LOT-SIDECAR vert — TF-1814 : un lot daté du 02/09 sans classe passe, la porte n'exigeant la classe que dès le 03/09", () => {
    const sans = JSON.parse(ligne()); delete sans.classe;
    passe(jouer([JSON.stringify(sans)], { date: "20260902" }));
  });
  // TF-1814 (1) — le verdict PASS d'un lot que la porte REFUSERA ne se lit plus « PASS » tout court :
  // le résultat porte `refus_predit`, que la ligne de verdict de la CLI dit en toutes lettres.
  check("LOT-SIDECAR rouge — TF-1814 et TF-2761 : un refus prédit rend FAIL, est porté au résultat (refus_predit), dit sur la ligne de verdict, sortie 1", () => {
    const base = join(D, "PROD - RETOURS - 20261013y");
    writeFileSync(`${base}.md`, lotMd(), "utf8");
    writeFileSync(`${base}.tf.jsonl`, ligne({ classe: "classe-qui-n-existe-pas" }) + "\n", "utf8");
    const r = verifier(`${base}.md`, lotMd(), { aujourdhui: AUJ });
    if (r.refus_predit !== true) throw new Error(`refus_predit ${r.refus_predit}`);
    const cli = spawnSyncS(process.execPath, [join(ICI_S, "oracle-lot-retours.mjs"), `${base}.md`], { encoding: "utf8" });
    if (cli.status !== 1 || !/^verdict : FAIL[^\n]*la porte du pilot REFUSERA ce lot/m.test(cli.stdout || "")) throw new Error(`ligne de verdict : ${(cli.stdout || "").split("\n").find((l) => /^verdict/.test(l))}`);
    const ok = join(D, "PROD - RETOURS - 20261013z");
    writeFileSync(`${ok}.md`, lotMd(), "utf8");
    writeFileSync(`${ok}.tf.jsonl`, ligne() + "\n", "utf8");
    if (verifier(`${ok}.md`, lotMd(), { aujourdhui: AUJ }).refus_predit) throw new Error("refus prédit sur un sidecar conforme");
  });
  // TF-2851 (2) (22/11/2026, réponse « A1 & A2 » du porteur) : 17 lignes de 11 lots portaient une clé de FAMILLE comme classe ; la porte nomme l'erreur
  // depuis TF-2764 (« est une FAMILLE du référentiel, pas une clé de classe », avec les classes de la famille), le juge de lot disait seulement « inconnue ».
  check("TF-2851 (2) rouge/vert — une FAMILLE portée comme classe : refus FAIL qui nomme l'erreur et liste les classes de la famille ; une de ces classes passe", () => {
    const membres = REF.classes.filter((k) => k.famille === FAMILLE).map((k) => k.cle);
    if (REF.classes.some((k) => k.cle === FAMILLE)) throw new Error("la famille d'essai est aussi une clé de classe : le cas ne reproduit rien");
    refuse(jouer([ligne({ classe: FAMILLE })]), new RegExp(`« ${FAMILLE} » est une FAMILLE du référentiel, pas une clé de classe — choisir l'une des ${membres.length} classe\\(s\\) de cette famille : .*${membres[0]}`));
    passe(jouer([ligne({ classe: membres[0] })]));
  });
  check("TF-2851 (2) vert — une clé vraiment inconnue (ni classe ni famille) garde son message « inconnue du référentiel »", () => {
    refuse(jouer([ligne({ classe: "ni-classe-ni-famille" })]), /inconnue du référentiel/);
  });
  // TF-2314 (10/11/2026, RT-58 de Produit-84) — LA COPIE AU SAS SE LIE AU VERDICT. Fautif : un lot qui rend FAIL est copié au sas dans la même commande (2 fois, 04/11 et 09/11).
  // `--remettre` joue le juge puis copie : un lot FAIL ne laisse RIEN au sas et la sortie est 1 ; un lot conforme est copié avec son sidecar, sortie 0 ; la remise rejouée est
  // sans effet ; un fichier déjà au sas avec un autre contenu, un sidecar absent et un sas introuvable sont refusés.
  {
    const sasT = join(D, "sas"); mkdirSync(sasT, { recursive: true });
    const poser = (nom, md, avecSidecar = true) => {
      const base = join(D, nom);
      writeFileSync(`${base}.md`, md, "utf8");
      if (avecSidecar) writeFileSync(`${base}.tf.jsonl`, ligne() + "\n", "utf8");
      return `${base}.md`;
    };
    const remettre = (lotMdChemin, sas = sasT) => spawnSyncS(process.execPath, [join(ICI_S, "oracle-lot-retours.mjs"), lotMdChemin, "--remettre", sas], { encoding: "utf8" });
    const auSas = () => readdirSync(sasT).sort().join(" | ");
    const fautif = poser("PROD - RETOURS - 20261013r", "# lot\n\nUn lot sans ses sections obligatoires.\n");
    const conforme = poser("PROD - RETOURS - 20261013s", lotMd());
    check("TF-2314 rouge — un lot dont le juge rend FAIL n'est PAS copié au sas : sortie 1, sas intact", () => {
      const r = remettre(fautif);
      if (r.status !== 1) throw new Error(`sortie ${r.status}, attendu 1 : ${(r.stdout || "").slice(0, 200)}`);
      if (auSas() !== "") throw new Error(`le sas contient ${auSas()} alors que le verdict est FAIL`);
      if (!/NON FAITE/.test(r.stderr || "")) throw new Error(`la sortie ne dit pas que la remise n'est pas faite : ${(r.stderr || "").slice(0, 200)}`);
    });
    check("TF-2314 vert — un lot conforme est copié avec son sidecar, sortie 0 (le remède de la sortie en échec se joue)", () => {
      const r = remettre(conforme);
      if (r.status !== 0) throw new Error(`sortie ${r.status}, attendu 0 : ${(r.stdout || "").slice(0, 200)} ${(r.stderr || "").slice(0, 200)}`);
      if (auSas() !== "PROD - RETOURS - 20261013s.md | PROD - RETOURS - 20261013s.tf.jsonl") throw new Error(`sas : ${auSas()}`);
    });
    check("TF-2314 vert — la remise rejouée sur un contenu identique est sans effet et sortie 0", () => {
      const r = remettre(conforme);
      if (r.status !== 0 || !/déjà au sas/.test(r.stderr || "")) throw new Error(`sortie ${r.status} : ${(r.stderr || "").slice(0, 200)}`);
    });
    // TF-2821 et TF-2997 (05/12/2026) : un lot REMIS ne s'inscrit plus. L'écriture ordinaire échoue ; le contournement délibéré (`chmod`) la rend, et le refus
    // de la remise sur un AUTRE contenu (cas suivant) reste jugé pour ce contournement.
    check("TF-2997 rouge/vert — après la remise, le lot et son sidecar sont en LECTURE SEULE : une écriture ordinaire est refusée ; le lot non remis reste inscriptible", () => {
      const md = join(D, "PROD - RETOURS - 20261013s.md"), sc = join(D, "PROD - RETOURS - 20261013s.tf.jsonl");
      for (const f of [md, sc]) {
        let refuse = null;
        try { writeFileSync(f, "écrasement ordinaire", "utf8"); } catch (e) { refuse = e.code; }
        if (!["EPERM", "EACCES"].includes(refuse)) throw new Error(`${f} : l'écriture ordinaire d'un lot remis n'est pas refusée (${refuse})`);
      }
      if (readFileSync(md, "utf8") !== lotMd()) throw new Error("le contenu du lot remis a changé");
      const nonRemis = poser("PROD - RETOURS - 20261013y", lotMd());
      writeFileSync(nonRemis, lotMd("\nretouche d'un lot non remis\n"), "utf8");
    });
    check("TF-2314 rouge — un fichier déjà au sas avec un AUTRE contenu est refusé (R-49), sortie 2, sas intact", () => {
      // Le contournement DÉLIBÉRÉ du verrou de TF-2997 : le lot remis est rendu inscriptible pour rejouer la réécriture que la remise doit refuser.
      chmodSync(join(D, "PROD - RETOURS - 20261013s.md"), 0o666);
      writeFileSync(join(D, "PROD - RETOURS - 20261013s.md"), lotMd("\nUne ligne ajoutée après la remise.\n"), "utf8");
      const avant = auSas();
      const r = remettre(conforme);
      if (r.status !== 2 || !/AUTRE contenu/.test(r.stderr || "")) throw new Error(`sortie ${r.status} : ${(r.stderr || "").slice(0, 200)}`);
      if (auSas() !== avant) throw new Error("le sas a changé");
    });
    // TF-2636 (RP-34 de Produit-79, 12/11/2026) : le juge rendait PASS avec l'avertissement « la porte du pilot REFUSERA ce lot tel quel (LOT-SIDECAR) », puis
    // `--remettre` copiait le lot au sas : un lot remis ne se modifie plus, la correction a coûté un lot de plus et 2 numéros de retour. Le refus prédit
    // bloque la COPIE (sortie 1) ; depuis TF-2761 (22/11/2026) le verdict du juge est lui-même FAIL.
    const avecSidecar = (nom, md, lignes) => {
      const base = join(D, nom);
      writeFileSync(`${base}.md`, md, "utf8");
      writeFileSync(`${base}.tf.jsonl`, lignes.join("\n") + "\n", "utf8");
      return `${base}.md`;
    };
    const FAMILLE_T = REF.classes[0].famille;
    check("TF-2636 rouge — un sidecar dont la famille de classe est INCONNUE n'est PAS copié au sas : sortie 1, sas intact, la remise dit LOT-SIDECAR", () => {
      const lot = avecSidecar("PROD - RETOURS - 20261013v", lotMd("\nclasse-neuve-essai\n"),
        [ligne({ classe: "classe-a-creer", classe_proposee: { cle: "classe-neuve-essai", famille: "famille-qui-n-existe-pas", libelle: "Essai" } })]);
      const avant = auSas();
      const r = remettre(lot);
      if (!/^verdict : FAIL[^\n]*la porte du pilot REFUSERA/m.test(r.stdout || "")) throw new Error(`le juge ne prédit pas le refus (le cas ne reproduit pas RP-34) : ${(r.stdout || "").slice(0, 300)}`);
      if (r.status !== 1) throw new Error(`sortie ${r.status}, attendu 1 : ${(r.stderr || "").slice(0, 200)}`);
      if (auSas() !== avant) throw new Error(`le sas a changé : ${auSas()}`);
      if (!/NON FAITE/.test(r.stderr || "") || !/LOT-SIDECAR/.test(r.stderr || "")) throw new Error(`la sortie ne dit pas pourquoi la remise n'est pas faite : ${(r.stderr || "").slice(0, 240)}`);
    });
    check("TF-2636 vert — le remède joué (le sidecar corrigé, sous l'indice suivant) est copié, sortie 0", () => {
      const lot = avecSidecar("PROD - RETOURS - 20261013w", lotMd("\nclasse-neuve-essai\n"),
        [ligne({ classe: "classe-a-creer", classe_proposee: { cle: "classe-neuve-essai", famille: FAMILLE_T, libelle: "Essai" } })]);
      const avant = auSas();
      const r = remettre(lot);
      if (r.status !== 0) throw new Error(`sortie ${r.status}, attendu 0 : ${(r.stdout || "").slice(0, 200)} ${(r.stderr || "").slice(0, 200)}`);
      if (auSas() === avant || !/20261013w\.md/.test(auSas()) || !/20261013w\.tf\.jsonl/.test(auSas())) throw new Error(`le lot corrigé n'est pas au sas : ${auSas()}`);
    });
    check("TF-2761 rouge — le juge SEUL (sans --remettre) rend FAIL et sortie 1 sur un refus prédit : plus de PASS qui annonce son propre refus", () => {
      const lot = avecSidecar("PROD - RETOURS - 20261013x", lotMd("\nclasse-neuve-essai\n"),
        [ligne({ classe: "classe-a-creer", classe_proposee: { cle: "classe-neuve-essai", famille: "famille-qui-n-existe-pas", libelle: "Essai" } })]);
      const r = spawnSyncS(process.execPath, [join(ICI_S, "oracle-lot-retours.mjs"), lot], { encoding: "utf8" });
      if (r.status !== 1) throw new Error(`sortie ${r.status}, attendu 1 (LOT-SIDECAR rend FAIL) :${(r.stdout || "").slice(0, 200)}`);
    });
    check("TF-2314 rouge — un lot sans sidecar et un sas introuvable ne sont pas remis, sortie 2", () => {
      const sansSidecar = poser("PROD - RETOURS - 20261013t", lotMd(), false);
      const r1 = remettre(sansSidecar);
      if (r1.status !== 2 || !/sidecar introuvable/.test(r1.stderr || "")) throw new Error(`sans sidecar : sortie ${r1.status} ${(r1.stderr || "").slice(0, 160)}`);
      const r2 = remettre(poser("PROD - RETOURS - 20261013u", lotMd()), join(D, "sas-absent"));
      if (r2.status !== 2 || !/sas introuvable/.test(r2.stderr || "")) throw new Error(`sas absent : sortie ${r2.status} ${(r2.stderr || "").slice(0, 160)}`);
    });
  }
  try { rmSync(D, { recursive: true, force: true }); } catch { /* verrou toléré */ }
}

// ---- LOT-OCTETS (TF-2777, 22/11/2026) : un caractère de contrôle dans le .md d'un lot est refusé ----------
// Le fait : le lot 20261122f de Produit-12 est parti avec un NUL à la ligne 5 (« \00-retours » écrit dans une chaîne
// non brute) ; le juge ne lisait le caractère de contrôle que dans le sidecar. Rouge : le NUL est refusé, sa ligne et son
// code sont dits. Vert : le même lot sans NUL passe ; tabulation, retour chariot (CRLF) et accents passent ; un lot
// antérieur au 22/11 n'est pas accusé (antériorité déclarée).
{
  const { mkdirSync, readdirSync } = await import("node:fs");
  const { spawnSync } = await import("node:child_process");
  const { dirname } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const AUJ_O = "20261122";
  const corps = `# lot\n\n${R45}\n${R46}\n`;
  const octets = (nom, texte) => constat(verifier(lot(nom), texte, { aujourdhui: AUJ_O }), "LOT-OCTETS");
  check("LOT-OCTETS rouge — TF-2777 : un NUL en ligne 5 est refusé (FAIL), la ligne et le code U+0000 sont dits, le verdict est FAIL", () => {
    const texte = `# lot\n\n- a\n- b\n- copier dans \u0000-retours\n\n${R45}\n${R46}\n`;
    const r = verifier(lot("20261122a"), texte, { aujourdhui: AUJ_O });
    const c = constat(r, "LOT-OCTETS");
    if (!c || c.statut !== "FAIL" || !/ligne 5 \(U\+0000\)/.test(c.message)) throw new Error(`${c && c.statut} — ${c && c.message}`);
    if (r.verdict !== "FAIL") throw new Error(`verdict ${r.verdict}`);
    if (!/\\00-retours/.test(c.remede || "")) throw new Error(`le remède ne nomme pas la cause (« \\00-retours ») : ${c.remede}`);
  });
  check("LOT-OCTETS rouge — TF-2777 : un caractère de contrôle autre que le NUL (U+0008, U+007F) est refusé aussi", () => {
    for (const ch of ["\u0008", "\u007f", "\u001b"]) {
      const c = octets("20261122b", `${corps}une ligne avec ${ch} dedans\n`);
      if (!c || c.statut !== "FAIL") throw new Error(`U+${ch.charCodeAt(0).toString(16)} : ${c && c.statut}`);
    }
  });
  check("LOT-OCTETS vert — TF-2777 : le remède joué (le lot sans le NUL) passe", () => {
    const c = octets("20261122c", `# lot\n\n- a\n- b\n- copier dans le sas \`<pilot>\\input\\00-retours\\_arrivee\`\n\n${R45}\n${R46}\n`);
    if (!c || c.statut !== "PASS") throw new Error(`${c && c.statut} — ${c && c.message}`);
  });
  check("LOT-OCTETS vert — TF-2777 : tabulation, fins de ligne CRLF et accents ne sont pas des caractères de contrôle accusés", () => {
    const c = octets("20261122d", `${corps}\ttabulation, é à ç, œ — « guillemets »\n`.split("\n").join("\r\n"));
    if (!c || c.statut !== "PASS") throw new Error(`${c && c.statut} — ${c && c.message}`);
  });
  check("LOT-OCTETS borne — TF-2777 : un lot daté d'avant le 22/11/2026 n'est pas accusé, et la règle le dit (antériorité déclarée)", () => {
    const c = constat(verifier(lot("20261121a"), `${corps}avec \u0000 dedans\n`, { aujourdhui: AUJ_O }), "LOT-OCTETS");
    if (!c || c.statut !== "SANS_OBJET" || !/antériorité déclarée/.test(c.message)) throw new Error(`${c && c.statut} — ${c && c.message}`);
  });
  check("LOT-OCTETS rouge — TF-2777 : la CLI sur un fichier au NUL sort en 1 et nomme LOT-OCTETS ; `--remettre` ne copie rien au sas", () => {
    const D_O = mkdtempSync(join(tmpdir(), "lot-octets-"));
    try {
      const sas = join(D_O, "sas"); mkdirSync(sas);
      const f = join(D_O, "PROD - RETOURS - 20261122e.md");
      writeFileSync(f, `# lot\n\n- copier dans \u0000-retours\n\n${R45}\n${R46}\n`, "utf8");
      writeFileSync(join(D_O, "PROD - RETOURS - 20261122e.tf.jsonl"), "", "utf8");
      const r = spawnSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), "oracle-lot-retours.mjs"), f, "--remettre", sas], { encoding: "utf8" });
      if (r.status !== 1) throw new Error(`sortie ${r.status}, attendu 1 : ${(r.stdout || "").slice(0, 300)}`);
      if (!/\[FAIL\] LOT-OCTETS/.test(r.stdout || "")) throw new Error(`LOT-OCTETS non nommé : ${(r.stdout || "").slice(0, 400)}`);
      if (readdirSync(sas).length !== 0) throw new Error(`le sas contient ${readdirSync(sas).join(", ")}`);
    } finally { rmSync(D_O, { recursive: true, force: true }); }
  });
}

// ---- TF-2997, TF-2821, TF-2922 (05/12/2026) : UN NOM DE LOT PRIS PAR UNE AUTRE SESSION SE REFUSE ---------------------------------------------------
// Le fait : le 15/11 (deux sessions, le premier indice libre pris deux fois, le lot remis écrasé), le 27/11 (un second « 20261127c » au sas, ses RT-64 à RT-66
// déjà définis) et le 01/12 (un lot écrit à un indice choisi à la main, déjà pris par une autre session, remplacé sans avertissement). Un pilot jetable est posé
// dans un parc jetable, avec ses tables de pseudonymes jetables : le produit « CalculatriceZorglubZAP » y est « Produit-01 ». Rouge : le nom pris au sas par un autre
// contenu, le nom ingéré sous sa graphie pseudonymisée, les identifiants définis par un lot du sas. Vert : le remède joué (l'indice suivant), le lot identique déjà
// remis, le nom libre.
{
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { createHash } = await import("node:crypto");
  const T = mkdtempSync(join(tmpdir(), "lot-nom-pris-"));
  const avant = { c: process.env.FORGE_NOMS_INTERDITS, p: process.env.FORGE_PRODUITS_PSEUDO, r: process.env.FORGE_ROOT, g: process.env.FORGE_REGISTRE };
  writeFileSync(join(T, "_noms.json"), JSON.stringify({ noms: ["Zorglub"], identifiants: [], sigles: [], pseudonymes: { Zorglub: "Client-A" } }), "utf8");
  writeFileSync(join(T, "_prod.json"), JSON.stringify({ produits: { "CalculatriceZorglubZAP": "Produit-01" } }), "utf8");
  process.env.FORGE_NOMS_INTERDITS = join(T, "_noms.json");
  process.env.FORGE_PRODUITS_PSEUDO = join(T, "_prod.json");
  process.env.FORGE_ROOT = join(T, "parc");
  const pilot = join(T, "parc", "digit-ai-factory"), boite = join(pilot, "input", "00-retours"), sas = join(boite, "_arrivee");
  mkdirSync(join(boite, "old"), { recursive: true }); mkdirSync(sas, { recursive: true }); mkdirSync(join(pilot, "todo"), { recursive: true });
  const retours = join(T, "parc", "CalculatriceZorglubZAP", "forge", "retours");
  mkdirSync(retours, { recursive: true });
  const registre = join(T, "REGISTRE.jsonl");
  writeFileSync(registre, "", "utf8");
  process.env.FORGE_REGISTRE = registre;
  const AUJ = "20261201";
  const REEL = "CalculatriceZorglubZAP", PSEUDO = "Produit-01";
  const CORPS = (ids, extra = "") => `# lot\n\n| Réf | gravité | retour |\n|---|---|---|\n${ids.map((i) => `| ${i} | majeur | un retour |`).join("\n")}\n\n${R45}\n${R46}\n${extra}`;
  const poser = (dossier, prefixe, cle, ids, sidecar) => {
    const base = join(dossier, `${prefixe} - RETOURS - ${cle}`);
    writeFileSync(`${base}.md`, CORPS(ids), "utf8");
    writeFileSync(`${base}.tf.jsonl`, sidecar + "\n", "utf8");
    return `${base}.md`;
  };
  const SC_AUTRE = '{"schema":1,"titre":"le lot de l autre session"}', SC_MIEN = '{"schema":1,"titre":"mon lot"}';
  const juge = (chemin) => verifier(chemin, undefined, { aujourdhui: AUJ });
  // L'autre session a remis son lot 20261201f au sas, sous le nom réel du produit.
  poser(sas, REEL, "20261201f", ["RT-64"], SC_AUTRE);
  const mien = poser(retours, REEL, "20261201f", ["RT-70"], SC_MIEN);

  check("TF-2997 rouge — mon lot porte le nom d'un lot DÉJÀ au sas, d'un autre contenu : FAIL LOT-NOM-PRIS, le remède nomme l'indice libre et l'outil", () => {
    const r = juge(mien);
    const c = constat(r, "LOT-NOM-PRIS");
    if (!c || c.statut !== "FAIL" || r.verdict !== "FAIL") throw new Error(`LOT-NOM-PRIS ${c && c.statut}, verdict ${r.verdict}`);
    if (!/AUTRE contenu/.test(c.message) || !/20261201f\.md/.test(c.message)) throw new Error(`le message ne dit pas quel fichier est pris : ${c.message}`);
    if (!/allouer-indice\.mjs/.test(c.remede) || !/--aussi/.test(c.remede) || !/--reserver/.test(c.remede) || !/reserver-identifiant/.test(c.remede)) throw new Error(`remède incomplet : ${c.remede}`);
  });
  check("TF-2997 vert — le remède joué : le même contenu, sous l'indice suivant (« g »), passe LOT-NOM-PRIS", () => {
    const suivant = poser(retours, REEL, "20261201g", ["RT-70"], SC_MIEN);
    const c = constat(juge(suivant), "LOT-NOM-PRIS");
    if (!c || c.statut !== "PASS") throw new Error(`${c && c.statut} — ${c && c.message}`);
  });
  check("TF-2997 vert — le lot déjà remis à l'identique (fins de ligne CRLF comprises) n'est pas accusé : remise sans effet", () => {
    const lotRemis = poser(retours, REEL, "20261201h", ["RT-71"], SC_MIEN);
    writeFileSync(join(sas, `${REEL} - RETOURS - 20261201h.md`), CORPS(["RT-71"]).split("\n").join("\r\n"), "utf8");
    writeFileSync(join(sas, `${REEL} - RETOURS - 20261201h.tf.jsonl`), SC_MIEN + "\r\n", "utf8");
    const c = constat(juge(lotRemis), "LOT-NOM-PRIS");
    if (!c || c.statut !== "PASS" || !/à l'identique/.test(c.message)) throw new Error(`${c && c.statut} — ${c && c.message}`);
  });
  check("TF-2997 borne — un lot déposé AU SAS lui-même, ou sans pilot à portée, rend SANS_OBJET et le dit", () => {
    const auSas = constat(juge(join(sas, `${REEL} - RETOURS - 20261201f.md`)), "LOT-NOM-PRIS");
    if (!auSas || auSas.statut !== "SANS_OBJET") throw new Error(`au sas : ${auSas && auSas.statut}`);
    process.env.FORGE_ROOT = join(T, "nulle-part");
    const sansPilot = constat(juge(mien), "LOT-NOM-PRIS");
    process.env.FORGE_ROOT = join(T, "parc");
    // Sans FORGE_ROOT valide, le pilot qui porte le module (ce dépôt) répond : le sas réel n'a aucun lot de ce nom, donc le nom est libre ou la règle est sans objet.
    if (!sansPilot || !["SANS_OBJET", "PASS"].includes(sansPilot.statut)) throw new Error(`sans pilot : ${sansPilot && sansPilot.statut}`);
  });

  // TF-2922 — R-49 lit le nom ET l'empreinte sous leur graphie pseudonymisée : l'ingestion les consigne ainsi.
  const sidecarIngere = `{"schema":1,"titre":"un lot de ${REEL}"}`;
  const lotIngere = poser(retours, REEL, "20261127c", ["RT-64", "RT-65", "RT-66"], sidecarIngere);
  const shaPseudo = createHash("sha256").update(`{"schema":1,"titre":"un lot de ${PSEUDO}"}\n`).digest("hex");
  writeFileSync(registre, JSON.stringify({ ev: "ingestion", ts: "2026-11-27T10:00:00.000Z", lot_sha: shaPseudo, fichier: `input/00-retours/${PSEUDO} - RETOURS - 20261127c.tf.jsonl`, creations: 3 }) + "\n", "utf8");
  check("TF-2922 vert — mon propre lot, déjà ingéré sous son nom pseudonymisé, est reconnu (empreinte du fichier pseudonymisé) : R-49 PASS", () => {
    const c = constat(juge(lotIngere), "R-49");
    if (!c || c.statut !== "PASS" || !/n'a pas été réécrit/.test(c.message)) throw new Error(`${c && c.statut} — ${c && c.message}`);
  });
  check("TF-2922 rouge — un AUTRE lot de même nom que le lot ingéré (autre session, autre contenu) : FAIL R-49, l'indice suivant et le renumérotage sont prescrits", () => {
    const second = poser(retours, REEL, "20261127c", ["RT-64"], `{"schema":1,"titre":"le second lot du jour, d'une autre session"}`);
    const r = juge(second);
    const c = constat(r, "R-49");
    if (!c || c.statut !== "FAIL" || r.verdict !== "FAIL") throw new Error(`${c && c.statut} / ${r.verdict} — le nom réel ne retrouve pas l'ingestion consignée sous le pseudonyme`);
    if (!/AUTRE session/.test(c.remede) || !/INDICE SUIVANT/.test(c.remede)) throw new Error(`remède : ${c.remede}`);
  });

  // TF-2922 — LOT-IDS lit le sas : les RT-64 d'un lot remis et pas encore accueilli ne se redéfinissent pas.
  check("TF-2922 rouge — un lot d'un indice plus tard reprend RT-90, défini par le lot d'une autre session posé AU SAS : FAIL LOT-IDS, premier libre donné", () => {
    poser(sas, REEL, "20261201c", ["RT-90", "RT-91"], SC_AUTRE);
    const posterieur = poser(retours, REEL, "20261201d", ["RT-90"], SC_MIEN);
    const c = constat(juge(posterieur), "LOT-IDS");
    if (!c || c.statut !== "FAIL" || !/20261201c\.md/.test(c.message)) throw new Error(`${c && c.statut} — ${c && c.message}`);
    if (!/RT-92/.test(c.remede)) throw new Error(`premier libre attendu RT-92 : ${c.remede}`);
  });
  check("TF-2922 vert — le remède joué (RT-92) passe LOT-IDS ; un lot d'un indice PLUS TÔT que celui du sas n'est pas accusé", () => {
    const corrige = poser(retours, REEL, "20261201e", ["RT-92"], SC_MIEN);
    const c = constat(juge(corrige), "LOT-IDS");
    if (!c || c.statut !== "PASS") throw new Error(`${c && c.statut} — ${c && c.message}`);
    const plusTot = poser(retours, REEL, "20261201b", ["RT-90"], SC_MIEN);
    const p = constat(juge(plusTot), "LOT-IDS");
    if (!p || p.statut !== "PASS") throw new Error(`un lot antérieur au sas est accusé : ${p && p.statut} — ${p && p.message}`);
  });

  for (const [k, v] of [["FORGE_NOMS_INTERDITS", avant.c], ["FORGE_PRODUITS_PSEUDO", avant.p], ["FORGE_ROOT", avant.r], ["FORGE_REGISTRE", avant.g]]) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  try { rmSync(T, { recursive: true, force: true }); } catch { /* verrou toléré */ }
}

// ---- TF-1473 : un IMPORT sans fichier de script (node -e) ne doit pas exécuter la CLI ---------
// La garde d'exécution directe comparait import.meta.url à endsWith(process.argv[1] || "") : un
// argv[1] VIDE (cas de `node -e "import(...)"`, où aucun fichier n'est passé en argument) rend
// endsWith("") toujours vrai, donc la CLI s'exécutait quand même, affichait l'usage et sortait en 2.
{
  const { spawnSync } = await import("node:child_process");
  const { dirname } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const ICI = dirname(fileURLToPath(import.meta.url));
  check("TF-1473 — importé depuis `node -e` (argv[1] vide), le module ne se prend plus pour la CLI", () => {
    const code = `import(${JSON.stringify("file://" + ICI.split("\\").join("/") + "/oracle-lot-retours.mjs")}).then(m => { console.log("IMPORT_OK", typeof m.verifier); });`;
    const r = spawnSync(process.execPath, ["-e", code], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(`exit ${r.status} — l'import seul déclenche la CLI (usage + exit 2) : ${(r.stdout || "") + (r.stderr || "")}`);
    if (!/IMPORT_OK function/.test(r.stdout || "")) throw new Error(`sortie inattendue : ${r.stdout}`);
  });
}

// ---- TF-1752 (15/10/2026) : « gabarit non marqué » RATTACHE un document à son gabarit (R-46) ----------
// Un gabarit venu d'ailleurs n'émet aucun `gd-…` ; le gabarit des lots prescrit alors la formule
// « gabarit non marqué : <chemin> ». Vert : elle vaut rattachement, même sans le mot « version ». Rouge :
// une section qui ne porte ni rattachement ni déclaration d'absence reste refusée.
check("verte TF-1752 — « gabarit non marqué : <chemin> » vaut rattachement R-46", () => {
  const c = constat(verifier(lot("20261015a"), `# lot\n\n${R45}\n## Retours sur les documents produits\n\n| rapport | gabarit non marqué : kit-audit/rapport.md | section absente |\n`, { aujourdhui: "20261015" }), "R-46");
  if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`);
});
check("rouge TF-1752 — une section R-46 sans rattachement ni absence déclarée reste refusée", () => {
  const c = constat(verifier(lot("20261015a"), `# lot\n\n${R45}\n## Retours sur les documents produits\n\n| rapport | un gabarit quelconque | section absente |\n`, { aujourdhui: "20261015" }), "R-46");
  if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"}`);
});

// ---- TF-1757 (15/10/2026) : « aucun item » AU REGISTRE SE PROUVE PAR LA RECHERCHE CITÉE, SANS BORNE -----
// Le 15/10, un retour déclaré « aucun item » doublonnait TF-1201 : `grep … | head -5` avait coupé la
// sixième ligne. Règle LOT-RATTACHEMENT, avertissante. Rouge : « aucun item » sans section Rattachement ;
// section sans commande citée ou sans « N ligne(s) trouvée(s) » ; commande bornée (head, -n,
// --max-count, Select-Object -First) sans total cité. Vert : commande sans borne et compte ; commande
// bornée avec son total ; lot qui ne déclare pas « aucun item » : sans objet.
{
  const base = `# lot\n\n${R45}\n${R46}\n| RT-1 | majeur | un retour, aucun item au registre du pilot |\n`;
  const RAT = (cmd, compte) => `\n## Rattachement\n\nRegistre interrogé le 15/10/2026 : \`${cmd}\` → ${compte}.\nItems recoupés : aucun.\n`;
  const lr = (txt) => constat(verifier(lot("20261015b"), txt, { aujourdhui: "20261015" }), "LOT-RATTACHEMENT");
  const av = (c, re) => { if (!c || c.statut !== "AVERTISSEMENT" || (re && !re.test(c.message))) throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`); };
  check("rouge TF-1757 — « aucun item » sans section Rattachement : avertissement", () => av(lr(base), /Rattachement/));
  check("rouge TF-1757 — section sans le compte « N ligne(s) trouvée(s) » : avertissement", () => av(lr(base + RAT('grep -n "stash" todo/TODO.jsonl', "rien")), /ligne\(s\) trouvée\(s\)/));
  check("rouge TF-1757 — commande bornée par head sans total cité : avertissement (le cas du 15/10)", () => av(lr(base + RAT('grep -n "README" todo/TODO.jsonl | head -5', "5 ligne(s) trouvée(s)")), /borne/));
  check("rouge TF-1757 — Select-Object -First sans total : avertissement", () => av(lr(base + RAT('Select-String README todo/TODO.jsonl | Select-Object -First 3', "3 ligne(s) trouvée(s)")), /borne/));
  check("verte TF-1757 — commande sans borne et compte cité : PASS", () => {
    const c = lr(base + RAT('grep -c "README" todo/TODO.jsonl', "7 ligne(s) trouvée(s)"));
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`);
  });
  check("verte TF-1757 — commande bornée AVEC son total cité : PASS", () => {
    const c = lr(base + RAT('grep -n "README" todo/TODO.jsonl | head -5', "5 ligne(s) trouvée(s) affichées sur un total de 12"));
    if (!c || c.statut !== "PASS") throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`);
  });
  check("borne TF-1757 — un lot qui ne déclare pas « aucun item » : sans objet, et le verdict n'est jamais bloqué par la règle", () => {
    const r = verifier(lot("20261015b"), `# lot\n\n${R45}\n${R46}`, { aujourdhui: "20261015" });
    const c = constat(r, "LOT-RATTACHEMENT");
    if (!c || c.statut !== "SANS_OBJET") throw new Error(`statut ${c ? c.statut : "absent"}`);
    if (verifier(lot("20261015b"), base, { aujourdhui: "20261015" }).constats.some((x) => x.regle === "LOT-RATTACHEMENT" && x.statut === "FAIL")) throw new Error("la règle bloque");
  });
}

// ---- TF-3172 (08/12/2026, RP-254) : UN COMPTE DE RATTACHEMENT SE REJOUE, IL NE SE CROIT PAS (LOT-COMPTES) ---------------------
// Le fait : un lot remis avec 3 comptes `grep -c` faux sur 3. Le juge recompte chaque motif en JavaScript sur le registre du pilot et ne
// lance JAMAIS la commande du lot. Registre de fixture (FORGE_REGISTRE) : la recette n'écrit ni ne lit le registre réel. Rouge : un compte
// faux (motif, écrit et mesuré cités). Vert : des comptes qui sortent du registre de fixture, `\|` compris. Non jugé : forme inconnue, motif
// qui demanderait l'exécution du shell, registre introuvable — jamais PASS. Silences : lot remis, lot ingéré, lot au pilot, lot antérieur.
{
  const { mkdtempSync, mkdirSync, writeFileSync, existsSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join, dirname } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const { spawnSync } = await import("node:child_process");
  const { rejouerGrepCompte, motifBreVersRegExp, SEUIL_COMPTES } = await import("./oracle-lot-retours.mjs");
  const ICI = dirname(fileURLToPath(import.meta.url));
  const T = mkdtempSync(join(tmpdir(), "lot-comptes-"));
  const registre = join(T, "TODO.jsonl");
  const LIGNES = [
    '{"id":"TF-0001","titre":"alpha beta"}', '{"id":"TF-0002","titre":"alpha gamma"}', '{"id":"TF-0003","titre":"alpha delta"}',
    '{"id":"TF-0004","titre":"beta seul"}', '{"id":"TF-0005","titre":"profil isol\\u00e9"}',
    '{"ev":"ingestion","fichier":"input/00-retours/PROD - RETOURS - 20261208k.tf.jsonl","lot_sha":"x"}',
  ];
  writeFileSync(registre, LIGNES.join("\n") + "\n", "utf8");
  const avant = process.env.FORGE_REGISTRE;
  process.env.FORGE_REGISTRE = registre;
  const TAB = (lignes) => `\n## Rattachement\n\nRegistre interrogé le 08/12/2026, une commande par retour, sans borne :\n\n| id | Commande jouée | Lignes | Items |\n|---|---|---|---|\n${lignes.join("\n")}\n`;
  const L = (cmd, n) => `| RP-1 | \`${cmd}\` → ${n} ligne(s) trouvée(s) | ${n} | aucun |`;
  const LOT = (corps, statut = "a_remettre") => `# lot\n\n- **Statut** : ${statut}\n\n${R45}\n${R46}\n${corps}`;
  const cc = (nom, txt, opts = { aujourdhui: "20261208" }) => verifier(nom, txt, opts).constats.filter((c) => c.regle === "LOT-COMPTES");
  const un = (nom, txt, opts) => cc(nom, txt, opts)[0];
  const attendre = (c, statut, re) => { if (!c || c.statut !== statut || (re && !re.test(c.message))) throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`); };
  try {
    check("rouge TF-3172 — un compte faux FAIL : le motif, le compte écrit et le compte mesuré sont cités, le verdict est FAIL", () => {
      const r = verifier(lot("20261208a"), LOT(TAB([L('grep -c "alpha" todo/TODO.jsonl', 5)])), { aujourdhui: "20261208" });
      const c = r.constats.find((x) => x.regle === "LOT-COMPTES");
      attendre(c, "FAIL", /« alpha » — écrit 5, mesuré 3/);
      if (r.verdict !== "FAIL") throw new Error(`verdict ${r.verdict}`);
      if (!/rejouer chaque commande/.test(c.remede || "")) throw new Error("le remède ne dit pas de rejouer la commande");
    });
    check("rouge TF-3172 — le cas du lot fautif : 3 comptes faux sur 3, tous nommés", () => {
      const c = un(lot("20261208a"), LOT(TAB([L('grep -c "alpha" todo/TODO.jsonl', 1), L('grep -c "profil isol" todo/TODO.jsonl', 0), L('grep -c "TF-000" todo/TODO.jsonl', 4)])));
      attendre(c, "FAIL", /3 compte\(s\) de rattachement faux sur 3/);
      for (const m of ["« alpha » — écrit 1, mesuré 3", "« profil isol » — écrit 0, mesuré 1", "« TF-000 » — écrit 4, mesuré 5"]) if (!c.message.includes(m)) throw new Error(`manque ${m} : ${c.message}`);
    });
    check("verte TF-3172 — des comptes qui sortent du registre de fixture : PASS (guillemets simples, alternative \\|, ancres, crochets)", () => {
      const c = un(lot("20261208a"), LOT(TAB([
        L('grep -c "alpha" todo/TODO.jsonl', 3), L("grep -c 'beta' todo/TODO.jsonl", 2), L('grep -c "gamma\\|delta" todo/TODO.jsonl', 2),
        L('grep -c "^{\\"id\\":\\"TF-000[1-3]" todo/TODO.jsonl', 3), L('grep -c "seul\\"}$" todo/TODO.jsonl', 1),
        L('grep -c "TF-0001" todo\\TODO.jsonl', 1), L('grep -c "zzz" todo/TODO.jsonl', 0)])));
      attendre(c, "PASS", /7 compte\(s\) de rattachement rejoué\(s\)/);
    });
    check("verte TF-3172 — la sémantique de grep -c : des LIGNES qui contiennent le motif, pas des occurrences", () => {
      const r = rejouerGrepCompte('grep -c "a" todo/TODO.jsonl', ["aaa", "b", "ab a", ""]);
      if (!r.jugee || r.mesure !== 2) throw new Error(JSON.stringify(r));
      const v = rejouerGrepCompte('grep -c "" todo/TODO.jsonl', ["x", "", "y"]);
      if (!v.jugee || v.mesure !== 3) throw new Error(`motif vide : ${JSON.stringify(v)}`);
    });
    check("verte TF-3172 — le motif BRE traduit : « a\\.c » littéral, « a.c » joker, « * » en tête littéral, « x\\+ »", () => {
      const compte = (bre, lignes) => { const t = motifBreVersRegExp(bre); if (!t.regex) throw new Error(`${bre} : ${t.raison}`); return lignes.filter((l) => t.regex.test(l)).length; };
      if (compte("a\\.c", ["a.c", "abc"]) !== 1) throw new Error("a\\.c");
      if (compte("a.c", ["a.c", "abc", "ac"]) !== 2) throw new Error("a.c");
      if (compte("*x", ["*x", "x"]) !== 1) throw new Error("*x");
      if (compte("bx\\+", ["bx", "bxxx", "b"]) !== 2) throw new Error("bx\\+");
      if (compte("a+b", ["a+b", "aab"]) !== 1) throw new Error("a+b : le + du BRE est littéral");
      if (compte("^a\\|b$", ["axx", "xxb", "xax", "xbx"]) !== 2) throw new Error("^a\\|b$");
      if (compte("(a)", ["(a)", "a"]) !== 1) throw new Error("(a) : les parenthèses du BRE sont littérales");
    });
    check("non jugé TF-3172 — une forme de commande inconnue n'est JAMAIS PASS : dite non jugée, aucun FAIL", () => {
      const r = verifier(lot("20261208a"), LOT(TAB([
        L('grep -c "alpha" todo/TODO.jsonl | head -5', 99), L('Select-String -Pattern alpha todo/TODO.jsonl', 99),
        L('grep -ci "alpha" todo/TODO.jsonl', 99), L('grep -c "alpha" ailleurs.jsonl', 99)])), { aujourdhui: "20261208" });
      const cs = r.constats.filter((x) => x.regle === "LOT-COMPTES");
      if (cs.length !== 1 || cs[0].statut !== "SANS_OBJET" || !/4 ligne\(s\) de rattachement NON JUGÉE\(S\), jamais PASS/.test(cs[0].message)) throw new Error(JSON.stringify(cs));
      if (r.constats.some((x) => x.regle === "LOT-COMPTES" && (x.statut === "PASS" || x.statut === "FAIL"))) throw new Error("une forme inconnue est jugée");
    });
    check("non jugé TF-3172 — un motif hors du sous-ensemble BRE (\\w, \\1, [[:alpha:]], \\{2\\}, groupe répété, $VAR, $(…)) est non jugé, aucun PASS", () => {
      for (const motif of ["\\walpha", "\\(a\\)\\1", "[[:alpha:]]", "a\\{2\\}", "\\(ab\\)*", "$HOME", "$(ls)", "a**", "a*b*c*", "x".repeat(201)]) {
        const c = un(lot("20261208a"), LOT(TAB([L(`grep -c "${motif}" todo/TODO.jsonl`, 3)])));
        attendre(c, "SANS_OBJET", /NON JUGÉE/);
      }
    });
    check("non jugé TF-3172 — un compte juste mais sans « → N » après la commande : non jugé (le motif est rejoué, le compte écrit manque)", () => {
      const c = un(lot("20261208a"), LOT(TAB(["| RP-1 | `grep -c \"alpha\" todo/TODO.jsonl` | 3 | aucun |"])));
      attendre(c, "SANS_OBJET", /compte écrit introuvable/);
    });
    check("rouge TF-3172 — la commande du lot n'est JAMAIS exécutée : ni la forme à injection, ni le motif à substitution ne laissent de trace", () => {
      const piege = join(T, "piege.txt").split("\\").join("/");
      const r1 = un(lot("20261208a"), LOT(TAB([L(`grep -c "alpha" todo/TODO.jsonl; echo x > ${piege}`, 3), L(`grep -c "$(echo x > ${piege})" todo/TODO.jsonl`, 3), L(`node -e "require('fs').writeFileSync('${piege}','x')" todo/TODO.jsonl`, 3)])));
      attendre(r1, "SANS_OBJET", /3 ligne\(s\) de rattachement NON JUGÉE\(S\)/);
      if (existsSync(piege)) throw new Error("la commande du lot a été exécutée");
    });
    check("non jugé TF-3172 — registre introuvable : les lignes sont dites non jugées, jamais PASS", () => {
      process.env.FORGE_REGISTRE = join(T, "absent.jsonl");
      try { attendre(un(lot("20261208a"), LOT(TAB([L('grep -c "alpha" todo/TODO.jsonl', 3)]))), "SANS_OBJET", /registre du pilot introuvable \(1 ligne\(s\) de rattachement NON JUGÉES, jamais PASS\)/); }
      finally { process.env.FORGE_REGISTRE = registre; }
    });
    check("borne TF-3172 — le lot FAUX d'un lot « remis le … » n'est pas jugé : le registre a bougé depuis la remise", () => {
      attendre(un(lot("20261208a"), LOT(TAB([L('grep -c "alpha" todo/TODO.jsonl', 5)]), "remis le 08/12/2026")), "SANS_OBJET", /ne se rejouent qu'AVANT la remise/);
    });
    check("borne TF-3172 — un lot sans ligne de statut n'est pas jugé (la règle ne juge que ce qui se dit a_remettre)", () => {
      attendre(un(lot("20261208a"), `# lot\n\n${R45}\n${R46}\n${TAB([L('grep -c "alpha" todo/TODO.jsonl', 5)])}`), "SANS_OBJET", /aucune ligne « Statut : a_remettre »/);
    });
    check("borne TF-3172 — un lot déjà INGÉRÉ au registre n'est pas jugé, même faux (sidecar nommé à un événement d'ingestion)", () => {
      attendre(un(lot("20261208k"), LOT(TAB([L('grep -c "alpha" todo/TODO.jsonl', 5)]))), "SANS_OBJET", /déjà ingéré/);
    });
    check("borne TF-3172 — un lot posé dans la boîte ou le sas du pilot n'est pas jugé (les portes jouent ce juge sur des lots remis) ; --comptes le rejoue", () => {
      const sas = join("input", "00-retours", "_arrivee", lot("20261208a"));
      attendre(un(sas, LOT(TAB([L('grep -c "alpha" todo/TODO.jsonl', 5)]))), "SANS_OBJET", /boîte ou le sas du pilot/);
      attendre(un(sas, LOT(TAB([L('grep -c "alpha" todo/TODO.jsonl', 5)])), { aujourdhui: "20261208", rejouerComptes: true }), "FAIL", /écrit 5, mesuré 3/);
    });
    check("borne TF-3172 — un lot antérieur à l'entrée en vigueur n'est pas accusé, et le seuil est celui du 08/12/2026", () => {
      if (SEUIL_COMPTES !== "20261208") throw new Error(`seuil ${SEUIL_COMPTES}`);
      attendre(un(lot("20261207a"), LOT(TAB([L('grep -c "alpha" todo/TODO.jsonl', 5)])), { aujourdhui: "20261208" }), "SANS_OBJET", /antérieur à l'entrée en vigueur/);
    });
    check("borne TF-3172 — un lot sans commande de rattachement : sans objet", () => {
      attendre(un(lot("20261208a"), LOT("")), "SANS_OBJET", /rien à rejouer/);
    });
    check("CLI TF-3172 — par la ligne de commande : sans --comptes le lot du sas est muet, avec --comptes le compte faux rend FAIL et exit 1", () => {
      const sas = join(T, "00-retours", "_arrivee");
      mkdirSync(sas, { recursive: true });
      const f = join(sas, "PROD - RETOURS - 20261208a.md");
      writeFileSync(f, LOT(TAB([L('grep -c "alpha" todo/TODO.jsonl', 5)])), "utf8");
      const jouer = (...extra) => { const r = spawnSync(process.execPath, [join(ICI, "oracle-lot-retours.mjs"), f, "--json", ...extra], { encoding: "utf8", env: { ...process.env, FORGE_REGISTRE: registre } }); return { code: r.status, c: (JSON.parse(r.stdout).constats || []).find((x) => x.regle === "LOT-COMPTES") }; };
      const sans = jouer();
      if (!sans.c || sans.c.statut !== "SANS_OBJET") throw new Error(`sans --comptes : ${sans.c && sans.c.statut}`);
      const avec = jouer("--comptes");
      if (!avec.c || avec.c.statut !== "FAIL" || avec.code !== 1) throw new Error(`avec --comptes : ${avec.c && avec.c.statut}, exit ${avec.code}`);
    });
  } finally {
    if (avant === undefined) delete process.env.FORGE_REGISTRE; else process.env.FORGE_REGISTRE = avant;
    try { rmSync(T, { recursive: true, force: true }); } catch { /* verrou toléré */ }
  }
}

// ---- TF-1759 (15/10/2026) : LE PRODUIT JOUE LE MODULE DU PILOT PAR UN RELAIS, PLUS UNE COPIE -------
// Recopié chez chaque produit, le module entier dérivait de l'histoire du produit, et une copie jouée
// avant sa recopie a fait refuser deux lots (TF-1568, TF-1569). Vert : le relais posé chez un produit
// jetable rend le MÊME verdict et le même code que le module du pilot, dans les deux sens, en CLI comme
// à l'import. Rouge : pilot introuvable → exit 2 et le dit, jamais un PASS ; le contrat d'héritage fait
// voyager le relais, pas le module.
{
  const { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, readFileSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join, dirname } = await import("node:path");
  const { fileURLToPath, pathToFileURL } = await import("node:url");
  const { spawnSync } = await import("node:child_process");
  const ICI = dirname(fileURLToPath(import.meta.url));
  const T = mkdtempSync(join(tmpdir(), "lot-relais-"));
  const parc = join(T, "parc");
  mkdirSync(join(parc, "digit-ai-factory", "gabarits"), { recursive: true });
  copyFileSync(join(ICI, "oracle-lot-retours.mjs"), join(parc, "digit-ai-factory", "gabarits", "oracle-lot-retours.mjs"));
  const retours = join(parc, "ProduitJouet", "forge", "retours");
  mkdirSync(retours, { recursive: true });
  const relais = join(retours, "oracle-lot.mjs");
  copyFileSync(join(ICI, "oracle-lot-relais.mjs"), relais);
  const bon = join(retours, "PROD - RETOURS - 20260824a.md"), mauvais = join(retours, "PROD - RETOURS - 20260824b.md");
  writeFileSync(bon, `# lot\n\n${R45}\n${R46}`, "utf8");
  writeFileSync(mauvais, `# lot\n\n${R46}`, "utf8");
  const env = { ...process.env, FORGE_ROOT: parc };
  const cli = (f, e = env) => spawnSync(process.execPath, [relais, f, "--json"], { encoding: "utf8", cwd: join(parc, "ProduitJouet"), env: e });
  check("TF-1759 vert — par le relais, le même verdict et le même code que le module du pilot, dans les deux sens", () => {
    for (const [f, code] of [[bon, 0], [mauvais, 1]]) {
      const r = cli(f);
      const direct = verifier(f);
      if (r.status !== code) throw new Error(`exit ${r.status} au lieu de ${code} pour ${f} : ${r.stderr}`);
      if (JSON.parse(r.stdout).verdict !== direct.verdict) throw new Error(`verdict relais ${JSON.parse(r.stdout).verdict} ≠ module ${direct.verdict}`);
    }
  });
  check("TF-1759 vert — importé, le relais rend les fonctions du pilot", () => {
    const code = `import(${JSON.stringify(pathToFileURL(relais).href)}).then(m => console.log("IMPORT", typeof m.verifier, m.VERSION, m.verifier(${JSON.stringify(mauvais)}).verdict))`;
    const r = spawnSync(process.execPath, ["--input-type=module", "-e", code], { encoding: "utf8", env });
    if (!/IMPORT function \d+\.\d+\.\d+ FAIL/.test(r.stdout || "")) throw new Error(`sortie : ${r.stdout}${r.stderr}`);
  });
  if (!require_absent_pilote()) console.log("  [NON JOUÉ] 1 cas — TF-1759 rouge pilot introuvable — ce poste porte c:\\dev\\digit-ai-factory ou ~\\.digit-ai-forge, que le relais trouve en repli");
  else check("TF-1759 rouge — pilot introuvable : exit 2 et le dit, jamais un PASS", () => {
    const seul = join(T, "seul", "forge", "retours");
    mkdirSync(seul, { recursive: true });
    copyFileSync(join(ICI, "oracle-lot-relais.mjs"), join(seul, "oracle-lot.mjs"));
    const r = spawnSync(process.execPath, [join(seul, "oracle-lot.mjs"), bon], { encoding: "utf8", env: { ...process.env, FORGE_ROOT: join(T, "nulle-part") } });
    if (r.status !== 2 || !/pilot introuvable/.test(r.stderr)) throw new Error(`exit ${r.status} : ${r.stdout}${r.stderr}`);
  });
  check("TF-1759 contrat — HERITAGE.json fait voyager le RELAIS sous forge/retours/oracle-lot.mjs", () => {
    const h = JSON.parse(readFileSync(join(ICI, "HERITAGE.json"), "utf8"));
    const a = h.artefacts.find((x) => x.cible === "forge/retours/oracle-lot.mjs");
    if (!a || a.source !== "gabarits/oracle-lot-relais.mjs" || a.mode !== "copie_conforme") throw new Error(`artefact : ${JSON.stringify(a)}`);
  });
  function require_absent_pilote() {
    // Le relais essaie aussi `c:\dev\digit-ai-factory` et `~\.digit-ai-forge` : sur un poste qui les porte,
    // le cas rouge se joue sur la seule résolution prioritaire, déjà prouvée par le cas vert.
    const { existsSync } = process.getBuiltinModule("node:fs");
    const { homedir } = process.getBuiltinModule("node:os");
    return ![join("c:\\dev\\digit-ai-factory", "gabarits", "oracle-lot-retours.mjs"), join(homedir(), ".digit-ai-forge", "digit-ai-factory", "gabarits", "oracle-lot-retours.mjs")].some((p) => existsSync(p));
  }
  try { rmSync(T, { recursive: true, force: true }); } catch { /* verrou toléré */ }
}

// ---- USAGE-LOT (TF-3505, D-341 (a) du 28/12/2026) : LE RELEVÉ D'USAGE VOYAGE AVEC LE LOT, OU SON ABSENCE SE DIT -----------
// Le cas fondateur, mesuré le 28/12/2026 : 46 lots écrits depuis la règle du 20/12, aucun ne cite un relevé d'usage. Les données
// sont fabriquées ici ; aucun relevé réel n'entre dans le dépôt.
{
  const { jugerReleve, verifierReleves, lignesUsage, SEUIL_USAGE, SCHEMA_RELEVE, FORMES_USAGE, jourPlus, GRACE_JOURS } = await import("./oracle-lot-retours.mjs");
  const { spawnSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");
  const { dirname } = await import("node:path");
  const MODULE = join(dirname(fileURLToPath(import.meta.url)), "oracle-lot-retours.mjs");
  const BLOQUE = jourPlus(SEUIL_USAGE, GRACE_JOURS);          // premier jour où la règle refuse
  const USAGE = (corps) => "# lot\n\n" + R45 + "\n" + R46 + "\n## Usage en service\n\n" + corps + "\n\n## Confirmations positives\n\nRien.\n";
  const EN_TETE = "| Version | Période | Forme | Numérateur | Dénominateur | Départ | Part non attribuée | Règle de mesure | Provenance | Changements depuis le relevé précédent |\n|---|---|---|---|---|---|---|---|---|---|\n";
  const LIGNE = "| 0.11.2 | du 23/12/2026 au 28/12/2026 | sorties | 2 | 66 | 5 sur 55 au 27/11/2026 | 43 en attente | du 22/12/2026 : un brouillon envoyé est utilisé | relevé par le produit | 0.11.1, 0.11.2 |";
  const juger = (jour, texte) => { const r = verifier(lot(`${jour}a`), texte, { aujourdhui: "20270201" }); return { c: constat(r, "USAGE-LOT"), verdict: r.verdict }; };

  check("USAGE-LOT borne — un lot du 28/12, veille de l'entrée en vigueur, n'est pas accusé : antériorité déclarée", () => {
    const { c } = juger("20261228", "# lot\n\n" + R45 + "\n" + R46);
    if (!c || c.statut !== "SANS_OBJET" || !/antériorité/.test(c.message)) throw new Error(`statut ${c ? c.statut : "absent"}`);
    if (SEUIL_USAGE !== "20261229") throw new Error("seuil USAGE-LOT dérivé");
  });
  check("USAGE-LOT grâce — section absente le jour du seuil : AVERTISSEMENT, le lot n'est pas refusé pour elle, et le message date la fin de la grâce", () => {
    const { c } = juger(SEUIL_USAGE, "# lot\n\n" + R45 + "\n" + R46);
    if (!c || c.statut !== "AVERTISSEMENT") throw new Error(`statut ${c ? c.statut : "absent"}`);
    if (!c.message.includes(jourPlus(BLOQUE, -1))) throw new Error("la fin de la grâce n'est pas datée");
    if (!/## Usage en service/.test(c.remede) || !/parce que/.test(c.remede)) throw new Error("le remède ne donne ni le titre exact ni la phrase d'absence");
  });
  check("USAGE-LOT rouge — section absente après la grâce : FAIL, et le verdict du lot est FAIL", () => {
    const { c, verdict } = juger(BLOQUE, "# lot\n\n" + R45 + "\n" + R46);
    if (!c || c.statut !== "FAIL" || verdict !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"}, verdict ${verdict}`);
  });
  check("USAGE-LOT rouge — section présente mais VIDE : l'omission ne vaut pas décision", () => {
    const { c } = juger(BLOQUE, USAGE("(à voir)"));
    if (!c || c.statut !== "FAIL" || !/ni ligne de relevé/.test(c.message)) throw new Error(`statut ${c ? c.statut : "absent"}`);
  });
  check("USAGE-LOT rouge — « aucun relevé d'usage » SANS motif : refusé, le remède demande le motif", () => {
    const { c } = juger(BLOQUE, USAGE("Aucun relevé d'usage sur ce lot."));
    if (!c || c.statut !== "FAIL" || !/sans son motif/.test(c.message)) throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`);
  });
  check("USAGE-LOT rouge — la phrase du gabarit laissée telle quelle (« parce que <motif> ») ne vaut pas un motif", () => {
    const { c } = juger(BLOQUE, USAGE("Aucun relevé d'usage sur ce lot, parce que <motif>."));
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"}`);
  });
  check("USAGE-LOT vert — l'absence MOTIVÉE vaut réponse, même repliée sur 2 lignes", () => {
    for (const phrase of ["Aucun relevé d'usage sur ce lot, parce que le produit n'est pas en service.", "Aucun relevé d’usage sur ce lot,\nparce qu'il ne clôt aucune version.", "Aucun relevé d'usage. Motif : produit en recette."]) {
      const { c } = juger(BLOQUE, USAGE(phrase));
      if (!c || c.statut !== "PASS") throw new Error(`« ${phrase} » : ${c ? c.statut : "absent"}`);
    }
  });
  check("USAGE-LOT vert — une ligne de relevé aux 10 colonnes du format commun : PASS", () => {
    const { c } = juger(BLOQUE, USAGE(EN_TETE + LIGNE));
    if (!c || c.statut !== "PASS" || !/1 ligne/.test(c.message)) throw new Error(`statut ${c ? c.statut : "absent"} — ${c && c.message}`);
  });
  check("USAGE-LOT rouge — la ligne du gabarit laissée à remplir (« <…> ») n'est pas un relevé", () => {
    const { c } = juger(BLOQUE, USAGE(EN_TETE + "| <x.y.z> | <du JJ/MM/AAAA au JJ/MM/AAAA> | <forme> | <n> | <n> | <n sur n au JJ/MM/AAAA> | <n> | <du JJ/MM/AAAA : …> | <relevé par le produit> | <…> |"));
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"}`);
  });
  check("USAGE-LOT rouge — une ligne de relevé en défaut est NOMMÉE avec ses fautes, même à côté d'une déclaration d'absence", () => {
    const fautive = LIGNE.replace("| sorties |", "| taux |").replace("| 2 | 66 |", "| 70 | 66 |").replace("relevé par le produit", "estimé");
    const { c } = juger(BLOQUE, USAGE(EN_TETE + fautive + "\n\nAucun relevé d'usage, parce que rien."));
    if (!c || c.statut !== "FAIL") throw new Error(`statut ${c ? c.statut : "absent"}`);
    for (const attendu of [/forme « taux » inconnue/, /provenance attendue/]) if (!attendu.test(c.message)) throw new Error(`faute non nommée : ${attendu} — ${c.message}`);
  });
  check("USAGE-LOT rouge — numérateur supérieur au dénominateur, et ligne à 9 cellules", () => {
    const a = lignesUsage(EN_TETE + LIGNE.replace("| 2 | 66 |", "| 70 | 66 |"));
    if (a.length !== 1 || !a[0].fautes.some((f) => /supérieur/.test(f))) throw new Error(JSON.stringify(a));
    const b = lignesUsage(EN_TETE + LIGNE.replace("| 43 en attente ", ""));
    if (b.length !== 1 || !/9 cellule/.test(b[0].fautes[0])) throw new Error(JSON.stringify(b));
  });
  check("USAGE-LOT vert — la forme « recherche » admet un résultat au-dessus de son seuil", () => {
    const a = lignesUsage(EN_TETE + LIGNE.replace("| sorties |", "| recherche |").replace("| 2 | 66 |", "| 0,82 | 0,75 |"));
    if (a.length !== 1 || a[0].fautes.length) throw new Error(JSON.stringify(a));
  });

  // Le format commun, jugé par `--releve` : des comptes seuls.
  const RELEVE = () => ({ schema: SCHEMA_RELEVE, produit: "ProduitJouet", version: "0.11.2", periode: { du: "2026-12-23", au: "2026-12-28" }, forme: "sorties",
    numerateur: 2, denominateur: 66, depart: { numerateur: 5, denominateur: 55, au: "2026-11-27" }, part_non_attribuee: 43,
    regle_mesure: { du: "2026-12-22", enonce: "un brouillon envoyé est utilisé" }, provenance: "releve_par_le_produit", changements: ["0.11.1", "0.11.2"],
    propres: { messages: 111, sorts: { supprime: 39, retouche: 2 }, lecture_distante: true } });
  check("relevé vert — les 12 champs du format, et des champs propres faits de comptes : aucun motif", () => {
    const m = jugerReleve(RELEVE());
    if (m.length) throw new Error(m.join(" ; "));
    if (Object.keys(FORMES_USAGE).length !== 5) throw new Error("les formes ne sont plus les 5 de la section 6 d'INTENTION.md");
  });
  check("relevé rouge — chaque champ retiré est nommé", () => {
    for (const champ of ["schema", "produit", "version", "periode", "forme", "numerateur", "depart", "part_non_attribuee", "regle_mesure", "provenance", "changements"]) {
      const r = RELEVE(); delete r[champ];
      if (!jugerReleve(r).length) throw new Error(`champ « ${champ} » retiré, aucun motif`);
    }
  });
  check("relevé rouge — un TEXTE sous « propres » est refusé : un relevé ne porte que des comptes", () => {
    const r = RELEVE(); r.propres.dernier_objet = "Relance du dossier de M. X";
    const m = jugerReleve(r);
    if (m.length !== 1 || !/propres\.dernier_objet/.test(m[0])) throw new Error(m.join(" ; "));
  });
  check("relevé rouge — champ hors format, numérateur supérieur, période à l'envers, provenance inconnue", () => {
    const r = RELEVE(); r.taux = 0.03; r.numerateur = 70; r.periode = { du: "2026-12-28", au: "2026-12-23" }; r.provenance = "estime";
    const m = jugerReleve(r).join(" ; ");
    for (const attendu of [/hors du format : taux/, /supérieur au dénominateur/, /à l'envers/, /provenance « estime »/]) if (!attendu.test(m)) throw new Error(`motif absent : ${attendu} — ${m}`);
  });
  check("relevé vert — la part non attribuée peut être un MOTIF, et le premier relevé se donne lui-même pour départ", () => {
    const r = RELEVE(); r.part_non_attribuee = "non mesurée : la source ne distingue pas les sorties en attente"; r.depart = { numerateur: 2, denominateur: 66, au: "2026-12-28" };
    const m = jugerReleve(r);
    if (m.length) throw new Error(m.join(" ; "));
  });
  {
    const D = mkdtempSync(join(tmpdir(), "releve-usage-"));
    const bon = join(D, "releves.jsonl"), mauvais = join(D, "mauvais.jsonl"), unSeul = join(D, "un.json");
    const faux = RELEVE(); faux.forme = "taux";
    writeFileSync(bon, [RELEVE(), RELEVE()].map((r) => JSON.stringify(r)).join("\n") + "\n");
    writeFileSync(mauvais, JSON.stringify(RELEVE()) + "\n" + JSON.stringify(faux) + "\n{pas du json\n");
    writeFileSync(unSeul, JSON.stringify(RELEVE(), null, 1));
    check("--releve vert et rouge — exit 0 sur 2 relevés conformes, exit 1 et les 2 lignes fautives nommées, exit 2 sur un fichier absent", () => {
      const cli = (...a) => spawnSync(process.execPath, [MODULE, "--releve", ...a], { encoding: "utf8" });
      const v = cli(bon), r = cli(mauvais, "--json"), u = cli(unSeul), abs = cli(join(D, "absent.jsonl"));
      if (v.status !== 0 || !/PASS \(2 relevé/.test(v.stdout)) throw new Error(`vert : exit ${v.status} ${v.stdout}${v.stderr}`);
      const j = JSON.parse(r.stdout);
      if (r.status !== 1 || j.verdict !== "FAIL" || j.constats.map((c) => c.ligne).join(",") !== "2,3") throw new Error(`rouge : exit ${r.status} ${r.stdout}`);
      if (u.status !== 0) throw new Error(`un seul relevé en .json : exit ${u.status}`);
      if (abs.status !== 2) throw new Error(`fichier absent : exit ${abs.status}`);
      if (verifierReleves(bon).releves !== 2) throw new Error("compte des relevés");
    });
    try { rmSync(D, { recursive: true, force: true }); } catch { /* verrou toléré */ }
  }
  check("USAGE-LOT contrat — le gabarit des lots porte la section, sa phrase d'absence et les 10 colonnes ; tel quel, il n'est pas un lot recevable", () => {
    const { readFileSync } = process.getBuiltinModule("node:fs");
    const ICI_U = dirname(fileURLToPath(import.meta.url));
    const g = readFileSync(join(ICI_U, "RETOURS-FORGES.md"), "utf8");
    if (!/^## Usage en service\s*$/m.test(g)) throw new Error("section absente du gabarit");
    if (!/Aucun relevé d'usage sur ce lot, parce que/.test(g)) throw new Error("phrase d'absence absente du gabarit");
    const { c } = juger(BLOQUE, g);
    if (!c || c.statut !== "FAIL") throw new Error(`le gabarit non rempli passe USAGE-LOT : ${c ? c.statut : "absent"}`);
    const f = readFileSync(join(ICI_U, "RELEVE-USAGE.md"), "utf8");
    for (const cle of Object.keys(FORMES_USAGE)) if (!f.includes("`" + cle + "`")) throw new Error(`forme « ${cle} » absente du gabarit du format`);
    // Fins de ligne (29/12/2026) : l'exemple se lit avec un saut de ligne Unix ou Windows. Le fait : l'essai de nuit du 29/12/2026 a rendu la porte de la
    // version stable rouge sur ce seul cas, vert sur le poste et sur la recette hébergée ; le candidat est un clone Windows, dont les fichiers portent des
    // retours chariot, et l'expression d'origine exigeait « \n » juste après ```json.
    const exempleDe = (texte) => /```json\r?\n([\s\S]*?)\r?\n```/.exec(texte);
    for (const [quoi, texte] of [["tel qu'il est sur le disque", f], ["en fins de ligne Unix", f.replace(/\r\n/g, "\n")], ["en fins de ligne Windows", f.replace(/\r?\n/g, "\r\n")]]) {
      const exemple = exempleDe(texte);
      if (!exemple) throw new Error(`exemple JSON absent du gabarit du format (${quoi})`);
      const m = jugerReleve(JSON.parse(exemple[1]));
      if (m.length) throw new Error(`l'exemple du gabarit du format ne passe pas son juge (${quoi}) : ${m.join(" ; ")}`);
    }
    // Témoin dans l'autre sens : l'expression d'origine, sans « \r? », ne lit pas la version aux retours chariot — c'est elle qui rougissait la porte.
    if (/```json\n([\s\S]*?)\n```/.exec(f.replace(/\r?\n/g, "\r\n"))) throw new Error("témoin : l'expression d'origine lit la version aux retours chariot, le cas ne prouve plus rien");
  });
}

console.log(`\noracle-lot-retours (TF-0597) : ${pass} PASS, ${echec} FAIL`);
process.exit(echec ? 1 : 0);
