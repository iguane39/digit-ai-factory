# Retours forges — digit-ai-marketing — 20261208b

- **Contexte** : production de l'exercice A « Ma boîte à outils Claude Code » par un agent constructeur, sur la décision D-268 (a) du porteur : dépôt de référence, guide, programme et runbook, joués 5 fois dans un poste simulé.
- **Références ledger** : `forge\ledger.jsonl` seq 1305, 1306 et 1307 (entrées `type: retour`), constat seq 1304, verdicts seq 1303.
- **Remise au pilot** : copie de ce fichier et de son sidecar dans le SAS `<pilot>\input\00-retours\_arrivee\`.
- **Statut** : a_remettre

Mesures : 3 retours tirés de 3 entrées du ledger ; 3 commandes d'un runbook refusées à tort par EC-10 ; 2 mesures `claude -p` jouées avec le profil réel avant l'isolement ; 2 consignes d'agent sur 2 sans raison d'affectation à Opus.

---

## Pilot (`digit-ai-factory`)

| id | Retour | Preuve | Proposition |
|---|---|---|---|
| RP-251 | EC-10 d'`oracle-ecriture` refuse les commandes d'un runbook dont le lecteur déclaré est « formateur » : ce métier manque à `lecteurs_executants` de `references\tics-redactionnels.json`. | 08/12/2026 : le runbook de l'exercice A a dû retirer son lecteur déclaré pour passer, et EC-10 n'y est plus jugé (ledger seq 1305). | Ajouter « formateur » aux lecteurs exécutants, avec une fixture verte (runbook de formateur à commandes) et une rouge (guide de participant à commandes). Recette : le runbook garde son lecteur et passe EC-10. |
| RP-252 | Le contrat d'agent de campagne ne dit pas qu'une mesure de Claude Code s'isole dès le premier appel : un agent a lancé 2 mesures `claude -p` avec le profil réel avant d'isoler son poste simulé. | 08/12/2026 : transcriptions restées dans `~\.claude\projects\C--tmp-essai-isolement-a\` (ledger seq 1306). | Une règle du contrat : toute mesure par `claude -p` tourne dans un profil isolé (dossier de configuration et Téléchargements à part) dès son premier appel. Recette : une campagne de mesure ne laisse aucun fichier sous le profil réel. |
| RP-253 | Les consignes d'agent constructeur partent sans raison d'affectation à Opus, sans dossier temporaire ni version de départ (TF-2663) : la relecture d'intention n'est qu'une alerte avant le lancement. | 08/12/2026 : les 2 agents de la session le relèvent dans leur propre verdict d'arbitre (ledger seq 1307). | Un garde avant le lancement d'un agent constructeur qui refuse une consigne sans ces 3 rubriques, ou un gabarit de consigne qui les porte d'office. Recette : une consigne sans raison d'affectation est refusée avant l'appel. |

## Rattachement

Registre interrogé le 08/12/2026, dans `C:\dev\_stable\stable-20261203a\digit-ai-factory`, une commande par retour, sans borne :

| id | Commande jouée | Lignes trouvées | Items recoupés |
|---|---|---|---|
| RP-251 | `grep -c "lecteurs_executants" todo/TODO.jsonl` → 3 ligne(s) trouvée(s) | 3 | aucune ligne ne vise le métier de formateur |
| RP-252 | `grep -c "profil isol" todo/TODO.jsonl` → 0 ligne(s) trouvée(s) | 0 | aucun |
| RP-253 | `grep -c "TF-2663" todo/TODO.jsonl` → 4 ligne(s) trouvée(s) | 4 | TF-2663 pose les rubriques ; aucune ligne ne les rend bloquantes au lancement |

## Remarques restées au produit

- Le dépôt de référence `C:\dev\digit-ai-exercice-boite-a-outils` n'a pas de dépôt distant : son sort revient au porteur. Généralisable : non.

## Retours sur les documents produits

Aucun document produit depuis un gabarit du pilot dans ce lot. Le guide et le programme suivent le format du guide de l'exercice 1 et le socle `digit-ai-page-html`.

## Documents mûrs

Aucun document mûr déclaré sur ce lot.

## Garde-fou de plateforme relevé

Aucun garde-fou de plateforme relevé sur ce lot.

## Confirmations positives

- La recette du dépôt (20 contrôles à fixtures rouges et vertes) a trouvé un compte rendu mal rangé qui échappait au contrôle, corrigé avant la livraison.
- `run-oracles-design` a jugé la bascule de thème, le rendu clair et sombre et le téléphone sur le guide, après sa dernière écriture.

## Ordre recommandé

RP-252, qui touche le profil du porteur ; puis RP-253 ; puis RP-251.

## La règle qui aurait évité le retour

- `lecteur-executant-manquant` : un métier qui exécute des commandes figure parmi les lecteurs exécutants d'EC-10.
- `mesure-claude-sans-isolement` : une mesure de Claude Code tourne dans un profil isolé dès son premier appel.
- `consigne-constructeur-incomplete` : une consigne d'agent constructeur porte sa raison d'affectation, son dossier temporaire et sa version de départ.
