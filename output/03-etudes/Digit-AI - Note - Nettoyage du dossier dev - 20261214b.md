---
type: note
destinataire: humain
lecteur: porteur de la Factory Digit-AI
date: 2026-12-14
---

# Note — nettoyage du dossier `C:\dev` — 20261214b

Écrite pour le porteur de la Factory, à sa demande du 14/12/2026 : « Le dossier dev contient encore beaucoup de dossiers et fichiers qui ne sont pas des projets. Fournis une proposition pour nettoyer tout ça. » Elle classe chaque entrée de la racine, dit ce qui part, où et pourquoi, et renvoie aux 3 décisions D-284, D-285 et D-286. Rien n'a été supprimé ni déplacé pour l'écrire.

## L'effet attendu

La racine passe de 74 entrées à 45, toutes des projets ou des dossiers que l'outillage lit. Environ 2,1 Go quittent le parc vers un dossier d'archives sur le même disque, et environ 2,4 Go sont libérés. Le relevé d'ouverture cesse d'annoncer à chaque session des arbres morts et un fichier `null`.

## Le relevé

Relevé le 14/12/2026 entre 09:50 et 10:10, en lecture seule : `ls -A`, `du -sh`, `git remote get-url`, `git status`, `git cherry`, et `scripts/retirer-arbres-campagne.mjs` en mode relevé. Périmètre : les 74 entrées de la racine de `C:\dev`, plus les arbres liés que le dépôt du pilot et le dossier client enregistrent ailleurs.

| Famille | Entrées | Poids | Sort proposé |
|---|---|---|---|
| Projets et forges sous git | 33 | non mesuré | rien : ils restent |
| Conteneurs de projets clients (`_Client-A`, `_FitRetail`, `VCA`) | 3 | 728 Mo pour `VCA`, 73 Mo pour `_FitRetail` | rien, sauf 5 arbres liés propres de `_Client-A` (D-286) |
| Dossiers lus par l'outillage (`_stable`, `_confidentiel`, `_outils`, `regles-claude`) | 4 | 2,0 Go pour `_stable` | restent ; `_stable` garde 2 versions (D-285) |
| Arbres `_wt-*` encore porteurs de travail | 5 | non mesuré | restent jusqu'à leur publication (D-281 (a)) |
| Traces sans contenu | 13 | moins de 30 Ko | supprimées (D-284) |
| Sauvegardes d'histoire git | 6 | environ 2,0 Go | déplacées aux archives (D-284) |
| Essais, documents, tables et petits outils isolés | 10 | environ 82 Mo | déplacés aux archives (D-284) |

## D-284 — la racine : supprimer les traces, archiver le reste

**Les 13 traces sans contenu, à supprimer :**

