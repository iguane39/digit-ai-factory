#!/usr/bin/env node
/**
 * relecture-intention.mjs — LE TEST DU LECTEUR D'ISTO (décision humaine D-308 (b) du 20/12/2026, en 2 envois depuis ISTO 3.2, D-321 (a) du 23/12/2026,
 * `references/INTENTION.md` section 4), son registre et son relevé. Référentiel : `references/RELECTURE-INTENTION.md`. Né de la décision humaine D-23 (a)
 * du 18/10/2026 (étude `output/03-etudes/20261018-etude-opportunite-relecteur-d-intention-v2.md`) ; les 3 relectures à verdict qu'elle ouvrait (fin de tour,
 * réception d'un livrable d'agent, cohérence d'une campagne) sont retirées le 24/12/2026 (ISTO 3.2, voir les RETRAITS plus bas).
 *
 * LE FAIT. L'intention d'une demande se perd dans une reformulation (« pour chaque liste » devenu « dès 8 lignes », TF-0176) et ne se juge pas sur la lettre :
 * le 01/09/2026, une étude a répondu à ses 8 questions écrites et passé ses contrôles de forme, et son destinataire l'a refusée parce qu'elle n'expliquait rien.
 * Un relecteur qui n'a pas écrit le livrable, et qui ne reçoit que les mots du demandeur et ce livrable, voit ce qu'un contrôle de forme ne voit pas.
 *
 * CE QUE FAIT L'OUTIL (alerte seulement, jamais blocage) :
 *   --preparer lecteur --demande <fichier ou texte> --livrable <fichier> [--questions <fichier>] [--type <type>] [--sortie <dossier>]
 *        (D-308 (b)) rend la consigne d'un relecteur À L'AVEUGLE : il reçoit les seuls mots du demandeur (cités mot pour mot) et le livrable ; il accomplit l'usage avec le livrable seul,
 *        répond à chaque question à rejouer (`--questions`, une par ligne ; sinon il les relève dans la demande), dit ce qui lui manque pour agir ET ce qui dessert le message (A7, 22/12/2026) ; seuls les contraintes et les interdits
 *        explicites de la demande se jugent à la lettre. Pour une étude (`--type etude`, ou un livrable dont le dossier est `03-etudes` ou le nom « - Etude - »), il vérifie aussi la réponse et
 *        sa recommandation en tête, ce qu'on peut faire avec le résultat (usages et données) et les bornes retenues avec leur alternative écartée. La consigne est écrite dans `consigne-lecteur.md` ;
 *        un fichier `.env`, de secret ou ignoré par git n'est jamais confié à un lecteur ; les motifs de secret sont caviardés avant l'écriture (TF-2160). Aucune transcription n'est lue.
 *        ISTO 3.2 (D-321 (a) du 23/12/2026) : c'est le PREMIER des 2 envois, et il ne porte jamais la capture ni le fil (`--capture` y est refusée) ; sans `--courant`, les étapes 1 à 3
 *        d'un livrable à enjeu ; avec `--courant`, la seule étape 1 d'un livrable courant, code compris (`--questions` y est refusée : les questions se suivent au second envoi).
 *        Passe allégée (D-352 (a) du 29/12/2026, TF-3492) : la consigne porte le TEXTE du livrable, entre 2 marques ; le relecteur n'ouvre plus son fichier. Un livrable qui n'est pas
 *        un texte, vide ou de plus de 200 000 caractères reste confié par son chemin, et la sortie le dit. Le texte parti est gardé dans `premier-envoi.json` du dossier de sortie.
 *        Une consigne de plus de 12 000 caractères se remet par son fichier : la sortie ne la recopie pas et donne l'appel court à passer à l'agent, qui la lit en un seul appel.
 *   --preparer fil --demande <fichier ou texte> --livrable <fichier> --capture <fichier> [--sortie <dossier>]
 *        (ISTO 3.2) rend le SECOND envoi, les étapes 4 et 5, à envoyer au même agent `relecteur` (livrable courant) ou à un agent `relecteur` à part (livrable à enjeu) : la capture et le fil
 *        enregistrés, révisions comprises, cités mot pour mot depuis le fichier que la session donne (le texte que rend `node scripts\capture.mjs --lire <identifiant>` ; la commande de capture
 *        n'est pas appelée) ; le relecteur relève lui-même les éléments livrés, descend des mots du demandeur aux éléments, remonte de chaque élément à ce qui le fonde, dit à chaque lien en quoi
 *        l'élément réalise le choix et le choix l'effet, et rend 3 listes en bloc JSON, plus la liste `non_verifies` (D-355 (a)). Écrite dans `consigne-fil.md` ; une capture sans ligne de fil (F1, F2…) est préparée avec un avertissement ;
 *        passe allégée (D-352 (a) du 29/12/2026) : avec le `--sortie` du premier envoi « courant », le livrable inchangé n'est pas recopié, et un livrable corrigé part en diff de ses seules
 *        lignes changées (ou en entier quand le diff pèse plus de la moitié du texte) ; sans premier envoi courant dans le dossier, le texte entier part ; un second envoi de plus
 *        de 12 000 caractères part entier, par son fichier, à un relecteur neuf lancé par l'outil Agent, jamais au relecteur du premier envoi ;
 *   --preparer verification --reponse <réponse du relecteur> [--sortie <dossier>]
 *        (D-355 (a) du 29/12/2026, TF-3496) rend la consigne d'un agent `verificateur` qui REJOUE les points « Non vérifié » d'une réponse de relecteur (section d'une réponse en texte, ou liste `non_verifies`
 *        du bloc JSON du second envoi) : V1, V2…, chacun avec son fichier ; il l'ouvre, cherche ce que le point demande et rend « confirmé », « infirmé » ou « introuvable », avec la ligne lue pour preuve. Écrite dans
 *        `consigne-verificateur.md`, caviardée comme les 2 autres ; sans point à rejouer, aucune consigne n'est écrite, la sortie le dit en une ligne et le code est 0 ;
 *   --consigner <réponse-du-lecteur> --point lecteur --type <type> --fichier <livrable testé> --resultat "<réussi | réussi après N correction(s) | échec>"
 *        ajoute une ligne horodatée à todo/relectures-intention.jsonl ; elle porte `fichier`, le livrable testé, `resultat`
 *        (reussi, reussi_apres_correction, echec), `corrections` (le nombre de corrections faites avant le test qui a réussi) et `non_verifies` (le nombre de points « Non vérifié » de la réponse, 0 sans point ;
 *        la sortie nomme alors le rejeu, `--preparer verification`) ;
 *        un nouveau test après correction reste possible, il n'est plus exigé (D-308 (b)) ;
 *   --consigner <réponse-du-relecteur> --point fil --type <type> --fichier <livrable testé> [--test <RI-… de la passe 1>] [--rejeu]
 *        (ISTO 3.2, D-321 (a) du 23/12/2026) inscrit la passe 2 du test du lecteur, les étapes 4 et 5 : ses 3 comptes `promesses_non_tenues`, `orphelins` et `liens_qui_ne_tiennent_pas` se lisent
 *        dans le bloc JSON de la réponse du relecteur (sans lui, exit 2 et rien n'est consigné) ; le champ `test` la lie à sa passe 1 (point lecteur) : `--test`, sinon la passe 1 la plus récente
 *        du même livrable et de la même session, sinon aucune (la sortie l'avertit, le relevé la compte « sans test lié ») ;
 *        `--rejeu`, aux points lecteur et fil, marque un rejeu à écart connu (champ `rejeu: true`, absent par défaut) : il se compte à part, jamais dans les comptes réels, et une passe 2 hérite du rejeu de sa passe 1 ;
 *        `--agent <identifiant>`, aux points lecteur et fil, nomme le relecteur de la passe (champ `agent_id`, absent par défaut) : le relevé mensuel `scripts/premier-coup-juste.mjs` rattache par lui
 *        le coût de la passe à la fiche de son agent, et par inférence sans lui ; une valeur vide ou qui n'a pas la forme d'un identifiant est refusée (2) ; rien n'est inscrit sur la fiche de l'agent ;
 *        le champ `projet` et le détail du fil sont PSEUDONYMISÉS par les tables du canal avant l'écriture (TF-2146 : le journal
 *        est publié) ; sans tables ni anonymiseur, rien n'est consigné (2) ;
 *   --confirmer <id> <oui|non>                      consigne la réponse humaine à une alerte d'une relecture à verdict d'avant le 24/12/2026 ;
 *   --releve [--depuis AAAA-MM-JJ]                  par type et par point : relectures, dérives signalées, alertes confirmées et
 *        infirmées, et, pour le test du lecteur, les tests réussis, réussis après correction et en échec. Les lignes anciennes du registre
 *        (points « consigne », « fin-de-tour », « reception » et « coherence » des relectures à verdict retirées, passes et chaînes de la boucle de D-26 (a)) restent lues,
 *        et une ligne sous le tableau les dit retirées, avec leur date (ISTO 3.2). Le fil se compte à part (ISTO 3.2) : passes, liées à leur passe 1,
 *        sans test lié, les 3 comptes et les ruptures ; une passe du fil n'entre ni au tableau ni aux tests du lecteur ; les rejeux à écart connu ont leur
 *        propre total et n'entrent dans aucun autre compte. Exit 0 toujours ;
 *   --gabarit-consigne --lot <lot> --arbre <copie> [--modele opus] [--sortie <consigne.md>]
 *        (TF-3008) écrit le squelette d'une consigne d'agent, que le hook de lancement `oracles/hook-flotte.mjs` juge (rubriques du contrat d'agent).
 * Options communes : --registre <fichier> (registre autre que celui du pilot, pour un essai), --sortie <dossier>, --json.
 * Exit : 0 · 2 usage invalide, pièce illisible, mode, point ou option retirés (le refus dit le retrait, sa date et ce qui le remplace) (jamais pour --releve).
 *
 * RETRAITS DE D-308 (b) DU 20/12/2026 (ISTO 3.0.0, section 5 : chaque ajout nomme ce qu'il remplace ; le test du lecteur remplace) :
 *   · les règles de cas du relecteur : le contenu visible ajouté sans demande, le livrable corrigé d'un challenge (TF-3134), les 2 options développées et la capacité nouvelle d'une suite de formation (TF-3153),
 *     avec leurs contrôles lexicaux et leurs alertes ; la règle T1 du référentiel des règles ;
 *   · `--preparer consigne` et ses contrôles (rubriques, indice réservé TF-3168, profil isolé de `claude -p` TF-3170, dette non déclarée TF-2703, règle sans texte TF-1972, part déclarée TF-2693,
 *     `--sans-rubriques`, `--repartition`) : les consignes d'agent sont jugées au lancement par le hook `oracles/hook-flotte.mjs`, qui lit `rubriquesDeConsigne` (conservée ici) ;
 *   · le recalage des sources du référentiel des règles (`--actualiser`, `--racine`) ;
 *   · l'obligation de la boucle de 2 passes (`--passe`, `--suite-de`, `--boucle`) : les lignes de chaîne déjà au registre restent lues par `--releve`.
 *
 * RETRAITS DU 24/12/2026 (ISTO 3.2, D-321 (a) du 23/12/2026 ; projet `output/03-etudes/Digit-AI - Proposition - ISTO 3.2 projet de referentiel - 20261223b.md`, tableau
 * « Ce qui sort ») : les 3 relectures à verdict « sert » ou « derive » sortent, parce que plus aucune règle ne les prescrit depuis le 20/12/2026 (234 lignes au registre
 * à leurs 3 points, dont 2 depuis cette date, recomptées le 24/12/2026) ; le test du lecteur en 2 envois les remplace (`--preparer lecteur`, puis `--preparer fil`) :
 *   · `--preparer fin-de-tour`, `--preparer reception` et `--preparer coherence`, avec la lecture de la transcription, du dépôt, des worktrees, des commits et des sous-agents,
 *     la demande par renvoi (TF-2831), l'oracle de forme de la réception (A-2) et le bloc des règles applicables qu'elles joignaient à la demande ;
 *   · leur consigne à la lettre (`CONSIGNE_V2` : la stricte de la mesure du 18/10/2026 et ses 3 ajouts) et la forme JSON de leur verdict ;
 *   · l'inscription de lignes neuves aux points « fin-de-tour », « reception » et « coherence » par `--consigner`, avec `--agent` et la note du verdict sur la fiche d'un agent (D-219 (e)) ;
 *   · leur référentiel des règles, `references/RELECTURE-INTENTION-REGLES.json`, avec `--regles` et les contrôles de forme et de sources qui ne servaient qu'à lui.
 * Un appel ancien reçoit un refus d'usage (2) qui dit le retrait, sa date et ce qui le remplace ; les lignes déjà au registre restent lues par `--releve`, qui les dit retirées.
 * Restent exportées parce que des hooks les lisent : `texteHumain` et `numerosDeDecision` (`oracles/hook-lexique.mjs`), `ecrituresParCommande` (`oracles/hook-restitution.mjs`).
 *
 * LES LECTURES SONT FERMÉES (D-355 (a) du 29/12/2026, sujet TF-3496, version 4.3.0) :
 *   LE FAIT. Sur les 7 passes réelles du matin du 29/12/2026 (note `output/03-etudes/Digit-AI - Note - Mesure de la passe allégée du test du lecteur - 20261229a.md`), les 2 passes sans appel d'outil ont coûté
 *   39 331 et 49 864 jetons, les 5 passes avec appel d'outil de 58 975 à 158 705, pour un seuil de 60 000 : chaque appel d'outil du relecteur rejoue une requête sur tout son contexte.
 *   LA RÈGLE. Le relecteur n'ouvre aucun fichier et n'appelle aucun outil quand le livrable est recopié dans sa consigne ; quand il est confié par son chemin (le repli), il ouvre ce seul fichier, en un
 *   appel, et aucun autre. Dans les 2 cas, et aux 2 envois, il liste ce qu'il n'a pas pu vérifier : une section « Non vérifié » en texte au premier envoi, la liste `non_verifies` (`quoi`, `ou`) du bloc JSON au
 *   second, au plus 5 points. `lireNonVerifies` les extrait ; `--preparer verification` en fait la consigne d'un agent `verificateur`, qui les rejoue ; `--consigner` en écrit le nombre. Chez un produit,
 *   la descente du second envoi ne suit les exigences et leurs essais que s'ils sont recopiés dans la consigne : l'outil ne les y joint pas, chaque exigence ou essai que le fil nomme se range alors dans `non_verifies`.
 *   CE QUE LA RÈGLE RETIRE (ISTO, section 5) : la permission « au plus 5 vérifications » du premier envoi et « au plus 5 lectures » du second, et pour un produit la descente par les exigences sans que la consigne les porte.
 *   NON JUGÉ : que le relecteur n'ouvre vraiment aucun fichier (la consigne le demande, sa fiche d'exécution le montre) ; que la session lance le vérificateur après chaque réponse ; la justesse des points
 *   non vérifiés, et celle des verdicts du vérificateur.
 *
 * NON JUGÉ (déclaré) : la justesse du résultat d'un test du lecteur et des 3 listes du fil ; qu'un lecteur n'ait lu que le livrable (la consigne le demande, rien ne l'observe) ;
 * que la capture donnée au second envoi soit celle de la demande, révisions comprises. Un fichier `.env`, de secret ou ignoré par git n'est jamais confié à un lecteur.
 */
import { existsSync, readFileSync, readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync, appendFileSync } from "node:fs";
import { join, dirname, basename, resolve } from "node:path";
import { tmpdir, homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { dossiersParDefaut } from "./relever-contexte-sessions.mjs";
import { decouperCommande } from "../oracles/lib-decoupe-commande.mjs";

// TF-2146 (05/11/2026) : le journal `todo/relectures-intention.jsonl` est SUIVI par un dépôt public. Le 04/11, cinq lignes non commitées y portaient
// le nom réel d'un produit, neuf fois (champ `projet` = nom du dossier ; demandes citées mot pour mot) : le commit suivant aurait rebloqué toute
// publication. `--consigner` passe donc ce texte par l'anonymiseur du canal (todo/anonymiser-entrant.mjs, tables de scripts/lib-confidentiel.mjs)
// AVANT d'écrire. Chargé ici et non en import statique : une copie de ce script sans le dossier todo\ (les hooks des produits) reste importable ;
// son `--consigner` refuse alors, il n'écrit pas sans pseudonymiser.
let anonymiserTexte = null;
try { ({ anonymiser: anonymiserTexte } = await import("../todo/anonymiser-entrant.mjs")); } catch { /* dit au refus de --consigner */ }

export const VERSION = "4.3.0";   // 4.3.0 (29/12/2026, D-355 (a), TF-3496) : les lectures du relecteur sont fermées, il liste ce qu'il n'a pas pu vérifier, --preparer verification le fait rejouer par un agent `verificateur`, --consigner écrit non_verifies ; 4.2.0 (29/12/2026, D-352 (a), TF-3492) : la consigne porte le livrable, le relecteur n'ouvre plus de fichier pour le lire, et le second envoi ne recopie que ses corrections ; 4.1.0 (24/12/2026, ISTO 3.2) : --agent nomme le relecteur aux points lecteur et fil (champ agent_id), le relevé compte les passes identifiées ; 4.0.0 (24/12/2026, ISTO 3.2) : les 3 relectures à verdict sont retirées (fin de tour, réception, cohérence) avec leur référentiel des règles, le registre les lit encore ; 3.1.0 (24/12/2026, ISTO 3.2) : le test du lecteur en 2 envois (`--courant`, `--preparer fil`), le registre lie ses 2 passes et compte le fil ; 3.0.1 (22/12/2026, A7) : le point 3 de la consigne du lecteur juge aussi l'effet du message
const ICI = dirname(fileURLToPath(import.meta.url));
export const REGISTRE_DEFAUT = join(ICI, "..", "todo", "relectures-intention.jsonl");
/**
 * Les points où une ligne s'inscrit encore : « lecteur », le premier envoi du test du lecteur (D-308 (b) du 20/12/2026), et « fil », son second envoi, les étapes 4 et 5 (ISTO 3.2).
 * Les points des relectures à verdict sont retirés et leurs lignes anciennes restent lues : « consigne » le 20/12/2026 (D-308 (b)), « fin-de-tour », « reception » et « coherence » le 24/12/2026.
 */
export const POINTS = ["lecteur", "fil"];
/** La forme de l'identifiant d'un agent, tel que l'outil de lancement le rend : `--agent` n'en accepte pas d'autre (ni vide, ni chemin, ni phrase). */
const ID_AGENT = /^[A-Za-z0-9_-]{6,64}$/;
/** ISTO 3.2 (24/12/2026, « Ce qui sort » du projet validé le 23/12/2026) : les points et les modes des 3 relectures à verdict, retirés ; un appel ancien reçoit RETRAIT_RELECTURES pour motif. */
export const RELECTURES_A_VERDICT = ["fin-de-tour", "reception", "coherence"];
export const RETRAIT_RELECTURES = "retiré le 24/12/2026 avec les 3 relectures à verdict (ISTO 3.2) ; le test du lecteur en 2 envois le remplace : --preparer lecteur, puis --preparer fil, consignés par --consigner --point lecteur, puis --point fil ; les lignes déjà au registre restent lues par --releve";
export const TYPES = ["etude", "restitution", "code", "page", "lot", "consigne", "presentation", "exigences", "autre"];
/** HISTORIQUE (D-26 (a) du 18/10/2026) : la boucle bornée à 2 passes n'est plus exigée (D-308 (b) du 20/12/2026) ; la borne ne sert plus qu'à LIRE les chaînes déjà au registre (`etatChaine`, `--releve`). */
export const MAX_PASSES = 2;
export const BORNES = { demande: 40000, detailEcart: 300, livrableInclus: 200000, consigneEnLigne: 12000 };

const lignesJson = (txt) => txt.split("\n").filter((l) => l.trim()).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
const coupe = (txt, borne, quoi) => (txt.length <= borne ? txt : `${txt.slice(0, borne)}\n[… COUPÉ : ${borne} caractères cités sur ${txt.length} (${quoi}, borne ${borne})]`);
const court = (txt, borne) => { const t = String(txt ?? "").replace(/\s+/g, " ").trim(); return t.length <= borne ? t : `${t.slice(0, borne - 1)}…`; };

// ---------- la transcription : les messages humains, que lit le hook de réception (`oracles/hook-lexique.mjs`) ----------

/**
 * TF-2235 (06/11/2026) — L'INVITE D'OUVERTURE D'UNE SESSION NON INTERACTIVE. Une session ouverte avec son invite (le SDK, `claude -p`, un
 * lanceur) date son premier message sans champ `origin`, avec `turnOrigin` et `promptSource` à « sdk » et `turnPosition.promptIndex` à 0
 * (relevé dans la transcription de la session qui a ouvert l'étude sur la sécurité par défaut). C'est la demande de cette session : elle est
 * citée. Un message du SDK qui n'est pas en position d'ouverture (promptIndex ≠ 0, ou sans position) reste refusé — rubrique ou rappel injecté.
 */
export const estInviteOuverture = (rec) => !rec?.origin && rec?.turnOrigin === "sdk" && rec?.promptSource === "sdk" && rec?.turnPosition?.promptIndex === 0;

/** Le texte d'un message humain, ou null si ce n'en est pas un. Mot pour mot : on n'ôte que les balises que le harnais injecte. */
export function texteHumain(rec) {
  if (!rec || rec.type !== "user" || rec.isMeta || rec.isSidechain) return null;
  const humain = rec.origin ? rec.origin.kind === "human" : (rec.turnOrigin === "human" || estInviteOuverture(rec));
  if (!humain) return null;
  const c = rec.message?.content;
  if (Array.isArray(c) && c.some((b) => b?.type === "tool_result")) return null;
  const brut = typeof c === "string" ? c : (Array.isArray(c) ? c.filter((b) => b?.type === "text").map((b) => b.text).join("\n") : "");
  const t = brut
    .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "")
    .replace(/<ide_opened_file>[\s\S]*?<\/ide_opened_file>/g, "")
    .replace(/<ide_selection>[\s\S]*?<\/ide_selection>/g, "")
    .trim();
  if (!t || /^This session is being continued from a previous conversation/.test(t)) return null;
  return t;
}

