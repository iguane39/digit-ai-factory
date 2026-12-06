---
type: note
destinataire: humain
lecteur: porteur de la Factory Digit-AI
date: 2026-12-06
---

# Note — second essai Harness² sur `digit-ai-page-html` — 20261206a

Écrite pour le porteur de la Factory, après sa réponse « 275b » du 06/12/2026 : chercher le skill qui rate le plus de tâches réelles et rejouer le protocole sur ses cas. Premier essai : `output/03-etudes/Digit-AI - Note - Essai Harness2 sur digit-ai-pdf - 20261205b.md`. Registre : TF-3056.

## Le résultat

L'essai s'est arrêté à la fin de sa première phase, comme son préenregistrement le prévoyait. La version actuelle du skill réussit les 3 tâches d'apprentissage à ses 2 passes : 6 réussites sur 6, aucun bloquant, aucun des défauts d'origine. Une méthode qui apprend de ses échecs n'a rien à apprendre ici. Le skill est déclaré trop mûr pour cette mesure, et rien n'est proposé.

Ce second plafond n'a pas la cause du premier. Le 05/12, les tâches étaient écrites pour l'essai. Cette fois, chaque tâche reprend un cas réel raté, remonté par un produit. Ces cas sont réussis parce que la Factory les a déjà corrigés : chaque retour est devenu une règle de `check_html.py`, et le solveur joue cette règle et corrige sa page avant de la rendre.

## Le choix du skill

Le registre du pilot a été relu le 06/12/2026 à 12:40, sur 2 300 items titrés. `digit-ai-page-html` est cité par 110 items venus d'un produit depuis le 06/09/2026, dont 83 récidives. Suivent `forge-agents` avec 82 items, `quality-oracles` avec 64, `todo` avec 35 et `digit-ai-pptx` avec 27. Les 3 suivants sont des skills de doctrine, sans tâche de production à rejouer.

## Le déroulé

Le préenregistrement a été écrit à 12:46, avant toute exécution, avec les empreintes SHA-256 des tâches, des juges et du skill. Dossier : `C:\dev\_essais-harness2\20261206-digit-ai-page-html\`.

Les 6 tâches reprennent 6 retours réels, avec des données fictives :

| Tâche | Lot | Cas réel | Défaut d'origine |
|---|---|---|---|
| T1, dépense publicitaire par pays | apprentissage | TF-1594 | graphique à une seule série, pays relégués à l'infobulle |
| T2, comparatif de conformité | apprentissage | TF-1664 et TF-1665 | 21 lignes en écart sur 26 sans remède, constats enchaînés par des points-virgules |
| T3, mapping de colonnes | apprentissage | TF-0909 | couverture sans dénominateur ni compte des colonnes orphelines |
| T4, détail de campagnes | réservée | TF-1595 | indicateurs noyés dans des phrases |
| T5, registre de constats et fiches | réservée | TF-2921 | ligne du registre sans renvoi vers sa fiche |
| T6, guide tiré d'un Markdown | réservée | TF-1174 | page amputée des trois quarts de sa source |

Le juge en appelle 3 : `check_html.py` sans bloquant, `render_page.py` à 375 et 1280 pixels, et les invariants de chaque tâche. Ces invariants interdisent le code de règle du défaut d'origine, même en avertissement, et mesurent le défaut dans la page rendue. Ils ont été validés avant l'essai sur une page bonne et une page mauvaise par tâche : 12 cas sur 12 dans le sens attendu.

Le solveur est Sonnet 5.5, en effort moyen, dans une session neuve hors dépôt. Ses résultats, de `journal.jsonl` :

| Tâche | Passe 1 | Passe 2 | Avertissements restés | Durée |
|---|---|---|---|---|
| T1 | réussie | réussie | 6 puis 1 | 205 s puis 235 s |
| T2 | réussie | réussie | 3 puis 0 | 147 s puis 281 s |
| T3 | réussie | réussie | 0 puis 0 | 550 s puis 432 s |

## Enseignements

Le circuit de la Factory fait déjà ce que Harness² cherche, et il le fait mieux pour ce skill. Harness² transforme un échec observé en consigne écrite, que le modèle peut suivre ou non. La Factory transforme un retour de produit en règle exécutée, que le modèle ne peut pas ignorer. Sur ces 6 cas, la règle exécutée a suffi.

Un essai Harness² n'a de sens que sur un échec que la Factory n'a pas encore converti en règle. Il faut donc des retours récents, encore candidats, sur un skill sans oracle qui les couvre. Le registre n'en montre aucun en nombre aujourd'hui : 98 des 103 items venus d'un produit sur ce skill sont clos.

Les appels refusés reviennent, plus nombreux que le 05/12. Le lanceur en compte 51 sur 6 exécutions, soit 8,5 par page, contre 2 par formulaire. Sur les 21 que la mesure relie à une commande, 10 sont des `cd`, et le reste se partage entre `grep`, `python`, `wc`, `head`, `sed`, `cat`, `ls`, `rm` et `bash`. Le bac à sable de l'essai n'autorise que `python`, `py` et `node` ; chez l'utilisateur, ces appels deviennent des demandes d'autorisation. Ce fait rejoint TF-3060 sans en changer la conclusion.

Le texte que le skill fait lire à chaque appel est lourd. `SKILL.md` compte 169 073 caractères, dont les 830 premières lignes, sur 1 406, sont un historique de correctifs. Les instructions commencent à la ligne 832, « Cibles de rendu ». Le solveur l'a vu : sur 5 lectures du fichier, 3 commencent à cette ligne, et 2 exécutions ne l'ont pas ouvert par l'outil de lecture. Une exécution a coûté de 0,45 à 1,26 dollar en équivalent d'API, payé par l'abonnement (`mesure-reference.json`). Ce constat ne vient pas de la méthode Harness² ; il relève du plafond de texte toujours chargé que l'étude du 05/12 avait relevé.

## Limites

- 6 exécutions seulement : les phases 2 à 6 n'ont pas été jouées, ce que prévoyait la règle d'arrêt.
- Les cas réels sont reformulés avec des données fictives ; les données d'origine sont chez les produits.
- Le juge ne joue ni les 4 oracles de forge-design ni une revue de lecture : une page réussie peut rester médiocre à lire.
- Les tâches et les juges sont écrits par la même session que l'analyse.

## Suites

Pour Harness², aucune suite active : 2 essais, 2 plafonds, et la cause du second montre que la Factory couvre déjà le besoin par ses règles. Je recommande la veille datée que proposait l'option (a) de D-275, avec un seul signal de réouverture : un skill dont les retours récents restent candidats faute de règle exécutable.

Deux constats de cet essai n'attendent pas Harness² :

- les appels refusés, versés au candidat TF-3060 ;
- l'historique de correctifs en tête du `SKILL.md` de `digit-ai-page-html`, qui précède de 830 lignes la première instruction ; inscrit au registre comme candidat.