- 4 dossiers vides : `AutoResponse`, `FitRetail`, `_h`, `_verif-2186` (ce dernier ne contient qu'un dossier `.claude\skills` vide) ;
- 5 journaux de commande du 14/10/2026 : `commit.log`, `commit2.log`, `commit3.log`, `push.log`, `push2.log` ;
- `null`, 16 Ko : une page de connexion écrite par une redirection `> /dev/null` jouée sous Windows le 07/12/2026. Elle porte un jeton anti-rejeu de formulaire, sans valeur hors de sa page ;
- `os.json` : la sortie d'un oracle-synthese du 13/10/2026, écrite là par erreur ;
- `Unsplash_StandAlone.zip`, copie du dossier du même nom ;
- `_archive-digit-ai-forge-pilot_vide`, qui ne porte plus que son `PERIME.md`.

**Les 16 entrées à déplacer dans `C:\archives-dev\`, hors du parc et sur le même disque :**

- les sauvegardes d'histoire : `_sauvegarde-avant-anonymisation-20260827` (201 Mo), `_sauvegarde-avant-filter-repo-20260903` (178 Mo), `_sauvegarde-avant-reecriture-20260909` (94 Mo), `_sauvegarde-reconstruction-20260907` (32 Mo), `_sauvegardes` (1,5 Go) et `digit-ai-forge-agents-prive-20260810.bundle` (19 Mo) ;
- les dossiers d'essai : `_essais-harness2` (57 Mo, dossier de preuve cité par la note du 06/12/2026) et `_essais-make-it-better` (24 Mo) ;
- les documents et petits outils hors git : `_demande-purge-20260827` (une demande au support GitHub jamais déposée), `Produit-68` (un rapport d'audit HTML), `Calc`, `Unsplash_StandAlone`, `Claude-Codex-Partnership` (kit du 16/07/2026), `BeefProject` ;
- les 2 tables fusionnées le 08/09/2026, `_noms-interdits…json` et `_produits-pseudonymes…json`. 22 et 19 de leurs valeurs ne se retrouvent pas telles quelles dans les tables du canal confidentiel : elles s'archivent, elles ne se suppriment pas.

Pourquoi hors du parc : les sauvegardes d'avant anonymisation et les 2 tables portent des noms réels. Hors de `C:\dev`, aucun balayage du parc ne les lit et aucune publication ne peut les emporter. `BeefProject` porte un `.env` : il part avec son dossier, sur le même disque, sans copie ailleurs (R-64).

Le geste : `Move-Item` sous PowerShell, entrée par entrée, puis recompte des fichiers et des octets de chaque côté avant de dire « déplacé ». Retour arrière : le même `Move-Item` en sens inverse.

## D-285 — `_stable` garde ses 2 dernières versions

`_stable` pèse 2,0 Go : 3 versions complètes du parc, `stable-20261201a` (786 Mo), `stable-20261203a` (584 Mo) et `stable-20261208a` (591 Mo). `scripts/canal-stable.mjs` ne retire jamais une version, et chaque publication en ajoute une. Garder la courante et la précédente suffit à revenir d'un cran. La proposition ajoute la purge des plus anciennes à la publication, avec son test, puis la joue : `stable-20261201a` part, 786 Mo libérés. Les fichiers `publication-*.json` et `journal.jsonl` restent : ils datent chaque publication.

## D-286 — les arbres liés que D-281 n'atteint pas

D-281 (a) ne vise que les dossiers `_wt-*` de la racine. Trois autres familles d'arbres liés restent enregistrées :

| Famille | Arbres | Poids | État mesuré | Proposition |
|---|---|---|---|---|
| Arbres d'agent du pilot (`.claude\worktrees`) | 4 sur 7 | environ 1,06 Go | chaque commit a un équivalent dans `origin/main` (`git cherry` : 0 commit sans équivalent) ; leurs branches ont été intégrées par rebase | retrait |
| Arbres d'agent du pilot, avec travail propre | 3 sur 7 | environ 790 Mo | 1, 8 et 4 commits sans équivalent publié, derniers commits des 04 et 06/11/2026 | restent ; une session relit ces 13 commits et dit s'ils sont à reprendre ou abandonnés |
| Arbres enregistrés dans des dossiers temporaires | 9 | non mesuré | 8 ont perdu leurs fichiers au nettoyage du dossier temporaire, 4 054 pour l'un d'eux. Leur HEAD est contenu dans `origin/main`. Leurs sessions n'écrivent plus depuis le 25/11 et le 01/12/2026. Le 9e, `C:\tmp\c13\p3`, porte 1 fichier modifié | retrait des 8, le 9e reste et se relit |
| Arbres propres du dossier client (`_Client-A\Produit-86-*`) | 5 | environ 586 Mo | propres, contenus dans `origin/main` du dépôt client | retrait, si vous l'autorisez : c'est un produit client, où le pilot n'intervient que sur demande |

Le geste : `retirer-arbres-campagne.mjs` gagne un critère d'équivalence par `git cherry` et une liste d'arbres hors racine, tous deux testés dans les 2 sens. Un arbre vidé par le nettoyage du dossier temporaire se retire avec `--force`, le seul cas où cette option est permise. Retour arrière : `git worktree add` sur la branche, qui reste.

## À savoir, hors de la proposition

- 4 dépôts de la racine n'ont aucun dépôt distant : `Produit-78`, `Produit-83`, `Produit-68` et `digit-ai-prospection`. Leur seule copie est sur ce disque.
- 4 dépôts de l'écosystème sont « hors liste » au relevé d'ouverture : `digit-ai-exercice-boite-a-outils`, `digit-ai-exercice-passerelle`, `digit-ai-exercice-railway` et `digit-ai.fr`. Ce sont des projets ; les inscrire à la liste des dépôts ou les déclarer hors périmètre ferait taire 4 avertissements à chaque ouverture.
- `regles-claude` reste : les scripts du formateur de `digit-ai-exercice-boite-a-outils` le lisent.