/**
 * Les numéros de décision qu'un message humain désigne (D-26 (a), point 7 : le 18/10, « 24a + comment faire… » (232 caractères),
 * « 25 relever le seuil à 4 millions. 26 : a » et « 23a + b » ont répondu à D-24, D-25, D-26 et D-23, et D-24 à D-26 ont été manquées).
 *   (1) FORME FORTE, un numéro collé à sa lettre — « 24a », « 24 (a) », « D-24 a », « 26 : a » — en tête de proposition, quelle que soit
 *       la longueur du message (≤ 2000), et PARTOUT dans un message court (≤ 200 caractères : « je prends 23a ») ;
 *   (2) FORME FAIBLE, un numéro nu suivi de mots — « 25 relever le seuil à 4 millions », « 51 détaille » — dans un message court (≤ 300),
 *       en tête de message, ou en tête de proposition quand la précédente désignait déjà une décision. « à 4 millions » au milieu d'une
 *       proposition, un « 4,5 » ou « 2.1 » décimal, un « 1. » de liste ne désignent rien.
 * Lue par le hook de réception (`oracles/hook-lexique.mjs`), qui reconnaît ainsi une réponse à une décision posée ; la relecture de fin de tour, qui citait
 * les décisions retrouvées dans la transcription, est retirée le 24/12/2026 (ISTO 3.2).
 */
export function numerosDeDecision(texte) {
  const t = String(texte ?? "");
  const numeros = new Set();
  if (t.length <= 200) for (const m of t.matchAll(/(?<![\w-])(?:D-?)?(\d{1,3})\s*\(?[a-z]\)?(?![\p{L}\d])/giu)) numeros.add(m[1]);
  if (t.length > 2000) return [...numeros];
  const propositions = t.split(/(?<!\d)[.,](?!\d)|[;!?\n+&]|(?<![\p{L}\d])et(?![\p{L}\d])/iu);
  let precedente = false;
  propositions.forEach((p, i) => {
    const s = p.trim();
    if (!s) return;
    const prefixe = "(?:D-?|d[ée]cision\\s+|n°\\s*)?";
    const forte = new RegExp(`^${prefixe}(\\d{1,3})\\s*[:)\\-–]?\\s*\\(?[a-z]\\)?(?![\\p{L}\\d])`, "iu").exec(s);
    const faible = !forte && t.length <= 300 && (i === 0 || precedente) ? new RegExp(`^${prefixe}(\\d{1,3})(?![\\d.,)/%])\\s*[:\\-–]?\\s+(?=\\p{L})`, "iu").exec(s) : null;
    const m = forte || faible;
    if (m) numeros.add(m[1]);
    precedente = !!m;
  });
  return [...numeros];
}

// ---------- ce qu'un lecteur ne reçoit jamais : fichier d'environnement, fichier de secret, fichier ignoré par git, motif de secret ----------

const ESTENV = (p) => /^\.env(\..+)?$/i.test(basename(p)) && !/\.(example|sample|template)$/i.test(basename(p));

// TF-2160 (05/11/2026) : le 03/11 à 23:15, la relecture de fin de tour (retirée le 24/12/2026) a recopié dans livrables.md un fichier de clé IGNORÉ par git
// (var/secrets/…cle) que la session venait d'écrire, vers l'agent relecteur. Le `.env` seul était protégé ; la règle s'étend à ce qu'un
// dépôt déclare ne pas vouloir suivre (git) et aux chemins de secret connus. Un chemin de secret : un segment `var` ou `secrets`, ou `*.cle`.
// Elle protège aujourd'hui le test du lecteur : sa demande, son livrable, ses questions et sa capture passent par `contenuInterdit`, sa consigne par `caviarder`.
const CHEMIN_DE_SECRET = (p) => /(^|\/)(?:var|secrets)(?:\/|$)/i.test(String(p).replace(/\\/g, "/")) || /\.cle$/i.test(String(p));
const CACHE_IGNORE = new Map();
/** Le fichier est-il ignoré par git (.gitignore, exclude, ignore global) dans le dépôt qui le contient ? Hors dépôt, ou git absent : non. */
export function ignoreParGit(chemin) {
  const abs = resolve(chemin), k = abs.replace(/\\/g, "/").toLowerCase();
  if (CACHE_IGNORE.has(k)) return CACHE_IGNORE.get(k);
  let dossier = dirname(abs);
  for (let i = 0; i < 64 && !existsSync(dossier) && dirname(dossier) !== dossier; i++) dossier = dirname(dossier);
  let ignore = false;
  if (existsSync(dossier)) { const r = spawnSync("git", ["-C", dossier, "check-ignore", "-q", "--", abs], { encoding: "utf8", timeout: 10000 }); ignore = r.status === 0 && !r.error; }
  CACHE_IGNORE.set(k, ignore);
  return ignore;
}
/** Pourquoi le contenu d'un fichier ne transite pas : le texte qui le DIT à sa place, ou null si le fichier peut être cité. */
export function contenuInterdit(chemin) {
  if (ESTENV(chemin)) return "[contenu NON cité : un fichier `.env` ne transite jamais]";
  if (CHEMIN_DE_SECRET(chemin)) return "[contenu NON cité : fichier de secret par son chemin (dossier var/ ou secrets/, ou extension .cle) — TF-2160]";
  if (ignoreParGit(chemin)) return "[contenu NON cité : fichier ignoré par git (.gitignore) — état machine ou secret, jamais un livrable — TF-2160]";
  return null;
}

