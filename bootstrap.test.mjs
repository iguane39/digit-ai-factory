#!/usr/bin/env node
/**
 * bootstrap.test.mjs — recette de bootstrap.mjs sur dépôts git ÉPHÉMÈRES (aucun réseau :
 * BOOTSTRAP_SOURCE pointe un dossier de dépôts bare locaux portant les noms LUS dans la liste).
 *
 * Ce qu'elle prouve, dans les deux sens à chaque fois :
 *   1. poste vierge  → tous les dépôts de la liste sont clonés, preuves présentes, « Poste prêt », exit 0 ;
 *   2. une forge prend du retard sur son origin → SANS --pull : DÉFAUT « en retard de 1 »,
 *      exit 1, remède nommé (--pull) ; AVEC --pull : mise à jour, exit 0 ;
 *   3. dossier hérité à l'ancien nom (digit-ai-forge-seo, origin = ce dépôt) → renommé sur
 *      place vers digit-ai-forge-seo-geo, aucun doublon, exit 0 ;
 *   3 bis. les dépôts que la LISTE NE CONNAÎT PAS, cinq formes qui ne se détectent pas pareil :
 *      (a) second clone à origin identique · (b) répertoire non versionné · (c) rien n'est effacé ·
 *      (d) clone d'AVANT un renommage, origin à l'ancien nom, reconnu par la table d'alias ·
 *      (e) pierre tombale (PERIME.md) déclarée comme telle et non comme un accident ·
 *      (f) dépôt de l'écosystème hors liste, avec son propre origin, jamais vérifié ;
 *   4. preuve de point d'entrée absente → DÉFAUT, exit 1 ; restaurée → exit 0 ;
 *   5. outils attendus par les forges (ACT-07, TF-3338), sur un chemin fabriqué : outil présent, aucune ligne ;
 *      outil absent, une ligne [avert] sans toucher au verdict ; référentiel absent, illisible ou invalide, une ligne le dit ;
 *      voie conteneur (D-331 (b) du 28/12/2026), sur un Docker simulé, jamais le moteur du poste : image présente, l'outil
 *      sort des absents ; moteur arrêté, il reste absent et la ligne dit « arrêté » ; une image absente, elle seule est nommée.
 * Le pilot courant et les skills du poste ne sont JAMAIS touchés (--sans-pilot --sans-skills).
 *
 * Joué par oracles/self-tests.mjs (invariant I2 : tout *.test.mjs du dépôt est joué).
 */
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, renameSync, unlinkSync, readdirSync, chmodSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { retirer } from "./oracles/hook-ecriture.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const BOOTSTRAP = join(ICI, "bootstrap.mjs");
const base = mkdtempSync(join(tmpdir(), "bootstrap-"));
const echecs = [];
let joues = 0;
let nonJoues = 0;   // cas déclarés NON JOUÉS sur ce poste, avec leur motif (TF-1434)
const git = (dir, ...a) => execFileSync("git", ["-C", dir, "-c", "user.email=t@t", "-c", "user.name=t", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

// Les noms et preuves sont LUS dans la source que bootstrap.mjs importe — `scripts/lib-parc.mjs`
// depuis le 27/09/2026 (TF-1327) : la recette ne tient pas sa propre liste, une forge ajoutée
// là-bas est couverte ici sans un geste.
const src = (await import("node:fs")).readFileSync(join(ICI, "scripts", "lib-parc.mjs"), "utf8");
// Les ALIAS sont lus ici aussi (TF-0533) : le cas 3 bis (d) en a besoin, et une recette qui
// tiendrait sa propre liste d'alias divergerait de bootstrap.mjs au premier renommage.
const FORGES = [...src.matchAll(/\{\s*nom:\s*"([^"]+)",\s*preuve:\s*"([^"]+)"(?:,\s*alias:\s*\[([^\]]*)\])?/g)]
  .map((m) => ({ nom: m[1], preuve: m[2],
    alias: (m[3] || "").split(",").map((a) => a.trim().replace(/^"|"$/g, "")).filter(Boolean) }));

try {
  // PLANCHER, pas un compte : ce test ne vérifie pas COMBIEN de dépôts la liste porte — elle
  // grandit (quatorze le 23/08 avec l'entrée de digit-ai-queue) — mais qu'elle a bien été LUE.
  // Un compte écrit ici mentirait au premier ajout, comme le « 11/11 » de la ligne finale l'a fait.
  if (FORGES.length < 10) throw new Error(`liste de dépôts lue : ${FORGES.length} — la lecture a échoué`);
  const bare = join(base, "bare"); mkdirSync(bare);
  const atelier = join(base, "atelier"); mkdirSync(atelier);
  for (const f of FORGES) {
    const b = join(bare, `${f.nom}.git`); mkdirSync(b);
    git(b, "init", "--quiet", "--bare", "--initial-branch=main", ".");
    const w = join(atelier, f.nom);
    git(atelier, "clone", "--quiet", b, w);
    mkdirSync(dirname(join(w, f.preuve)), { recursive: true });
    writeFileSync(join(w, f.preuve), `preuve ${f.nom}\n`);
    git(w, "add", "-A"); git(w, "commit", "--quiet", "-m", "v0"); git(w, "push", "--quiet", "origin", "main");
  }
  const racine = join(base, "racine"); mkdirSync(racine);
  const lancer = (...a) => spawnSync(process.execPath, [BOOTSTRAP, "--racine", racine, "--sans-pilot", "--sans-skills", ...a],
    { encoding: "utf8", env: { ...process.env, BOOTSTRAP_SOURCE: bare, BOOTSTRAP_RELANCE: "1" } });
  // LE COMPTE SE COMPTE, IL NE S'ÉCRIT PAS (23/08/2026). La ligne finale annonçait « 11/11 » en
  // DUR : deux cas ajoutés le même jour ne l'ont pas fait bouger, et le nombre a menti sans qu'un
  // seul test échoue. Un compte affirmé au lieu d'être dérivé est exactement ce que le parc traque
  // ailleurs — il vaut mieux ici aussi.
  const attendre = (nom, r, code, motif) => {
    joues += 1;
    if (r.status !== code) echecs.push(`${nom} : exit ${r.status}, attendu ${code} — ${(r.stdout + r.stderr).split("\n").filter((l) => /DEFAUT|Poste/.test(l)).join(" | ").slice(0, 300)}`);
    else if (motif && !motif.test(r.stdout)) echecs.push(`${nom} : exit conforme mais motif absent (${motif})`);
  };

  // 1. poste vierge
  const v = lancer();
  attendre("vierge", v, 0, /Poste prêt/);
  const clones = FORGES.filter((f) => existsSync(join(racine, f.nom, ".git"))).length;
  if (clones !== FORGES.length) echecs.push(`vierge : ${clones}/${FORGES.length} forges clonées`);

  // 2. retard : une « autre session » pousse un commit chez conception
  const w = join(atelier, FORGES[0].nom);
  writeFileSync(join(w, "NOUVEAU.md"), "x\n"); git(w, "add", "-A"); git(w, "commit", "--quiet", "-m", "v1"); git(w, "push", "--quiet", "origin", "main");
  attendre("retard sans --pull", lancer(), 1, /en retard de 1 commit/);
  attendre("retard avec --pull", lancer("--pull"), 0, /mis à jour/);
  if (!existsSync(join(racine, FORGES[0].nom, "NOUVEAU.md"))) echecs.push("--pull : le commit distant n'est pas arrivé");

  // 2 bis. TF-1612 — LE FICHIER QUI BLOQUE UN PULL SE NOMME ; UN JOURNAL APPEND-ONLY SEUL EN CAUSE SE
  // RÉCONCILIE. Rouge : une modification locale d'un fichier ordinaire que l'origin a aussi modifié
  // refuse le pull, et le défaut NOMME ce fichier. Vert : le remède dit (remettre le fichier) se joue
  // et le pull passe. Journal : une ligne locale non publiée dans todo/HERITAGE-RELEVES.jsonl ne
  // bloque plus, et la ligne locale est conservée après la ligne publiée.
  {
    const clone = join(racine, FORGES[0].nom);
    const poussé = (fichier, contenu, msg) => { writeFileSync(join(w, fichier), contenu); git(w, "add", "-A"); git(w, "commit", "--quiet", "-m", msg); git(w, "push", "--quiet", "origin", "main"); };
    poussé("NOUVEAU.md", "x2\n", "v2");
    writeFileSync(join(clone, "NOUVEAU.md"), "local\n");
    const r = lancer("--pull");
    attendre("TF-1612 rouge : un fichier ordinaire bloque le pull", r, 1, /pull impossible/);
    if (!/fichier\(s\) qui bloque\(nt\) : NOUVEAU\.md/.test(r.stdout)) echecs.push("TF-1612 : le défaut ne NOMME pas le fichier qui bloque le pull");
    git(clone, "checkout", "--", "NOUVEAU.md");
    attendre("TF-1612 vert : le remède dit (remettre le fichier) fait passer le pull", lancer("--pull"), 0, /mis à jour/);
    mkdirSync(join(w, "todo"), { recursive: true });
    poussé("todo/HERITAGE-RELEVES.jsonl", '{"n":"publie-1"}\n', "journal 1");
    attendre("TF-1612 : le journal arrive", lancer("--pull"), 0, /mis à jour/);
    poussé("todo/HERITAGE-RELEVES.jsonl", '{"n":"publie-1"}\n{"n":"publie-2"}\n', "journal 2");
    writeFileSync(join(clone, "todo", "HERITAGE-RELEVES.jsonl"), '{"n":"publie-1"}\n{"n":"local-3"}\n');
    const j = lancer("--pull");
    attendre("TF-1612 vert : un journal append-only seul en cause ne bloque plus le pull", j, 0, /journal\(aux\) append-only rejoué\(s\)/);
    const lignes = (existsSync(join(clone, "todo", "HERITAGE-RELEVES.jsonl")) ? (await import("node:fs")).readFileSync(join(clone, "todo", "HERITAGE-RELEVES.jsonl"), "utf8") : "").split(/\r?\n/).filter(Boolean);
    if (lignes.join("|") !== '{"n":"publie-1"}|{"n":"publie-2"}|{"n":"local-3"}') echecs.push(`TF-1612 : journal réconcilié incorrect — ${lignes.join("|")}`);
    // Le journal local est enregistré pour que la suite de la recette retrouve un dépôt propre.
    git(clone, "checkout", "--", "todo/HERITAGE-RELEVES.jsonl");

    // 2 bis bis. TF-2953 (01/12/2026) — LE FETCH ET LE PULL N'OUVRENT AUCUNE FENÊTRE D'IDENTIFIANTS. Le hook d'ouverture joue `--pull` sans humain
    // devant : GIT_TERMINAL_PROMPT=0 ne ferme que l'invite du terminal, GCM_INTERACTIVE=never ferme celle du gestionnaire d'identifiants de Git pour Windows.
    // Banc : l'origine du clone est un transport `ext::` qui écrit l'environnement que git lui donne, puis échoue.
    {
      const trace = join(base, "env-du-fetch.json"), sonde = join(base, "sonde-env.mjs");
      writeFileSync(sonde, `import { writeFileSync } from "node:fs";\nwriteFileSync(${JSON.stringify(trace.replace(/\\/g, "/"))}, JSON.stringify({ gcm: process.env.GCM_INTERACTIVE ?? null, terminal: process.env.GIT_TERMINAL_PROMPT ?? null }));\nprocess.exit(1);\n`);
      const urlAvant = git(clone, "remote", "get-url", "origin").trim();
      git(clone, "config", "protocol.ext.allow", "always");
      git(clone, "remote", "set-url", "origin", `ext::node ${sonde.replace(/\\/g, "/")}`);
      lancer("--pull");
      git(clone, "remote", "set-url", "origin", urlAvant);
      git(clone, "config", "--unset", "protocol.ext.allow");
      joues += 1;
      const vu = existsSync(trace) ? JSON.parse((await import("node:fs")).readFileSync(trace, "utf8")) : null;
      if (!vu) echecs.push("TF-2953 : le fetch de bootstrap n'a pas atteint la sonde (le transport ext:: n'a pas été lancé)");
      else if (vu.terminal !== "0" || vu.gcm !== "never") echecs.push(`TF-2953 rouge : le fetch de bootstrap reçoit GIT_TERMINAL_PROMPT « ${vu.terminal} » et GCM_INTERACTIVE « ${vu.gcm} » — attendu « 0 » et « never » : le gestionnaire d'identifiants ouvrirait sa fenêtre`);
    }

    // 2 ter. TF-1200 — LE RELEVÉ DATE CE QUI N'EST PAS ENREGISTRÉ. Un fichier modifié il y a 5 jours est
    // dit « 5 j » ; un README généré est compté à part, jamais daté ; un dépôt propre ne dit rien.
    const vieux = join(clone, "NOUVEAU.md");
    writeFileSync(vieux, "ancien travail\n");
    const il5j = new Date(Date.now() - 5 * 24 * 3600 * 1000);
    (await import("node:fs")).utimesSync(vieux, il5j, il5j);
    writeFileSync(join(clone, "README.md"), "# index généré\n");
    const d = lancer();
    attendre("TF-1200 : un dépôt sale est daté, forge = avertissement", d, 0, /modification\(s\) locale\(s\) non enregistrée\(s\), dont 1 généré\(s\) ou sceau\(x\), non daté\(s\) ; le plus ancien fichier non généré date de 5 j \(NOUVEAU\.md\)/);
    git(clone, "checkout", "--", "NOUVEAU.md");
    unlinkSync(join(clone, "README.md"));
    const propre = lancer();
    joues += 1;
    if (/non enregistrée/.test(propre.stdout)) echecs.push("TF-1200 : un dépôt propre est signalé non enregistré");
  }

  // 3. dossier hérité à l'ancien nom
  const neuf = join(racine, "digit-ai-forge-seo-geo"), vieux = join(racine, "digit-ai-forge-seo");
  if (existsSync(neuf)) {
    renameSync(neuf, vieux);
    git(vieux, "remote", "set-url", "origin", join(bare, "digit-ai-forge-seo.git")); // URL à l'ancien nom, comme chez un utilisateur
    attendre("alias renommé", lancer(), 0, /renommé et pointé/);
    if (!existsSync(join(neuf, ".git")) || existsSync(vieux)) echecs.push("alias : le dossier n'a pas été renommé sur place");
    if (readdirSync(racine).filter((d) => /seo/.test(d)).length !== 1) echecs.push("alias : doublon seo / seo-geo");
  } else echecs.push("alias : digit-ai-forge-seo-geo absent de la liste lue");

  // 3 bis (TF-0525). LES DÉPÔTS QUE LA LISTE NE CONNAÎT PAS. Mesuré le 23/08 : la racine portait un
  // SECOND CLONE du pilot sous un ancien nom — même `origin`, deux répertoires, 110 commits de
  // retard, et absent de la liste donc jamais mis à jour. Quelqu'un y avait ingéré une candidature
  // en croyant écrire dans le registre vivant ; le sujet a été redécouvert quatre jours plus tard et
  // instruit une seconde fois. Le marqueur `PERIME.md` qui y avait été posé était NON VERSIONNÉ : un
  // avertissement qui ne survit pas au clonage n'avertit personne.
  //
  // CINQ formes, jouées séparément parce qu'elles ne se détectent pas de la même façon — et trois
  // d'entre elles (d, e, f) ont été ajoutées le 23/08 après avoir laissé passer un cas réel chacune.
  {
    // (a) un vrai second clone : même origin qu'un dépôt connu.
    const connu = join(racine, FORGES[0].nom);
    const doublon = join(racine, FORGES[0].nom + "_old");
    execFileSync("git", ["clone", "--quiet", connu, doublon], { stdio: ["ignore", "pipe", "pipe"] });
    // Son `origin` doit pointer le MÊME dépôt que le connu, sinon ce n'est pas le cas qu'on teste.
    const url = execFileSync("git", ["-C", connu, "remote", "get-url", "origin"], { encoding: "utf8" }).trim();
    git(doublon, "remote", "set-url", "origin", url);
    attendre("second clone détecté (même origin)", lancer(), 0, /SECOND CLONE/);

    // (b) un répertoire NON versionné qui porte un nom de l'écosystème : on s'y installe en croyant
    //     être dans un dépôt, et rien n'y est suivi.
    mkdirSync(join(racine, "digit-ai-forge-fantome"));
    attendre("répertoire non versionné signalé", lancer(), 0, /NON versionné/);
    retirer(join(racine, "digit-ai-forge-fantome")); // TF-2597 : `rmSync` ne retire rien sous un chemin accentué (Node 25.2.1, Windows)

    // (d) LE CAS QUI A ECHAPPE, ET IL A VECU (TF-0533, 23/08/2026) : un clone antérieur à un
    //     RENOMMAGE. Son `origin` porte l'ANCIEN nom du dépôt — « …/digit-ai-forge-seo.git » face à
    //     « …/digit-ai-forge-seo-geo.git ». La comparaison de chaînes échouait, le dossier n'était
    //     ni un second clone, ni non versionné, ni nommé de côté : il était déclaré comme RIEN et
    //     tout oracle de parc le comptait comme vivant. La table d'alias sert maintenant aussi ici.
    {
      const cible = FORGES.find((f) => (f.alias || []).length);
      if (!cible) echecs.push("3 bis (d) : aucune forge à alias dans la liste lue");
      else {
        const ancien = cible.alias[0];
        const clone = join(racine, ancien);
        execFileSync("git", ["clone", "--quiet", join(racine, cible.nom), clone], { stdio: ["ignore", "pipe", "pipe"] });
        // L'origin porte l'ANCIEN nom, comme chez quiconque a cloné avant le renommage.
        git(clone, "remote", "set-url", "origin", join(bare, `${ancien}.git`));
        attendre("clone d'avant renommage détecté par son ALIAS", lancer(), 0,
          new RegExp(`${ancien} — SECOND CLONE de ${cible.nom}`));
        rmSync(clone, { recursive: true, force: true });
      }
    }

    // (e) UNE PIERRE TOMBALE N'EST PAS UN ACCIDENT (23/08). La branche « répertoire NON versionné »
    //     passait AVANT toute lecture de PERIME.md : un dossier tombé là par mégarde et un marqueur
    //     posé exprès recevaient le même verdict. Confondre les deux apprend à ignorer les deux.
    {
      const tombe = join(racine, "digit-ai-forge-tombale");
      mkdirSync(tombe);
      writeFileSync(join(tombe, "PERIME.md"), "# PÉRIMÉ — ne rien exécuter d'ici\n");
      attendre("marqueur PERIME.md lu même sans dépôt git", lancer(), 0, /\[ok\] digit-ai-forge-tombale — mise de côté déclarée/);
      rmSync(tombe, { recursive: true, force: true });
    }

    // (f) LE TROISIÈME TROU (23/08) : un dépôt de l'écosystème, versionné, avec SON PROPRE origin —
    //     ni forge de la liste, ni second clone, ni mise de côté. Il tombait entre toutes les
    //     branches et n'était déclaré NULLE PART. Mesuré sur le parc réel : un dépôt vivait là
    //     depuis un moment, hors de toute vérification de fraîcheur, et rien ne l'avait jamais dit.
    {
      const seul = join(racine, "digit-ai-forge-solitaire");
      const bareSeul = join(bare, "digit-ai-forge-solitaire.git");
      mkdirSync(bareSeul); git(bareSeul, "init", "--quiet", "--bare", "--initial-branch=main", ".");
      execFileSync("git", ["clone", "--quiet", bareSeul, seul], { stdio: ["ignore", "pipe", "pipe"] });
      attendre("dépôt de l'écosystème hors liste DÉCLARÉ", lancer(), 0, /digit-ai-forge-solitaire — dépôt de l'écosystème HORS LISTE/);
      rmSync(seul, { recursive: true, force: true });
    }

    // (c) le contrôle NE SUPPRIME RIEN : un répertoire signalé est toujours là au tour suivant.
    //     Effacer un dépôt sur une heuristique échangerait un piège contre une perte.
    if (!existsSync(doublon)) echecs.push("3 bis : le contrôle a SUPPRIMÉ le doublon — il doit le déclarer, pas l'effacer");
    rmSync(doublon, { recursive: true, force: true });
    attendre("racine propre une fois le doublon retiré", lancer(), 0, /racine propre/);
  }

  // 3 ter. LE VERSANT FICHIERS (TF-0598) — le balayage ne lisait que les RÉPERTOIRES, et c'est
  //     pour cette raison qu'un fichier a vécu trois jours à la racine du parc sans qu'aucun
  //     contrôle ne le nomme. Les deux sens, et le second compte autant : un fichier ordinaire à
  //     la racine ne doit RIEN déclencher, sinon le contrôle crie sur des archives légitimes.
  {
    const puits = join(racine, "null");
    writeFileSync(puits, "<html>Error 403 - Forbidden</html>\n");
    const r = lancer();
    attendre("3 ter : un puits de redirection RATÉ à la racine est déclaré", r, 0, /FICHIER de \d+ octets \(dernière écriture \d{4}-\d\d-\d\d \d\d:\d\d UTC\) à la racine/);
    if (!/redirection `> \/dev\/null` jouée par un shell Windows/.test(r.stdout + r.stderr))
      echecs.push("3 ter : le constat ne dit pas la CAUSE — sans elle, on efface le fichier et la cause revient");
    if (!/geste HUMAIN/.test(r.stdout + r.stderr))
      echecs.push("3 ter : le constat ne rappelle pas que supprimer appartient à l'humain");
    if (!existsSync(puits)) echecs.push("3 ter : le contrôle a SUPPRIMÉ le fichier — il doit le déclarer, pas l'effacer");
    unlinkSync(puits);

    // Le SECOND SENS : une archive ou un fichier ordinaire à la racine reste muet.
    const ordinaire = join(racine, "notes-de-parc.md");
    writeFileSync(ordinaire, "# notes\n");
    attendre("3 ter : un fichier ORDINAIRE à la racine ne déclenche rien", lancer(), 0, /racine propre|racine sans dépôt/);
    unlinkSync(ordinaire);
  }

  // 4. preuve absente puis restaurée
  const p = join(racine, FORGES[1].nom, FORGES[1].preuve);
  unlinkSync(p);
  attendre("preuve absente", lancer(), 1, /preuve absente/);
  git(join(racine, FORGES[1].nom), "checkout", "--", FORGES[1].preuve);
  attendre("preuve restaurée", lancer(), 0, /Poste prêt/);

  // 4 bis. 13/10/2026 — UN DÉPÔT PRIVÉ HORS D'ACCÈS N'EST PAS UN DÉFAUT DU POSTE. Un autre
  // développeur, sans droit sur les dépôts privés du propriétaire, obtenait « Poste NON prêt — 3
  // défaut(s) » avec toutes les forges publiques à jour. Poste neuf, source sans le dépôt privé :
  // exit 0 et le refus DIT. Second sens : une forge PUBLIQUE introuvable reste un défaut.
  {
    const prive = FORGES.find((f) => /prive:\s*true/.test(src.slice(src.indexOf(`nom: "${f.nom}"`)).split("\n")[0]));
    const publique = FORGES.find((f) => f !== prive);
    if (!prive) echecs.push("4 bis : aucun dépôt déclaré `prive: true` dans scripts/lib-parc.mjs");
    else {
      const autre = join(base, "racine-autre-dev"); mkdirSync(autre);
      const lancerAutre = () => spawnSync(process.execPath, [BOOTSTRAP, "--racine", autre, "--sans-pilot", "--sans-skills"],
        { encoding: "utf8", env: { ...process.env, BOOTSTRAP_SOURCE: bare, BOOTSTRAP_RELANCE: "1" } });
      const cache = join(base, "cache-prive.git");
      renameSync(join(bare, `${prive.nom}.git`), cache);
      const r = lancerAutre();
      attendre("4 bis : dépôt privé hors d'accès → poste prêt, installation confirmée", r, 0, /FACTORY DIGIT-AI CORRECTEMENT INSTALLÉE/);
      // Décision humaine du 13/10 : facultatif ET silencieux — le nom du dépôt n'apparaît nulle part.
      const bruit = (r.stdout + r.stderr).split("\n").filter((l) => l.includes(prive.nom));
      if (bruit.length) echecs.push(`4 bis : le dépôt privé hors d'accès s'affiche encore — ${bruit.join(" | ").slice(0, 300)}`);
      renameSync(join(bare, `${publique.nom}.git`), join(base, "cache-public.git"));
      retirer(join(autre, publique.nom));
      attendre("4 bis : forge PUBLIQUE introuvable → toujours un défaut", lancerAutre(), 1, new RegExp(`${publique.nom} — clone en échec`));
      renameSync(join(base, "cache-public.git"), join(bare, `${publique.nom}.git`));
      renameSync(cache, join(bare, `${prive.nom}.git`));
      rmSync(autre, { recursive: true, force: true });
    }
  }

  // 5. TF-1099 — LA PROPAGATION AUTOMATIQUE N'EMPORTE PAS L'ÉTAT INTERMÉDIAIRE D'UNE CAMPAGNE.
  // Trois dépôts sources : un skill commité ET publié (se propage), un skill commité non publié
  // et un skill jamais commité (ne se propagent pas, et c'est DIT). Les copies installées vivent
  // sous le parc temporaire (FORGE_SKILLS_INSTALLES, CLAUDE_CONFIG_DIR) — jamais celles du poste.
  {
    const presents = FORGES.map((f) => join(racine, f.nom)).filter((d) => existsSync(join(d, ".git")));
    const [propre, avance, sale] = presents;
    const config = join(base, "config-1099");
    const inst = join(config, "skills");
    mkdirSync(inst, { recursive: true });
    const poserSkill = (d, nom) => { mkdirSync(join(d, ".claude", "skills", nom), { recursive: true }); writeFileSync(join(d, ".claude", "skills", nom, "SKILL.md"), `# ${nom}\n`); };
    poserSkill(propre, "skill-propre"); git(propre, "add", "-A"); git(propre, "commit", "--quiet", "-m", "skill propre"); git(propre, "push", "--quiet", "origin", "main");
    poserSkill(avance, "skill-non-publie"); git(avance, "add", "-A"); git(avance, "commit", "--quiet", "-m", "skill non publie");
    poserSkill(sale, "skill-sale");
    const r = spawnSync(process.execPath, [BOOTSTRAP, "--racine", racine, "--sans-pilot", "--pull"],
      { encoding: "utf8", env: { ...process.env, BOOTSTRAP_SOURCE: bare, BOOTSTRAP_RELANCE: "1", FORGE_SKILLS_INSTALLES: inst, CLAUDE_CONFIG_DIR: config } });
    joues += 1;
    const sortie = (r.stdout || "") + (r.stderr || "");
    if (!existsSync(join(inst, "skill-propre", "SKILL.md"))) echecs.push(`TF-1099 : le skill d'un dépôt PROPRE et publié n'est pas propagé — ${sortie.split("\n").filter((l) => /skills/.test(l)).join(" | ").slice(0, 300)}`);
    if (existsSync(join(inst, "skill-non-publie"))) echecs.push("TF-1099 : un skill aux commits NON PUBLIÉS a été propagé vers la copie installée");
    if (existsSync(join(inst, "skill-sale"))) echecs.push("TF-1099 : un skill d'un arbre MODIFIÉ a été propagé vers la copie installée");
    if ((sortie.match(/NON propagés/g) || []).length < 2) echecs.push(`TF-1099 : les deux dépôts épargnés ne sont pas DITS sur une ligne [avert] — ${sortie.split("\n").filter((l) => /avert/.test(l)).join(" | ").slice(0, 300)}`);
  }

  // 5 bis. TF-1337 — LE FRONTMATTER D'UN SKILL SE JUGE AVANT QU'IL SE PROPAGE. Le contrôle est celui
  // de forge-agents, recopié tel quel dans le clone jetable (lecture seule du vrai dépôt voisin du
  // pilot) : un skill dont la description dépasse 1 024 caractères n'est PAS propagé et son dépôt est
  // NOMMÉ (rouge) ; la MÊME source corrigée se propage (vert). Sans le vrai contrôle sur ce poste, le
  // cas se déclare non joué plutôt que de prouver une absence.
  //
  // TF-1434 (28/09/2026) — LA DÉCLARATION PORTE SON COMPTE, dans la forme fermée que lit le cliquet
  // du harnais (`oracles\lib-baseline-recettes.mjs`, `nonJouesDe`) : « [NON JOUÉ] 2 cas — … ». Sans
  // compte, le harnais lisait 17 cas là où l'autre poste en jouait 19, et accusait deux cas perdus
  // à chaque passage. Le compte déclaré est VÉRIFIÉ là où le cas est joué : un cas ajouté ici sans
  // relever `CAS_5_BIS` ferait dépendre le relevé du poste, et la recette le refuse.
  {
    const CAS_5_BIS = 2;
    const reel = join(ICI, "..", "digit-ai-forge-agents", ".claude", "skills", "quality-oracles", "scripts");
    const controle = join(reel, "frontmatter-skills-index.mjs"), lecteur = join(reel, "lib", "frontmatter.mjs");
    if (!existsSync(controle) || !existsSync(lecteur)) {
      nonJoues += CAS_5_BIS;
      console.log(`[NON JOUÉ] ${CAS_5_BIS} cas — bootstrap 5 bis (TF-1337) : le contrôle de frontmatter de forge-agents est absent de ce poste`);
    } else {
      const avant5bis = joues;
      const fs = await import("node:fs");
      const agents = join(racine, "digit-ai-forge-agents");
      const cible = join(agents, ".claude", "skills", "quality-oracles", "scripts");
      mkdirSync(join(cible, "lib"), { recursive: true });
      fs.copyFileSync(controle, join(cible, "frontmatter-skills-index.mjs"));
      fs.copyFileSync(lecteur, join(cible, "lib", "frontmatter.mjs"));
      // La preuve de forge-agents est un SKILL.md sans frontmatter : elle en reçoit un, sans quoi
      // le dépôt qui porte le contrôle serait lui-même refusé et le cas prouverait autre chose.
      writeFileSync(join(agents, ".claude", "skills", "forge-agents", "SKILL.md"), "---\nname: forge-agents\ndescription: preuve de la recette\n---\npreuve digit-ai-forge-agents\n");
      git(agents, "add", "-A"); git(agents, "commit", "--quiet", "-m", "controle de frontmatter"); git(agents, "push", "--quiet", "origin", "main");
      const source = join(racine, FORGES[0].nom);
      const poser = (nom, description) => {
        mkdirSync(join(source, ".claude", "skills", nom), { recursive: true });
        writeFileSync(join(source, ".claude", "skills", nom, "SKILL.md"), `---\nname: ${nom}\ndescription: ${description}\n---\n# ${nom}\n`);
      };
      const config = join(base, "config-1337"), inst = join(config, "skills");
      mkdirSync(inst, { recursive: true });
      const jouer = () => spawnSync(process.execPath, [BOOTSTRAP, "--racine", racine, "--sans-pilot", "--pull"],
        { encoding: "utf8", env: { ...process.env, BOOTSTRAP_SOURCE: bare, BOOTSTRAP_RELANCE: "1", FORGE_SKILLS_INSTALLES: inst, CLAUDE_CONFIG_DIR: config } });
      // Le skill du cas 5 posé dans ce dépôt n'a pas de frontmatter : il en reçoit un recevable, pour
      // que le rouge ne tienne qu'à la longueur de la description.
      poser("skill-propre", "un skill recevable");
      poser("skill-trop-long", "x".repeat(1100));
      git(source, "add", "-A"); git(source, "commit", "--quiet", "-m", "description trop longue"); git(source, "push", "--quiet", "origin", "main");
      const rouge = jouer(); joues += 1;
      const sRouge = (rouge.stdout || "") + (rouge.stderr || "");
      if (existsSync(join(inst, "skill-trop-long"))) echecs.push("TF-1337 : un skill à description de 1 100 caractères a été PROPAGÉ vers la copie installée");
      if (!/frontmatter refusé/.test(sRouge) || !sRouge.includes(FORGES[0].nom) || !/1100 > 1024/.test(sRouge))
        echecs.push(`TF-1337 : le refus ne nomme pas le dépôt, le skill et la longueur — ${sRouge.split("\n").filter((l) => /frontmatter|DEFAUT/.test(l)).join(" | ").slice(0, 300)}`);
      poser("skill-trop-long", "la meme source, sous la limite");
      git(source, "add", "-A"); git(source, "commit", "--quiet", "-m", "description corrigee"); git(source, "push", "--quiet", "origin", "main");
      const vert = jouer(); joues += 1;
      const sVert = (vert.stdout || "") + (vert.stderr || "");
      if (!existsSync(join(inst, "skill-trop-long", "SKILL.md"))) echecs.push(`TF-1337 : la même source corrigée n'est pas propagée — ${sVert.split("\n").filter((l) => /skills|frontmatter/.test(l)).join(" | ").slice(0, 300)}`);
      if (/frontmatter refusé/.test(sVert)) echecs.push("TF-1337 : un frontmatter recevable est encore refusé");
      if (joues - avant5bis !== CAS_5_BIS) echecs.push(`TF-1434 : 5 bis joue ${joues - avant5bis} cas et en déclare ${CAS_5_BIS} quand il n'est pas joué — le relevé du cliquet dépendrait du poste`);
    }
  }

  // ── TF-1657 — UN DÉFAUT DU PARC NE REND PAS LE POSTE « NON PRÊT » POUR UN PRODUIT ───────────
  // Un canal confidentiel présent mais en défaut (table des produits absente, contrôle absent) : sans
  // `--pour-produit` (session du pilot, qui tient le parc), c'est un DÉFAUT et exit 1 — sens rouge ;
  // sous `--pour-produit`, c'est un avertissement « PARC » nommé, exit 0, et le verdict du parc se dit
  // à part. Le canal jetable est retiré ensuite : les cas suivants retrouvent la racine d'avant.
  {
    const canalBare = join(bare, "digit-ai-confidentiel.git"); mkdirSync(canalBare);
    git(canalBare, "init", "--quiet", "--bare", "--initial-branch=main", ".");
    const cw = join(atelier, "canal"); git(atelier, "clone", "--quiet", canalBare, cw);
    writeFileSync(join(cw, "LISEZMOI.md"), "canal jetable sans tables\n"); git(cw, "add", "-A"); git(cw, "commit", "--quiet", "-m", "c0"); git(cw, "push", "--quiet", "origin", "main");
    lancer();   // premier passage : le canal est cloné sous la racine
    const rouge = lancer();
    attendre("TF-1657 rouge : canal en défaut, session du pilot → DÉFAUT, poste NON prêt", rouge, 1, /Parc NON sain/);
    // TF-3234 : le parc seul en défaut, le verdict du pilot dit que l'installation d'un projet n'est pas bloquée.
    if (!/Installation d'un projet NON bloquée — seul le parc est en défaut/.test(rouge.stdout)) echecs.push("TF-3234 : parc seul en défaut, sans --pour-produit, le verdict ne dit pas que l'installation d'un projet n'est pas bloquée");
    const produit = lancer("--pour-produit");
    if (/Installation d'un projet NON bloquée/.test(produit.stdout)) echecs.push("TF-3234 : sous --pour-produit, la ligne destinée à la session du pilot est redite");
    attendre("TF-1657 vert : le même canal sous --pour-produit → avertissement PARC, poste prêt", produit, 0, /\[avert\] PARC \(hors du périmètre d'un produit\)/);
    if (!/Poste prêt/.test(produit.stdout) || !/Parc NON sain .*jamais à corriger depuis le produit/.test(produit.stdout)) echecs.push("TF-1657 : sous --pour-produit, les deux verdicts (poste prêt, parc non sain) ne sont pas dits");
    rmSync(join(racine, "_confidentiel"), { recursive: true, force: true });
    rmSync(canalBare, { recursive: true, force: true });
  }

  // ── TF-1282 — LE MODE `--rebatir` EST PRESCRIT PAR UN DOCUMENT, DONC IL SE JOUE ─────────────
  //
  // `references\TODO-FORGE.md` prescrit `node bootstrap.mjs --rebatir <dépôt> [--essai]` depuis le
  // 07/09/2026 (D-12 a, TF-0877). `oracle-chemin-prescrit` l'a relevé à son PREMIER passage, le
  // 22/09 : l'option est DÉCLARÉE par bootstrap.mjs et jouée par AUCUN cas de cette recette. La
  // logique de `scripts\rebatir-clone.mjs` a bien sa propre recette — c'est l'AIGUILLAGE qui
  // n'était vu par personne, et un aiguillage muet renvoie l'usage prescrit vers rien.
  // *La fixture du remède est aussi obligatoire que la fixture du défaut.*
  {
    // ROUGE — sans nom de dépôt, l'aiguillage REFUSE en exit 2 et DIT son usage. Ce cas DOIT
    // échouer côté fixture : il prouve que la branche est atteinte, pas seulement déclarée.
    const r = spawnSync(process.execPath, [BOOTSTRAP, "--rebatir"], { encoding: "utf8", env: { ...process.env, BOOTSTRAP_RELANCE: "1" } });
    joues += 1;
    if (r.status !== 2) echecs.push(`TF-1282 : \`--rebatir\` sans dépôt rend exit ${r.status}, attendu 2 — l'aiguillage prescrit n'est pas atteint`);
    else if (!/usage : node bootstrap\.mjs --rebatir/.test(r.stderr || "")) echecs.push("TF-1282 : `--rebatir` sans dépôt refuse sans DIRE son usage");
  }
  {
    // VERT — avec un dépôt réel et `--essai`, l'aiguillage DÉLÈGUE : la sortie porte le nom du
    // délégué, et rien n'est écrit. Le verdict du délégué ne nous regarde pas ici — c'est sa
    // recette qui le juge ; ce cas mesure que l'aiguillage arrive jusqu'à lui.
    const presents = FORGES.map((f) => join(racine, f.nom)).filter((d) => existsSync(join(d, ".git")));
    const r = spawnSync(process.execPath, [BOOTSTRAP, "--racine", racine, "--rebatir", basename(presents[0]), "--essai"],
      { encoding: "utf8", env: { ...process.env, BOOTSTRAP_RELANCE: "1" } });
    joues += 1;
    const sortie = (r.stdout || "") + (r.stderr || "");
    if (r.status === 2 && /usage : node bootstrap\.mjs --rebatir/.test(r.stderr || "")) echecs.push("TF-1282 : un dépôt RÉEL est pris pour un nom manquant — l'aiguillage refuse ce qu'il doit déléguer");
    else if (!/rebatir|rebâtir|clone|sauvegarde/i.test(sortie)) echecs.push(`TF-1282 : \`--rebatir <dépôt> --essai\` ne montre aucune trace du délégué scripts\\rebatir-clone.mjs — ${sortie.split("\n").slice(0, 3).join(" | ").slice(0, 300)}`);
  }

  // ── ACT-07 (TF-3338) — LES OUTILS QU'UNE FORGE ATTEND ET QUE LE POSTE N'A PAS SE DISENT À L'OUVERTURE ──────────
  //
  // Le 23/12/2026, 5 outils attendus par 4 forges (jq, semgrep, zap, osv-scanner, conftest) manquaient au chemin du
  // poste et rien ne le disait : l'absence se découvrait quand un contrôle se taisait. `bootstrap.mjs` lit
  // `references/OUTILS-ATTENDUS.json` et dit en une ligne [avert] chaque outil absent. Les deux sens sur un chemin
  // FABRIQUÉ (`BOOTSTRAP_OUTILS_CHEMIN` remplace PATH pour ce seul relevé : git, node et gh gardent le leur) :
  // outil présent, aucune ligne ; outil absent, la ligne paraît ; référentiel absent ou illisible, une ligne le dit
  // et rien ne tombe. Un outil absent n'est PAS un défaut : « Poste prêt », exit 0, et le compte des avertissements
  // affichés reste celui des lignes [avert] à l'écran.
  {
    const fakeBin = join(base, "bin-outils"); mkdirSync(fakeBin);
    const enWin = process.platform === "win32";
    const fichierOutil = (nom) => { const f = join(fakeBin, enWin ? `${nom}.exe` : nom); writeFileSync(f, "x\n"); if (!enWin) chmodSync(f, 0o755); };
    fichierOutil("outil-test-present");
    const videOutils = join(base, "chemin-vide-outils"); mkdirSync(videOutils);
    const forge = (nom) => ({ nom: "forge-factice", fondements: [{ fichier: "x.md", ligne: 1, contient: nom }] });
    const outil = (nom) => ({ nom, executables: [nom], attente: "appelee", forges: [forge(nom)], consequence: `un contrôle de ${nom} se tait`, repli: null, installation: null });
    const referentiel = (noms, revue = "2099-01-01") => JSON.stringify({ schema: "pilot/outils-attendus@1", version: "1.0.0", date: "2026-12-23", verifie_le: "2026-12-23", revue_prevue: revue, outils: noms.map(outil) });
    const posé = (nom, contenu) => { const f = join(base, nom); writeFileSync(f, contenu); return f; };
    // D-331 (b) du 28/12/2026 : le relevé interroge Docker sur l'image des outils absents du chemin. La recette ne lit
    // JAMAIS le vrai moteur du poste (son verdict dépendrait des images qui s'y trouvent) : `BOOTSTRAP_OUTILS_DOCKER`
    // désigne un Docker simulé, et par défaut une commande injouable, qui vaut « docker absent du chemin ».
    const dockerInjouable = join(base, "docker-absent-du-banc");
    const dockerSimule = join(base, "docker-simule.mjs");
    writeFileSync(dockerSimule, [
      "// Docker simulé de la recette de l'ouverture : rejoue les sorties de `docker image inspect` relevées le 28/12/2026.",
      "const images = process.argv.slice(2).filter((a) => !a.startsWith(\"-\") && ![\"image\", \"inspect\", \"{{.Id}}\"].includes(a));",
      "const mode = process.env.DOCKER_SIMULE_MODE || \"presentes\";",
      "if (mode === \"arrete\") { process.stderr.write('error during connect: Get \"http://%2F%2F.%2Fpipe%2FdockerDesktopLinuxEngine/v1.51/images/x/json\": open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.\\n'); process.exit(1); }",
      "const absentes = (process.env.DOCKER_SIMULE_ABSENTES || \"\").split(\"|\").filter(Boolean);",
      "for (const i of images) { if (absentes.includes(i)) process.stderr.write(`Error response from daemon: No such image: ${i}\\n`); else process.stdout.write(\"sha256:\" + \"a\".repeat(64) + \"\\n\"); }",
      "process.exit(absentes.some((a) => images.includes(a)) ? 1 : 0);",
      "",
    ].join("\n"));
    const lancerOutils = (env) => spawnSync(process.execPath, [BOOTSTRAP, "--racine", racine, "--sans-pilot", "--sans-skills"],
      { encoding: "utf8", env: { ...process.env, BOOTSTRAP_SOURCE: bare, BOOTSTRAP_RELANCE: "1", BOOTSTRAP_OUTILS_DOCKER: dockerInjouable, ...env } });
    const lignesAvert = (r) => (r.stdout || "").split(/\r?\n/).filter((l) => /^\[avert\]/.test(l));
    const verifie = (nom, condition, detail = "") => { joues += 1; if (!condition) echecs.push(`ACT-07 ${nom}${detail ? ` — ${detail}` : ""}`); };
    const compteJuste = (nom, r) => {
      const m = /\((\d+) avertissement\(s\) non bloquant\(s\)/.exec(r.stdout || "");
      verifie(`${nom} : le compte des avertissements est celui des lignes [avert] affichées`, Boolean(m) && Number(m[1]) === lignesAvert(r).length, `bilan ${m ? m[1] : "absent"}, lignes ${lignesAvert(r).length}`);
    };

    // ROUGE puis VERT sur le même relevé : un outil présent ne dit rien, un outil absent est nommé
    const refMixte = posé("ref-mixte.json", referentiel(["outil-test-present", "outil-test-absent"]));
    const mixte = lancerOutils({ BOOTSTRAP_OUTILS_REFERENTIEL: refMixte, BOOTSTRAP_OUTILS_CHEMIN: fakeBin });
    attendre("ACT-07 outil absent : le poste reste prêt (un outil absent n'est pas un défaut du poste)", mixte, 0, /Poste prêt/);
    verifie("rouge : l'outil absent est nommé en une ligne [avert], avec sa forge et sa conséquence", lignesAvert(mixte).filter((l) => /outil absent du chemin : outil-test-absent — attendu par forge-factice ; sans lui : un contrôle de outil-test-absent se tait/.test(l)).length === 1);
    verifie("vert : l'outil présent au chemin ne produit aucune ligne [avert]", !lignesAvert(mixte).some((l) => l.includes("outil-test-present")));
    verifie("vert : le verdict du poste ne porte aucun défaut", !/\[DEFAUT\]/.test(mixte.stdout || "") && !/Poste NON prêt/.test(mixte.stdout || ""));
    compteJuste("outil absent", mixte);

    // tous présents : la ligne [ok] seule, aucune ligne d'outil absent, et une revue prévue passée est dite
    fichierOutil("outil-test-second");
    const refPerime = posé("ref-perime.json", referentiel(["outil-test-present", "outil-test-second"], "2026-01-01"));
    const tous = lancerOutils({ BOOTSTRAP_OUTILS_REFERENTIEL: refPerime, BOOTSTRAP_OUTILS_CHEMIN: fakeBin });
    attendre("ACT-07 tous présents : poste prêt", tous, 0, /Poste prêt/);
    verifie("vert : aucun outil absent n'est nommé", !lignesAvert(tous).some((l) => /outil absent du chemin/.test(l)));
    verifie("vert : une ligne [ok] dit 2/2 outils présents", /\[ok\] outils attendus par les forges — 2\/2 présents/.test(tous.stdout || ""));
    verifie("rouge : une revue prévue passée (2026-01-01) se dit en [avert], sans rien bloquer", lignesAvert(tous).filter((l) => /référentiel des outils attendus à relire — revue prévue le 2026-01-01/.test(l)).length === 1);
    verifie("vert : une revue prévue à venir (2099-01-01) ne dit rien", !lignesAvert(mixte).some((l) => /à relire/.test(l)));
    compteJuste("tous présents", tous);

    // référentiel absent, illisible, invalide : une ligne le dit, rien ne tombe
    const absent = lancerOutils({ BOOTSTRAP_OUTILS_REFERENTIEL: join(base, "n-existe-pas.json"), BOOTSTRAP_OUTILS_CHEMIN: fakeBin });
    attendre("ACT-07 référentiel absent : poste prêt", absent, 0, /Poste prêt/);
    verifie("rouge : le référentiel absent se dit en [avert]", lignesAvert(absent).filter((l) => /outils attendus par les forges NON relevés — référentiel absent/.test(l)).length === 1);
    compteJuste("référentiel absent", absent);
    const illisible = lancerOutils({ BOOTSTRAP_OUTILS_REFERENTIEL: posé("ref-casse.json", "{ pas du json"), BOOTSTRAP_OUTILS_CHEMIN: fakeBin });
    attendre("ACT-07 référentiel illisible : poste prêt", illisible, 0, /Poste prêt/);
    verifie("rouge : le référentiel illisible se dit en [avert]", lignesAvert(illisible).filter((l) => /NON relevés — référentiel illisible/.test(l)).length === 1);
    const invalide = lancerOutils({ BOOTSTRAP_OUTILS_REFERENTIEL: posé("ref-invalide.json", JSON.stringify({ schema: "pilot/outils-attendus@1", outils: [{ nom: "x" }] })), BOOTSTRAP_OUTILS_CHEMIN: fakeBin });
    attendre("ACT-07 référentiel invalide : poste prêt", invalide, 0, /Poste prêt/);
    verifie("rouge : le référentiel invalide se dit en [avert], défauts nommés", lignesAvert(invalide).filter((l) => /NON relevés — référentiel invalide : .*(executables|date)/.test(l)).length === 1);

    // LA PREUVE DE FIN : le vrai référentiel, sur un chemin sans aucun des 5 outils, les nomme tous les 5
    const reel = lancerOutils({ BOOTSTRAP_OUTILS_CHEMIN: videOutils });
    attendre("ACT-07 vrai référentiel, chemin vide : poste prêt malgré 5 outils absents", reel, 0, /Poste prêt/);
    for (const nom of ["jq", "semgrep", "zap", "osv-scanner", "conftest"]) {
      verifie(`preuve de fin : l'ouverture nomme ${nom}`, lignesAvert(reel).filter((l) => l.startsWith(`[avert] outil absent du chemin : ${nom} — attendu par digit-ai-forge-`)).length === 1);
    }
    compteJuste("vrai référentiel", reel);
    // le même relevé, avec les 5 outils posés au chemin fabriqué : plus aucune ligne d'outil
    for (const nom of ["jq", "semgrep", "zap-baseline.py", "osv-scanner", "conftest"]) {
      const f = join(fakeBin, nom.includes(".") ? nom : (enWin ? `${nom}.exe` : nom)); writeFileSync(f, "x\n"); if (!enWin) chmodSync(f, 0o755);
    }
    const equipe = lancerOutils({ BOOTSTRAP_OUTILS_CHEMIN: fakeBin });
    verifie("vert : les 5 outils posés au chemin, aucun n'est nommé absent", !lignesAvert(equipe).some((l) => /outil absent du chemin/.test(l)), lignesAvert(equipe).filter((l) => /outil absent/.test(l)).map((l) => l.slice(0, 60)).join(" | "));
    verifie("vert : les 5 outils au chemin, la ligne [ok] dit 5/5 présents et aucune voie conteneur", /\[ok\] outils attendus par les forges — 5\/5 présents au chemin/.test(equipe.stdout || "") && !/par conteneur/.test(equipe.stdout || ""));

    // LA VOIE CONTENEUR (D-331 (b)) : le vrai référentiel, un chemin vide, et un Docker simulé dans 3 états
    verifie("témoin : sans Docker au chemin, les 3 outils à image restent absents et le disent", lignesAvert(reel).filter((l) => /voie conteneur fermée : docker est absent du chemin/.test(l)).length === 3);
    const servis = lancerOutils({ BOOTSTRAP_OUTILS_CHEMIN: videOutils, BOOTSTRAP_OUTILS_DOCKER: dockerSimule, DOCKER_SIMULE_MODE: "presentes" });
    attendre("D-331 images présentes : poste prêt", servis, 0, /Poste prêt/);
    verifie("vert : les 3 outils dont l'image est sur le poste ne sont plus nommés absents", !lignesAvert(servis).some((l) => /outil absent du chemin : (semgrep|zap|conftest) /.test(l)), lignesAvert(servis).map((l) => l.slice(0, 50)).join(" | "));
    verifie("vert : jq et osv-scanner, sans image déclarée, restent nommés absents", ["jq", "osv-scanner"].every((n) => lignesAvert(servis).filter((l) => l.startsWith(`[avert] outil absent du chemin : ${n} — `)).length === 1));
    verifie("vert : une ligne [ok] nomme les 3 outils servis par conteneur", /\[ok\] outils servis par conteneur — semgrep, zap, conftest/.test(servis.stdout || ""));
    compteJuste("images présentes", servis);
    const arrete = lancerOutils({ BOOTSTRAP_OUTILS_CHEMIN: videOutils, BOOTSTRAP_OUTILS_DOCKER: dockerSimule, DOCKER_SIMULE_MODE: "arrete" });
    attendre("D-331 moteur arrêté : poste prêt", arrete, 0, /Poste prêt/);
    verifie("rouge : moteur arrêté, les 3 outils sont nommés absents avec « le moteur Docker est arrêté »", lignesAvert(arrete).filter((l) => /outil absent du chemin : (semgrep|zap|conftest) .*le moteur Docker est arrêté/.test(l)).length === 3, lignesAvert(arrete).map((l) => l.slice(0, 70)).join(" | "));
    verifie("rouge : moteur arrêté, aucune ligne ne dit l'image absente", !(arrete.stdout || "").includes("image absente du poste"));
    const uneAbsente = lancerOutils({ BOOTSTRAP_OUTILS_CHEMIN: videOutils, BOOTSTRAP_OUTILS_DOCKER: dockerSimule, DOCKER_SIMULE_ABSENTES: "semgrep/semgrep:1.140.0" });
    verifie("rouge : une image absente, son outil seul est nommé, avec l'image à tirer", lignesAvert(uneAbsente).filter((l) => /outil absent du chemin : semgrep .*image absente du poste : semgrep\/semgrep:1\.140\.0/.test(l)).length === 1 && /\[ok\] outils servis par conteneur — zap, conftest/.test(uneAbsente.stdout || ""));
    for (const nom of ["jq", "osv-scanner"]) { const f = join(videOutils, enWin ? `${nom}.exe` : nom); writeFileSync(f, "x\n"); if (!enWin) chmodSync(f, 0o755); }
    const complet = lancerOutils({ BOOTSTRAP_OUTILS_CHEMIN: videOutils, BOOTSTRAP_OUTILS_DOCKER: dockerSimule });
    verifie("vert : 2 outils au chemin et 3 images sur le poste, une seule ligne [ok], aucun absent", /\[ok\] outils attendus par les forges — 2 présent\(s\) au chemin, 3 servi\(s\) par conteneur \(semgrep, zap, conftest ; /.test(complet.stdout || "") && !lignesAvert(complet).some((l) => /outil absent du chemin/.test(l)));
    compteJuste("poste équipé par les 2 voies", complet);
  }
} catch (err) {
  echecs.push(`harnais : ${String(err).slice(0, 300)}`);
} finally {
  try { rmSync(base, { recursive: true, force: true }); } catch { /* verrou git résiduel toléré */ }
}

if (echecs.length) { console.error("bootstrap : FAIL\n  - " + echecs.join("\n  - ")); process.exit(1); }
// La ligne de résumé ne dit JAMAIS avoir joué ce qu'elle n'a pas joué (TF-1434) : sur un poste sans
// le contrôle de forge-agents, elle annonçait encore le frontmatter « jugé avant sa propagation ».
console.log(`bootstrap : ${joues}/${joues}${nonJoues ? ` (+${nonJoues} NON JOUÉ(S) sur ce poste, déclaré(s) plus haut)` : ""} — vierge clone ${FORGES.length}/${FORGES.length}, cas rouge : retard refusé puis résorbé par --pull, alias renommé sans doublon, second clone et répertoire non versionné DÉCLARÉS sans être effacés (TF-0525), puits de redirection raté déclaré avec sa CAUSE et un fichier ordinaire muet (TF-0598), clone d'AVANT un renommage reconnu par sa table d'alias (TF-0533), cas rouge : preuve absente refusée puis restaurée, ${nonJoues ? "frontmatter d'un skill NON jugé sur ce poste (TF-1337, 5 bis non joué : contrôle de forge-agents absent)" : "frontmatter d'un skill jugé avant sa propagation (TF-1337 : une description de 1 100 caractères refusée, son dépôt nommé, la même source corrigée propagée)"}, outils attendus par les forges (ACT-07) : un outil absent est nommé en [avert] sans toucher au verdict, un outil présent ne dit rien, référentiel absent, illisible ou invalide dit en une ligne, les 5 outils de la preuve de fin nommés sur un chemin vide, voie conteneur (D-331) sur un Docker simulé : image présente, moteur arrêté dit arrêté (cas rouge), une image absente nommée seule`);
