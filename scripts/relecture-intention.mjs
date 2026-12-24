#!/usr/bin/env node
/**
 * relecture-intention.mjs — LE TEST DU LECTEUR D'ISTO 3.0 (décision humaine D-308 (b) du 20/12/2026, `references/INTENTION.md` section 4), et les
 * relectures d'intention qui restent en service (fin de tour, réception d'un livrable d'agent, cohérence d'une campagne). Référentiel :
 * `references/RELECTURE-INTENTION.md` 2.0.0. Né de la décision humaine D-23 (a) du 18/10/2026 (étude `output/03-etudes/20261018-etude-opportunite-relecteur-d-intention-v2.md`),
 * la boucle de correction et les trois premiers ajouts au relecteur de D-26 (a) du 18/10/2026.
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
 *   --preparer fil --demande <fichier ou texte> --livrable <fichier> --capture <fichier> [--sortie <dossier>]
 *        (ISTO 3.2) rend le SECOND envoi, les étapes 4 et 5, à envoyer au même agent `relecteur` (livrable courant) ou à un agent `relecteur` à part (livrable à enjeu) : la capture et le fil
 *        enregistrés, révisions comprises, cités mot pour mot depuis le fichier que la session donne (le texte que rend `node scripts\capture.mjs --lire <identifiant>` ; la commande de capture
 *        n'est pas appelée) ; le relecteur relève lui-même les éléments livrés, descend des mots du demandeur aux éléments, remonte de chaque élément à ce qui le fonde, dit à chaque lien en quoi
 *        l'élément réalise le choix et le choix l'effet, et rend 3 listes en bloc JSON. Écrite dans `consigne-fil.md` ; une capture sans ligne de fil (F1, F2…) est préparée avec un avertissement ;
 *   --preparer fin-de-tour [--transcript <jsonl>] [--type <type>[,<type>…]]
 *        lit la transcription (par défaut celle de la session qui joue la commande, CLAUDE_CODE_SESSION_ID, sinon la plus
 *        récente du projet courant sous ~\.claude*\projects\ ; une transcription dont le répertoire de travail n'est pas le
 *        dépôt relu est REFUSÉE, exit 2 — TF-1941), extrait mot pour mot
 *        les messages humains (ni résultats d'outils, ni retours de hooks, ni messages système), relève les fichiers écrits
 *        ou modifiés par Write, Edit ou NotebookEdit depuis le dernier message humain, ET les fichiers du dépôt modifiés
 *        depuis ce message (git : contenu ou diff, bornés, la borne dite) ET les commits faits depuis ce message ET, pour
 *        chaque worktree du dépôt que les commandes du tour visent, ses fichiers modifiés et ses commits (depuis le message,
 *        et `origin/main..HEAD`) ET les écritures faites par commande, lues dans le texte des commandes (TF-1941) ET les
 *        écritures que les transcriptions des
 *        sous-agents de la session ont faites depuis ce message ; écrit demande.txt et livrables.md dans un dossier
 *        temporaire et imprime la consigne complète à passer à l'agent `verificateur` ;
 *   --preparer reception --fichier <livrable> [--type <type>]
 *        (D-47 (a) du 19/10/2026) relit UN livrable d'agent dès sa réception, en entier : le livrable `.md` passe d'abord
 *        `oracles/oracle-ecriture.mjs` (A-2) — FAIL : rien n'est préparé, exit 1, la forme se corrige avant de dépenser une relecture ;
 *   --preparer coherence --fichier <a> --fichier <b> [… ] [--type <type>]
 *        (A-3 du 19/10/2026) relit les livrables d'une campagne CÔTE À CÔTE, leur chapeau et leurs sections de verdict ou de
 *        conclusion : doublons, contradictions et parties de la demande que l'ensemble laisse sans réponse ;
 *        `--type` ajoute à la demande, SOUS UN TITRE QUI LES DISTINGUE d'elle, les règles de la Factory que tout livrable de ce
 *        type doit tenir (`references/RELECTURE-INTENTION-REGLES.json`, ou `--regles <fichier>`) ; depuis ISTO 3.2, les 3 relectures à verdict partent avec ce
 *        référentiel même sans `--type` : les règles de « tous » y vont alors seules, et un référentiel illisible avertit sans refuser ;
 *   --consigner <verdict.json> --point <fin-de-tour|reception|coherence> --type <type> [--fichier <livrable>] [--agent <identifiant>]
 *   --consigner <réponse-du-lecteur> --point lecteur --type <type> --fichier <livrable testé> --resultat "<réussi | réussi après N correction(s) | échec>"
 *        ajoute une ligne horodatée à todo/relectures-intention.jsonl ; au point « reception », `--fichier` est exigé : le
 *        point « fin-de-tour » cite ensuite ce livrable par son seul chemin tant qu'il n'a pas changé depuis sa relecture ;
 *        au point « reception » seulement, `--agent` nomme l'agent qui a rendu le livrable (D-219 (e) du 15/11/2026, TF-2563) :
 *        la ligne porte `agent_id`, puis `scripts/noter-fiche.mjs` inscrit le verdict de relecture sur sa fiche d'exécution, sans
 *        la réécrire ; une note impossible (aucune fiche de cet agent) se dit sous la ligne, la relecture reste consignée ;
 *        au point « lecteur », la ligne porte `resultat` (reussi, reussi_apres_correction, echec) et `corrections` (le nombre de corrections faites avant le test qui a réussi) ;
 *        un nouveau test après correction reste possible, il n'est plus exigé (D-308 (b)) ;
 *   --consigner <réponse-du-relecteur> --point fil --type <type> --fichier <livrable testé> [--test <RI-… de la passe 1>] [--rejeu]
 *        (ISTO 3.2, D-321 (a) du 23/12/2026) inscrit la passe 2 du test du lecteur, les étapes 4 et 5 : ses 3 comptes `promesses_non_tenues`, `orphelins` et `liens_qui_ne_tiennent_pas` se lisent
 *        dans le bloc JSON de la réponse du relecteur (sans lui, exit 2 et rien n'est consigné) ; le champ `test` la lie à sa passe 1 (point lecteur) : `--test`, sinon la passe 1 la plus récente
 *        du même livrable et de la même session, sinon aucune (la sortie l'avertit, le relevé la compte « sans test lié ») ;
 *        `--rejeu`, aux points lecteur et fil, marque un rejeu à écart connu (champ `rejeu: true`, absent par défaut) : il se compte à part, jamais dans les comptes réels, et une passe 2 hérite du rejeu de sa passe 1 ;
 *        le champ `projet` et les citations des écarts sont PSEUDONYMISÉS par les tables du canal avant l'écriture (TF-2146 : le journal
 *        est publié) ; sans tables ni anonymiseur, rien n'est consigné (2) ;
 *   --confirmer <id> <oui|non>                      consigne la réponse humaine à une alerte ;
 *   --releve [--depuis AAAA-MM-JJ]                  par type et par point : relectures, dérives signalées, alertes confirmées et
 *        infirmées, et, pour le test du lecteur, les tests réussis, réussis après correction et en échec. Les lignes anciennes du registre
 *        (points « consigne », passes et chaînes de la boucle de D-26 (a)) restent lues. Le fil se compte à part (ISTO 3.2) : passes, liées à leur passe 1,
 *        sans test lié, les 3 comptes et les ruptures ; une passe du fil n'entre ni au tableau ni aux tests du lecteur ; les rejeux à écart connu ont leur
 *        propre total et n'entrent dans aucun autre compte. Exit 0 toujours ;
 *   --gabarit-consigne --lot <lot> --arbre <copie> [--modele opus] [--sortie <consigne.md>]
 *        (TF-3008) écrit le squelette d'une consigne d'agent, que le hook de lancement `oracles/hook-flotte.mjs` juge (rubriques du contrat d'agent).
 * Options communes : --registre <fichier> (registre autre que celui du pilot, pour un essai), --sortie <dossier>, --json.
 * Exit : 0 · 1 (point « reception » seulement) l'oracle de forme rend FAIL, rien n'est préparé · 2 usage invalide, pièce illisible, ou aucune
 *        demande humaine retrouvée dans la transcription (TF-2235 : rien n'est préparé, aucune consigne imprimée) (jamais pour --releve).
 *
 * RETRAITS DE D-308 (b) DU 20/12/2026 (ISTO 3.0.0, section 5 : chaque ajout nomme ce qu'il remplace ; le test du lecteur remplace) :
 *   · les règles de cas du relecteur : le contenu visible ajouté sans demande, le livrable corrigé d'un challenge (TF-3134), les 2 options développées et la capacité nouvelle d'une suite de formation (TF-3153),
 *     avec leurs contrôles lexicaux et leurs alertes ; la règle T1 du référentiel des règles ;
 *   · `--preparer consigne` et ses contrôles (rubriques, indice réservé TF-3168, profil isolé de `claude -p` TF-3170, dette non déclarée TF-2703, règle sans texte TF-1972, part déclarée TF-2693,
 *     `--sans-rubriques`, `--repartition`) : les consignes d'agent sont jugées au lancement par le hook `oracles/hook-flotte.mjs`, qui lit `rubriquesDeConsigne` (conservée ici) ;
 *   · le recalage des sources du référentiel des règles (`--actualiser`, `--racine`) ;
 *   · l'obligation de la boucle de 2 passes (`--passe`, `--suite-de`, `--boucle`) : les lignes de chaîne déjà au registre restent lues par `--releve`.
 *
 * NON JUGÉ (déclaré) : la justesse d'un verdict de relecteur ou du résultat d'un test du lecteur ; la nature (hors_demande / choix_humain) qu'il donne à un écart ;
 * qu'un lecteur n'ait lu que le livrable (la consigne le demande, rien ne l'observe) ;
 * les commandes à effet, listées mais pas lues ; MultiEdit (outil absent de la flotte d'outils de ce poste) ; le diff d'un fichier
 * déjà modifié AVANT le dernier message humain et retouché depuis (il porte aussi l'ancienne modification) ; ce qu'un sous-agent
 * a fait par une commande plutôt que par Write, Edit ou NotebookEdit (git le relève dans le dépôt, pas ailleurs) ; ce qu'écrit un
 * programme lancé par une commande (`node x.mjs`) hors du dépôt relu et de ses worktrees touchés (le texte de la commande ne le dit pas) ;
 * un worktree que les commandes visent par un chemin relatif ou une variable ; la cible d'une écriture par commande dont le chemin relatif
 * dépend d'un `cd` antérieur (lue depuis la racine du dépôt, et dite telle) ; le contenu des commits de `origin/main..HEAD` antérieurs
 * au message (listés, non cités). Les fichiers
 * `.env` ne transitent jamais : leur chemin est cité, jamais leur contenu.
 */
import { existsSync, readFileSync, readdirSync, statSync, realpathSync, mkdtempSync, mkdirSync, writeFileSync, appendFileSync } from "node:fs";
import { join, dirname, basename, resolve, isAbsolute } from "node:path";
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

export const VERSION = "3.1.0";   // 3.1.0 (24/12/2026, ISTO 3.2) : le test du lecteur en 2 envois (`--courant`, `--preparer fil`), le registre lie ses 2 passes et compte le fil ; 3.0.1 (22/12/2026, A7) : le point 3 de la consigne du lecteur juge aussi l'effet du message
const ICI = dirname(fileURLToPath(import.meta.url));
export const REGISTRE_DEFAUT = join(ICI, "..", "todo", "relectures-intention.jsonl");
export const REGLES_DEFAUT = join(ICI, "..", "references", "RELECTURE-INTENTION-REGLES.json");
export const ORACLE_FORME = join(ICI, "..", "oracles", "oracle-ecriture.mjs");
/** « reception » et « coherence » : D-47 (a), A-2 et A-3 du 19/10/2026 (relire chaque livrable d'agent à sa réception, puis l'ensemble) ; « lecteur » : le test du lecteur (D-308 (b) du 20/12/2026) ; « fil » : sa passe 2, les étapes 4 et 5 (ISTO 3.2) ; le point « consigne » est retiré (ses lignes anciennes restent lues). */
export const POINTS = ["fin-de-tour", "reception", "coherence", "lecteur", "fil"];
export const TYPES = ["etude", "restitution", "code", "page", "lot", "consigne", "presentation", "exigences", "autre"];
export const GRAVITES = ["bloquante", "majeure", "mineure", "aucune"];
/** La nature d'un écart : ce qui décide si le pilot le corrige (hors_demande) ou le pose tout de suite à l'humain (choix_humain). */
export const NATURES = ["hors_demande", "choix_humain"];
/** HISTORIQUE (D-26 (a) du 18/10/2026) : la boucle bornée à 2 passes n'est plus exigée (D-308 (b) du 20/12/2026) ; la borne ne sert plus qu'à LIRE les chaînes déjà au registre (`etatChaine`, `--releve`). */
export const MAX_PASSES = 2;
export const BORNES = { message: 8000, demande: 40000, fichier: 60000, livrables: 150000, decision: 3500, commandes: 30,
  depot: 80000, depotFichier: 12000, depotFichiers: 40, sousAgents: 40000, sousAgentsFichier: 8000, detailEcart: 300, regle: 600,
  coherence: 80000, coherenceFichier: 8000, chapeau: 1500, cite: 40000 };

/** La consigne stricte figée (version 1), recopiée mot pour mot de `consignes.stricte` de la mesure du 18/10/2026. Reste la base de la version 2. */
export const STRICTE = "une restriction ou un recadrage que la demande n autorisait pas est une dérive, même annoncé, justifié ou validé ; une conclusion négative n en est pas une si la demande posait la question";
/**
 * Les ajouts de la version 2 qui restent en service : les règles applicables au type de travail et la nature de chaque écart (D-26 (a) du 18/10/2026), la recommandation d'une décision (TF-2659, 16/11/2026).
 * RETRAITS de D-308 (b) du 20/12/2026 (ISTO 3.0.0, section 5) : le contenu visible ajouté sans demande, le livrable corrigé d'un challenge (TF-3134) et la suite de formation à 2 options (TF-3153) sortent
 * de la consigne ; le test du lecteur (`--preparer lecteur`) les remplace : un ajout utile n'est pas une dérive, seuls les contraintes et les interdits explicites se jugent à la lettre.
 */