/** Les motifs de secret reconnus par leur forme. Un motif ne caviarde que la VALEUR : le nom du champ, la clé qui la porte restent lisibles. */
const VALEUR_DE_REFERENCE = /^(?:[$<{%\[]|process\.env|os\.environ|env\.|getenv|null$|true$|false$|none$|undefined$)/i;
export const MOTIFS_DE_SECRET = [
  { nom: "clé privée PEM", re: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]{0,8000}?(?:-----END [A-Z0-9 ]*PRIVATE KEY-----|(?=\r?\n\r?\n)|$)/g },
  { nom: "jeton sk-", re: /\bsk-(?:ant-)?(?=[A-Za-z0-9_-]*\d)[A-Za-z0-9_-]{20,}/g },
  { nom: "jeton GitHub", re: /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})/g },
  { nom: "clé AWS", re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { nom: "jeton Slack", re: /\bxox[baprs]-[A-Za-z0-9-]{10,}/g },
  { nom: "clé API Google", re: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { nom: "JWT", re: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}/g },
  { nom: "jeton Bearer", re: /\b(Bearer\s+)[A-Za-z0-9._~+/-]{20,}=*/gi, garde: 1 },
  { nom: "clé de chaîne de connexion", re: /\b((?:AccountKey|SharedAccessKey|Password|Pwd)=)[^;"'\s]{6,}/gi, garde: 1 },
  { nom: "mot de passe d'URL", re: /\b([a-z][a-z0-9+.-]*:\/\/[^\s:/@]+:)[^\s@/]{3,}(?=@)/gi, garde: 1 },
  { nom: "valeur de mot de passe, jeton ou clé affectée", re: /(\b[\w-]*(?:password|passwd|mot[_ -]?de[_ -]?passe|mdp|secret|token|api[_-]?key|access[_-]?key|private[_-]?key)[\w-]*["']?\s*[:=]\s*)("[^"\n]{6,}"|'[^'\n]{6,}'|[^\s"'`,;)\]}]{12,})/gi, garde: 1,
    garder: (valeur) => { const v = valeur.replace(/^["']|["']$/g, ""); if (VALEUR_DE_REFERENCE.test(v)) return true; if (/\s/.test(v)) return true; /* une phrase n'est pas un secret */ return !/^["']/.test(valeur) && !(/\d/.test(v) && /^[A-Za-z0-9+/_.~=-]+$/.test(v)); } },
];
/** Caviarde les motifs de secret d'un texte : rend { texte, n, motifs } où `motifs` compte par nom. Pur. */
export function caviarder(texte) {
  let n = 0; const motifs = {};
  let out = String(texte ?? "");
  for (const m of MOTIFS_DE_SECRET) {
    out = out.replace(m.re, (...a) => {
      const tout = a[0], prefixe = m.garde ? a[m.garde] : "";
      if (m.garder && m.garder(a[m.garde + 1] ?? "")) return tout;
      n++; motifs[m.nom] = (motifs[m.nom] || 0) + 1;
      return `${prefixe}[CAVIARDÉ : ${m.nom} — TF-2160]`;
    });
  }
  return { texte: out, n, motifs };
}

/**
 * Les écritures que les commandes du tour font sur des fichiers, lues dans leur TEXTE : redirection (`>`, `>>`, `cat > f <<'EOF'`),
 * `tee`, `sed -i`, `Set-Content`, `Add-Content`, `Out-File`, la destination d'un `cp` ou d'un `mv`. Pur. Rend [{ cible, commande }].
 * NE VOIT PAS : un programme lancé par la commande qui écrit lui-même (`node x.mjs`, `python y.py`, `git apply`).
 * Née pour la relecture de fin de tour (TF-1941 (d), 21/10/2026), retirée le 24/12/2026 ; gardée parce que le hook de fin de tour `oracles/hook-restitution.mjs` la lit.
 */
export function ecrituresParCommande(commandes) {
  const sortie = [];
  let dossier = null;
  const ajouter = (cible, commande) => {
    const c = String(cible || "").replace(/^["']|["']$/g, "");
    if (!c || /^&\d?$|^\/dev\/null$|^\$null$|^nul$/i.test(c) || /^\$/.test(c)) return;
    if (!sortie.some((x) => x.cible === c && x.dossier === dossier)) sortie.push({ cible: c, dossier, commande: court(commande, 160) });
  };
  for (const brute of commandes) {
    dossier = null;   // un `cd` vaut pour la suite de SA commande ; d'une commande à l'autre, il n'est pas suivi (dit au livrable)
    // Le corps d'un heredoc est du contenu, pas des commandes : seule sa première ligne (« cat > f <<'EOF' ») se lit.
    const cmd = String(brute).replace(/<<-?\s*(["']?)(\w+)\1([^\n]*)\n[\s\S]*?\n\s*\2\s*(?=\n|$)/g, "<<$2$3");
    // Le pipe simple coupe aussi : sans lui, « sed -i … f.txt | head » rendait « head » comme fichier écrit
    // et perdait f.txt (revue de code de l'œil critique, 26/10/2026).
    // D-101 (b) du 29/10/2026 : le découpage se fait hors guillemets ; le « ; » d'un programme awk n'est pas un séparateur.
    for (const brut of decouperCommande(cmd)) {
      // « 2>&1 » joint deux flux, il n'écrit aucun fichier : sans ce retrait, « cp a b 2>&1 » rendait « 2>&1 ».
      const simple = brut.replace(/\s\d?>&\d+/g, "");
      const s = simple.trim(); if (!s) continue;
      const cd = /^(?:cd|Set-Location|pushd)\s+("[^"]+"|'[^']+'|\S+)\s*$/i.exec(s);
      if (cd) { dossier = cd[1].replace(/^["']|["']$/g, ""); continue; }
      // Une chaîne entre guillemets (`node -e "x > 2"`) n'est pas une redirection : elle est masquée à longueur égale, sauf quand elle
      // EST la cible (`> "f.txt"`) ; la cible se relit ensuite dans la commande d'origine, aux mêmes positions.
      const masquee = s.replace(/(?<!>\s*)(["'])(?:\\.|(?!\1)[^\\])*\1/g, (x) => "\u0001".repeat(x.length));
      for (const m of masquee.matchAll(/(?<![<>=\-\d])\d?>>?\s*("[^"]+"|'[^']+'|[^\s;&|)<\u0001]+)/g))
        ajouter(s.slice(m.index + m[0].length - m[1].length, m.index + m[0].length), s);
      const jetons = (s.match(/"[^"]*"|'[^']*'|\S+/g) || []);
      const verbe = jetons.findIndex((j) => /^(?:tee|cp|mv|Copy-Item|Move-Item|Set-Content|Add-Content|Out-File)$/i.test(j));
      if (verbe >= 0) {
        const args = jetons.slice(verbe + 1).filter((j) => !/^-/.test(j));
        const v = jetons[verbe].toLowerCase();
        const nomme = /set-content|add-content|out-file/.test(v) ? (jetons[jetons.findIndex((j) => /^-(?:Path|FilePath|LiteralPath)$/i.test(j)) + 1] || null) : null;
        if (nomme) ajouter(nomme, s);
        else if (/^(?:tee|set-content|add-content|out-file)$/.test(v)) { if (args[0]) ajouter(args[0], s); }
        else if (args.length >= 2) ajouter(args[args.length - 1], s);
      }
      const sed = /\bsed\s+(?:-[a-zA-Z]*i[a-zA-Z]*|--in-place)\b/.test(s) ? jetons[jetons.length - 1] : null;
      if (sed) ajouter(sed, s);
    }
  }
  return sortie;
}

// ---------- recherche de la transcription ----------

const slugProjet = (cwd) => String(cwd).replace(/[^A-Za-z0-9]/g, "-");

/** La transcription la plus récente du projet courant, sous les profils `~\.claude*\projects\`. */
export function transcriptionRecente(cwd, env = process.env, maison = homedir()) {
  const slug = slugProjet(cwd).toLowerCase();
  let meilleure = null;
  for (const d of dossiersParDefaut(env, maison)) {
    if (basename(d).toLowerCase() !== slug) continue;
    let entrees; try { entrees = readdirSync(d, { withFileTypes: true }); } catch { continue; }
    for (const e of entrees) {
      if (!e.isFile() || !e.name.endsWith(".jsonl")) continue;
      const p = join(d, e.name);
      let m; try { m = statSync(p).mtimeMs; } catch { continue; }
      if (!meilleure || m > meilleure.m) meilleure = { p, m };
    }
  }
  return meilleure ? meilleure.p : null;
}

// ---------- registre ----------

function lireRegistre(f) { try { return lignesJson(readFileSync(f, "utf8")); } catch { return []; } }
const dateLocale = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;

/**
 * TF-2146 — pseudonymise ce que la ligne d'un test du lecteur porte de TEXTE LIBRE : le champ `projet` (nom du dossier du dépôt) et le détail du fil
 * (`quoi` et `pourquoi` de chaque élément). Lève quand l'anonymiseur ou ses tables manquent : mieux vaut ne rien consigner qu'écrire un nom réel dans un
 * journal publié. `fichier` (le livrable testé) n'y passe pas : la passe 2 se lie à sa passe 1 par une comparaison exacte. Les citations d'écarts
 * (`detail_ecarts`) des relectures à verdict ne s'écrivent plus depuis leur retrait du 24/12/2026.
 */
export function pseudonymiserLigne(ligne) {
  if (!anonymiserTexte) throw new Error("l'anonymiseur du canal (todo/anonymiser-entrant.mjs) est introuvable");
  const p = (t) => (typeof t === "string" ? anonymiserTexte(t).texte : t);
  const sortie = { ...ligne, projet: p(ligne.projet) };
  // ISTO 3.2 : le détail des 3 listes du fil est du texte libre (citations du livrable et de la capture), pseudonymisé comme le champ projet.
  if (ligne.detail_fil && typeof ligne.detail_fil === "object") sortie.detail_fil = Object.fromEntries(Object.entries(ligne.detail_fil).map(([k, liste]) => [k, (Array.isArray(liste) ? liste : []).map((e) => ({ ...e, quoi: p(e.quoi), pourquoi: p(e.pourquoi) }))]));
  return sortie;
}

const estAlerte = (l) => l.alerte === true || (l.verdict === "derive" && ["majeure", "bloquante"].includes(l.gravite));
const horsDemande = (l) => (l.detail_ecarts || []).filter((e) => e.nature === "hors_demande");

/**
 * L'état de la chaîne d'un travail : les relectures reliées par `suite_de`, de la première à la dernière. Pur.
 * Rend null si l'identifiant n'est pas une relecture du registre.
 *   etat : « sans_alerte » (une seule relecture, aucune alerte) · « levee » (la dernière relecture n'est plus une alerte) ·
 *          « a_corriger » (alerte avec un écart hors_demande et une passe encore permise) · « a_poser » (alerte à poser à l'humain).
 *   a_poser_a_l_humain : les écarts de nature choix_humain ou non précisée relevés par une relecture de la chaîne qui était une
 *          alerte, sans doublon ; s'y ajoutent, quand la dernière relecture est une alerte qu'aucune passe ne peut plus corriger
 *          (passes épuisées ou aucun écart hors_demande), ses écarts hors_demande : l'écart qui résiste est posé à l'humain.
 */
export function etatChaine(lignes, id) {
  const rels = lignes.filter((l) => l.ev === "relecture");
  const parId = new Map(rels.map((l) => [l.id, l]));
  let courant = parId.get(id);
  if (!courant) return null;
  const vus = new Set();
  while (courant.suite_de && parId.has(courant.suite_de) && !vus.has(courant.id)) { vus.add(courant.id); courant = parId.get(courant.suite_de); }
  const chaine = [courant];
  const suivantes = new Map(); for (const l of rels) if (l.suite_de) { if (!suivantes.has(l.suite_de)) suivantes.set(l.suite_de, []); suivantes.get(l.suite_de).push(l); }
  const dans = new Set([courant.id]);
  for (;;) {
    const s = (suivantes.get(chaine[chaine.length - 1].id) || []).filter((x) => !dans.has(x.id)).sort((a, b) => String(a.ts).localeCompare(String(b.ts)))[0];
    if (!s) break;
    chaine.push(s); dans.add(s.id);
  }
  const derniere = chaine[chaine.length - 1];
  const passesFaites = chaine.length - 1;
  const alerte = estAlerte(derniere);
  const peutCorriger = alerte && horsDemande(derniere).length > 0 && passesFaites < MAX_PASSES;
  const poser = [], vusEcarts = new Set();
  const ajouter = (e, motif) => { const k = `${e.nature}|${e.la_demande_dit}|${e.pourquoi}`; if (vusEcarts.has(k)) return; vusEcarts.add(k); poser.push({ ...e, motif }); };
  for (const l of chaine) if (estAlerte(l)) for (const e of l.detail_ecarts || []) if (e.nature !== "hors_demande") ajouter(e, e.nature === "choix_humain" ? "choix_humain" : "nature_non_precisee");
  if (alerte && !peutCorriger) for (const e of horsDemande(derniere)) ajouter(e, passesFaites >= MAX_PASSES ? "passes_epuisees" : "aucune_passe_possible");
  if (alerte && !peutCorriger && !(derniere.detail_ecarts || []).length) poser.push({ nature: "non_precisee", la_demande_dit: "", le_livrable_fait: "", pourquoi: `alerte sans écart détaillé (${derniere.id}, relecture sans le détail des écarts)`, motif: "nature_non_precisee" });
  let motif;
  if (!alerte) motif = chaine.length > 1 ? "la dernière relecture n'est plus une alerte : l'écart est levé" : "aucune alerte";
  else if (peutCorriger) motif = `${horsDemande(derniere).length} écart(s) hors_demande à corriger : la passe ${passesFaites + 1} est permise`;
  else if (passesFaites >= MAX_PASSES) motif = `${MAX_PASSES} passes de correction faites et l'alerte demeure : l'écart qui résiste est posé à l'humain`;
  else motif = "aucun écart hors_demande à corriger : tout relève du choix de l'humain, rien ne se corrige sans lui";
  return {
    chaine: chaine[0].id, type: chaine[0].type, point: chaine[0].point,
    relectures: chaine.map((l) => ({ id: l.id, passe: l.passe || 0, verdict: l.verdict, gravite: l.gravite, alerte: estAlerte(l), ecarts: l.ecarts })),
    relectures_faites: chaine.length, relectures_max: MAX_PASSES + 1, passes_faites: passesFaites, passes_max: MAX_PASSES,
    derniere: { id: derniere.id, verdict: derniere.verdict, gravite: derniere.gravite, alerte },
    etat: !alerte ? (chaine.length > 1 ? "levee" : "sans_alerte") : (peutCorriger ? "a_corriger" : "a_poser"),
    prochaine_passe: peutCorriger ? passesFaites + 1 : null, prochaine_passe_permise: peutCorriger, motif,
    a_poser_a_l_humain: poser,
  };
}

/**
 * Les comptes du fil sur des lignes de relecture (ISTO 3.2) : les passes du point « fil », celles qu'un `test` lie à une passe 1 connue, celles sans test lié, les 3 comptes,
 * leur somme (les ruptures) et les passes qui en portent au moins une. `passes1` : les identifiants des passes 1 du registre (point lecteur). Pur.
 */
export function compterFil(lignes, passes1 = new Set()) {
  const fils = lignes.filter((l) => l.point === "fil");
  const somme = (k) => fils.reduce((s, l) => s + (Number(l[k]) || 0), 0);
  const liees = fils.filter((l) => l.test && passes1.has(l.test)).length;
  const c = { passes: fils.length, liees, sans_test: fils.length - liees, promesses_non_tenues: somme("promesses_non_tenues"), orphelins: somme("orphelins"), liens_qui_ne_tiennent_pas: somme("liens_qui_ne_tiennent_pas") };
  return { ...c, ruptures: c.promesses_non_tenues + c.orphelins + c.liens_qui_ne_tiennent_pas, passes_avec_rupture: fils.filter((l) => LISTES_FIL.some((k) => Number(l[k]) > 0)).length };
}

/**
 * Le relevé par type et par point. ISTO 3.2 (24/12/2026) : une passe du fil (point « fil ») et une ligne de rejeu à écart connu (`rejeu: true`) n'entrent ni au tableau ni aux
 * tests du lecteur ; le fil a son compte (`fil`), les rejeux leur propre total (`rejeux`), jamais mêlé aux autres. Une ligne sans `rejeu`, comme toutes celles d'avant le lot, est réelle.
 * Les lignes des relectures à verdict retirées restent au tableau, sans erreur ; `relectures_a_verdict` les compte à part : celles des 3 points retirés le 24/12/2026
 * (`relectures`) et celles du point « consigne », retiré le 20/12/2026 (`point_consigne`).
 */
export function releverRegistre(lignes, depuis = null) {
  const estRejeu = (l) => l.rejeu === true;
  const toutes = lignes.filter((l) => l.ev === "relecture" && l.point !== "fil" && !estRejeu(l));
  const relectures = toutes.filter((l) => !depuis || String(l.ts) >= depuis);
  const ids = new Set(relectures.map((l) => l.id));
  const suivies = new Set(toutes.filter((l) => l.suite_de).map((l) => l.suite_de));
  const conf = new Map();
  for (const l of lignes) if (l.ev === "confirmation" && ids.has(l.id)) conf.set(l.id, l.confirme === true);
  const cle = (l) => `${l.type}\u0000${l.point}`;
  const m = new Map();
  const ligne = (l) => { const k = cle(l); if (!m.has(k)) m.set(k, { type: l.type, point: l.point, relectures: 0, derives: 0, alertes: 0, confirmees: 0, infirmees: 0, sans_reponse: 0, corrigees: 0, chaines: 0, levees: 0, ecarts_leves: 0, ecarts_poses: 0 }); return m.get(k); };
  for (const l of relectures) {
    const x = ligne(l);
    x.relectures++;
    if (l.verdict === "derive") x.derives++;
    if (estAlerte(l)) {
      x.alertes++;
      if (conf.has(l.id)) { if (conf.get(l.id)) x.confirmees++; else x.infirmees++; }
      else if (suivies.has(l.id)) x.corrigees++;
      else x.sans_reponse++;
    }
  }
  // Les chaînes : une par travail relu, comptée à la ligne de sa première relecture (celle qui n'est la suite d'aucune autre).
  for (const racine of relectures.filter((l) => !l.suite_de || !toutes.some((t) => t.id === l.suite_de))) {
    const e = etatChaine(toutes, racine.id);
    if (!e) continue;
    const x = ligne(racine);
    x.chaines++;
    if (e.etat === "levee") { x.levees++; x.ecarts_leves += Number(racine.ecarts) || 0; }
    x.ecarts_poses += e.a_poser_a_l_humain.length;
  }
  const lignesRel = [...m.values()].sort((a, b) => (a.type + a.point).localeCompare(b.type + b.point));
  const CHAMPS = ["relectures", "derives", "alertes", "confirmees", "infirmees", "sans_reponse", "corrigees", "chaines", "levees", "ecarts_leves", "ecarts_poses"];
  const total = lignesRel.reduce((t, x) => { for (const k of CHAMPS) t[k] += x[k]; return t; }, Object.fromEntries(CHAMPS.map((k) => [k, 0])));
  // D-308 (b) du 20/12/2026 : le test du lecteur se compte à part (réussi, réussi après correction, échec).
  const lec = relectures.filter((l) => l.point === "lecteur");
  const lecteur = { tests: lec.length, reussis: lec.filter((l) => l.resultat === "reussi").length, reussis_apres_correction: lec.filter((l) => l.resultat === "reussi_apres_correction").length,
    echecs: lec.filter((l) => l.resultat === "echec").length, corrections: lec.reduce((s, l) => s + (Number(l.corrections) || 0), 0) };
  // ISTO 3.2 : le fil (passe 2) et les rejeux à écart connu, sur la même fenêtre de dates ; une passe est liée quand son `test` nomme une passe 1 du registre.
  const passes1 = new Set(lignes.filter((l) => l.ev === "relecture" && l.point === "lecteur").map((l) => l.id));
  const fenetre = lignes.filter((l) => l.ev === "relecture" && (!depuis || String(l.ts) >= depuis));
  const fil = compterFil(fenetre.filter((l) => !estRejeu(l)), passes1);
  const rj = fenetre.filter(estRejeu), filRejeux = compterFil(rj, passes1);
  const rejeux = { lignes: rj.length, tests: rj.filter((l) => l.point === "lecteur").length, passes_fil: filRejeux.passes, promesses_non_tenues: filRejeux.promesses_non_tenues,
    orphelins: filRejeux.orphelins, liens_qui_ne_tiennent_pas: filRejeux.liens_qui_ne_tiennent_pas, ruptures: filRejeux.ruptures };
  // ISTO 3.2 (24/12/2026) : les relectures à verdict retirées, sur la même fenêtre de dates que le tableau.
  const relectures_a_verdict = { retirees_le: "2026-12-24", points: [...RELECTURES_A_VERDICT], relectures: relectures.filter((l) => RELECTURES_A_VERDICT.includes(l.point)).length,
    point_consigne: { retire_le: "2026-12-20", relectures: relectures.filter((l) => l.point === "consigne").length } };
  // ISTO 3.2, intégration de la vague B : les passes réelles du test du lecteur (points lecteur et fil, rejeux exclus) qui nomment leur relecteur (`agent_id`, par `--agent`).
  // Une passe sans identifiant garde son coût rattaché par inférence au relevé mensuel.
  const passesReelles = fenetre.filter((l) => POINTS.includes(l.point) && !estRejeu(l));
  const identifiees = passesReelles.filter((l) => typeof l.agent_id === "string" && l.agent_id).length;
  const relecteurs = { passes: passesReelles.length, identifiees, sans_identifiant: passesReelles.length - identifiees };
  return { depuis, lignes: lignesRel, total, lecteur, fil, rejeux, relectures_a_verdict, relecteurs };
}

/**
 * TF-2663 (16/11/2026) — UNE CONSIGNE D'AGENT PART AVEC LES QUATRE RUBRIQUES QUE LE CONTRAT EXIGE.
 * Le fait (Produit-82, RT-45, ledger seq 290) : la consigne d'un agent `constructeur` ne nommait ni dossier temporaire (exigé par gabarits/AGENT-CAMPAGNE.md depuis TF-2437),
 * ni la raison de l'affectation à Opus, et sa version de départ précédait le commit qui la portait : l'agent les a relevées à son arrivée.
 * D-308 (b) du 20/12/2026 : `--preparer consigne`, qui refusait cette consigne, est RETIRÉ (ISTO 3.0.0, retraits : « les contrôles de consigne dans le script de relecture »). Cette fonction RESTE
 * parce que le hook de lancement `oracles/hook-flotte.mjs` la lit (TF-3171) et refuse l'appel d'un agent `constructeur`, ou `model: opus`, dont le `prompt` ne porte pas les rubriques :
 *   dossier-temporaire   un chemin dont un segment commence par `agent-` (le dossier propre à l'agent, TF-2437) ;
 *   raison-affectation   la raison du modèle, exigée quand la consigne nomme `constructeur` ou Opus (complexité manifeste ou escalade, avec l'oracle rouge qui la fonde) ;
 *   version-depart       le commit ou la version de départ, après le mot « départ » ;
 *   commit-porteur       un commit nommé (le départ, ou « commit … <sha> ») qui existe dans le dépôt de la copie et que la version de départ contient : un départ
 *                        qui PRÉCÈDE le commit qui porte ce que l'agent doit lire est refusé ;
 *   gabarit-non-rempli   un marqueur « <à écrire … > » du squelette de `--gabarit-consigne` resté dans le texte ;
 *   appels-payants       exigée seulement quand la consigne demande la recette d'un produit (TF-2991).
 * NON JUGÉ : la JUSTESSE d'une rubrique (un dossier présent mais mal placé, une raison faible) ; une version de départ qui n'est pas un commit (un numéro de version) n'est lue
 * dans git que si elle ressemble à un commit ; un dépôt que ni « Arbre : » ni le dossier courant ne désigne (note « non vérifié dans git »).
 */
const SHA = "[0-9a-f]{7,40}";
const RE_DOSSIER = /[\\/]agent-[\w.<>-]+/;
const RE_MODELE_FORT = /\b(constructeur|Opus)\b/i;
const RE_RAISON = /\b(raison|motif)\b[^\n]{0,100}\b(affectation|affect\w*|Opus|constructeur|mod[èe]le)\b|\bcomplexit[ée] manifeste\b|\bescalade\b/i;
const RE_DEPART = new RegExp(`\\bd[ée]part\\b[^\\n]{0,80}?\\b(${SHA})\\b`, "i");
const RE_COMMIT = new RegExp(`\\b(?:commit|porte|portée?s?|porté\\s+par)\\b[^\\n]{0,80}?\\b(${SHA})\\b`, "ig");
// TF-2991 (01/12/2026, Produit-82, RT-95) : une consigne qui demande la recette d'un PRODUIT (`make test`, `pytest`, `npm test`, `vitest`, `jest`, `playwright`) dit si cette recette appelle des
// fournisseurs payants et comment les masquer. Le fait : la consigne demandait `make test` en série complète sans dire que la recette appelle les vrais fournisseurs quand le fichier d'environnement
// porte leurs clés ; l'agent a fait 12 appels payants avant de masquer les clés. La rubrique se reconnaît à l'expression « appels payants » suivie d'un état (aucun, possibles, masqués, clés retirées).
const RE_RECETTE_PRODUIT = /\b(?:make\s+(?:test|check|verify|e2e)|pytest|npm\s+(?:run\s+)?test|pnpm\s+(?:run\s+)?test|yarn\s+test|vitest|jest|playwright\s+test|go\s+test|cargo\s+test|dotnet\s+test)\b/i;
const RE_APPELS_PAYANTS = /\bappels?\s+payants?\b[^\n]{0,160}?\b(aucun|aucune|possibles?|masqu\w*|cl[ée]s?\b|simul\w*|mock\w*|factices?|hors\s+contrat)\b/i;
const RE_ARBRE = /(?:\bArbre\b|arbre de travail|copie de travail|D[ée]p[ôo]t cible)[^\n:]{0,40}:\s*[`"']?([A-Za-z]:[\\/][^\s`"']+|\/[^\s`"']+)/i;

function gitRub(depot, ...args) { return spawnSync("git", ["-C", depot, ...args], { encoding: "utf8", timeout: 15000 }); }
const estUnCommit = (depot, sha) => gitRub(depot, "cat-file", "-e", `${sha}^{commit}`).status === 0;

// TF-3111 (07/12/2026, Produit-82, RT-158) : la consigne d'un agent qui vise un AUTRE dépôt que celui de la session (ici `digit-ai-forge-agents`) le désigne par son NOM (« Dépôt cible : digit-ai-forge-agents »
// ou « <racine>\digit-ai-forge-agents »), sans chemin absolu : RE_ARBRE ne le lisait pas, et le départ, qui est un commit de ce dépôt, était cherché dans celui du produit puis refusé.
const RE_DEPOT_NOMME = /(?:\bArbre\b|arbre de travail|copie de travail|D[ée]p[ôo]t(?:\s+cible)?|forge cible)[^\n:]{0,40}:\s*[`"'«]?([^\s`"'»,;)]+)/i;

/** Le dépôt de la copie que la consigne désigne (« Arbre : <chemin> », ou « Dépôt cible : <nom> » cherché sous `racine`, la racine du parc), sinon `defaut`. */
export function depotDeConsigne(texte, defaut, { racine = null } = {}) {
  const m = RE_ARBRE.exec(texte);
  const chemin = m && m[1].replace(/[.,;)]+$/, "");
  if (chemin && existsSync(chemin)) return chemin;
  const n = racine ? RE_DEPOT_NOMME.exec(texte) : null;
  const nom = n && n[1].replace(/[.,;)]+$/, "").replace(/^<racine>[\\/]/i, "");
  if (nom && /^[\w.-]+$/.test(nom)) {
    const candidat = join(racine, nom);
    if (existsSync(join(candidat, ".git"))) return candidat;
  }
  return defaut;
}

/**
 * Les rubriques que la consigne ne porte pas : { manquantes: [{ id, constat, remede }], notes: [string] }. Le texte est celui de la consigne seule.
 * `modeleFort` (TF-3171, 08/12/2026) : l'appelant sait que l'agent est `constructeur` ou tourne sur Opus (le hook de lancement le lit dans l'appel) ;
 * la raison de l'affectation est alors exigée même si le texte ne nomme ni l'un ni l'autre.
 */
export function rubriquesDeConsigne(texte, { depot = null, modeleFort = false } = {}) {
  const manquantes = [], notes = [];
  const t = String(texte);
  if (!RE_DOSSIER.test(t))
    manquantes.push({ id: "dossier-temporaire", constat: "aucun dossier temporaire propre à l'agent n'est nommé", remede: "nommer `<dossier temporaire de la session>\\agent-<lot>\\` (contrat AGENT-CAMPAGNE.md, TF-2437) : un chemin dont un segment commence par `agent-`" });
  const fort = modeleFort || RE_MODELE_FORT.test(t);
  if (fort && !RE_RAISON.test(t))
    manquantes.push({ id: "raison-affectation", constat: "la consigne nomme `constructeur` ou Opus sans dire la raison de l'affectation", remede: "écrire la raison : complexité manifeste, ou escalade avec l'oracle rouge qui la fonde (arbitre de `constructeur`)" });
  else if (!fort) notes.push("raison d'affectation non exigée : ni `constructeur` ni Opus nommés (agent au modèle par défaut)");
  if (MARQUEUR_GABARIT.test(t))
    manquantes.push({ id: "gabarit-non-rempli", constat: "la consigne porte encore un marqueur « <à écrire … > » du gabarit", remede: "remplacer chaque marqueur par le texte demandé (`--gabarit-consigne`, TF-3008) : la raison de l'affectation et la mission" });
  const depart = RE_DEPART.exec(t);
  if (!depart)
    manquantes.push({ id: "version-depart", constat: "aucune version de départ n'est nommée", remede: "écrire « départ <sha> » : la sortie de `git log -1 --format=%h` de la copie, avant les commits de l'agent" });
  const commits = [...t.matchAll(RE_COMMIT)].map((m) => m[1]);
  const porteur = commits[0] ?? (depart ? depart[1] : null);
  if (!porteur)
    manquantes.push({ id: "commit-porteur", constat: "aucun commit n'est nommé", remede: "nommer le commit qui porte ce que l'agent doit lire (« commit <sha> ») ; le commit de départ vaut quand il le porte" });
  if (depot && existsSync(depot) && gitRub(depot, "rev-parse", "--git-dir").status === 0) {
    if (depart && !estUnCommit(depot, depart[1]))
      manquantes.push({ id: "version-depart", constat: `le départ ${depart[1]} n'est pas un commit de ${depot}`, remede: "relever le commit de départ dans la copie : `git -C <copie> log -1 --format=%h`" });
    else if (porteur && !estUnCommit(depot, porteur))
      manquantes.push({ id: "commit-porteur", constat: `le commit ${porteur} n'existe pas dans ${depot}`, remede: "nommer un commit de la copie" });
    else if (depart && porteur && depart[1] !== porteur && gitRub(depot, "merge-base", "--is-ancestor", porteur, depart[1]).status !== 0)
      manquantes.push({ id: "commit-porteur", constat: `la version de départ ${depart[1]} ne contient pas le commit ${porteur} qui la porte : le départ le précède`, remede: "partir d'un commit qui contient le commit nommé, ou nommer le bon commit" });
  } else if (depart || porteur) notes.push("commits non vérifiés dans git : aucun dépôt retrouvé (ni « Arbre : <chemin> » qui existe, ni dossier courant git)");
  // TF-2991 : la cinquième rubrique ne s'exige que d'une consigne qui demande la recette d'un produit ; une consigne sans recette n'a rien à dire des appels payants.
  if (RE_RECETTE_PRODUIT.test(t) && !RE_APPELS_PAYANTS.test(t))
    manquantes.push({ id: "appels-payants", constat: "la consigne demande la recette d'un produit sans dire si elle appelle des fournisseurs payants", remede: "écrire « Appels payants : <aucun | possibles> » et, s'ils sont possibles, comment les masquer avant de jouer la recette (retirer les clés fournisseurs de l'environnement de la commande, ou la recette en mode simulé) ; le fichier d'environnement du produit ne se lit pas, la consigne le dit" });
  else if (!RE_RECETTE_PRODUIT.test(t)) notes.push("appels payants non exigés : la consigne ne demande aucune recette de produit (make test, pytest, npm test…)");
  return { manquantes, notes };
}


/**
 * TF-3008 (RP-112 de Produit-82, 01/12/2026) — LE GABARIT D'UNE CONSIGNE D'AGENT, PRÉ-REMPLI.
 * Le fait : 2 consignes d'agents écrites par l'orchestrateur ne portaient pas les rubriques de TF-2663 (dossier temporaire, raison de l'affectation à Opus,
 * version de départ), et la relecture d'intention n'avait pas été jouée ; le hook ne l'a signalée qu'en alerte. `--gabarit-consigne --lot <nom> --arbre <copie>`
 * écrit le squelette d'une consigne dont les rubriques que la machine sait relever sont déjà remplies : l'arbre, le dossier temporaire `agent-<lot>\`, le
 * départ (`git log -1 --format=%h` de la copie) et le commit porteur. Reste à l'orchestrateur ce que la machine ne peut pas savoir, marqué `<à écrire : …>` :
 * la raison de l'affectation à Opus (si `--modele opus` ou `constructeur`) et le delta de la mission. Un squelette laissé au gabarit est REFUSÉ par
 * le hook de lancement (`oracles/hook-flotte.mjs`, rubrique « gabarit-non-rempli ») : on ne peut pas lancer l'agent sans l'avoir complété, ni sans ses rubriques.
 * ISTO 3.2, ligne F3 (24/12/2026) : le squelette porte 2 rubriques de plus, « Usage » et « Ligne du fil », que la session recopie de la capture ; leur marqueur est entre CROCHETS
 * (`[à recopier : …]`), jamais entre chevrons, pour que `MARQUEUR_GABARIT` ne les lise pas : vides, elles ne font rien refuser, seul l'avertissement du hook de lancement les dit.
 * NON JUGÉ : la justesse de ce que l'orchestrateur écrit à la place des marqueurs.
 */
export const MARQUEUR_GABARIT = /<à (?:écrire|remplir)\b[^>\n]*>/i;
export function gabaritConsigne({ lot, arbre, modele = null, dossierTemporaire = null, maintenant = new Date() }) {
  if (!lot || !/^[\w.-]+$/.test(lot)) throw new Error("--lot attend un nom court (lettres, chiffres, point, tiret, soulignement) : il nomme le dossier agent-<lot>");
  if (!arbre || !existsSync(arbre)) throw new Error(`--arbre : la copie de travail est introuvable (${arbre || "non donnée"})`);
  const g = spawnSync("git", ["-C", arbre, "log", "-1", "--format=%h"], { encoding: "utf8", timeout: 15000 });
  const depart = (g.stdout || "").trim();
  if (g.status !== 0 || !/^[0-9a-f]{7,40}$/.test(depart)) throw new Error(`--arbre ${arbre} n'est pas un dépôt git, ou sans commit : le départ ne se relève pas (${(g.stderr || "").trim().slice(0, 120)})`);
  const dossier = dossierTemporaire || join(tmpdir(), `agent-${lot}`);
  const fort = modele !== null && /^(opus|constructeur)$/i.test(modele);
  const ligneDossier = RE_DOSSIER.test(dossier) ? dossier : join(dossier, `agent-${lot}`);
  return [
    `# Consigne — lot ${lot}`,
    "",
    `Gabarit pré-rempli le ${maintenant.toISOString().slice(0, 10)} par \`scripts\\relecture-intention.mjs --gabarit-consigne\` (TF-3008) : les rubriques que la machine relève sont remplies ; chaque marqueur à écrire, entre chevrons, est à remplacer avant le lancement. Les rubriques « Usage » et « Ligne du fil » (ISTO 3.2) se recopient de même, mais leur marqueur est entre crochets : laissées vides, elles ne font rien refuser, le hook de lancement avertit.`,
    "",
    "## Rubriques du contrat d'agent (TF-2663)",
    "",
    `- Arbre : ${resolve(arbre)}`,
    `- Dossier temporaire de l'agent : ${ligneDossier}\\ (scripts, captures et copies ; jamais à la racine du dossier de la session)`,
    `- Version de départ : départ ${depart} (relevée par \`git log -1 --format=%h\` dans l'arbre, avant les commits de l'agent)`,
    `- Commit qui porte ce que l'agent doit lire : ${depart}`,
    ...(fort ? [`- Raison de l'affectation à ${/^opus$/i.test(modele) ? "Opus" : "constructeur"} : <à écrire : complexité manifeste, ou escalade avec l'oracle rouge qui la fonde>`] : []),
    "",
    "## Mission",
    "",
    "<à écrire : sujets, périmètre, vérifications natives du dépôt, ce que l'agent ne touche pas>",
    "",
    "## Usage et ligne du fil",
    "",
    "La consigne d'un agent qui écrit recopie l'usage et sa ligne du fil en entier (`references/INTENTION.md`, section 3). Le hook de lancement ne lit que le `prompt` de l'appel : une consigne qui renvoie à un fichier les recopie aussi dans le `prompt`. Un relecteur ne les reçoit qu'après avoir essayé l'usage.",
    "",
    "**Usage** (les mots du demandeur, recopiés avec leur date) : [à recopier : ce que le demandeur fera du livrable, entre guillemets]",
    "",
    "**Ligne du fil** (recopiée en entier, de la capture ou de la demande) : [à recopier : l'identifiant de la ligne, l'effet visé, le choix et l'écarté, l'élément de ce lot]",
    "",
  ].join("\n");
}

// ---------- le test du lecteur (ISTO 3.0.0, section 4, D-308 (b) du 20/12/2026) ----------

/**
 * LE TEST DU LECTEUR — LA RÈGLE QUI REMPLACE (ISTO 3.0.0, section 5) les règles de cas de la relecture (contenu visible ajouté, livrable corrigé d'un challenge, 2 options développées,
 * capacité nouvelle d'une suite de formation), le test rétro joué par l'auteur sur sa propre chaîne, et la relecture de chaque consigne d'agent.
 * Le fait : le 01/09/2026, une étude a répondu à ses 8 questions écrites et passé ses contrôles de forme ; son destinataire l'a refusée (« cette étude n'explique rien ») parce que personne
 * ne lui avait demandé ce qu'il voulait en faire. Le 20/12/2026, le test d'ISTO 3.0 sur un produit en service (étude 20261220c) a montré qu'une consigne de lecteur à l'aveugle trouve ce qu'un
 * contrôle de forme ne voit pas : la consigne de ce test est le modèle du texte ci-dessous.
 * A7 (réponse « A6, A7 » du porteur, 22/12/2026, ISTO 3.1.1) : LE POINT 3 JUGE AUSSI L'EFFET DU MESSAGE. Le fait : le porteur a refusé une diapositive qui présentait la méthode ISTO en s'ouvrant sur un encadré
 * rouge « Sans ISTO » ; 2 tests du lecteur joués avant la remise n'avaient rien vu, parce que leur consigne jugeait la compréhension du texte et non ce qu'un passage fait au message ; un 3e test, dont la
 * consigne demandait si un passage dessert la méthode, donne une impression négative ou prend une place trop forte, a répondu sur ce point. Le point 3 dit donc deux choses : ce qui manque pour agir, et ce qui dessert
 * le message (un passage qui contredit ce que le livrable promeut, ou qui prend une place trop forte par sa position, sa taille ou sa couleur). NON JUGÉ : que le lecteur ait vu la couleur ou la taille d'un passage
 * quand le livrable est un texte (la consigne le demande, rien ne l'observe) ; que le message promu soit celui que le demandeur voulait.
 * Le relecteur reçoit les SEULS mots du demandeur et le livrable : il accomplit l'usage avec le livrable seul, répond à chaque question à rejouer, dit ce qui lui manque et ce qui dessert le message. Seuls les contraintes
 * et les interdits explicites se jugent à la lettre. Pour une étude, 3 vérifications de plus : la réponse et sa recommandation en tête, ce qu'on peut faire (usages et données), les bornes
 * avec leur alternative. Avertissement seulement : le résultat est consigné, il ne bloque rien.
 * NON JUGÉ : que le lecteur n'ait lu que le livrable (la consigne le demande, rien ne l'observe) ; que les questions à rejouer soient les bonnes (elles viennent du demandeur ou de la session) ;
 * une étude que ni `--type etude`, ni le dossier `03-etudes`, ni le nom « - Etude - » ne désignent.
 */
export const RESULTATS_LECTEUR = ["reussi", "reussi_apres_correction", "echec"];
export const QUESTIONS_MAX = 20;

/** Le résultat d'un test du lecteur : « réussi », « réussi après N correction(s) » ou « échec » (accents et casse libres). Rend { ok, resultat, corrections, libelle } ou { ok: false, raison }. Pur. */
export function lireResultatLecteur(brut) {
  const t = String(brut ?? "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
  if (t === "echec") return { ok: true, resultat: "echec", corrections: 0, libelle: "échec" };
  if (t === "reussi") return { ok: true, resultat: "reussi", corrections: 0, libelle: "réussi" };
  const m = /^reussi apres (\d{1,3}) corrections?(?:\(s\))?$/.exec(t);
  if (m && Number(m[1]) >= 1) { const n = Number(m[1]); return { ok: true, resultat: "reussi_apres_correction", corrections: n, libelle: `réussi après ${n} correction${n > 1 ? "s" : ""}` }; }
  return { ok: false, raison: `--resultat « ${court(brut, 60)} » : attendu « réussi », « réussi après N correction(s) » (N au moins 1) ou « échec »` };
}

/** ISTO 3.2 : les 3 listes que rend la passe 2 du test du lecteur, et le nombre d'éléments par liste gardés au détail de la ligne (les comptes, eux, sont entiers). */
export const LISTES_FIL = ["promesses_non_tenues", "orphelins", "liens_qui_ne_tiennent_pas"];
export const DETAIL_FIL_MAX = 10;

/** Le bloc JSON d'une réponse de relecteur : la réponse entière, sinon le dernier bloc de code lisible, sinon de la première accolade à la dernière. Rend l'objet, ou null. Pur. */
function blocJsonDeReponse(brut) {
  const texte = String(brut ?? "");
  const essai = (s) => { try { const j = JSON.parse(s); return j && typeof j === "object" && !Array.isArray(j) ? j : null; } catch { return null; } };
  let j = essai(texte.trim());
  if (!j) { const blocs = [...texte.matchAll(/```[a-z]*[ \t]*\r?\n([\s\S]*?)```/gi)].map((m) => m[1]); for (let i = blocs.length - 1; i >= 0 && !j; i--) j = essai(blocs[i].trim()); }
  if (!j) { const a = texte.indexOf("{"), b = texte.lastIndexOf("}"); if (a >= 0 && b > a) j = essai(texte.slice(a, b + 1)); }
  return j;
}

/**
 * La réponse du relecteur à la passe 2 : son bloc JSON (la réponse entière, sinon le dernier bloc de code, sinon de la première accolade à la dernière) porte les 3 listes,
 * une liste vide comprise. Un élément est un objet { quoi, pourquoi } (`piece`, `element` ou `lien` valent `quoi`) ou un texte. Rend { ok, comptes, detail, elements } ou { ok: false, raison }. Pur.
 * D-355 (a) : une 4e liste, `non_verifies` (chaque entrée { quoi, ou }), est facultative : une réponse d'avant, sans cette clé, reste lue ; une clé qui n'est pas une liste est refusée.
 */
export function lireFil(brut) {
  const j = blocJsonDeReponse(brut);
  if (!j) return { ok: false, raison: `aucun bloc JSON lisible : il porte les 3 listes ${LISTES_FIL.join(", ")}` };
  const comptes = {}, detail = {};
  for (const k of LISTES_FIL) {
    if (!Array.isArray(j[k])) return { ok: false, raison: `liste « ${k} » ${k in j ? "qui n'est pas une liste" : "absente"} : les 3 listes sont exigées, une liste vide se rend []` };
    comptes[k] = j[k].length;
    detail[k] = j[k].slice(0, DETAIL_FIL_MAX).map((e) => (e && typeof e === "object"
      ? { quoi: court(e.quoi ?? e.piece ?? e.element ?? e.lien ?? JSON.stringify(e), BORNES.detailEcart), pourquoi: court(e.pourquoi, BORNES.detailEcart) }
      : { quoi: court(e, BORNES.detailEcart), pourquoi: "" }));
  }
  if ("non_verifies" in j && !Array.isArray(j.non_verifies)) return { ok: false, raison: "liste « non_verifies » qui n'est pas une liste : chaque entrée porte `quoi` et `ou` (le fichier), une liste vide se rend []" };
  const n = j.elements_livres;
  return { ok: true, comptes, detail, elements: Array.isArray(n) ? n.length : (Number.isInteger(n) && n >= 0 ? n : null) };
}

/**
 * D-355 (a) du 29/12/2026 (sujet TF-3496) — LES POINTS QUE LE RELECTEUR N'A PAS PU VÉRIFIER. Il n'ouvre aucun fichier : ce qu'il aurait fallu lire pour vérifier une affirmation du
 * livrable, il le liste. Au premier envoi, c'est une section titrée « Non vérifié » en texte, dont chaque ligne nomme un fichier (entre accents graves) et ce qu'il faudrait y lire,
 * « Non vérifié : rien. » sans point ; au second, la liste `non_verifies` du bloc JSON, dont chaque entrée porte `quoi` et `ou` (le fichier).
 * Rend la liste des points [{ quoi, ou }], vide pour « rien », pour une section absente et pour une réponse ancienne (un bloc JSON sans la clé, un texte sans section). Un bloc JSON qui porte la clé
 * prime sur le texte. La section commence au dernier titre « Non vérifié » en tête de ligne (titre Markdown, gras ou nu) et s'arrête au titre Markdown suivant ou à un bloc de code. Pur.
 */
export function lireNonVerifies(brut) {
  const texte = String(brut ?? "").normalize("NFC");
  const j = blocJsonDeReponse(texte);
  const point = (quoi, ou) => ({ quoi: court(quoi, BORNES.detailEcart), ou: court(ou ?? "", BORNES.detailEcart) });
  if (j && Array.isArray(j.non_verifies))
    return j.non_verifies.map((e) => (e && typeof e === "object" ? point(e.quoi ?? e.point ?? JSON.stringify(e), e.ou ?? e.fichier ?? "") : point(e, ""))).filter((p) => p.quoi);
  const lignes = texte.split(/\r?\n/), TITRE = /^\s*(?:#{1,6}\s*)?(?:\*\*|__)?\s*non\s+v[ée]rifi[ée]s?\s*(?:\*\*|__)?\s*:?\s*(?:\*\*|__)?\s*(.*)$/i;
  let debut = -1;
  lignes.forEach((l, i) => { if (TITRE.test(l)) debut = i; });
  if (debut < 0) return [];
  const section = [TITRE.exec(lignes[debut])[1]];
  for (let i = debut + 1; i < lignes.length && !/^\s*(?:#{1,6}\s|```)/.test(lignes[i]); i++) section.push(lignes[i]);
  const brutPoints = [];
  for (const l of section) {
    if (!l.trim()) continue;
    const puce = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(l);
    if (puce) brutPoints.push(puce[1].trim());
    else if (/^\s/.test(l) && brutPoints.length) brutPoints[brutPoints.length - 1] += ` ${l.trim()}`;
    else brutPoints.push(l.trim());
  }
  if (brutPoints.length === 1 && /^\W*(?:rien|aucun|aucune|néant)\W*$/i.test(brutPoints[0])) return [];
  return brutPoints.filter((p) => !/^\W*$/.test(p)).map((p) => point(p, (/`([^`\n]+)`/.exec(p) || [])[1] || ""));
}

/** Les questions à rejouer d'un fichier : une par ligne, sans puce ni numéro (« - », « 1. », « Q2 : »), les titres (« # ») et les lignes vides ignorés. Pur. */
export function lireQuestions(texte) {
  return String(texte ?? "").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !/^#/.test(l))
    .map((l) => l.replace(/^(?:[-*•]\s+|\d+\s*[.)]\s+|Q\d+\s*[.:)-]?\s*)/i, "").trim()).filter(Boolean);
}

/** Le livrable est-il une étude ? `--type etude`, sinon le dossier `03-etudes` ou le nom « - Etude - » du livrable. Rend { etude, motif }. Pur. */
export function reconnaitreEtude({ types = [], livrable = "" } = {}) {
  if (types.includes("etude")) return { etude: true, motif: "--type etude" };
  const p = String(livrable).replace(/\\/g, "/");
  if (/(^|\/)03-etudes\//i.test(p)) return { etude: true, motif: "le livrable est dans un dossier 03-etudes" };
  if (/\s-\s[EÉ]tude\s-\s/i.test(basename(p))) return { etude: true, motif: "le nom du livrable porte « - Etude - »" };
  return { etude: false, motif: types.length ? `--type ${types.join(",")}` : "aucun signe d'étude (ni --type etude, ni dossier 03-etudes, ni « - Etude - » dans le nom)" };
}

// ---------- la passe allégée : le livrable voyage dans la consigne (D-352 (a) du 29/12/2026, sujet TF-3492) ----------

/**
 * D-352 (a) du 29/12/2026 (sujet TF-3492) — LE LIVRABLE VOYAGE DANS LA CONSIGNE, LE RELECTEUR N'OUVRE PLUS DE FICHIER POUR LE LIRE.
 * Le fait : du 24 au 28/12/2026, 20 passes de relecteur ont coûté 138 416 jetons en médiane, pour un seuil de 60 000 (`references/ISTO-OUTILLAGE.md`). Le coût suit le
 * nombre de fichiers ouverts : chaque appel d'outil rejoue une requête qui relit tout le contexte. Les 3 passes les moins chères, de 58 510 à 61 358 jetons, n'avaient
 * ouvert que le livrable ; la plus chère avait fait 13 appels. Essai du 28/12/2026, le livrable recopié dans la consigne : 30 991 puis 35 682 jetons, sans appel d'outil
 * (note `output/03-etudes/Digit-AI - Note - Relevé des tours réels d ISTO 3.2 au pilot - 20261228r.md`, section « Le coût de chaque passe »).
 * LA RÈGLE. `--preparer lecteur` recopie le livrable à la fin de la consigne, entre 2 marques, et garde ce texte dans `premier-envoi.json` du dossier de sortie.
 * `--preparer fil`, joué avec le même `--sortie` après un premier envoi « courant » du même livrable, ne le recopie pas s'il n'a pas changé ; corrigé entre-temps, il
 * en donne les seules lignes changées (diff unifié), ou le texte entier quand le diff pèse plus de la moitié du texte. Sans premier envoi dans le dossier, ou après un
 * premier envoi « à enjeu » (le relecteur du fil est alors un autre agent), le texte entier part.
 * CE QUE LA RÈGLE RETIRE (ISTO, section 5) : pour un livrable texte, la consigne « Lis-le en entier » et la lecture du fichier par le relecteur.
 * REPLI, dit dans la sortie : un livrable qui n'est pas un texte (octet nul, UTF-8 invalide), vide, ou de plus de `BORNES.livrableInclus` caractères reste confié par
 * son chemin, comme avant.
 * NON JUGÉ : que la session remette bien la consigne à l'agent (`remiseDeLaConsigne`) ; que le relecteur n'ouvre aucun autre fichier (la consigne le demande, sa fiche
 * d'exécution le montre) ; la qualité d'une relecture faite sur un diff.
 */
export const PREMIER_ENVOI = "premier-envoi.json";

/** D-355 (a) du 29/12/2026 : la phrase que les sorties de `--preparer lecteur` et `--preparer fil` ajoutent pour dire la suite d'un point non vérifié. */
const SUITE_NON_VERIFIE = "Un point non vérifié se rejoue par un agent `verificateur` (--preparer verification --reponse <réponse>), jamais par le relecteur. ";

/**
 * LA REMISE DE LA CONSIGNE (D-352 (a) du 29/12/2026) — EN LIGNE SI ELLE EST COURTE, PAR SON FICHIER SINON.
 * Le fait : une consigne qui porte son livrable pèse lourd, 60 071 caractères pour un lot de code et 36 150 pour une restitution, à 1,7 caractère par jeton environ.
 * Passée en ligne, la session la recopie en entier dans son appel : ce sont des jetons de sortie de la session, plus chers que la lecture qu'ils évitent, et la fiche
 * du relecteur ne les compte pas. Première passe réelle remise par fichier, le 29/12/2026 à 09:31, sur ce lot de code : 73 942 jetons, 1 appel d'outil, 22 secondes.
 * La règle : jusqu'à `BORNES.consigneEnLigne` caractères, la consigne se passe telle quelle dans l'appel de l'agent. Au-delà, la sortie de l'outil ne la recopie pas :
 * elle donne un appel de 3 phrases qui nomme le fichier de la consigne, et le relecteur le lit en un seul appel de lecture.
 * Au second envoi, une consigne remise par son fichier part entière à un relecteur NEUF (`preparerFil`) : au relecteur du premier envoi, elle ferait relire 2 fois
 * son contexte (136 882 jetons mesurés le 29/12/2026).
 * NON JUGÉ : que le relecteur lise le fichier en un seul appel quand le hook de lancement ne recopie pas la consigne (au-delà de 25 000 jetons environ, il la lit en plusieurs).
 */
export function remiseDeLaConsigne(fichier, texte, { second = false } = {}) {
  if (String(texte).length <= BORNES.consigneEnLigne) return { mode: "en_ligne", appel: String(texte).replace(/\n+$/, "") };
  return { mode: "par_fichier", appel: `${second ? APPEL_SECOND : APPEL_PREMIER} est dans le fichier \`${fichier}\`. ${APPEL_FIN}` };
}

/**
 * L'APPEL COURT SE RELIT (D-352 (a) du 29/12/2026) — pour que le hook de lancement (`oracles/hook-flotte.mjs`) recopie la consigne à la place de l'appel.
 * Le fait : remise par son fichier, la consigne est lue par le relecteur en un appel d'outil, qui rejoue une requête sur tout son contexte. Les 2 premières passes
 * réelles, le 29/12/2026 : 73 942 jetons, dont le socle de l'agent (18 883) compté 2 fois ; puis 136 882 au second envoi, le contexte du premier relu 2 fois.
 * `lireAppelDeRemise` ne reconnaît que l'appel écrit par `remiseDeLaConsigne`, mot pour mot ; `consigneRemise` ne rend que la consigne d'un fichier de cet outil :
 * son nom (`consigne-lecteur.md` au premier envoi, `consigne-fil.md` au second), son titre en première ligne, 500 000 octets au plus.
 */
const APPEL_PREMIER = "Ta consigne complète, livrable compris,";
const APPEL_SECOND = "Second envoi du test du lecteur. Ta consigne complète";
const APPEL_FIN = "Lis ce fichier en entier, en un seul appel de lecture, puis suis-la à la lettre. N'ouvre aucun autre fichier que ceux qu'elle autorise.";
export const TITRE_DE_CONSIGNE = "# Test du lecteur (ISTO 3.2, section 4)";
export const OCTETS_DE_CONSIGNE_MAX = 500000;

/** L'appel court d'une remise par fichier, relu : { fichier, second } quand `texte` est mot pour mot cet appel, sinon null. Pur. */
export function lireAppelDeRemise(texte) {
  const t = String(texte ?? "").trim();
  for (const [debut, second] of [[APPEL_PREMIER, false], [APPEL_SECOND, true]]) {
    const tete = `${debut} est dans le fichier \``, queue = `\`. ${APPEL_FIN}`;
    if (!t.startsWith(tete) || !t.endsWith(queue)) continue;
    const fichier = t.slice(tete.length, t.length - queue.length);
    if (fichier && !/[`\r\n]/.test(fichier)) return { fichier, second };
  }
  return null;
}

/** La consigne que désigne un appel court, quand elle peut être recopiée à sa place : { fichier, second, consigne }, sinon null (l'appel part alors tel quel). */
export function consigneRemise(texte) {
  const a = lireAppelDeRemise(texte);
  if (!a) return null;
  const f = resolve(a.fichier);
  if (basename(f) !== (a.second ? "consigne-fil.md" : "consigne-lecteur.md")) return null;
  let contenu;
  try { const s = statSync(f); if (!s.isFile() || s.size > OCTETS_DE_CONSIGNE_MAX) return null; contenu = readFileSync(f, "utf8"); } catch { return null; }
  if (!contenu.startsWith(TITRE_DE_CONSIGNE)) return null;
  return { fichier: f, second: a.second, consigne: contenu.replace(/\n+$/, "") };
}

/** Les lignes de la sortie qui remettent la consigne : la consigne entière quand elle se passe en ligne, l'appel court quand elle se remet par son fichier. Pur. */
export function lignesDeRemise(remise, texte, { second = false } = {}) {
  const qui = second ? "AU RELECTEUR (second envoi ; description de l'appel : « Test du lecteur, le fil »)" : "AU LECTEUR (description de l'appel : « Test du lecteur »)";
  if (remise.mode === "en_ligne") return [`--- CONSIGNE À PASSER ${qui} ---`, remise.appel, "--- FIN DE LA CONSIGNE ---"];
  return [`--- APPEL À PASSER ${qui} : la consigne pèse ${String(texte).length} caractères, plus que ${BORNES.consigneEnLigne}, elle se remet par son fichier ---`, remise.appel, "--- FIN DE L'APPEL ---"];
}

/** Le texte d'un livrable, tel qu'il part dans la consigne : fins de ligne Unix, sans marque d'ordre d'octets ni blancs de fin. Rend { inclus: true, texte } ou { inclus: false, motif }. */
export function texteDuLivrable(chemin) {
  let brut;
  try { brut = readFileSync(chemin); } catch (e) { return { inclus: false, motif: `livrable illisible (${e?.code || "lecture"})` }; }
  if (brut.includes(0)) return { inclus: false, motif: "le livrable n'est pas un texte (octet nul)" };
  let texte;
  try { texte = new TextDecoder("utf-8", { fatal: true }).decode(brut); } catch { return { inclus: false, motif: "le livrable n'est pas un texte UTF-8" }; }
  texte = texte.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").replace(/\s+$/, "");
  if (!texte) return { inclus: false, motif: "le livrable est vide" };
  if (texte.length > BORNES.livrableInclus) return { inclus: false, motif: `le livrable compte ${texte.length} caractères, pour une borne de ${BORNES.livrableInclus}` };
  return { inclus: true, texte };
}

/** Les 2 marques qui encadrent un texte recopié : les premières que ce texte ne porte pas lui-même (un livrable peut citer cet outil). Pur. */
export function marquesDuLivrable(texte, quoi = "DU LIVRABLE") {
  for (let n = 1; ; n++) {
    const rang = n === 1 ? "" : ` (${n})`;
    const debut = `[[[ DÉBUT ${quoi}${rang} ]]]`, fin = `[[[ FIN ${quoi}${rang} ]]]`;
    if (!String(texte).includes(debut) && !String(texte).includes(fin)) return { debut, fin };
  }
}

/**
 * Les lignes changées entre le livrable du premier envoi et sa version corrigée, au format diff unifié à `contexte` ligne(s) autour de chaque changement.
 * Chaque bloc s'ouvre par « @@ ligne N du premier envoi, ligne M de la version corrigée @@ ». Rend "" pour 2 textes égaux, null quand le milieu à comparer
 * dépasse 4 millions de couples de lignes (le texte entier part alors). Pur, sans commande externe.
 */
export function diffDuLivrable(avant, apres, contexte = 1) {
  const A = String(avant).split("\n"), B = String(apres).split("\n");
  let p = 0; while (p < A.length && p < B.length && A[p] === B[p]) p++;
  let s = 0; while (s < A.length - p && s < B.length - p && A[A.length - 1 - s] === B[B.length - 1 - s]) s++;
  const a = A.slice(p, A.length - s), b = B.slice(p, B.length - s);
  if (a.length * b.length > 4_000_000) return null;
  // Plus longue sous-suite commune du milieu, par programmation dynamique ; le préfixe et le suffixe communs n'y entrent pas.
  const L = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ops = A.slice(0, p).map((l) => [" ", l]);
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { ops.push([" ", a[i]]); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) ops.push(["-", a[i++]]);
    else ops.push(["+", b[j++]]);
  }
  while (i < a.length) ops.push(["-", a[i++]]);
  while (j < b.length) ops.push(["+", b[j++]]);
  for (const l of A.slice(A.length - s)) ops.push([" ", l]);
  const garde = new Array(ops.length).fill(false);
  ops.forEach(([t], k) => { if (t !== " ") for (let d = -contexte; d <= contexte; d++) if (k + d >= 0 && k + d < ops.length) garde[k + d] = true; });
  const out = []; let la = 1, lb = 1, ouvert = false;
  ops.forEach(([t, l], k) => {
    if (garde[k]) { if (!ouvert) { out.push(`@@ ligne ${la} du premier envoi, ligne ${lb} de la version corrigée @@`); ouvert = true; } out.push(`${t}${l}`); }
    else ouvert = false;
    if (t !== "+") la++;
    if (t !== "-") lb++;
  });
  return out.join("\n");
}

/** Le premier envoi gardé dans un dossier de sortie, quand il sert le second : même livrable, premier envoi « courant », texte recopié. Sinon null. */
export function lirePremierEnvoi(dossier, livrable) {
  if (!dossier) return null;
  let p;
  try { p = JSON.parse(readFileSync(join(dossier, PREMIER_ENVOI), "utf8")); } catch { return null; }
  if (!p || p.inclus !== true || p.courant !== true || typeof p.texte !== "string") return null;
  if (resolve(String(p.livrable || "")).toLowerCase() !== resolve(livrable).toLowerCase()) return null;
  return p;
}

/**
 * Comment le livrable part au second envoi : { mode: "inchange" } · { mode: "diff", diff, lignes } · { mode: "entier", texte, raison }. `texte` est le livrable
 * d'aujourd'hui, déjà caviardé ; `premier` est le premier envoi gardé (`lirePremierEnvoi`), ou null. Pur.
 */
export function livrableAuSecondEnvoi(texte, premier) {
  if (!premier) return { mode: "entier", texte, raison: "aucun premier envoi courant de ce livrable dans le dossier de sortie" };
  if (premier.texte === texte) return { mode: "inchange" };
  const diff = diffDuLivrable(premier.texte, texte);
  if (diff === null || diff.length > texte.length / 2) return { mode: "entier", texte, raison: "corrigé depuis le premier envoi, et le diff pèse plus de la moitié du texte" };
  return { mode: "diff", diff, lignes: diff.split("\n").filter((l) => /^[+-]/.test(l)).length };
}

/**
 * La consigne du lecteur à l'aveugle, premier envoi. `demande` : les mots du demandeur ; `livrable` : le chemin du fichier ; `questions` : la liste à rejouer, ou null (le lecteur les relève).
 * `courant` (ISTO 3.2) : un livrable courant, code compris, ne reçoit que l'étape 1, et la consigne annonce le second envoi ; un livrable à enjeu reçoit les étapes 1 à 3.
 * `texteLivrable` (D-352 (a) du 29/12/2026) : le texte du livrable, recopié à la fin de la consigne entre 2 marques ; null, le livrable reste confié par son chemin. Pur.
 */
export function consigneLecteur({ demande, livrable, questions = null, etude = false, courant = false, texteLivrable = null }) {
  const cite = String(demande).trim().split(/\r?\n/).map((l) => `> ${l}`.trimEnd()).join("\n");
  const inclus = typeof texteLivrable === "string" && texteLivrable !== "";
  const marques = inclus ? marquesDuLivrable(texteLivrable) : null;
  // D-355 (a) du 29/12/2026 : les lectures sont fermées. Livrable recopié : aucun fichier, aucun outil. Livrable confié par son chemin (repli) : ce seul fichier, en un appel.
  // Dans les 2 cas, ce que le relecteur n'a pas pu vérifier va à la section « Non vérifié », que l'agent `verificateur` rejoue ensuite.
  const VERIFS = inclus
    ? "N'ouvre aucun fichier et n'appelle aucun outil : ce que tu ne peux pas vérifier sans ouvrir un fichier se range dans la section « Non vérifié » décrite plus bas."
    : "Ouvre ce seul fichier, en un seul appel de lecture, et aucun autre : ce que tu ne peux pas vérifier sans ouvrir un autre fichier se range dans la section « Non vérifié » décrite plus bas.";
  const piece2 = inclus
    ? `2. Le livrable, recopié en entier à la fin de cette consigne, entre les marques « ${marques.debut} » et « ${marques.fin} ». Il est complet : n'ouvre pas son fichier. ${VERIFS}`
    : `2. Le livrable : le fichier \`LIVRABLE\` cité plus bas. Lis-le en entier. ${VERIFS}`;
  const nonVerifie = `Termine ta réponse par une section titrée « Non vérifié ». Chaque ligne y nomme un fichier et ce qu'il faudrait y lire pour vérifier une affirmation du livrable, le fichier entre accents graves. Sans point : « Non vérifié : rien. ». Au plus 5 points, les plus utiles à l'usage du demandeur. Un agent \`verificateur\` les rejoue après toi : ne cherche pas à les lever. Cette section ne compte pas dans le plafond de mots.`;
  const finLivrable = inclus
    ? [`LIVRABLE (fichier \`${livrable}\`, recopié en entier) :`, "", marques.debut, texteLivrable, marques.fin, ""]
    : [`LIVRABLE : \`${livrable}\``, ""];
  const aRejouer = questions && questions.length
    ? questions.map((q, i) => `   - Q${i + 1}. ${q}`)
    : ["   - (aucune liste n'est fournie) Relève toi-même, dans les mots du demandeur, chaque question posée ou implicite (« dis-moi », « remonte », « compare », « faut-il »…), numérote-les Q1, Q2… et réponds à chacune."];
  const usage1 = "1. **Accomplir l'usage avec le livrable seul.** Dis, en 3 lignes au plus, ce que le demandeur voulait pouvoir faire du résultat (décider, choisir, appliquer), le geste ou la décision que tu ferais à sa place, et si le livrable t'a suffi pour le faire.";
  if (courant) return [
    "# Test du lecteur (ISTO 3.2, section 4) — premier envoi, étape 1 (livrable courant)",
    "",
    "Tu es un relecteur qui n'a pas écrit le livrable. Tu reçois deux choses et rien d'autre :",
    "",
    "1. Les mots du demandeur, cités mot pour mot :",
    "",
    cite,
    "",
    piece2,
    "",
    "Fais une seule chose, l'étape 1 du test :",
    "",
    usage1,
    ...(etude ? [
      "",
      "Le livrable est une étude : vérifie aussi trois choses, chacune avec la section qui la porte, ou « absente » :",
      "",
      "   - E1. La réponse et sa recommandation sont en tête du livrable.",
      "   - E2. Ce qu'on peut faire avec le résultat : les usages possibles, chacun avec les données qu'il demande.",
      "   - E3. Les bornes retenues (nombre, profondeur, périmètre, cadence), chacune avec son alternative écartée.",
    ] : []),
    "",
    "Un second envoi suivra, avec la capture et le fil enregistrés : tu y suivras le fil dans les 2 sens. D'ici là, ne cherche ni capture, ni fil, ni aucune autre pièce.",
    "",
    nonVerifie,
    "",
    `Seuls les contraintes et les interdits explicites de la demande se jugent à la lettre : un ajout utile n'est pas un défaut, une restriction que la demande n'autorisait pas en reste un. Réponds en français, au plus ${etude ? 450 : 300} mots, la section « Non vérifié » non comprise. N'écris aucun fichier.`,
    "",
    ...finLivrable,
  ].join("\n");
  return [
    "# Test du lecteur (ISTO 3.2, section 4) — consigne",
    "",
    "Tu es un relecteur qui n'a pas écrit le livrable. Tu reçois deux choses et rien d'autre :",
    "",
    "1. Les mots du demandeur, cités mot pour mot :",
    "",
    cite,
    "",
    piece2,
    "",
    "Fais trois choses, dans cet ordre :",
    "",
    "1. **Accomplir l'usage avec le livrable seul.** Dis, en 3 lignes au plus, ce que le demandeur voulait pouvoir faire du résultat (décider, choisir, appliquer), le geste ou la décision que tu ferais à sa place, et si le livrable t'a suffi pour le faire.",
    "2. **Répondre à chaque question à rejouer depuis le livrable**, chacune en 1 à 3 lignes, avec la section du livrable qui répond, ou « sans réponse dans le livrable » :",
    ...aRejouer,
    "3. **Dire ce qui te manque pour agir, et ce qui dessert le message.** Deux listes courtes, chaque ligne avec la section concernée : (a) ce qui te manque pour agir, ou « rien » ; (b) ce qui dessert le message, ou « rien ». Pour (b), dis d'abord en une ligne ce que le livrable promeut ou défend, puis cite chaque passage qui le dessert : un passage qui contredit ce que le livrable promeut, ou qui prend une place trop forte par sa position (ouverture, titre, première image), sa taille ou sa couleur. Juge l'effet de ce passage sur le message, même si tu l'as compris sans peine.",
    ...(etude ? [
      "",
      "Le livrable est une étude : vérifie aussi trois choses, chacune avec la section qui la porte, ou « absente » :",
      "",
      "   - E1. La réponse et sa recommandation sont en tête du livrable.",
      "   - E2. Ce qu'on peut faire avec le résultat : les usages possibles, chacun avec les données qu'il demande.",
      "   - E3. Les bornes retenues (nombre, profondeur, périmètre, cadence), chacune avec son alternative écartée.",
    ] : []),
    "",
    nonVerifie,
    "",
    `Seuls les contraintes et les interdits explicites de la demande se jugent à la lettre : un ajout utile n'est pas un défaut, une restriction que la demande n'autorisait pas en reste un. Réponds en français, au plus ${etude ? 750 : 600} mots, la section « Non vérifié » non comprise. N'écris aucun fichier.`,
    "",
    ...finLivrable,
  ].join("\n");
}

/** La demande d'un test du lecteur : un fichier existant (lu, borné) ou le texte donné. Un chemin en .md ou .txt qui n'existe pas est refusé, jamais pris pour le texte. Rend { ok, texte, source } ou { ok: false, raison }. */
export function lireDemande(valeur, cwd = process.cwd()) {
  const v = String(valeur ?? "");
  if (!v.trim()) return { ok: false, raison: "--demande est vide : les mots du demandeur sont la seule pièce que le lecteur reçoit avec le livrable" };
  const p = resolve(cwd, v.trim());
  if (!/[\r\n]/.test(v) && v.length < 1024 && existsSync(p) && statSync(p).isFile()) {
    const interdit = contenuInterdit(p);
    if (interdit) return { ok: false, raison: `--demande ${v.trim()} : ${interdit.replace(/^\[|\]$/g, "")} — rien n'est écrit` };
    let brut; try { brut = readFileSync(p, "utf8"); } catch (e) { return { ok: false, raison: `demande illisible : ${e.message}` }; }
    if (!brut.trim()) return { ok: false, raison: `la demande ${p} est vide` };
    return { ok: true, texte: coupe(brut.trim(), BORNES.demande, "demande"), source: p };
  }
  if (!/[\r\n]/.test(v) && /\.(?:md|txt)$/i.test(v.trim())) return { ok: false, raison: `--demande ${v.trim()} : ce fichier n'existe pas (${p}) ; un texte se donne tel quel, un fichier par son chemin` };
  return { ok: true, texte: coupe(v.trim(), BORNES.demande, "demande"), source: "texte donné en argument" };
}

/** Prépare le test du lecteur : écrit `consigne-lecteur.md` et imprime la consigne. N'ouvre aucune transcription. */
function preparerLecteur(a, { cwd }) {
  const usage = (m) => ({ code: 2, sortie: `relecture-intention : ${m}` });
  if (a.fichiers.length) return usage("--preparer lecteur reçoit --livrable <fichier>, pas --fichier");
  if (a.transcript) return usage("--preparer lecteur ne lit aucune transcription : le lecteur ne reçoit que les mots du demandeur et le livrable");
  if (a.demande === null) return usage("--preparer lecteur exige --demande <fichier ou texte> : les mots du demandeur, tels qu'il les a dits");
  if (a.livrable === null) return usage("--preparer lecteur exige --livrable <fichier> : ce que le lecteur doit pouvoir utiliser seul");
  let types = [];
  if (a.type !== null) {
    types = a.type.split(",").map((t) => t.trim()).filter(Boolean);
    const inconnus = types.filter((t) => !TYPES.includes(t));
    if (!types.length || inconnus.length) return usage(`--type attend ${TYPES.join(", ")}${inconnus.length ? ` (reçu « ${inconnus.join(", ")} »)` : ""}, plusieurs séparés par une virgule`);
  }
  const d = lireDemande(a.demande, cwd);
  if (!d.ok) return usage(d.raison);
  const livrable = resolve(cwd, a.livrable);
  if (!existsSync(livrable) || !statSync(livrable).isFile()) return usage(`livrable absent du disque : ${livrable}`);
  const interdit = contenuInterdit(livrable);
  if (interdit) return usage(`--livrable ${a.livrable} : ${interdit.replace(/^\[|\]$/g, "")} — il n'est pas confié à un lecteur ; rien n'est écrit`);
  const courant = a.courant === true;
  if (courant && a.questions !== null) return usage("--questions ne vaut pas pour un livrable courant (--courant) : les questions à rejouer sont l'étape 2, d'un livrable à enjeu ; au second envoi, la descente suit chaque question de la capture jusqu'à sa ligne (étape 4)");
  let questions = null, sourceQuestions = courant ? "aucune (livrable courant : l'étape 2 n'est pas jouée)" : "relevées par le lecteur dans la demande (aucun --questions)";
  if (a.questions !== null) {
    const fq = resolve(cwd, a.questions);
    if (!existsSync(fq) || !statSync(fq).isFile()) return usage(`--questions : fichier absent du disque (${fq})`);
    const interditQ = contenuInterdit(fq);
    if (interditQ) return usage(`--questions ${a.questions} : ${interditQ.replace(/^\[|\]$/g, "")} — rien n'est écrit`);
    try { questions = lireQuestions(readFileSync(fq, "utf8")); } catch (e) { return usage(`questions illisibles : ${e.message}`); }
    if (!questions.length) return usage(`--questions : aucune question lisible dans ${fq} (une question par ligne)`);
    if (questions.length > QUESTIONS_MAX) return usage(`--questions : ${questions.length} questions, au plus ${QUESTIONS_MAX} (un lecteur ne répond pas à plus, les autres se posent à un second test)`);
    sourceQuestions = `${questions.length} dans ${fq}`;
  }
  const etude = reconnaitreEtude({ types, livrable });
  // D-352 (a) du 29/12/2026 : le livrable part dans la consigne, caviardé comme elle ; son texte est gardé pour le second envoi, qui n'en recopiera que les corrections.
  const lu = texteDuLivrable(livrable);
  const texteLivrable = lu.inclus ? caviarder(lu.texte).texte : null;
  const cav = caviarder(consigneLecteur({ demande: d.texte, livrable, questions, etude: etude.etude, courant, texteLivrable }));
  const dossier = a.sortie ? resolve(cwd, a.sortie) : mkdtempSync(join(tmpdir(), "relecture-intention-"));
  mkdirSync(dossier, { recursive: true });
  const fConsigne = join(dossier, "consigne-lecteur.md");
  writeFileSync(fConsigne, cav.texte, "utf8");
  writeFileSync(join(dossier, PREMIER_ENVOI), JSON.stringify({ livrable, courant, inclus: lu.inclus, texte: texteLivrable }), "utf8");
  const remise = remiseDeLaConsigne(fConsigne, cav.texte);
  const sortie = [
    `relecture-intention ${VERSION} — point « lecteur » (ISTO 3.2, section 4, premier des 2 envois) : ${courant ? "livrable courant, code compris : étape 1 seule" : "livrable à enjeu : étapes 1 à 3"} ; demande de ${d.texte.length} caractères (${d.source}), livrable ${livrable}, questions à rejouer : ${sourceQuestions}, livrable ${etude.etude ? `ÉTUDE (${etude.motif}) : 3 vérifications de plus` : `ordinaire (${etude.motif})`}`,
    lu.inclus
      ? `livrable recopié dans la consigne : ${texteLivrable.length} caractères, le relecteur n'ouvre pas son fichier (consigne de ${cav.texte.length} caractères)`
      : `livrable confié par son chemin, non recopié : ${lu.motif}`,
    `écrit : ${fConsigne}`,
    ...(cav.n ? [`${cav.n} motif(s) de secret caviardé(s) avant l'écriture (${Object.keys(cav.motifs).join(", ")}) : remplacé(s) par « [CAVIARDÉ … — TF-2160] »`] : []),
    "",
    ...lignesDeRemise(remise, cav.texte),
    (remise.mode === "par_fichier" ? "Cet appel se passe tel quel à l'agent `relecteur` : le hook de lancement du pilot (`oracles/hook-flotte.mjs`) y recopie la consigne ; sans ce hook, l'agent la lit dans son fichier, en un seul appel. "
      : lu.inclus ? "La consigne se passe telle quelle dans l'appel de l'agent, livrable compris : il n'a aucun fichier à ouvrir pour le lire. " : "")
    + (courant
      ? "Ensuite : livrable courant, code compris : un agent `relecteur` (lecture seule) reçoit cette consigne ; après sa réponse, le second envoi (`--preparer fil`, la capture et le fil enregistrés, avec le même `--sortie`) part au même agent `relecteur`. "
      : "Ensuite : sur un livrable à enjeu, le Trio tient ce rôle (skill `delegue-a-codex-et-gemini`), sauf quand le dossier porte des données qu'un tiers ne doit pas voir : un agent `relecteur` (lecture seule) le tient alors ; "
        + "puis les étapes 4 et 5 se jouent dans une passe à part d'un agent `relecteur`, au second envoi (`--preparer fil`, la capture et le fil enregistrés). ")
      + "Un échec est un défaut à corriger avant remise ; un nouveau test après correction reste possible, il n'est plus exigé. "
      + SUITE_NON_VERIFIE
      + `Puis : node scripts\\relecture-intention.mjs --consigner <réponse-du-lecteur.md> --point lecteur --type <${TYPES.join("|")}> --fichier "${a.livrable}" --resultat "<réussi | réussi après N correction(s) | échec>" [--rejeu].`,
  ].join("\n");
  return { code: 0, sortie, dossier, consigne: cav.texte, fichier: fConsigne, etude: etude.etude, etapes: courant ? "1" : "1-3", livrable_inclus: lu.inclus, remise: remise.mode, appel: remise.appel };
}

// ---------- le second envoi du test du lecteur : le fil dans les 2 sens (ISTO 3.2, section 4, étapes 4 et 5) ----------

/**
 * ISTO 3.2 (D-321 (a) du 23/12/2026, projet `output/03-etudes/Digit-AI - Proposition - ISTO 3.2 projet de referentiel - 20261223b.md`, section 4) — LE FIL SE SUIT DANS LES 2 SENS.
 * Le fait : au troisième passage du projet, le livrable courant se testait en une passe, sans aveugle possible (vu par Claude et Gemini) ; le test se joue donc en 2 envois au même relecteur, et la
 * capture et le fil ne partent qu'au second. Le relecteur relève lui-même les éléments livrés, descend des mots du demandeur aux éléments (étape 4), remonte de chaque élément à ce qui le fonde
 * (étape 5), dit à chaque lien en quoi l'élément réalise le choix et le choix l'effet, et rend 3 listes : les promesses non tenues, les orphelins, les liens qui ne tiennent pas (`--consigner --point fil`).
 * Avertissement seulement : une capture sans ligne de fil se prépare et la sortie le dit. NON JUGÉ : que la capture donnée soit celle de la demande et porte ses révisions (le fichier est celui que la
 * session donne) ; la justesse des 3 listes ; qu'un relecteur n'ait reçu ni la capture ni le fil par un autre canal avant ce second envoi.
 */
export const FORME_JSON_FIL = "{\"elements_livres\": [\"<élément livré>\"], \"promesses_non_tenues\": [{\"quoi\": \"<usage, critère de succès, question, ou ligne F… sans élément livré>\", \"pourquoi\": \"<une phrase>\"}], \"orphelins\": [{\"quoi\": \"<élément livré sans ligne>\", \"pourquoi\": \"<une phrase>\"}], \"liens_qui_ne_tiennent_pas\": [{\"quoi\": \"<le lien : ligne F… vers élément, ou élément vers sa pièce>\", \"pourquoi\": \"<une phrase>\"}], \"non_verifies\": [{\"quoi\": \"<affirmation que tu n'as pas pu vérifier, et ce qu'il faudrait y lire>\", \"ou\": \"<fichier à lire>\"}]}";

/**
 * La consigne du second envoi. `demande` : les mots du demandeur ; `livrable` : le chemin du fichier ; `capture` : le texte de la capture et du fil ; `fichierCapture` : son chemin.
 * `dans` (D-352 (a) du 29/12/2026, `livrableAuSecondEnvoi`) : comment le livrable part — « inchange » (déjà reçu au premier envoi), « diff » (ses seules lignes
 * corrigées), « entier » (recopié entre 2 marques) ; null, il reste confié par son chemin. Pur.
 */
export function consigneFil({ demande, livrable, capture, fichierCapture, dans = null }) {
  const cite = (t) => String(t).trim().split(/\r?\n/).map((l) => `> ${l}`.trimEnd()).join("\n");
  const mode = dans?.mode || "chemin";
  const SECOURS = `Si tu n'as pas reçu le premier envoi, ouvre le fichier \`${livrable}\`.`;
  const marques = mode === "entier" ? marquesDuLivrable(dans.texte) : mode === "diff" ? marquesDuLivrable(dans.diff, "DES CORRECTIONS") : null;
  const piece2 = {
    chemin: "2. Le livrable : le fichier `LIVRABLE` cité plus bas.",
    inchange: `2. Le livrable : celui du premier envoi, déjà dans cette conversation et inchangé depuis. ${SECOURS}`,
    diff: `2. Le livrable : celui du premier envoi, déjà dans cette conversation, corrigé depuis. Ses seules lignes changées sont recopiées à la fin de cette consigne, entre les marques « ${marques?.debut} » et « ${marques?.fin} », au format diff unifié : une ligne « - » est retirée, une ligne « + » la remplace ou s'ajoute. Suis le fil sur le livrable ainsi corrigé. ${SECOURS}`,
    entier: `2. Le livrable, recopié en entier à la fin de cette consigne, entre les marques « ${marques?.debut} » et « ${marques?.fin} ». S'il diffère de celui du premier envoi, il a été corrigé depuis : cette version le remplace. N'ouvre pas son fichier.`,
  }[mode];
  // D-355 (a) du 29/12/2026 : les lectures sont fermées, comme au premier envoi. Livrable confié par son chemin (repli) : ce seul fichier, en un appel ; sinon aucun fichier et aucun outil,
  // sauf le secours de la pièce 2 quand le livrable du premier envoi n'est pas reçu. Une exigence ou un essai que le fil nomme, et qu'aucune pièce ne porte, se range dans `non_verifies`.
  const lectures = (mode === "chemin"
    ? "Ne lis aucun autre fichier que le livrable, en un seul appel de lecture."
    : `N'ouvre aucun fichier et n'appelle aucun outil${mode === "inchange" || mode === "diff" ? ", hors le secours de la pièce 2" : ""}.`)
    + " Ce que tu ne peux pas vérifier sans ouvrir un fichier se range dans la liste `non_verifies` du bloc JSON : chaque entrée porte `quoi` (l'affirmation du livrable ou du fil à vérifier, et ce qu'il faudrait y lire) et `ou` (le fichier). Au plus 5 points, les plus utiles à l'usage du demandeur. Un agent `verificateur` les rejoue après toi. Cette liste ne compte pas dans le plafond de mots.";
  const exigences = "Pour un produit, la descente passe par les exigences et leurs essais quand cette consigne les recopie ; sinon, chaque exigence ou essai qu'une ligne du fil nomme se range dans `non_verifies`.";
  const finLivrable = {
    chemin: [`LIVRABLE : \`${livrable}\``, ""],
    inchange: [`LIVRABLE : \`${livrable}\` (inchangé depuis le premier envoi, non recopié)`, ""],
    diff: [`CORRECTIONS DU LIVRABLE depuis le premier envoi (fichier \`${livrable}\`) :`, "", marques?.debut, dans?.diff, marques?.fin, ""],
    entier: [`LIVRABLE (fichier \`${livrable}\`, recopié en entier) :`, "", marques?.debut, dans?.texte, marques?.fin, ""],
  }[mode];
  return [
    "# Test du lecteur (ISTO 3.2, section 4) — second envoi : le fil dans les 2 sens, étapes 4 et 5",
    "",
    "Au premier envoi, tu as essayé l'usage avec le livrable seul ; si tu ne l'as pas reçu, lis d'abord le livrable en entier. Tu reçois maintenant trois pièces, et rien d'autre :",
    "",
    "1. Les mots du demandeur, cités mot pour mot :",
    "",
    cite(demande),
    "",
    piece2,
    "",
    `3. La capture et le fil enregistrés, révisions comprises, cités mot pour mot (fichier \`${fichierCapture}\`) :`,
    "",
    cite(capture),
    "",
    "Relève d'abord toi-même les éléments livrés, au grain des opérations du fil : une section, un tableau, une décision, un écran, une fonction ; pour un code, les fichiers modifiés et leurs fonctions. Numérote-les L1, L2…",
    "",
    "Puis suis le fil dans les 2 sens :",
    "",
    "4. **À la descente**, va des mots du demandeur aux pièces de la capture ; de l'usage, du critère de succès et de chaque question à leur ligne du fil ; puis de chaque ligne à ses éléments livrés. " + exigences,
    "5. **À la remontée**, va de chaque élément livré à sa ligne, de la ligne à sa pièce, puis de la pièce à ce qui la fonde : les mots du demandeur, le message relayé, la mesure d'un proxy, ou l'hypothèse marquée « déduite ».",
    "",
    "À chaque lien, dis en une ligne en quoi l'élément réalise le choix, et le choix l'effet ; un lien qui ne tient pas se signale. Un usage, un critère de succès ou une question sans ligne, une ligne sans élément livré sont des promesses non tenues. Un élément livré sans ligne est un orphelin, même utile. La forme et les contraintes se vérifient sur l'ensemble remis : dis en une ligne si elles tiennent.",
    "",
    "Termine ta réponse par ce bloc JSON, dans un bloc de code json : la liste des éléments livrés, puis les 3 listes de constats et la liste `non_verifies` (une liste vide se rend []) :",
    "",
    FORME_JSON_FIL,
    "",
    `Seuls les contraintes et les interdits explicites de la demande se jugent à la lettre. ${lectures} Réponds en français, au plus 1 000 mots hors du bloc JSON. N'écris aucun fichier.`,
    "",
    ...finLivrable,
  ].join("\n");
}

/** Prépare le second envoi : écrit `consigne-fil.md` et imprime la consigne. N'ouvre aucune transcription et n'appelle pas la commande de capture. */
function preparerFil(a, { cwd }) {
  const usage = (m) => ({ code: 2, sortie: `relecture-intention : ${m}` });
  if (a.fichiers.length) return usage("--preparer fil reçoit --livrable <fichier>, pas --fichier");
  if (a.transcript) return usage("--preparer fil ne lit aucune transcription : le relecteur reçoit les mots du demandeur, le livrable, puis la capture et le fil");
  if (a.questions !== null) return usage("--preparer fil ne reçoit pas --questions : les questions à rejouer sont celles de la capture, que la descente suit jusqu'à leur ligne (étape 4)");
  if (a.demande === null) return usage("--preparer fil exige --demande <fichier ou texte> : les mots du demandeur, les mêmes qu'au premier envoi");
  if (a.livrable === null) return usage("--preparer fil exige --livrable <fichier> : le livrable du premier envoi");
  if (a.capture === null) return usage("--preparer fil exige --capture <fichier> : la capture et le fil enregistrés, révisions comprises (le texte que rend `node scripts\\capture.mjs --lire <identifiant>`, recopié dans un fichier)");
  const d = lireDemande(a.demande, cwd);
  if (!d.ok) return usage(d.raison);
  const livrable = resolve(cwd, a.livrable);
  if (!existsSync(livrable) || !statSync(livrable).isFile()) return usage(`livrable absent du disque : ${livrable}`);
  const interdit = contenuInterdit(livrable);
  if (interdit) return usage(`--livrable ${a.livrable} : ${interdit.replace(/^\[|\]$/g, "")} — il n'est pas confié à un lecteur ; rien n'est écrit`);
  const fc = resolve(cwd, a.capture);
  if (!existsSync(fc) || !statSync(fc).isFile()) return usage(`--capture : fichier absent du disque (${fc})`);
  const interditC = contenuInterdit(fc);
  if (interditC) return usage(`--capture ${a.capture} : ${interditC.replace(/^\[|\]$/g, "")} — rien n'est écrit`);
  let capture; try { capture = readFileSync(fc, "utf8"); } catch (e) { return usage(`capture illisible : ${e.message}`); }
  if (!capture.trim()) return usage(`la capture ${fc} est vide : le second envoi porte la capture et le fil enregistrés, rien n'est écrit`);
  const avis = /\bF[1-9]\d*\b/.test(capture) ? [] : ["AVERTISSEMENT : la capture donnée ne porte aucune ligne de fil (F1, F2…) : le relecteur ne suivra que les pièces de la capture, et chaque élément livré lui paraîtra orphelin ; enregistrer le fil avant ce second envoi (`scripts\\capture.mjs`)"];
  // D-352 (a) du 29/12/2026 : le livrable part dans la consigne. Après un premier envoi « courant » gardé dans le même dossier de sortie, le même relecteur l'a déjà :
  // il n'en reçoit que les corrections, ou rien s'il n'a pas changé.
  const dossierDonne = a.sortie ? resolve(cwd, a.sortie) : null;
  const lu = texteDuLivrable(livrable);
  const texteLivrable = lu.inclus ? caviarder(lu.texte).texte : null;
  let dans = lu.inclus ? livrableAuSecondEnvoi(texteLivrable, lirePremierEnvoi(dossierDonne, livrable)) : null;
  const composer = () => caviarder(consigneFil({ demande: d.texte, livrable, capture: coupe(capture.trim(), BORNES.demande, "capture et fil"), fichierCapture: fc, dans }));
  let cav = composer();
  // Un second envoi trop long pour être passé en ligne ne retourne pas au relecteur du premier : remis par son fichier au même agent, il lui ferait relire 2 fois le
  // contexte du premier envoi (136 882 jetons mesurés le 29/12/2026, pour 73 942 au premier envoi du même lot). Il part donc ENTIER, livrable compris, à un relecteur
  // NEUF lancé par l'outil Agent, dont le hook de lancement recopie la consigne : c'est la « passe à part » que la section 4 d'ISTO prescrit déjà au livrable à enjeu.
  const versUnNeuf = Boolean(dans && dans.mode !== "entier" && cav.texte.length > BORNES.consigneEnLigne);
  if (versUnNeuf) { dans = { mode: "entier", texte: texteLivrable, raison: `le second envoi dépasserait ${BORNES.consigneEnLigne} caractères : il part entier à un relecteur neuf` }; cav = composer(); }
  const dossier = dossierDonne || mkdtempSync(join(tmpdir(), "relecture-intention-"));
  mkdirSync(dossier, { recursive: true });
  const fConsigne = join(dossier, "consigne-fil.md");
  writeFileSync(fConsigne, cav.texte, "utf8");
  const ditLivrable = !dans ? `livrable confié par son chemin, non recopié : ${lu.motif}`
    : dans.mode === "inchange" ? "livrable inchangé depuis le premier envoi de ce dossier : non recopié, le même relecteur l'a déjà"
      : dans.mode === "diff" ? `livrable corrigé depuis le premier envoi de ce dossier : ${dans.lignes} ligne(s) changée(s) recopiée(s) en diff (${dans.diff.length} caractères, pour ${texteLivrable.length} du texte entier)`
        : `livrable recopié en entier dans la consigne : ${dans.texte.length} caractères (${dans.raison})`;
  const remise = remiseDeLaConsigne(fConsigne, cav.texte, { second: true });
  const sortie = [
    `relecture-intention ${VERSION} — point « fil » (ISTO 3.2, section 4, second envoi, étapes 4 et 5) : demande de ${d.texte.length} caractères (${d.source}), livrable ${livrable}, capture et fil : ${fc} (${capture.trim().length} caractères)`,
    `${ditLivrable} (consigne de ${cav.texte.length} caractères)`,
    `écrit : ${fConsigne}`,
    ...avis,
    ...(cav.n ? [`${cav.n} motif(s) de secret caviardé(s) avant l'écriture (${Object.keys(cav.motifs).join(", ")}) : remplacé(s) par « [CAVIARDÉ … — TF-2160] »`] : []),
    "",
    ...lignesDeRemise(remise, cav.texte, { second: true }),
    (remise.mode === "par_fichier"
      ? "Cet appel se passe tel quel, par l'outil Agent, à un agent `relecteur` NEUF : le hook de lancement du pilot (`oracles/hook-flotte.mjs`) y recopie la consigne, livrable compris. Ne l'envoie pas au relecteur du premier envoi : il relirait 2 fois son contexte. "
      : "Ensuite : livrable courant, code compris : cette consigne part au même agent `relecteur` que le premier envoi ; livrable à enjeu : à un agent `relecteur` (lecture seule), dans une passe à part, après les étapes 1 à 3 du Trio. ")
      + "Une promesse non tenue ou un orphelin est un défaut à corriger avant remise ; un orphelin reçoit une ligne datée, marquée « ajout » et dite au demandeur, ou se retire, et il reste compté. "
      + SUITE_NON_VERIFIE
      + `Puis : node scripts\\relecture-intention.mjs --consigner <réponse-du-relecteur.md> --point fil --type <${TYPES.join("|")}> --fichier "${a.livrable}" [--test <RI-… de la passe 1>] [--rejeu].`,
  ].join("\n");
  return { code: 0, sortie, dossier, consigne: cav.texte, fichier: fConsigne, livrable_mode: dans ? dans.mode : "chemin", remise: remise.mode, appel: remise.appel, relecteur_neuf: remise.mode === "par_fichier" };
}

// ---------- le rejeu des points non vérifiés par un agent `verificateur` (D-355 (a) du 29/12/2026, sujet TF-3496) ----------

/**
 * La consigne d'un agent `verificateur` qui rejoue les points non vérifiés d'une réponse de relecteur. `points` : [{ quoi, ou }] (`lireNonVerifies`). Les points sont numérotés V1, V2… ;
 * pour chacun, le vérificateur ouvre le fichier nommé, cherche ce que le point demande et rend « confirmé », « infirmé » ou « introuvable », avec la ligne lue pour preuve. Il n'écrit aucun
 * fichier et ne corrige rien. Courte : elle se passe en ligne, sans la remise par fichier du test du lecteur. Pur.
 */
export function consigneVerificateur({ points, racine = null }) {
  // Le point en texte commence par son fichier entre accents graves : il n'est pas redit après « Fichier : », sauf quand le point en nomme un second à la suite
  // (« `a` et `b` : … ») : le retirer amputait le point de son début (rejeu du 29/12/2026, lot des noms).
  const sansFichier = (p) => {
    if (!p.ou || !p.quoi.startsWith(`\`${p.ou}\``)) return p.quoi;
    const reste = p.quoi.slice(p.ou.length + 2);
    return /^\s*[:—-]\s*\S/.test(reste) ? reste.replace(/^\s*[:—-]\s*/, "") : p.quoi;
  };
  const un = (p, i) => `V${i + 1}. ${p.ou ? `Fichier : \`${p.ou}\`. ` : "Fichier : celui que le point nomme. "}Point : ${sansFichier(p)}`;
  return [
    "# Rejeu des points non vérifiés du test du lecteur (ISTO 3.2, section 4)",
    "",
    "Tu es un vérificateur. Un relecteur a lu un livrable sans ouvrir aucun fichier. Chaque point ci-dessous nomme un fichier et ce qu'il aurait fallu y lire pour vérifier une affirmation du livrable. Tu les rejoues.",
    "",
    "Pour chaque point, dans l'ordre :",
    "",
    "1. cherche dans le fichier nommé le passage que le point demande : une recherche d'abord, puis la lecture des seules lignes utiles ; un fichier de moins de 200 lignes se lit en entier ;",
    "2. un point qui demande le résultat d'une recette ou d'une commande se rejoue par cette commande, sans rien modifier ;",
    "3. rends un verdict : « confirmé » (le fichier dit ce que le livrable affirme), « infirmé » (le fichier dit autre chose) ou « introuvable » (le fichier n'existe pas, ou ce que le point demande n'y est pas : dis alors ce qui manque) ;",
    "4. cite pour preuve la ligne lue, avec son numéro dans le fichier, ou la sortie de la commande.",
    "",
    "Réponds par une ligne par point : « V1 : confirmé | infirmé | introuvable — preuve : <la ligne lue> ». Tu ne juges ni le livrable ni le relecteur. N'écris aucun fichier et ne corrige rien.",
    ...(racine ? ["", `Les chemins relatifs se lisent depuis \`${racine}\`.`] : []),
    "",
    "POINTS À REJOUER :",
    "",
    ...points.map(un),
    "",
  ].join("\n");
}

/** Prépare le rejeu : écrit `consigne-verificateur.md` et imprime la consigne. Sans point à rejouer : aucune consigne, aucun fichier, une ligne, code 0. N'ouvre aucune transcription. */
function preparerVerification(a, { cwd }) {
  const usage = (m) => ({ code: 2, sortie: `relecture-intention : ${m}` });
  if (a.demande !== null || a.livrable !== null || a.questions !== null || a.fichiers.length || a.transcript) return usage("--preparer verification ne reçoit que --reponse <réponse du relecteur> et --sortie <dossier> : les points non vérifiés se lisent dans cette réponse seule");
  if (a.reponseRelecteur === null) return usage("--preparer verification exige --reponse <fichier> : la réponse du lecteur ou du relecteur dont la section « Non vérifié » (ou la liste `non_verifies` du bloc JSON) se rejoue");
  const f = resolve(cwd, a.reponseRelecteur);
  if (!existsSync(f) || !statSync(f).isFile()) return usage(`--reponse : fichier absent du disque (${f})`);
  const interdit = contenuInterdit(f);
  if (interdit) return usage(`--reponse ${a.reponseRelecteur} : ${interdit.replace(/^\[|\]$/g, "")} — rien n'est écrit`);
  let brut; try { brut = readFileSync(f, "utf8"); } catch (e) { return usage(`réponse illisible : ${e.message}`); }
  const points = lireNonVerifies(brut);
  if (!points.length) return { code: 0, sortie: `relecture-intention ${VERSION} — point « vérification » : aucun point non vérifié dans ${f} : rien à rejouer, aucune consigne écrite`, points: 0 };
  const cav = caviarder(consigneVerificateur({ points, racine: cwd }));
  const dossier = a.sortie ? resolve(cwd, a.sortie) : mkdtempSync(join(tmpdir(), "relecture-intention-"));
  mkdirSync(dossier, { recursive: true });
  const fConsigne = join(dossier, "consigne-verificateur.md");
  writeFileSync(fConsigne, cav.texte, "utf8");
  const sortie = [
    `relecture-intention ${VERSION} — point « vérification » (D-355 (a), rejeu des points non vérifiés) : ${points.length} point(s) non vérifié(s) lu(s) dans ${f}${points.length > 5 ? ` (le relecteur devait en rendre 5 au plus : ${points.length - 5} de trop)` : ""}`,
    `écrit : ${fConsigne}`,
    ...(cav.n ? [`${cav.n} motif(s) de secret caviardé(s) avant l'écriture (${Object.keys(cav.motifs).join(", ")}) : remplacé(s) par « [CAVIARDÉ … — TF-2160] »`] : []),
    "",
    "--- CONSIGNE À PASSER AU VÉRIFICATEUR (agent `verificateur`, lecture seule ; description de l'appel : « Rejeu des points non vérifiés ») ---",
    cav.texte.replace(/\n+$/, ""),
    "--- FIN DE LA CONSIGNE ---",
    "Ensuite : la consigne se passe telle quelle dans l'appel de l'agent `verificateur` : un point non vérifié ne se rejoue jamais par le relecteur, qui n'ouvre aucun fichier. Un point « infirmé » est une affirmation du livrable que le fichier contredit : un défaut à corriger avant remise ; un point « introuvable » reste non vérifié et se dit au demandeur, avec le fichier ou le passage qui manque. Un point « confirmé » se clôt.",
  ].join("\n");
  return { code: 0, sortie, dossier, consigne: cav.texte, fichier: fConsigne, points: points.length };
}


// ---------- exécution ----------

/** Les options retirées par D-308 (b) du 20/12/2026 (ISTO 3.0.0) : un appel ancien reçoit le motif, pas « option inconnue ». */
export const RETIRES = {
  "--actualiser": "le recalage des sources du référentiel des règles est retiré",
  "--racine": "elle ne servait qu'au recalage des sources, retiré",
  "--boucle": "la boucle de correction à 2 passes n'est plus exigée ; --releve lit encore ses lignes anciennes",
  "--passe": "la boucle de correction à 2 passes n'est plus exigée : une relecture après correction se consigne comme une relecture neuve",
  "--suite-de": "la boucle de correction à 2 passes n'est plus exigée : une relecture après correction se consigne comme une relecture neuve",
  "--sans-rubriques": "`--preparer consigne` est retiré : le hook `oracles/hook-flotte.mjs` juge les rubriques d'une consigne d'agent au lancement",
  "--repartition": "`--preparer consigne` est retiré : le hook `oracles/hook-flotte.mjs` juge les consignes d'agent au lancement",
};

export function executer(argv, env = process.env, maintenant = new Date(), contexte = {}) {
  const cwd = contexte.cwd || process.cwd();
  const projetDir = contexte.projet || env.CLAUDE_PROJECT_DIR || cwd;   // le projet dont on lit la transcription
  const maison = contexte.maison || homedir();
  const a = { mode: null, preparer: null, fichiers: [], transcript: null, sortie: null, registre: REGISTRE_DEFAUT, point: null, type: null, session: null, depuis: null, json: false, verdict: null, id: null, reponse: null, agent: null, lot: null, arbre: null, modele: null, dossierTemporaire: null, demande: null, livrable: null, questions: null, resultat: null, test: null, rejeu: false, courant: false, capture: null, reponseRelecteur: null };
  const usage = (m) => ({ code: 2, sortie: `relecture-intention : ${m}` });
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    const val = () => { const v = argv[++i]; if (v === undefined || v.startsWith("--")) throw new Error(`${x} attend une valeur`); return v; };
    try {
      if (x === "--preparer") { a.mode = "preparer"; a.preparer = val(); }
      else if (x === "--consigner") { a.mode = "consigner"; a.verdict = val(); }
      else if (x === "--confirmer") { a.mode = "confirmer"; a.id = val(); a.reponse = val(); }
      else if (x === "--releve") a.mode = "releve";
      else if (x === "--gabarit-consigne") a.mode = "gabarit";
      else if (x === "--lot") a.lot = val();
      else if (x === "--arbre") a.arbre = val();
      else if (x === "--modele") a.modele = val();
      else if (x === "--dossier-temporaire") a.dossierTemporaire = val();
      else if (x === "--fichier") a.fichiers.push(val());
      else if (x === "--demande") a.demande = val();
      else if (x === "--livrable") a.livrable = val();
      else if (x === "--questions") a.questions = val();
      else if (x === "--resultat") a.resultat = val();
      else if (x === "--test") a.test = val();
      else if (x === "--rejeu") a.rejeu = true;
      else if (x === "--courant") a.courant = true;
      else if (x === "--capture") a.capture = val();
      else if (x === "--reponse") a.reponseRelecteur = val();
      else if (x === "--transcript") a.transcript = val();
      else if (x === "--sortie") a.sortie = val();
      else if (x === "--registre") a.registre = val();
      else if (x === "--regles") return usage("option retirée le 24/12/2026 (ISTO 3.2) : --regles — elle joignait le référentiel des règles (references/RELECTURE-INTENTION-REGLES.json, retiré avec elle) aux 3 relectures à verdict, retirées le même jour ; le test du lecteur en 2 envois les remplace : --preparer lecteur, puis --preparer fil");
      else if (x === "--point") a.point = val();
      else if (x === "--type") a.type = val();
      else if (x === "--agent") a.agent = val();
      else if (x === "--session") a.session = val();
      else if (x === "--depuis") a.depuis = val();
      else if (x === "--json") a.json = true;
      else return usage(RETIRES[x] ? `option retirée par D-308 (b) du 20/12/2026 (ISTO 3.0.0) : ${x} — ${RETIRES[x]}` : `option inconnue : ${x}`);
    } catch (e) { return usage(e.message); }
  }
  if (!a.mode) return usage("aucun mode — --preparer, --consigner, --confirmer, --releve ou --gabarit-consigne");
  if (a.mode !== "gabarit" && (a.lot || a.arbre || a.modele || a.dossierTemporaire)) return usage("--lot, --arbre, --modele et --dossier-temporaire ne valent que pour --gabarit-consigne");
  if (a.mode !== "consigner" && (a.test !== null || a.rejeu)) return usage("--test et --rejeu ne valent que pour --consigner : --test au point fil, --rejeu aux points lecteur et fil");
  // ISTO 3.2 : la capture et le fil ne partent qu'au second envoi ; `--courant` ne règle que le premier.
  if (a.courant && !(a.mode === "preparer" && a.preparer === "lecteur")) return usage("--courant ne vaut qu'au premier envoi du test du lecteur (--preparer lecteur) : il y réduit la consigne à l'étape 1, pour un livrable courant, code compris");
  if (a.reponseRelecteur !== null && !(a.mode === "preparer" && a.preparer === "verification")) return usage("--reponse ne vaut que pour --preparer verification (D-355 (a)) : elle donne la réponse du relecteur dont les points non vérifiés se rejouent");
  if (a.capture !== null && !(a.mode === "preparer" && a.preparer === "fil")) return usage("--capture ne vaut qu'au second envoi du test du lecteur (--preparer fil) : la capture et le fil ne partent qu'au second envoi, après que le relecteur a essayé l'usage avec le livrable seul");

  if (a.mode === "gabarit") {
    let texte; try { texte = gabaritConsigne({ lot: a.lot, arbre: a.arbre ? resolve(cwd, a.arbre) : cwd, modele: a.modele, dossierTemporaire: a.dossierTemporaire, maintenant }); } catch (e) { return usage(e.message); }
    const cible = a.sortie ? resolve(cwd, a.sortie) : null;
    if (cible) { mkdirSync(dirname(cible), { recursive: true }); writeFileSync(cible, texte, "utf8"); }
    return { code: 0, gabarit: texte, sortie: [cible ? `gabarit de consigne écrit : ${cible}` : texte, "Ensuite : remplacer chaque marqueur « <à écrire … > » (la mission, et la raison de l'affectation si le modèle est Opus ou constructeur), recopier l'usage et la ligne du fil aux 2 marqueurs « [à recopier … ] » (vides, ils ne refusent rien : le hook avertit), puis passer le texte complet en `prompt` de l'appel : le hook de lancement `oracles/hook-flotte.mjs` refuse un agent `constructeur`, ou `model: opus`, dont la consigne n'a pas ses rubriques ou garde un marqueur (D-308 (b) : `--preparer consigne` est retiré)."].join("\n") };
  }

  if (a.mode === "releve") {
    let depuis = null, avis = "";
    if (a.depuis !== null) { if (/^\d{4}-\d{2}-\d{2}$/.test(a.depuis)) depuis = a.depuis; else avis = `--depuis attend AAAA-MM-JJ (« ${a.depuis} » ignoré : relevé non filtré)\n`; }
    const r = releverRegistre(lireRegistre(a.registre), depuis);
    if (a.json) return { code: 0, sortie: JSON.stringify(r, null, 1), releve: r };
    const sortie = [`${avis}relecture-intention ${VERSION} — relevé${depuis ? ` depuis ${depuis}` : ""} (${a.registre}) : ${r.total.relectures} relecture(s)`];
    if (!r.lignes.length) sortie.push("  aucune relecture consignée");
    else {
      sortie.push("  type          point        relectures  dérives  alertes  confirmées  infirmées  sans réponse  corrigées  chaînes  levées sans l'humain  écarts levés  écarts posés à l'humain");
      for (const x of [...r.lignes, { type: "TOTAL", point: "", ...r.total }])
        sortie.push(`  ${x.type.padEnd(13)} ${x.point.padEnd(12)} ${String(x.relectures).padStart(10)} ${String(x.derives).padStart(8)} ${String(x.alertes).padStart(8)} ${String(x.confirmees).padStart(11)} ${String(x.infirmees).padStart(10)} ${String(x.sans_reponse).padStart(13)} ${String(x.corrigees).padStart(10)} ${String(x.chaines).padStart(8)} ${String(x.levees).padStart(21)} ${String(x.ecarts_leves).padStart(13)} ${String(x.ecarts_poses).padStart(24)}`);
      sortie.push("  (dérive = verdict « derive » ; alerte = dérive majeure ou bloquante ; confirmée/infirmée = réponse de l'humain, --confirmer ; corrigée = alerte suivie d'une passe de correction, --suite-de ;");
      sortie.push("   chaîne = un travail relu, de sa première relecture à sa dernière ; levée sans l'humain = chaîne dont la dernière relecture n'est plus une alerte ; écarts levés = écarts de la première relecture des chaînes levées ;");
      sortie.push("   écarts posés à l'humain = écarts de choix humain ou de nature non précisée relevés par une alerte, et ceux qui résistaient aux 2 passes de la boucle de D-26 (a), retirée par D-308 (b) : ses lignes anciennes restent lues)");
      sortie.push(`  test du lecteur (point lecteur, D-308 (b)) : ${r.lecteur.tests} test(s) — ${r.lecteur.reussis} réussi(s), ${r.lecteur.reussis_apres_correction} réussi(s) après correction (${r.lecteur.corrections} correction(s) faite(s)), ${r.lecteur.echecs} échec(s)`);
      // ISTO 3.2 (24/12/2026) : les lignes d'avant des relectures à verdict restent au tableau ; cette ligne les dit retirées.
      const rv = r.relectures_a_verdict;
      if (rv.relectures || rv.point_consigne.relectures) sortie.push(`  relectures à verdict, retirées le 24/12/2026 (ISTO 3.2) : ${rv.relectures} ligne(s) d'avant aux points ${rv.points.join(", ")}, lues au tableau ; plus aucune ne s'écrit, le test du lecteur en 2 envois les remplace${rv.point_consigne.relectures ? ` ; le point consigne, retiré le 20/12/2026 (D-308 (b)) : ${rv.point_consigne.relectures} ligne(s)` : ""}`);
    }
    // ISTO 3.2 : le fil et les rejeux à écart connu, chacun sur sa ligne, même quand le tableau est vide.
    const f = r.fil, j = r.rejeux;
    sortie.push(`  fil du test du lecteur (point fil, ISTO 3.2) : ${f.passes} passe(s), ${f.liees} liée(s) à leur passe 1, ${f.sans_test} sans test lié — ${f.ruptures} rupture(s) : ${f.promesses_non_tenues} promesse(s) non tenue(s), ${f.orphelins} orphelin(s), ${f.liens_qui_ne_tiennent_pas} lien(s) qui ne tiennent pas ; ${f.passes_avec_rupture} passe(s) avec au moins une rupture`);
    // ISTO 3.2, intégration de la vague B : les passes réelles qui nomment leur relecteur ; le relevé mensuel rattache leur coût par cet identifiant.
    const rl = r.relecteurs;
    sortie.push(`  relecteur nommé (--agent) : ${rl.identifiees} passe(s) sur ${rl.passes} du test du lecteur, rejeux exclus ; le coût des ${rl.sans_identifiant} autre(s) se rattache par inférence au relevé mensuel (scripts/premier-coup-juste.mjs)`);
    sortie.push(`  rejeux à écart connu (--rejeu, comptés à part, hors des comptes ci-dessus) : ${j.lignes} ligne(s) — ${j.tests} test(s) du lecteur, ${j.passes_fil} passe(s) du fil — ${j.ruptures} rupture(s) : ${j.promesses_non_tenues} promesse(s) non tenue(s), ${j.orphelins} orphelin(s), ${j.liens_qui_ne_tiennent_pas} lien(s) qui ne tiennent pas`);
    return { code: 0, sortie: sortie.join("\n"), releve: r };
  }

  if (a.mode === "confirmer") {
    if (!["oui", "non"].includes(String(a.reponse).toLowerCase())) return usage("--confirmer <id> <oui|non>");
    const rel = lireRegistre(a.registre).find((l) => l.ev === "relecture" && l.id === a.id);
    if (!rel) return usage(`aucune relecture d'identifiant « ${a.id} » dans ${a.registre}`);
    if (!rel.alerte) return usage(`la relecture ${a.id} n'a pas posé d'alerte (verdict ${rel.verdict}, gravité ${rel.gravite}) : rien à confirmer`);
    const ligne = { ts: maintenant.toISOString(), ev: "confirmation", id: a.id, confirme: String(a.reponse).toLowerCase() === "oui" };
    appendFileSync(a.registre, JSON.stringify(ligne) + "\n");
    return { code: 0, sortie: `relecture-intention : alerte ${a.id} ${ligne.confirme ? "CONFIRMÉE" : "INFIRMÉE"} (une ligne ajoutée à ${a.registre})`, ligne };
  }

  if (a.mode === "consigner") {
    // ISTO 3.2 (24/12/2026) : seuls les 2 points du test du lecteur s'inscrivent. Un point de relecture à verdict reçoit son retrait APRÈS les options propres
    // aux points qui restent (--resultat, --test, --rejeu, --agent) : leur refus garde ainsi son motif, quel que soit le point donné.
    const retire = a.point === "consigne" ? "le point « consigne » est retiré par D-308 (b) du 20/12/2026 : ses lignes anciennes restent lues, plus aucune ne s'écrit"
      : RELECTURES_A_VERDICT.includes(a.point) ? `le point « ${a.point} » est ${RETRAIT_RELECTURES}` : null;
    if (!POINTS.includes(a.point) && !retire) return usage(`--point attend ${POINTS.join(", ")}`);
    if (!TYPES.includes(a.type)) return usage(`--type attend ${TYPES.join(", ")}`);
    // ISTO 3.2, intégration de la vague B (24/12/2026) : `--agent` nomme le RELECTEUR de la passe, aux 2 points du test du lecteur. Le relevé mensuel
    // (`scripts/premier-coup-juste.mjs`) rattache par lui le coût de la passe à la fiche de son agent ; sans lui, il l'infère de la session et de l'heure.
    // Facultatif ; une valeur vide ou qui n'a pas la forme d'un identifiant est refusée. Il n'inscrit rien sur la fiche de l'agent : la note du verdict de
    // remise (D-219 (e), TF-2563) est sortie avec le point « reception ».
    if (a.agent !== null && !ID_AGENT.test(a.agent)) return usage("--agent attend l'identifiant de l'agent relecteur de la passe, tel que l'outil de lancement le rend (6 à 64 lettres, chiffres, tirets ou soulignés) ; il s'écrit au champ agent_id de la ligne, et rien n'est inscrit sur la fiche de l'agent");
    // D-308 (b) du 20/12/2026 : au point « lecteur », le premier argument est la réponse du lecteur et `--resultat` en dit l'issue.
    const lecteur = a.point === "lecteur";
    // ISTO 3.2 : au point « fil », le premier argument est la réponse du relecteur à la passe 2 (étapes 4 et 5) ; ses 3 listes se lisent dans son bloc JSON.
    const fil = a.point === "fil";
    if (a.resultat !== null && !lecteur) return usage(`--resultat ne vaut qu'au point lecteur (l'issue d'un test du lecteur) ; ici le point est « ${a.point} »`);
    if (a.test !== null && !fil) return usage(`--test ne vaut qu'au point fil (la passe 2 du test du lecteur, liée à sa passe 1) ; ici le point est « ${a.point} »`);
    if (a.rejeu && !lecteur && !fil) return usage(`--rejeu ne vaut qu'aux points lecteur et fil (un rejeu à écart connu du test du lecteur, ses 2 passes) ; ici le point est « ${a.point} »`);
    if (retire) return usage(`--point attend ${POINTS.join(", ")} (${retire})`);
    let brut; try { brut = readFileSync(resolve(cwd, a.verdict), "utf8"); } catch (e) { return usage(`${lecteur ? "réponse du lecteur" : "réponse du relecteur"} illisible : ${e.message}`); }
    let res = null, lu = null;
    if (lecteur) {
      if (a.resultat === null) return usage("--consigner --point lecteur exige --resultat \"<réussi | réussi après N correction(s) | échec>\"");
      res = lireResultatLecteur(a.resultat);
      if (!res.ok) return usage(res.raison);
      if (!brut.trim()) return usage(`la réponse du lecteur (${a.verdict}) est vide : un résultat se consigne avec la réponse qui le fonde, rien n'est consigné`);
    } else {
      if (!brut.trim()) return usage(`la réponse du relecteur (${a.verdict}) est vide : les 3 comptes se lisent dans la réponse qui les fonde, rien n'est consigné`);
      lu = lireFil(brut);
      if (!lu.ok) return usage(`réponse du relecteur inexploitable (${lu.raison}) : rien n'est consigné`);
    }
    const registre = lireRegistre(a.registre);
    // Aux points « lecteur » et « fil », le livrable testé est nommé : la passe 2 se lie à sa passe 1 par lui.
    if (a.fichiers.length !== 1) return usage(`--consigner --point ${a.point} exige --fichier <livrable testé> (un seul)`);
    const fichier = resolve(cwd, a.fichiers[0]).replace(/\\/g, "/");
    if (!existsSync(fichier)) return usage(`--fichier : livrable absent du disque (${fichier})`);
    let session = a.session || env.CLAUDE_SESSION_ID || null;
    if (!session) { const t = transcriptionRecente(projetDir, env, maison); session = t ? basename(t, ".jsonl") : "inconnue"; }
    // ISTO 3.2 : la passe 2 se lie à sa passe 1, nommée par --test, sinon la plus récente du même livrable et de la même session ; le rejeu d'une passe 1 passe à sa passe 2.
    let test = null, rejeu = a.rejeu, avisFil = "";
    if (fil) {
      const passes1 = registre.filter((l) => l.ev === "relecture" && l.point === "lecteur");
      if (a.test !== null) {
        test = passes1.find((l) => l.id === a.test) || null;
        if (!test) return usage(`--test ${a.test} : aucune passe 1 du test du lecteur (point lecteur) de cet identifiant dans ${a.registre} ; consigner d'abord la passe 1 (--point lecteur), ou omettre --test : la passe se consigne alors sans test lié, et le relevé la compte`);
        avisFil = ` — liée à sa passe 1 ${test.id}`;
      } else if (session !== "inconnue") {
        test = passes1.filter((l) => l.session === session && String(l.fichier || "").toLowerCase() === fichier.toLowerCase()).sort((x, y) => String(x.ts).localeCompare(String(y.ts))).pop() || null;
        if (test) avisFil = ` — liée par défaut à sa passe 1 ${test.id} (même livrable, même session, la plus récente)`;
      }
      if (!test) avisFil = " — AVERTISSEMENT : passe du fil SANS TEST LIÉ (aucune passe 1 de ce livrable dans cette session) : le relecteur reçoit la capture et le fil après avoir essayé l'usage ; le relevé la compte à part";
      if (test?.rejeu === true && !rejeu) { rejeu = true; avisFil += " ; rejeu à écart connu hérité de sa passe 1"; }
      else if (test && rejeu && test.rejeu !== true) avisFil += ` ; AVERTISSEMENT : sa passe 1 ${test.id} n'est pas marquée rejeu, elle reste comptée comme un test réel`;
    }
    const jour = dateLocale(maintenant);
    const n = registre.filter((l) => l.ev === "relecture" && String(l.id).startsWith(`RI-${jour}-`)).length + 1;
    const id = `RI-${jour}-${String(n).padStart(2, "0")}`;
    // Le format existant est gardé (passe, suite_de, chaine) : les lignes de la boucle de D-26 (a) restent lisibles, et celles d'aujourd'hui ne portent plus de chaîne.
    // ISTO 3.2 : `rejeu` ne s'écrit que vrai ; une ligne qui ne le porte pas est réelle.
    const tete = { ts: maintenant.toISOString(), ev: "relecture", id, point: a.point, type: a.type };
    // `agent_id` ne s'écrit que donné : une ligne sans relecteur nommé garde la forme des lignes d'avant.
    const queue = { alerte: false, passe: 0, suite_de: null, chaine: id, projet: basename(resolve(projetDir)), session, fichier, ...(a.agent ? { agent_id: a.agent } : {}), ...(rejeu ? { rejeu: true } : {}) };
    // D-355 (a) du 29/12/2026 : le nombre de points « Non vérifié » de la réponse (0 sans point, ou pour une réponse d'avant), aux 2 points ; la sortie nomme alors le rejeu.
    const nonVerifies = lireNonVerifies(brut).length;
    let ligne = lecteur ? { ...tete, resultat: res.resultat, corrections: res.corrections, non_verifies: nonVerifies, ...queue }
      : { ...tete, test: test ? test.id : null, ...lu.comptes, elements_livres: lu.elements, detail_fil: lu.detail, non_verifies: nonVerifies, ...queue };
    try { ligne = pseudonymiserLigne(ligne); } catch (e) { return usage(`pseudonymisation impossible (tables de pseudonymes ou anonymiseur du canal) : ${e.message} — rien n'est consigné (TF-2146 : le journal est publié)`); }
    mkdirSync(dirname(resolve(a.registre)), { recursive: true });
    appendFileSync(a.registre, JSON.stringify(ligne) + "\n");
    const avisRejeu = (rejeu ? " — rejeu à écart connu : compté à part, hors des comptes réels" : "") + (a.agent ? ` — relecteur ${a.agent}` : "")
      + (nonVerifies ? ` — ${nonVerifies} point(s) non vérifié(s), à rejouer par un agent \`verificateur\` : node scripts\\relecture-intention.mjs --preparer verification --reponse "${a.verdict}"` : "");
    if (lecteur) return { code: 0, sortie: `relecture-intention : ${id} consignée (lecteur, ${a.type}) — ${res.libelle}${res.resultat === "echec" ? " — un échec est un défaut à corriger avant remise ; un nouveau test après correction reste possible, il n'est plus exigé" : ""}${avisRejeu}`, ligne };
    if (fil) {
      const c = lu.comptes, defaut = c.promesses_non_tenues + c.orphelins > 0;
      return { code: 0, sortie: `relecture-intention : ${id} consignée (fil, ${a.type}) — ${c.promesses_non_tenues} promesse(s) non tenue(s), ${c.orphelins} orphelin(s), ${c.liens_qui_ne_tiennent_pas} lien(s) qui ne tiennent pas${lu.elements === null ? "" : `, sur ${lu.elements} élément(s) livré(s)`}${avisFil}${avisRejeu}`
        + (defaut ? " — une promesse non tenue ou un orphelin est un défaut à corriger avant remise ; un orphelin reçoit une ligne datée, marquée « ajout » et dite au demandeur, ou se retire, et il reste compté" : ""), ligne };
    }
  }

  // --preparer
  if (a.preparer === "consigne") return usage("--preparer consigne est retiré (D-308 (b) du 20/12/2026, ISTO 3.0.0) : la consigne d'un agent est jugée au lancement par le hook `oracles/hook-flotte.mjs` (rubriques du contrat d'agent) ; `--gabarit-consigne` écrit son squelette ; le test du lecteur se prépare par `--preparer lecteur`");
  if (RELECTURES_A_VERDICT.includes(a.preparer)) return usage(`--preparer ${a.preparer} est ${RETRAIT_RELECTURES} ; rien n'est préparé`);
  if (a.preparer === "verification") return preparerVerification(a, { cwd });
  if (!POINTS.includes(a.preparer)) return usage(`--preparer attend ${POINTS.join(", ")} ou verification`);
  if (a.preparer === "lecteur") return preparerLecteur(a, { cwd });
  if (a.preparer === "fil") return preparerFil(a, { cwd });
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  const r = executer(process.argv.slice(2));
  (r.code === 2 ? console.error : console.log)(r.sortie);
  process.exit(r.code);
}
