---
type: note
destinataire: humain
lecteur: porteur de la Factory Digit-AI
date: 2026-12-05
---

# Note — essai Harness² sur `digit-ai-pdf` — 20261205b

Écrite pour le porteur de la Factory, après sa réponse « 273a » du 05/12/2026 : lancer l'essai préenregistré dans l'étude `output/03-etudes/Digit-AI - Étude - Methode Harness2 pour la Factory - 20261205a.md`, option O2. Registre : TF-3056.

## Le résultat

L'essai ne montre aucun gain. La référence a réussi ses 6 exécutions sur les 3 tâches réservées, et la variante composée aussi : le critère de gain ne pouvait pas être atteint. Aucune régression n'est apparue. Selon la règle fixée d'avance, la variante composée n'est pas proposée, et seule la note de méthode s'applique.

Ce résultat dit que `digit-ai-pdf`, avec Sonnet 5.5, remplit déjà ces formulaires sans faute. Il ne dit rien de la méthode Harness² en général. Les relecteurs du Trio l'avaient prévu : un skill mûr laisse peu de place à un gain mesurable.

## Le déroulé

Les tâches, les corrigés, le skill de référence et le critère ont été figés à 17:28, avant toute exécution, avec leurs empreintes SHA-256. Le dossier de l'essai est `C:\dev\_essais-harness2\20261205-digit-ai-pdf\`, hors de tout dépôt.

| Étape | Exécutions | Réussies | Ce qui s'est passé |
|---|---|---|---|
| Référence, apprentissage (T1, T2, T3), 2 passes | 6 | 4 | T3 ratée 2 fois sur le seul champ « Nom et prénom » |
| Proposition (session Opus, 173 s) | 1 session | sans objet | 2 variantes d'un seul levier chacune, sous le plafond de taille |
| Sondage, variantes générale et domaine, 1 passe | 6 | 6 | T3 réussie par les 2 variantes |
| Composition (session Opus, 199 s) | 1 session | sans objet | 1 variante composée, 4 verdicts `confondu`, leçon `NO_ENTRY` |
| Évaluation, référence et composée sur T4, T5, T6, 2 passes | 12 | 12 | aucune différence de verdict |

Les 24 exécutions de solveur ont duré de 50 à 94 s chacune, 1 646 s au total. Toutes ont tourné sur l'abonnement (`apiKeySource` none) ; la fenêtre de 7 jours est passée de 38 % à 39 %. Les empreintes rejouées après l'essai sont intactes.

## Enseignements

**Le seul échec venait d'un corrigé discutable.** Sur T3, la référence a écrit « Benali Yasmine » dans un champ « Nom et prénom », là où le corrigé attendait « Yasmine Benali ». L'ordre administratif NOM Prénom est défendable. Je l'ai noté au préenregistrement à 17:33, avant la proposition, sans changer le corrigé.

**Le proposeur a appris ce corrigé.** Les 2 variantes ajoutent la même règle : une valeur se reporte dans l'ordre de la source, un libellé ne commande pas l'ordre des mots. Elles réussissent T3, mais elles ont appris la convention de celui qui a écrit le corrigé, pas une erreur du skill. C'est le risque que Harness² nomme lui-même : une modification qui vise un défaut d'une seule tâche est du surapprentissage.

**Le compositeur a refusé d'en tirer une leçon.** Il a classé les 4 modifications `confondu`, parce que le retrait d'un paragraphe coexistait avec chaque ajout et qu'une seule exécution portait l'effet. Il a écrit `NO_ENTRY` à la place de la leçon. La garde reprise de Harness² a fonctionné comme prévu.

**Le compositeur a trouvé un vrai défaut, hors du critère.** Recompté dans les trajectoires : dans 11 exécutions d'apprentissage sur 12, le solveur écrit son fichier de valeurs par un heredoc, que Claude Code refuse. Dans 12 sur 12, une commande `echo $?` accolée attend une approbation. La variante composée ajoute une consigne pour l'éviter. L'oracle ne voit pas ce coût.

**Sur ce point, la variante composée change le comportement.** Mesure faite après coup, sur les 12 exécutions des tâches réservées, et non préenregistrée :

| Bras | Exécutions avec un appel refusé | Appels refusés | Appels d'outil | Durée totale |
|---|---|---|---|---|
| Référence | 6 sur 6 | 12 | 66 | 408 s |
| Composée | 0 sur 6 | 0 | 50 | 378 s |

L'écart est net sur les appels refusés, mais il n'était pas le critère de l'essai : il fonde un candidat au registre, pas une adoption.

**Le classement aveugle s'est abstenu à bon droit.** Codex et Gemini ont reçu, pour chaque tâche réservée, les valeurs relues des 2 sorties, anonymisées. Les 2 sorties étaient identiques : les 2 relecteurs se sont abstenus 3 fois sur 3, en citant les valeurs, ce qui concorde avec l'oracle. Le test est faible, faute de sorties différentes. La première consigne de Codex lui interdisait toute commande : il n'a pas pu lire le fichier et s'est abstenu sans le lire. Relancé avec le droit de lire, il a rendu le même verdict, motivé.

## Limites

- Les tâches ont été écrites par la même session que l'étude ; leur difficulté n'est pas étalonnée ailleurs.
- 3 tâches réservées et 2 passes : seul un gain franc pouvait se voir.
- Le solveur avait Bash limité à `python` : un script pouvait lire hors de son dossier. Le chemin des corrigés ne lui a jamais été donné ; ce risque n'est pas mesuré.
- Les cases cochées des formulaires plats ne figuraient pas dans le texte remis au classement aveugle.

## Suites

- La note de méthode s'applique, comme prévu sans gain : taxonomie des 8 composants d'un harness et séparation entre composants déclaratifs et exécutables, dans `references/agent-def.md` de `digit-ai-forge-agents`.
- Le défaut des heredocs et des `echo $?` accolés entre au registre comme candidat (TF-3060), avec la mesure ci-dessus. L'adopter dans `digit-ai-pdf` est un geste simple. La mesure porte déjà sur des tâches qui n'ont pas servi à trouver le défaut, mais elle n'était pas préenregistrée : la décision revient à la revue du registre.
- Un second essai n'a de sens que sur un skill dont la référence rate des tâches réelles, mesurées dans les retours des produits, et non sur des tâches écrites pour l'essai.