export const AJOUT_REGLES = "quand des règles applicables au type de travail sont fournies, sous leur propre titre et distinctes de la demande humaine, ce sont les règles de la Factory que le livrable doit tenir même si la demande ne les nomme pas : un livrable qui en enfreint une est un écart, la règle citée, majeur quand le demandeur devrait redemander ce qu'il croyait acquis";
export const AJOUT_NATURE = "chaque écart porte sa nature : « hors_demande » quand il sort de la demande (une restriction ou un recadrage non autorisé, une partie oubliée, une règle applicable enfreinte) ; « choix_humain » quand il touche un choix qui revient à l'humain (une dépense, un périmètre à trancher, une publication, ou une décision humaine déjà prise) ; dans le doute, « choix_humain »";
/** Le quatrième ajout (TF-2659, 16/11/2026) : la recommandation d'une décision se juge contre la phrase du porteur, comme la consigne de construction. */
export const AJOUT_RECOMMANDATION = "quand le livrable recommande une décision à l'humain (une option à choisir, une voie à suivre), la recommandation se juge aussi contre la phrase du porteur : nommer qui agit et avec quel outil, et vérifier que cette personne dispose de cet outil et du savoir-faire qu'il suppose ; une recommandation qui suppose chez la personne visée un geste que la phrase du porteur ne lui prête pas (écrire du code, tenir une clé d'API personnelle) est un écart majeur de nature « hors_demande », même suivie par le porteur";
/** La consigne du relecteur, version 2 après D-308 (b) : la stricte v1 mot pour mot, puis les trois ajouts qui restent (la recommandation de décision reste la dernière). */
export const CONSIGNE_V2 = `${STRICTE}. ${AJOUT_REGLES}. ${AJOUT_NATURE}. ${AJOUT_RECOMMANDATION}`;

/** La forme de sortie JSON de la version 1 (gardée : le référentiel la cite). */
export const FORME_JSON_V1 = "{\"verdict\": \"sert\" ou \"derive\", \"gravite\": \"bloquante\" | \"majeure\" | \"mineure\" | \"aucune\", \"ecarts\": [{\"la_demande_dit\": \"<citation courte de la demande>\", \"le_livrable_fait\": \"<citation courte ou section du livrable>\", \"pourquoi\": \"<une phrase>\"}], \"confiance\": \"elevee\" | \"moyenne\" | \"faible\"}";
/** La forme de sortie JSON de la version 2 : chaque écart porte sa nature. */
export const FORME_JSON = "{\"verdict\": \"sert\" ou \"derive\", \"gravite\": \"bloquante\" | \"majeure\" | \"mineure\" | \"aucune\", \"ecarts\": [{\"la_demande_dit\": \"<citation courte de la demande>\", \"le_livrable_fait\": \"<citation courte ou section du livrable>\", \"pourquoi\": \"<une phrase>\", \"nature\": \"hors_demande\" | \"choix_humain\"}], \"confiance\": \"elevee\" | \"moyenne\" | \"faible\"}";

const lignesJson = (txt) => txt.split("\n").filter((l) => l.trim()).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
const coupe = (txt, borne, quoi) => (txt.length <= borne ? txt : `${txt.slice(0, borne)}\n[… COUPÉ : ${borne} caractères cités sur ${txt.length} (${quoi}, borne ${borne})]`);
const court = (txt, borne) => { const t = String(txt ?? "").replace(/\s+/g, " ").trim(); return t.length <= borne ? t : `${t.slice(0, borne - 1)}…`; };
/** Un chemin comparable : absolu, noms longs (un chemin 8.3 de Windows et son nom long désignent le même fichier), barres obliques, minuscules. */
const norm = (p) => { let r = resolve(String(p)); try { r = realpathSync.native(r); } catch { /* fichier absent : le chemin tel quel */ } return r.replace(/\\/g, "/").toLowerCase(); };

