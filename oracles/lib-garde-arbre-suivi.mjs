/**
 * lib-garde-arbre-suivi.mjs — UNE RECETTE N'ÉCRIT PAS DANS L'ARBRE SUIVI (TF-1690, 14/10/2026).
 *
 * LE FAIT. À chaque passage de `oracles\self-tests.mjs`, deux recettes écrivaient dans des fichiers
 * SUIVIS du dépôt : celle de `scripts\generer-page-etude.mjs` régénérait la page d'une étude réelle
 * d'`output\03-etudes\` à côté de sa source, et celle de `scripts\lib-extensions-jugees.mjs` écrasait
 * `references\EXTENSIONS-JUGEES.json` par quatre référentiels fautifs avant de le remettre. Aucune ne
 * le disait. Une recette qui écrit dans l'arbre suivi salit le dépôt, se fait enregistrer par un
 * commit voisin, et, sur un poste où une autre session travaille, lui fait lire un référentiel faux
 * pendant le passage.
 *
 * LA GARDE. Avant et après chaque recette, le harnais relève l'état des fichiers SUIVIS ; un écart
 * nomme la recette et les chemins qu'elle a écrits. Deux signaux, parce qu'un seul ne voit pas les
 * deux cas fondateurs :
 *   · la ligne de `git status --porcelain` du chemin — un contenu changé, ajouté ou supprimé ;
 *   · la taille et la date de modification du fichier — un fichier RÉÉCRIT, même remis à l'identique
 *     ou seulement dans ses fins de ligne, ce que `git status` ne voit pas quand la conversion des fins
 *     de ligne ramène le contenu au même objet (les deux cas du 14/10/2026 étaient de cette sorte).
 *
 * LES ÉCRITURES D'UN AUTRE PROCESSUS (TF-1878, 19/10/2026). Une session vivante sur le même dépôt écrit
 * pendant un passage de 18 à 20 minutes : l'écart lui était imputé à tort. Une recette qui laisse un écart
 * est donc REJOUÉE aussitôt, seule ; les chemins qu'elle réécrit lui sont imputés (`ecritures`, bloquant),
 * les autres sont rendus à part (`concurrentes`, nommés, non bloquants). Depuis TF-2946 (01/12/2026), un chemin
 * confirmé par ce rejeu passe 2 épreuves de plus avant d'être imputé : une fenêtre témoin de la durée du rejeu, où
 * rien ne joue (un chemin écrit pendant elle l'est par un autre processus), puis un second rejeu qui doit le
 * réécrire encore. Une session voisine qui réécrit le même fichier pendant une recette et pendant son rejeu ne la
 * fait plus accuser.
 *
 * CE QU'ELLE NE JUGE PAS, et c'est dit : une écriture faite par un AUTRE processus pendant la recette, pendant
 * ses deux rejeux et jamais pendant la fenêtre témoin lui reste imputée ; une
 * recette qui n'écrit qu'à ses premiers passages (elle génère « si absent ») est classée concurrente, nommée mais
 * non bloquante ; une écriture hors des fichiers suivis (fichier non suivi, dossier temporaire) ;
 * un dépôt sans git, où la garde se déclare non jouée plutôt que verte.
 */
import { spawnSync } from "node:child_process";
import { statSync } from "node:fs";
import { join } from "node:path";

// Les variables GIT_* d'un hameçon (GIT_DIR, GIT_INDEX_FILE) feraient relever un AUTRE dépôt que
// `racine` : elles sont retirées, le dépôt se lit depuis le dossier et lui seul.
export const ENV_SANS_GIT = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/i.test(k)));
const git = (racine, args) => spawnSync("git", args, { cwd: racine, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, env: ENV_SANS_GIT });

/**
 * Relève l'état des fichiers SUIVIS de `racine` : leur statut porcelain et leur empreinte de
 * modification (taille, date). Rend `null` hors d'un dépôt git ou sans git : la garde ne peut pas
 * jouer, et l'appelant le DIT.
 */
export function releverSuivis(racine) {
  const st = git(racine, ["status", "--porcelain=v1", "-z", "--untracked-files=no"]);
  if (st.error || st.status !== 0) return null;
  const ls = git(racine, ["ls-files", "-z"]);
  if (ls.error || ls.status !== 0) return null;
  const statut = new Map();
  const morceaux = st.stdout.split("\0");
  for (let i = 0; i < morceaux.length; i++) {
    const e = morceaux[i];
    if (!e) continue;
    const xy = e.slice(0, 2);
    statut.set(e.slice(3), xy);
    // Un renommage ou une copie porte le chemin d'origine dans le morceau suivant (format -z).
    if (/[RC]/.test(xy[0])) i++;
  }
  const empreinte = new Map();
  for (const chemin of ls.stdout.split("\0").filter(Boolean)) {
    let s = null;
    try { s = statSync(join(racine, chemin)); } catch { /* supprimé : marqué absent */ }
    empreinte.set(chemin, s ? `${s.size}:${s.mtimeMs}` : "absent");
  }
  return { statut, empreinte };
}

/** Attente synchrone, sans occuper le processeur : la garde joue des recettes synchrones. */
export function attendreSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Math.max(0, ms));
}

/** Les chemins suivis écrits entre deux relevés, triés. */
export function ecritsEntre(avant, apres) {
  const chemins = new Set([...avant.empreinte.keys(), ...apres.empreinte.keys(), ...avant.statut.keys(), ...apres.statut.keys()]);
  return [...chemins].filter((c) => avant.empreinte.get(c) !== apres.empreinte.get(c)
    || (avant.statut.get(c) || "") !== (apres.statut.get(c) || "")).sort();
}

/**
 * La garde d'un passage : `jouer(nom, fn)` exécute la recette `fn`, compare l'arbre suivi avant et
 * après, et consigne `{ nom, chemins }` quand elle a écrit. Le relevé d'après sert de relevé d'avant
 * à la recette suivante : un seul relevé par recette. `jouee` dit si la garde a pu jouer.
 */
export function creerGarde(racine) {
  let releve = releverSuivis(racine);
  const ecritures = [];
  const concurrentes = [];
  return {
    jouee: releve !== null,
    ecritures,
    concurrentes,
    jouer(nom, fn) {
      const resultat = fn();
      if (releve) {
        const apres = releverSuivis(racine);
        if (apres) {
          const chemins = ecritsEntre(releve, apres);
          releve = apres;
          if (chemins.length) {
            // TF-1878 (19/10/2026) — LA GARDE SE BORNE AUX ÉCRITURES DE LA RECETTE ELLE-MÊME. Un écart
            // relevé pendant un passage de 18 à 20 minutes peut venir d'une AUTRE session qui travaille sur
            // le même dépôt ; l'imputer à la recette fait échouer une recette qui n'écrit rien (mesuré le
            // 18/10/2026 : rejouées seules, elles n'écrivaient rien). La contre-épreuve que l'ancien message
            // demandait à la main est jouée ici : la recette suspecte est REJOUÉE aussitôt, seule, et seuls les
            // chemins qu'elle réécrit lui sont imputés. Les autres sont NOMMÉS « présumés concurrents » (le
            // harnais les affiche, sans faire échouer) : ni imputés à tort, ni tus. Si la contre-épreuve
            // échoue (recette qui lève au second passage), l'imputation reste entière — la garde ne devient
            // pas plus permissive faute de pouvoir trancher.
            let rejouees = null, dureeRejeu = 0;
            try { const t0 = Date.now(); fn(); dureeRejeu = Date.now() - t0; const apres2 = releverSuivis(racine); if (apres2) { rejouees = new Set(ecritsEntre(apres, apres2)); releve = apres2; } }
            catch { /* contre-épreuve impossible : imputation entière */ }
            // TF-2946 (01/12/2026) — UNE FENÊTRE TÉMOIN, SANS RECETTE. La recette entière de 10:37 a accusé 4 recettes courtes
            // d'écrire todo\TODO.jsonl, qu'aucune n'écrit jouée seule : une autre session ingérait 9 lots pendant le passage et
            // réécrivait le registre plus vite que chaque recette ne se rejouait. Après le rejeu, la garde observe donc l'arbre
            // pendant une fenêtre de la durée du rejeu (de 1 seconde à 10 minutes ; plafonnée d'abord à 60 s, elle laissait accuser verifier-rendu-instances, dont chaque rejeu dure plusieurs minutes, le 01/12 à 15:04) sans rien jouer : un chemin écrit pendant cette
            // fenêtre l'est par un autre processus, et il rejoint les concurrentes.
            if (rejouees && chemins.some((c) => rejouees.has(c))) {
              const temoinDebut = releve;
              attendreSync(Math.min(600000, Math.max(1000, dureeRejeu)));
              const temoinFin = releverSuivis(racine);
              if (temoinFin) { for (const c of ecritsEntre(temoinDebut, temoinFin)) rejouees.delete(c); releve = temoinFin; }
            }
            // TF-2946 (01/12/2026) — UN SECOND REJEU AVANT D'IMPUTER. Le 01/12/2026, la recette d'oracle-synthese, longue de
            // plusieurs minutes, a été accusée d'écrire une note d'output\03-etudes\ qu'une autre session réécrivait PENDANT
            // son passage ET pendant son rejeu (la note portait 08:46:02, commitée par l'autre session à 08:46:43), alors que
            // rejouée seule à 10:15 elle ne touchait à rien. Un chemin confirmé par le premier rejeu ne reste imputé que si
            // un second rejeu le réécrit aussi ; sinon il rejoint les concurrentes. Le second rejeu ne coûte qu'aux recettes
            // déjà suspectes ; une recette fautive réécrit son fichier à chaque passage et reste imputée.
            if (rejouees && chemins.some((c) => rejouees.has(c))) {
              try {
                const avant3 = releve; fn(); const apres3 = releverSuivis(racine);
                if (apres3) { const encore = new Set(ecritsEntre(avant3, apres3)); for (const c of [...rejouees]) if (!encore.has(c)) rejouees.delete(c); releve = apres3; }
              } catch { /* second rejeu impossible : le premier tranche seul */ }
            }
            const siennes = rejouees ? chemins.filter((c) => rejouees.has(c)) : chemins;
            const tiers = rejouees ? chemins.filter((c) => !rejouees.has(c)) : [];
            if (siennes.length) ecritures.push({ nom, chemins: siennes });
            if (tiers.length) concurrentes.push({ nom, chemins: tiers });
          }
        }
      }
      return resultat;
    },
  };
}