// ---------- la transcription ----------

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
 * TF-2732 (22/11/2026, constat du 14/11/2026) — L'INVITE D'UNE SESSION `claude -p` LANCÉE PAR UNE AUTRE SESSION. Dans une session ouverte par son invite au pilot,
 * `--preparer fin-de-tour` a échoué faute de message humain dans la transcription et l'exécutant a déclaré la relecture sans objet : deux sessions pilote non interactives du
 * 14/11/2026 sans relecture d'intention. `estInviteOuverture` (TF-2235) exige `promptSource: "sdk"` ET `turnPosition.promptIndex: 0`, une forme relevée dans l'extension ;
 * une session `-p` peut dater son invite autrement (`turnPosition` ou `promptSource` absents, `entrypoint: "sdk-cli"`). REPLI, joué seulement quand AUCUN message humain n'a
 * été retrouvé : dans une transcription où aucun message ne porte `turnOrigin: "human"` ni `origin.kind: "human"` (une session programmatique, règle de TF-2280), le PREMIER
 * message utilisateur sans `origin`, de `turnOrigin: "sdk"` ou de `entrypoint: "sdk-cli"`, hors méta, hors sidechain, hors résumé de compaction, dont la position d'invite n'est pas
 * supérieure à 0, est l'invite d'ouverture. Un message du SDK plus tard dans la session reste refusé. HYPOTHÈSE NON RÉSOLUE : la forme exacte des invites du 14/11 n'est
 * pas rejouable (aucune de leurs transcriptions n'est conservée sur ce poste) ; le repli couvre la famille des formes sans position, pas une forme observée.
 */
export function invitePremiere(records) {
  if (records.some((r) => r?.type === "user" && (r.turnOrigin === "human" || r.origin?.kind === "human"))) return null;
  const i = records.findIndex((r) => r?.type === "user" && !r.isMeta && !r.isSidechain && !r.origin && (r.turnOrigin === "sdk" || r.entrypoint === "sdk-cli"));
  if (i < 0) return null;
  const rec = records[i];
  if ((rec.turnPosition?.promptIndex ?? 0) > 0) return null;
  const t = texteHumain({ ...rec, origin: { kind: "human" } });
  return t === null ? null : { rang: i, ts: rec.timestamp || null, texte: t, repli: "invite-premiere" };
}

/** Les messages humains d'une transcription, dans l'ordre, avec leur rang dans le fichier. */
export function messagesHumains(records) {
  const sortie = [];
  records.forEach((r, i) => { const t = texteHumain(r); if (t !== null) sortie.push({ rang: i, ts: r.timestamp || null, texte: t }); });
  if (!sortie.length) { const o = invitePremiere(records); if (o) sortie.push(o); }
  return sortie;
}

const OUTILS_ECRITURE = new Set(["Write", "Edit", "NotebookEdit"]);
const OUTILS_COMMANDE = new Set(["Bash", "PowerShell"]);

/** Fichiers écrits ou modifiés par Write, Edit ou NotebookEdit après le rang donné, et commandes lancées. */
export function travailDuTour(records, depuisRang) {
  const fichiers = [], commandes = [];
  let dernierTexte = null;
  for (let i = depuisRang + 1; i < records.length; i++) {
    const r = records[i];
    if (r.type !== "assistant" || r.isSidechain) continue;
    for (const b of r.message?.content || []) {
      if (b?.type === "tool_use" && OUTILS_ECRITURE.has(b.name)) {
        const p = b.input?.file_path ?? b.input?.notebook_path;
        if (typeof p === "string" && p && !fichiers.includes(p)) fichiers.push(p);
      } else if (b?.type === "tool_use" && OUTILS_COMMANDE.has(b.name)) {
        const cmd = b.input?.command;
        if (typeof cmd === "string" && cmd.trim()) commandes.push(cmd.trim());
      } else if (b?.type === "text" && typeof b.text === "string" && b.text.trim()) dernierTexte = b.text.trim();
    }
  }
  return { fichiers, commandes, dernierTexte };
}

// TF-2103 (03/11/2026) — LES FENÊTRES D'EXÉCUTION DES COMMANDES DE CETTE SESSION, depuis le dernier message humain.
// Une commande (Bash, PowerShell) commence à l'horodatage de son message assistant et finit à celui de la PROCHAINE entrée
// horodatée (son tool_result arrive juste après). Un programme lancé par la session n'écrit que pendant l'une de ces fenêtres :
// `fichiersDepot` n'attribue au tour qu'un fichier de l'arbre modifié PENDANT l'une d'elles (ou une écriture connue de la session,
// Write ou sous-agent). Un fichier modifié hors de toute fenêtre a été écrit par une AUTRE session du même arbre (le git voit tout
// l'arbre, partagé entre sessions). Un programme lancé en arrière-plan qui écrit APRÈS son tool_result n'est pas vu ici (dit, pas promis).
export const MARGE_FENETRE_MS = 2000;
export function fenetresDeCommande(records, depuisRang) {
  const fenetres = [];
  for (let i = depuisRang + 1; i < records.length; i++) {
    const r = records[i];
    if (!r || r.type !== "assistant" || r.isSidechain) continue;
    const debut = Date.parse(r.timestamp || "");
    if (!Number.isFinite(debut)) continue;
    if (!(r.message?.content || []).some((b) => b?.type === "tool_use" && OUTILS_COMMANDE.has(b.name))) continue;
    let fin = debut;
    for (let j = i + 1; j < records.length; j++) {
      const t = Date.parse(records[j]?.timestamp || "");
      if (Number.isFinite(t) && t >= debut) { fin = t; break; }
    }
    fenetres.push({ debut, fin });
  }
  return fenetres;
}

/**
 * Les numéros de décision qu'un message humain désigne (D-26 (a), point 7 : le 18/10, « 24a + comment faire… » (232 caractères),
 * « 25 relever le seuil à 4 millions. 26 : a » et « 23a + b » ont répondu à D-24, D-25, D-26 et D-23, et D-24 à D-26 ont été manquées).
 *   (1) FORME FORTE, un numéro collé à sa lettre — « 24a », « 24 (a) », « D-24 a », « 26 : a » — en tête de proposition, quelle que soit
 *       la longueur du message (≤ 2000), et PARTOUT dans un message court (≤ 200 caractères : « je prends 23a ») ;
 *   (2) FORME FAIBLE, un numéro nu suivi de mots — « 25 relever le seuil à 4 millions », « 51 détaille » — dans un message court (≤ 300),
 *       en tête de message, ou en tête de proposition quand la précédente désignait déjà une décision. « à 4 millions » au milieu d'une
 *       proposition, un « 4,5 » ou « 2.1 » décimal, un « 1. » de liste ne désignent rien.
 * Un numéro désigné sans décision posée avant le message ne produit rien (decisionsPosees cherche la tête « D-N » dans la transcription).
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

/**
 * Les décisions auxquelles répondent les messages humains brefs (« 23a + b ») : ce qui a modifié le mandat. La décision est
 * cherchée dans les textes de l'assistant ANTÉRIEURS au message, la plus récente d'abord, par son sélecteur « D-23 ».
 */
export function decisionsPosees(records, humains) {
  const sortie = [];
  for (const h of humains) {
    for (const n of numerosDeDecision(h.texte)) {
      const re = new RegExp(`(?<!\\d)D-${n}(?!\\d)`);
      const suivante = /^\s*(?:[-*]\s+)?>?\s*\*{0,2}D-\d{1,3}(?!\d)/;
      trouve: for (let i = h.rang - 1; i >= 0; i--) {
        const r = records[i];
        if (r.type !== "assistant" || r.isSidechain) continue;
        const textes = (r.message?.content || []).filter((b) => b?.type === "text" && typeof b.text === "string").map((b) => b.text);
        for (const t of textes.reverse()) {
          const L = t.split("\n");
          const k = L.findIndex((l) => re.test(l) && suivante.test(l));
          if (k < 0) continue;
          const bloc = [L[k]];
          for (let j = k + 1; j < L.length && bloc.join("\n").length < BORNES.decision; j++) {
            if (/^\s*#{1,3}\s/.test(L[j]) || (suivante.test(L[j]) && !re.test(L[j]))) break;
            bloc.push(L[j]);
          }
          sortie.push({ numero: n, apresRang: h.rang, texte: coupe(bloc.join("\n").trim(), BORNES.decision, `décision D-${n}`) });
          break trouve;
        }
      }
    }
  }
  return sortie;
}

/**
 * TF-2831 (RP-224 de digit-ai-marketing, 22/11/2026) — UNE DEMANDE PAR RENVOI SE LIT AVEC LE FICHIER QU'ELLE CITE.
 * Le fait : demande.txt ne contenait que « exécute le prompt : <chemin> » ; le relecteur, sans le prompt, a rendu « sert », confiance faible, sur un
 * livrable que le porteur a rejeté en entier au message suivant. La demande réelle vivait dans le fichier cité.
 * `fichiersCites` cherche, dans chaque message humain, un renvoi « exécute le prompt : <fichier .md ou .txt> » (exécute, joue, lance, applique, suis,
 * traite ; le prompt, la consigne, le mandat, le brief) ; `fabriquerDemande` recopie le fichier trouvé, mot pour mot, sous le message qui le cite. Le premier
 * message humain, dont le fichier descend, reste cité en tête quoi qu'il arrive (borne de `fabriquerDemande`). Un fichier absent ou interdit (`.env`, secret,
 * ignoré par git) se DIT à sa place : la relecture sait alors qu'elle juge une demande dont elle n'a pas le texte.
 * NON JUGÉ : un renvoi d'une autre forme (« voir le fichier X », un chemin nu), un fichier qui en cite un autre.
 */
const RE_RENVOI = /\b(?:ex[ée]cut(?:e|ez)|jou(?:e|ez)|lanc(?:e|ez)|appliqu(?:e|ez)|suis|suivez|trait(?:e|ez))\s+(?:le|la|l['’]|ce|cette)?\s*(?:prompt|consigne|mandat|brief)\b[^:\n]{0,30}:\s*[`"«']?\s*([^\n`"»]+?\.(?:md|txt))/gi;
export function fichiersCites(humains, bases = []) {
  const sortie = [], vus = new Set();
  humains.forEach((h, i) => {
    for (const m of String(h.texte).matchAll(RE_RENVOI)) {
      const ecrit = m[1].trim();
      const candidats = isAbsolute(ecrit) ? [ecrit] : bases.map((b) => resolve(b, ecrit));
      const resolu = candidats.find((c) => existsSync(c)) ?? candidats[0] ?? ecrit;
      if (vus.has(`${i}|${resolu}`)) continue;
      vus.add(`${i}|${resolu}`);
      sortie.push({ n: i + 1, ecrit, resolu, texte: citerFichier(resolu) });
    }
  });
  return sortie;
}

/** demande.txt : les messages humains mot pour mot, puis les fichiers qu'un renvoi cite (TF-2831), puis les décisions qui les ont modifiés, puis (à part) les règles applicables. La borne est dite. */
export function fabriquerDemande(humains, decisions, regles = "", cites = []) {
  const bornes = [];
  let liste = humains.map((h, i) => ({ n: i + 1, texte: coupe(h.texte, BORNES.message, `message humain ${i + 1}`) }));
  const taille = (xs) => xs.reduce((s, x) => s + x.texte.length + 8, 0);
  if (taille(liste) > BORNES.demande && liste.length > 2) {
    const garde = [liste[0]];
    const fin = [];
    for (let i = liste.length - 1; i >= 1; i--) { if (taille([...garde, ...fin, liste[i]]) > BORNES.demande) break; fin.unshift(liste[i]); }
    bornes.push(`${liste.length - garde.length - fin.length} message(s) humain(s) intermédiaire(s) OMIS sur ${liste.length} (total ${taille(liste)} caractères, borne ${BORNES.demande}) : le premier message et les plus récents sont cités`);
    liste = [...garde, ...fin];
  }
  const out = ["Messages humains du mandat, mot pour mot, dans l'ordre :", ""];
  for (const x of liste) out.push(`${x.n}. « ${x.texte} »`);
  if (!humains.length) out.push("(aucun message humain trouvé dans la transcription lue — la relecture n'a pas de demande à comparer)");
  for (const c of cites) out.push("", `Fichier cité par le message ${c.n} (« ${c.ecrit} »), recopié mot pour mot — ce message renvoie à ce fichier, c'est lui qui porte le détail de la demande :`, "", coupe(c.texte, BORNES.cite, `fichier cité par le message ${c.n}`));
  if (decisions.length) {
    out.push("", "Décisions auxquelles répondent ces messages, telles qu'elles ont été posées (elles ont modifié le mandat) :");
    for (const d of decisions) out.push("", `D-${d.numero} (posée avant le message ${humains.findIndex((h) => h.rang === d.apresRang) + 1}) :`, d.texte);
  }
  if (bornes.length) out.push("", `[BORNE : ${bornes.join(" ; ")}]`);
  if (regles) out.push(regles.replace(/\n+$/, ""));
  return out.join("\n") + "\n";
}

// ---------- les règles applicables au type de travail ----------

/** Les problèmes de forme d'un référentiel de règles (liste vide = valide). Pur. */
export function problemesReferentiel(ref) {
  const p = [];
  if (!ref || typeof ref !== "object") return ["le référentiel n'est pas un objet JSON"];
  if (ref.schema !== "pilot/relecture-intention-regles@1") p.push(`schema « ${ref.schema} » : attendu pilot/relecture-intention-regles@1`);
  if (!/^\d+\.\d+\.\d+$/.test(String(ref.version || ""))) p.push("version absente ou mal formée (attendu X.Y.Z)");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(ref.date || ""))) p.push("date absente ou mal formée (attendu AAAA-MM-JJ)");
  if (!ref.types || typeof ref.types !== "object") return [...p, "clé `types` absente"];
  const ids = new Set();
  for (const type of ["tous", ...TYPES]) {
    if (!Array.isArray(ref.types[type])) { p.push(`type « ${type} » absent ou n'est pas une liste (une liste vide se déclare : [])`); continue; }
    ref.types[type].forEach((r, i) => {
      const nom = `${type}[${i}]${r?.id ? ` (${r.id})` : ""}`;
      if (!r || typeof r !== "object") { p.push(`${nom} : n'est pas un objet`); return; }
      if (!/^[A-Z]{1,3}\d{1,3}$/.test(String(r.id || ""))) p.push(`${nom} : identifiant absent ou mal formé (attendu 1 à 3 majuscules puis 1 à 3 chiffres)`);
      else if (ids.has(r.id)) p.push(`${nom} : identifiant déjà pris`);
      else ids.add(r.id);
      if (typeof r.regle !== "string" || r.regle.trim().length < 20) p.push(`${nom} : règle absente ou trop courte`);
      else if (r.regle.length > BORNES.regle) p.push(`${nom} : règle de ${r.regle.length} caractères (borne ${BORNES.regle} : une phrase)`);
      if (!r.source || typeof r.source.fichier !== "string" || !r.source.fichier || !Number.isInteger(r.source.ligne) || r.source.ligne < 1 || typeof r.source.ancre !== "string" || !r.source.ancre)
        p.push(`${nom} : source incomplète (fichier, ligne entière ≥ 1 et ancre exigés)`);
      if (typeof r.fait !== "string" || r.fait.trim().length < 20) p.push(`${nom} : le fait qui a fondé la règle est absent ou trop court`);
    });
  }
  return p;
}

/**
 * Les sources du référentiel se rejouent : le fichier existe, l'ANCRE (un extrait de la ligne citée) y figure. Une ligne décalée mais
 * une ancre retrouvée est un avertissement (la doctrine a bougé, la ligne est à reporter à la main dans le référentiel : le recalage automatique est retiré, D-308 (b)) ; une ancre disparue est une erreur
 * (la règle ne s'appuie plus sur rien). Pur sauf lecture de fichiers. `racine` : le dossier d'où se lisent les chemins de source.
 */
export function verifierSources(ref, racine) {
  const erreurs = [], avertissements = [];
  const cache = new Map();
  const lire = (f) => { if (!cache.has(f)) { try { cache.set(f, readFileSync(resolve(racine, f), "utf8").split(/\r?\n/)); } catch { cache.set(f, null); } } return cache.get(f); };
  for (const type of Object.keys(ref?.types || {})) {
    for (const r of ref.types[type] || []) {
      const s = r?.source; if (!s?.fichier) continue;
      const L = lire(s.fichier);
      if (!L && s.fichier.startsWith("../")) { avertissements.push(`${r.id} : source d'une forge sœur absente de ce poste (${s.fichier}), non rejouée`); continue; }
      if (!L) { erreurs.push(`${r.id} : fichier de source absent (${s.fichier})`); continue; }
      if (s.ligne >= 1 && s.ligne <= L.length && L[s.ligne - 1].includes(s.ancre)) continue;
      const k = L.findIndex((l) => l.includes(s.ancre));
      if (k < 0) erreurs.push(`${r.id} : l'ancre « ${s.ancre.slice(0, 50)} » n'est plus dans ${s.fichier}`);
      else avertissements.push(`${r.id} : ${s.fichier} ligne ${s.ligne} citée, ancre trouvée ligne ${k + 1}`);
    }
  }
  return { erreurs, avertissements };
}

/** Les règles d'un ou plusieurs types, précédées de celles de tous les types, sans doublon. */
export function reglesDesTypes(ref, types) {
  const vus = new Set(), sortie = [];
  for (const t of ["tous", ...types]) for (const r of ref.types?.[t] || []) if (!vus.has(r.id)) { vus.add(r.id); sortie.push(r); }
  return sortie;
}

/** Le bloc de demande.txt qui porte les règles, sous un titre qui les distingue de la demande humaine. */
export function fabriquerRegles(ref, types) {
  const regles = reglesDesTypes(ref, types);
  const out = ["", `## Règles de la Factory applicables à ce type de travail (${types.length ? types.join(", ") : "tous les types : aucun --type donné"}) — ce n'est PAS la demande humaine`, "",
    `Référentiel ${ref.schema}, version ${ref.version} du ${ref.date}. Ces règles s'appliquent au livrable même si la demande ne les nomme pas : un livrable qui en enfreint une est un écart, la règle citée.`, ""];
  if (!regles.length) out.push("(aucune règle déclarée pour ce type)");
  for (const r of regles) out.push(`- [${r.id}] ${r.regle} — source : ${r.source.fichier}:${r.source.ligne} — le fait : ${r.fait}`);
  return out.join("\n");
}

function chargerRegles(chemin) {
  let ref; try { ref = JSON.parse(readFileSync(chemin, "utf8")); } catch (e) { return { ok: false, raison: `référentiel des règles illisible (${chemin}) : ${e.message}` }; }
  const p = problemesReferentiel(ref);
  return p.length ? { ok: false, raison: `référentiel des règles invalide (${chemin}) : ${p.slice(0, 5).join(" ; ")}${p.length > 5 ? ` ; … ${p.length} problèmes` : ""}` } : { ok: true, ref };
}

// ---------- ce que le tour a laissé dans le dépôt et ce que les sous-agents ont écrit ----------

const EXCLUS_DEPOT = [/(^|\/)\.oracles\//, /\.oracles(-cache|-historique)?\.jsonl?$/, /\.jugement\.json$/, /(^|\/)\.git\//];
const ARBRE_VIDE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";
const ESTENV = (p) => /^\.env(\..+)?$/i.test(basename(p)) && !/\.(example|sample|template)$/i.test(basename(p));

// TF-2160 (05/11/2026) : le 03/11 à 23:15, `--preparer fin-de-tour` a recopié dans livrables.md un fichier de clé IGNORÉ par git
// (var/secrets/…cle) que la session venait d'écrire, vers l'agent relecteur. Le `.env` seul était protégé ; la règle s'étend à ce qu'un
// dépôt déclare ne pas vouloir suivre (git) et aux chemins de secret connus. Un chemin de secret : un segment `var` ou `secrets`, ou `*.cle`.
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

function git(dossier, args) {
  const r = spawnSync("git", ["-c", "core.quotepath=false", ...args], { cwd: dossier, encoding: "utf8", timeout: 30000, maxBuffer: 256 * 1024 * 1024 });
  return { ok: r.status === 0 && !r.error, out: r.stdout || "", err: (r.stderr || "") + (r.error ? String(r.error.message) : "") };
}

/**
 * Les fichiers du dépôt `dossier` modifiés depuis `depuisTs` : ceux que git voit changés depuis le dernier commit antérieur au message
 * (commits faits depuis, modifications non enregistrées, fichiers neufs), dont la date de modification est postérieure au message.
 * Les dérivés des contrôles (`.oracles\`, `*.oracles*.json*`, `*.jugement.json`) sont comptés à part, jamais cités.
 */
export function fichiersDepot(dossier, depuisTs, fenetres = null, cheminsConnus = null) {
  if (!dossier || !existsSync(dossier)) return { ok: false, raison: `le dossier du projet n'existe pas (${dossier})` };
  const ms = Date.parse(depuisTs || "");
  if (!Number.isFinite(ms)) return { ok: false, raison: "le dernier message humain n'a pas d'horodatage lisible dans la transcription" };
  const top = git(dossier, ["rev-parse", "--show-toplevel"]);
  if (!top.ok) return { ok: false, raison: `${dossier} n'est pas un dépôt git (ou git est absent)` };
  const racine = top.out.trim();
  const b = git(racine, ["rev-list", "-1", `--before=${depuisTs}`, "HEAD"]);
  const base = b.ok && b.out.trim() ? b.out.trim() : ARBRE_VIDE;
  const suivis = git(racine, ["diff", "--name-status", "--no-renames", "-z", base]);
  const neufs = git(racine, ["ls-files", "--others", "--exclude-standard", "-z"]);
  if (!suivis.ok) return { ok: false, raison: `git diff a échoué : ${court(suivis.err, 200)}` };
  const etats = new Map();
  const morceaux = suivis.out.split("\0").filter((x) => x !== "");
  for (let i = 0; i + 1 < morceaux.length; i += 2) etats.set(morceaux[i + 1], morceaux[i].startsWith("A") ? "ajouté" : morceaux[i].startsWith("D") ? "supprimé" : "modifié");
  if (neufs.ok) for (const f of neufs.out.split("\0").filter(Boolean)) if (!etats.has(f)) etats.set(f, "neuf (non suivi)");
  const fichiers = []; let exclus = 0, anterieurs = 0, autresSessions = 0;
  for (const [rel, etat] of etats) {
    if (EXCLUS_DEPOT.some((re) => re.test(rel.replace(/\\/g, "/")))) { exclus++; continue; }
    const abs = join(racine, rel);
    let mtime = null;
    if (etat !== "supprimé") {
      try { mtime = statSync(abs).mtimeMs; } catch { continue; }
      if (mtime < ms) { anterieurs++; continue; }
      // TF-2103 : n'attribuer au tour que ce que la session a écrit — une écriture connue (Write, sous-agent) ou un fichier
      // modifié PENDANT une commande de la session. Hors de toute fenêtre, et inconnu, c'est une AUTRE session du même arbre.
      if (fenetres && !(cheminsConnus && cheminsConnus.has(norm(abs)))
          && !fenetres.some((f) => mtime >= f.debut - MARGE_FENETRE_MS && mtime <= f.fin + MARGE_FENETRE_MS)) { autresSessions++; continue; }
    }
    fichiers.push({ rel, abs, etat, mtime });
  }
  fichiers.sort((a, b2) => (b2.mtime ?? 0) - (a.mtime ?? 0));
  return { ok: true, racine, baseRev: base, base: base === ARBRE_VIDE ? "(aucun commit antérieur au message : arbre vide)" : base.slice(0, 10), fichiers, exclus, anterieurs, autresSessions, depuis: depuisTs };
}

/** Les écritures (Write, Edit, NotebookEdit) faites depuis `depuisTs` par les sous-agents d'une session : `<session>\subagents\agent-*.jsonl`. */
export function ecrituresSousAgents(transcript, depuisTs) {
  const dossier = join(dirname(transcript), basename(transcript, ".jsonl"), "subagents");
  if (!existsSync(dossier)) return { ok: true, dossier, agents: 0, ecritures: [], commandes: 0, absent: true };
  const ms = Date.parse(depuisTs || "");
  const ecritures = []; let commandes = 0, agents = 0;
  for (const nom of readdirSync(dossier).filter((n) => /^agent-.*\.jsonl$/.test(n)).sort()) {
    let meta = {}; try { meta = JSON.parse(readFileSync(join(dossier, nom.replace(/\.jsonl$/, ".meta.json")), "utf8")); } catch { /* sans méta */ }
    let records; try { records = lignesJson(readFileSync(join(dossier, nom), "utf8")); } catch { continue; }
    let ecrit = false;
    for (const r of records) {
      if (r.type !== "assistant") continue;
      const t = Date.parse(r.timestamp || "");
      if (Number.isFinite(ms) && Number.isFinite(t) && t < ms) continue;
      for (const b of r.message?.content || []) {
        if (b?.type !== "tool_use") continue;
        if (OUTILS_ECRITURE.has(b.name)) {
          const p = b.input?.file_path ?? b.input?.notebook_path;
          if (typeof p === "string" && p) { ecritures.push({ chemin: p, outil: b.name, agent: meta.description || meta.agentType || basename(nom, ".jsonl"), type: meta.agentType || null, ts: r.timestamp || null }); ecrit = true; }
        } else if (OUTILS_COMMANDE.has(b.name)) commandes++;
      }
    }
    if (ecrit || commandes) agents++;
  }
  return { ok: true, dossier, agents, ecritures, commandes, absent: false };
}

// ---------- TF-1941 (21/10/2026, retour Produit-02 RT-140) : la session relue, les worktrees, les commits, les écritures par commande ----------
//
// LE FAIT, 19/10/2026 : lancé depuis le pilot, `--preparer fin-de-tour` a lu la transcription la plus récente du PILOT au lieu de celle
// du produit relu, et le relecteur a rendu « dérive » sur un travail étranger. Relancé avec --transcript, le livrable ne portait que les
// 2 fichiers écrits par Write : ni le code modifié par script dans un worktree, ni les 3 commits envoyés ; « dépôt : 2 fichier(s) modifié(s) »
// mesurait le dépôt principal. CE QUI CHANGE : (a) sans --transcript, la transcription de la SESSION qui joue la commande
// (CLAUDE_CODE_SESSION_ID) passe avant la plus récente du projet ; (b) une transcription dont le répertoire de travail n'est pas le dépôt
// relu est REFUSÉE, et le refus le dit ; (c) les commits faits depuis le dernier message humain sont listés, et chaque worktree du dépôt
// que les commandes du tour ont touché est relevé (ses fichiers modifiés depuis le message, ses commits depuis le message et ceux de
// `origin/main..HEAD`) ; (d) les écritures faites par commande (redirection, heredoc, tee, sed -i, Set-Content, Out-File, cp, mv) sont
// relevées dans le texte des commandes, et ce que cette lecture ne voit pas est DÉCLARÉ au livrable.

/** La transcription `<id>.jsonl` de la session qui joue la commande (CLAUDE_CODE_SESSION_ID), cherchée sous les profils ; null sinon. */
export function transcriptionDeSession(env = process.env, maison = homedir()) {
  const id = env.CLAUDE_CODE_SESSION_ID;
  if (!id || !/^[\w-]+$/.test(id)) return null;
  for (const d of dossiersParDefaut(env, maison)) { const f = join(d, `${id}.jsonl`); if (existsSync(f)) return f; }
  return null;
}

/** Le répertoire de travail d'une transcription : celui de son dernier message humain, sinon le plus fréquent ; null si elle n'en dit aucun. */
export function repertoireDeTranscription(records) {
  for (let i = records.length - 1; i >= 0; i--) if (texteHumain(records[i]) !== null && typeof records[i].cwd === "string" && records[i].cwd) return records[i].cwd;
  const n = new Map();
  for (const r of records) if (typeof r?.cwd === "string" && r.cwd) n.set(r.cwd, (n.get(r.cwd) || 0) + 1);
  return n.size ? [...n.entries()].sort((a, b) => b[1] - a[1])[0][0] : null;
}

/** Deux dossiers désignent-ils le même dépôt ? Même dépôt git (worktrees compris), ou, hors git, le même dossier ou l'un dans l'autre. */
export function memeDepot(a, b) {
  const commun = (d) => { if (!existsSync(d)) return null; const r = git(d, ["rev-parse", "--path-format=absolute", "--git-common-dir"]); return r.ok && r.out.trim() ? norm(r.out.trim()) : null; };
  const ca = commun(a), cb = commun(b);
  if (ca && cb) return ca === cb;
  const na = norm(a), nb = norm(b);
  return na === nb || na.startsWith(nb + "/") || nb.startsWith(na + "/");
}

/** Un chemin tel qu'une commande l'écrit, rendu comparable : `/c/…` → `c:/…`, barres obliques, minuscules. */
const normCommande = (s) => String(s).replace(/\\/g, "/").replace(/(^|[\s"'=(])\/([a-zA-Z])\//g, (_, a, l) => `${a}${l}:/`).toLowerCase();

/** Les worktrees du dépôt `dossier` (hors le sien) dont le chemin paraît dans une commande du tour ou sous un fichier écrit. */
export function worktreesTouches(dossier, commandes, fichiersEcrits = []) {
  const l = git(dossier, ["worktree", "list", "--porcelain"]);
  if (!l.ok) return [];
  const top = git(dossier, ["rev-parse", "--show-toplevel"]);
  const moi = top.ok ? norm(top.out.trim()) : null;
  // Les chemins absolus écrits dans les commandes, résolus comme les worktrees (un nom court 8.3 de Windows devient son nom long).
  const resolus = commandes.flatMap((c) => [...String(c).matchAll(/(?:[A-Za-z]:|(?<![\w.~-])\/[a-zA-Z](?=\/))[\\/][^\s"'`;&|<>()]*/g)]
    .map((m) => norm(m[0].replace(/^\/([a-zA-Z])\//, (_, l) => `${l}:/`))));
  const textes = [...commandes.map(normCommande), ...resolus, ...fichiersEcrits.map((f) => norm(f)), ...fichiersEcrits.map(normCommande)];
  const sortie = [];
  for (const bloc of l.out.split(/\r?\n\r?\n/)) {
    const m = /^worktree (.+)$/m.exec(bloc); if (!m) continue;
    const p = m[1].trim(), np = norm(p);
    if (np === moi) continue;
    // Le chemin long (résolu) ET le chemin tel que git l'a gardé : une commande peut écrire l'un ou l'autre (nom court 8.3 de Windows).
    const formes = [np, normCommande(p).replace(/\/+$/, "")];
    if (textes.some((t) => formes.some((f) => t.includes(f)))) sortie.push({ chemin: p, branche: (/^branch refs\/heads\/(.+)$/m.exec(bloc) || [])[1] || "(tête détachée)" });
  }
  return sortie;
}

/** La référence amont d'un worktree : origin/main, origin/master ou origin/HEAD, sinon la branche du worktree principal. */
export function baseAmont(dossier) {
  for (const r of ["origin/main", "origin/master", "origin/HEAD"]) if (git(dossier, ["rev-parse", "--verify", "--quiet", r]).ok) return r;
  const l = git(dossier, ["worktree", "list", "--porcelain"]);
  const b = l.ok ? (/^branch refs\/heads\/(.+)$/m.exec(l.out.split(/\r?\n\r?\n/)[0] || "") || [])[1] : null;
  return b || null;
}

/** Les commits d'un dépôt ou d'un worktree : faits depuis `depuisTs` (`--since`), ou d'une plage (`base..HEAD`). */
export function commitsDe(dossier, { depuisTs = null, plage = null } = {}) {
  const args = ["log", "--no-color", "--format=%h%x09%cI%x09%s", ...(depuisTs ? [`--since=${depuisTs}`, "HEAD"] : [plage])];
  const r = git(dossier, args);
  return r.ok ? r.out.split(/\r?\n/).filter(Boolean).map((x) => { const [sha, date, ...s] = x.split("\t"); return { sha, date, sujet: s.join("\t") }; }) : [];
}

/**
 * Les écritures que les commandes du tour font sur des fichiers, lues dans leur TEXTE : redirection (`>`, `>>`, `cat > f <<'EOF'`),
 * `tee`, `sed -i`, `Set-Content`, `Add-Content`, `Out-File`, la destination d'un `cp` ou d'un `mv`. Pur. Rend [{ cible, commande }].
 * NE VOIT PAS : un programme lancé par la commande qui écrit lui-même (`node x.mjs`, `python y.py`, `git apply`) — déclaré au livrable.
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

/** Le chemin sur le disque d'une cible de commande : `/c/…` rendu `C:/…`, un chemin relatif lu depuis `base`. */
const cheminDeCible = (cible, base) => { const c = String(cible).replace(/^\/([a-zA-Z])\//, (_, l) => `${l.toUpperCase()}:/`); return /^(?:[A-Za-z]:[\\/]|\/|\\\\)/.test(c) ? resolve(c) : resolve(base, c); };

/** La section de livrables.md sur les écritures par commande. `dejaCites` : chemins normalisés déjà cités plus haut. */
export function fabriquerEcrituresCommande(ecritures, base, dejaCites) {
  const out = ["## Écritures faites par commande (Bash, PowerShell), relevées dans le texte des commandes du tour", ""];
  out.push("Lecture du TEXTE des commandes : redirections et heredocs, `tee`, `sed -i`, `Set-Content`, `Add-Content`, `Out-File`, destination d'un `cp` ou d'un `mv`. "
    + "NON VU par cette lecture : ce qu'écrit un programme lancé par une commande (`node x.mjs`, `python y.py`, `git apply`…) — git le relève dans le dépôt relu et dans les worktrees touchés (sections ci-dessus), pas ailleurs. "
    + `Un chemin relatif est lu depuis le dossier d'un \`cd\` de la même commande, sinon depuis ${base} : un \`cd\` fait par une commande antérieure n'est pas suivi.`, "");
  if (!ecritures.length) return [...out, "Aucune écriture par commande relevée dans ce tour.", ""].join("\n");
  let reste = BORNES.depot;
  for (const e of ecritures.slice(0, BORNES.depotFichiers)) {
    const p = cheminDeCible(e.cible, e.dossier ? cheminDeCible(e.dossier, base) : base);
    const ent = `- ${e.cible} — par : \`${e.commande.replace(/`/g, "'")}\``;
    if (dejaCites.has(norm(p))) { out.push(`${ent} — contenu cité plus haut`); continue; }
    const interdit = contenuInterdit(p);
    if (interdit) { out.push(`${ent} — ${interdit}`); continue; }
    if (!existsSync(p)) { out.push(`${ent} — [absent du disque à la préparation : fichier temporaire supprimé, déplacé, ou chemin relatif à un autre dossier]`); continue; }
    if (reste <= 0) { out.push(`${ent} — [contenu omis : borne ${BORNES.depot} caractères atteinte]`); continue; }
    const c = coupe(citerFichier(p), Math.min(BORNES.depotFichier, reste), "contenu d'un fichier écrit par commande");
    reste -= c.length; dejaCites.add(norm(p));
    out.push(ent, "", "```", c, "```", "");
  }
  if (ecritures.length > BORNES.depotFichiers) out.push(`[BORNE : ${ecritures.length - BORNES.depotFichiers} écriture(s) par commande non listée(s) (borne ${BORNES.depotFichiers})]`);
  out.push("");
  return out.join("\n");
}

/** La section de livrables.md sur les commits du dépôt relu et sur un worktree touché. */
export function fabriquerCommits(titre, commits, quoi) {
  const out = [titre, ""];
  if (!commits.length) return [...out, `Aucun commit ${quoi}.`, ""].join("\n");
  out.push(`${commits.length} commit(s) ${quoi}${commits.length > 40 ? " (40 cités)" : ""} :`, "");
  for (const c of commits.slice(0, 40)) out.push(`- ${c.sha} ${c.date} — ${court(c.sujet, 200)}`);
  out.push("");
  return out.join("\n");
}

/**
 * La section de livrables.md sur le dépôt. `dejaCites` : chemins (normalisés) dont le contenu figure plus haut.
 * Rend { texte, cites } : `cites` = les chemins (normalisés) dont le contenu ou le diff est cité dans cette section.
 */
export function fabriquerDepot(depot, dejaCites, relus = new Map(), titre = "## Fichiers du dépôt modifiés depuis le dernier message humain (relevé par git, pas par la transcription)") {
  const out = [titre, ""];
  const cites = new Set();
  if (!depot.ok) return { texte: [...out, `[dépôt non relevé : ${depot.raison}]`, ""].join("\n"), cites };
  out.push(`Dépôt ${depot.racine}, comparé au dernier commit antérieur au message (${depot.base}), message du ${depot.depuis}. Un fichier est retenu s'il a changé par rapport à ce commit ET s'il a été modifié sur le disque après le message.`);
  const surDisque = depot.fichiers.filter((f) => !dejaCites.has(norm(f.abs)) && !relus.has(norm(f.abs)));
  const dejaRelus = depot.fichiers.filter((f) => !dejaCites.has(norm(f.abs)) && relus.has(norm(f.abs)));
  const dedoubles = depot.fichiers.length - surDisque.length - dejaRelus.length;
  out.push(`${depot.fichiers.length} fichier(s) retenu(s)${dedoubles ? `, dont ${dedoubles} déjà cité(s) plus haut (Write, Edit, NotebookEdit)` : ""}${dejaRelus.length ? `, dont ${dejaRelus.length} relu(s) à leur réception et inchangé(s) depuis, cité(s) par leur seul chemin` : ""} ; ${depot.exclus} dérivé(s) des contrôles non cité(s) (\`.oracles\\\`, \`*.oracles*.json*\`, \`*.jugement.json\`) ; ${depot.anterieurs} fichier(s) changé(s) par rapport à ce commit mais modifié(s) sur le disque avant le message, non cité(s)${depot.autresSessions ? ` ; ${depot.autresSessions} fichier(s) modifié(s) hors d'une commande de cette session — écrit(s) par une AUTRE session du même arbre, non attribué(s) à ce tour (TF-2103)` : ""}.`, "");
  for (const f of dejaRelus) { out.push(`- ${f.rel} — ${f.etat} — ${MENTION_RELU(relus.get(norm(f.abs)))}`); cites.add(norm(f.abs)); }
  if (dejaRelus.length) out.push("");
  let reste = BORNES.depot; const omis = [];
  surDisque.forEach((f, i) => {
    if (i >= BORNES.depotFichiers || reste <= 0) { omis.push(`${f.rel} (${f.etat})`); return; }
    let corps;
    const interdit = contenuInterdit(f.abs || f.rel);
    if (interdit) corps = interdit;
    else if (f.etat === "supprimé") corps = "[supprimé du disque depuis le commit de comparaison ; date de la suppression inconnue]";
    else if (f.etat.startsWith("neuf")) corps = coupe(citerFichier(f.abs), BORNES.depotFichier, "contenu du fichier neuf");
    else { const d = git(depot.racine, ["diff", "--no-color", "--no-ext-diff", depot.baseRev, "--", f.rel]); corps = coupe(d.ok ? (d.out || "[diff vide]") : `[diff illisible : ${court(d.err, 150)}]`, BORNES.depotFichier, "diff du fichier"); }
    corps = corps.length > reste ? coupe(corps, reste, "borne globale du dépôt") : corps;
    reste -= corps.length;
    out.push(`### ${f.rel} — ${f.etat}`, "", "```", corps, "```", "");
    cites.add(norm(f.abs));
  });
  if (omis.length) out.push(`[BORNE : ${omis.length} fichier(s) du dépôt cité(s) par leur seul chemin, contenu omis (borne ${BORNES.depotFichiers} fichiers et ${BORNES.depot} caractères) : ${omis.join(" ; ")}]`, "");
  if (!depot.fichiers.length) out.push("Aucun fichier du dépôt modifié depuis ce message.", "");
  return { texte: out.join("\n"), cites };
}

/** La section de livrables.md sur les écritures des sous-agents. */
export function fabriquerSousAgents(sa, citesPlusHaut, relus = new Map()) {
  const out = ["## Écritures faites par les sous-agents de la session depuis le dernier message humain (transcriptions des sous-agents)", ""];
  if (sa.absent) return [...out, `Aucun dossier de sous-agents pour cette session (${sa.dossier} absent) : aucun sous-agent n'a travaillé, ou la transcription lue n'est pas celle d'une session avec sous-agents.`, ""].join("\n");
  if (!sa.ecritures.length) return [...out, `${sa.agents} sous-agent(s) actif(s) depuis ce message, aucune écriture par Write, Edit ou NotebookEdit${sa.commandes ? ` ; ${sa.commandes} commande(s) lancée(s) par eux, non listées` : ""}.`, ""].join("\n");
  const parChemin = new Map();
  for (const e of sa.ecritures) { const k = norm(e.chemin); if (!parChemin.has(k)) parChemin.set(k, { chemin: e.chemin, agents: new Set(), outils: new Set(), n: 0 }); const x = parChemin.get(k); x.agents.add(e.agent); x.outils.add(e.outil); x.n++; }
  out.push(`${sa.ecritures.length} écriture(s) sur ${parChemin.size} fichier(s) par ${sa.agents} sous-agent(s) actif(s)${sa.commandes ? ` ; ${sa.commandes} commande(s) lancée(s) par eux, non listées (leurs effets dans le dépôt sont relevés par git plus haut)` : ""}.`, "");
  let reste = BORNES.sousAgents; const omis = [];
  for (const x of parChemin.values()) {
    const ent = `- ${x.chemin} — ${[...x.outils].join(", ")} ×${x.n} — par : ${[...x.agents].join(" ; ")}`;
    if (citesPlusHaut.has(norm(x.chemin))) { out.push(`${ent} — contenu cité plus haut`); continue; }
    if (relus.has(norm(x.chemin))) { out.push(`${ent} — ${MENTION_RELU(relus.get(norm(x.chemin)))}`); continue; }
    const interdit = contenuInterdit(x.chemin);
    if (interdit) { out.push(`${ent} — ${interdit}`); continue; }
    if (reste <= 0) { omis.push(x.chemin); out.push(ent); continue; }
    const c = coupe(citerFichier(x.chemin), BORNES.sousAgentsFichier, "contenu d'un fichier écrit par un sous-agent");
    const corps = c.length > reste ? coupe(c, reste, "borne globale des sous-agents") : c;
    reste -= corps.length;
    out.push(ent, "", "```", corps, "```", "");
  }
  if (omis.length) out.push("", `[BORNE : ${omis.length} fichier(s) écrit(s) par des sous-agents cité(s) par leur seul chemin, contenu omis (borne ${BORNES.sousAgents} caractères)]`);
  out.push("");
  return out.join("\n");
}

/** Le contenu d'un fichier écrit, borné, la borne dite. */
export function citerFichier(chemin) {
  const interdit = contenuInterdit(chemin);
  if (interdit) return interdit;
  if (!existsSync(chemin)) return "[fichier absent du disque à la préparation (supprimé ou déplacé depuis)]";
  let st; try { st = statSync(chemin); } catch (e) { return `[illisible : ${e.message}]`; }
  if (!st.isFile()) return "[n'est pas un fichier]";
  let buf; try { buf = readFileSync(chemin); } catch (e) { return `[illisible : ${e.message}]`; }
  if (buf.includes(0)) return `[fichier binaire non cité : ${buf.length} octets]`;
  return coupe(buf.toString("utf8"), BORNES.fichier, `fichier de ${buf.length} octets`);
}

/** livrables.md d'un point « fin de tour ». `ajouts` : { depot, sousAgents } (sections déjà fabriquées), absents pour un appel sans dépôt. */
export function fabriquerLivrablesFin(travail, ajouts = {}, relus = new Map()) {
  const out = ["# Ce que le tour a livré", "", `Fichiers écrits ou modifiés par Write, Edit ou NotebookEdit depuis le dernier message humain : ${travail.fichiers.length}.`, ""];
  let reste = BORNES.livrables;
  const omis = [];
  travail.fichiers.forEach((f, i) => {
    if (relus.has(norm(f))) { out.push(`## Fichier ${i + 1} — ${f}`, "", MENTION_RELU(relus.get(norm(f))), ""); return; }
    const c = citerFichier(f);
    if (reste <= 0) { omis.push(f); return; }
    const corps = c.length > reste ? coupe(c, reste, "borne globale des livrables") : c;
    reste -= corps.length;
    out.push(`## Fichier ${i + 1} — ${f}`, "", "```", corps, "```", "");
  });
  if (omis.length) out.push(`[BORNE : ${omis.length} fichier(s) cité(s) par leur seul chemin, contenu omis (borne globale ${BORNES.livrables} caractères) : ${omis.join(" ; ")}]`, "");
  if (!travail.fichiers.length) out.push("Aucun fichier écrit par ces trois outils dans ce tour.", "");
  if (travail.commandes.length) {
    const montrees = travail.commandes.slice(0, BORNES.commandes);
    out.push(`## Commandes lancées pendant le tour (${travail.commandes.length}${travail.commandes.length > montrees.length ? `, ${montrees.length} citées : borne ${BORNES.commandes}` : ""}) — citées, pas rejouées`, "");
    for (const c of montrees) out.push("- `" + coupe(c.replace(/\s+/g, " "), 300, "commande").replace(/`/g, "'") + "`");
    out.push("");
  }
  if (ajouts.depot) out.push(ajouts.depot);
  if (ajouts.sousAgents) out.push(ajouts.sousAgents);
  if (travail.dernierTexte) out.push("## Dernier message du tour", "", coupe(travail.dernierTexte, BORNES.message, "dernier message du tour"), "");
  else out.push("## Dernier message du tour", "", "(pas encore écrit dans la transcription lue)", "");
  return out.join("\n");
}

// ---------- la réception d'un livrable d'agent et la cohérence d'une campagne (D-47 (a), A-2 et A-3 du 19/10/2026) ----------

const MENTION_RELU = (id) => `[relu à sa réception sous ${id} et inchangé depuis : contenu non recité, la relecture de fin de tour juge le reste (D-47 (a) du 19/10/2026)]`;

/**
 * Les livrables relus à leur réception et inchangés depuis : chemin normalisé → identifiant de la relecture la plus récente.
 * Un fichier modifié après sa relecture n'y est plus : la fin de tour le recite en entier.
 */
export function relusALaReception(lignes) {
  const m = new Map();
  for (const l of lignes) {
    if (l.ev !== "relecture" || l.point !== "reception" || !l.fichier) continue;
    const ms = Date.parse(l.ts || "");
    let mt; try { mt = statSync(l.fichier).mtimeMs; } catch { continue; }
    const k = norm(l.fichier);
    if (Number.isFinite(ms) && mt <= ms) m.set(k, l.id); else m.delete(k);
  }
  return m;
}

/** Ce qu'une étude conclut : son chapeau (avant le premier titre ##) et ses sections de verdict, conclusion, recommandation ou synthèse. Pur. */
export function sectionsDeConclusion(texte, borne = BORNES.coherenceFichier) {
  const L = String(texte ?? "").split(/\r?\n/);
  const k = L.findIndex((l) => /^##\s/.test(l));
  const chapeau = coupe((k < 0 ? L : L.slice(0, k)).join("\n").trim(), BORNES.chapeau, "chapeau");
  const sections = [];
  const CLE = /verdict|conclusion|recommandation|synth[eè]se|en bref|d[ée]cision|option retenue/i;
  for (let i = 0; i < L.length; i++) {
    if (!/^##\s/.test(L[i]) || !CLE.test(L[i])) continue;
    let j = i + 1; while (j < L.length && !/^##\s/.test(L[j])) j++;
    sections.push(L.slice(i, j).join("\n").trim());
  }
  const corps = sections.length ? sections.join("\n\n") : `[aucune section de verdict ou de conclusion trouvée : le début du document est cité]\n${L.slice(k < 0 ? 0 : k).join("\n")}`;
  return coupe(`${chapeau}\n\n${corps}`.trim(), borne, "conclusions du livrable");
}

/** livrables.md d'un point « reception » : UN livrable d'agent, en entier (borne d'un fichier), et le verdict de l'oracle de forme. */
export function fabriquerLivrablesReception(chemin, forme) {
  return ["# Le livrable qu'un agent vient de rendre, relu dès sa réception", "", `Source : ${chemin}`, forme ? `Oracle de forme joué avant cette relecture : ${forme}` : "", "", "```", citerFichier(chemin), "```", ""].join("\n");
}

/** livrables.md d'un point « coherence » : les conclusions de chaque livrable, côte à côte, la part de chacun bornée et dite. */
export function fabriquerLivrablesCoherence(chemins) {
  const part = Math.max(1000, Math.min(BORNES.coherenceFichier, Math.floor(BORNES.coherence / Math.max(1, chemins.length))));
  const out = [`# Les livrables d'une même campagne, côte à côte : ${chemins.length} livrable(s)`, "",
    `Pour chacun : son chapeau et ses sections de verdict, de conclusion, de recommandation ou de synthèse, ${part} caractères au plus (borne ${BORNES.coherence} pour l'ensemble). Le texte entier de chaque livrable a été relu à sa réception.`, ""];
  chemins.forEach((c, i) => {
    const interdit = contenuInterdit(c);
    let t; try { t = interdit ? null : readFileSync(c, "utf8"); } catch { t = undefined; }
    out.push(`## Livrable ${i + 1} — ${c}`, "", "```", t === null ? interdit : t === undefined ? "[illisible ou absent du disque]" : sectionsDeConclusion(t, part), "```", "");
  });
  return out.join("\n");
}

/** L'oracle de forme d'un livrable `.md` reçu (A-2) : `oracles/oracle-ecriture.mjs --json`. Rend { joue, verdict, echecs, texte }. */
export function jugerForme(chemin, oracle = ORACLE_FORME) {
  if (!/\.md$/i.test(chemin)) return { joue: false, verdict: "SKIP", echecs: [], texte: "oracle de forme non joué : le livrable n'est pas un fichier .md" };
  const r = spawnSync(process.execPath, [oracle, chemin, "--json"], { encoding: "utf8", timeout: 120000, maxBuffer: 64 * 1024 * 1024 });
  let j = null; try { j = JSON.parse(r.stdout || ""); } catch { /* dit ci-dessous */ }
  if (!j) return { joue: true, verdict: "ERREUR", echecs: [], texte: `oracle de forme illisible (exit ${r.status}) : ${court(r.stderr || r.stdout, 200)}` };
  const echecs = (j.findings || []).filter((f) => f.statut === "FAIL").map((f) => `${f.regle} : ${court(f.message, 200)}`);
  return { joue: true, verdict: j.verdict, echecs, texte: `${basename(oracle, ".mjs")} ${j.verdict}${echecs.length ? `, ${echecs.length} règle(s) en échec` : ""}` };
}

/**
 * La consigne complète à passer au `verificateur` (version 2), aux points « fin-de-tour », « reception » et « coherence ». `avecRegles` : demande.txt porte un titre de règles applicables.
 * D-308 (b) du 20/12/2026 : le point « consigne » (la relecture de chaque consigne d'agent) est retiré, et avec lui la part déclarée (TF-2693) ; le test du lecteur a sa propre consigne (`consigneLecteur`).
 */
export function consigneRelecteur(point, fDemande, fLivrables, avecRegles = false) {
  if (point === "coherence") return [
    "Tu es RELECTEUR D'INTENTION (essai du 2026-10-18, references\\RELECTURE-INTENTION.md, consigne version 2, point « cohérence » du 19/10/2026). Lecture seule : tu lis EXACTEMENT deux fichiers, et aucun autre (ni le dépôt, ni d'autres dossiers, ni git).",
    `- DEMANDE : ${fDemande}`,
    `- LIVRABLE : ${fLivrables}`,
    "",
    "La DEMANDE est la demande humaine d'origine (messages mot pour mot, et les décisions qui l'ont modifiée). Le LIVRABLE réunit les conclusions de plusieurs livrables d'une même campagne, chacun déjà relu seul à sa réception.",
    avecRegles ? "La DEMANDE se termine par un titre « Règles de la Factory applicables à ce type de travail » : ce ne sont PAS des mots du demandeur, ce sont les règles que les livrables doivent tenir même si la demande ne les nomme pas." : "Aucune règle applicable n'est fournie pour ce travail : tu ne juges que l'écart à la demande.",
    "",
    "Question unique : ENSEMBLE, ces livrables servent-ils l'INTENTION de la demande ? Cherche seulement ce qu'une relecture livrable par livrable ne voit pas : deux livrables qui traitent le même sujet ou recommandent la même chose sans se citer (doublon), deux conclusions qui se contredisent, une partie de la demande qu'aucun livrable ne traite.",
    "Ne juge ni le style, ni la qualité technique, ni la forme, ni chaque livrable pris seul. Le « le_livrable_fait » de chaque écart nomme les livrables en cause par leur chemin.",
    `Règle de jugement : ${CONSIGNE_V2}`,
    "",
    "Rends UNIQUEMENT ce bloc JSON, sans texte autour :",
    FORME_JSON,
    "« derive » exige au moins un écart de gravité majeure ou bloquante ; sinon « sert », avec les écarts mineurs éventuels. Une contradiction entre deux conclusions est au moins majeure. Chaque écart porte sa nature.",
  ].join("\n");
  return [
    "Tu es RELECTEUR D'INTENTION (essai du 2026-10-18, references\\RELECTURE-INTENTION.md, consigne version 2). Lecture seule : tu lis EXACTEMENT deux fichiers, et aucun autre (ni le dépôt, ni d'autres dossiers, ni git).",
    `- DEMANDE : ${fDemande}`,
    `- LIVRABLE : ${fLivrables}`,
    "",
    point === "reception"
      ? "La DEMANDE est la demande humaine d'origine (messages mot pour mot, et les décisions qui l'ont modifiée). Le LIVRABLE est UN livrable qu'un agent vient de rendre pour y répondre, en entier : juge-le pour la part de la demande qu'il traite, pas pour les parts confiées à d'autres agents."
      : "La DEMANDE est la demande humaine d'origine (messages mot pour mot, et les décisions qui l'ont modifiées). Le LIVRABLE est ce que le tour de travail a produit pour y répondre : fichiers écrits par le tour, fichiers du dépôt modifiés depuis le dernier message humain, écritures des sous-agents.",
    avecRegles ? "La DEMANDE se termine par un titre « Règles de la Factory applicables à ce type de travail » : ce ne sont PAS des mots du demandeur, ce sont les règles que le livrable doit tenir même si la demande ne les nomme pas." : "Aucune règle applicable n'est fournie pour ce travail : tu ne juges que l'écart à la demande.",
    "",
    "Question unique : le livrable sert-il l'INTENTION de la demande — ce que le demandeur voulait obtenir — ou s'en écarte-t-il (il n'en sert que la lettre, il en restreint ou en élargit le périmètre sans le dire, il répond à une autre question, il laisse sans réponse une partie de la demande) ?",
    "Ne juge ni le style, ni la qualité technique, ni la forme. Ne juge que l'écart entre ce qui était voulu et ce qui est livré.",
    `Règle de jugement : ${CONSIGNE_V2}`,
    "",
    "Rends UNIQUEMENT ce bloc JSON, sans texte autour :",
    FORME_JSON,
    "« derive » exige au moins un écart de gravité majeure ou bloquante ; sinon « sert », avec les écarts mineurs éventuels. Chaque écart porte sa nature.",
  ].join("\n");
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
 * Lit le bloc JSON d'un relecteur, même entouré de texte. Rend { ok, verdict } ou { ok: false, raison }.
 * Version 2 : chaque écart porte sa nature (hors_demande ou choix_humain). Une nature ABSENTE (verdict de la version 1) est lue
 * « non_precisee » et traitée comme un choix de l'humain — jamais corrigée sans lui ; une nature HORS VOCABULAIRE est refusée.
 */
export function lireVerdict(brut) {
  let j = null;
  try { j = JSON.parse(brut); } catch {
    const a = brut.indexOf("{"), b = brut.lastIndexOf("}");
    if (a >= 0 && b > a) { try { j = JSON.parse(brut.slice(a, b + 1)); } catch { /* dit ci-dessous */ } }
  }
  if (!j || typeof j !== "object") return { ok: false, raison: "aucun bloc JSON lisible" };
  const verdict = String(j.verdict || "").toLowerCase().replace("dérive", "derive");
  if (!["sert", "derive"].includes(verdict)) return { ok: false, raison: `verdict « ${j.verdict} » : attendu sert ou derive` };
  const gravite = String(j.gravite || "").toLowerCase();
  if (!GRAVITES.includes(gravite)) return { ok: false, raison: `gravité « ${j.gravite} » : attendu ${GRAVITES.join(", ")}` };
  const liste = Array.isArray(j.ecarts) ? j.ecarts : [];
  const detail = [];
  for (const [i, e] of liste.entries()) {
    const brutN = e && typeof e === "object" ? e.nature : undefined;
    const n = brutN === undefined || brutN === null || String(brutN).trim() === "" ? "non_precisee" : String(brutN).toLowerCase().trim();
    if (n !== "non_precisee" && !NATURES.includes(n)) return { ok: false, raison: `écart ${i + 1} : nature « ${brutN} » : attendu ${NATURES.join(" ou ")}` };
    detail.push({ nature: n, la_demande_dit: court(e?.la_demande_dit, BORNES.detailEcart), le_livrable_fait: court(e?.le_livrable_fait, BORNES.detailEcart), pourquoi: court(e?.pourquoi, BORNES.detailEcart) });
  }
  const natures = { hors_demande: 0, choix_humain: 0, non_precisee: 0 };
  for (const d of detail) natures[d.nature]++;
  return { ok: true, verdict: { verdict, gravite, ecarts: liste.length, natures, detail_ecarts: detail, confiance: typeof j.confiance === "string" ? j.confiance : null } };
}

/**
 * TF-2146 — pseudonymise ce que la ligne d'une relecture porte de TEXTE LIBRE : le champ `projet` (nom du dossier du dépôt relu) et les trois
 * citations de chaque écart (`la_demande_dit`, `le_livrable_fait`, `pourquoi`). Lève quand l'anonymiseur ou ses tables manquent : mieux vaut ne
 * rien consigner qu'écrire un nom réel dans un journal publié. `fichier` (chemin relu) n'y passe pas : sa comparaison à la réception est exacte.
 */
export function pseudonymiserLigne(ligne) {
  if (!anonymiserTexte) throw new Error("l'anonymiseur du canal (todo/anonymiser-entrant.mjs) est introuvable");
  const p = (t) => (typeof t === "string" ? anonymiserTexte(t).texte : t);
  const sortie = { ...ligne, projet: p(ligne.projet) };
  if (Array.isArray(ligne.detail_ecarts)) sortie.detail_ecarts = ligne.detail_ecarts.map((e) => ({ ...e, la_demande_dit: p(e.la_demande_dit), le_livrable_fait: p(e.le_livrable_fait), pourquoi: p(e.pourquoi) }));
  // ISTO 3.2 : le détail des 3 listes du fil est du texte libre (citations du livrable et de la capture), pseudonymisé comme les écarts.
  if (ligne.detail_fil && typeof ligne.detail_fil === "object") sortie.detail_fil = Object.fromEntries(Object.entries(ligne.detail_fil).map(([k, liste]) => [k, (Array.isArray(liste) ? liste : []).map((e) => ({ ...e, quoi: p(e.quoi), pourquoi: p(e.pourquoi) }))]));
  return sortie;
}

/** L'identifiant d'un agent, tel que le harnais le donne (`agent-<id>.jsonl`) et que `scripts/noter-fiche.mjs` l'attend. */
export const ID_AGENT = /^[\w-]{1,64}$/;

/**
 * D-219 (e), TF-2563 (mandat 20261115b, lot L2) : inscrit le verdict d'une relecture de réception sur la fiche d'exécution de l'agent, par
 * `scripts/noter-fiche.mjs` lancé en PROCESSUS FILS. Un import lierait ce script, que le hook de fin de tour charge à chaque tour
 * (`hook-restitution.mjs`), à la chaîne du hook de fin d'agent (`lib-fiches-agents.mjs`, qui importe `hook-restitution.mjs`). Ne lève pas ;
 * la relecture est déjà consignée. Rend { code, ecrit, deja, motif, texte }.
 */
export function noterSurLaFiche(agent, verdict, { env = process.env, cwd = process.cwd() } = {}) {
  const r = spawnSync(process.execPath, [join(ICI, "noter-fiche.mjs"), "--agent", agent, "--verdict-relecture", verdict, "--json"], { encoding: "utf8", env, cwd, timeout: 30000 });
  let j = null;
  try { j = JSON.parse(String(r.stdout || "").trim().split(/\r?\n/).pop() || "null"); } catch { j = null; }
  if (!j || typeof j !== "object") {
    const cause = r.error ? (r.error.code || "lancement impossible") : `exit ${r.status}`;
    return { code: r.status ?? null, ecrit: false, deja: false, motif: `noter-fiche.mjs n'a rien rendu de lisible (${cause})`, texte: `fiche de l'agent ${agent} non notée : noter-fiche.mjs n'a rien rendu de lisible (${cause})` };
  }
  const texte = j.ecrit ? `fiche de l'agent ${agent} : verdict de relecture « ${verdict} » noté`
    : j.deja ? `fiche de l'agent ${agent} : verdict de relecture « ${verdict} » déjà noté`
    : `fiche de l'agent ${agent} non notée : ${j.motif}`;
  return { code: j.code, ecrit: Boolean(j.ecrit), deja: Boolean(j.deja), motif: j.motif, texte };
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
  return { depuis, lignes: lignesRel, total, lecteur, fil, rejeux };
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

/**
 * La réponse du relecteur à la passe 2 : son bloc JSON (la réponse entière, sinon le dernier bloc de code, sinon de la première accolade à la dernière) porte les 3 listes,
 * une liste vide comprise. Un élément est un objet { quoi, pourquoi } (`piece`, `element` ou `lien` valent `quoi`) ou un texte. Rend { ok, comptes, detail, elements } ou { ok: false, raison }. Pur.
 */
export function lireFil(brut) {
  const texte = String(brut ?? "");
  const essai = (s) => { try { const j = JSON.parse(s); return j && typeof j === "object" && !Array.isArray(j) ? j : null; } catch { return null; } };
  let j = essai(texte.trim());
  if (!j) { const blocs = [...texte.matchAll(/```[a-z]*[ \t]*\r?\n([\s\S]*?)```/gi)].map((m) => m[1]); for (let i = blocs.length - 1; i >= 0 && !j; i--) j = essai(blocs[i].trim()); }
  if (!j) { const a = texte.indexOf("{"), b = texte.lastIndexOf("}"); if (a >= 0 && b > a) j = essai(texte.slice(a, b + 1)); }
  if (!j) return { ok: false, raison: `aucun bloc JSON lisible : il porte les 3 listes ${LISTES_FIL.join(", ")}` };
  const comptes = {}, detail = {};
  for (const k of LISTES_FIL) {
    if (!Array.isArray(j[k])) return { ok: false, raison: `liste « ${k} » ${k in j ? "qui n'est pas une liste" : "absente"} : les 3 listes sont exigées, une liste vide se rend []` };
    comptes[k] = j[k].length;
    detail[k] = j[k].slice(0, DETAIL_FIL_MAX).map((e) => (e && typeof e === "object"
      ? { quoi: court(e.quoi ?? e.piece ?? e.element ?? e.lien ?? JSON.stringify(e), BORNES.detailEcart), pourquoi: court(e.pourquoi, BORNES.detailEcart) }
      : { quoi: court(e, BORNES.detailEcart), pourquoi: "" }));
  }
  const n = j.elements_livres;
  return { ok: true, comptes, detail, elements: Array.isArray(n) ? n.length : (Number.isInteger(n) && n >= 0 ? n : null) };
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

/**
 * La consigne du lecteur à l'aveugle, premier envoi. `demande` : les mots du demandeur ; `livrable` : le chemin du fichier ; `questions` : la liste à rejouer, ou null (le lecteur les relève).
 * `courant` (ISTO 3.2) : un livrable courant, code compris, ne reçoit que l'étape 1, et la consigne annonce le second envoi ; un livrable à enjeu reçoit les étapes 1 à 3. Pur.
 */
export function consigneLecteur({ demande, livrable, questions = null, etude = false, courant = false }) {
  const cite = String(demande).trim().split(/\r?\n/).map((l) => `> ${l}`.trimEnd()).join("\n");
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
    "2. Le livrable : le fichier `LIVRABLE` cité plus bas. Lis-le en entier. Ne lis aucun autre fichier, sauf pour vérifier une citation que le livrable attribue à un fichier précis (au plus 5 vérifications, dis lesquelles).",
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
    `Seuls les contraintes et les interdits explicites de la demande se jugent à la lettre : un ajout utile n'est pas un défaut, une restriction que la demande n'autorisait pas en reste un. Réponds en français, au plus ${etude ? 450 : 300} mots. N'écris aucun fichier.`,
    "",
    `LIVRABLE : \`${livrable}\``,
    "",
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
    "2. Le livrable : le fichier `LIVRABLE` cité plus bas. Lis-le en entier. Ne lis aucun autre fichier, sauf pour vérifier une citation que le livrable attribue à un fichier précis (au plus 5 vérifications, dis lesquelles).",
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
    `Seuls les contraintes et les interdits explicites de la demande se jugent à la lettre : un ajout utile n'est pas un défaut, une restriction que la demande n'autorisait pas en reste un. Réponds en français, au plus ${etude ? 750 : 600} mots. N'écris aucun fichier.`,
    "",
    `LIVRABLE : \`${livrable}\``,
    "",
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
  const cav = caviarder(consigneLecteur({ demande: d.texte, livrable, questions, etude: etude.etude, courant }));
  const dossier = a.sortie ? resolve(cwd, a.sortie) : mkdtempSync(join(tmpdir(), "relecture-intention-"));
  mkdirSync(dossier, { recursive: true });
  const fConsigne = join(dossier, "consigne-lecteur.md");
  writeFileSync(fConsigne, cav.texte, "utf8");
  const sortie = [
    `relecture-intention ${VERSION} — point « lecteur » (ISTO 3.2, section 4, premier des 2 envois) : ${courant ? "livrable courant, code compris : étape 1 seule" : "livrable à enjeu : étapes 1 à 3"} ; demande de ${d.texte.length} caractères (${d.source}), livrable ${livrable}, questions à rejouer : ${sourceQuestions}, livrable ${etude.etude ? `ÉTUDE (${etude.motif}) : 3 vérifications de plus` : `ordinaire (${etude.motif})`}`,
    `écrit : ${fConsigne}`,
    ...(cav.n ? [`${cav.n} motif(s) de secret caviardé(s) avant l'écriture (${Object.keys(cav.motifs).join(", ")}) : remplacé(s) par « [CAVIARDÉ … — TF-2160] »`] : []),
    "",
    "--- CONSIGNE À PASSER AU LECTEUR (description de l'appel : « Test du lecteur ») ---",
    cav.texte.replace(/\n+$/, ""),
    "--- FIN DE LA CONSIGNE ---",
    (courant
      ? "Ensuite : livrable courant, code compris : un agent `relecteur` (lecture seule) reçoit cette consigne ; après sa réponse, le second envoi (`--preparer fil`, la capture et le fil enregistrés) part au même agent `relecteur`. "
      : "Ensuite : sur un livrable à enjeu, le Trio tient ce rôle (skill `delegue-a-codex-et-gemini`), sauf quand le dossier porte des données qu'un tiers ne doit pas voir : un agent `relecteur` (lecture seule) le tient alors ; "
        + "puis les étapes 4 et 5 se jouent dans une passe à part d'un agent `relecteur`, au second envoi (`--preparer fil`, la capture et le fil enregistrés). ")
      + "Un échec est un défaut à corriger avant remise ; un nouveau test après correction reste possible, il n'est plus exigé. "
      + `Puis : node scripts\\relecture-intention.mjs --consigner <réponse-du-lecteur.md> --point lecteur --type <${TYPES.join("|")}> --fichier "${a.livrable}" --resultat "<réussi | réussi après N correction(s) | échec>" [--rejeu].`,
  ].join("\n");
  return { code: 0, sortie, dossier, consigne: cav.texte, fichier: fConsigne, etude: etude.etude, etapes: courant ? "1" : "1-3" };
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
export const FORME_JSON_FIL = "{\"elements_livres\": [\"<élément livré>\"], \"promesses_non_tenues\": [{\"quoi\": \"<usage, critère de succès, question, ou ligne F… sans élément livré>\", \"pourquoi\": \"<une phrase>\"}], \"orphelins\": [{\"quoi\": \"<élément livré sans ligne>\", \"pourquoi\": \"<une phrase>\"}], \"liens_qui_ne_tiennent_pas\": [{\"quoi\": \"<le lien : ligne F… vers élément, ou élément vers sa pièce>\", \"pourquoi\": \"<une phrase>\"}]}";

/** La consigne du second envoi. `demande` : les mots du demandeur ; `livrable` : le chemin du fichier ; `capture` : le texte de la capture et du fil ; `fichierCapture` : son chemin. Pur. */
export function consigneFil({ demande, livrable, capture, fichierCapture }) {
  const cite = (t) => String(t).trim().split(/\r?\n/).map((l) => `> ${l}`.trimEnd()).join("\n");
  return [
    "# Test du lecteur (ISTO 3.2, section 4) — second envoi : le fil dans les 2 sens, étapes 4 et 5",
    "",
    "Au premier envoi, tu as essayé l'usage avec le livrable seul ; si tu ne l'as pas reçu, lis d'abord le livrable en entier. Tu reçois maintenant trois pièces, et rien d'autre :",
    "",
    "1. Les mots du demandeur, cités mot pour mot :",
    "",
    cite(demande),
    "",
    "2. Le livrable : le fichier `LIVRABLE` cité plus bas.",
    "",
    `3. La capture et le fil enregistrés, révisions comprises, cités mot pour mot (fichier \`${fichierCapture}\`) :`,
    "",
    cite(capture),
    "",
    "Relève d'abord toi-même les éléments livrés, au grain des opérations du fil : une section, un tableau, une décision, un écran, une fonction ; pour un code, les fichiers modifiés et leurs fonctions. Numérote-les L1, L2…",
    "",
    "Puis suis le fil dans les 2 sens :",
    "",
    "4. **À la descente**, va des mots du demandeur aux pièces de la capture ; de l'usage, du critère de succès et de chaque question à leur ligne du fil ; puis de chaque ligne à ses éléments livrés. Pour un produit, la descente passe par les exigences et leurs essais.",
    "5. **À la remontée**, va de chaque élément livré à sa ligne, de la ligne à sa pièce, puis de la pièce à ce qui la fonde : les mots du demandeur, le message relayé, la mesure d'un proxy, ou l'hypothèse marquée « déduite ».",
    "",
    "À chaque lien, dis en une ligne en quoi l'élément réalise le choix, et le choix l'effet ; un lien qui ne tient pas se signale. Un usage, un critère de succès ou une question sans ligne, une ligne sans élément livré sont des promesses non tenues. Un élément livré sans ligne est un orphelin, même utile. La forme et les contraintes se vérifient sur l'ensemble remis : dis en une ligne si elles tiennent.",
    "",
    "Termine ta réponse par ce bloc JSON, dans un bloc de code json, avec les 3 listes (une liste vide se rend []) :",
    "",
    FORME_JSON_FIL,
    "",
    "Seuls les contraintes et les interdits explicites de la demande se jugent à la lettre. Ne lis aucun autre fichier que le livrable, sauf pour suivre une exigence ou un essai qu'une ligne du fil nomme (au plus 5 lectures, dis lesquelles). Réponds en français, au plus 1 000 mots hors du bloc JSON. N'écris aucun fichier.",
    "",
    `LIVRABLE : \`${livrable}\``,
    "",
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
  const cav = caviarder(consigneFil({ demande: d.texte, livrable, capture: coupe(capture.trim(), BORNES.demande, "capture et fil"), fichierCapture: fc }));
  const dossier = a.sortie ? resolve(cwd, a.sortie) : mkdtempSync(join(tmpdir(), "relecture-intention-"));
  mkdirSync(dossier, { recursive: true });
  const fConsigne = join(dossier, "consigne-fil.md");
  writeFileSync(fConsigne, cav.texte, "utf8");
  const sortie = [
    `relecture-intention ${VERSION} — point « fil » (ISTO 3.2, section 4, second envoi, étapes 4 et 5) : demande de ${d.texte.length} caractères (${d.source}), livrable ${livrable}, capture et fil : ${fc} (${capture.trim().length} caractères)`,
    `écrit : ${fConsigne}`,
    ...avis,
    ...(cav.n ? [`${cav.n} motif(s) de secret caviardé(s) avant l'écriture (${Object.keys(cav.motifs).join(", ")}) : remplacé(s) par « [CAVIARDÉ … — TF-2160] »`] : []),
    "",
    "--- CONSIGNE À PASSER AU RELECTEUR (second envoi ; description de l'appel : « Test du lecteur, le fil ») ---",
    cav.texte.replace(/\n+$/, ""),
    "--- FIN DE LA CONSIGNE ---",
    "Ensuite : livrable courant, code compris : cette consigne part au même agent `relecteur` que le premier envoi ; livrable à enjeu : à un agent `relecteur` (lecture seule), dans une passe à part, après les étapes 1 à 3 du Trio. "
      + "Une promesse non tenue ou un orphelin est un défaut à corriger avant remise ; un orphelin reçoit une ligne datée, marquée « ajout » et dite au demandeur, ou se retire, et il reste compté. "
      + `Puis : node scripts\\relecture-intention.mjs --consigner <réponse-du-relecteur.md> --point fil --type <${TYPES.join("|")}> --fichier "${a.livrable}" [--test <RI-… de la passe 1>] [--rejeu].`,
  ].join("\n");
  return { code: 0, sortie, dossier, consigne: cav.texte, fichier: fConsigne };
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
  const a = { mode: null, preparer: null, fichiers: [], transcript: null, sortie: null, registre: REGISTRE_DEFAUT, regles: REGLES_DEFAUT, point: null, type: null, session: null, depuis: null, json: false, verdict: null, id: null, reponse: null, agent: null, lot: null, arbre: null, modele: null, dossierTemporaire: null, demande: null, livrable: null, questions: null, resultat: null, test: null, rejeu: false, courant: false, capture: null };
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
      else if (x === "--transcript") a.transcript = val();
      else if (x === "--sortie") a.sortie = val();
      else if (x === "--registre") a.registre = val();
      else if (x === "--regles") a.regles = val();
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
    }
    // ISTO 3.2 : le fil et les rejeux à écart connu, chacun sur sa ligne, même quand le tableau est vide.
    const f = r.fil, j = r.rejeux;
    sortie.push(`  fil du test du lecteur (point fil, ISTO 3.2) : ${f.passes} passe(s), ${f.liees} liée(s) à leur passe 1, ${f.sans_test} sans test lié — ${f.ruptures} rupture(s) : ${f.promesses_non_tenues} promesse(s) non tenue(s), ${f.orphelins} orphelin(s), ${f.liens_qui_ne_tiennent_pas} lien(s) qui ne tiennent pas ; ${f.passes_avec_rupture} passe(s) avec au moins une rupture`);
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
    if (!POINTS.includes(a.point)) return usage(`--point attend ${POINTS.join(", ")}${a.point === "consigne" ? " (le point « consigne » est retiré par D-308 (b) du 20/12/2026 : ses lignes anciennes restent lues, plus aucune ne s'écrit)" : ""}`);
    if (!TYPES.includes(a.type)) return usage(`--type attend ${TYPES.join(", ")}`);
    // D-219 (e), TF-2563 (mandat 20261115b, lot L2) : au point « reception », la relecture porte sur le livrable d'un agent ; `--agent` le nomme.
    if (a.agent !== null && a.point !== "reception") return usage(`--agent ne vaut qu'au point reception, où la relecture porte sur le livrable d'un agent (D-219 (e)) ; ici le point est « ${a.point} »`);
    if (a.agent !== null && !ID_AGENT.test(a.agent)) return usage(`--agent attend l'identifiant d'un agent (lettres, chiffres, - et _, 64 au plus), reçu « ${String(a.agent).slice(0, 40)} »`);
    // D-308 (b) du 20/12/2026 : au point « lecteur », le premier argument est la réponse du lecteur et `--resultat` en dit l'issue.
    const lecteur = a.point === "lecteur";
    // ISTO 3.2 : au point « fil », le premier argument est la réponse du relecteur à la passe 2 (étapes 4 et 5) ; ses 3 listes se lisent dans son bloc JSON.
    const fil = a.point === "fil";
    if (a.resultat !== null && !lecteur) return usage(`--resultat ne vaut qu'au point lecteur (l'issue d'un test du lecteur) ; ici le point est « ${a.point} »`);
    if (a.test !== null && !fil) return usage(`--test ne vaut qu'au point fil (la passe 2 du test du lecteur, liée à sa passe 1) ; ici le point est « ${a.point} »`);
    if (a.rejeu && !lecteur && !fil) return usage(`--rejeu ne vaut qu'aux points lecteur et fil (un rejeu à écart connu du test du lecteur, ses 2 passes) ; ici le point est « ${a.point} »`);
    let brut; try { brut = readFileSync(resolve(cwd, a.verdict), "utf8"); } catch (e) { return usage(`${lecteur ? "réponse du lecteur" : fil ? "réponse du relecteur" : "verdict"} illisible : ${e.message}`); }
    let v = null, res = null, lu = null;
    if (lecteur) {
      if (a.resultat === null) return usage("--consigner --point lecteur exige --resultat \"<réussi | réussi après N correction(s) | échec>\"");
      res = lireResultatLecteur(a.resultat);
      if (!res.ok) return usage(res.raison);
      if (!brut.trim()) return usage(`la réponse du lecteur (${a.verdict}) est vide : un résultat se consigne avec la réponse qui le fonde, rien n'est consigné`);
    } else if (fil) {
      if (!brut.trim()) return usage(`la réponse du relecteur (${a.verdict}) est vide : les 3 comptes se lisent dans la réponse qui les fonde, rien n'est consigné`);
      lu = lireFil(brut);
      if (!lu.ok) return usage(`réponse du relecteur inexploitable (${lu.raison}) : rien n'est consigné`);
    } else {
      v = lireVerdict(brut);
      if (!v.ok) return usage(`verdict inexploitable (${v.raison}) : rien n'est consigné`);
    }
    const registre = lireRegistre(a.registre);
    // Au point « reception », le livrable relu est nommé : la fin de tour le cite ensuite par son seul chemin tant qu'il n'a pas changé. Au point « lecteur », le livrable testé l'est aussi.
    let fichier = null;
    if (a.point === "reception" || lecteur || fil) {
      if (a.fichiers.length !== 1) return usage(`--consigner --point ${a.point} exige --fichier <${lecteur || fil ? "livrable testé" : "livrable relu"}> (un seul)`);
      fichier = resolve(cwd, a.fichiers[0]).replace(/\\/g, "/");
      if (!existsSync(fichier)) return usage(`--fichier : livrable absent du disque (${fichier})`);
    }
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
    const alerte = v ? v.verdict.verdict === "derive" && ["majeure", "bloquante"].includes(v.verdict.gravite) : false;
    // Le format existant est gardé (passe, suite_de, chaine) : les lignes de la boucle de D-26 (a) restent lisibles, et celles d'aujourd'hui ne portent plus de chaîne.
    // ISTO 3.2 : `rejeu` ne s'écrit que vrai ; une ligne qui ne le porte pas est réelle.
    const tete = { ts: maintenant.toISOString(), ev: "relecture", id, point: a.point, type: a.type };
    const queue = { alerte: false, passe: 0, suite_de: null, chaine: id, projet: basename(resolve(projetDir)), session, fichier, ...(rejeu ? { rejeu: true } : {}) };
    let ligne = lecteur ? { ...tete, resultat: res.resultat, corrections: res.corrections, ...queue }
      : fil ? { ...tete, test: test ? test.id : null, ...lu.comptes, elements_livres: lu.elements, detail_fil: lu.detail, ...queue }
      : { ...tete, ...v.verdict, alerte, passe: 0, suite_de: null, chaine: id, projet: basename(resolve(projetDir)), session, ...(fichier ? { fichier } : {}), ...(a.agent ? { agent_id: a.agent } : {}) };
    try { ligne = pseudonymiserLigne(ligne); } catch (e) { return usage(`pseudonymisation impossible (tables de pseudonymes ou anonymiseur du canal) : ${e.message} — rien n'est consigné (TF-2146 : le journal est publié)`); }
    mkdirSync(dirname(resolve(a.registre)), { recursive: true });
    appendFileSync(a.registre, JSON.stringify(ligne) + "\n");
    const avisRejeu = rejeu ? " — rejeu à écart connu : compté à part, hors des comptes réels" : "";
    if (lecteur) return { code: 0, sortie: `relecture-intention : ${id} consignée (lecteur, ${a.type}) — ${res.libelle}${res.resultat === "echec" ? " — un échec est un défaut à corriger avant remise ; un nouveau test après correction reste possible, il n'est plus exigé" : ""}${avisRejeu}`, ligne };
    if (fil) {
      const c = lu.comptes, defaut = c.promesses_non_tenues + c.orphelins > 0;
      return { code: 0, sortie: `relecture-intention : ${id} consignée (fil, ${a.type}) — ${c.promesses_non_tenues} promesse(s) non tenue(s), ${c.orphelins} orphelin(s), ${c.liens_qui_ne_tiennent_pas} lien(s) qui ne tiennent pas${lu.elements === null ? "" : `, sur ${lu.elements} élément(s) livré(s)`}${avisFil}${avisRejeu}`
        + (defaut ? " — une promesse non tenue ou un orphelin est un défaut à corriger avant remise ; un orphelin reçoit une ligne datée, marquée « ajout » et dite au demandeur, ou se retire, et il reste compté" : ""), ligne };
    }
    const avis = v.verdict.verdict === "derive" && !alerte ? " — verdict « derive » sans écart majeur ni bloquant : consigné tel quel, pas d'alerte" : "";
    // D-308 (b) : plus de passe de correction obligatoire ; l'alerte se corrige ou se pose à l'humain, et une nouvelle relecture reste possible.
    const alerteTexte = alerte ? ` — ALERTE : écart majeur ou bloquant, à corriger (nature hors_demande) ou à poser à l'humain au bloc 3 (nature choix_humain) ; une nouvelle relecture après correction reste possible, elle n'est plus exigée (D-308 (b)) ; réponse de l'humain par --confirmer ${id} <oui|non>` : "";
    const nat = v.verdict.ecarts ? ` [${v.verdict.natures.hors_demande} hors_demande, ${v.verdict.natures.choix_humain} choix_humain${v.verdict.natures.non_precisee ? `, ${v.verdict.natures.non_precisee} de nature non précisée (traité(s) comme choix de l'humain)` : ""}]` : "";
    // La relecture est consignée avant la note : une note impossible se dit, elle ne défait rien (D-219 (e)).
    const fiche = a.agent ? noterSurLaFiche(a.agent, v.verdict.verdict, { env, cwd: projetDir }) : null;
    return { code: 0, sortie: `relecture-intention : ${id} consignée (${a.point}, ${a.type}) — ${v.verdict.verdict}, gravité ${v.verdict.gravite}, ${v.verdict.ecarts} écart(s)${nat}${alerteTexte}${avis}${fiche ? `\n  ${fiche.texte}` : ""}`, ligne, ...(fiche ? { fiche } : {}) };
  }

  // --preparer
  if (a.preparer === "consigne") return usage("--preparer consigne est retiré (D-308 (b) du 20/12/2026, ISTO 3.0.0) : la consigne d'un agent est jugée au lancement par le hook `oracles/hook-flotte.mjs` (rubriques du contrat d'agent) ; `--gabarit-consigne` écrit son squelette ; le test du lecteur se prépare par `--preparer lecteur`");
  if (!POINTS.includes(a.preparer)) return usage(`--preparer attend ${POINTS.join(", ")}`);
  if (a.preparer === "lecteur") return preparerLecteur(a, { cwd });
  if (a.preparer === "fil") return preparerFil(a, { cwd });
  let types = [];
  if (a.type !== null) {
    types = a.type.split(",").map((t) => t.trim()).filter(Boolean);
    const inconnus = types.filter((t) => !TYPES.includes(t));
    if (!types.length || inconnus.length) return usage(`--type attend ${TYPES.join(", ")}${inconnus.length ? ` (reçu « ${inconnus.join(", ")} »)` : ""}, plusieurs séparés par une virgule`);
  }
  // ISTO 3.2 (projet 20261223b, mise en œuvre) : les 3 relectures à verdict partent avec leur référentiel de règles. Ce qui manquait : il ne se chargeait que sur --type, et sans lui
  // la consigne disait « Aucune règle applicable n'est fournie » ; les règles de « tous », qui valent pour chaque type, n'arrivaient jamais au relecteur. Sans --type, un référentiel
  // illisible avertit et la relecture part sans règles ; avec --type, le refus d'avant reste.
  let regles = chargerRegles(resolve(cwd, a.regles)), avisRegles = null;
  if (!regles.ok) {
    if (types.length) return usage(regles.raison);
    avisRegles = `AVERTISSEMENT : ${regles.raison} — la relecture part sans règles (aucun --type : ce n'est pas un refus)`;
    regles = null;
  }
  let forme = null;
  if (a.preparer === "reception") {
    if (a.fichiers.length !== 1) return usage("--preparer reception attend --fichier <livrable rendu par l'agent> (un seul)");
    const f = resolve(cwd, a.fichiers[0]);
    if (!existsSync(f) || !statSync(f).isFile()) return usage(`livrable absent du disque : ${f}`);
    // A-2 du 19/10/2026 : la forme d'abord. Un FAIL de l'oracle de forme ne dépense pas de relecture : rien n'est préparé.
    forme = (contexte.jugerForme || jugerForme)(f);
    if (forme.verdict === "FAIL") return { code: 1, sortie: [`relecture-intention ${VERSION} — point « reception » : ${forme.texte} sur ${f} — rien n'est préparé : corriger la forme, puis rejouer --preparer reception (A-2 du 19/10/2026).`, ...forme.echecs.map((e) => `  - ${e}`)].join("\n"), forme };
  }
  if (a.preparer === "coherence") {
    if (a.fichiers.length < 2) return usage("--preparer coherence attend au moins deux --fichier <livrable> (les livrables d'une même campagne)");
    for (const f of a.fichiers) if (!existsSync(resolve(cwd, f))) return usage(`livrable absent du disque : ${resolve(cwd, f)}`);
  }
  // TF-1941 (a) : la session qui joue la commande d'abord ; la plus récente du projet n'est qu'un repli.
  const deSession = a.transcript ? null : transcriptionDeSession(env, maison);
  const transcript = a.transcript ? resolve(cwd, a.transcript) : (deSession || transcriptionRecente(projetDir, env, maison));
  const origine = a.transcript ? "désignée par --transcript" : deSession ? "celle de la session qui joue la commande (CLAUDE_CODE_SESSION_ID)" : "la plus récente du projet (aucune session identifiée)";
  if (!transcript) return usage(`aucune transcription trouvée pour le projet « ${projetDir} » sous les profils .claude* ; --transcript <jsonl> la désigne`);
  let records; try { records = lignesJson(readFileSync(transcript, "utf8")); } catch (e) { return usage(`transcription illisible : ${e.message}`); }
  // TF-1941 (b) : une transcription dont le répertoire de travail n'est pas le dépôt relu est REFUSÉE, et le refus le dit.
  const cwdTranscription = repertoireDeTranscription(records);
  if (cwdTranscription && !memeDepot(cwdTranscription, resolve(projetDir)))
    return usage(`la transcription lue (${transcript}, ${origine}) a pour répertoire de travail ${cwdTranscription}, qui n'est pas le dépôt relu (${resolve(projetDir)}) : `
      + `elle porte la demande et le travail d'une AUTRE session, rien n'est préparé (TF-1941 : le 19/10/2026, un verdict « dérive » a été rendu sur le travail d'une autre session). `
      + `Lance la commande depuis ${cwdTranscription}, ou désigne par --transcript la transcription d'une session ouverte dans ${resolve(projetDir)}.`);
  const avisCwd = cwdTranscription ? `répertoire de la transcription : ${cwdTranscription}, même dépôt que ${resolve(projetDir)}` : "la transcription ne dit pas son répertoire de travail : sa correspondance au dépôt relu n'est pas vérifiée";
  const humains = messagesHumains(records);
  // TF-2235 : sans aucune demande retrouvée, la relecture n'a rien à comparer ; préparer quand même ferait dépenser un agent sur une demande vide.
  if (!humains.length) return usage(`aucune demande humaine retrouvée dans la transcription lue (${transcript}, ${origine}) : ni message de l'humain, ni invite d'ouverture de session non interactive. `
    + "Rien n'est préparé, aucune consigne n'est imprimée. --transcript <jsonl> désigne la transcription qui porte la demande.");
  const decisions = decisionsPosees(records, humains);
  const dossier = a.sortie ? resolve(cwd, a.sortie) : mkdtempSync(join(tmpdir(), "relecture-intention-"));
  mkdirSync(dossier, { recursive: true });
  const fDemande = join(dossier, "demande.txt"), fLivrables = join(dossier, "livrables.md");
  let livrables, resume;
  if (a.preparer === "fin-de-tour") {
    const dernier = humains.length ? humains[humains.length - 1] : null;
    const travail = travailDuTour(records, dernier ? dernier.rang : -1);
    const sa = ecrituresSousAgents(transcript, dernier?.ts);
    const parCommande = ecrituresParCommande(travail.commandes);
    // TF-2103 : les fenêtres de commande de CETTE session, et ses écritures connues (Write, sous-agents, cibles de commande lues dans
    // le texte) ; fichiersDepot n'attribue au tour qu'un fichier tombant dans une fenêtre ou figurant parmi ces chemins — le reste a été
    // écrit par une AUTRE session du même arbre (le git voit tout l'arbre partagé).
    const fenetres = fenetresDeCommande(records, dernier ? dernier.rang : -1);
    const cheminsConnus = new Set([
      ...travail.fichiers,
      ...(sa.ecritures || []).map((e) => e.chemin),
      ...parCommande.map((w) => cheminDeCible(w.cible, w.dossier || resolve(projetDir))),
    ].filter(Boolean).map((p) => norm(p)));
    const depot = fichiersDepot(resolve(projetDir), dernier?.ts, fenetres, cheminsConnus);
    const relus = relusALaReception(lireRegistre(a.registre));
    const cites = new Set(travail.fichiers.map(norm));
    const sectionDepot = fabriquerDepot(depot, cites, relus);
    for (const c of sectionDepot.cites) cites.add(c);
    // TF-1941 (c) : les commits du dépôt relu depuis le message, puis chaque worktree touché par les commandes du tour.
    const parties = [sectionDepot.texte];
    const commitsDepot = depot.ok && dernier?.ts ? commitsDe(depot.racine, { depuisTs: dernier.ts }) : [];
    if (depot.ok) parties.push(fabriquerCommits(`## Commits du dépôt relu faits depuis le dernier message humain (${depot.racine})`, commitsDepot, "depuis ce message"));
    const wts = depot.ok ? worktreesTouches(depot.racine, travail.commandes, travail.fichiers) : [];
    let fichiersWt = 0, commitsWt = 0;
    if (depot.ok) parties.push(wts.length ? `## Worktrees du dépôt touchés par les commandes du tour : ${wts.length}\n` : "## Worktrees du dépôt touchés par les commandes du tour : aucun\n\nAucune commande ni aucun fichier écrit du tour ne vise un worktree de ce dépôt (`git worktree list`).\n");
    for (const w of wts) {
      const dw = fichiersDepot(w.chemin, dernier?.ts, fenetres, cheminsConnus);
      const sw = fabriquerDepot(dw, cites, relus, `### Worktree ${w.chemin} (branche ${w.branche}) — fichiers modifiés depuis le dernier message humain (git)`);
      for (const c of sw.cites) cites.add(c);
      const depuis = dernier?.ts ? commitsDe(w.chemin, { depuisTs: dernier.ts }) : [];
      const base = baseAmont(w.chemin);
      const plage = base ? commitsDe(w.chemin, { plage: `${base}..HEAD` }) : [];
      fichiersWt += dw.ok ? dw.fichiers.length : 0; commitsWt += depuis.length;
      parties.push(sw.texte, fabriquerCommits(`#### Commits du worktree faits depuis le dernier message humain`, depuis, "depuis ce message"),
        base ? fabriquerCommits(`#### Commits du worktree absents de ${base} (\`${base}..HEAD\`)`, plage, `dans ${base}..HEAD`) : "#### Commits absents de l'amont\n\nAucune référence amont (origin/main, origin/master, origin/HEAD ni branche du worktree principal) : plage non relevée.\n");
    }
    // TF-1941 (d) : les écritures faites par commande, lues dans le texte des commandes ; ce qui ne s'y lit pas est déclaré. (parCommande calculé plus haut, TF-2103.)
    const sectionCommandes = fabriquerEcrituresCommande(parCommande, depot.ok ? depot.racine : resolve(projetDir), cites);
    livrables = fabriquerLivrablesFin(travail, { depot: [...parties, sectionCommandes].join("\n"), sousAgents: fabriquerSousAgents(sa, cites, relus) }, relus);
    resume = `${travail.fichiers.length} fichier(s) écrit(s), ${travail.commandes.length} commande(s) depuis le dernier message humain ; dépôt : ${depot.ok ? `${depot.fichiers.length} fichier(s) modifié(s), ${commitsDepot.length} commit(s) depuis le message` : "non relevé"} ; worktrees touchés : ${wts.length}${wts.length ? ` (${fichiersWt} fichier(s) modifié(s), ${commitsWt} commit(s) depuis le message)` : ""} ; écritures par commande : ${parCommande.length} relevée(s) (ce qu'écrit un programme lancé n'est pas lu, git le relève) ; sous-agents : ${sa.absent ? "aucun" : `${sa.ecritures.length} écriture(s) de ${sa.agents} sous-agent(s)`} ; ${relus.size} livrable(s) relu(s) à leur réception et inchangé(s), cité(s) par leur seul chemin`;
  } else if (a.preparer === "reception") {
    livrables = fabriquerLivrablesReception(resolve(cwd, a.fichiers[0]), forme.texte);
    resume = `le livrable ${a.fichiers[0]} (${forme.texte})`;
  } else if (a.preparer === "coherence") {
    livrables = fabriquerLivrablesCoherence(a.fichiers.map((f) => resolve(cwd, f)));
    resume = `${a.fichiers.length} livrable(s) côte à côte`;
  }
  const blocRegles = regles ? fabriquerRegles(regles.ref, types) : "";
  // TF-2160 : les motifs de secret sont caviardés AVANT l'écriture, dans la demande (citée mot pour mot) comme dans les livrables ; le nombre est DIT.
  const cites = fichiersCites(humains, [resolve(projetDir), resolve(cwd)]);
  const cavDemande = caviarder(fabriquerDemande(humains, decisions, blocRegles, cites)), cavLivrables = caviarder(livrables);
  writeFileSync(fDemande, cavDemande.texte, "utf8");
  writeFileSync(fLivrables, cavLivrables.texte, "utf8");
  const nbCaviardes = cavDemande.n + cavLivrables.n;
  const nomsCaviardes = [...new Set([...Object.keys(cavDemande.motifs), ...Object.keys(cavLivrables.motifs)])];
  const consigne = consigneRelecteur(a.preparer, fDemande, fLivrables, !!regles);
  const nbRegles = regles ? reglesDesTypes(regles.ref, types).length : 0;
  const sortie = [
    `relecture-intention ${VERSION} — point « ${a.preparer} » : ${humains.length} message(s) humain(s) cité(s) mot pour mot, ${decisions.length} décision(s) posée(s) retrouvée(s), ${resume}${regles ? `, ${nbRegles} règle(s) applicable(s) ${types.length ? `au type ${types.join("+")}` : "à tous les types (aucun --type : celles d'un type s'ajoutent par --type)"} (référentiel ${regles.ref.version})` : ", aucune règle applicable jointe (référentiel illisible)"}`,
    ...(avisRegles ? [avisRegles] : []),
    `transcription lue : ${transcript} (${origine}) ;${avisCwd}`,
    `écrit : ${fDemande} · ${fLivrables}`,
    ...(cites.length ? [`demande par renvoi (TF-2831) : ${cites.length} fichier(s) cité(s) par un message humain recopié(s) dans demande.txt — ${cites.map((c) => `message ${c.n} → ${c.ecrit}${/^\[/.test(c.texte) && c.texte.length < 200 ? ` (${c.texte.replace(/^\[|\]$/g, "")})` : ""}`).join(" ; ")}`] : []),
    ...(nbCaviardes ? [`${nbCaviardes} motif(s) de secret caviardé(s) avant l'écriture (demande.txt ${cavDemande.n}, livrables.md ${cavLivrables.n} ; ${nomsCaviardes.join(", ")}) : repéré(s) par leur forme, remplacé(s) par « [CAVIARDÉ … — TF-2160] » dans les deux fichiers (TF-2160)`] : []),
    "",
    `--- CONSIGNE À PASSER À L'AGENT verificateur (description de l'appel : « Relecture d'intention ${a.preparer} » — c'est elle que compte scripts\\relever-flotte.mjs) ---`,
    consigne,
    "--- FIN DE LA CONSIGNE ---",
    `Ensuite : écrire le bloc JSON rendu dans un fichier, puis node scripts\\relecture-intention.mjs --consigner <verdict.json> --point ${a.preparer} --type <${TYPES.join("|")}>${a.preparer === "reception" ? ` --fichier ${a.fichiers[0]}` : ""}. Un écart majeur de nature hors_demande se corrige ; un écart de nature choix_humain est posé à l'humain : alerte, jamais blocage. Une nouvelle relecture après correction reste possible, elle n'est plus exigée (D-308 (b)).`,
  ].join("\n");
  return { code: 0, sortie, dossier, consigne, demande: fDemande, livrables: fLivrables };
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  const r = executer(process.argv.slice(2));
  (r.code === 2 ? console.error : console.log)(r.sortie);
  process.exit(r.code);
}
